PJ_DATA.push({
n: "06",
big: "A gateway is an API-design and reliability project wearing an AI badge: correct under retries, fair under load, observable, and cheap to run.",
lead: "P2 is one OpenAI-compatible API that apps call instead of calling model providers directly. Behind it: routing across providers, fallbacks when one fails, per-team keys, rate limits and budgets, idempotency for safe retries, caching, a cheap-first model cascade, and full metrics. It's what AI platform teams build, and it's a natural answer to 'design an LLM platform'.",
why: "Stripe-style interviews care deeply about API design, idempotency and correctness; NVIDIA, Google and Microsoft care about serving latency and cost; Rippling cares about reliable internal platforms. One project speaks to all of them, especially once load-tested.",
an: {t: "The building's main electricity panel", s: "A housing society doesn't let every flat wire itself directly to the grid. One main panel has meters per flat, breakers that trip on overload, a generator that switches on during power cuts, and a log of who used how much. Your gateway is that panel for LLM traffic: metering, breakers, backup supply and billing in one place."},
project: {id: "P2", name: "LLM gateway", repo: "~/Desktop/Projects/llm-gateway",
 pitch: "An OpenAI-compatible LLM gateway with multi-provider routing and fallbacks, per-team keys, rate limits and token budgets, idempotency keys, exact and semantic caching, a cost-saving model cascade, OpenTelemetry metrics, and a load test that isolates the gateway's own overhead.",
 numbers: ["Gateway overhead at p50/p99 (with a mock provider)", "Sustained throughput (requests/s) before errors", "Availability during a provider outage drill (fallback success rate)", "Duplicate charges or completions under concurrent retries (target: 0)", "Cache hit rate and cost saved", "Cascade savings vs quality change on an eval set"],
 companies: [["Stripe", "Idempotency keys, API design, correctness under retries"], ["NVIDIA", "Serving latency, batching, self-hosted model routing (with the add-on)"], ["Google", "Reliability patterns at scale, load testing"], ["Microsoft", "Enterprise AI platform: quotas, cost attribution, governance"], ["Rippling", "Reliable internal platform with tenants and budgets"]]},
sections: [
 {id: "problem", nav: "Problem and users", part: "Spec", h: "The problem and the users",
  two: [[{p: "In a company with many teams using LLMs, every team writes its own provider code, retries badly, leaks API keys, and nobody knows who spent what. Outages at one provider take features down. The gateway centralises all of that behind one stable API."},
         {table: {cols: ["User", "Needs"], rows: [["App developers", "One OpenAI-compatible endpoint; streaming; safe retries"], ["Platform team (you)", "Routing, fallbacks, keys, limits, budgets, metrics"], ["Finance / leads", "Cost per team and per feature"], ["Security", "No provider keys in apps; audit logs; tenant isolation"]]}}],
        [{h3: "Scope"}, {grid: [["In scope", "OpenAI-compatible chat completions with streaming, two or more providers, routing and fallbacks, keys and quotas, idempotency, caching, cascade, metrics, load tests.", "good"], ["Out of scope", "A UI beyond a simple usage page, embeddings/images APIs (optional later), training models.", "bad"]], cols: 1}]]},
 {id: "arch", nav: "Architecture", part: "Design", h: "Architecture",
  blocks: [{flow: ["App (OpenAI SDK)", "*Gateway: auth → rate limit/budget → idempotency → cache", "Router (alias → provider, cascade)", "Provider A / Provider B / self-hosted", "Metrics, traces, cost ledger"]},
   {table: {cols: ["Component", "Suggested choice", "Alternatives", "Why"], rows: [
    ["Service", "Python FastAPI (async) or Go", "Node", "Async streaming; Go if you want raw performance and a strong systems signal"],
    ["State", "Redis (rate limits, budgets, idempotency records, exact cache)", "Postgres for the ledger", "Atomic counters and TTLs; very fast"],
    ["Semantic cache", "Embeddings + a small vector index (Redis or pgvector)", "None", "Saves cost on repeated paraphrased questions; must be tenant-scoped"],
    ["Reliability", "Timeouts, retries with jitter, circuit breaker per provider, fallback chain", "A library", "Write the core yourself first so you can explain it"],
    ["Observability", "OpenTelemetry → Prometheus + Grafana", "A hosted APM", "Standard, free, impressive dashboards"],
    ["Load testing", "k6 or Locust against a mock provider", "wrk, vegeta", "A mock provider isolates gateway overhead and costs nothing"]]}}]},
 {id: "decisions", nav: "Key decisions", part: "Design", h: "Key design decisions to make (and record)",
  blocks: [{pairs: [
   ["Idempotency with streaming responses", "For non-streaming requests, store the final response under the client's Idempotency-Key and replay it on retries; for streaming, reject or coordinate concurrent duplicates and never retry after the first token has been sent. Record the reasoning: it's a great Stripe-style discussion."],
   ["Where to enforce rate limits and budgets", "At the gateway edge with a token bucket in Redis per key and per team, plus token budgets checked before calling the provider and settled after (actual usage)."],
   ["Fallback order and when not to fall back", "Fall back on timeouts and 5xx, not on 4xx (bad request) or content-policy refusals; record which errors are retryable."],
   ["Semantic cache safety", "Scope by tenant and model, use a strict similarity threshold, skip caching for personalised or tool-calling requests, and measure the false-hit rate."],
   ["Cascade policy", "Cheap model first; escalate on low confidence or failed validation; measure savings and quality on an eval set before turning it on."]]}]}
],
cards: [
 {id: "c-06-1", q: "Why is P2 relevant to Stripe even though it's an AI project?", a: "Its core is API design and correctness: idempotency keys, safe retries, rate limits and budgets, clear error semantics, exactly what payments APIs need."},
 {id: "c-06-2", q: "When should the gateway NOT fall back to another provider?", a: "On client errors (4xx, invalid requests), policy refusals, and for streaming after the first token was sent; fall back on timeouts and 5xx."},
 {id: "c-06-3", q: "Why load-test against a mock provider?", a: "It isolates the gateway's own overhead and throughput, costs nothing, and makes results repeatable."}]
});
