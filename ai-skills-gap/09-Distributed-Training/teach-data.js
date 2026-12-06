window.TEACH = {
h1: "\"Fine-tune a 70B model on our data. You have 32 H100s.\" Distributed training is how you turn that sentence into a plan that fits in memory and finishes this month.",
lead: "I'd teach distributed training as <b>a ladder from one GPU to a 3D-parallel cluster run</b>, where each rung is forced by either the memory wall or the time wall, and adds exactly one kind of communication.",
memo: {h4: "The questions to memorize", html: "Is it a <b>memory</b> or <b>time</b> problem?<br>What does each GPU <b>hold</b>? (16 bytes/param ÷ sharding)<br>What do GPUs <b>send</b>, over which <b>link</b>?", note: "Memory, time, links."},
meters: ["Scale reached", "Communication complexity"],
nextLabel: "Add a GPU dimension →",
chips: [["ONE", "Single GPU"], ["LORA", "LoRA / QLoRA"], ["DDP", "Data parallel"], ["FSDP", "FSDP / ZeRO-3"], ["CKPT", "Activation checkpointing"], ["TP", "Tensor parallel"], ["PP", "Pipeline parallel"], ["OPS", "Fault tolerance"]],
ladder: [
 {name: "Single GPU", add: ["ONE"], q: 10, c: 3, complaint: "Full fine-tune of 7B: out of memory immediately.", why: "16 bytes × 7B = 112 GB.", fix: "Nothing yet.", cost: "One GPU.", measure: "Peak memory."},
 {name: "LoRA / QLoRA", add: ["LORA"], q: 25, c: 6, complaint: "7–8B adapters train on one GPU.", why: "Optimizer state only for adapters.", fix: "LoRA; 4-bit base with QLoRA.", cost: "Slight quality gap vs full tuning.", measure: "Eval vs base model."},
 {name: "Data parallel", add: ["DDP"], q: 38, c: 14, complaint: "8× faster LoRA runs; full fine-tune still OOMs.", why: "Every GPU holds everything.", fix: "DDP with all-reduce.", cost: "Gradient communication.", measure: "Scaling efficiency."},
 {name: "FSDP / ZeRO-3", add: ["FSDP"], q: 52, c: 26, complaint: "Full fine-tune of 7B fits on 8 GPUs.", why: "Redundant model state.", fix: "Shard states, grads, weights.", cost: "~1.5× communication.", measure: "Per-GPU memory, step time."},
 {name: "Activation checkpointing", add: ["CKPT"], q: 62, c: 30, complaint: "Longer sequences and bigger batches fit.", why: "Activations dominate.", fix: "Recompute activations in backward.", cost: "~30% more compute.", measure: "Memory vs step time."},
 {name: "Tensor parallel", add: ["TP"], q: 74, c: 42, complaint: "70B layers split across 8 NVLinked GPUs.", why: "Single layers and activations too big; steps too slow.", fix: "TP = 8 inside each server.", cost: "Per-layer all-reduces.", measure: "Communication share."},
 {name: "Pipeline parallel", add: ["PP"], q: 85, c: 54, complaint: "Model spans servers efficiently.", why: "TP can't cross servers.", fix: "PP across servers with micro-batches.", cost: "Bubble.", measure: "Bubble fraction, MFU."},
 {name: "Fault tolerance", add: ["OPS"], q: 95, c: 60, complaint: "Node failures cost minutes, not days.", why: "Where you land.", fix: "Async sharded checkpoints, health checks, auto-restart.", cost: "Storage, engineering.", measure: "Goodput: useful time ÷ total time."}
],
principles: {h2: "Five rules for distributed training", items: [
 ["Do the memory sum first", "16 bytes per parameter plus activations."],
 ["Prefer the cheapest fix", "LoRA before full tuning; FSDP before 3D parallelism."],
 ["Match parallelism to links", "Tensor inside NVLink, pipeline across servers, data everywhere."],
 ["Overlap communication", "Hide all-reduces and all-gathers behind compute."],
 ["Assume failure", "Checkpoints and restarts are part of the design."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: 70B fine-tune on 32 H100s", h2: "Plan it in numbers",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Option A: LoRA</h4><p>Base in BF16 = 140 GB; FSDP shards it across 8 GPUs (~17.5 GB each), adapters and their states are small. One 8-GPU server is enough; use the other 24 GPUs for parallel experiments.</p></div><div class="card"><h4>Option B: full fine-tune</h4><p>70B × 16 B = 1,120 GB of state. FSDP over 32 GPUs = 35 GB each, plus activations with checkpointing. Feasible; or TP 8 × FSDP 4 for faster steps.</p></div><div class="card"><h4>Time</h4><p>1B tokens: 6 × 70e9 × 1e9 = 4.2 × 10<sup>20</sup> FLOPs. At 40% MFU on 32 GPUs (~12.7 PFLOPS) ≈ 9 hours.</p></div><div class="card good"><h4>Recommendation</h4><p>Start with LoRA; evaluate against the base. Go full fine-tune only if evals show LoRA falls short. Checkpoint every 30 minutes.</p></div></div>`}],
chooser: {h2: "Which parallelism do I need?", lead: "Tick what's true.", qs: [
 ["lora", "LoRA or QLoRA fine-tuning is acceptable", true], ["fits", "Full model state (16 bytes/param) fits on one GPU", false], ["big", "Model is over ~30B parameters", false], ["servers", "We'll use more than one server", false], ["moe", "Mixture-of-experts model", false]],
 rec: a => { const c = [], w = [];
  if (a.lora && !a.big) { c.push("Single GPU or DDP + LoRA"); w.push("Cheapest; QLoRA if memory is tight."); }
  if (!a.fits && !a.lora) { c.push("FSDP / ZeRO-3"); w.push("Shard all model state across data-parallel GPUs."); }
  if (a.big) { c.push("Tensor parallel inside servers"); w.push("Split layers across NVLinked GPUs; combine with FSDP."); }
  if (a.big && a.servers) { c.push("Pipeline parallel across servers"); w.push("Many micro-batches to keep the bubble small."); }
  if (a.moe) { c.push("Expert parallel"); w.push("Experts on different GPUs; watch all-to-all traffic and load balance."); }
  if (a.fits && !a.big) { c.push("DDP"); w.push("Simple and efficient when everything fits."); }
  return {chips: c, why: w}; }},
calc: {h2: "How long and how much will training take?", lead: "6 × parameters × tokens, divided by what your GPUs really deliver.", fields: [
 {id: "p", label: "Parameters (billions)", min: 0.1, max: 400, step: 0.1, value: 7},
 {id: "t", label: "Training tokens (billions)", min: 1, max: 15000, step: 1, value: 100},
 {id: "g", label: "GPUs", min: 1, max: 4096, step: 1, value: 64},
 {id: "f", label: "Peak dense TFLOPS per GPU (BF16)", min: 100, max: 2500, step: 10, value: 990},
 {id: "m", label: "MFU (%)", min: 10, max: 60, step: 1, value: 40},
 {id: "c", label: "$ per GPU-hour", min: 0.5, max: 10, step: 0.1, value: 3}],
 compute: v => { const fl = 6 * v.p * 1e9 * v.t * 1e9, eff = v.g * v.f * 1e12 * v.m / 100, sec = fl / eff, gh = sec * v.g / 3600, cost = gh * v.c;
  return {rows: [["Wall-clock days", Math.min(1, sec / 86400 / 60), "", (sec / 86400).toFixed(1) + " days"], ["GPU-hours", Math.min(1, gh / 1e6), "o", Math.round(gh).toLocaleString("en-IN")]],
   msg: `${(fl / 1e21).toFixed(1)} × 10<sup>21</sup> FLOPs → about <b>${(sec / 86400).toFixed(1)} days</b> on ${v.g} GPUs and roughly <b>$${Math.round(cost).toLocaleString("en-IN")}</b>, before failures, restarts and evaluation runs (add 10–30%).`}; }},
debug: {h2: "When distributed training goes wrong", rows: [
 ["OOM at step 1", "Model state or activations too big", "FSDP / ZeRO-3, activation checkpointing, smaller micro-batch"],
 ["Adding GPUs barely speeds up", "Communication-bound", "Overlap comms; keep TP inside NVLink; bigger micro-batches"],
 ["Low MFU", "Bubble, small batches, data loading", "More micro-batches; profile; prefetch data"],
 ["Job hangs", "One rank crashed or a collective mismatch", "Timeouts on collectives; health checks; logs per rank"],
 ["Loss spikes or NaN", "LR too high for the global batch; FP16 overflow", "LR warmup and tuning; BF16; gradient clipping"],
 ["Lost days to a node failure", "Rare checkpoints", "Frequent async checkpoints; auto-restart"],
 ["Different results after restart", "Non-deterministic data order", "Deterministic, resumable data loader"]]},
roles: [
 {own: ["Choosing LoRA vs full fine-tune", "Eval of fine-tuned models"], ask: ["\"How would you fine-tune a model on our data?\""], build: ["A LoRA fine-tune with evals vs the base"], deep: "Memory section, chooser, worked example."},
 {own: ["Whether to fine-tune at all", "Training budget and timeline"], ask: ["\"Is fine-tuning a 70B model worth it?\""], build: ["A cost and time estimate with an ADR"], deep: "Calculator, worked example."},
 {own: ["Training clusters", "Parallelism configs", "Reliability and MFU"], ask: ["\"Explain ZeRO stages.\"", "\"Design training for a 70B model on 256 GPUs.\""], build: ["An FSDP run across 2+ nodes with MFU and restart test"], deep: "All sections."}
],
beyond: {h2: "What I'd add", items: [
 ["Scaling laws", "Compute-optimal training balances parameters and tokens; know the idea even if you don't pretrain."],
 ["FP8 training", "Newer GPUs train in FP8 with scaling recipes for big speedups."],
 ["Post-training at scale", "RLHF and DPO runs need generation and training together (Course 6), adding serving inside training."],
 ["Storage", "Checkpoints of large models are terabytes; plan throughput to object storage."],
 ["Goodput", "Track the share of time spent on useful training, not restarts and waiting."]
]},
script: {h2: "45 minutes: \"Design the training setup for a 70B model on 256 H100s.\"", lead: "A classic Infra deep dive.", tl: [
 ["0–5", "Clarify", "Full pretrain or fine-tune? Tokens, deadline, sequence length, budget."],
 ["5–12", "Memory", "1,120 GB of state; activations; why DDP alone fails."],
 ["12–22", "Parallelism", "TP 8 per server, PP across servers, DP with ZeRO-1 across groups; or FSDP if simpler."],
 ["22–30", "Throughput", "6ND FLOPs, MFU target, micro-batches and bubble."],
 ["30–38", "Reliability", "Async checkpoints, health checks, restarts, spare nodes."],
 ["38–45", "Cost + data", "GPU-hours, cost, data pipeline, evaluation during training."]],
 good: ["\"16 bytes per parameter before activations.\"", "\"Tensor parallel stays inside NVLink.\"", "\"Micro-batches shrink the bubble.\"", "\"6 × N × D FLOPs.\"", "\"We'll lose nodes; checkpoint asynchronously.\""],
 bad: ["\"Just use DDP.\"", "Tensor parallel across servers.", "No checkpoint plan.", "No time or cost estimate.", "Ignoring activations in memory."]},
homework: {h2: "This week: train across GPUs", weeks: [
 ["Day 1 · Memory", "Compute model state for 1B, 7B, 70B under DDP and ZeRO stages."],
 ["Day 2 · DDP", "Train a small model with DDP on 2+ GPUs; measure scaling."],
 ["Day 3 · FSDP", "Switch to FSDP; fine-tune a 1–3B model; record memory per GPU."],
 ["Day 4 · Restart", "Kill a worker mid-run; restore from checkpoint; measure lost time."]],
 show: ["Memory table.", "Scaling chart.", "Restart log."],
 why: "Few candidates have actually run multi-GPU training; even a 2-GPU FSDP run with numbers sets you apart."},
drills: {h2: "Scenario questions", practise: ["Memory sum.", "Pick parallelism.", "Name the link."], items: [
 ["Model state for 13B with Adam?", "~208 GB (16 bytes × 13B)."],
 ["13B on 8 × 80 GB with FSDP?", "208 ÷ 8 = 26 GB per GPU plus activations: fits."],
 ["ZeRO-1 on 8 GPUs for 13B?", "4 × 13 + 12 × 13 ÷ 8 ≈ 71.5 GB: too tight with activations."],
 ["Pipeline with 8 stages and 8 micro-batches: bubble?", "7 ÷ 15 ≈ 47%: use more micro-batches."],
 ["TP across two servers is slow. Why?", "Per-layer all-reduces over InfiniBand; keep TP within NVLink."],
 ["How long to train 7B on 100B tokens with 64 H100s at 40% MFU?", "4.2 × 10²¹ FLOPs ÷ ~25 PFLOPS ≈ 1.9 days."],
 ["Cheapest way to adapt an 8B model?", "QLoRA on one GPU."]]},
capstone: {h2: "Lesson 09 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Memory table.</li><li>DDP scaling chart.</li><li>FSDP fine-tune with memory per GPU.</li><li>Restart test.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../10-Serving-at-Scale-on-Kubernetes/index.html">Lesson 10: serving at scale on Kubernetes</a>: getting the trained model to thousands of users.</p></div></div>`}
};
