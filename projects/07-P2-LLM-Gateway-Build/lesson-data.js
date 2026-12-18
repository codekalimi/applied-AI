PJ_DATA.push({
n: "07",
big: "Measure the gateway itself: its added latency, its throughput, and its behaviour when providers fail or clients retry. Those numbers are the project.",
lead: "Ten milestones (plus the optional GPU add-on from Lesson 12), built by hand in the project's own session. M1–M4 are the minimum showable version. Load tests use a mock provider so you can measure precisely without spending money on API calls.",
why: "Reliability claims are only credible with drills and load tests. 'Zero duplicate completions under 1,000 concurrent retried requests' and 'p99 overhead of 6 ms at 800 requests/s' are the kind of lines that stop an interviewer and start a good conversation.",
an: {t: "Testing the generator before Diwali", s: "A society doesn't wait for the Diwali power cut to discover the generator doesn't start. They test it: switch off the mains, time the changeover, check which flats lose power. Your drills and load tests are that rehearsal, and the timings are what you report."},
sections: [
 {id: "milestones", nav: "Milestones", part: "Build", h: "The ten milestones",
  lead: "M1–M4 are the minimum showable version. Build a tiny mock provider in M1 that streams fake tokens with configurable latency and error rate: you'll use it for every test.",
  blocks: [{milestones: [
   ["OpenAI-compatible endpoint with streaming", "/v1/chat/completions proxying to one provider with server-sent-event streaming; a mock provider with configurable latency and errors.", "the official OpenAI SDK works against your gateway unchanged", "gateway overhead on a single request (mock provider)"],
   ["Second provider and routing", "Model aliases (e.g. 'fast', 'smart') map to providers; normalise request/response formats (e.g. an Anthropic-style API).", "the same client code switches providers by alias", "routing table; per-provider latency"],
   ["Reliability layer", "Timeouts, retries with exponential backoff and jitter (only on retryable errors, never mid-stream), a circuit breaker per provider, fallback chain.", "the outage drill keeps requests succeeding via fallback", "success rate during a provider outage; time to open/close the breaker"],
   ["Keys, rate limits, budgets, cost", "API keys per team; token-bucket rate limits and token budgets in Redis; cost ledger per request using provider token counts.", "a team over budget gets a clear 429 and others are unaffected", "cost per team report; limiter accuracy under load"],
   ["Idempotency keys", "Clients send an Idempotency-Key; store request fingerprint and final response; replay on retry; handle concurrent duplicates (lock, then replay); conflict if the same key is reused with a different body.", "1,000 concurrent duplicate requests produce exactly one upstream call per key", "duplicate upstream calls (target 0); added latency"],
   ["Caching", "Exact cache (normalised request hash) and a tenant-scoped semantic cache with a strict threshold; skip personalised and tool-calling requests.", "hit rate measured on a replayed query log; false hits checked", "hit rate, cost saved, false-hit rate"],
   ["Model cascade", "Cheap model first; escalate on low confidence or failed validation; evaluate on a small task set.", "savings and quality change measured on the same eval set", "% cost saved vs quality delta"],
   ["Observability", "OpenTelemetry traces and metrics: latency histograms, errors by provider, tokens, cost, cache hits; Grafana dashboard.", "dashboard screenshot in README", "dashboard panels; alert rules"],
   ["Load test and tuning", "k6/Locust with the mock provider: ramp to saturation; find the bottleneck (event loop, Redis round trips, JSON parsing); fix one.", "a before/after tuning result", "max sustained requests/s; p50/p99 overhead before → after"],
   ["Docs and story", "README with architecture diagram, numbers table, decisions (idempotency design!), failures log, demo, blog post.", "a stranger understands it in 30 seconds", "the final numbers table"]]}]},
 {id: "drills", nav: "Failure drills", part: "Break it", h: "Failure drills for P2",
  blocks: [{table: {cols: ["Drill", "Expected finding", "Write up"], rows: [
   ["Provider returns 500s for 2 minutes", "Without a breaker, latency spikes and retries pile up", "Breaker open/close timings; fallback success rate"],
   ["Clients retry aggressively (retry storm)", "Load multiplies on a struggling provider", "Retry budgets and jitter; before/after load"],
   ["Same Idempotency-Key sent 50 times concurrently", "Double upstream calls without locking", "Locking/replay design; duplicates before → after"],
   ["Redis goes down", "Limits and cache fail", "Fail-open vs fail-closed decision per feature, recorded"],
   ["Cache poisoning across tenants", "One tenant's answer served to another", "Tenant-scoped keys; test proving isolation"],
   ["Provider changes its response format", "Normaliser breaks", "Contract tests per provider"]]}}]},
 {id: "kit", nav: "Interview kit", part: "Talk about it", h: "Interview kit",
  blocks: [{say: "I built an OpenAI-compatible gateway in front of several model providers: routing and fallbacks, per-team keys with rate limits and token budgets, idempotency keys for safe retries, caching and a cheap-first cascade. Load-tested against a mock provider, it sustains X requests per second with Y ms of p99 overhead. In an outage drill, fallback kept Z% of requests succeeding, and 1,000 concurrent retried requests produced zero duplicate upstream calls. The cascade cut cost by N% with no measurable quality drop on my eval set."},
   {pairs: [
    ["How does your idempotency work with concurrent duplicates?", "Atomic 'set if not exists' on the key with a short lock; the first request proceeds, others wait or poll for the stored result; same key + different body returns a conflict."],
    ["Why not retry on every error?", "Client errors won't succeed, policy refusals shouldn't be bypassed, and retrying mid-stream would duplicate output; only timeouts and 5xx are retryable, with jitter and a budget."],
    ["How does the rate limiter stay correct across multiple gateway instances?", "State in Redis with atomic scripts (token bucket); instances are stateless; decide fail-open or fail-closed if Redis is unavailable."],
    ["What's your p99 and where does the time go?", "Quote the breakdown from traces: auth, Redis round trips, serialisation, upstream; name the optimisation you made."],
    ["How would you scale to 50,000 requests per second?", "Horizontal stateless instances behind a load balancer, Redis cluster with sharded keys, connection pooling to providers, async streaming, regional deployments."],
    ["How do you attribute cost accurately?", "Use provider-reported token usage per response, price tables per model versioned in config, settle budgets after completion."],
    ["Semantic cache risks?", "Wrong answers from near-duplicates and cross-tenant leaks; strict thresholds, tenant scoping, skip personalised requests, measure false hits."],
    ["What would you change?", "A real lesson from your failures log."]]}]}
],
cards: [
 {id: "c-07-1", q: "Which P2 milestones form the minimum showable version?", a: "M1 streaming endpoint + mock provider, M2 second provider and routing, M3 reliability layer, M4 keys/limits/budgets/cost, plus README numbers."},
 {id: "c-07-2", q: "Name three P2 failure drills.", a: "Provider outage (breaker + fallback), concurrent duplicate idempotency keys, retry storm (also Redis down, cross-tenant cache poisoning, provider format change)."},
 {id: "c-07-3", q: "What's the headline performance number for a gateway?", a: "Its own overhead at p50/p99 and sustained throughput, measured with a mock provider so upstream latency doesn't hide it."}]
});
