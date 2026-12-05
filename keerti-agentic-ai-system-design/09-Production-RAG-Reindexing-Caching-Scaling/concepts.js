window.CONCEPTS = [
{
 id: "incremental-reindex", emoji: "🔄", name: "Incremental re-indexing",
 lead: "Detect which files changed (content hash, mtime, file events), delete their old chunks, re-embed only them, and remove chunks of deleted files, debouncing bursts of changes.",
 analogy: {emoji: "📇", title: "editing one phone contact", paras: [
  "When a friend changes their number you edit one contact, not delete and retype all 800."],
  punch: "Edit the contact, don't rebuild the phonebook."},
 why: {paras: ["Full rebuilds are slow and expensive for large, frequently changing data, and leave the index stale between runs."]},
 steps: ["Store a hash per file with its chunk IDs.", "On change, compare hashes.", "Delete old chunks; add new ones.", "Delete chunks for removed files.", "Debounce file events."],
 uses: [{t: "Coding agent", rows: [["Trigger", "file save / git commit"]]}, {t: "Docs bot", rows: [["Trigger", "CMS webhook"]]}],
 tools: "watchdog, CDC, vector DB delete-by-filter.",
 helps: ["Freshness", "Cost"],
 hurts: ["Forgetting deletes"],
 oneliner: "I re-index incrementally: hash files, re-embed only changed ones, delete removed ones, and debounce bursts.",
 hook: "Edit the contact."
},
{
 id: "shadow-collection", emoji: "🌉", name: "Shadow collection and atomic swap",
 lead: "Build a new index beside the live one, evaluate it, then switch an alias to it in one step, keeping the old one for rollback.",
 analogy: {emoji: "🛣️", title: "a new flyover beside the old road", paras: [
  "Traffic uses the old road during construction; on opening day the signs switch, and can switch back if needed."],
  punch: "Build beside, switch the signs."},
 why: {paras: ["Embedding model or chunking changes need a full rebuild; doing it in place breaks search while it runs."]},
 steps: ["Create v2.", "Index everything into v2.", "Evaluate vs golden set.", "Swap the alias.", "Keep v1 for rollback, then drop."],
 uses: [{t: "Model upgrade", rows: [["From", "old embedder"], ["To", "new embedder"]]}],
 tools: "Collection aliases (Qdrant, Elasticsearch, Pinecone namespaces).",
 helps: ["Zero-downtime migrations"],
 hurts: ["Temporary double storage"],
 oneliner: "For big index changes I build a shadow collection, evaluate it, and atomically swap an alias, keeping rollback.",
 hook: "Build beside, switch the signs."
},
{
 id: "prompt-caching", emoji: "⚡", name: "Prompt caching",
 lead: "Providers reuse the computation for an identical prompt prefix, billing those tokens cheaper and answering faster; generation still happens fresh.",
 analogy: {emoji: "👩‍🏫", title: "a teacher's prepared intro", paras: [
  "The same 10-minute intro for every batch is ready to go; each batch's questions still get fresh answers."],
  punch: "Reuse the intro, answer fresh."},
 why: {compare: {head: ["", "OpenAI", "Anthropic"], rows: [["Mode", "Implicit, ≥1024 tokens", "Explicit cache_control"], ["Control", "prompt_cache_key hint", "Breakpoints"], ["Pricing", "Cached input discount", "Write and read prices"]]}},
 steps: ["Order prompt static → dynamic.", "Keep the prefix byte-identical.", "Use cache keys/breakpoints.", "Log cached tokens.", "Compute savings."],
 uses: [{t: "Agent with long tools list", rows: [["Cached", "system + tool definitions"]]}],
 tools: "OpenAI, Anthropic, LangChain caching middleware.",
 helps: ["Cost", "Latency"],
 hurts: ["Dynamic content early in the prompt"],
 oneliner: "I put static content first so provider prompt caching discounts the repeated prefix, and track cached tokens.",
 hook: "Reuse the intro, answer fresh."
},
{
 id: "semantic-cache", emoji: "🧠", name: "Semantic answer cache",
 lead: "Store past queries as vectors with their answers; when a new query is similar enough, return the stored answer and skip the LLM.",
 analogy: {emoji: "🏪", title: "a shopkeeper who's heard it before", paras: [
  "'Do you have Maggi?' and 'Is Maggi available?' get the same instant answer, but he checks the shelf again when stock changes."],
  punch: "Same question, same answer, until stock changes."},
 why: {paras: ["Common questions repeat; skipping generation saves seconds and money. But a wrong or stale cached answer spreads to everyone."]},
 steps: ["Embed query; search cache in its domain.", "Hit if similarity ≥ threshold (≈0.80–0.92).", "Miss → LLM → write with TTL.", "Skip personal, mutating, failed answers.", "Flush on data change."],
 uses: [{t: "HR FAQ", rows: [["Cacheable", "leave policy"], ["Not cacheable", "my leave balance"]]}],
 tools: "Redis + RedisVL, GPTCache.",
 helps: ["High-volume FAQs"],
 hurts: ["Wrong hits", "Stale answers"],
 oneliner: "A semantic cache returns stored answers for similar queries above a threshold, with domain scoping, TTLs, write rules and invalidation.",
 hook: "Same question, same answer, until stock changes."
},
{
 id: "sharding-scatter-gather", emoji: "🧱", name: "Sharding and scatter-gather",
 lead: "Split a huge index into shards (by time, region, domain); queries routed to one shard are fast, but queries that fan out to all shards wait for the slowest.",
 analogy: {emoji: "🏛️", title: "a library with many branches", paras: [
  "A physics question goes to the science branch. If you must ask every branch and wait for all replies, you're as slow as the slowest branch."],
  punch: "Ask one branch, not all."},
 why: {paras: ["One index can't hold billions of chunks fast. Shards scale, but fan-out adds tail latency, so the shard key matters."]},
 steps: ["Choose a key matching query patterns.", "Route queries to the right shard.", "Fan out only when needed; merge.", "Replicate hot shards.", "Profile embedding, retrieval, re-ranking, generation."],
 uses: [{t: "Logs", rows: [["Key", "time range"]]}, {t: "Global SaaS", rows: [["Key", "region"]]}],
 tools: "Vector DB sharding, Elasticsearch, Milvus.",
 helps: ["Data scale"],
 hurts: ["Random keys forcing fan-out"],
 oneliner: "I shard by a key that matches query locality so most queries hit one shard, replicate hot shards, and avoid scatter-gather tail latency.",
 hook: "Ask one branch, not all."
},
{
 id: "multi-tenancy", emoji: "🏢", name: "Multi-tenant RAG",
 lead: "Serving many customers from one system: give each tenant its own collection (isolation) or share collections with tenant_id filters (cost), enforcing boundaries centrally.",
 analogy: {emoji: "🏠", title: "separate flats vs a shared PG", paras: [
  "Separate flats cost more but nobody walks into your room. A PG is cheaper, but safety depends on every door being locked."],
  punch: "Own flat or locked doors."},
 why: {compare: {head: ["", "Collection per tenant", "Shared + filter"], rows: [["Leak risk", "Very low", "Filter bugs leak"], ["Cost", "Higher", "Lower"], ["Best for", "Few, large tenants", "Many small tenants"]]}},
 steps: ["Classify tenants by size/sensitivity.", "Collections for large/sensitive.", "Shared with enforced filters for small.", "Leak tests in CI.", "Per-tenant deletion and quotas."],
 uses: [{t: "Enterprise SaaS", rows: [["Bank", "own collection"], ["Startups", "shared"]]}],
 tools: "Vector DB namespaces/collections, row-level security.",
 helps: ["Safe SaaS RAG"],
 hurts: ["Callers adding filters themselves"],
 oneliner: "I isolate large or sensitive tenants in their own collections and enforce tenant filters centrally for shared ones, with leak tests.",
 hook: "Own flat or locked doors."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "incremental-reindex": {
  alt: "A phonebook of many contacts where only one highlighted contact is edited.",
  key: [["All contacts", "indexed files"], ["One edited contact", "changed file re-embedded"], ["Hash tag", "change detection"]],
  draw: I => [
   I.box(150, 20, 300, 240, "Index"),
   ...Array.from({length: 15}, (_, k) => `<rect x="${172 + (k % 5) * 54}" y="${60 + Math.floor(k / 5) * 60}" width="44" height="44" rx="5" class="${k === 7 ? "box-o" : "box-d"}"/>`),
   I.tag(70, 140, "hash changed", {w: 110}), I.arrow(126, 140, 270, 140, {accent: true}),
   I.tag(300, 282, "re-embed only what changed", {w: 220})
  ]},
 "shadow-collection": {
  alt: "Old road labelled v1 with traffic; a new flyover v2 being built beside it; a signpost switches from v1 to v2.",
  key: [["Old road", "live index v1"], ["Flyover", "shadow index v2"], ["Signpost", "alias swap"]],
  draw: I => [
   I.box(40, 170, 520, 50, null), I.text(300, 195, "v1 (live)", {size: 14, weight: 600}),
   I.box(40, 70, 520, 50, null, {accent: true}), I.text(300, 95, "v2 (shadow, building)", {size: 14, weight: 600}),
   I.box(20, 120, 90, 40, "alias"), I.arrow(110, 140, 160, 100, {accent: true}),
   I.tag(420, 270, "build beside, switch the signs", {w: 230})
  ]},
 "prompt-caching": {
  alt: "A prompt bar split into a long static prefix (cached, orange) and a short dynamic question at the end.",
  key: [["Long orange part", "static prefix (cached)"], ["Short end part", "user question (fresh)"], ["LLM", "still generates the answer"]],
  draw: I => [
   `<rect x="30" y="100" width="380" height="60" rx="8" class="box-o"/>`, I.text(220, 130, "system + tools + docs (cached)", {size: 13.5, weight: 600}),
   `<rect x="414" y="100" width="90" height="60" rx="8" class="box"/>`, I.text(459, 130, "question", {size: 13}),
   I.arrow(508, 130, 550, 130), I.box(552, 100, 40, 60, null), I.text(572, 130, "LLM", {size: 11}),
   I.tag(220, 210, "static first", {w: 110}), I.tag(459, 210, "dynamic last", {w: 110})
  ]},
 "semantic-cache": {
  alt: "Two differently worded questions about Maggi land on the same cached answer; a 'stock changed' arrow flushes it.",
  key: [["Similar questions", "nearby query vectors"], ["Cached answer", "stored response"], ["Stock changed", "invalidation"]],
  draw: I => [
   I.bubble(20, 30, 200, 50, "Do you have Maggi?", {size: 12.5}), I.bubble(20, 150, 200, 50, "Is Maggi available?", {size: 12.5}),
   I.arrow(224, 60, 300, 120, {accent: true}), I.arrow(224, 170, 300, 140, {accent: true}),
   I.box(304, 90, 150, 80, "Cache", {accent: true}), I.text(379, 140, "\"Yes, aisle 3\"", {size: 12.5}),
   I.arrow(458, 130, 520, 130), I.text(550, 120, "instant", {size: 12.5, weight: 600}),
   I.tag(380, 240, "flush when stock changes", {w: 200})
  ]},
 "sharding-scatter-gather": {
  alt: "A query fans out to four shards with latencies 5, 3, 4 and 8 ms; the merge waits for the 8 ms one.",
  key: [["Shards", "index partitions"], ["8 ms shard", "the slowest decides latency"], ["Merge", "gather step"]],
  draw: I => [
   I.box(240, 20, 120, 44, "query"),
   ...[["S1", "5ms"], ["S2", "3ms"], ["S3", "4ms"], ["S4", "8ms"]].map(([s, t], i) => [I.arrow(300, 68, 75 + i * 150, 110), I.box(30 + i * 150, 114, 90, 54, null, {accent: i === 3}), I.text(75 + i * 150, 134, s, {size: 13, weight: 700}), I.text(75 + i * 150, 154, t, {size: 12})]),
   ...[0, 1, 2, 3].map(i => I.arrow(75 + i * 150, 172, 300, 214)), I.box(250, 216, 100, 40, "merge"),
   I.tag(500, 270, "wait for slowest", {w: 150})
  ]},
 "multi-tenancy": {
  alt: "Left: separate flats, each with one tenant. Right: a shared PG with tenant tags and locks on doors.",
  key: [["Separate flats", "collection per tenant"], ["Shared PG", "shared collection + filters"], ["Locks", "enforced tenant filter"]],
  draw: I => [
   I.text(150, 30, "own collections", {size: 14, weight: 700}), I.text(450, 30, "shared + filter", {size: 14, weight: 700}),
   ...["A", "B", "C"].map((t, i) => [I.box(40 + i * 75, 60, 65, 170, null), I.text(72 + i * 75, 145, t, {size: 16, weight: 700})]),
   I.box(340, 60, 220, 170, null, {accent: true}), ...["A", "B", "C", "A", "C", "B"].map((t, i) => I.tag(390 + (i % 2) * 110, 100 + Math.floor(i / 2) * 50, "tenant " + t, {w: 80})),
   I.tag(300, 270, "own flat or locked doors", {w: 200})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
