window.TEACH = {
h1: "\"We bought eight H100s and our inference is barely faster than on A100s. Why?\" Answering that needs the roofline, not a bigger budget.",
lead: "I'd teach GPU fundamentals as <b>a ladder from 'the GPU is a fast black box' to reasoning about bytes, FLOPs and links</b>. Each rung explains one class of performance problem you'll meet in AI infrastructure.",
memo: {h4: "The questions to memorize", html: "Does it <b>fit</b>? (GB)<br>Is it <b>memory- or compute-bound</b>? (intensity vs ridge)<br>What are the <b>links</b> between GPUs? (NVLink, network)", note: "Fit, bound, link."},
meters: ["Performance understanding", "Depth of detail"],
nextLabel: "Go one level down →",
chips: [["BOX", "Black box"], ["MEM", "Memory size"], ["BW", "Bandwidth"], ["ROOF", "Roofline"], ["FMT", "Number formats"], ["FUSE", "Fusion + Flash"], ["LINK", "Interconnects"], ["PROF", "Profiler"]],
ladder: [
 {name: "Black box", add: ["BOX"], q: 10, c: 5, complaint: "\"Buy bigger GPUs\" is the only lever.", why: "No model of performance.", fix: "Nothing yet.", cost: "Money.", measure: "Wall-clock time."},
 {name: "Memory size", add: ["MEM"], q: 22, c: 10, complaint: "You can predict out-of-memory errors.", why: "Weights + KV cache + activations exceed HBM.", fix: "Params × bytes + KV cache sizing.", cost: "None.", measure: "Peak memory."},
 {name: "Bandwidth", add: ["BW"], q: 36, c: 18, complaint: "You see why H200 beats H100 on decoding with the same compute.", why: "Decoding reads all weights per token.", fix: "tokens/s ≈ bandwidth ÷ bytes per token.", cost: "None.", measure: "Achieved GB/s."},
 {name: "Roofline", add: ["ROOF"], q: 50, c: 26, complaint: "You can tell which workloads batching helps.", why: "Intensity below the ridge.", fix: "Compute intensity; compare with ridge point.", cost: "Some maths.", measure: "Attainable vs achieved FLOPs."},
 {name: "Number formats", add: ["FMT"], q: 62, c: 32, complaint: "FP8 doubles tensor throughput; INT4 quadruples effective bandwidth.", why: "Bytes and tensor-core rates depend on format.", fix: "BF16 default; FP8 or INT4 after evals.", cost: "Quality checks.", measure: "Quality delta, tokens/s."},
 {name: "Fusion + FlashAttention", add: ["FUSE"], q: 74, c: 40, complaint: "Long-context attention stops running out of memory.", why: "N×N scores written to HBM; many small kernels.", fix: "FlashAttention, fused kernels, CUDA graphs, torch.compile.", cost: "Engine choice.", measure: "Kernel time, memory."},
 {name: "Interconnects", add: ["LINK"], q: 85, c: 48, complaint: "You place tensor parallelism inside NVLink servers.", why: "Slow links stall multi-GPU work.", fix: "Topology-aware parallelism.", cost: "Hardware choice.", measure: "Communication time share."},
 {name: "Profiler", add: ["PROF"], q: 95, c: 56, complaint: "You find the real bottleneck in an hour, with evidence.", why: "Where you land.", fix: "Nsight Systems, PyTorch profiler, DCGM, MFU.", cost: "Learning the tools.", measure: "MFU, SM activity, bandwidth utilisation."}
],
principles: {h2: "Five rules for GPU performance", items: [
 ["Bytes before FLOPs", "Most LLM inference is limited by moving data, not by maths."],
 ["Know the ridge point", "Peak FLOPs ÷ bandwidth tells you which side you're on."],
 ["Batch to raise intensity", "Reuse each weight across many requests."],
 ["Fewer bits, fewer bytes", "BF16 by default; FP8 or INT4 after evals."],
 ["Measure with real metrics", "MFU, SM activity and bandwidth, not GPU-Util."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: why H100s barely beat A100s", h2: "Diagnose with numbers",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Symptom</h4><p>A 13B BF16 chat model at batch size 1–2: H100 only ~1.6× faster than A100, despite ~3× the compute.</p></div><div class="card"><h4>Diagnosis</h4><p>Intensity ≈ 1–2 FLOPs per byte, far below both ridges. Speed tracks bandwidth: 3.35 ÷ 2.0 ≈ 1.7×. Compute sits idle.</p></div><div class="card"><h4>Fixes</h4><p>Continuous batching to 32+ requests; FP8 weights (half the bytes); FlashAttention and CUDA graphs via a modern engine.</p></div><div class="card good"><h4>Result</h4><p>Throughput per GPU rises several-fold; now the H100's extra compute and FP8 tensor cores actually matter.</p></div></div>`}],
chooser: {h2: "Which GPU for this workload?", lead: "Tick what's true. A rough guide, not vendor advice.", qs: [
 ["small", "Model is under ~8B parameters", true], ["long", "Long contexts or large batches (big KV cache)", false], ["train", "Training or large fine-tuning runs", false], ["cheap", "Cost per GPU-hour matters more than peak speed", true], ["multi", "Model is too big for one 80 GB GPU", false]],
 rec: a => { const c = [], w = [];
  if (a.small && a.cheap && !a.train) { c.push("L4-class (24 GB)"); w.push("Cheap per hour; fine for small quantised models at modest load."); }
  if (a.long) { c.push("H200 or other high-memory GPU"); w.push("More HBM and bandwidth for KV cache and decoding."); }
  if (a.train) { c.push("H100-class with NVLink + InfiniBand"); w.push("Compute, FP8 and fast interconnect for parallel training."); }
  if (a.multi) { c.push("Multi-GPU NVLink server"); w.push("Tensor parallelism inside one server; or quantise to fit fewer GPUs."); }
  if (!c.length) { c.push("A100 / H100 80 GB"); w.push("General-purpose choice; benchmark your model on two options."); }
  return {chips: c, why: w}; }},
calc: {h2: "Decoding speed ceiling", lead: "Bandwidth-bound upper limit for a single request, before batching.", fields: [
 {id: "p", label: "Parameters (billions)", min: 1, max: 405, step: 1, value: 70},
 {id: "b", label: "Bytes per parameter (0.5, 1, 2)", min: 0.5, max: 2, step: 0.5, value: 2},
 {id: "w", label: "Bandwidth per GPU (TB/s)", min: 0.3, max: 8, step: 0.05, value: 3.35},
 {id: "g", label: "GPUs sharing the model (tensor parallel)", min: 1, max: 8, step: 1, value: 2}],
 compute: v => { const gb = v.p * v.b, per = gb / v.g, tps = v.w * 1000 / per, fits = per <= 80 * 0.9;
  return {rows: [["Weights total", Math.min(1, gb / 800), "", gb.toFixed(0) + " GB"], ["Per GPU", Math.min(1, per / 80), per > 72 ? "o" : "", per.toFixed(0) + " GB"]],
   msg: `Ceiling ≈ ${v.w} TB/s ÷ ${per.toFixed(0)} GB ≈ <b>${tps.toFixed(0)} tokens/s</b> per request (real: ~50–70% of this). ${fits ? "Fits in 80 GB GPUs with some room for KV cache." : "Doesn't fit an 80 GB GPU with room for KV cache: add GPUs or quantise."}`}; }},
debug: {h2: "When GPUs underperform", rows: [
 ["CUDA out of memory", "Weights + KV cache + activations exceed HBM", "Quantise, shorter context, smaller batch, more GPUs"],
 ["GPU-Util 100% but slow", "Tiny kernels or memory-bound work", "Profile; batch; fuse; CUDA graphs"],
 ["Low throughput at small batch", "Memory-bound decoding", "Continuous batching; smaller weights"],
 ["Long prompts very slow", "Attention without FlashAttention", "Engine with FlashAttention; chunked prefill"],
 ["Multi-GPU barely faster", "Communication over PCIe or network", "Keep tensor parallel inside NVLink; check topology"],
 ["Training loss NaN in FP16", "Overflow", "BF16 or loss scaling"],
 ["GPU idle between steps", "CPU data loading", "More loader workers, prefetching, pinned memory"]]},
roles: [
 {own: ["Choosing engines and quantisation for a feature"], ask: ["\"Why is decoding memory-bound?\""], build: ["A tokens/s benchmark at several batch sizes"], deep: "Roofline widget, specs table."},
 {own: ["Hardware strategy and cost", "Cloud GPU vs API trade-offs"], ask: ["\"H100 or H200 for our workload?\""], build: ["A hardware comparison tied to cost per million tokens"], deep: "Specs, chooser, calculator."},
 {own: ["Cluster performance", "Profiling and utilisation", "Topology-aware placement"], ask: ["\"Our GPUs are 30% utilised. Investigate.\"", "\"Explain FlashAttention.\""], build: ["An Nsight profile with a fix and before/after numbers"], deep: "All sections; profiling and kernels in depth."}
],
beyond: {h2: "What I'd add", items: [
 ["Write one Triton kernel", "A fused softmax or matmul in Triton teaches tiling better than any article."],
 ["Power and cooling", "Data-centre power limits now cap GPU deployments; know watts per GPU."],
 ["Non-NVIDIA accelerators", "AMD ROCm and Google TPUs (JAX) are real options with different trade-offs."],
 ["Speculative decoding", "Uses spare compute in memory-bound decoding to verify several tokens at once (Course 6)."],
 ["Reliability", "GPUs fail more often than CPUs at scale; plan health checks and spare capacity."]
]},
script: {h2: "45 minutes: \"Explain how you'd make LLM inference on our GPUs faster.\"", lead: "An Infra deep dive driven by fundamentals.", tl: [
 ["0–5", "Clarify", "Model size, precision, GPUs, batch sizes, context lengths, latency vs throughput goal."],
 ["5–12", "Fit", "Weights + KV cache vs HBM; how many GPUs."],
 ["12–22", "Bound", "Roofline: decode memory-bound, prefill compute-bound; numbers for this GPU."],
 ["22–30", "Levers", "Batching, FP8/INT4, FlashAttention, CUDA graphs, speculative decoding."],
 ["30–38", "Multi-GPU", "Tensor parallel inside NVLink; when to add replicas instead."],
 ["38–45", "Prove it", "Profiler, MFU, tokens/s per GPU, cost per million tokens before and after."]],
 good: ["\"Decoding is memory-bound; let me compute the intensity.\"", "\"The ridge point on H100 is about 300 FLOPs per byte.\"", "\"FlashAttention avoids writing the N×N matrix to HBM.\"", "\"Tensor parallel stays inside NVLink.\"", "\"GPU-Util isn't the right metric; MFU and bandwidth are.\""],
 bad: ["\"Buy more GPUs.\"", "Quoting sparsity TFLOPS.", "Ignoring KV cache memory.", "Tensor parallel across slow network links.", "Trusting nvidia-smi utilisation."]},
homework: {h2: "This week: measure a GPU yourself", weeks: [
 ["Day 1 · Fit", "Rent a cloud GPU; load a 7–8B model in BF16 and INT4; record memory."],
 ["Day 2 · Roofline", "Measure tokens/s at batch 1, 4, 16, 64; plot against the roofline."],
 ["Day 3 · Profile", "Nsight Systems or PyTorch profiler on one generation; find the biggest gap."],
 ["Day 4 · Attention", "Compare long-prompt latency with and without FlashAttention."]],
 show: ["Memory table.", "Throughput vs batch chart.", "A profiler screenshot with notes."],
 why: "Infra interviews reward people who have measured real GPUs; a chart beats any memorised spec."},
drills: {h2: "Scenario questions", practise: ["Fit?", "Bound?", "Link?"], items: [
 ["Ridge point of a GPU with 300 TFLOPS and 2 TB/s?", "150 FLOPs per byte."],
 ["70B BF16 on one 80 GB GPU?", "140 GB doesn't fit: two GPUs, an H200, or quantise to INT4 (~35 GB)."],
 ["Why does H200 decode faster than H100 with the same compute?", "More bandwidth (~4.8 vs ~3.35 TB/s) and decoding is memory-bound."],
 ["Batching from 1 to 32 increased throughput ~20×. Why?", "Weights reused across requests raise intensity toward the ridge."],
 ["Attention OOMs at 64k context.", "Use FlashAttention; the naive N×N matrix explodes."],
 ["8 GPUs over PCIe, tensor parallel is slow.", "Communication-bound: NVLink servers or use replicas or pipeline parallelism."],
 ["GPU-Util says 98% but MFU is 12%.", "Small kernels or memory-bound work; profile, batch, fuse."]]},
capstone: {h2: "Lesson 08 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Memory table for one model.</li><li>Throughput vs batch chart.</li><li>Profiler notes.</li><li>FlashAttention comparison.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../09-Distributed-Training/index.html">Lesson 09: distributed training</a> uses these numbers to split work across many GPUs.</p></div></div>`}
};
