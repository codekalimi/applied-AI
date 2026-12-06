window.TEACH = {
h1: "\"Here's an API key. Build a service that classifies 50,000 support tickets tonight and answers live chat by day.\" That one task tests everything in this lesson.",
lead: "I'd teach LLM API engineering as <b>a ladder from one script that calls a model to a service you'd trust on call</b>. Each rung adds one guard you'd add to any unreliable remote dependency.",
memo: {h4: "The questions to memorize", html: "What if it's <b>slow</b>? (async, streaming)<br>What if it <b>fails</b>? (retries, fallback)<br>What if it's <b>wrong</b>? (schema, validation, evals)", note: "Slow, fails, wrong: guard all three."},
meters: ["Production readiness", "Code complexity"],
nextLabel: "Add the next guard →",
chips: [["CALL", "Single call"], ["ASYNC", "Async + semaphore"], ["SCHEMA", "Schema + Pydantic"], ["RETRY", "Retries + jitter"], ["LIMIT", "Token bucket"], ["STREAM", "Streaming"], ["CACHE", "Caching"], ["OBS", "Logs + evals"]],
ladder: [
 {name: "One call in a script", add: ["CALL"], q: 10, c: 5, complaint: "Works once. 50,000 tickets would take a day.", why: "Sequential I/O.", fix: "Call the model in a loop.", cost: "Minimal.", measure: "Tickets per minute."},
 {name: "Async with a semaphore", add: ["ASYNC"], q: 25, c: 15, complaint: "Fast, then a wall of 429 errors.", why: "No rate control or retries.", fix: "asyncio.gather with a semaphore.", cost: "Small.", measure: "Throughput, error rate."},
 {name: "Schema + validation", add: ["SCHEMA"], q: 40, c: 25, complaint: "Parsing breaks on 2% of answers.", why: "Free text output.", fix: "Pydantic schema, structured outputs, one repair retry.", cost: "Small.", measure: "Parse failure rate."},
 {name: "Retries with jitter", add: ["RETRY"], q: 55, c: 35, complaint: "Transient errors no longer kill the job.", why: "Retryable vs not-retryable errors.", fix: "Exponential backoff, full jitter, cap, fallback model.", cost: "Retry latency.", measure: "Final failure rate."},
 {name: "Token bucket + queue", add: ["LIMIT"], q: 66, c: 45, complaint: "Batch job starves live chat.", why: "Shared rate limit, no priorities.", fix: "Client-side token bucket; batch queue at low priority or batch API.", cost: "Queueing infrastructure.", measure: "Live p95 latency during batch."},
 {name: "Streaming", add: ["STREAM"], q: 76, c: 52, complaint: "Chat feels fast; first words in under a second.", why: "TTFT matters to users.", fix: "SSE through FastAPI; cancel on disconnect.", cost: "Harder guardrails.", measure: "TTFT p50 and p95."},
 {name: "Caching", add: ["CACHE"], q: 85, c: 58, complaint: "Bill drops; repeated prompts are cheap.", why: "Static prefixes were paid in full.", fix: "Prefix-friendly layout; exact cache for repeats.", cost: "Cache invalidation.", measure: "Cache hit rate, cost per request."},
 {name: "Observability + evals", add: ["OBS"], q: 95, c: 66, complaint: "You can answer 'what changed?' within minutes.", why: "Where you land.", fix: "Per-call logs, traces, dashboards, eval suite in CI.", cost: "Storage + tooling.", measure: "Time to diagnose an incident."}
],
principles: {h2: "Five rules for calling models in production", items: [
 ["Timeouts on everything", "No call waits forever; pick a timeout per use case."],
 ["Retry the retryable, with jitter", "429, 5xx and timeouts; never 400s; random waits; a cap."],
 ["Validate, don't parse", "Schema in, Pydantic out, one repair attempt."],
 ["Live traffic first", "Batch work goes to queues or batch APIs."],
 ["Log tokens and latency per call", "Cost and incidents are invisible otherwise."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: 50,000 tickets overnight", h2: "Back-of-envelope before writing code",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Tokens</h4><p>Each ticket ≈ 400 input + 60 output tokens → 23M input and 3M output tokens in total.</p></div><div class="card"><h4>Rate limit</h4><p>At an example limit of 400k tokens per minute, 26M tokens need about 65 minutes at best. Plan for about 2 hours with retries.</p></div><div class="card"><h4>Concurrency</h4><p>At 2 s per call and ~400 calls per minute allowed, about 14 calls in flight saturate the limit, so set the semaphore near 12–16.</p></div><div class="card good"><h4>Cheaper</h4><p>No user is waiting: use a provider batch API if one is offered (often about half price), or a smaller model after checking accuracy on 300 labelled tickets.</p></div></div>`}],
chooser: {h2: "Which guards does this endpoint need?", lead: "Tick what's true.", qs: [
 ["live", "A user is waiting for the answer", true], ["data", "Code consumes the output (not just a human)", true], ["volume", "Thousands of calls per hour", false], ["action", "The output triggers an action (email, refund, write)", false], ["repeat", "Many requests share a long static prompt", false]],
 rec: a => { const c = [], w = [];
  if (a.live) { c.push("Streaming + short timeout"); w.push("TTFT is what users feel; keep retries to 2–3 and fall back."); }
  if (a.data) { c.push("Schema + Pydantic"); w.push("Structured outputs with an enum where possible; one repair retry."); }
  if (a.volume) { c.push("Semaphore + token bucket"); w.push("Smooth bursts below RPM and TPM; queue batch work."); }
  if (a.action) { c.push("Idempotency + confirmation"); w.push("Retries must not repeat side effects; consider human approval."); }
  if (a.repeat) { c.push("Prefix caching"); w.push("Static content first; measure cache hit rate."); }
  c.push("Logs + evals"); w.push("Every endpoint: per-call logs and a small eval set.");
  return {chips: c, why: w}; }},
calc: {h2: "Monthly cost of one endpoint", lead: "Example prices only. Plug in your provider's current numbers.", fields: [
 {id: "r", label: "Requests per day (thousands)", min: 1, max: 500, step: 1, value: 20},
 {id: "i", label: "Input tokens per request", min: 100, max: 20000, step: 100, value: 3000},
 {id: "o", label: "Output tokens per request", min: 50, max: 4000, step: 50, value: 400},
 {id: "pi", label: "Input price ($ per million tokens)", min: 0.1, max: 15, step: 0.1, value: 3},
 {id: "po", label: "Output price ($ per million tokens)", min: 0.4, max: 75, step: 0.2, value: 15},
 {id: "h", label: "Share of input served from prompt cache (%)", min: 0, max: 90, step: 5, value: 50}],
 compute: v => { const req = v.r * 1000 * 30, inp = req * v.i / 1e6, out = req * v.o / 1e6;
  const inCost = inp * v.pi * (1 - v.h / 100) + inp * v.pi * 0.1 * (v.h / 100), outCost = out * v.po, tot = inCost + outCost;
  return {rows: [["Input tokens", inCost / tot, "", "$" + inCost.toFixed(0)], ["Output tokens", outCost / tot, "o", "$" + outCost.toFixed(0)]],
   msg: `About <b>$${tot.toFixed(0)} per month</b> (≈ ₹${(tot * 85 / 1e5).toFixed(1)} lakh), or $${(tot / req * 1000).toFixed(2)} per 1,000 requests. Cached input is modelled at 10% of the normal price; check your provider's real discount.`}; }},
debug: {h2: "When LLM calls misbehave", rows: [
 ["Bursts of 429 errors", "Concurrency above rate limit", "Semaphore + token bucket; honour retry-after"],
 ["Everything retries at once and fails again", "No jitter", "Full jitter; circuit breaker"],
 ["Event loop freezes", "Blocking call in async code", "Async client or asyncio.to_thread"],
 ["Occasional parse errors", "Free-text JSON", "Structured outputs; Pydantic; repair retry"],
 ["Bill jumped after a prompt change", "Prefix cache broken by a dynamic value early in the prompt", "Move timestamps and user data to the end"],
 ["Users wait 10 s for a blank screen", "No streaming", "Stream via SSE"],
 ["Duplicate emails sent", "Retry repeated a side effect", "Idempotency keys"]]},
roles: [
 {own: ["Endpoints, prompts and parsing", "Retries, streaming, caching", "Per-feature cost"], ask: ["\"Build a ticket classifier with an LLM in 45 minutes.\"", "\"How do you handle rate limits?\""], build: ["A FastAPI LLM service with tests and a cost dashboard"], deep: "Ladder, worked example, debug table."},
 {own: ["Standard client library for all teams", "Provider and fallback strategy"], ask: ["\"How do 20 teams share one provider quota?\""], build: ["An internal LLM client spec: retries, logging, budgets"], deep: "Chooser, calculator; then Lesson 07 (gateway)."},
 {own: ["Queues and batch pipelines", "Self-hosted endpoints with the same API"], ask: ["\"Design a pipeline for 10M documents through an LLM.\""], build: ["A queue-based batch runner with backpressure"], deep: "Async simulator, token bucket."}
],
beyond: {h2: "What I'd add", items: [
 ["Hedged requests", "For strict latency, send a second request if the first is slow and take whichever returns first (costs more)."],
 ["Model routing", "Cheap model first, escalate on low confidence; measure accuracy and savings."],
 ["Prompt versioning", "Store prompts like code with versions; log the version per call."],
 ["Cost guards", "Per-user and per-tenant budgets; alerts on spend spikes."],
 ["Provider portability", "A thin internal interface so you can switch models without touching features."]
]},
script: {h2: "45 minutes: \"Build a ticket triage service with an LLM.\" (live coding)", lead: "A common practical round for Applied AI roles.", tl: [
 ["0–5", "Clarify", "Volume, latency needs, categories, what consumes the output, accuracy bar."],
 ["5–15", "Schema", "Pydantic model with enums; structured output call; validation."],
 ["15–25", "Concurrency", "Async batch with a semaphore; timeouts."],
 ["25–33", "Resilience", "Retries with jitter for retryable errors; fallback; repair retry."],
 ["33–40", "Quality", "A small labelled set; accuracy; confusion between categories."],
 ["40–45", "Production", "Logging, cost estimate, caching, batch API for overnight jobs."]],
 good: ["\"Only 429s, 5xx and timeouts are retryable.\"", "\"Enums so the category can't drift.\"", "\"Semaphore sized to the rate limit.\"", "\"Static prompt first for caching.\"", "\"Let me measure accuracy on labelled tickets.\""],
 bad: ["Regex-parsing free text.", "Retrying every error forever.", "Unbounded asyncio.gather on 50k items.", "No timeouts.", "No way to measure accuracy."]},
homework: {h2: "This week: a production-grade LLM endpoint", weeks: [
 ["Day 1 · Schema", "Ticket triage with Pydantic and structured outputs; 100 labelled tickets."],
 ["Day 2 · Resilience", "Async batch with semaphore, retries (tenacity), fallback; inject fake 429s to test."],
 ["Day 3 · Service", "FastAPI endpoint with streaming chat and per-call logs."],
 ["Day 4 · Cost", "Prefix-friendly prompt; measure cache hits and cost per 1,000 requests."]],
 show: ["Repo with tests using a fake client.", "Accuracy on labelled tickets.", "Cost and latency numbers."],
 why: "Practical LLM coding rounds check exactly these habits, and backend engineers can show them better than anyone."},
drills: {h2: "Scenario questions", practise: ["Name the failure.", "Name the guard.", "Name the metric."], items: [
 ["Your batch job gets 30% 429 errors.", "Lower concurrency, token bucket, honour retry-after, backoff with jitter."],
 ["The model returns valid JSON with the wrong category.", "Schema doesn't guarantee correctness: evals on labelled data; improve prompt or model."],
 ["Chat users complain it feels slow.", "Stream; measure TTFT; smaller model or shorter prompt."],
 ["Costs doubled after adding the current date to the system prompt.", "Broke the prefix cache; move dynamic data to the end."],
 ["A retry sent a refund twice.", "Idempotency key on the action; separate decision from execution."],
 ["Provider outage for 20 minutes.", "Circuit breaker, fallback provider or model, degrade gracefully."],
 ["Estimate cost for 1M requests at 2k in and 300 out.", "2B input and 0.3B output tokens × prices; then apply cache discount."]]},
capstone: {h2: "Lesson 02 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Triage schema + labelled set.</li><li>Async batch runner with retries.</li><li>Streaming FastAPI endpoint.</li><li>Logs, cost and cache numbers.</li></ol></div><div class="card good"><h4>Use it</h4><p>This becomes the API layer of your RAG project. Next: <a href="../03-Vector-Search-Internals/index.html">Lesson 03: vector search internals</a>.</p></div></div>`}
};
