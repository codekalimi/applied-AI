window.TEACH = {
h1: "Production RAG is mostly data engineering: keep the index fresh without rebuilding it, avoid paying twice for the same work, and split data so queries stay fast and customers stay separate.",
lead: "Day 13 packs four system design topics into one class. I'd teach them as <b>four questions an interviewer will ask after your first diagram</b>: \"what happens when data changes?\", \"how do you cut cost?\", \"what if you have a billion chunks?\", and \"what if you have 500 customers?\"",
memo: {h4: "The questions to memorize", html: "How <b>fresh</b> must it be?<br>What can be <b>reused</b> safely?<br>How does it <b>split</b>: by data, traffic, or tenant?", note: "Freshness, reuse and partitioning: the production RAG trio."},
meters: ["Scale + freshness", "Complexity"],
nextLabel: "Productionise →",
chips: [["FULL", "Full re-index"], ["HASH", "Hash-based incremental"], ["SHADOW", "Shadow + swap"], ["PCACHE", "Prompt caching"], ["SCACHE", "Semantic cache"], ["BUDGET", "Token budgets"], ["SHARD", "Shards + replicas"], ["TENANT", "Tenant isolation"]],
ladder: [
 {name: "Full re-index", add: ["FULL"], q: 20, c: 30, complaint: "Nightly rebuild takes 3 hours; yesterday's changes are missing all day.", why: "Rebuilding everything.", fix: "Delete and re-embed all data.", cost: "Hours and embedding spend.", measure: "Time to freshness."},
 {name: "Hash-based incremental", add: ["HASH"], q: 40, c: 20, complaint: "Fresh within minutes. Changing the embedding model would break search mid-rebuild.", why: "No safe big-change path.", fix: "Hash per file; re-embed changed; delete removed; debounce events.", cost: "Hash bookkeeping.", measure: "Stale-answer rate."},
 {name: "Shadow + swap", add: ["SHADOW"], q: 50, c: 24, complaint: "Safe rebuilds. Our LLM bill is still huge.", why: "No reuse.", fix: "Build v2 beside v1; evaluate; swap alias; rollback.", cost: "Double storage briefly.", measure: "Zero-downtime migrations."},
 {name: "Prompt caching", add: ["PCACHE"], q: 58, c: 18, complaint: "Input cost down. The same FAQ questions still generate answers every time.", why: "Generation not reused.", fix: "Static prefix first; prompt_cache_key; cache_control on Anthropic.", cost: "Prompt restructuring.", measure: "Cached-token share."},
 {name: "Semantic cache", add: ["SCACHE"], q: 68, c: 14, complaint: "FAQs instant. One wrong cached answer spread to hundreds of users.", why: "Unsafe writes.", fix: "Redis vector cache; threshold; TTL; domain scope; skip personal/mutations; flush on change.", cost: "Redis; false hits.", measure: "Hit rate and wrong-hit rate."},
 {name: "Token budgets", add: ["BUDGET"], q: 72, c: 14, complaint: "No more surprise bills. Search is slow at 2 billion chunks.", why: "One big index.", fix: "Per-user/session budgets computed from usage.", cost: "Some requests refused.", measure: "Budget breaches."},
 {name: "Shards + replicas", add: ["SHARD"], q: 85, c: 26, complaint: "Fast at scale. A filter bug showed tenant A's docs to tenant B.", why: "Shared index without isolation.", fix: "Shard by time/region/domain; route to one shard; replicate hot shards.", cost: "Ops complexity.", measure: "p95 latency; shards per query."},
 {name: "Tenant isolation", add: ["TENANT"], q: 94, c: 30, complaint: "Fresh, cheap, fast and isolated.", why: "Where you land.", fix: "Collection per big tenant; enforced filters in a data-access layer for small ones.", cost: "More collections.", measure: "Cross-tenant leak tests pass."}
],
principles: {h2: "Five rules for production RAG", items: [
 ["Incremental by default", "Re-embed only what changed; full rebuilds only for big changes, in a shadow."],
 ["Cache the right layer", "Prefix, retrieval or answer: each has different risks."],
 ["Never cache what can be wrong or personal", "And flush when data changes."],
 ["Shard for locality", "Most queries should touch one shard."],
 ["Isolation is a security property", "Enforce tenant boundaries centrally and test them."]
]},
extra: [{id: "layers", nav: "Cache layers", part: "Three caches, three risks", h2: "Know what each cache saves and what it can get wrong",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Prompt (provider) cache</h4><p>Saves: input cost and latency on repeated prefixes. Risk: almost none (answers still generated). Needs: static-first prompts.</p></div><div class="card"><h4>Retrieval cache</h4><p>Saves: embedding + vector search for repeated queries. Risk: stale chunks after re-index. Needs: invalidation on index change.</p></div><div class="card"><h4>Semantic answer cache</h4><p>Saves: the whole LLM call. Risk: wrong, stale or personal answers reused. Needs: threshold, TTL, scope, write rules, flush.</p></div><div class="card good"><h4>Rule of thumb</h4><p>Start with prompt caching (free win), then retrieval caching, then semantic caching only for high-volume, stable, non-personal questions.</p></div></div>`}],
chooser: {h2: "Which production features does this RAG system need now?", lead: "Tick what's true.", qs: [
 ["change", "Source data changes daily", true], ["repeat", "Many users ask the same questions", false], ["big", "Over 100M chunks or high QPS", false], ["tenants", "Serving multiple customers", false], ["prefix", "Long system prompt / shared documents in every call", true]],
 rec: a => { const c = [], w = [];
  if (a.change) { c.push("Hash-based incremental re-index + debounce"); w.push("Fresh without full rebuilds."); }
  if (a.prefix) { c.push("Prompt caching (static first)"); w.push("Free input savings."); }
  if (a.repeat) { c.push("Semantic cache with TTL and flush"); w.push("Skip generation for common stable questions."); }
  if (a.big) { c.push("Shards by locality + replicas"); w.push("Keep queries on one shard; replicate hot ones."); }
  if (a.tenants) { c.push("Tenant isolation"); w.push("Collections for large tenants; enforced filters for small."); }
  c.push("Shadow collection for model changes"); return {chips: c, why: w}; }},
calc: {h2: "What does a semantic cache save?", lead: "Illustrative numbers.", fields: [
 {id: "q", label: "Queries per day", min: 1000, max: 5000000, step: 1000, value: 200000},
 {id: "hit", label: "Cache hit rate (%)", min: 0, max: 80, value: 30},
 {id: "cost", label: "LLM cost per answer (cents)", min: 0.01, max: 5, step: 0.01, value: 0.4, fmt: v => v.toFixed(2) + "¢"},
 {id: "wrong", label: "Wrong-hit rate among hits (%)", min: 0, max: 10, step: 0.1, value: 1, fmt: v => v.toFixed(1) + "%"}],
 compute: v => { const hits = v.q * v.hit / 100, saved = hits * v.cost / 100 * 30, wrong = hits * v.wrong / 100;
  return {rows: [["Hits / day", hits, "", Math.round(hits).toLocaleString()], ["Saved / month", saved, "o", "$" + Math.round(saved).toLocaleString()], ["Wrong answers / day", wrong, "", Math.round(wrong).toLocaleString()]],
   msg: `A ${v.hit}% hit rate saves about <b>$${Math.round(saved).toLocaleString()}/month</b>, but at a ${v.wrong.toFixed(1)}% wrong-hit rate it also serves <b>${Math.round(wrong).toLocaleString()} wrong answers a day</b>. Raise the threshold, scope by domain and skip personal questions until wrong hits are near zero.` }; }},
debug: {h2: "When production RAG misbehaves", rows: [
 ["Answers miss today's changes", "Nightly full rebuild", "Incremental hash-based re-index"],
 ["Old content still returned after a file was deleted", "Removed files not deleted from index", "Delete chunks for removed files"],
 ["Index thrashing during heavy edits", "Re-index per event", "Debounce"],
 ["Search broke during an embedding-model change", "In-place rebuild", "Shadow collection + atomic swap"],
 ["No cached tokens reported", "Dynamic content before static / prefix < 1024", "Static first; check threshold"],
 ["Same wrong answer for many users", "Semantic cache wrote a bad answer", "Write rules; raise threshold; flush"],
 ["Latency jumped after sharding", "Scatter-gather to all shards", "Locality-based shard keys; routing"],
 ["Tenant saw another's data", "Missed filter", "Collection per tenant or enforced filter layer; tests"]]},
roles: [
 {own: ["Incremental indexing", "Prompt structure for caching", "Semantic cache", "Metadata filters"], ask: ["\"How do you keep the index fresh?\"", "\"How does prompt caching work?\"", "\"How would you build a semantic cache?\"", "\"How do you avoid stale cache answers?\""], build: ["Hash-based re-indexer with debounce", "Redis semantic cache with metrics"], deep: "Ladder, debug table, cache layers."},
 {own: ["Freshness SLAs", "Cache strategy", "Sharding and tenancy design"], ask: ["\"Design RAG for 1B documents.\"", "\"Design multi-tenant RAG for 500 customers.\"", "\"Where would you cache?\""], build: ["A scaling and tenancy design doc"], deep: "Chooser, principles, script."},
 {own: ["Vector DB clusters, shards, replicas", "Redis", "Index migrations"], ask: ["\"How do you shard a vector DB?\"", "\"How do you migrate to a new embedding model with no downtime?\"", "\"How do you replicate hot shards?\""], build: ["Shadow-collection migration runbook with alias swap"], deep: "Shadow, scaling sections, calculator."}
],
beyond: {h2: "What I'd add to Day 13", items: [
 ["Change data capture", "Stream DB/doc changes (CDC, webhooks) into the indexer."],
 ["Freshness metrics", "Track lag from source change to searchable."],
 ["Cache metrics", "Hit rate, wrong-hit rate (sampled review), savings."],
 ["Tiered storage", "Hot shards in memory, cold shards on disk."],
 ["Per-tenant quotas", "Budgets and rate limits per customer."],
 ["Data deletion", "Tenant offboarding and right-to-delete across index and caches."]
]},
script: {h2: "45 minutes: \"Design a RAG platform for 500 enterprise customers with daily-changing documents.\"", lead: "A production RAG interview built on Day 13.", tl: [
 ["0–5", "Clarify", "Tenants and sizes, freshness SLA, QPS, latency, compliance, budget."],
 ["5–12", "Ingestion", "Connectors/CDC, hashing, incremental re-index, debounce, deletes."],
 ["12–18", "Migrations", "Shadow collections, evaluation, alias swap, rollback."],
 ["18–26", "Caching", "Prompt cache, retrieval cache, semantic cache rules, invalidation."],
 ["26–34", "Scaling", "Shard keys, routing, replicas, profiling stages."],
 ["34–41", "Tenancy", "Collections for big tenants, filtered shared for small; enforced access layer; tests."],
 ["41–45", "Ops", "Freshness lag, hit rates, p95 latency, budgets, leak tests."]],
 good: ["\"Only changed files are re-embedded.\"", "\"Model changes go through a shadow collection.\"", "\"Static prompt content comes first for caching.\"", "\"We never cache personal or mutating answers.\"", "\"Tenant filters are enforced centrally and tested.\""],
 bad: ["Nightly full rebuilds.", "Caching every answer forever.", "Sharding randomly so every query fans out.", "Trusting every caller to add tenant filters.", "No freshness metric."]},
homework: {h2: "This week: productionise your RAG", weeks: [
 ["Day 1 · Incremental", "Hash-based re-indexing with deletes and debounce."],
 ["Day 2 · Prompt cache", "Restructure prompts static-first; log cached tokens; token budget."],
 ["Day 3 · Semantic cache", "Redis cache with threshold, TTL, scope and flush; measure hit and wrong-hit rates."],
 ["Day 4 · Tenancy", "Two tenants; collection vs filter; write leak tests."]],
 show: ["Freshness lag before/after.", "Cost saved by caches.", "Leak test results."],
 why: "These are the follow-up questions in every RAG system design interview."},
drills: {h2: "Scenario questions: freshness, reuse, split", practise: ["Name the freshness fix.", "Name the safe reuse.", "Name the split."], items: [
 ["Docs updated at 10am still show old content at 4pm.", "Incremental re-index triggered by changes."],
 ["Switching to a new embedding model.", "Shadow collection, evaluate, atomic swap."],
 ["System prompt + docs are 6,000 tokens on every call.", "Prompt caching with static prefix."],
 ["'What's our leave policy?' asked 10,000 times a day.", "Semantic cache with TTL; flush on policy change."],
 ["'What's my leave balance?'", "Personal: don't semantic-cache."],
 ["Search slows at 2B chunks.", "Shard by locality; replicas; ANN tuning."],
 ["Bank customer demands isolation.", "Dedicated collection; per-tenant keys; deletion path."]]},
capstone: {h2: "Lesson 09 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Incremental re-indexer.</li><li>Prompt cache + budget.</li><li>Semantic cache with rules.</li><li>Tenant isolation tests.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../10-Interview-Questions-and-LLMOps/index.html">Lesson 10: interview questions and LLMOps</a>.</p></div></div>`}
};
