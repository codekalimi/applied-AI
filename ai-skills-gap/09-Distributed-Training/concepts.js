window.CONCEPTS = [
{
 id: "training-memory", emoji: "🧮", name: "Training memory: 16 bytes per parameter",
 lead: "Mixed-precision Adam training stores BF16 weights and gradients, FP32 master weights and two FP32 optimizer moments, about 16 bytes per parameter, plus activations that grow with batch and sequence length.",
 analogy: {emoji: "🎒", title: "a student's school bag", paras: [
  "The textbook (weights) is the smallest part. Add the notebook of corrections (gradients), a clean copy of the book (master weights), and two diaries tracking progress (optimizer moments), and the bag is eight times heavier."],
  punch: "The book is the light part."},
 why: {compare: {head: ["Item", "Bytes/param"], rows: [["BF16 weights", "2"], ["BF16 gradients", "2"], ["FP32 master", "4"], ["Adam moments", "8"], ["Total", "16"]]}},
 steps: ["Multiply params by 16.", "Estimate activations.", "Compare with GPU memory.", "Shard or checkpoint activations.", "Or use LoRA to shrink optimizer state."],
 uses: [{t: "Examples", rows: [["7B", "~112 GB"], ["70B", "~1,120 GB"]]}],
 tools: "Memory estimators, PyTorch memory profiler.",
 helps: ["Predicting OOMs before running"],
 hurts: ["Forgetting optimizer states"],
 oneliner: "Full mixed-precision Adam training needs about 16 bytes per parameter plus activations, so I do that sum first and then choose sharding, checkpointing or LoRA.",
 hook: "The book is the light part."
},
{
 id: "data-parallel-allreduce", emoji: "📝", name: "Data parallelism and all-reduce",
 lead: "Each GPU keeps a full copy of the model and trains on a different slice of the batch; gradients are averaged across GPUs with an all-reduce so the copies stay identical.",
 analogy: {emoji: "🧑‍🏫", title: "teachers marking exam piles", paras: [
  "Each teacher marks a different pile with the same scheme, then they meet and agree on the changes, so everyone's scheme stays the same."],
  punch: "Different piles, one shared scheme."},
 why: {paras: ["Simple and efficient when the model fits on each GPU; ring all-reduce costs about 2× the gradient size per GPU regardless of GPU count."]},
 steps: ["Copy model to every GPU.", "Split the batch.", "Forward and backward locally.", "All-reduce gradients.", "Apply identical updates."],
 uses: [{t: "Good for", rows: [["Small models", "Full training"], ["Any size", "LoRA fine-tuning"]]}],
 tools: "PyTorch DDP, NCCL, Horovod.",
 helps: ["Near-linear speedups when the model fits"],
 hurts: ["Large models: every GPU holds everything"],
 oneliner: "Data parallelism replicates the model, splits the batch and all-reduces gradients; it's my first choice when the full model state fits on each GPU.",
 hook: "Different piles, one shared scheme."
},
{
 id: "zero-fsdp", emoji: "📚", name: "ZeRO and FSDP sharding",
 lead: "Keep data parallelism but shard the model state across GPUs: ZeRO-1 shards optimizer states, ZeRO-2 adds gradients, ZeRO-3 (FSDP full shard) adds weights, gathered layer by layer when needed.",
 analogy: {emoji: "📖", title: "sharing an encyclopaedia", paras: [
  "Instead of every student buying all 12 volumes, each keeps two and they lend each other today's volume, then return it."],
  punch: "Own a slice, borrow the rest."},
 why: {compare: {head: ["Stage", "Per-GPU state (N GPUs)"], rows: [["DDP", "16P"], ["ZeRO-1", "4P + 12P/N"], ["ZeRO-2", "2P + 14P/N"], ["ZeRO-3 / FSDP", "16P/N"]]}},
 steps: ["Pick the lowest stage that fits.", "Wrap layers for FSDP.", "Overlap all-gathers with compute.", "Add activation checkpointing.", "Offload to CPU only if desperate."],
 uses: [{t: "7B on 8 GPUs", rows: [["DDP", "112 GB ✗"], ["FSDP", "14 GB ✓"]]}],
 tools: "DeepSpeed ZeRO, PyTorch FSDP / FSDP2.",
 helps: ["Training big models with data parallel simplicity"],
 hurts: ["More communication; slow links hurt"],
 oneliner: "ZeRO and FSDP shard optimizer states, gradients and weights across data-parallel GPUs, cutting per-GPU state from 16P to as little as 16P/N at some extra communication.",
 hook: "Own a slice, borrow the rest."
},
{
 id: "tensor-parallelism", emoji: "🔪", name: "Tensor parallelism",
 lead: "Split each layer's large matrices across GPUs so every GPU computes part of every layer, combining results with all-reduces inside each layer; needs NVLink, so it stays within one server.",
 analogy: {emoji: "🥘", title: "four cooks on one dish", paras: [
  "Each chops a quarter of the vegetables for every step and they combine after each step. Fast, but they must share one counter and talk constantly."],
  punch: "Same counter, constant talk."},
 why: {paras: ["Reduces weights, activations and time per step for huge layers. Its per-layer communication makes it the chattiest parallelism, so it belongs on the fastest links."]},
 steps: ["Split MLP matrices by columns then rows.", "Split attention heads across GPUs.", "All-reduce after attention and after MLP.", "Keep TP degree ≤ GPUs per server.", "Combine with data or pipeline parallel beyond."],
 uses: [{t: "Typical", rows: [["TP degree", "2, 4 or 8 within a server"], ["Also", "Inference of big models"]]}],
 tools: "Megatron-LM, PyTorch tensor parallel APIs, vLLM (inference).",
 helps: ["Huge layers, faster steps"],
 hurts: ["Anything across slow links"],
 oneliner: "Tensor parallelism splits each layer's matrices across GPUs with per-layer all-reduces, so I keep it inside NVLink-connected servers.",
 hook: "Same counter, constant talk."
},
{
 id: "pipeline-parallelism", emoji: "🏭", name: "Pipeline parallelism",
 lead: "Place groups of layers on different GPUs and stream micro-batches through them like an assembly line; light communication, but idle 'bubble' time unless there are many micro-batches.",
 analogy: {emoji: "🚗", title: "a car assembly line", paras: [
  "Each station does one part. With one car, most stations wait. With a steady stream of cars, every station stays busy."],
  punch: "Keep the line full."},
 why: {paras: ["Only activations cross between stages, so it works across servers. Bubble fraction ≈ (stages − 1) ÷ (micro-batches + stages − 1)."]},
 steps: ["Split layers into balanced stages.", "Split batch into many micro-batches.", "Use a 1F1B or interleaved schedule.", "Balance stage compute.", "Measure the bubble."],
 uses: [{t: "Placement", rows: [["Stages", "Across servers"], ["Micro-batches", "Several × number of stages"]]}],
 tools: "Megatron-LM, DeepSpeed pipeline, PyTorch pipelining.",
 helps: ["Spanning servers with little communication"],
 hurts: ["Bubbles, unbalanced stages"],
 oneliner: "Pipeline parallelism splits layers into stages across servers and fills the pipeline with many micro-batches so the idle bubble stays small.",
 hook: "Keep the line full."
},
{
 id: "3d-parallelism", emoji: "🧊", name: "3D parallelism",
 lead: "Combine tensor parallel inside servers, pipeline parallel across servers and data parallel (often with ZeRO) across groups, so each kind of communication runs on the link that suits it.",
 analogy: {emoji: "🚇", title: "building a metro line", paras: [
  "Crews share heavy machines at one site (tensor), stations are built in stages along the line (pipeline), and several lines are built at once (data)."],
  punch: "Right work on the right road."},
 why: {compare: {head: ["Dimension", "Communication", "Link"], rows: [["Tensor", "Every layer", "NVLink"], ["Pipeline", "Between stages", "InfiniBand"], ["Data", "Once per step", "Anywhere"]]}},
 steps: ["Set TP to GPUs per server (or fewer).", "Set PP so one model copy fits.", "Use the rest for DP.", "Add ZeRO-1 to DP.", "Tune micro-batches and measure MFU."],
 uses: [{t: "Example", rows: [["512 GPUs", "TP 8 × PP 4 × DP 16"]]}],
 tools: "Megatron Core, DeepSpeed, torchtitan.",
 helps: ["Training the largest models efficiently"],
 hurts: ["Configuration complexity"],
 oneliner: "For very large runs I combine tensor parallel within servers, pipeline across servers and sharded data parallel across groups, matching each to the network.",
 hook: "Right work on the right road."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "training-memory": {
  alt: "A stacked bar split into five parts: weights 2, gradients 2, master 4, Adam m 4, Adam v 4 bytes, totalling 16.",
  key: [["Segments", "bytes per parameter"], ["Orange", "optimizer states"]],
  draw: I => [
   ...[["weights", 2, "f-sky"], ["grads", 2, "f-sky"], ["master", 4, "f-soft"], ["Adam m", 4, "f-orange"], ["Adam v", 4, "f-orange"]].reduce((a, [t, b, c]) => { a.out.push(`<rect x="${a.x}" y="100" width="${b * 30}" height="60" class="${c}"/>`, I.text(a.x + b * 15, 190, t, {size: 12}), I.text(a.x + b * 15, 136, String(b), {size: 14, weight: 600})); a.x += b * 30; return a; }, {x: 60, out: []}).out,
   I.tag(300, 250, "16 bytes per parameter + activations", {w: 280})
  ]},
 "data-parallel-allreduce": {
  alt: "Four GPU boxes each holding a full model copy and a different data slice, connected in a ring labelled all-reduce.",
  key: [["Boxes", "GPUs with full copies"], ["Ring", "gradient all-reduce"]],
  draw: I => [
   `<ellipse cx="300" cy="150" rx="200" ry="95" class="thin" fill="none"/>`,
   ...[[300, 55], [500, 150], [300, 245], [100, 150]].map(([x, y], i) => [I.box(x - 55, y - 30, 110, 60, "GPU " + (i + 1), {accent: true, titleY: 26}), I.text(x, y + 20, "data " + (i + 1), {size: 11})]),
   I.text(300, 155, "all-reduce", {size: 14, weight: 600})
  ]},
 "zero-fsdp": {
  alt: "Four GPU boxes, each holding one quarter of the model state, with dashed arrows showing a layer being borrowed.",
  key: [["Quarters", "each GPU's shard"], ["Dashed arrows", "all-gather when a layer is needed"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => [I.box(30 + i * 140, 80, 120, 110, "GPU " + (i + 1)), `<rect x="${45 + i * 140}" y="${130}" width="90" height="40" rx="6" class="${i === 1 ? "f-orange" : "f-sky"}"/>`, I.text(90 + i * 140, 155, "¼ state", {size: 12})]),
   I.arrow(160, 76, 95, 76, {dash: true, curve: [128, 30]}), I.arrow(190, 76, 370, 76, {dash: true, curve: [280, 20]}),
   I.tag(300, 250, "own a slice, borrow the rest", {w: 230})
  ]},
 "tensor-parallelism": {
  alt: "One large matrix split into four vertical strips, each strip assigned to a GPU, all inside a box labelled one NVLink server.",
  key: [["Strips", "matrix slices per GPU"], ["Outer box", "one NVLink server"]],
  draw: I => [
   I.box(60, 30, 480, 220, "one NVLink server"),
   ...[0, 1, 2, 3].map(i => [`<rect x="${110 + i * 100}" y="80" width="80" height="120" rx="6" class="${i % 2 ? "f-orange" : "f-sky"}"/>`, I.text(150 + i * 100, 225, "GPU " + (i + 1), {size: 12})]),
   I.text(300, 70, "one layer's matrix", {size: 12})
  ]},
 "pipeline-parallelism": {
  alt: "Four stage boxes in a row with small micro-batch squares moving through them like an assembly line.",
  key: [["Stages", "groups of layers"], ["Squares", "micro-batches"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => [I.box(30 + i * 140, 90, 120, 90, "stage " + (i + 1), {titleY: 28}), `<rect x="${70 + i * 140}" y="135" width="40" height="30" rx="4" class="f-orange"/>`]),
   ...[0, 1, 2].map(i => I.arrow(152 + i * 140, 135, 168 + i * 140, 135)),
   I.tag(300, 240, "keep the line full", {w: 160})
  ]},
 "3d-parallelism": {
  alt: "A cube drawn with three labelled edges: tensor (inside server), pipeline (across servers), data (across groups).",
  key: [["Edges", "the three parallelism dimensions"]],
  draw: I => [
   `<path d="M180 110 H380 V250 H180 Z M180 110 L250 50 H450 L380 110 M450 50 V190 L380 250" class="thick" fill="none"/>`,
   I.text(280, 275, "tensor (NVLink)", {size: 13}), I.text(520, 150, "pipeline", {size: 13}), I.text(340, 35, "data", {size: 13}),
   I.tag(110, 180, "TP×PP×DP", {w: 100})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
