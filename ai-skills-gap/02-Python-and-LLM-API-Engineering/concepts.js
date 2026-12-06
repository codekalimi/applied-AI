window.CONCEPTS = [
{
 id: "async-llm-calls", emoji: "⚡", name: "Async concurrency for LLM calls",
 lead: "LLM calls are I/O-bound, so an asyncio event loop can keep many in flight at once; a semaphore caps how many run together.",
 analogy: {emoji: "🍳", title: "one cook, many pots", paras: [
  "A cook doesn't stand watching one pot boil. They put rice, dal and sabzi on the stove together and move between them. But a stove has only so many burners (the semaphore)."],
  punch: "Many pots, limited burners."},
 why: {compare: {head: ["Approach", "100 calls × 2 s"], rows: [["Sequential", "~200 s"], ["Async, 8 at a time", "~26 s"], ["Async, unbounded", "Fast, then rate-limited"]]}},
 steps: ["Use an async client.", "Wrap calls in a semaphore.", "gather the tasks.", "Set a timeout per call.", "Keep CPU work out of the loop."],
 uses: [{t: "Batch classification", rows: [["Concurrency", "Sized to the rate limit"]]}],
 tools: "asyncio, httpx, provider async SDKs, asyncio.to_thread.",
 helps: ["Throughput for I/O-bound work"],
 hurts: ["Blocking calls inside the loop"],
 oneliner: "LLM calls are I/O-bound, so I run them concurrently with asyncio and a semaphore sized to the provider's rate limit, with timeouts on every call.",
 hook: "Many pots, limited burners."
},
{
 id: "structured-outputs-pydantic", emoji: "🧾", name: "Structured outputs with Pydantic",
 lead: "Ask the model for data that matches a schema (native structured outputs or tool calling), validate it with a Pydantic model, and retry once with the error if it fails.",
 analogy: {emoji: "📝", title: "a printed form", paras: [
  "A form with tick-boxes is quick to process and an empty box is obvious. A free-form letter needs a person to read it."],
  punch: "Forms, not letters."},
 why: {paras: ["Code can't act on 'I think this is probably billing'. Enums and typed fields make outputs machine-usable, and validation catches malformed ones before they reach users."]},
 steps: ["Define a Pydantic model with enums.", "Pass the schema to the provider.", "Validate the response.", "On failure, repair once with the error.", "Evaluate correctness separately."],
 uses: [{t: "Ticket triage", rows: [["category", "billing | bug | how_to | other"], ["urgency", "1–5"]]}],
 tools: "Pydantic, Instructor, provider structured-output modes, tool calling.",
 helps: ["Reliable parsing"],
 hurts: ["Deeply nested schemas; confusing valid with correct"],
 oneliner: "I get structured outputs through schemas or tool calling, validate with Pydantic, allow one repair retry, and still evaluate whether the values are correct.",
 hook: "Forms, not letters."
},
{
 id: "streaming-ttft", emoji: "📡", name: "Streaming and time to first token",
 lead: "Send tokens to the user as they're generated (usually via Server-Sent Events) so the answer starts in under a second even if it takes ten to finish.",
 analogy: {emoji: "🎙️", title: "ball-by-ball commentary", paras: [
  "Listeners would rather hear each ball as it happens than wait for a match report at the end."],
  punch: "Ball by ball, not the report."},
 why: {compare: {head: ["", "No streaming", "Streaming"], rows: [["500 tokens at 50/s", "10 s blank", "Reading after ~0.5 s"], ["Cost", "Same", "Same"], ["Guardrails", "Easy", "Check in chunks"]]}},
 steps: ["Call the provider in stream mode.", "Forward chunks via SSE.", "Render progressively.", "Cancel upstream on disconnect.", "Measure TTFT."],
 uses: [{t: "Chat UI", rows: [["Metric", "TTFT p95"]]}],
 tools: "FastAPI StreamingResponse, SSE, EventSource in the browser.",
 helps: ["Perceived speed"],
 hurts: ["Output guardrails, streaming JSON"],
 oneliner: "I stream chat responses over SSE so users see text in under a second, cancel upstream calls on disconnect, and track TTFT separately from total latency.",
 hook: "Ball by ball, not the report."
},
{
 id: "backoff-jitter", emoji: "🔁", name: "Retries with exponential backoff and jitter",
 lead: "Retry only errors that can succeed later (429, 5xx, timeouts), wait exponentially longer each time with random jitter, cap the wait and the attempts, then fall back.",
 analogy: {emoji: "📞", title: "redialling a busy helpline", paras: [
  "If the line is busy, you wait a bit and redial, then wait longer. If everyone redials at exactly the same second, the line stays jammed, so people naturally wait different amounts."],
  punch: "Wait longer, wait randomly, then give up."},
 why: {paras: ["Without backoff, retries hammer an overloaded service; without jitter, clients retry in lockstep (thundering herd); without a cap, users wait forever."]},
 steps: ["Classify the error.", "If retryable: wait random(0, base × 2^n).", "Honour retry-after.", "Stop after N attempts.", "Fall back or fail clearly."],
 uses: [{t: "Live vs batch", rows: [["Live", "2–3 attempts, then fallback"], ["Batch", "6+ attempts"]]}],
 tools: "tenacity, provider SDK retry settings, circuit breakers.",
 helps: ["Surviving transient failures"],
 hurts: ["Retrying side effects without idempotency"],
 oneliner: "I retry only 429s, 5xx and timeouts, with exponential backoff, full jitter and a cap, then fall back to another model; actions get idempotency keys.",
 hook: "Wait longer, wait randomly, then give up."
},
{
 id: "rate-limits-token-bucket", emoji: "🚇", name: "Rate limits and token buckets",
 lead: "Providers cap requests per minute (RPM) and tokens per minute (TPM). A client-side token bucket meters calls under those limits, and queues keep batch work from starving live users.",
 analogy: {emoji: "🚇", title: "a metro turnstile", paras: [
  "The station admits a fixed number per minute. Metering people in steadily works; letting everyone rush at once jams the gates."],
  punch: "Meter them in, don't let them rush."},
 why: {paras: ["Long prompts hit TPM before RPM. Smoothing calls avoids 429 storms, and separating live and batch traffic protects user latency."]},
 steps: ["Know your RPM and TPM.", "Estimate tokens per call.", "Take tokens from a bucket before calling.", "Queue batch jobs at low priority.", "Use batch APIs for overnight work."],
 uses: [{t: "Shared quota", rows: [["Live chat", "High priority"], ["Nightly batch", "Low priority / batch API"]]}],
 tools: "Redis-based limiters, task queues (Celery, RQ, SQS), provider batch APIs.",
 helps: ["Stable throughput"],
 hurts: ["Underestimating output tokens"],
 oneliner: "I meter calls with a token bucket sized to RPM and TPM, queue batch work behind live traffic, and move overnight jobs to batch APIs.",
 hook: "Meter them in, don't let them rush."
},
{
 id: "llm-caching-layers", emoji: "☕", name: "LLM caching layers",
 lead: "Provider prompt (prefix) caching reuses identical prompt prefixes cheaply; exact response caching returns stored answers for identical requests; semantic caching matches similar questions and is the riskiest.",
 analogy: {emoji: "☕", title: "a tea stall", paras: [
  "Keep the tea boiling (prompt cache): always smart. Keep cups ready for regulars' usual order (exact cache): fine. Hand someone a cup because their order sounded similar (semantic cache): sometimes sugar for a diabetic."],
  punch: "Boil ahead, pour carefully."},
 why: {compare: {head: ["Cache", "Saves", "Risk"], rows: [["Prompt prefix", "Input cost, TTFT", "Low"], ["Exact", "Whole call", "Staleness"], ["Semantic", "Whole call", "Wrong answers"]]}},
 steps: ["Put static content first.", "Measure prefix cache hits.", "Add exact caching for repeated requests.", "Use semantic caching only with high thresholds.", "Scope caches per user or tenant."],
 uses: [{t: "Prompt layout", rows: [["First", "Tools, system prompt, documents"], ["Last", "New user message"]]}],
 tools: "Provider prompt caching, Redis, vector store for semantic cache.",
 helps: ["Cost and latency"],
 hurts: ["Dynamic values early in the prompt"],
 oneliner: "I lay prompts out static-first for provider prefix caching, add exact caching where requests repeat, and use semantic caching only with strict thresholds and per-user scoping.",
 hook: "Boil ahead, pour carefully."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "async-llm-calls": {
  alt: "A cook in front of a stove with four burners, each holding a pot; more pots wait in a queue at the side.",
  key: [["Burners", "semaphore slots"], ["Waiting pots", "queued calls"]],
  draw: I => [
   I.box(110, 150, 300, 120, "stove (8 slots)"),
   ...[0, 1, 2, 3].map(i => I.box(130 + i * 70, 195, 56, 50, null, {accent: true})),
   I.person(260, 70, {label: "event loop", c: "orange"}),
   ...[0, 1, 2].map(i => I.box(450 + i * 38, 200, 30, 40, null, {dim: true})), I.text(505, 270, "waiting calls", {size: 12})
  ]},
 "structured-outputs-pydantic": {
  alt: "On the left a messy letter with a cross; on the right a form with tick-boxes for category and urgency with a tick.",
  key: [["Letter", "free text"], ["Form", "schema-validated output"]],
  draw: I => [
   I.doc(110, 70, {w: 120, h: 150}), I.cross(170, 250),
   I.box(330, 50, 220, 180, "form", {accent: true}),
   I.check(360, 110, true), I.text(445, 115, "category: bug", {size: 13}),
   I.check(360, 150, true), I.text(445, 155, "urgency: 4", {size: 13}),
   I.check(360, 190, false), I.text(445, 195, "summary", {size: 13}),
   I.tick(440, 260)
  ]},
 "streaming-ttft": {
  alt: "A timeline: the top row shows a long blank wait then the full answer; the bottom row shows small chunks arriving from the start.",
  key: [["Top", "no streaming: blank until done"], ["Bottom", "streaming: chunks from 0.5 s"]],
  draw: I => [
   I.text(60, 90, "buffered", {size: 13}), `<rect x="120" y="75" width="360" height="28" rx="6" class="box"/>`, `<rect x="480" y="75" width="90" height="28" rx="6" class="f-sky"/>`,
   I.text(60, 170, "streamed", {size: 13}), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${130 + i * 50}" y="155" width="40" height="28" rx="6" class="f-orange"/>`),
   I.tag(300, 250, "first words at 0.5 s, not 10 s", {w: 240})
  ]},
 "backoff-jitter": {
  alt: "Bars of growing height for successive retry waits, each with a random marker inside showing the actual wait.",
  key: [["Bar height", "maximum wait (doubles)"], ["Orange marker", "random actual wait"]],
  draw: I => [
   ...[20, 40, 80, 160].map((h, i) => [`<rect x="${120 + i * 100}" y="${240 - h}" width="60" height="${h}" rx="6" class="box"/>`, `<rect x="${120 + i * 100}" y="${240 - h * [0.6, 0.3, 0.8, 0.45][i]}" width="60" height="6" rx="3" class="f-orange"/>`, I.text(150 + i * 100, 265, "try " + (i + 2), {size: 12})]),
   I.phone(60, 120, "busy"), I.tag(500, 60, "then fall back", {w: 130})
  ]},
 "rate-limits-token-bucket": {
  alt: "A bucket being refilled by a tap at a steady rate; requests take tokens from the bucket before passing a turnstile.",
  key: [["Tap", "allowed rate"], ["Bucket", "available tokens"], ["Turnstile", "calls to the provider"]],
  draw: I => [
   I.text(150, 50, "refill rate", {size: 13}), I.arrow(150, 60, 150, 100),
   `<path d="M95 105 L110 230 H190 L205 105 Z" class="box"/>`, `<rect x="112" y="160" width="76" height="66" class="f-sky"/>`,
   ...[0, 1, 2].map(i => I.box(235 + i * 34, 165, 28, 40, null)), I.text(285, 230, "calls", {size: 12}), I.arrow(340, 185, 386, 185),
   I.box(390, 130, 170, 110, "provider", {accent: true}), I.text(475, 200, "RPM · TPM", {size: 13})
  ]},
 "llm-caching-layers": {
  alt: "Three tea cups in a row: one labelled prompt cache with a tick, one exact with a tick, one semantic with a warning question mark.",
  key: [["Ticks", "safe caches"], ["Question mark", "semantic cache needs care"]],
  draw: I => [
   ...[["prefix", "✅", true], ["exact", "✅", false], ["semantic", "⚠️", false]].map(([t, m, a], i) => [I.box(50 + i * 180, 80, 140, 120, t, {accent: a}), I.text(120 + i * 180, 155, "☕", {size: 32}), I.text(120 + i * 180, 240, m, {size: 22})])
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
