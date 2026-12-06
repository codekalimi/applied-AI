window.CONCEPTS = [
{
 id: "gpu-memory-hierarchy", emoji: "🧊", name: "GPU memory hierarchy",
 lead: "Registers and on-chip SRAM are tiny and very fast; L2 is larger; HBM holds weights and KV cache at TB/s; CPU RAM over PCIe and other GPUs over NVLink or network are further away still.",
 analogy: {emoji: "🍳", title: "a kitchen", paras: [
  "In your hand, on the counter, in the fridge, in the store room, at the market. A good cook brings everything for a dish to the counter in one trip."],
  punch: "One trip to the store room per dish."},
 why: {compare: {head: ["Level", "Size", "Speed"], rows: [["Registers / SRAM", "KB per SM", "Fastest"], ["L2", "Tens of MB", "Fast"], ["HBM", "80–141 GB", "~2–5 TB/s"], ["PCIe to CPU", "Large", "~64 GB/s"]]}},
 steps: ["Weights live in HBM.", "Kernels load tiles into SRAM.", "Do as much maths per tile as possible.", "Write results back once.", "Avoid CPU round trips."],
 uses: [{t: "Why it matters", rows: [["Decoding", "HBM bandwidth bound"], ["FlashAttention", "Works in SRAM tiles"]]}],
 tools: "Nsight Compute memory charts.",
 helps: ["Understanding why kernels are fast or slow"],
 hurts: ["Offloading hot data to CPU RAM"],
 oneliner: "GPU performance is about the memory hierarchy: fast kernels load tiles from HBM into on-chip SRAM once, compute a lot, and write back once.",
 hook: "One trip to the store room per dish."
},
{
 id: "roofline-model", emoji: "🏠", name: "Roofline model and arithmetic intensity",
 lead: "Arithmetic intensity is FLOPs per byte moved. Below the chip's ridge point (peak FLOPs ÷ bandwidth) a workload is memory-bound; above it, compute-bound.",
 analogy: {emoji: "🏭", title: "a factory and its delivery trucks", paras: [
  "If each truckload of material keeps the machines busy only a minute, trucks are the limit. If each load keeps them busy an hour, the machines are the limit. Batching is putting more orders on each truckload."],
  punch: "Trucks or machines: which runs out first?"},
 why: {compare: {head: ["Workload", "Intensity", "Bound"], rows: [["Decode, batch 1", "~1 FLOP/B", "Memory"], ["Decode, batch 64", "~64 FLOP/B", "Still memory on H100"], ["Prefill, long prompt", "Hundreds+", "Compute"], ["Training matmuls", "High", "Compute"]]}},
 steps: ["Count FLOPs.", "Count bytes moved.", "Intensity = FLOPs ÷ bytes.", "Compare with ridge (H100 ≈ 295).", "Raise intensity or reduce bytes."],
 uses: [{t: "H100", rows: [["Ridge", "~990 TFLOPS ÷ 3.35 TB/s ≈ 295 FLOP/B"]]}],
 tools: "Spec sheets, Nsight roofline charts, the widget on the notes page.",
 helps: ["Predicting which optimisations help"],
 hurts: ["Buying compute for a memory-bound job"],
 oneliner: "I compare a workload's arithmetic intensity with the GPU's ridge point: decoding sits far below it, so batching and smaller weights help, while prefill is compute-bound.",
 hook: "Trucks or machines: which runs out first?"
},
{
 id: "number-formats", emoji: "📏", name: "Number formats: BF16, FP8, INT4",
 lead: "Fewer bits per number cut memory and bandwidth and speed up tensor cores; BF16 keeps FP32's range, FP8 needs scaling, INT4 is mostly for quantised inference weights.",
 analogy: {emoji: "📐", title: "different rulers", paras: [
  "A millimetre ruler is precise, a centimetre ruler is fine for furniture, a stick with five marks is rough but light to carry. Use the lightest ruler that still fits the job."],
  punch: "The lightest ruler that still fits."},
 why: {compare: {head: ["Format", "Bytes", "Typical use"], rows: [["FP32", "4", "Master weights, optimizer"], ["BF16", "2", "Default compute"], ["FP8", "1", "Fast inference, newer training"], ["INT4", "0.5", "Quantised weights"]]}},
 steps: ["Default to BF16.", "Try FP8 on supported GPUs.", "Quantise weights to INT4 for memory-bound serving.", "Re-run evals after each change.", "Keep FP32 master weights in training."],
 uses: [{t: "70B model", rows: [["BF16", "~140 GB"], ["FP8", "~70 GB"], ["INT4", "~35 GB"]]}],
 tools: "PyTorch autocast, Transformer Engine, GPTQ, AWQ.",
 helps: ["Memory, speed, cost"],
 hurts: ["Quality drops if pushed too far without evals"],
 oneliner: "I default to BF16, use FP8 where hardware and quality allow, quantise weights to INT4 for memory-bound serving, and re-run evals after each change.",
 hook: "The lightest ruler that still fits."
},
{
 id: "flashattention", emoji: "⚡", name: "FlashAttention and kernel fusion",
 lead: "FlashAttention computes exact attention in tiles held in on-chip SRAM with a running softmax, never writing the N×N score matrix to HBM; fusion more generally merges operations so intermediates stay on-chip.",
 analogy: {emoji: "🍲", title: "cooking without trips to the store room", paras: [
  "Fetching dal, washing it, putting it back, fetching it again to boil... versus bringing it to the counter once and finishing the dish there."],
  punch: "Finish the dish on the counter."},
 why: {paras: ["Naive attention's memory grows with the square of sequence length and wastes bandwidth. FlashAttention makes long contexts feasible and faster with identical results."]},
 steps: ["Split Q, K, V into tiles.", "Load a tile into SRAM.", "Update a running softmax.", "Accumulate output.", "Write the output once."],
 uses: [{t: "Everywhere", rows: [["Used in", "vLLM, TensorRT-LLM, SGLang, PyTorch SDPA"]]}],
 tools: "FlashAttention library, torch.compile, Triton, CUDA graphs.",
 helps: ["Long context, speed, memory"],
 hurts: ["Nothing in exactness; needs supported hardware"],
 oneliner: "FlashAttention tiles attention in SRAM with a running softmax so the N×N matrix never hits HBM: exact results, linear memory in sequence length, much less traffic.",
 hook: "Finish the dish on the counter."
},
{
 id: "gpu-interconnects", emoji: "🔗", name: "GPU interconnects: NVLink, InfiniBand, MIG",
 lead: "NVLink connects GPUs inside a server at hundreds of GB/s; InfiniBand or RoCE connects servers; PCIe links GPU and CPU. MIG splits one GPU into isolated slices for small workloads.",
 analogy: {emoji: "🏙️", title: "roads inside and between cities", paras: [
  "Inside a city there are wide flyovers (NVLink); between cities, highways (InfiniBand); to the village, a single lane (PCIe). Work that needs constant back-and-forth stays within one city."],
  punch: "Chatty work stays in one city."},
 why: {compare: {head: ["Link", "Approx. bandwidth"], rows: [["NVLink (H100)", "~900 GB/s per GPU"], ["InfiniBand NIC", "~50 GB/s each"], ["PCIe Gen5 x16", "~64 GB/s each way"]]}},
 steps: ["Map the topology.", "Keep tensor parallel inside NVLink.", "Cross servers with data or pipeline parallel.", "Use MIG for many small models.", "Measure communication time."],
 uses: [{t: "Placement", rows: [["Tensor parallel", "Within one server"], ["Data parallel", "Across servers"]]}],
 tools: "nvidia-smi topo, NCCL tests, MIG configuration.",
 helps: ["Efficient multi-GPU jobs"],
 hurts: ["Tensor parallel over slow links"],
 oneliner: "I place communication-heavy parallelism inside NVLink servers, cross servers over InfiniBand with less chatty strategies, and use MIG to pack small models.",
 hook: "Chatty work stays in one city."
},
{
 id: "gpu-profiling-mfu", emoji: "🔬", name: "GPU profiling and MFU",
 lead: "nvidia-smi utilisation only says a kernel was running; real efficiency comes from SM activity, memory bandwidth utilisation, model FLOPs utilisation (MFU) and timeline profiles.",
 analogy: {emoji: "🏢", title: "an office that looks busy", paras: [
  "Lights on all day (GPU-Util 100%) doesn't mean everyone is working. You need to see who is at their desk and what they produced."],
  punch: "Lights on isn't work done."},
 why: {paras: ["Most slow GPU jobs suffer from data loading, tiny kernels, copies or communication, all invisible in GPU-Util but obvious in a timeline."]},
 steps: ["Measure MFU or tokens/s per GPU.", "Capture an Nsight Systems timeline.", "Find gaps: CPU, copies, communication.", "Fix the biggest one.", "Re-measure."],
 uses: [{t: "Targets", rows: [["Large training MFU", "~35–55% is good"], ["Inference", "Tokens/s per GPU, ₹ per million tokens"]]}],
 tools: "Nsight Systems, Nsight Compute, PyTorch profiler, DCGM + Grafana.",
 helps: ["Finding real bottlenecks"],
 hurts: ["Optimising by guesswork"],
 oneliner: "I judge GPU efficiency by MFU, SM activity and bandwidth rather than GPU-Util, and find bottlenecks with timeline profiles before changing anything.",
 hook: "Lights on isn't work done."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "gpu-memory-hierarchy": {
  alt: "A pyramid of five layers: registers at the tiny top, then SRAM, L2, HBM, and CPU RAM at the wide bottom, with an arrow showing faster upward and bigger downward.",
  key: [["Top", "small and fast"], ["Bottom", "big and slow"]],
  draw: I => [
   ...[["registers", 100], ["SRAM", 150], ["L2", 210], ["HBM", 280], ["CPU RAM", 350]].map(([t, w], i) => I.box(300 - w / 2, 20 + i * 52, w, 44, t, {accent: i === 3, titleY: 28})),
   I.arrow(530, 250, 530, 40, {accent: true, label: "faster", lx: 570, ly: 140}), I.arrow(70, 40, 70, 250, {label: "bigger", lx: 40, ly: 140})
  ]},
 "roofline-model": {
  alt: "A roofline chart: a sloped line rising from the left (memory roof) meeting a flat line (compute roof) at the ridge point; a dot for decoding sits low on the slope, a dot for prefill on the flat roof.",
  key: [["Slope", "memory-bound region"], ["Flat", "compute roof"], ["Dots", "decode vs prefill"]],
  draw: I => [
   `<path d="M60 260 H560 M60 260 V30" class="thin" fill="none"/>`,
   `<path d="M60 250 L330 70 H560" class="thick" fill="none" style="stroke:#ff7a1a"/>`,
   `<circle cx="100" cy="224" r="9" class="f-sky"/>`, I.text(150, 245, "decode", {size: 13}),
   `<circle cx="470" cy="70" r="9" class="f-sky"/>`, I.text(470, 100, "prefill", {size: 13}),
   I.text(330, 50, "ridge", {size: 13, weight: 600}), I.text(300, 285, "FLOPs per byte →", {size: 12})
  ]},
 "number-formats": {
  alt: "Four bars of decreasing length labelled FP32, BF16, FP8 and INT4, showing bytes per number.",
  key: [["Bar length", "bytes per number"]],
  draw: I => [
   ...[["FP32", 4], ["BF16", 2], ["FP8", 1], ["INT4", 0.5]].map(([t, b], i) => [I.text(90, 72 + i * 55, t, {size: 14, weight: 600}), `<rect x="140" y="${52 + i * 55}" width="${b * 100}" height="34" rx="6" class="${i === 1 ? "f-orange" : "f-sky"}"/>`, I.text(170 + b * 100, 74 + i * 55, b + " B", {size: 12})])
  ]},
 "flashattention": {
  alt: "Left: a big grid labelled N×N in HBM with a cross. Right: small tiles moving through a box labelled SRAM with a tick.",
  key: [["Big grid", "full attention matrix written to HBM"], ["Small tiles", "FlashAttention working in SRAM"]],
  draw: I => [
   I.box(40, 50, 180, 180, "N×N in HBM", {dim: true}), I.cross(130, 260),
   I.box(330, 80, 220, 130, "SRAM", {accent: true}),
   ...[0, 1, 2].map(i => `<rect x="${355 + i * 62}" y="135" width="46" height="46" rx="6" class="f-orange"/>`),
   I.tick(440, 260)
  ]},
 "gpu-interconnects": {
  alt: "Two server boxes each with four GPUs joined by thick NVLink lines inside, and a thinner InfiniBand line between the servers.",
  key: [["Thick lines", "NVLink inside a server"], ["Thin line", "InfiniBand between servers"]],
  draw: I => [
   ...[0, 1].map(s => [I.box(30 + s * 310, 60, 230, 170, "server " + (s + 1)), ...[0, 1, 2, 3].map(g => I.box(50 + s * 310 + (g % 2) * 110, 105 + Math.floor(g / 2) * 60, 80, 44, "GPU", {accent: true, titleY: 27})), `<path d="M${130 + s * 310} 127 H${160 + s * 310} M${130 + s * 310} 187 H${160 + s * 310}" class="thick" fill="none"/>`]),
   `<path d="M260 145 H340" class="thin" fill="none"/>`, I.text(300, 135, "IB", {size: 12}),
   I.tag(300, 265, "chatty work stays in one server", {w: 240})
  ]},
 "gpu-profiling-mfu": {
  alt: "A timeline with GPU kernel blocks in orange separated by grey gaps labelled data loading and copy.",
  key: [["Orange", "GPU kernels running"], ["Grey gaps", "waiting on CPU, copies or communication"]],
  draw: I => [
   I.text(50, 120, "GPU", {size: 13, weight: 600}),
   ...[[90, 80], [230, 60], [350, 90], [500, 60]].map(([x, w]) => `<rect x="${x}" y="100" width="${w}" height="36" rx="4" class="f-orange"/>`),
   ...[[170, 60, "load"], [290, 60, "copy"], [440, 60, "wait"]].map(([x, w, t]) => [`<rect x="${x}" y="100" width="${w}" height="36" rx="4" class="f-soft"/>`, I.text(x + w / 2, 165, t, {size: 12})]),
   I.tag(300, 230, "lights on isn't work done", {w: 210})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
