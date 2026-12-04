window.CONCEPTS = [
{
 id: "graceful-degradation", emoji: "🛟", name: "Graceful degradation",
 lead: "LLM providers have outages, rate limits and slow days. Graceful degradation means your product still works, perhaps in a simpler way, instead of collapsing.",
 analogy: {emoji: "⚡", title: "a power cut at home", paras: [
  "When the power goes, the inverter keeps the fans and lights on. The AC and geyser wait.",
  "Life continues in a reduced mode, and nobody's stuck in the dark."],
  punch: "Graceful degradation is the inverter: keep the essentials running when the main supply fails."},
 why: {paras: ["Outages are a regular occurrence, not rare events. Users forgive a simpler answer; they don't forgive an error page during checkout."], compare: {head: ["Failure", "Degraded behaviour"], rows: [["Primary model down", "Fall back to another provider or a smaller model"], ["Rate limited", "Queue, retry with backoff, show \"working on it\""], ["Slow responses", "Timeout and return a cached or template answer"], ["Everything down", "Rule-based reply + \"talk to a human\" option"]]}},
 steps: ["List your LLM dependencies and how each can fail.", "Set timeouts and retries with exponential backoff and jitter.", "Configure fallbacks: secondary model/provider, cache, rules, human handoff.", "Use circuit breakers to stop hammering a failing provider.", "Test it: simulate outages regularly (chaos testing)."],
 uses: [
  {t: "E-commerce chat during a sale", rows: [["Failure", "Main provider rate-limits"], ["Fallback", "Smaller model for FAQs; complex questions queued"]]},
  {t: "Document summariser", rows: [["Failure", "Timeout"], ["Fallback", "Return the first paragraphs + \"full summary coming\""]]},
  {t: "Banking assistant", rows: [["Failure", "Model down"], ["Fallback", "Menu-based flows and call-centre handoff"]]},
  {t: "Code review bot", rows: [["Failure", "Provider outage"], ["Fallback", "Skip AI review, don't block the PR"]]}],
 tools: "Common tools: LLM gateways (LiteLLM, Portkey) for fallbacks and retries, circuit-breaker libraries, feature flags.",
 helps: ["Customer-facing features", "Peak traffic events", "Any single-provider dependency"],
 hurts: ["Fallback models giving noticeably worse or unsafe answers without checks", "Retry storms making outages worse", "Fallbacks never tested until the real outage"],
 oneliner: "I design LLM features to degrade gracefully: timeouts, retries with backoff and jitter, circuit breakers, fallback models or providers through a gateway, cached or rule-based answers, and human handoff. Fallbacks get their own evals and are exercised with regular outage drills.",
 hook: "The inverter during a power cut: fans and lights stay on, the AC waits."
},
{
 id: "prompt-caching", emoji: "⚡", name: "Prompt caching",
 lead: "Prompt caching lets the provider remember the processed beginning of your prompt (system prompt, tools, documents) so repeated calls with the same prefix are cheaper and faster. It caches the input, not the answer.",
 analogy: {emoji: "🥘", title: "a dhaba's pre-made gravy", paras: [
  "A busy dhaba makes a big pot of base gravy in the morning. Each order only adds the final ingredients: paneer, chicken or dal.",
  "They don't start from onions for every plate."],
  punch: "Prompt caching is the morning gravy: prepare the shared base once, finish each order fast."},
 why: {compare: {head: ["", "Prompt caching", "Semantic caching"], rows: [["Caches", "Processed input prefix", "Whole final answers"], ["Still calls the LLM?", "Yes, but cheaper and faster", "No, on a hit"], ["Risk of wrong answers", "None: the answer is freshly generated", "False hits"], ["Best for", "Long, repeated prefixes", "Repeated questions"]]}, paras: ["Agents resend the same long system prompt and tool list on every step, so this is often the highest-leverage cost optimisation available."]},
 steps: ["Put stable content first: system prompt, tool definitions, reference documents.", "Put variable content last: user message, recent history.", "Enable caching (automatic for some providers, explicit cache markers for others).", "Keep the prefix byte-identical between calls (no timestamps at the top!).", "Monitor cache hit rate and cost per request."],
 uses: [
  {t: "Agent with 20 tools", rows: [["Cached prefix", "System prompt + tool schemas (8k tokens)"], ["Saving", "Every step pays a fraction for those 8k"]]},
  {t: "Chat over a long contract", rows: [["Cached prefix", "The contract text"], ["Saving", "Each question only pays full price for the question"]]},
  {t: "Support bot", rows: [["Cached prefix", "Policies and few-shot examples"]]},
  {t: "Code assistant", rows: [["Cached prefix", "Repository context files"]]}],
 helps: ["Long prompts reused across many calls", "Multi-step agents", "Long documents queried repeatedly"],
 hurts: ["Putting a timestamp or user name at the start breaks the cache", "Short prompts: little to save", "Cache lifetimes are short (minutes), so sparse traffic misses"],
 oneliner: "Prompt caching reuses the provider's processing of an identical prompt prefix, such as system instructions, tool schemas or a long document, cutting input cost and latency on repeated calls while still generating fresh answers. I structure prompts with stable content first and variable content last, keep the prefix byte-identical, and track cache hit rate.",
 hook: "The dhaba's morning gravy: make the base once, finish each plate fast."
},
{
 id: "otel-tracing", emoji: "🔭", name: "Tracing LLM calls with OpenTelemetry",
 lead: "Traditional monitoring sees an LLM as a black-box HTTP call. GenAI tracing opens the box: each request becomes a trace with spans for every LLM call, tool call and retrieval, recording model, tokens, latency and errors.",
 analogy: {emoji: "📦", title: "tracking a courier parcel", paras: [
  "\"Your parcel is delayed\" isn't helpful. A tracking page shows each hop: picked up in Delhi → sorting hub → Mumbai hub (stuck 2 days) → out for delivery.",
  "Now you know exactly where it got stuck."],
  punch: "Tracing is the parcel tracking page for every AI request."},
 why: {paras: ["When an agent answers badly or slowly, you need to see which step failed: the retrieval, the third tool call, or a retry loop. OpenTelemetry is the vendor-neutral standard, and its GenAI semantic conventions define common attribute names (model, token counts, etc.)."]},
 steps: ["Instrument your app with OpenTelemetry (auto-instrumentation for common SDKs and frameworks).", "Each user request = a trace; each LLM call, tool call or retrieval = a span.", "Record attributes: model, input/output tokens, latency, errors, prompt version.", "Export to a backend (Langfuse, Arize Phoenix, Datadog, Grafana Tempo…).", "Redact sensitive content and set retention."],
 uses: [
  {t: "Slow chatbot", rows: [["Trace shows", "Reranker span takes 2.1 s"], ["Fix", "Smaller reranker or cache"]]},
  {t: "Wrong answer", rows: [["Trace shows", "Retriever returned the 2022 policy"], ["Fix", "Version metadata filter"]]},
  {t: "Cost spike", rows: [["Trace shows", "Agent looping 14 tool calls"], ["Fix", "Step limit and better tool error"]]},
  {t: "Vendor migration", rows: [["Benefit", "Same OTel instrumentation, new backend"]]}],
 helps: ["Any multi-step LLM app or agent", "Debugging quality, latency and cost", "Multi-team or multi-vendor setups"],
 hurts: ["Logging full prompts with personal data", "Too much data, nobody looks", "Inconsistent attribute names across services"],
 oneliner: "I instrument LLM apps with OpenTelemetry using the GenAI semantic conventions, so each request is a trace with spans for model calls, tool calls and retrieval, carrying model, token, latency and error attributes. It's vendor-neutral, works with Langfuse, Phoenix or standard APM, and I redact sensitive content and set retention.",
 hook: "The courier tracking page: see exactly which hub your request got stuck in."
},
{
 id: "cost-attribution", emoji: "🧾", name: "Cost attribution",
 lead: "Tag every LLM call with at least user, feature and step, so you know exactly who and what is spending money, and can catch surprises early.",
 analogy: {emoji: "📊", title: "splitting a shared flat's electricity bill", paras: [
  "One big bill of ₹6,000 causes fights. Separate meters per room show that one flatmate's AC runs all night.",
  "Now you can discuss it, cap it, or split it fairly."],
  punch: "Cost attribution is a separate meter for every user, feature and step."},
 why: {paras: ["LLM costs grow with usage and can spike from one runaway agent or one heavy customer. Without tags, the monthly bill is a mystery."], bullets: ["Find expensive features and fix them", "Charge or limit heavy customers", "Catch bugs like loops early with per-feature alerts"]},
 steps: ["Add metadata to every LLM call: user/tenant ID, feature, workflow step, prompt version, model.", "Record input/output/cached tokens and compute cost per call.", "Aggregate dashboards: by feature, tenant, model, day.", "Set budgets and alerts (e.g. a feature's daily cost 2× normal).", "Review monthly: cheaper models, caching, prompt trimming where costs are highest."],
 uses: [
  {t: "SaaS with AI features", rows: [["Finding", "One enterprise tenant uses 40% of tokens"], ["Action", "Usage-based pricing tier"]]},
  {t: "Agent product", rows: [["Finding", "\"Research\" step is 70% of cost"], ["Action", "Smaller model for search summaries"]]},
  {t: "Internal tools", rows: [["Finding", "Test scripts calling the production model"], ["Action", "Separate keys and budgets"]]},
  {t: "Incident", rows: [["Finding", "Cost alert at 2 am: loop in a new release"], ["Action", "Rollback before the bill explodes"]]}],
 helps: ["Any LLM feature with real users", "Multi-tenant products", "Teams with budgets"],
 hurts: ["Tags missing on some code paths", "Estimating cost from averages instead of real token counts", "Dashboards with no alerts"],
 oneliner: "I attribute LLM cost by tagging every call with tenant or user, feature, workflow step, model and prompt version, computing cost from actual token usage including cached tokens, and aggregating into dashboards with budgets and anomaly alerts. That turns the bill into actionable decisions per feature and customer.",
 hook: "Separate electricity meters per room: now you know whose AC runs all night."
},
{
 id: "workflow-engine", emoji: "🧩", name: "Natural-language workflow engine with checkpoint/resume",
 lead: "Accept a plain-English automation (\"every Monday, summarise last week's tickets and email the team\"), break it into ordered steps, pick tools for each, and run it with checkpoints so a failure resumes instead of restarting.",
 analogy: {emoji: "🧑‍💼", title: "a personal assistant with a to-do list", paras: [
  "You tell your assistant one sentence. They turn it into a checklist: export tickets, group by issue, write summary, email team.",
  "If the email server is down, they don't redo the export; they retry just the email."],
  punch: "Turn one sentence into a checklist, and tick items off durably."},
 why: {paras: ["Users want to describe outcomes, not build flowcharts. But free-form execution is fragile, so you compile the request into explicit, inspectable steps and persist progress."], compare: {head: ["Design choice", "Option A", "Option B"], rows: [["Context", "Shared conversation across steps", "Isolated steps with explicit inputs/outputs"], ["Good for", "Steps that need earlier nuance", "Reliability, testing, parallelism"], ["State", "In the transcript", "A single checkpoint table"]]}},
 steps: ["Parse the request into an ordered list of steps with tools and expected outputs.", "Show the plan to the user for confirmation (optional but wise).", "Execute step by step, writing each step's status and output to a checkpoint table.", "On failure, retry that step; on restart, resume from the last completed step.", "Make side-effect steps idempotent (no double emails)."],
 uses: [
  {t: "Weekly reports", rows: [["Request", "\"Every Monday, email me last week's sales by region\""], ["Steps", "Query DB → chart → write summary → email"]]},
  {t: "Onboarding", rows: [["Request", "\"When a new hire joins, create accounts and send the welcome kit\""], ["Steps", "Create email → Slack → laptop ticket → welcome mail"]]},
  {t: "Invoice processing", rows: [["Request", "\"File invoices from my inbox into the sheet\""], ["Steps", "Fetch → classify → extract → append"]]},
  {t: "Social media", rows: [["Request", "\"Post our blog summary on LinkedIn every Friday\""], ["Steps", "Fetch post → summarise → human approve → publish"]]}],
 helps: ["Repeated business processes", "Non-technical users describing automations", "Long, multi-tool workflows"],
 hurts: ["Ambiguous requests compiled into wrong plans without confirmation", "Non-idempotent steps repeated on resume", "Plans so dynamic they can't be checkpointed"],
 oneliner: "A natural-language workflow engine compiles a plain-text automation into an explicit, ordered plan of tool-backed steps, optionally confirmed by the user, then executes it with per-step checkpoints in a single table so failures retry or resume at the failed step. Isolated steps with explicit inputs and outputs are more reliable than one shared conversation, and side effects must be idempotent.",
 hook: "The assistant who turns one sentence into a checklist and never redoes ticked items."
},
{
 id: "gotchas", emoji: "🌪️", name: "Production gotchas: retry storms and runaway loops",
 lead: "Things that look fine in a demo fail at scale: retries that multiply load during an outage, agents looping for hours, agents negotiating endlessly, and jobs all scheduled at the same minute.",
 analogy: {emoji: "🚦", title: "a traffic jam after a signal failure", paras: [
  "One signal fails. Every driver honks and tries to squeeze forward at once. The jam gets worse, not better.",
  "If drivers waited a random few seconds and a traffic cop let lanes go in turns, it would clear quickly."],
  punch: "Retry storms are everyone honking at once; backoff and jitter are the traffic cop."},
 why: {compare: {head: ["Gotcha", "Side effect", "Mitigation"], rows: [["Retry storm", "Outage gets worse as clients retry together", "Exponential backoff + jitter, retry budgets, circuit breakers"], ["Long agent loops", "Huge cost, stuck jobs", "Step, time and cost limits"], ["Agent negotiation", "Two agents never agree", "Round limits, a tie-breaker owner"], ["Scheduling stampede", "Every cron at 9:00 hits rate limits", "Spread schedules, queues"]]}},
 steps: ["For every retry: exponential backoff, random jitter, a maximum, and a global retry budget.", "For every agent: max steps, max wall time, max cost.", "For multi-agent talks: round limits and a final decision owner.", "Spread scheduled jobs and put them through a queue with rate limits.", "Alert on anomalies: tokens per request, retries per minute, job duration."],
 uses: [
  {t: "Provider outage", rows: [["Without", "10k clients retry every second → longer outage"], ["With", "Backoff + circuit breaker; quick recovery"]]},
  {t: "Coding agent", rows: [["Without", "Ran 6 hours fixing a flaky test"], ["With", "Stopped at 30 steps with a report"]]},
  {t: "Buyer and seller agents", rows: [["Without", "Endless counter-offers"], ["With", "5 rounds, then the human decides"]]},
  {t: "Monday reports", rows: [["Without", "All tenants at 9:00 → rate limits"], ["With", "Jittered between 8:00 and 10:00"]]}],
 helps: ["Thinking about it before launch, not after the first incident", "High-traffic or multi-tenant systems", "Autonomous agents"],
 hurts: ["Limits so strict they kill valid work", "Retries on non-retryable errors (bad request)", "Silent truncation without telling the user"],
 oneliner: "The classic production gotchas are retry storms, runaway agent loops, endless agent negotiation and synchronized schedules. I mitigate them with exponential backoff and jitter, retry budgets and circuit breakers, hard step, time and cost limits, round limits with a decision owner, and jittered, queued scheduling, plus alerts on the anomalies.",
 hook: "A failed signal and everyone honking: backoff and jitter are the traffic cop."
},
{
 id: "sync-async-batch", emoji: "⏱️", name: "Sync, async, batch and streaming",
 lead: "Not every LLM call needs an instant answer. Choose sync for interactive replies, streaming to show progress, async for longer jobs, and batch for large offline workloads at lower cost.",
 analogy: {emoji: "🍽️", title: "ways a restaurant serves food", paras: [
  "**Sync**: a counter where you wait for your dosa.", "**Streaming**: a thali served item by item, so you start eating immediately.", "**Async**: a token number: \"we'll call you when it's ready\".", "**Batch**: catering for a wedding tomorrow, cooked in bulk, cheaper per plate."],
  punch: "Pick the serving style that fits the customer's wait."},
 why: {compare: {head: ["Mode", "Latency", "Cost", "Use for"], rows: [["Sync", "Seconds, blocking", "Normal", "Short chat replies"], ["Streaming", "First words fast", "Normal", "Chat UIs, long answers"], ["Async (queue + callback)", "Minutes", "Normal", "Reports, agent jobs"], ["Batch API", "Hours", "Often ~50% cheaper", "Nightly classification, backfills"]]}},
 steps: ["Ask: does a human wait for this right now?", "Interactive → sync with streaming for anything longer than a sentence.", "Longer than ~30 s → async job with status updates or notifications.", "Thousands of items, not urgent → provider batch API.", "Set timeouts and user-visible progress for each mode."],
 uses: [
  {t: "Chat assistant", rows: [["Mode", "Sync + streaming"]]},
  {t: "Monthly report generator", rows: [["Mode", "Async job, email when done"]]},
  {t: "Tagging 1M product listings", rows: [["Mode", "Batch API overnight"]]},
  {t: "Voice assistant", rows: [["Mode", "Streaming both ways for low latency"]]}],
 helps: ["Matching UX to wait time", "Cutting cost for offline work", "Avoiding timeouts on long tasks"],
 hurts: ["Sync calls for long agent tasks: timeouts and frozen UIs", "Streaming output you must validate before showing (e.g. JSON)", "Batch for urgent work"],
 oneliner: "I choose the execution mode by who's waiting: sync with streaming for interactive replies, async jobs with progress for multi-minute agent work, and provider batch APIs for large non-urgent workloads at lower cost, with timeouts and user-visible status in each.",
 hook: "Dosa at the counter, thali served item by item, a token number, or wedding catering."
}
];
