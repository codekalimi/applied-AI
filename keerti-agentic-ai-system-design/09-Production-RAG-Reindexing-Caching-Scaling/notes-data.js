window.NOTES = {
brand: "Lesson 09 · Production RAG",
footer: "A visual explanation of Days 12 and 13 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recordings, the Day 13 whiteboard, and the 'Caching - Token Budgeting' and 'Week 5' code documents. Prices and thresholds are the course's examples; check current provider docs.",
hero: {
 h1: "A RAG system that works on a laptop breaks in production in four places: stale data, repeated costs, too much data or traffic, and many customers sharing one index. Day 13 covers re-indexing, caching, scaling and multi-tenancy.",
 lead: "<b>Freshness</b>: full re-index only when data is small or the schema changes; otherwise detect changed files (mtime or content hash), re-index just those, use <b>shadow collections</b> with an atomic alias swap for big rebuilds, and <b>debounce</b> file-system events. <b>Caching</b>: provider <b>prompt caching</b> for static prefixes (OpenAI implicit, Anthropic explicit), <b>retrieval caching</b>, and a <b>semantic cache</b> of answers in Redis, with care about when to write and when to invalidate. <b>Scaling</b>: <b>sharding</b> by time, region or topic, and the <b>scatter-gather</b> cost of searching many shards; <b>replicas</b> for hot shards. <b>Multi-tenancy</b>: a collection per tenant vs shared collections with metadata filters.",
 three: "Keep the index fresh incrementally: hash files, re-embed only what changed, debounce bursts, and rebuild big changes in a shadow collection before swapping. Cache at the right layer: static prompt prefixes with the provider, retrievals by query, and whole answers by semantic similarity only for read-only, stable questions, with TTLs and flushes when data changes. Scale data with shards chosen so most queries hit one shard, replicate hot shards, and isolate tenants by collection when leakage would be costly.",
 stations: [["fresh", "Freshness", "Full vs incremental", 1], ["shadow", "Shadow collections", "Atomic swap"], ["detect", "Detecting changes", "mtime, hash, debounce"], ["prompt", "Prompt caching", "Static prefix discount", 1], ["semantic", "Semantic cache", "Hit, miss, invalidate", 1], ["budget", "Token budgets", "Stop before overspend"], ["scale", "Scaling + sharding", "Scatter-gather", 1], ["tenancy", "Multi-tenancy", "Isolation vs cost"]]
},
sections: [
{id: "live", nav: "From the class", part: "From the live classes", h2: "Clarifications from the Day 12 and Day 13 sessions",
 html: `<div class="grid2">
 <div class="card"><h4>Day 12: design any agent with the same parts</h4><p>The class designed project ideas together, e.g. a finance assistant ("₹50,000, low-risk returns over five years") and an SRE/DevOps assistant, by asking: what planning is needed, which skills (portfolio analysis, dashboards), which tools and actions, what data changes (market data), plus memory, context engineering and observability.</p></div>
 <div class="card"><h4>No single re-indexing answer</h4><p>"There is no one solution for everything." Weigh full vs incremental by corpus size and change rate; use triggers for changes; and debounce (~5 s), because if changes happen every second you'd keep cancelling and restarting index jobs.</p></div>
 <div class="card"><h4>Prompt cache vs semantic cache</h4><p>With prompt caching, placement matters and any change early in the prompt causes cache misses, and the LLM still generates, so responses vary. With a semantic cache, generation doesn't happen again, so the response is identical.</p></div>
 <div class="card"><h4>Tuning the threshold</h4><p>Too low a similarity threshold returns irrelevant answers; too high and you barely get hits. And where short-term memory already handles repeated questions inside a chat, caching LLM responses across users is what pays off.</p></div>
 <div class="card"><h4>Slow shards and dedicated clusters</h4><p>Beyond better shard keys: improve or cache the slowest shard, and replicate hot shards. A dedicated vector DB or cache per tenant makes sense when you have very few, large customers.</p></div>
 <div class="card"><h4>Self-hosted tracing</h4><p>Because LangSmith sends trace data to a third party, Day 13 set up <b>Langfuse</b> locally: "very similar to how LangSmith looks, plus it is local", useful when data can't leave your environment.</p></div>
 </div>`},
{id: "fresh", nav: "Freshness", part: "Freshness and re-indexing", h2: "How quickly must changes show up, at what cost and complexity?",
 html: `<div class="two"><div>
 <p>The board lists the trade-offs: <b>how quickly</b> (time to freshness), <b>completeness</b>, <b>cost</b> and <b>complexity</b>.</p>
 <div class="grid2"><div class="card good"><h4>Full re-index is fine when</h4><ul class="clean"><li>Data is tiny (2–3 files).</li><li>Latency of updates doesn't matter.</li><li>A major change, e.g. schema or embedding model change.</li></ul></div><div class="card bad"><h4>Avoid full re-index when</h4><ul class="clean"><li>Data is large.</li><li>It changes frequently.</li></ul></div></div>
 </div><div>
 <div class="analogy"><h4>Analogy: updating a phone contacts list</h4><p>When a friend changes their number you edit one contact; you don't delete all 800 contacts and type them in again. You'd only start fresh if you switched to a completely new phone system.</p></div>
 </div></div>`},
{id: "shadow", nav: "Shadow", part: "Shadow collections", h2: "Build the new index beside the old one, then swap atomically",
 html: `<div class="two"><div>
 <ol class="steps"><li>Users query <b>index v1</b> (through an alias).</li><li>Build <b>v2</b> as a shadow copy (new chunking, new embedding model, full rebuild).</li><li>Evaluate v2 against the golden set.</li><li><b>Atomic swap</b>: point the alias to v2. Users never see a half-built index.</li><li>Keep v1 briefly for rollback, then delete.</li></ol>
 </div><div>
 <div class="analogy"><h4>Analogy: building a new flyover beside the old road</h4><p>Traffic keeps using the old road while the flyover is built. On opening day you switch the signs, and if something's wrong you switch them back.</p></div>
 </div></div>`},
{id: "detect", nav: "Detect changes", part: "Detecting what changed", h2: "Modified time is cheap, a content hash is exact, and debouncing avoids re-indexing on every keystroke",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>mtime</b> (modified time): cheap, but changes even if content didn't (touch, checkout).</li><li><b>Hash</b> of content: re-index only if the hash differs. Store hash per file with its chunk IDs.</li><li><b>Watching</b>: file-system events trigger re-indexing.</li><li><b>Debouncing</b>: wait until edits stop for a moment (e.g. 2 s) and then re-index once, instead of on every save burst.</li><li>Delete old chunks for a changed or removed file before inserting new ones.</li></ul>
 </div><div>
 <div class="term">for f in repo_files():
    h = sha256(read(f))
    if store.hash(f) == h:
        continue            <span class="d"># unchanged</span>
    vdb.delete(where={"file": f})
    vdb.add(chunk_and_embed(f))
    store.set_hash(f, h)
for f in store.files() - repo_files():
    vdb.delete(where={"file": f})   <span class="d"># removed files</span></div>
 <div class="analogy"><h4>Analogy: a lift door</h4><p>The lift waits until people stop walking in before closing, instead of closing and reopening for each person. Debouncing waits for edits to stop.</p></div>
 </div></div>`},
{id: "prompt", nav: "Prompt caching", part: "Prompt caching", h2: "Put the static part of the prompt first so the provider can reuse its work",
 html: `<div class="two"><div>
 <p>Providers cache the computed state (KV cache) of a prompt's <b>prefix</b>. If the next request starts with the same system prompt, tool definitions and knowledge, those tokens are billed cheaper and processed faster. <b>The LLM still generates</b> a fresh answer; only the input processing is reused.</p>
 <ul class="clean"><li><b>OpenAI: implicit</b>. Automatic for prompts ≥ 1024 tokens, matched by prefix; <code>prompt_cache_key</code> only nudges routing. In the course demo GPT-4o cached input is 50% off ($1.25 vs $2.50 per M).</li><li><b>Anthropic: explicit</b>. Mark cache breakpoints with <code>cache_control</code>; cache writes and reads priced separately.</li><li>Order prompts <b>static → dynamic</b>: system, tools, documents, then the user question.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a teacher's prepared intro</h4><p>A teacher gives the same 10-minute introduction to every batch. Having it ready (cached) saves preparation, but each batch's questions still get fresh answers.</p></div>
 </div></div>`},
{id: "semantic", nav: "Semantic cache", part: "Semantic caching", h2: "If a similar question was answered before, return the stored answer and skip the LLM",
 html: `<div data-w="cacheflow"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Course implementation</h4><ul class="clean"><li>Redis with RedisVL: a vector index (HNSW, cosine) of past queries with their answers.</li><li>Similarity threshold around <b>0.80–0.92</b>: below it, treat as a miss rather than return a possibly wrong answer.</li><li>Scope by <b>domain</b> tag so unrelated apps don't match each other.</li><li><b>TTL</b> (e.g. 86,400 s) so stale answers expire; any cache error falls back to the LLM.</li></ul></div>
 <div class="card bad"><h4>The board's warnings</h4><ul class="clean"><li><b>When to write?</b> If a tool call returned a wrong response and you cache it, every similar query now gets the wrong answer, fast.</li><li><b>Don't cache</b> mutations or personal, time-sensitive answers.</li><li><b>Invalidate</b> (flush) when the underlying data changes.</li><li>"How does auth work?" (cacheable) vs "explain the code of auth I just changed" (depends on memory and tools: not cacheable).</li></ul></div></div>`},
{id: "budget", nav: "Token budgets", part: "Token budgeting", h2: "Track spend per request and stop before a run exceeds its budget",
 html: `<div class="two"><div>
 <div class="term">@dataclass
class TokenBudget:
    max_usd: float
    spent_usd: float = 0.0
    def charge(self, label, usage):
        cached = usage.prompt_tokens_details.cached_tokens or 0
        cost = ((usage.prompt_tokens - cached) * IN
                + cached * CACHED_IN
                + usage.completion_tokens * OUT) / 1e6
        if self.spent_usd + cost > self.max_usd:
            raise BudgetExceeded(label)
        self.spent_usd += cost</div>
 </div><div>
 <p>OpenAI reports cached tokens as a <b>subset</b> of prompt tokens, so uncached input is derived by subtraction. A budget per user, session or plan (lesson 08's long tasks) stops runaway agents.</p>
 <div class="analogy"><h4>Analogy: a prepaid metro card</h4><p>Each trip deducts the fare; when the balance can't cover the next trip, the gate doesn't open.</p></div>
 </div></div>`},
{id: "scale", nav: "Scaling", part: "Scaling: data and queries", h2: "Billions of chunks need shards; many queries per second need replicas and profiling",
 html: `<div class="two"><div>
 <p><b>Data scale</b> (millions/billions of chunks) → <b>sharding</b> into partitions:</p>
 <ul class="clean"><li><b>By time</b>: logs in a time range → shard per period.</li><li><b>By region</b>: customers in a region → shard per geography.</li><li><b>Semantic</b>: by domain (development, SRE…).</li></ul>
 <p><b>Query scale</b> (requests per second, latency): <b>profile</b> each stage: embedding, retrieval, re-ranking, generation; fix the slowest.</p>
 <div class="card bad"><h4>The problem with sharding</h4><p>If a query must search all shards (<b>scatter-gather</b>), latency equals the <b>slowest shard</b>: shards answering in 5, 3, 4 and 8 ms means 8 ms plus merge time. Choose shard keys so most queries hit one shard; <b>replicate</b> hot shards (e.g. auth/payments get 4 replicas, others 2).</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a library with many branches</h4><p>If books are split by subject, a physics question goes to one branch. If you must ask every branch and wait for all replies, you're as slow as the slowest branch; popular branches get extra counters (replicas).</p></div>
 <div class="card"><h4>Metadata filtering</h4><p>The Week 5 "DevBot" demo: without filters, unrelated teams' docs sneak in by similarity. Equality (<code>team = sre</code>), compound (<code>$and</code>), <code>$in</code> and date-range filters narrow the search before similarity.</p></div>
 </div></div>`},
{id: "tenancy", nav: "Multi-tenancy", part: "Multi-tenancy", h2: "One collection per tenant is safest; shared collections with filters are cheapest",
 html: `<div class="grid2"><div class="card good"><h4>1 · Collection per tenant</h4><ul class="clean"><li>Best for a small number of tenants.</li><li>Zero risk of cross-tenant leakage from a missed filter.</li><li>Easy per-tenant deletion and re-indexing.</li><li>Costs more overhead with many tenants.</li></ul></div>
 <div class="card"><h4>2 · Shared collection</h4><ul class="clean"><li>tenant_id in metadata; filter every query.</li><li>Cheap and scales to many small tenants.</li><li><b>Risk</b>: a filtering bug leaks one tenant's data to another.</li><li>Enforce the filter in a data-access layer, not in each caller.</li></ul></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: separate flats vs a shared PG</h4><p>Separate flats (collections) cost more but nobody walks into your room. A shared PG (shared collection) is cheaper, but everything depends on every door being locked (filters).</p></div>`}
],
widgets: {
 cacheflow: {type: "steps", title: "Semantic cache flow", items: [
  ["1 · Query arrives", "<p>Embed the user query.</p>"],
  ["2 · Check similar", "<p>Search the cache's vector index for the nearest past query in the same domain.</p>"],
  ["3a · Hit", "<p>Similarity ≥ threshold: return the stored answer. No LLM call; milliseconds instead of seconds.</p>"],
  ["3b · Miss", "<p>Below threshold or no entry: call the LLM (with memory/thread as usual).</p>"],
  ["4 · Write", "<p>Store the query vector + answer with a TTL, only if the answer is safe to reuse (not personal, not a mutation, not a failure).</p>"],
  ["5 · Invalidate", "<p>Flush entries for a domain when its data changes.</p>"]]}
},
oneline: "Production RAG needs incremental re-indexing (hash-based change detection, debouncing, shadow collections with atomic swaps), caching at three layers (provider prompt caching for static prefixes, retrieval caching, Redis semantic answer caching with thresholds, TTLs and invalidation), token budgets, sharding with awareness of scatter-gather latency plus replicas for hot shards, and multi-tenancy by collection-per-tenant or filtered shared collections.",
qa: [
 ["When is a full re-index acceptable?", "Tiny data, slow-changing data, or a major change like a new schema or embedding model.", ""],
 ["What is a shadow collection?", "A new index built beside the live one and swapped in atomically via an alias after evaluation.", ""],
 ["mtime vs hash for change detection?", "mtime is cheap but noisy; a content hash detects real changes.", ""],
 ["What is debouncing?", "Waiting for a burst of events to stop before acting once.", ""],
 ["How does prompt caching work?", "The provider reuses computation for an identical prompt prefix; static content first; OpenAI implicit above 1024 tokens, Anthropic explicit with cache_control.", ""],
 ["Prompt cache vs semantic cache?", "Prompt caching discounts input processing but still generates; a semantic cache returns a stored answer and skips generation.", ""],
 ["What are semantic cache risks?", "Caching wrong or personal answers, stale data, false hits from a low threshold.", ""],
 ["Why does sharding hurt latency?", "Scatter-gather waits for the slowest shard plus merging; pick keys so queries hit one shard.", ""],
 ["Collection per tenant vs shared?", "Per tenant: isolation, easy deletion, more overhead. Shared: cheap, but filter bugs leak data.", ""],
 ["How do you cap LLM spend?", "A token budget that computes cost per call (including cached tokens) and stops before exceeding the limit.", ""]
],
gloss: [
 ["Re-indexing", "Updating the index when source data changes."],
 ["Shadow collection", "A new index built alongside the live one."],
 ["Atomic swap", "Switching an alias to a new index in one step."],
 ["mtime", "File modified time."],
 ["Content hash", "A fingerprint of file contents to detect changes."],
 ["Debouncing", "Acting once after a burst of events settles."],
 ["Prompt caching", "Provider reuse of a repeated prompt prefix at a discount."],
 ["KV cache", "Stored attention keys/values that make prefix reuse possible."],
 ["prompt_cache_key", "OpenAI hint that improves cache-hit routing."],
 ["Semantic cache", "Cache of answers keyed by query meaning."],
 ["TTL", "Time to live: automatic expiry."],
 ["Token budget", "A spending cap enforced per call."],
 ["Shard", "A partition of the index."],
 ["Scatter-gather", "Querying all shards and merging results."],
 ["Multi-tenancy", "Serving many customers from one system with isolation."]
]
};
