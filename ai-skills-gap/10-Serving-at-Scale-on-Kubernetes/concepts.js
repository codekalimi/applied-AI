window.CONCEPTS = [
{
 id: "inference-engines", emoji: "⚙️", name: "LLM inference engines",
 lead: "Servers like vLLM, SGLang and TensorRT-LLM that run models efficiently with continuous batching, paged KV cache, prefix caching, quantisation and an OpenAI-compatible API.",
 analogy: {emoji: "🍳", title: "a commercial kitchen system", paras: [
  "You don't build a new stove for a restaurant; you buy a kitchen system that batches orders, reuses common prep and shows the queue on a screen."],
  punch: "Buy the kitchen, cook your dishes."},
 why: {compare: {head: ["Engine", "Best for"], rows: [["vLLM", "Default for open models"], ["SGLang", "Prefix-heavy, structured, agents"], ["TensorRT-LLM", "Max NVIDIA performance"], ["llama.cpp", "CPU and edge"]]}},
 steps: ["Shortlist engines supporting your model.", "Enable prefix caching and chunked prefill.", "Benchmark at your SLO.", "Pick by goodput and operability.", "Expose metrics."],
 uses: [{t: "Typical stack", rows: [["Engine", "vLLM"], ["API", "OpenAI-compatible"]]}],
 tools: "vLLM, SGLang, TensorRT-LLM, Triton Inference Server.",
 helps: ["High throughput without custom code"],
 hurts: ["Choosing by headline benchmarks"],
 oneliner: "I serve open models with an engine like vLLM or SGLang for continuous batching, paged KV cache and prefix caching, chosen by benchmarked goodput at our SLO.",
 hook: "Buy the kitchen, cook your dishes."
},
{
 id: "ttft-tpot-goodput", emoji: "⏱️", name: "TTFT, TPOT and goodput",
 lead: "Time to first token (queueing + prefill) and time per output token (decode speed) define user-facing latency; goodput counts only requests meeting the SLO, which is what capacity should be sized on.",
 analogy: {emoji: "🛺", title: "a shared auto", paras: [
  "More passengers per auto (bigger batch) is cheaper per person, but each journey has more stops. The SLO says how slow a ride is acceptable."],
  punch: "Cheaper per seat, slower per ride."},
 why: {paras: ["Peak throughput figures hide latency collapse. Goodput keeps cost and user experience in one number."]},
 steps: ["Set TTFT and TPOT targets (p95).", "Load test at rising concurrency.", "Find max goodput per replica.", "Size the fleet on it.", "Alert on SLO breaches."],
 uses: [{t: "Example SLO", rows: [["TTFT p95", "< 1 s"], ["TPOT p95", "< 50 ms (20 tokens/s)"]]}],
 tools: "Load testers (vLLM benchmarks, Locust, k6), engine metrics.",
 helps: ["Honest capacity numbers"],
 hurts: ["Sizing on vendor peak tokens/s"],
 oneliner: "I set SLOs on TTFT and TPOT, benchmark the largest batch that meets them, and size capacity on goodput rather than peak throughput.",
 hook: "Cheaper per seat, slower per ride."
},
{
 id: "gpus-on-kubernetes", emoji: "☸️", name: "GPUs on Kubernetes and cold starts",
 lead: "GPU node pools with taints, the NVIDIA GPU Operator and device plugin, a serving layer like KServe, and cached weights; new replicas still take minutes, so keep warm minimums.",
 analogy: {emoji: "🛒", title: "opening an extra billing counter", paras: [
  "A new counter needs someone to arrive, log in and set up the till. Open it when the queue starts growing, not when it's already out of the door."],
  punch: "Open the counter early."},
 why: {compare: {head: ["Cold-start step", "Fix"], rows: [["New node", "Spare or reserved capacity"], ["Image pull", "Slim, pre-pulled images"], ["Weights", "Cached on NVMe"], ["Warm-up", "Cached compiled artefacts"]]}},
 steps: ["Create a tainted GPU pool.", "Install the GPU Operator.", "Deploy engine via a serving layer.", "Cache weights locally.", "Keep a warm minimum."],
 uses: [{t: "Resources", rows: [["Request", "nvidia.com/gpu: 1"]]}],
 tools: "NVIDIA GPU Operator, KServe, Ray Serve, LeaderWorkerSet.",
 helps: ["Repeatable, shareable GPU serving"],
 hurts: ["Scale-to-zero for latency-sensitive production"],
 oneliner: "I run LLMs on tainted GPU node pools with the NVIDIA operator and a serving layer, cache weights on local NVMe, and keep warm replicas because cold starts take minutes.",
 hook: "Open the counter early."
},
{
 id: "llm-autoscaling", emoji: "📈", name: "Autoscaling on queue depth and KV cache",
 lead: "Scale LLM replicas on waiting requests, KV cache utilisation and TTFT, because CPU barely moves and GPU-Util reads near 100% whenever anything runs.",
 analogy: {emoji: "🏏", title: "a stadium's ticket queue", paras: [
  "You open more gates when the queue outside grows, not when the turnstiles look 'busy': they always look busy once the first person walks through."],
  punch: "Watch the queue, not the turnstile."},
 why: {compare: {head: ["Signal", "Useful?"], rows: [["CPU", "No"], ["GPU-Util", "No"], ["Waiting requests", "Yes"], ["KV cache use", "Yes"], ["TTFT p95", "Yes (lagging)"]]}},
 steps: ["Export engine metrics.", "Scale up on queue or KV cache thresholds.", "Scale down slowly.", "Autoscale GPU nodes too.", "Drain streams before removal."],
 uses: [{t: "Policy", rows: [["Up", "Queue > 4/replica for 30 s"], ["Down", "Low load for 10 min"]]}],
 tools: "Prometheus, HPA with custom metrics, KEDA, Karpenter, cluster autoscaler.",
 helps: ["Meeting SLOs during spikes"],
 hurts: ["Scaling on CPU"],
 oneliner: "I autoscale LLM replicas on waiting requests and KV cache utilisation with a warm minimum, scale down slowly, and autoscale GPU nodes underneath.",
 hook: "Watch the queue, not the turnstile."
},
{
 id: "prefix-aware-routing", emoji: "🧭", name: "Prefix-aware routing and disaggregation",
 lead: "Route requests to replicas that already cache their prompt prefix, balance by real load, and at large scale run prefill and decode on separate GPU pools.",
 analogy: {emoji: "🍽️", title: "a restaurant with a prep kitchen", paras: [
  "Regulars go to the waiter who knows their order (prefix cache). Heavy prep happens in a separate prep kitchen so line cooks keep plating quickly (disaggregation)."],
  punch: "Right waiter, separate prep kitchen."},
 why: {paras: ["Round-robin wastes prefix caches and mixes compute-bound prefill with memory-bound decode, hurting both TTFT and streaming smoothness."]},
 steps: ["Enable prefix caching.", "Hash prefixes to preferred replicas.", "Balance by queue and KV headroom.", "Use chunked prefill.", "Split prefill and decode pools at scale."],
 uses: [{t: "Wins", rows: [["Chat, agents", "Higher cache hits, lower TTFT"], ["Long prompts", "Smoother decode with disaggregation"]]}],
 tools: "Gateway API inference extension, llm-d, NVIDIA Dynamo, SGLang router.",
 helps: ["TTFT, throughput, smooth streaming"],
 hurts: ["Hot spots if routing ignores load"],
 oneliner: "I route requests by prefix and load so caches get reused, use chunked prefill, and disaggregate prefill and decode pools when long prompts start hurting decode.",
 hook: "Right waiter, separate prep kitchen."
},
{
 id: "inference-capacity-planning", emoji: "📐", name: "Inference capacity planning",
 lead: "Replicas = peak output tokens per second ÷ per-replica tokens per second at SLO, plus headroom; then check KV cache memory for the concurrency given by Little's law.",
 analogy: {emoji: "🚌", title: "planning buses for a festival", paras: [
  "Count people per hour (requests), how long each ride takes (latency), and how many seats each bus has (KV cache). Then add spare buses."],
  punch: "Riders, ride time, seats, spares."},
 why: {paras: ["Throughput alone misses memory: long contexts can make KV cache, not tokens per second, the binding constraint."]},
 steps: ["Peak RPS × output tokens.", "Divide by goodput per replica.", "Concurrency = RPS × seconds per request.", "KV cache = concurrency × tokens × KB per token.", "Take the larger replica count; add redundancy."],
 uses: [{t: "8B example", rows: [["50 RPS × 300 tokens", "15,000 tokens/s"], ["Replicas", "~8 with headroom"]]}],
 tools: "Benchmarks, spreadsheets, the capacity widget.",
 helps: ["Right-sized, costed fleets"],
 hurts: ["Forgetting KV cache memory"],
 oneliner: "I size inference fleets from peak output tokens per second over per-replica goodput, then check KV cache memory for Little's-law concurrency and add redundancy.",
 hook: "Riders, ride time, seats, spares."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "inference-engines": {
  alt: "A kitchen box labelled engine with three features listed: batching, KV cache, prefix cache, receiving many order tickets and sending out dishes.",
  key: [["Tickets", "incoming requests"], ["Box", "inference engine"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => I.box(30, 40 + i * 55, 90, 40, null, {dim: true})), I.text(75, 270, "requests", {size: 12}),
   I.arrow(125, 150, 195, 150),
   I.box(200, 50, 220, 200, "engine", {accent: true}), I.text(310, 120, "continuous batching", {size: 12}), I.text(310, 155, "paged KV cache", {size: 12}), I.text(310, 190, "prefix cache", {size: 12}),
   I.arrow(425, 150, 495, 150, {accent: true}), I.text(540, 155, "tokens", {size: 13})
  ]},
 "ttft-tpot-goodput": {
  alt: "A timeline for one request: a wait and prefill segment labelled TTFT, then evenly spaced token ticks labelled TPOT.",
  key: [["First segment", "TTFT: queue + prefill"], ["Ticks", "TPOT: time between tokens"]],
  draw: I => [
   `<rect x="60" y="120" width="160" height="40" rx="6" class="f-orange"/>`, I.text(140, 105, "TTFT", {size: 14, weight: 600}),
   ...[...Array(10)].map((_, i) => `<rect x="${235 + i * 32}" y="120" width="10" height="40" rx="3" class="f-sky"/>`),
   I.text(395, 105, "TPOT between tokens", {size: 13}),
   I.tag(300, 230, "goodput = requests meeting both", {w: 250})
  ]},
 "gpus-on-kubernetes": {
  alt: "A Kubernetes cluster box with a GPU node pool containing pods; a clock beside a new pod shows a cold start in minutes.",
  key: [["Pool", "tainted GPU nodes"], ["Clock", "cold start time"]],
  draw: I => [
   I.box(40, 30, 380, 240, "GPU node pool"),
   ...[0, 1, 2].map(i => I.box(70 + i * 115, 90, 95, 70, "vLLM", {accent: true, titleY: 40})),
   I.box(70, 180, 95, 70, "new pod", {dim: true, titleY: 40}),
   I.text(500, 140, "⏱️", {size: 34}), I.text(500, 190, "minutes", {size: 13})
  ]},
 "llm-autoscaling": {
  alt: "Five gauges: CPU low, GPU-Util pegged high (both crossed), queue and KV cache high (ticked) as useful scaling signals.",
  key: [["Crossed", "misleading signals"], ["Ticked", "useful signals"]],
  draw: I => [
   ...[["CPU", 0.1, false], ["GPU-Util", 0.97, false], ["queue", 0.8, true], ["KV cache", 0.9, true]].map(([t, v, ok], i) => [`<rect x="${70 + i * 125}" y="60" width="50" height="150" rx="6" class="box"/>`, `<rect x="${70 + i * 125}" y="${60 + 150 * (1 - v)}" width="50" height="${150 * v}" rx="6" class="${ok ? "f-orange" : "f-soft"}"/>`, I.text(95 + i * 125, 235, t, {size: 13}), ok ? I.tick(95 + i * 125, 270) : I.cross(95 + i * 125, 270)])
  ]},
 "prefix-aware-routing": {
  alt: "A router sending two requests with the same prefix colour to the same replica; separate prefill and decode pools below.",
  key: [["Same colour", "same prompt prefix"], ["Bottom", "prefill and decode pools"]],
  draw: I => [
   I.box(30, 60, 110, 60, "router", {accent: true, titleY: 36}),
   I.arrow(142, 80, 260, 50, {accent: true}), I.arrow(142, 100, 260, 120),
   I.box(265, 25, 140, 50, "replica A", {titleY: 30}), I.box(265, 95, 140, 50, "replica B", {titleY: 30}),
   `<rect x="420" y="35" width="26" height="26" rx="4" class="f-orange"/>`, `<rect x="452" y="35" width="26" height="26" rx="4" class="f-orange"/>`,
   I.box(80, 190, 180, 70, "prefill pool", {titleY: 40}), I.box(340, 190, 180, 70, "decode pool", {titleY: 40}), I.arrow(262, 225, 336, 225, {label: "KV", lx: 300, ly: 212})
  ]},
 "inference-capacity-planning": {
  alt: "Festival buses: a crowd icon, an arrow to a row of buses, with labels for riders per hour, seats per bus and spare buses.",
  key: [["Crowd", "peak requests"], ["Buses", "replicas"], ["Grey bus", "spare capacity"]],
  draw: I => [
   I.person(70, 140, {label: "50 RPS"}), I.person(110, 150, {}), I.arrow(140, 150, 200, 150),
   ...[0, 1, 2, 3].map(i => [I.box(210 + i * 90, 110, 78, 70, null, {accent: i < 3, dim: i === 3}), I.text(249 + i * 90, 152, "🚌", {size: 24})]),
   I.text(520, 205, "spare", {size: 12}),
   I.tag(330, 255, "tokens/s ÷ goodput, then check KV memory", {w: 320})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
