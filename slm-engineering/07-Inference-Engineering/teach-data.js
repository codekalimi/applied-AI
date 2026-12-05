window.TEACH = {
h1: "\"Why is our LLM slow and expensive to serve?\" Almost always: memory bandwidth. Every answer in this lesson follows from that one fact.",
lead: "I'd teach Session 7 as <b>a ladder of serving optimisations</b>, from a naive one-request-at-a-time loop to a vLLM-style server with speculative decoding. Each rung names what it optimises (compute, memory, or both) and its cost.",
memo: {h4: "The questions to memorize", html: "Are we <b>memory-bound</b> or <b>compute-bound</b>?<br>Are we wasting <b>slots</b> or <b>KV memory</b>?<br>Can a <b>draft model</b> guess for us?", note: "Fewer trips to memory, more work per trip."},
meters: ["Throughput / latency", "Engineering complexity"],
nextLabel: "Next optimisation →",
chips: [["NAIVE", "Naive loop"], ["PRE", "Parallel prefill"], ["KV", "KV cache"], ["QUANT", "Quantisation"], ["BATCH", "Static batching"], ["CB", "Continuous batching"], ["PAGE", "Paged attention"], ["SPEC", "Speculative decoding"]],
ladder: [
 {name: "Naive loop", add: ["NAIVE"], q: 8, c: 4, complaint: "One user, recompute everything each token. Painfully slow.", why: "Quadratic recomputation, idle GPU.", fix: "Full forward pass over all tokens every step.", cost: "Simple code.", measure: "Tokens/s."},
 {name: "Parallel prefill", add: ["PRE"], q: 18, c: 8, complaint: "First token faster; later tokens still slow.", why: "Decode still recomputes history.", fix: "Process the prompt in one parallel pass.", cost: "Low.", measure: "Time to first token."},
 {name: "KV cache", add: ["KV"], q: 38, c: 14, complaint: "Each token now fast; memory grows with context.", why: "Still one user per weight read.", fix: "Cache K,V; compute only the new token's.", cost: "~36 KB/token for a 125M model.", measure: "Speed-up vs length."},
 {name: "Quantisation", add: ["QUANT"], q: 50, c: 18, complaint: "Half or quarter the bytes, faster decode.", why: "GPU still idle with one user.", fix: "INT8/4-bit weights.", cost: "Quality check.", measure: "Tokens/s, eval delta."},
 {name: "Static batching", add: ["BATCH"], q: 64, c: 26, complaint: "Many users per weight read, but slots idle when short answers finish.", why: "Batch waits for the longest request.", fix: "Group requests; run together up to the knee.", cost: "Queueing logic.", measure: "Throughput, utilisation."},
 {name: "Continuous batching", add: ["CB"], q: 76, c: 34, complaint: "No idle slots; KV memory now the limit.", why: "Contiguous KV reservations waste memory.", fix: "Refill finished slots every step.", cost: "Scheduler.", measure: "GPU utilisation."},
 {name: "Paged attention", add: ["PAGE"], q: 87, c: 40, complaint: "Many more concurrent requests fit in memory.", why: "Decode still one token per big-model pass.", fix: "KV cache in on-demand pages (vLLM).", cost: "Use vLLM.", measure: "Max concurrent requests."},
 {name: "Speculative decoding", add: ["SPEC"], q: 95, c: 48, complaint: "Several tokens per big-model pass, identical outputs.", why: "Where you land.", fix: "Small draft proposes k tokens; target verifies in one pass.", cost: "Second model, tuning k.", measure: "Acceptance rate, tokens per target pass."}
],
principles: {h2: "Five rules for fast inference", items: [
 ["Know your bound", "Single-user decode is memory-bound; big batches can become compute-bound."],
 ["Reuse every weight read", "Prefill and batching do more maths per byte."],
 ["Cache, but budget memory", "KV cache grows with context × batch; GQA and paging help."],
 ["Never idle a slot", "Continuous batching beats static."],
 ["Draft cheaply, verify exactly", "Speculative decoding speeds up without changing outputs."]
]},
extra: [{id: "which", nav: "What optimises what", part: "What each technique optimises", h2: "Compute, memory, or both",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Compute utilisation</h4><p>Parallel prefill, batching, continuous batching, speculative decoding.</p></div><div class="card"><h4>Memory capacity</h4><p>Quantisation, paged attention, GQA.</p></div><div class="card"><h4>Avoided work</h4><p>KV cache (trades memory for compute).</p></div><div class="card good"><h4>Bandwidth per token</h4><p>Quantisation (fewer bytes read) and batching/speculation (more tokens per read).</p></div></div>`}],
chooser: {h2: "What should you try first?", lead: "Tick what you see.", qs: [
 ["slowfirst", "Long wait before the first token", false], ["slowper", "Slow token-by-token generation for one user", true], ["many", "Throughput collapses with many users", false], ["oom", "Out of memory with long contexts or many users", false], ["family", "A much smaller model from the same family exists", false]],
 rec: a => { const c = [], w = [];
  if (a.slowfirst) { c.push("Parallel/chunked prefill; prefix caching"); w.push("First-token latency is prefill-bound."); }
  if (a.slowper) { c.push("KV cache + quantisation"); w.push("Decode is bandwidth-bound: fewer bytes, no recomputation."); }
  if (a.many) { c.push("Continuous batching (vLLM)"); w.push("Keep slots full; reuse weight reads."); }
  if (a.oom) { c.push("Paged attention + GQA"); w.push("Cut KV-cache waste and size."); }
  if (a.family) { c.push("Speculative decoding"); w.push("Small same-tokenizer draft, big target verifies."); }
  return {chips: c, why: w}; }},
calc: {h2: "KV cache memory", lead: "2 × layers × heads × head dim × tokens × bytes, per request.", fields: [
 {id: "l", label: "Layers", min: 4, max: 80, value: 12},
 {id: "h", label: "KV heads (fewer with GQA)", min: 1, max: 64, value: 12},
 {id: "d", label: "Head dimension", min: 32, max: 256, step: 32, value: 64},
 {id: "t", label: "Context tokens", min: 256, max: 131072, step: 256, value: 1024},
 {id: "u", label: "Concurrent requests", min: 1, max: 256, value: 16}],
 compute: v => { const per = 2 * v.l * v.h * v.d * v.t * 2, total = per * v.u;
  const fmt = b => b >= 1e9 ? (b / 1e9).toFixed(2) + " GB" : (b / 1e6).toFixed(1) + " MB";
  return {rows: [["Per request", Math.min(1, per / Math.max(total, 1)), "", fmt(per)], ["All requests", 1, "o", fmt(total)]],
   msg: `FP16 KV cache: <b>${fmt(per)}</b> per request, <b>${fmt(total)}</b> for ${v.u} requests. Halve KV heads with GQA and this halves; paged attention stops you reserving it all up front.`}; }},
debug: {h2: "When serving is slow or falls over", rows: [
 ["GPU utilisation low, latency high", "Batch size 1, memory-bound", "Batch requests; continuous batching"],
 ["Generation slows as answers get longer", "No KV cache", "Enable KV cache"],
 ["OOM at long contexts", "KV cache size", "GQA models, paged attention, shorter context, quantised KV"],
 ["Throughput stops improving with more users", "Past the compute knee", "More GPUs; accept higher per-token latency"],
 ["Speculative decoding barely helps", "Low acceptance rate", "Better-matched draft; tune k"],
 ["Different outputs with speculation", "Wrong acceptance rule", "Use min(1, p/q) and residual resampling"],
 ["Long first-token wait", "Huge prompts", "Chunked prefill, prompt/prefix caching"]]},
roles: [
 {own: ["Choosing serving engines", "Latency and cost budgets"], ask: ["\"Why are LLMs memory-bound?\"", "\"What is the KV cache?\""], build: ["A small benchmark: with/without KV cache and batching"], deep: "Ladder, KV demo, knee demo."},
 {own: ["Self-host vs API decisions", "Capacity planning"], ask: ["\"How many GPUs for N users?\"", "\"When would you use speculative decoding?\""], build: ["A capacity sheet: KV memory, throughput at the knee, cost per token"], deep: "Calculator, which-optimises-what."},
 {own: ["vLLM/SGLang/TensorRT-LLM in production", "GPU memory management"], ask: ["\"Explain paged attention.\"", "\"Continuous batching vs static?\""], build: ["vLLM deployment with load test and speculative decoding"], deep: "Continuous batching section, debug table."}
],
beyond: {h2: "What I'd add", items: [
 ["Prefix / prompt caching", "Reuse KV cache across requests sharing a system prompt."],
 ["FlashAttention", "IO-aware attention that keeps work in SRAM; big speed-ups at long context."],
 ["KV-cache quantisation", "Store K,V in 8-bit to fit more requests."],
 ["Tensor parallelism", "Split one large model across GPUs when it doesn't fit."],
 ["SLOs", "Track time to first token and time per output token separately."]
]},
script: {h2: "45 minutes: \"Serve a 7B model to 500 concurrent users cheaply.\"", lead: "An inference system-design interview built on Session 7.", tl: [
 ["0–5", "Clarify", "Latency targets (TTFT, per-token), prompt/answer lengths, traffic shape, GPU budget."],
 ["5–12", "Bound", "Decode is memory-bound: tokens/s ≈ bandwidth ÷ bytes; quantise to INT8/4-bit after evals."],
 ["12–22", "Memory", "KV cache per request × concurrency; GQA model; paged attention."],
 ["22–30", "Throughput", "vLLM continuous batching; find the knee; replicas behind a router."],
 ["30–38", "Latency", "Chunked prefill, prefix caching for shared system prompts, speculative decoding with a 0.5B draft."],
 ["38–45", "Operate", "Autoscaling on queue depth, TTFT/TPOT dashboards, fallback to API on overload."]],
 good: ["\"Decode is memory-bandwidth-bound.\"", "\"KV cache = 2·L·H·D·T·bytes per request.\"", "\"Continuous batching + paged attention via vLLM.\"", "\"Speculative decoding keeps the exact distribution.\"", "\"Separate TTFT and per-token SLOs.\""],
 bad: ["\"Just add more GPUs.\"", "Ignoring KV-cache memory.", "Static batching.", "Thinking speculation lowers quality.", "One latency number."]},
homework: {h2: "This week: measure inference tricks", weeks: [
 ["Day 1 · Baseline", "Generate 200 tokens with a small model; record tokens/s."],
 ["Day 2 · KV cache", "Add a cache; plot speed-up vs length."],
 ["Day 3 · Batching", "Batch 1→32 requests; find the knee."],
 ["Day 4 · Speculation", "Qwen2.5 0.5B draft + 1.5B/7B target; acceptance rate and speed-up."]],
 show: ["Three charts.", "Acceptance rate.", "One-paragraph explanation per technique."],
 why: "Inference questions now appear in many Applied AI and Architect interviews; measured charts are rare and memorable."},
drills: {h2: "Scenario questions", practise: ["Name the bound.", "Name the technique.", "Name its cost."], items: [
 ["GPU at 5% utilisation serving one user.", "Memory-bound; batch requests."],
 ["Answers slow down as they get longer.", "No KV cache (recomputing history)."],
 ["Long contexts cause OOM with 50 users.", "KV cache size: GQA, paged attention, KV quantisation."],
 ["Short replies finish but the batch waits.", "Static batching; switch to continuous."],
 ["Acceptance rate 30% in speculative decoding.", "Poor draft match; pick same-family draft, reduce k."],
 ["Does speculative decoding change outputs?", "No: min(1, p/q) acceptance + residual sampling preserves the target distribution."],
 ["System prompt is 3,000 tokens for every request.", "Prefix/prompt caching of its KV cache."]]},
capstone: {h2: "Lesson 07 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>KV-cache speed-up chart.</li><li>Batching knee chart.</li><li>Speculative decoding with acceptance rate.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../08-Cloud-and-Edge-Deployment/index.html">Lesson 08: cloud and edge deployment</a>.</p></div></div>`}
};
