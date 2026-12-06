window.NOTES = {
brand: "Lesson 08 · GPU fundamentals",
footer: "Lesson 8 of the AI Skills Gap course, written for this site. It is the first Infra-track lesson: what's inside a GPU, the memory hierarchy, the roofline model, number formats, kernels and FlashAttention, multi-GPU interconnects and how to profile. GPU figures are approximate dense numbers from public spec sheets; always check the exact variant (SXM vs PCIe) you're using.",
hero: {
 h1: "A GPU is a factory of thousands of small workers, fed by memory roads of different widths. Most AI performance problems are about keeping the workers fed, not about the workers being slow.",
 lead: "Course 6 showed that decoding is memory-bound. Infra interviews go further: <b>what's inside an H100</b>, why <b>HBM bandwidth</b> matters as much as TFLOPS, how the <b>roofline model</b> tells you whether a workload is compute- or memory-bound, what <b>BF16, FP8 and INT4</b> trade, why <b>FlashAttention</b> and <b>kernel fusion</b> help, how <b>NVLink and InfiniBand</b> connect GPUs, and why <b>\"GPU utilisation 100%\"</b> can still mean a slow job.",
 three: "GPUs run thousands of threads in parallel and have tensor cores that do matrix maths very fast, but every number must travel from HBM through caches into tiny on-chip memory first. The roofline model compares a workload's arithmetic intensity (FLOPs per byte moved) with the chip's ratio of compute to bandwidth: below the ridge you're memory-bound, above it compute-bound. Smaller number formats, fused kernels like FlashAttention, bigger batches and fast interconnects all exist to move fewer bytes or keep more workers busy, and you confirm with a profiler, not nvidia-smi.",
 stations: [["why", "Why GPUs", "Many simple workers"], ["anatomy", "Inside a GPU", "SMs + memory hierarchy"], ["specs", "Reading spec sheets", "TFLOPS, GB/s, GB"], ["roofline", "Roofline model", "Memory- or compute-bound", 1], ["precision", "Number formats", "FP32 → FP4"], ["kernels", "Kernels + FlashAttention", "Move fewer bytes"], ["multi", "Multi-GPU links", "NVLink, InfiniBand, MIG"], ["profile", "Profiling", "Beyond nvidia-smi"]]
},
sections: [
{id: "why", nav: "Why GPUs", part: "Why GPUs", h2: "Neural networks are mostly matrix multiplications, and GPUs do thousands of multiply-adds at once",
 html: `<div class="two"><div>
 <ul class="clean"><li>A CPU has a few dozen powerful cores optimised for complex, branching work with low latency.</li><li>A GPU has <b>thousands of simpler cores</b> grouped into streaming multiprocessors, running the same instruction on many data elements together.</li><li><b>Tensor cores</b> are special units that multiply small matrix tiles in one step; most of a modern GPU's AI throughput comes from them, and they need formats like BF16, FP8 or INT8.</li><li>A transformer forward pass is dominated by matrix multiplies (Q/K/V projections, attention, MLP), which map perfectly to this design.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a professor vs a school exam hall</h4><p>One professor (CPU core) can solve any hard problem, one at a time. An exam hall of 10,000 students (GPU cores) can each do one simple sum at the same moment. For a million sums, the hall wins easily, as long as someone hands out question papers fast enough (memory bandwidth).</p></div>
 <div class="say"><h4>Interview framing</h4><p>"GPUs win on throughput for dense linear algebra; the engineering challenge is feeding them data fast enough."</p></div>
 </div></div>`},
{id: "anatomy", nav: "Anatomy", part: "Inside a GPU", h2: "Streaming multiprocessors do the work; a memory hierarchy from tiny-and-fast to big-and-slow feeds them",
 html: `<div class="two"><div data-w="memsteps"></div>
 <div><div class="card"><h4>The key insight</h4><p>On-chip SRAM is roughly an order of magnitude faster than HBM but thousands of times smaller. Fast kernels load a tile from HBM once, do as much maths on it as possible on-chip, and write back once.</p></div>
 <div class="analogy"><h4>Analogy: a kitchen</h4><p>Ingredients in your hand (registers), on the counter (shared memory), in the fridge (L2), in the store room (HBM), at the market (CPU RAM over PCIe). A good cook brings everything for a dish to the counter in one trip rather than walking to the store room for each onion.</p></div></div></div>`},
{id: "specs", nav: "Specs", part: "Reading GPU spec sheets", h2: "Three numbers matter most: memory size, memory bandwidth and dense tensor TFLOPS at your precision",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>GPU (approx.)</th><th>Memory</th><th>Bandwidth</th><th>Dense BF16</th><th>Typical role</th></tr></thead><tbody>
 <tr><td data-l="GPU"><b>NVIDIA L4</b></td><td data-l="Memory">24 GB GDDR6</td><td data-l="Bandwidth">~0.3 TB/s</td><td data-l="Dense BF16">~120 TFLOPS</td><td data-l="Role">Cheap inference for small models, video</td></tr>
 <tr><td data-l="GPU"><b>NVIDIA A100 80GB</b></td><td data-l="Memory">80 GB HBM2e</td><td data-l="Bandwidth">~2.0 TB/s</td><td data-l="Dense BF16">~312 TFLOPS</td><td data-l="Role">Training and inference workhorse, previous generation</td></tr>
 <tr><td data-l="GPU"><b>NVIDIA H100 SXM</b></td><td data-l="Memory">80 GB HBM3</td><td data-l="Bandwidth">~3.35 TB/s</td><td data-l="Dense BF16">~990 TFLOPS (~2× that in FP8)</td><td data-l="Role">Large-scale training and serving</td></tr>
 <tr><td data-l="GPU"><b>NVIDIA H200</b></td><td data-l="Memory">141 GB HBM3e</td><td data-l="Bandwidth">~4.8 TB/s</td><td data-l="Dense BF16">Same compute as H100</td><td data-l="Role">Memory-hungry inference (long context, big models)</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Read carefully</h4><ul class="clean"><li>Marketing figures often quote <b>sparsity</b> numbers, 2× the dense figure; real models rarely get that.</li><li>SXM and PCIe versions of the same chip differ in power, bandwidth and interconnect.</li><li>Newer generations (Blackwell and later) add more memory and lower-precision formats such as FP4; AMD (MI300 series) and Google TPUs are real alternatives with their own software stacks.</li></ul></div>
 <div class="card"><h4>Quick sizing</h4><p>A 70B model in BF16 needs ~140 GB just for weights: two 80 GB GPUs at minimum, or one H200, or quantise to FP8 or INT4. Decoding speed at batch 1 is roughly bandwidth ÷ bytes each GPU reads per token: split across two H100s, each reads ~70 GB, so 3.35 TB/s ÷ 70 GB ≈ 48 tokens/s at best.</p></div></div>`},
{id: "roofline", nav: "Roofline", part: "The roofline model", h2: "Compare FLOPs per byte of your workload with the chip's FLOPs per byte; whichever is lower limits you",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Arithmetic intensity</b> = FLOPs performed ÷ bytes moved from memory.</li><li><b>Ridge point</b> = peak FLOPs ÷ peak bandwidth. H100: ~990 TFLOPS ÷ 3.35 TB/s ≈ <b>295 FLOPs per byte</b>.</li><li>Below the ridge: <b>memory-bound</b>; attainable FLOPs = intensity × bandwidth. Above: <b>compute-bound</b>; capped at peak.</li><li><b>Decoding at batch 1</b>: each FP16 weight (2 bytes) is used for 2 FLOPs → about 1 FLOP per byte. Hopelessly memory-bound.</li><li><b>Batching B requests</b> reuses each loaded weight B times → intensity ≈ B. That's why continuous batching raises throughput so much, until the KV cache fills memory.</li><li><b>Prefill</b> processes many prompt tokens at once → high intensity → compute-bound.</li></ul>
 </div><div data-w="roof"></div></div>`},
{id: "precision", nav: "Precision", part: "Number formats", h2: "Fewer bits mean less memory, less bandwidth and faster tensor cores, at some cost in range or precision",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Format</th><th>Bytes</th><th>Used for</th><th>Note</th></tr></thead><tbody>
 <tr><td data-l="Format"><b>FP32</b></td><td data-l="Bytes">4</td><td data-l="Used for">Master weights and optimizer states in training</td><td data-l="Note">Slow on tensor cores; rarely used for compute now</td></tr>
 <tr><td data-l="Format"><b>TF32</b></td><td data-l="Bytes">4 (stored)</td><td data-l="Used for">Tensor-core maths for FP32 code</td><td data-l="Note">FP32 range, reduced precision</td></tr>
 <tr><td data-l="Format"><b>BF16</b></td><td data-l="Bytes">2</td><td data-l="Used for">Default for training and inference</td><td data-l="Note">Same range as FP32 (8 exponent bits), less precision; rarely overflows</td></tr>
 <tr><td data-l="Format"><b>FP16</b></td><td data-l="Bytes">2</td><td data-l="Used for">Inference, older training</td><td data-l="Note">More precision, smaller range; training needs loss scaling</td></tr>
 <tr><td data-l="Format"><b>FP8</b> (E4M3, E5M2)</td><td data-l="Bytes">1</td><td data-l="Used for">Fast inference and increasingly training on H100+</td><td data-l="Note">Needs per-tensor or per-block scaling</td></tr>
 <tr><td data-l="Format"><b>INT8 / INT4</b></td><td data-l="Bytes">1 / 0.5</td><td data-l="Used for">Quantised inference weights (GPTQ, AWQ, GGUF)</td><td data-l="Note">Weight-only quantisation mainly helps memory-bound decoding</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: measuring with different rulers</h4><p>A ruler marked in millimetres (FP32) is precise; one marked in centimetres (BF16) is good enough for most furniture; a stick with five marks (INT4) is rough but very light to carry. Pick the lightest ruler that still makes the furniture fit.</p></div>
 <div class="card"><h4>Mixed precision</h4><p>Training keeps an FP32 master copy of weights and optimizer states but does the heavy maths in BF16 (or FP8), getting most of the speed with stable training. Lesson 09 counts the memory this needs.</p></div></div>`},
{id: "kernels", nav: "Kernels", part: "Kernels, fusion and FlashAttention", h2: "Each GPU operation is a kernel; the fastest code moves data to HBM as rarely as possible",
 html: `<div class="two"><div>
 <ul class="clean"><li>A <b>kernel</b> is a function launched on the GPU. Naive code runs many small kernels, each reading inputs from HBM and writing outputs back.</li><li><b>Kernel fusion</b> combines steps (for example, matmul + bias + activation) so intermediate results stay on-chip. Compilers like <code>torch.compile</code> and languages like Triton make this easier.</li><li><b>CUDA graphs</b> record a sequence of kernels and replay it, cutting launch overhead: important for small-batch decoding.</li></ul>
 <div class="card"><h4>FlashAttention</h4><p>Standard attention writes an N × N score matrix to HBM, which explodes with long contexts. FlashAttention computes attention in <b>tiles that fit in SRAM</b>, using a running softmax, and never stores the full matrix. Same exact result, far less memory traffic: faster, and memory grows linearly with sequence length instead of quadratically.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: cooking dal without trips to the store room</h4><p>Naive: fetch dal, wash, put back; fetch again, boil, put back; fetch again, temper. Fused: bring it to the counter once and finish the whole dish there.</p></div>
 <div class="card"><h4>Do you need to write CUDA?</h4><p>For most AI infra roles, no. You need to know <i>why</i> fused kernels and FlashAttention are faster, recognise when a workload is launch-bound or memory-bound, and choose engines (vLLM, TensorRT-LLM, SGLang) that already use them. Kernel authors are a specialised subset of roles.</p></div>
 </div></div>`},
{id: "multi", nav: "Multi-GPU", part: "Connecting GPUs", h2: "Inside a server GPUs talk over NVLink; between servers over InfiniBand or RoCE; slow links limit parallelism",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Link</th><th>Connects</th><th>Approx. bandwidth</th></tr></thead><tbody>
 <tr><td data-l="Link"><b>PCIe Gen5 x16</b></td><td data-l="Connects">GPU ↔ CPU (and GPUs without NVLink)</td><td data-l="Approx. bandwidth">~64 GB/s each way</td></tr>
 <tr><td data-l="Link"><b>NVLink (H100)</b></td><td data-l="Connects">GPUs within a server, via NVSwitch</td><td data-l="Approx. bandwidth">~900 GB/s per GPU total</td></tr>
 <tr><td data-l="Link"><b>InfiniBand / RoCE</b></td><td data-l="Connects">Servers in a cluster</td><td data-l="Approx. bandwidth">~400 Gb/s (≈50 GB/s) per network card; several cards per server</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Why topology matters</h4><p>Tensor parallelism exchanges data every layer, so it stays inside one NVLink server. Data and pipeline parallelism communicate less often and can cross servers. Lesson 09 builds on this.</p></div>
 <div class="card"><h4>Sharing one GPU</h4><p><b>MIG</b> (multi-instance GPU, on A100 and H100) splits one GPU into up to seven isolated slices with their own memory: good for many small models. <b>Time-slicing</b> shares a GPU without isolation. Both raise utilisation for small workloads.</p></div></div>`},
{id: "profile", nav: "Profiling", part: "Profiling and utilisation", h2: "\"GPU utilisation 100%\" only means a kernel was running; it doesn't mean the GPU was busy",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Metric</th><th>What it tells you</th></tr></thead><tbody>
 <tr><td data-l="Metric"><b>nvidia-smi "GPU-Util"</b></td><td data-l="What it tells you">Share of time any kernel was running; a tiny kernel counts as 100%</td></tr>
 <tr><td data-l="Metric"><b>SM activity / occupancy</b></td><td data-l="What it tells you">How many SMs and warps were actually busy</td></tr>
 <tr><td data-l="Metric"><b>Memory bandwidth utilisation</b></td><td data-l="What it tells you">Whether you're near the memory roof</td></tr>
 <tr><td data-l="Metric"><b>MFU</b> (model FLOPs utilisation)</td><td data-l="What it tells you">Useful model FLOPs per second ÷ peak; 35–55% is good for large training runs</td></tr>
 <tr><td data-l="Metric"><b>Tokens/s per GPU, cost per million tokens</b></td><td data-l="What it tells you">What the business cares about for inference</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>Tools</h4><p>NVIDIA Nsight Systems (timeline of kernels, CPU gaps, data copies), Nsight Compute (one kernel in depth), the PyTorch profiler, and DCGM for cluster-wide metrics in Prometheus and Grafana.</p></div>
 <div class="card"><h4>Common culprits</h4><ul class="clean"><li>Data loading on the CPU starves the GPU.</li><li>Many tiny kernels: launch overhead dominates.</li><li>Host ↔ device copies every step.</li><li>Batch too small for the hardware.</li><li>Waiting on communication between GPUs.</li></ul></div>
 </div></div>`}
],
widgets: {
 memsteps: {type: "steps", title: "The memory hierarchy (H100-class, approximate)", items: [
  ["Registers", "<p>Per thread, fastest, tiny. Where the arithmetic actually happens.</p>"],
  ["Shared memory / L1 (SRAM)", "<p>Up to a few hundred KB per streaming multiprocessor (132 SMs on H100 SXM). Programmable scratchpad for tiles. Very high bandwidth.</p>"],
  ["L2 cache", "<p>Tens of MB shared by all SMs.</p>"],
  ["HBM (GPU memory)", "<p>80 GB at ~3.35 TB/s. Holds weights, activations, KV cache. The 'memory' in out-of-memory errors.</p>"],
  ["CPU RAM over PCIe", "<p>Hundreds of GB to TBs, but only ~64 GB/s each way. Offloading here is slow; avoid it in hot paths.</p>"],
  ["Other GPUs (NVLink / network)", "<p>NVLink inside a server, InfiniBand or RoCE between servers. Used by parallel training and multi-GPU inference.</p>"]]},
 roof: {type: "custom", render: el => {
  el.classList.add("demo");
  const G = [["L4", 120, 0.3], ["A100 80GB", 312, 2.0], ["H100 SXM", 990, 3.35], ["H200", 990, 4.8]];
  el.innerHTML = `<h4>Roofline: is decoding memory- or compute-bound?</h4>
  <label class="field"><span>GPU: <b id="vg">H100 SXM</b></span><input type="range" id="g" min="0" max="3" step="1" value="2"></label>
  <label class="field"><span>Batch size (requests decoded together): <b id="vb">1</b></span><input type="range" id="b" min="0" max="10" step="1" value="0"></label>
  <label class="field"><span>Weight bytes per parameter: <b id="vw">2 (BF16)</b></span><input type="range" id="w" min="0" max="2" step="1" value="2"></label>
  <div class="ctx" id="rout"></div>`;
  const W = [[0.5, "0.5 (INT4)"], [1, "1 (FP8 / INT8)"], [2, "2 (BF16)"]];
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const [gn, F, B] = G[g("g")], bs = 2 ** g("b"), [wb, wl] = W[g("w")];
   el.querySelector("#vg").textContent = gn; el.querySelector("#vb").textContent = bs; el.querySelector("#vw").textContent = wl;
   const ai = 2 * bs / wb, ridge = F / B, att = Math.min(F, ai * B), pct = att / F * 100;
   el.querySelector("#rout").innerHTML = `<div class="ctxrow"><span>Arithmetic intensity</span><div class="t"><i style="width:${Math.min(100, ai / ridge * 100)}%"></i></div><span class="v">${ai.toFixed(0)} FLOP/B</span></div><div class="ctxrow"><span>Ridge point</span><div class="t"><i style="width:100%;opacity:.35"></i></div><span class="v">${ridge.toFixed(0)} FLOP/B</span></div><div class="ctxrow"><span>Attainable compute</span><div class="t"><i class="o" style="width:${pct}%"></i></div><span class="v">${att.toFixed(0)} TFLOPS (${pct.toFixed(0)}%)</span></div><p style="margin:8px 0 0">${ai < ridge ? `<b>Memory-bound.</b> Bigger batches or smaller weights raise intensity. (KV cache reads, ignored here, make real decoding even more memory-bound.)` : `<b>Compute-bound.</b> More batching won't help much; you're at the compute roof.`}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "GPUs run thousands of threads and tensor cores fed by a memory hierarchy (registers, SRAM, L2, HBM, PCIe, NVLink/InfiniBand); size hardware by memory, bandwidth and dense TFLOPS at your precision; use the roofline (intensity vs ridge point) to see that batch-1 decoding is memory-bound and batching or smaller formats raise intensity; prefer BF16, FP8 and INT4 where quality allows; fused kernels, CUDA graphs and FlashAttention cut memory traffic and launch overhead; topology decides parallelism; MIG shares GPUs; and profile with Nsight, DCGM and MFU rather than nvidia-smi utilisation.",
qa: [
 ["Why are GPUs good for neural networks?", "Thousands of parallel cores and tensor cores for the matrix multiplies that dominate neural networks.", ""],
 ["What are the levels of GPU memory?", "Registers, shared memory/L1 (SRAM), L2, HBM; then CPU RAM over PCIe and other GPUs over NVLink or network.", ""],
 ["What three GPU specs matter most for LLMs?", "Memory capacity, memory bandwidth, dense tensor TFLOPS at the precision you use.", ""],
 ["What is arithmetic intensity?", "FLOPs performed per byte moved from memory.", ""],
 ["What's the ridge point of an H100?", "About 990 TFLOPS ÷ 3.35 TB/s ≈ 295 FLOPs per byte.", ""],
 ["Why is batch-1 decoding memory-bound?", "Each 2-byte weight is used for ~2 FLOPs: ~1 FLOP per byte, far below the ridge.", ""],
 ["Why does batching help decoding?", "Each loaded weight is reused for every request in the batch, raising intensity roughly by the batch size.", ""],
 ["BF16 vs FP16?", "BF16 has FP32's range with less precision, so it rarely overflows; FP16 has more precision but smaller range.", ""],
 ["What does FlashAttention do?", "Computes exact attention in SRAM-sized tiles without writing the N×N matrix to HBM, cutting memory traffic and memory use.", ""],
 ["What is kernel fusion?", "Combining several operations into one kernel so intermediates stay on-chip.", ""],
 ["NVLink vs InfiniBand?", "NVLink connects GPUs inside a server at very high bandwidth; InfiniBand or RoCE connects servers.", ""],
 ["Why is nvidia-smi utilisation misleading?", "It reports time any kernel ran, not how busy the SMs were; use SM activity, bandwidth utilisation and MFU.", ""]
],
gloss: [
 ["SM", "Streaming multiprocessor: a GPU's main compute block."],
 ["Tensor core", "A unit that multiplies small matrix tiles very fast."],
 ["HBM", "High-bandwidth memory: the GPU's main memory."],
 ["SRAM", "Small, very fast on-chip memory."],
 ["TFLOPS", "Trillions of floating-point operations per second."],
 ["Arithmetic intensity", "FLOPs per byte of memory traffic."],
 ["Roofline model", "A chart of attainable performance vs arithmetic intensity."],
 ["Ridge point", "Intensity where a chip switches from memory- to compute-bound."],
 ["BF16", "16-bit format with FP32's range."],
 ["FP8", "8-bit floating point used on newer GPUs."],
 ["Kernel", "A function that runs on the GPU."],
 ["Kernel fusion", "Merging operations into one kernel."],
 ["FlashAttention", "A tiled, memory-efficient exact attention algorithm."],
 ["CUDA graph", "A recorded sequence of kernels replayed with low overhead."],
 ["NVLink", "NVIDIA's high-speed GPU-to-GPU link."],
 ["InfiniBand", "A high-speed network for clusters."],
 ["MIG", "Multi-instance GPU: splitting one GPU into isolated slices."],
 ["MFU", "Model FLOPs utilisation: useful FLOPs ÷ peak FLOPs."],
 ["DCGM", "NVIDIA's tool for GPU monitoring in clusters."]
]
};
