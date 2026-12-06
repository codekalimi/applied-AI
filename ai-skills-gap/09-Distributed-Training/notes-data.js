window.NOTES = {
brand: "Lesson 09 · Distributed training",
footer: "Lesson 9 of the AI Skills Gap course, written for this site. It explains how training and large fine-tuning runs are split across many GPUs: training memory, data parallelism, ZeRO and FSDP, tensor and pipeline parallelism, combining them, and running large jobs reliably. Course 6 trained a small model on one GPU; this is what changes at scale. Figures are rules of thumb for mixed-precision Adam training.",
hero: {
 h1: "Training needs about 16 bytes per parameter before activations, so even a 7B model won't fit on one 80 GB GPU. Distributed training is the set of ways to split the model, the data and the work.",
 lead: "Infra interviews ask you to <b>train or fine-tune a model across N GPUs</b>. That needs: <b>training memory maths</b>, <b>data parallelism</b> and all-reduce, <b>ZeRO stages and FSDP</b> for sharding optimizer states, gradients and weights, <b>tensor parallelism</b> inside a server, <b>pipeline parallelism</b> across servers, how to <b>combine</b> them (plus expert and sequence parallelism), and <b>operations</b>: checkpoints, failures, MFU and cost.",
 three: "Mixed-precision Adam training stores weights, gradients, FP32 master weights and two optimizer moments: about 16 bytes per parameter, plus activations. Data parallelism copies the model and splits the batch; ZeRO/FSDP shards the optimizer states, gradients and weights across data-parallel GPUs so each holds only a slice; tensor parallelism splits each layer's matrices across GPUs in one NVLink server; pipeline parallelism splits layers into stages across servers. Big runs combine all three, checkpoint often because hardware fails, and are judged by MFU and cost.",
 stations: [["why", "Why distribute", "Memory and time"], ["memory", "Training memory", "16 bytes per parameter", 1], ["ddp", "Data parallel", "Copy model, split batch"], ["zero", "ZeRO + FSDP", "Shard the state", 1], ["tp", "Tensor parallel", "Split each layer"], ["pp", "Pipeline parallel", "Split the layers"], ["combine", "Combining them", "3D, experts, sequence"], ["ops", "Running big jobs", "Checkpoints, failures, MFU"]]
},
sections: [
{id: "why", nav: "Why", part: "Why distribute training", h2: "Two walls: the model doesn't fit in memory, and one GPU would take years",
 html: `<div class="two"><div>
 <div class="card"><h4>The time wall</h4><p>Training compute ≈ <b>6 × parameters × training tokens</b> FLOPs (2 for the forward pass, 4 for the backward). A 7B model on 1 trillion tokens ≈ 4.2 × 10<sup>22</sup> FLOPs. One H100 at a realistic 40% of peak (~400 TFLOPS) needs about 1.05 × 10<sup>8</sup> seconds: <b>over 3 years</b>. On 256 GPUs with good scaling: about 5 days.</p></div>
 <div class="card"><h4>The memory wall</h4><p>About 16 bytes per parameter for mixed-precision Adam: 7B × 16 = 112 GB before activations. Bigger than one 80 GB GPU.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: building a metro line</h4><p>One crew would take decades and couldn't carry all the materials. So you split the work: several crews dig different stretches (data parallel), big machines are shared between crews (sharding), and each station is built in stages (pipeline).</p></div>
 <div class="say"><h4>Interview framing</h4><p>"I first check whether it's a memory problem, a time problem or both, then pick the parallelism that fixes that with the least communication."</p></div>
 </div></div>`},
{id: "memory", nav: "Memory", part: "Training memory", h2: "Weights + gradients + optimizer states + activations; the optimizer states are the surprise",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>Bytes per parameter</th></tr></thead><tbody>
 <tr><td data-l="Item">BF16 weights</td><td data-l="Bytes">2</td></tr>
 <tr><td data-l="Item">BF16 gradients</td><td data-l="Bytes">2</td></tr>
 <tr><td data-l="Item">FP32 master weights</td><td data-l="Bytes">4</td></tr>
 <tr><td data-l="Item">Adam first moment (FP32)</td><td data-l="Bytes">4</td></tr>
 <tr><td data-l="Item">Adam second moment (FP32)</td><td data-l="Bytes">4</td></tr>
 <tr><td data-l="Item"><b>Total model state</b></td><td data-l="Bytes"><b>16</b></td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>Activations</h4><p>Saved outputs of each layer for the backward pass; grow with batch size × sequence length × hidden size × layers. <b>Activation (gradient) checkpointing</b> saves only some and recomputes the rest during backward: roughly a third more compute for much less memory.</p></div>
 <div class="card"><h4>Fine-tuning is cheaper</h4><p>LoRA trains small adapter matrices, so gradients and optimizer states are tiny; the frozen base model can even be 4-bit (QLoRA). That's why a 7–8B model can be LoRA-tuned on one GPU (Course 6).</p></div>
 </div><div data-w="trainmem"></div></div>`},
{id: "ddp", nav: "Data parallel", part: "Data parallelism (DDP)", h2: "Every GPU holds the whole model, processes a different slice of the batch, then all GPUs average gradients",
 html: `<div class="two"><div>
 <ol class="steps"><li>Copy the model to every GPU.</li><li>Split each global batch into per-GPU micro-batches.</li><li>Forward and backward locally.</li><li><b>All-reduce</b> gradients so every GPU has the average.</li><li>Every GPU applies the same update; copies stay identical.</li></ol>
 <div class="card"><h4>Ring all-reduce</h4><p>GPUs pass gradient chunks around a ring; each GPU sends and receives about 2× the gradient size regardless of how many GPUs there are, so it scales well. NCCL implements it; PyTorch DDP overlaps it with the backward pass.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: exam papers marked by many teachers</h4><p>Each teacher (GPU) has the same marking scheme (model) and marks a different pile. At the end they compare notes and agree on the changes to the scheme (all-reduce), so everyone keeps an identical copy.</p></div>
 <div class="card bad"><h4>Limit</h4><p>Every GPU must hold the full model state. Fine for models that fit (small models, LoRA fine-tuning); not for 7B+ full training.</p></div>
 <div class="card"><h4>Global batch size</h4><p>More GPUs = bigger global batch. Very large batches may need learning-rate adjustments; gradient accumulation can simulate big batches on fewer GPUs.</p></div>
 </div></div>`},
{id: "zero", nav: "ZeRO / FSDP", part: "ZeRO and FSDP: sharding the model state", h2: "Keep data parallelism, but stop every GPU storing identical copies of everything",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Stage</th><th>Sharded across N GPUs</th><th>Per-GPU model state</th></tr></thead><tbody>
 <tr><td data-l="Stage"><b>DDP (none)</b></td><td data-l="Sharded">Nothing</td><td data-l="Per GPU">16P</td></tr>
 <tr><td data-l="Stage"><b>ZeRO-1</b></td><td data-l="Sharded">Optimizer states</td><td data-l="Per GPU">4P + 12P/N</td></tr>
 <tr><td data-l="Stage"><b>ZeRO-2</b></td><td data-l="Sharded">+ gradients</td><td data-l="Per GPU">2P + 14P/N</td></tr>
 <tr><td data-l="Stage"><b>ZeRO-3 / FSDP full shard</b></td><td data-l="Sharded">+ weights</td><td data-l="Per GPU">16P/N</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>The cost</h4><p>Stage 3 must <b>all-gather</b> each layer's weights just before using it and free them after, so communication rises (about 1.5× DDP's volume). With fast links and overlap it's usually worth it. Offloading states to CPU RAM or NVMe saves more memory at a large speed cost.</p></div>
 <div class="card"><h4>Tools</h4><p>DeepSpeed implements ZeRO 1–3 and offload. PyTorch <b>FSDP</b> (and FSDP2) is the native equivalent of ZeRO-3 with options for partial sharding.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a shared library instead of personal copies</h4><p>Instead of every student buying the full 12-volume encyclopaedia, each keeps two volumes and they lend each other the volume needed for today's lesson, returning it afterwards.</p></div>
 <div class="say"><h4>Interview line</h4><p>"For a 7B full fine-tune on 8 × 80 GB GPUs, FSDP full sharding gives 112 GB ÷ 8 = 14 GB of model state per GPU, leaving room for activations. Plain DDP would need 112 GB per GPU and fail."</p></div>
 </div></div>`},
{id: "tp", nav: "Tensor parallel", part: "Tensor parallelism", h2: "Split each layer's big matrices across GPUs, so every GPU computes part of every layer",
 html: `<div class="two"><div>
 <ul class="clean"><li>Megatron-style: split the MLP's first matrix by columns and the second by rows, so each GPU computes its slice and one all-reduce combines them. Attention heads split across GPUs naturally.</li><li>Communication happens <b>inside every layer, twice per layer in the forward pass</b>, so it needs NVLink: keep tensor parallelism within one server (typically 2, 4 or 8 GPUs).</li><li>Reduces weights, activations and compute per GPU, and lowers latency per step.</li><li>Also used for <b>inference</b> of models too big for one GPU (Lesson 10).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: four cooks on one big dish</h4><p>Each cook chops a quarter of the vegetables for every step, and they combine at the end of each step. Fast, but they must stand at the same counter and talk constantly (NVLink).</p></div>
 <div class="card bad"><h4>Doesn't stretch far</h4><p>Across servers, the per-layer communication over InfiniBand becomes the bottleneck. Beyond one server, add pipeline or data parallelism instead.</p></div>
 </div></div>`},
{id: "pp", nav: "Pipeline", part: "Pipeline parallelism", h2: "Put groups of layers on different GPUs and stream micro-batches through like an assembly line",
 html: `<div class="two"><div>
 <ul class="clean"><li>Stage 1 holds layers 1–20, stage 2 layers 21–40, and so on. Only activations pass between stages, so communication is light and can cross servers.</li><li>Problem: the <b>pipeline bubble</b>. With one batch, stage 2 waits while stage 1 works.</li><li>Fix: split the batch into many <b>micro-batches</b> so stages work on different ones at once; schedules like <b>1F1B</b> (one forward, one backward) and interleaving shrink the bubble.</li><li>Bubble fraction ≈ (stages − 1) ÷ (micro-batches + stages − 1).</li></ul>
 </div><div data-w="bubble"></div></div>`},
{id: "combine", nav: "Combine", part: "Combining parallelisms", h2: "Tensor inside a server, pipeline across servers, data parallel (with sharding) across groups",
 html: `<div class="two"><div>
 <div class="card"><h4>3D parallelism</h4><p>Total GPUs = TP × PP × DP. Example: 512 GPUs = TP 8 (one server) × PP 4 (four servers per model copy) × DP 16 (sixteen copies with ZeRO-1). Each dimension matches the network: chattiest inside NVLink, lightest across the whole cluster.</p></div>
 <div class="card"><h4>Other dimensions</h4><ul class="clean"><li><b>Expert parallelism</b>: for mixture-of-experts models, different experts live on different GPUs; tokens are routed with all-to-all communication.</li><li><b>Sequence / context parallelism</b>: split long sequences across GPUs to fit very long contexts.</li></ul></div>
 </div><div>
 <div class="card"><h4>A practical decision order</h4><ol class="steps"><li>Model fits on one GPU with LoRA? Single GPU or DDP.</li><li>Doesn't fit for full training? FSDP / ZeRO-3 within and across nodes.</li><li>Still too big or too slow per step? Add tensor parallel inside servers.</li><li>Hundreds of GPUs, very big model? Add pipeline parallel across servers.</li><li>MoE or very long context? Expert or sequence parallel.</li></ol></div>
 <div class="say"><h4>Tools</h4><p>PyTorch (DDP, FSDP2, tensor parallel APIs), DeepSpeed, Megatron-LM / Megatron Core, torchtitan, and Ray Train for orchestration.</p></div>
 </div></div>`},
{id: "ops", nav: "Operations", part: "Running big training jobs", h2: "At hundreds of GPUs something fails every few days; design for it",
 html: `<div class="grid2"><div class="card"><h4>Checkpointing</h4><p>Save model and optimizer state regularly (sharded, ideally asynchronously) so a failure loses minutes, not days. Test restoring before you need it.</p></div>
 <div class="card"><h4>Failures</h4><p>GPU errors, network flaps, stragglers. Health checks before and during the run, automatic restart from the last checkpoint, spare nodes; elastic training can continue with fewer nodes.</p></div>
 <div class="card"><h4>Efficiency</h4><p>Track <b>MFU</b> (35–55% is good at scale), tokens per second per GPU, and communication time share. Overlap communication with computation.</p></div>
 <div class="card"><h4>Data pipeline</h4><p>Pre-tokenised, sharded datasets streamed from fast storage; deterministic ordering so restarts don't repeat or skip data.</p></div>
 <div class="card"><h4>Scheduling</h4><p>Slurm or Kubernetes (with gang scheduling so all workers start together); topology-aware placement on the same network spine.</p></div>
 <div class="card"><h4>Cost</h4><p>GPU-hours = total FLOPs ÷ (peak × MFU × 3,600). Multiply by price; add failures and evaluation runs. Spot capacity is cheaper but needs good checkpointing.</p></div></div>`}
],
widgets: {
 trainmem: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Per-GPU model state for full training</h4>
  <label class="field"><span>Parameters: <b id="vp">7</b>B</span><input type="range" id="p" min="0.5" max="180" step="0.5" value="7"></label>
  <label class="field"><span>Data-parallel GPUs N: <b id="vn">8</b></span><input type="range" id="n" min="1" max="512" step="1" value="8"></label>
  <label class="field"><span>Tensor-parallel degree: <b id="vt">1</b></span><input type="range" id="t" min="0" max="3" step="1" value="0"></label>
  <div class="ctx" id="tout"></div>`;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const P = g("p"), N = g("n"), T = 2 ** g("t"), Pp = P / T;
   el.querySelector("#vp").textContent = P; el.querySelector("#vn").textContent = N; el.querySelector("#vt").textContent = T;
   const rows = [["DDP", 16 * Pp], ["ZeRO-1", 4 * Pp + 12 * Pp / N], ["ZeRO-2", 2 * Pp + 14 * Pp / N], ["ZeRO-3 / FSDP", 16 * Pp / N]];
   const mx = Math.max(...rows.map(r => r[1]), 80);
   el.querySelector("#tout").innerHTML = rows.map(([t, v]) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${v <= 60 ? "" : "o"}" style="width:${v / mx * 100}%"></i></div><span class="v">${v.toFixed(1)} GB ${v <= 60 ? "✓" : "✗"}</span></div>`).join("") + `<p style="margin:8px 0 0">✓ = leaves ~20 GB of an 80 GB GPU for activations (which depend on batch and sequence length; checkpointing shrinks them). Total GPUs here = ${N * T}.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 bubble: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Pipeline bubble</h4>
  <label class="field"><span>Pipeline stages: <b id="vs">4</b></span><input type="range" id="s" min="2" max="16" step="1" value="4"></label>
  <label class="field"><span>Micro-batches per step: <b id="vm">4</b></span><input type="range" id="m" min="1" max="64" step="1" value="4"></label>
  <div class="ctx" id="bout"></div>`;
  const draw = () => { const s = +el.querySelector("#s").value, m = +el.querySelector("#m").value; el.querySelector("#vs").textContent = s; el.querySelector("#vm").textContent = m;
   const b = (s - 1) / (m + s - 1);
   el.querySelector("#bout").innerHTML = `<div class="ctxrow"><span>Idle (bubble)</span><div class="t"><i class="o" style="width:${b * 100}%"></i></div><span class="v">${(b * 100).toFixed(0)}%</span></div><div class="ctxrow"><span>Useful work</span><div class="t"><i style="width:${(1 - b) * 100}%"></i></div><span class="v">${((1 - b) * 100).toFixed(0)}%</span></div><p style="margin:8px 0 0">${b > 0.3 ? "Too much idle time: use more micro-batches (aim for several times the number of stages)." : "Reasonable. More micro-batches shrink the bubble further but each gets smaller, which can hurt GPU efficiency."}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "Training compute is about 6 × parameters × tokens and mixed-precision Adam needs about 16 bytes per parameter plus activations, so large models need many GPUs: data parallelism copies the model and all-reduces gradients; ZeRO-1/2/3 and FSDP shard optimizer states, gradients and weights across data-parallel GPUs at extra communication cost; tensor parallelism splits each layer within an NVLink server; pipeline parallelism splits layers across servers with micro-batches to shrink the bubble; large runs combine them (plus expert and sequence parallelism), checkpoint often, and are judged by MFU and cost.",
qa: [
 ["How many FLOPs does training take?", "About 6 × parameters × training tokens.", ""],
 ["How much memory per parameter for mixed-precision Adam?", "About 16 bytes: BF16 weights and gradients (4), FP32 master weights (4), two FP32 Adam moments (8). Plus activations.", ""],
 ["What is activation checkpointing?", "Saving only some activations and recomputing the rest during backward: less memory, ~a third more compute.", ""],
 ["How does data parallelism work?", "Each GPU has a full model copy and a slice of the batch; gradients are averaged with all-reduce.", ""],
 ["What are ZeRO stages 1, 2 and 3?", "Shard optimizer states; plus gradients; plus weights across data-parallel GPUs.", ""],
 ["FSDP vs ZeRO-3?", "Essentially the same idea: PyTorch's native fully sharded data parallel.", ""],
 ["Why keep tensor parallelism inside one server?", "It communicates inside every layer, so it needs NVLink bandwidth.", ""],
 ["What is the pipeline bubble?", "Idle time while stages wait; reduced with many micro-batches and schedules like 1F1B.", ""],
 ["What is 3D parallelism?", "Tensor × pipeline × data parallelism combined, matched to the network topology.", ""],
 ["What is expert parallelism?", "Placing different MoE experts on different GPUs with all-to-all routing of tokens.", ""],
 ["How do you make big runs reliable?", "Frequent sharded (async) checkpoints, health checks, automatic restarts, spare nodes, deterministic data.", ""],
 ["How do you estimate GPU-hours?", "Total FLOPs ÷ (peak FLOPs × MFU × 3,600).", ""]
],
gloss: [
 ["Data parallelism", "Copies of the model on each GPU, each processing different data."],
 ["All-reduce", "A collective that sums (or averages) values across GPUs and gives everyone the result."],
 ["Ring all-reduce", "An efficient all-reduce passing chunks around a ring of GPUs."],
 ["NCCL", "NVIDIA's library for GPU collective communication."],
 ["ZeRO", "Zero Redundancy Optimizer: sharding training state across GPUs."],
 ["FSDP", "Fully Sharded Data Parallel: PyTorch's ZeRO-3-style sharding."],
 ["Tensor parallelism", "Splitting each layer's matrices across GPUs."],
 ["Pipeline parallelism", "Splitting layers into stages on different GPUs."],
 ["Micro-batch", "A slice of a batch that flows through the pipeline."],
 ["Pipeline bubble", "Idle time in pipeline parallelism."],
 ["1F1B", "A pipeline schedule alternating one forward and one backward pass."],
 ["Expert parallelism", "Placing mixture-of-experts experts on different GPUs."],
 ["Activation checkpointing", "Recomputing activations to save memory."],
 ["Gradient accumulation", "Summing gradients over several small batches before an update."],
 ["Gang scheduling", "Starting all workers of a job together."],
 ["MFU", "Model FLOPs utilisation."]
]
};
