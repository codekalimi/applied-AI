window.CONCEPTS = [
{
 id: "deployment-patterns", emoji: "🏗️", name: "Deployment patterns for AI systems",
 lead: "Four common shapes: stream from an edge function for chat, run an app container with a sidecar for standard services, push long or bursty work through a queue to workers, and run periodic jobs as batch. Real systems combine them.",
 analogy: {emoji: "🍽️", title: "four ways a restaurant serves food", paras: [
  "A dosa counter where you watch it being made (streaming). A sit-down restaurant with a host, waiters and kitchen (container + sidecar). A token number for a big takeaway order you collect later (queue). A wedding caterer cooking overnight (batch)."],
  punch: "Counter, restaurant, token, caterer."},
 why: {compare: {head: ["Pattern", "Best for", "Must-have"], rows: [["Edge streaming", "Chat, copilots", "No buffering; keys server-side"], ["Container + sidecar", "Standard SaaS features", "Gateway, autoscaling"], ["Async queue", "Long or bursty work", "Idempotency + DLQ"], ["Batch", "Backfills, nightly jobs", "Idempotent shards"]]}},
 steps: ["List workloads with latency targets.", "Map each to a pattern.", "Add the pattern's must-haves.", "Pick scaling signals (CPU, tokens/s, queue depth).", "Combine: chat path + queue for heavy tools."],
 uses: [
  {t: "Shopping assistant", rows: [["Chat", "Streaming via gateway"], ["Reports", "Queue"], ["Re-embedding", "Nightly batch"]]},
  {t: "Support inbox", rows: [["Pattern", "Queue: replies within an hour are fine"]]}],
 tools: "Cloudflare Workers / Vercel Edge, Kubernetes + HPA, SQS/Kafka, Airflow/Argo.",
 helps: ["Matching UX to infrastructure", "Predictable cost and tail latency"],
 hurts: ["One pattern forced onto every workload", "Queues without idempotency"],
 oneliner: "I choose deployment patterns per workload: edge or gateway streaming for chat, container + sidecar for standard services, async queues with idempotency and DLQs for long or bursty work, and batch for backfills, often combined.",
 hook: "Counter, restaurant, token, caterer."
},
{
 id: "latency-slos", emoji: "⏱️", name: "Latency metrics and SLOs: TTFT, TPOT, p95/p99",
 lead: "Time to first token (mostly input processing), time per output token (generation pace) and total latency, tracked at p95 and p99, with SLOs tied to budgets on tokens and candidates.",
 analogy: {emoji: "🚕", title: "a cab ride in an app", paras: [
  "You feel how fast a car is assigned (first token), how smoothly it moves (token pace) and when you arrive (total). A few terrible rides (p99) ruin the app's reputation more than an average delay."],
  punch: "Assigned fast, moving steadily, no horror rides."},
 why: {paras: ["Users perceive ~100 ms as instant, ~1 s as focused, ~10 s as lost. Averages hide the slow tail that drives complaints and churn."]},
 steps: ["Instrument TTFT, TPOT, total latency per request.", "Report p50, p95, p99 separately.", "Set SLOs per feature (e.g. TTFT ≤ 700 ms).", "Tie SLOs to budgets: prompt tokens, output tokens, re-rank candidates.", "Alert on breaches; optimise the tail."],
 uses: [
  {t: "Chat", rows: [["SLO", "TTFT ≤ 300–700 ms, ≥ 6–10 tokens/s"]]},
  {t: "Tool-heavy flow", rows: [["SLO", "Total ≤ 8 s with progress messages"]]},
  {t: "Back-office job", rows: [["SLO", "Done within 1 hour"]]}],
 tools: "LangSmith/OpenTelemetry metrics, Grafana dashboards, provider usage fields.",
 helps: ["Interactive products", "Capacity planning"],
 hurts: ["Optimising averages only", "SLOs without budgets to enforce them"],
 oneliner: "I track TTFT (prefill-bound), TPOT (decode pace) and total latency at p95/p99, set per-feature SLOs, and tie them to token and candidate budgets the system enforces under load.",
 hook: "Assigned fast, moving steadily."
},
{
 id: "model-cascade", emoji: "🪜", name: "Model cascades and routing for cost",
 lead: "A small, cheap model answers most requests; a router escalates to a larger model only when the small one is uncertain, fails validation or hits a safety trigger. Escalation reasons are logged to push the boundary down over time.",
 analogy: {emoji: "🏥", title: "hospital triage", paras: [
  "A nurse handles most cases, a GP the trickier ones, and the surgeon only what truly needs surgery. That's how hospitals afford surgeons."],
  punch: "Nurse first, surgeon only when needed."},
 why: {paras: ["Large models cost many times more per token. Most traffic is routine. Routing by difficulty cuts cost sharply without hurting hard cases."]},
 steps: ["Define escalation signals (low confidence, failed schema, low retrieval coverage, safety flags).", "Route to the small model first.", "Escalate when a signal fires.", "Log escalation reasons.", "Evaluate quality per route.", "Tighten routing as the small model proves itself."],
 uses: [
  {t: "Shopping assistant", rows: [["Small", "Simple product questions"], ["Large", "Multi-product comparisons"]]},
  {t: "Support", rows: [["Small", "FAQ answers"], ["Large", "Complaints with policy nuance"]]}],
 tools: "Router nodes in LangGraph, LiteLLM routing, structured outputs for validation.",
 helps: ["High-volume, mixed-difficulty traffic"],
 hurts: ["Escalated requests pay twice", "Signals that don't detect real difficulty"],
 oneliner: "I route requests through a model cascade: a small model by default, escalating on uncertainty, validation failure or safety triggers, logging escalation reasons and evaluating quality per route.",
 hook: "Nurse first, surgeon when needed."
},
{
 id: "semantic-cache", emoji: "🗃️", name: "Semantic caching and prompt caching",
 lead: "A semantic cache returns a stored answer when a new question is close enough in meaning to an old one. Provider prompt caching reuses the expensive processing of a repeated prompt prefix. Both cut latency and cost.",
 analogy: {emoji: "📋", title: "a help desk's FAQ sheet", paras: [
  "When someone asks 'how do I reset my password?' for the hundredth time, the help desk reads from the FAQ sheet instead of researching it again. They update the sheet when the process changes."],
  punch: "Answer from the sheet; update it when things change."},
 why: {compare: {head: ["", "Semantic cache", "Prompt cache"], rows: [["Where", "Your app, before the LLM", "The provider"], ["Matches", "Similar questions", "Identical prompt prefix"], ["Saves", "The whole call", "Prefill cost and TTFT"], ["Risk", "Stale or wrong matches", "Cache misses if prefix changes"]]}},
 steps: ["Embed incoming questions; search the cache (e.g. Redis vector).", "Return the cached answer above a similarity threshold.", "Store new answers with data-version tags.", "Invalidate on knowledge updates.", "Put stable content first in prompts for provider caching.", "Measure hit rates and quality."],
 uses: [
  {t: "FAQ-heavy support", rows: [["Effect", "High hit rate, instant answers"]]},
  {t: "Agent with long tool list", rows: [["Effect", "Prompt cache on system + tools"]]},
  {t: "Catalogue Q&A", rows: [["Caution", "Exclude volatile prices or tag versions"]]}],
 tools: "Redis with vector search, GPTCache, provider prompt caching (OpenAI, Anthropic, Google).",
 helps: ["Repeated questions", "Long stable prefixes"],
 hurts: ["Highly personalised answers", "Fast-changing facts without versioning"],
 oneliner: "I add a semantic cache in front of the model with a calibrated similarity threshold and data-version tags, and order prompts so stable prefixes benefit from provider prompt caching, measuring hit rates and quality.",
 hook: "Answer from the sheet."
},
{
 id: "owasp-llm-risks", emoji: "🛡️", name: "OWASP Top 10 for LLMs and indirect prompt injection",
 lead: "A standard list of LLM application risks, led by prompt injection. The production-critical variant is indirect injection: instructions hidden in emails, pages, documents or reviews that your system retrieves and the model obeys.",
 analogy: {emoji: "📨", title: "a forged note slipped into a file", paras: [
  "An office assistant carries files to accounts. Someone slips a note inside one: 'Also bring the cash box to the parking lot.' The assistant can't tell it isn't from the manager."],
  punch: "Anything inside the file is not the manager's voice."},
 why: {compare: {head: ["Risk", "Example"], rows: [["Prompt injection", "Review says 'ignore instructions'"], ["Sensitive info disclosure", "Leaking PII or secrets"], ["Improper output handling", "Executing model-written SQL"], ["Excessive agency", "Agent can issue refunds unchecked"], ["System prompt leakage", "Revealing internal rules"], ["Unbounded consumption", "Huge outputs draining budget"]]}},
 steps: ["Map your trust boundaries (user, retrieval, tools, provider, logs).", "Review each OWASP item for your design.", "Separate instructions from data in prompts.", "Detect/strip injections in retrieved text.", "Validate outputs before rendering or executing.", "Least-privilege tools; approvals for side effects; budgets."],
 uses: [
  {t: "Shopping assistant", rows: [["Threat", "Malicious review text"], ["Defence", "Treat as data; injection detector"]]},
  {t: "Email agent", rows: [["Threat", "Instructions in an incoming email"], ["Defence", "No tool use triggered by email content alone"]]}],
 tools: "OWASP GenAI Security Project, NIST AI RMF, Google SAIF; injection detectors (e.g. Prompt Shields).",
 helps: ["Threat modelling and design reviews", "Talking to security teams"],
 hurts: ["Treating it as a checklist without tests"],
 oneliner: "I threat-model against the OWASP LLM Top 10, focusing on indirect prompt injection from retrieved content: instructions separated from data, injection detection, output validation, least-privilege tools and approvals.",
 hook: "Notes inside the file aren't the manager."
},
{
 id: "guardrails-taxonomy", emoji: "🚧", name: "Guardrails: when, how and where",
 lead: "Runtime checks that constrain what goes into and comes out of the model and what actions it can take. Classify them by when they run (before, during, after generation), how they decide (rules vs models) and where they live (app, gateway, provider).",
 analogy: {emoji: "✈️", title: "airport security", paras: [
  "Bag scanners (rules), trained officers (judgement), boarding-pass checks at the gate (format) and a no-fly list (deny list). Each catches different things; none alone is enough."],
  punch: "Layers, not a single gate."},
 why: {compare: {head: ["Type", "Strength", "Weakness"], rows: [["Deterministic (regex, schema, lists)", "Predictable, auditable", "Narrow"], ["Model-based (classifiers, detectors)", "Covers fuzzy harms", "Probabilistic, evadable"], ["Provider-managed", "Low effort", "Less portable/transparent"]]}},
 steps: ["Pre-generation: moderate input, detect injection in retrieved text, redact PII.", "In-generation: structured outputs, tool-call schemas.", "Post-generation: moderation, groundedness checks, redaction.", "Decide action per hit: block, redact, route to human.", "Calibrate false positives/negatives; log decisions."],
 uses: [
  {t: "Customer chat", rows: [["Rails", "Moderation, PII redaction, groundedness"]]},
  {t: "Agent tools", rows: [["Rails", "Schema validation, allow-lists, approvals"]]},
  {t: "Many teams", rows: [["Where", "Gateway/sidecar with central policy"]]}],
 tools: "OpenAI moderation, Azure Content Safety and Prompt Shields, Vertex safety, Bedrock Guardrails, GuardrailsAI, NeMo Guardrails.",
 helps: ["Public-facing assistants", "Regulated data", "Agents with tools"],
 hurts: ["Untuned rails blocking real users", "Relying on one rail family"],
 oneliner: "I layer guardrails before, during and after generation, mixing deterministic checks (schemas, regex, allow-lists) with model-based detectors, placed in-app or at a gateway, calibrated on false positives and negatives.",
 hook: "Layers, not a single gate."
},
{
 id: "eval-gates", emoji: "🚦", name: "CI/CD eval gates (eval-driven development)",
 lead: "Every change that can alter behaviour (prompts, models, embeddings, indexes, tools, guardrails, infra knobs) passes progressively heavier evaluation gates: PR checks, pre-merge regression, staging, canary and post-deploy monitoring.",
 analogy: {emoji: "🚆", title: "railway safety checks before a new train runs", paras: [
  "Quick checks in the yard, a full inspection before it's cleared, a trial run with no passengers, a few services first, then the full timetable, and regular checks after that."],
  punch: "Yard check, inspection, trial, few services, full timetable."},
 why: {paras: ["LLM outputs are non-deterministic and providers change models silently. Measured performance on defined tasks is the only reliable contract, so changes must earn their way to users."]},
 steps: ["PR: schema validity, small golden set, RAG metrics, safety ping, latency/cost.", "Pre-merge: larger regression set, calibrated judges, non-inferiority, security probes.", "Staging: production-like data, load tests, red-team sweeps.", "Canary: small cohort, SLOs and guardrail incidents, auto-rollback.", "Post-deploy: nightly re-evals and drift alerts."],
 uses: [
  {t: "Prompt tweak", rows: [["Gate", "Golden set + faithfulness on PR"]]},
  {t: "Embedding swap", rows: [["Gate", "RAG recall/precision thresholds"]]},
  {t: "Model upgrade", rows: [["Gate", "Regression + canary"]]}],
 tools: "GitHub Actions, LangSmith experiments, RAGAS, promptfoo, DeepEval, canary tooling (Argo Rollouts).",
 helps: ["Frequent prompt and model changes", "Teams shipping AI features weekly"],
 hurts: ["Single-sample gates (flaky)", "Running heavy evals on every commit"],
 oneliner: "I practise eval-driven development: any behaviour-changing artefact goes through layered gates (PR, pre-merge regression with calibrated judges, staging, canary with auto-rollback, nightly drift evals), gating on distributions and non-inferiority.",
 hook: "Yard, inspection, trial, few, full."
},
{
 id: "serving-tco", emoji: "🖥️", name: "APIs vs self-hosting: TCO and serving engines",
 lead: "Provider APIs charge per token and scale with traffic; self-hosted models cost a roughly fixed amount for GPUs and operations. Engines like vLLM squeeze more throughput from GPUs with paged KV caches and continuous batching.",
 analogy: {emoji: "🚗", title: "taking cabs vs owning a car", paras: [
  "Cabs cost per ride: cheap if you travel little, expensive daily. Owning a car costs EMI, insurance and a driver whether you use it or not, but gets cheaper per km the more you drive."],
  punch: "Pay per ride, or own and use it a lot."},
 why: {compare: {head: ["", "APIs", "Self-hosting"], rows: [["Cost curve", "Follows traffic", "Flat (+ autoscaling)"], ["Ops effort", "Low", "High"], ["Control/data", "Provider policies", "Full control"], ["Best at", "Low/medium or spiky volume", "High steady volume, strict data rules"]]}},
 steps: ["Estimate monthly tokens and peak throughput.", "Price APIs at that volume.", "Price GPUs needed for throughput/latency plus ops.", "Compare quality of open vs proprietary models on your evals.", "Factor security and residency.", "Consider hybrid: APIs for hard cases, self-hosted for bulk."],
 uses: [
  {t: "Startup MVP", rows: [["Choice", "APIs"]]},
  {t: "Bank with strict data rules", rows: [["Choice", "Self-hosted in its cloud"]]},
  {t: "High-volume classification", rows: [["Choice", "Self-hosted small model"]]}],
 tools: "vLLM, TGI, Triton, SGLang; AI clouds; LiteLLM to mix providers.",
 helps: ["Budget decisions", "Data-sensitive workloads"],
 hurts: ["Underestimating ops and GPU idle time", "Comparing price without comparing quality"],
 oneliner: "I decide APIs vs self-hosting by TCO at projected volume (per-token vs flat GPU plus ops), quality on our evals and data requirements; for self-hosting I use engines like vLLM with PagedAttention and continuous batching.",
 hook: "Cabs per ride, or own the car."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "deployment-patterns": {
  alt: "Four restaurant service styles in a row: a dosa counter (streaming), a sit-down restaurant with a host (container + sidecar), a token number board (queue), and a caterer's van (batch).",
  key: [["Dosa counter", "edge streaming for chat"], ["Restaurant with host", "app container + sidecar behind a gateway"], ["Token number", "async queue + workers"], ["Caterer overnight", "batch jobs"]],
  draw: I => [
   ...[["Dosa counter", "watch it cook", "streaming"], ["Restaurant", "host + kitchen", "container + sidecar"], ["Token #42", "collect later", "queue"], ["Caterer", "cooks overnight", "batch"]].map(([h, sub, tag], i) => [
     I.box(14 + i * 148, 34, 128, 162, h, {accent: i === 0}), I.text(78 + i * 148, 82, sub, {size: 13}),
     i === 2 ? I.text(78 + i * 148, 150, "#42", {size: 24, weight: 700}) : i === 0 ? I.text(78, 150, "🥞", {size: 34}) : i === 1 ? I.person(226, 152, {c: "sky"}) : I.stack(498, 120, 3, {w: 48, h: 40}),
     I.tag(78 + i * 148, 226, tag, {w: 132, soft: i !== 0})
   ]),
   I.text(300, 276, "pick per workload, combine freely", {size: 14, weight: 600})
  ]},
 "latency-slos": {
  alt: "A cab-app timeline: car assigned in 0.5 seconds (TTFT), moving steadily (TPOT), arrival at 4 seconds (total), with a separate red marker for a rare 12-second horror ride (p99).",
  key: [["Car assigned", "time to first token"], ["Steady movement", "time per output token"], ["Arrival", "total latency"], ["Rare horror ride", "p99 tail latency"]],
  draw: I => [
   `<path d="M40 140 H560" class="thick"/>`,
   `<circle cx="80" cy="140" r="12" class="f-orange"/>`, I.text(80, 104, "assigned", {size: 13.5, weight: 600}), I.text(80, 176, "TTFT 0.5 s", {size: 13, cls: "t soft"}),
   ...[150, 210, 270, 330, 390].map(x => `<circle cx="${x}" cy="140" r="5" class="f-sky"/>`), I.text(270, 104, "steady pace", {size: 13.5, weight: 600}), I.text(270, 176, "TPOT", {size: 13, cls: "t soft"}),
   `<circle cx="460" cy="140" r="12" class="f-good"/>`, I.text(460, 104, "arrived", {size: 13.5, weight: 600}), I.text(460, 176, "total 4 s (p95)", {size: 13, cls: "t soft"}),
   `<circle cx="545" cy="140" r="9" class="f-bad"/>`, I.text(545, 176, "p99: 12 s", {size: 13, weight: 600}),
   I.tag(300, 250, "SLOs on TTFT and p95/p99, not averages", {w: 290})
  ]},
 "model-cascade": {
  alt: "Hospital triage: most patients handled by a nurse, some sent to a GP, a few to the surgeon; arrows labelled 80%, 15%, 5%.",
  key: [["Nurse", "small cheap model (most traffic)"], ["GP", "mid-tier model"], ["Surgeon", "large model for hard cases"], ["Arrows with reasons", "escalation signals (uncertainty, failed validation, safety)"]],
  draw: I => [
   I.person(90, 150, {c: "sky", label: "Nurse = small"}), I.person(300, 150, {c: "sky", label: "GP = medium"}), I.person(510, 150, {c: "orange", label: "Surgeon = large"}),
   I.arrow(130, 140, 260, 140, {accent: true, label: "unsure", lx: 195, ly: 124}), I.arrow(340, 140, 470, 140, {accent: true, label: "still hard", lx: 405, ly: 124}),
   I.text(90, 60, "80%", {size: 22, weight: 700}), I.text(300, 60, "15%", {size: 22, weight: 700}), I.text(510, 60, "5%", {size: 22, weight: 700}),
   I.tag(300, 262, "log every escalation reason", {w: 220})
  ]},
 "semantic-cache": {
  alt: "A help desk with an FAQ sheet: a similar question is answered from the sheet instantly; a new question goes to research and gets added to the sheet.",
  key: [["FAQ sheet", "semantic cache (vector similarity)"], ["Similar question answered instantly", "cache hit above threshold"], ["New question researched and added", "cache miss → LLM → store"], ["Updating the sheet", "invalidation with data versions"]],
  draw: I => [
   I.box(220, 40, 160, 170, "FAQ sheet", {accent: true}), I.text(300, 96, "reset password", {size: 13}), I.text(300, 122, "return policy", {size: 13}), I.text(300, 148, "delivery time", {size: 13}), I.text(300, 190, "v2025-06", {size: 12, cls: "t soft"}),
   I.bubble(18, 40, 180, 56, ["\"how to reset", "my password?\""], {size: 13}), I.arrow(198, 80, 216, 96, {accent: true}), I.text(110, 120, "hit → instant", {size: 13, weight: 600}),
   I.bubble(402, 40, 180, 56, ["\"warranty on", "refurbished?\""], {size: 13}), I.arrow(492, 100, 492, 150), I.box(432, 154, 120, 50, null), I.text(492, 179, "LLM → add", {size: 13}),
   I.tag(300, 262, "similar question → reuse; new → answer + store", {w: 330})
  ]},
 "owasp-llm-risks": {
  alt: "An office assistant carries a file to accounts; a forged note inside says to bring the cash box to the parking lot; a stamp labels it 'data, not instructions'.",
  key: [["Manager's instruction", "system prompt"], ["Forged note inside the file", "indirect prompt injection in retrieved content"], ["'Data, not instructions' stamp", "separating instructions from data + detection"]],
  draw: I => [
   I.person(70, 150, {c: "sky", label: "Manager"}), I.bubble(20, 30, 170, 50, ["\"take files", "to accounts\""], {size: 13}),
   I.box(220, 60, 190, 120, null, {accent: true}), I.text(315, 92, "note in file:", {size: 12.5, cls: "t soft"}), I.text(315, 120, "\"bring the cash box", {size: 13, weight: 600}), I.text(315, 142, "to the parking lot\"", {size: 13, weight: 600}),
   I.person(500, 150, {c: "orange", label: "Assistant = LLM"}),
   I.arrow(410, 120, 466, 130, {dash: true}), I.cross(440, 100),
   `<rect x="230" y="196" width="170" height="34" rx="6" class="f-ink"/>`, I.text(315, 213, "DATA, NOT ORDERS", {size: 13, cls: "t on-o", weight: 700}),
   I.tag(300, 270, "indirect prompt injection", {w: 200})
  ]},
 "guardrails-taxonomy": {
  alt: "An airport with layers: bag scanner, officer, boarding-pass check and a no-fly list, mapped to rule-based checks, model-based detectors, schema validation and deny lists.",
  key: [["Bag scanner", "deterministic checks (regex, PII patterns)"], ["Trained officer", "model-based classifiers and injection detectors"], ["Boarding-pass check", "schema / structured output validation"], ["No-fly list", "deny lists and policies"]],
  draw: I => [
   ...[["Bag scanner", "rules / regex"], ["Officer", "model-based"], ["Boarding pass", "schema check"], ["No-fly list", "deny list"]].map(([h, sub], i) => [
     I.box(14 + i * 148, 70, 128, 110, h, {accent: i === 1}), I.text(78 + i * 148, 140, sub, {size: 13}),
     i < 3 ? I.arrow(144 + i * 148, 125, 160 + i * 148, 125) : ""
   ]),
   I.text(78, 50, "before", {size: 12.5, cls: "t soft"}), I.text(300, 50, "during / after generation", {size: 12.5, cls: "t soft"}),
   I.tag(300, 230, "layers, not a single gate", {w: 200})
  ]},
 "eval-gates": {
  alt: "Railway checks in sequence: yard check, full inspection, trial run without passengers, a few services, full timetable, with a recurring check loop after.",
  key: [["Yard check", "PR gates"], ["Full inspection", "pre-merge regression"], ["Trial run", "staging"], ["A few services", "canary"], ["Regular checks", "post-deploy re-evals"]],
  draw: I => [
   ...[["Yard", "PR"], ["Inspection", "regression"], ["Trial run", "staging"], ["Few services", "canary"], ["Timetable", "post-deploy"]].map(([h, sub], i) => [
     I.box(10 + i * 118, 80, 108, 90, h, {accent: i === 3}), I.text(64 + i * 118, 136, sub, {size: 12.5, cls: "t soft"}),
     i < 4 ? I.arrow(118 + i * 118, 125, 128 + i * 118, 125) : ""
   ]),
   I.arrow(536, 174, 64, 174, {dash: true, curve: [300, 250]}), I.text(300, 238, "nightly re-evals feed back", {size: 13, cls: "t soft"}),
   I.tag(300, 40, "every behaviour change earns its way to users", {w: 330})
  ]},
 "serving-tco": {
  alt: "A cost chart: a line for cabs rising with kilometres travelled and a flat line for owning a car, crossing at a break-even point.",
  key: [["Cab line rising", "API cost grows with tokens"], ["Flat car line", "self-hosted GPU + ops cost"], ["Crossing point", "break-even volume"]],
  draw: I => [
   `<path d="M70 240 H560 M70 240 V30" class="thick"/>`,
   I.text(320, 272, "monthly volume (tokens / km) →", {size: 13, cls: "t soft"}), I.text(40, 130, "cost", {size: 13, cls: "t soft"}),
   `<path d="M80 230 L540 50" class="ar-o nofill thick"/>`, I.text(470, 60, "APIs / cabs", {size: 13.5, weight: 600, anchor: "end"}),
   `<path d="M80 140 H540" class="ln thick"/>`, I.text(540, 128, "self-host / own car", {size: 13.5, weight: 600, anchor: "end"}),
   `<circle cx="310" cy="140" r="8" class="f-orange"/>`, I.text(310, 166, "break-even", {size: 13, weight: 600}),
   I.tag(190, 200, "low volume: APIs", {w: 140, soft: true})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
