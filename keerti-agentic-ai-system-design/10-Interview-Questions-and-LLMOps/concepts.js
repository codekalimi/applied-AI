window.CONCEPTS = [
{
 id: "cascading-failure", emoji: "⛓️", name: "Cascading failure in agent chains",
 lead: "When an agent runs several steps, their success rates multiply: five steps at 95% each succeed only about 77% of the time together.",
 analogy: {emoji: "🏃", title: "a relay race", paras: [
  "Each handover risks a dropped baton. Ten handovers fail far more often than one, even with good runners."],
  punch: "More handovers, more drops."},
 why: {compare: {head: ["Steps at 95%", "Chain success"], rows: [["3", "86%"], ["10", "60%"], ["20", "36%"]]}},
 steps: ["Count LLM/tool steps.", "Replace steps with deterministic code where possible.", "Validate outputs between steps.", "Retry transient failures.", "Fall back or fail gracefully."],
 uses: [{t: "Coding agent", rows: [["Risk", "search → read → edit → test chains"]]}],
 tools: "Tracing, per-step metrics.",
 helps: ["Explaining flakiness"],
 hurts: ["Ever-longer autonomous chains"],
 oneliner: "Agent reliability multiplies across steps (0.95ⁿ), so I shorten chains, validate between steps, retry transient errors and add fallbacks.",
 hook: "More handovers, more drops."
},
{
 id: "retry-backoff", emoji: "⏳", name: "Retryable errors and backoff",
 lead: "Retry errors that may succeed later (429, timeouts, 5xx) with exponential backoff and a cap; don't retry errors that never will (auth, bad request).",
 analogy: {emoji: "📞", title: "calling a busy number", paras: [
  "If it's busy, you try again after a minute, then five. If the number doesn't exist, calling again won't help."],
  punch: "Busy? Wait and retry. Wrong number? Stop."},
 why: {paras: ["Blind retries waste money and hammer rate limits; no retries turn brief blips into failures."]},
 steps: ["Classify errors.", "Retry 429/timeout/5xx with 1s, 2s, 4s… + jitter.", "Cap retries.", "Report non-retryable errors.", "Fallback after the cap."],
 uses: [{t: "LLM API", rows: [["429", "backoff"], ["401", "stop, fix key"]]}],
 tools: "tenacity, SDK retry options, middleware.",
 helps: ["Resilience to transient failures"],
 hurts: ["Retrying deterministic failures"],
 oneliner: "I retry only retryable errors (429, timeouts, 5xx) with capped exponential backoff and jitter, then fall back.",
 hook: "Busy? Wait. Wrong number? Stop."
},
{
 id: "bottleneck-diagnosis", emoji: "🐢", name: "Diagnosing a slow system",
 lead: "First decide whether the problem is traffic (throughput) or per-request latency, then profile stages (embedding, retrieval, re-ranking, tool calls, generation) and fix the slowest.",
 analogy: {emoji: "🍽️", title: "a slow restaurant", paras: [
  "Overcrowded? Add tables and staff, start a waiting list. Every dish slow even when empty? Find the slow station in the kitchen."],
  punch: "Crowded, or slow kitchen?"},
 why: {paras: ["The fixes are opposite: caching, replicas and queues for traffic; fewer calls, smaller models and streaming for per-request latency."]},
 steps: ["Check latency vs load.", "Trace each stage.", "Traffic: cache, replicate, queue.", "Per-request: parallelise tools, cut calls, smaller models, stream.", "Re-measure p95."],
 uses: [{t: "Peak-hour slowness", rows: [["Fix", "replicas + cache"]]}, {t: "Always slow", rows: [["Fix", "fewer model calls"]]}],
 tools: "LangSmith/Langfuse traces, APM.",
 helps: ["Targeted fixes"],
 hurts: ["Guessing ('use a faster model')"],
 oneliner: "For slowness I separate traffic from per-request latency, profile each stage and fix the biggest bottleneck first.",
 hook: "Crowded, or slow kitchen?"
},
{
 id: "conflicting-docs", emoji: "⚖️", name: "Resolving conflicting documents",
 lead: "When retrieved documents disagree, use metadata such as version, timestamp, source and authority level to prefer the right one, and cite it.",
 analogy: {emoji: "📜", title: "two circulars on a notice board", paras: [
  "One says the office closes at 6, another at 7. You check the date and who signed it: the latest one from HR wins."],
  punch: "Check the date and the signature."},
 why: {paras: ["Knowledge bases accumulate old versions; without metadata the model may quote outdated policy confidently."]},
 steps: ["Store version, timestamp, source, authority per chunk.", "Filter to latest/authoritative.", "Or present both with dates.", "Cite document_id and version.", "Archive superseded docs."],
 uses: [{t: "HR bot", rows: [["Rule", "latest policy version wins"]]}],
 tools: "Metadata filters, re-rankers with recency.",
 helps: ["Trustworthy answers"],
 hurts: ["Missing metadata at ingestion"],
 oneliner: "I resolve conflicting documents with version, timestamp, source and authority metadata, preferring the latest authoritative source and citing it.",
 hook: "Check the date and the signature."
},
{
 id: "version-everything", emoji: "🏷️", name: "LLMOps: version everything",
 lead: "LLM behaviour depends on prompts, models, knowledge bases, workflows and tool definitions, so each must be versioned and tied to traces.",
 analogy: {emoji: "📖", title: "a restaurant's recipe book", paras: [
  "If the dal tastes different, you check whether the recipe, the supplier or the chef changed. Without records, you can only guess."],
  punch: "Know which ingredient changed."},
 why: {paras: ["Probabilistic outputs make regressions hard to trace; versioning makes them findable and reversible."]},
 steps: ["Prompts and tool definitions in git.", "Model names in config.", "Version the knowledge base.", "Record versions in every trace.", "Roll back by version."],
 uses: [{t: "Regression", rows: [["Cause found", "prompt v14 → v15"]]}],
 tools: "git, Langfuse/LangSmith prompt management.",
 helps: ["Debugging", "Rollback"],
 hurts: ["Editing prompts directly in production"],
 oneliner: "In LLMOps I version prompts, models, knowledge bases, workflows and tools, and record versions in traces for debugging and rollback.",
 hook: "Know which ingredient changed."
},
{
 id: "eval-gated-rollout", emoji: "🚦", name: "Eval-gated, gradual rollout",
 lead: "Every change passes offline evals on a golden set before deploy, then rolls out gradually (canary, blue-green, A/B, shadow), with online evals watching production.",
 analogy: {emoji: "🍲", title: "a new dish at a restaurant", paras: [
  "The chef tastes it first (offline eval), serves it to a few regulars (canary), compares with the old dish (A/B), and keeps watching reviews (online eval)."],
  punch: "Taste, few tables, then everyone."},
 why: {paras: ["Golden sets catch known regressions; gradual rollout limits damage from the unknown; online evals catch drift."]},
 steps: ["Change → offline evals (RAGAS, DeepEval).", "Threshold gate in CI.", "Staging.", "Canary 5→25→50→100% or shadow.", "Online evals; add failures to golden set."],
 uses: [{t: "Model switch", rows: [["Path", "shadow → canary"]]}, {t: "Prompt variants", rows: [["Path", "A/B"]]}],
 tools: "CI, RAGAS, DeepEval, feature flags, Langfuse.",
 helps: ["Safe change"],
 hurts: ["Weak golden sets"],
 oneliner: "I gate changes on offline evals, roll out gradually with canary, blue-green, A/B or shadow deployments, and monitor online evals.",
 hook: "Taste, few tables, then everyone."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "cascading-failure": {
  alt: "Five runners pass a baton; each handover is labelled 95%; the finish shows 77%.",
  key: [["Runners", "agent steps"], ["95% each", "per-step success"], ["77%", "whole-chain success"]],
  draw: I => [
   ...[0, 1, 2, 3, 4].map(i => [I.person(60 + i * 110, 140, {c: i === 4 ? "orange" : "sky"}), I.text(60 + i * 110, 200, "95%", {size: 13, weight: 600})]),
   ...[0, 1, 2, 3].map(i => I.arrow(84 + i * 110, 130, 146 + i * 110, 130)),
   I.tag(300, 260, "0.95⁵ ≈ 77%", {w: 120})
  ]},
 "retry-backoff": {
  alt: "A phone with three retry attempts spaced further apart (1s, 2s, 4s) and a separate 'wrong number' with a red cross.",
  key: [["Growing gaps", "exponential backoff"], ["Busy line", "retryable 429"], ["Wrong number", "non-retryable 401"]],
  draw: I => [
   I.phone(70, 140, "busy"),
   ...[["1s", 170], ["2s", 270], ["4s", 410]].map(([t, x]) => [I.box(x - 35, 110, 70, 50, null), I.text(x, 135, t, {size: 14, weight: 600})]),
   I.arrow(108, 135, 133, 135), I.arrow(207, 135, 233, 135), I.arrow(307, 135, 373, 135),
   I.box(470, 110, 110, 50, null), I.text(525, 128, "401", {size: 13, weight: 700}), I.cross(525, 180),
   I.tag(260, 250, "busy: wait and retry", {w: 170}), I.tag(525, 250, "wrong no.: stop", {w: 130})
  ]},
 "bottleneck-diagnosis": {
  alt: "A restaurant split in two: a crowded dining room with a queue, and a kitchen with stations where one (cooking) is highlighted as slow.",
  key: [["Crowded dining room", "traffic problem"], ["Slow station", "per-request bottleneck"]],
  draw: I => [
   I.box(20, 40, 260, 200, "Crowded?"), ...[0, 1, 2, 3, 4].map(i => I.person(60 + i * 45, 150, {c: "sky"})),
   I.box(320, 40, 260, 200, "Slow kitchen?"),
   ...[["chop", 0], ["cook", 1], ["plate", 2]].map(([t, i]) => [I.box(340, 80 + i * 50, 220, 40, null, {accent: i === 1}), I.text(450, 100 + i * 50, t + (i === 1 ? " (6 s)" : " (0.5 s)"), {size: 13})]),
   I.tag(150, 268, "cache, replicas, queue", {w: 180}), I.tag(450, 268, "fix slowest stage", {w: 150})
  ]},
 "conflicting-docs": {
  alt: "Two notices on a board: 'closes at 6' dated 2023 and 'closes at 7' dated 2025 signed by HR, with the newer one ticked.",
  key: [["Old notice", "outdated document"], ["New signed notice", "latest authoritative version"], ["Tick", "metadata-based choice"]],
  draw: I => [
   I.box(40, 40, 230, 180, null), I.text(155, 100, "Office closes at 6", {size: 14, weight: 600}), I.text(155, 140, "2023 · unknown", {size: 12.5, cls: "t soft"}), I.cross(155, 185),
   I.box(330, 40, 230, 180, null, {accent: true}), I.text(445, 100, "Office closes at 7", {size: 14, weight: 600}), I.text(445, 140, "2025 · HR", {size: 12.5}), I.tick(445, 185),
   I.tag(300, 262, "check date and signature", {w: 200})
  ]},
 "version-everything": {
  alt: "A recipe book with tabs labelled prompt v15, model, KB v8, workflow, tools, each with a version tag.",
  key: [["Tabs", "versioned inputs"], ["Version tags", "git/config/KB versions"]],
  draw: I => [
   I.box(150, 30, 300, 230, "Recipe book"),
   ...[["prompt", "v15"], ["model", "5.5"], ["knowledge base", "v8"], ["workflow", "v3"], ["tool defs", "v6"]].map(([t, v], i) => [I.text(180, 76 + i * 40, t, {size: 13.5, anchor: "start"}), I.tag(400, 72 + i * 40, v, {w: 60})])
  ]},
 "eval-gated-rollout": {
  alt: "A pipeline: change → offline eval gate → staging → canary bars at 5%, 25%, 50%, 100% → online eval.",
  key: [["Gate", "offline eval threshold"], ["Growing bars", "canary rollout"], ["Eye", "online evals"]],
  draw: I => [
   I.box(10, 110, 80, 50, "change"), I.arrow(94, 135, 120, 135),
   I.box(124, 105, 90, 60, "eval gate", {accent: true}), I.arrow(218, 135, 244, 135),
   I.box(248, 110, 80, 50, "staging"), I.arrow(332, 135, 356, 135),
   ...[5, 25, 50, 100].map((p, i) => [`<rect x="${362 + i * 40}" y="${200 - p * 1.4}" width="28" height="${p * 1.4}" rx="4" class="${i === 3 ? "box-o" : "box"}"/>`, I.text(376 + i * 40, 218, p + "%", {size: 11})]),
   I.tag(300, 266, "taste, few tables, then everyone", {w: 240})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
