window.TEACH = {
h1: "\"Serve our fine-tuned 8B model to 50 requests per second, p95 time to first token under a second, as cheaply as possible.\" This lesson is the plan.",
lead: "I'd teach serving at scale as <b>a ladder from one vLLM pod to a self-scaling, cache-aware fleet</b>. Each rung fixes a failure you'd see in production the week after launch.",
memo: {h4: "The questions to memorize", html: "What's the <b>SLO</b>? (TTFT, TPOT)<br>How many <b>tokens/s per replica</b> at that SLO?<br>What <b>signal</b> scales it, and how long is a <b>cold start</b>?", note: "SLO, goodput, signal, cold start."},
meters: ["Production readiness", "Platform complexity"],
nextLabel: "Harden the fleet →",
chips: [["POD", "One vLLM pod"], ["SLO", "SLOs + benchmark"], ["POOL", "GPU node pool"], ["WARM", "Warm starts"], ["HPA", "Queue-based autoscaling"], ["ROUTE", "Cache-aware routing"], ["DISAGG", "Prefill/decode split"], ["OPS", "Canaries + cost"]],
ladder: [
 {name: "One vLLM pod", add: ["POD"], q: 12, c: 5, complaint: "Works in testing; falls over at launch traffic.", why: "One replica, no scaling.", fix: "vLLM Deployment with an OpenAI-compatible API.", cost: "One GPU.", measure: "Requests until errors."},
 {name: "SLOs + benchmark", add: ["SLO"], q: 25, c: 10, complaint: "You know one replica gives 2,500 tokens/s at TTFT p95 < 1 s.", why: "No target, no capacity number.", fix: "Load test at several concurrencies.", cost: "A day.", measure: "Goodput per replica."},
 {name: "GPU node pool", add: ["POOL"], q: 38, c: 18, complaint: "Replicas schedule reliably on the right GPUs.", why: "Mixed nodes, missing drivers.", fix: "Tainted pool, GPU Operator, resource requests.", cost: "Cluster setup.", measure: "Pending pods."},
 {name: "Warm starts", add: ["WARM"], q: 50, c: 24, complaint: "New replicas ready in about a minute, not ten.", why: "Image pulls and weight downloads.", fix: "Slim images, cached weights on NVMe, warm minimum replicas.", cost: "Idle GPUs.", measure: "Time to ready."},
 {name: "Queue-based autoscaling", add: ["HPA"], q: 64, c: 32, complaint: "Fleet grows before users notice.", why: "CPU-based scaling never fired.", fix: "HPA/KEDA on waiting requests and KV cache; node autoscaler.", cost: "Metrics plumbing.", measure: "TTFT p95 during spikes."},
 {name: "Cache-aware routing", add: ["ROUTE"], q: 76, c: 40, complaint: "TTFT drops; shared system prompts computed once per replica.", why: "Round-robin scattered prefixes.", fix: "Prefix- and load-aware router.", cost: "Router component.", measure: "Prefix cache hit rate."},
 {name: "Prefill/decode split", add: ["DISAGG"], q: 87, c: 50, complaint: "Long prompts no longer stall everyone's streaming.", why: "Mixed compute- and memory-bound work.", fix: "Separate pools with KV transfer (at large scale).", cost: "Complexity, fast links.", measure: "TPOT p95 under long-prompt load."},
 {name: "Canaries + cost", add: ["OPS"], q: 95, c: 56, complaint: "Safe upgrades and a known cost per million tokens.", why: "Where you land.", fix: "Shadow + canary rollouts; reserved base, spot for batch.", cost: "Process.", measure: "Cost per million tokens; rollback time."}
],
principles: {h2: "Five rules for serving at scale", items: [
 ["SLO first, then batch", "The largest batch that meets TTFT and TPOT targets."],
 ["Capacity from goodput", "Benchmark tokens/s at SLO, not peak throughput."],
 ["Scale on queues and KV cache", "Never on CPU or GPU-Util."],
 ["Cold starts are minutes", "Warm minimums, cached weights, scale up early."],
 ["Route to warm caches", "Prefix-aware and load-aware, not round-robin."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: 8B model at 50 requests per second", h2: "Size it, scale it, price it",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Throughput</h4><p>50 RPS × 300 output tokens = 15,000 tokens/s. One H100 replica sustains ~2,500 tokens/s at SLO (benchmark it) → 6 replicas, 8 with 30% headroom.</p></div><div class="card"><h4>Memory</h4><p>~10.5 s per request → ~525 in flight; each 2,300-token request holds ~0.3 GB KV cache (128 KB/token) → ~155 GB total; with ~40 GB free per GPU that's 5 replicas, so throughput decides.</p></div><div class="card"><h4>Scaling</h4><p>Warm minimum 4 replicas at night; scale on waiting requests > 4 per replica; cached weights on NVMe for ~60 s starts.</p></div><div class="card good"><h4>Cost</h4><p>8 GPUs × $3/hour × 730 ≈ $17,500 per month at peak sizing; ~$0.67 per million output tokens at 50% average utilisation (example prices).</p></div></div>`}],
chooser: {h2: "Which serving setup?", lead: "Tick what's true.", qs: [
 ["open", "We serve open-weight or fine-tuned models ourselves", true], ["prefix", "Requests share long system prompts or conversations", true], ["many", "Many LoRA variants or customers' fine-tunes", false], ["long", "Many very long prompts (10k+ tokens)", false], ["spiky", "Traffic is very spiky", false]],
 rec: a => { const c = [], w = [];
  if (a.open) { c.push("vLLM (or SGLang) on a GPU node pool"); w.push("Continuous batching, paged KV cache, prefix caching, OpenAI-compatible API."); }
  if (a.prefix) { c.push("Prefix-aware routing"); w.push("Send same-prefix requests to the replica that caches them."); }
  if (a.many) { c.push("Multi-LoRA serving"); w.push("One base model, adapters swapped per request."); }
  if (a.long) { c.push("Chunked prefill → disaggregation"); w.push("Stop long prompts stalling decodes; split pools at large scale."); }
  if (a.spiky) { c.push("Warm minimum + queue autoscaling"); w.push("Scale up early on queue depth; cold starts are minutes."); }
  if (!a.open) { c.push("Provider API via gateway"); w.push("No GPUs to run; revisit with the Lesson 06 break-even."); }
  return {chips: c, why: w}; }},
calc: {h2: "Cost per million output tokens", lead: "What your fleet really costs per unit. Example price.", fields: [
 {id: "t", label: "Output tokens/s per replica at SLO", min: 200, max: 10000, step: 100, value: 2500},
 {id: "g", label: "GPUs per replica", min: 1, max: 8, step: 1, value: 1},
 {id: "p", label: "$ per GPU-hour", min: 0.5, max: 8, step: 0.1, value: 3},
 {id: "u", label: "Average utilisation of capacity (%)", min: 10, max: 90, step: 5, value: 50}],
 compute: v => { const tokHr = v.t * 3600 * v.u / 100, costHr = v.g * v.p, per = costHr / tokHr * 1e6;
  return {rows: [["Tokens served per hour (M)", Math.min(1, tokHr / 1e6 / 20), "", (tokHr / 1e6).toFixed(1) + "M"], ["Cost per hour", Math.min(1, costHr / 30), "o", "$" + costHr.toFixed(1)]],
   msg: `About <b>$${per.toFixed(2)} per million output tokens</b>. Doubling utilisation halves this, which is why autoscaling and routing matter as much as kernels.`}; }},
debug: {h2: "When serving goes wrong", rows: [
 ["TTFT spikes at peak", "Queueing; scaling too late", "Scale on waiting requests; warm minimum; faster cold starts"],
 ["Autoscaler never scales", "Scaling on CPU", "Custom metrics: queue depth, KV cache use"],
 ["New replicas take 10 minutes", "Huge image, weights downloaded each time", "Slim image; cache weights on NVMe; pre-pull"],
 ["Streaming stutters with long prompts", "Prefill blocking decode", "Chunked prefill; disaggregate at scale"],
 ["Low prefix cache hits", "Round-robin routing", "Prefix-aware routing"],
 ["OOM under load", "KV cache exhausted by long contexts", "Limit max context, KV cache quantisation, more replicas"],
 ["Errors during deploys", "Pods killed mid-stream", "Graceful drain; readiness checks that generate a token"]]},
roles: [
 {own: ["Calling self-hosted endpoints well", "Prompt layouts that share prefixes"], ask: ["\"How does prefix caching affect your prompt design?\""], build: ["A feature using a self-hosted endpoint with TTFT tracking"], deep: "Metrics, routing."},
 {own: ["Self-host vs API decisions", "SLOs and capacity budgets"], ask: ["\"What does it cost to serve this model ourselves?\""], build: ["A capacity and cost plan feeding an ADR"], deep: "Capacity, cost calculator, worked example."},
 {own: ["The serving fleet on Kubernetes", "Autoscaling, routing, rollouts"], ask: ["\"Design serving for 50 RPS with p95 TTFT < 1 s.\"", "\"Why not autoscale on GPU utilisation?\""], build: ["vLLM on Kubernetes with queue-based autoscaling and a load test"], deep: "All sections."}
],
beyond: {h2: "What I'd add", items: [
 ["KV cache offloading", "Spill cold KV cache to CPU memory or SSD and reload, for long multi-turn sessions."],
 ["Speculative decoding in production", "Draft models cut latency at low load; measure acceptance rate."],
 ["Multi-region", "Serve Indian users from Mumbai; route by region; plan for GPU scarcity per region."],
 ["Batch inference", "Separate offline pipelines (Ray Data, vLLM offline mode) on spot GPUs."],
 ["SLO-aware scheduling", "Prioritise interactive requests over batch inside the engine and the router."]
]},
script: {h2: "45 minutes: \"Design serving for our fine-tuned model: 50 RPS, p95 TTFT under 1 s.\"", lead: "The capstone Infra design round.", tl: [
 ["0–5", "Clarify", "Model size, prompt and output lengths, traffic shape, regions, budget, LoRA variants."],
 ["5–12", "Engine + SLO", "vLLM or SGLang; TTFT and TPOT targets; benchmark plan."],
 ["12–20", "Capacity", "Tokens/s per replica, replicas, KV cache check with Little's law."],
 ["20–28", "Kubernetes", "GPU pools, operator, serving layer, cached weights, warm minimum."],
 ["28–36", "Scaling + routing", "Queue and KV cache signals; prefix-aware routing; disaggregation if needed."],
 ["36–45", "Operate", "Canaries, dashboards, zone redundancy, cost per million tokens, fallback to APIs."]],
 good: ["\"Goodput at the SLO, not peak throughput.\"", "\"Scale on waiting requests and KV cache.\"", "\"Cold starts are minutes, so keep a warm minimum.\"", "\"Prefix-aware routing.\"", "\"Little's law for concurrency and KV memory.\""],
 bad: ["Autoscaling on CPU.", "Sizing from a vendor's peak tokens/s.", "Scale-to-zero for production chat.", "Ignoring KV cache memory.", "No rollout or rollback plan."]},
homework: {h2: "This week: a mini inference fleet", weeks: [
 ["Day 1 · Benchmark", "vLLM on one cloud GPU; load test at several concurrencies; find goodput at an SLO."],
 ["Day 2 · Kubernetes", "Deploy on a GPU node (managed Kubernetes or kind with a GPU VM); expose metrics."],
 ["Day 3 · Autoscale", "HPA or KEDA on waiting requests; load test a spike; record TTFT."],
 ["Day 4 · Plan", "Capacity and cost plan for 50 RPS using your numbers."]],
 show: ["Goodput chart.", "Spike test with scaling events.", "Capacity and cost plan."],
 why: "\"Serve this model at N RPS\" is the most common Infra design question; your own benchmark numbers make the answer real."},
drills: {h2: "Scenario questions", practise: ["SLO.", "Capacity.", "Signal."], items: [
 ["Why not scale on GPU utilisation?", "It reads ~100% whenever anything runs; use queue depth and KV cache use."],
 ["Replicas for 20 RPS × 500 output tokens at 2,000 tokens/s each?", "10,000 ÷ 2,000 = 5, plus headroom → 7."],
 ["TTFT is fine at night, terrible at 10 am.", "Scaling too late or cold starts too slow: warm minimum, scale earlier."],
 ["Shared 3,000-token system prompt, low cache hits.", "Prefix-aware routing; check prefix caching is on."],
 ["Long document uploads make chat stutter.", "Chunked prefill; disaggregate prefill and decode at scale."],
 ["KV cache per token for an 80-layer, 8-KV-head, 128-dim model?", "2 × 80 × 8 × 128 × 2 bytes ≈ 320 KB."],
 ["200 customer fine-tunes of one 8B model?", "Multi-LoRA serving on shared base replicas."]]},
capstone: {h2: "Course capstone: put the gaps together", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>One project, three roles</h4><ol class="steps"><li><b>Applied</b>: a RAG + agent feature with structured outputs, streaming, guardrails and evals (Lessons 02–05).</li><li><b>Architect</b>: two ADRs (model choice, self-host vs API), a cost per successful task, a gateway in front (06–07).</li><li><b>Infra</b>: serve an open model with vLLM on Kubernetes, queue-based autoscaling and a capacity plan (08–10).</li></ol></div><div class="card good"><h4>Show it</h4><p>One write-up with numbers: quality metrics, p95 TTFT, cost per million tokens, attack success rate. Link it from your resume and your <a href="../../career-plan/index.html">career plan</a>. Back to the <a href="../index.html">course index</a>.</p></div></div>`}
};
