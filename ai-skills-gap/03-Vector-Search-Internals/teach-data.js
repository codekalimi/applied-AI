window.TEACH = {
h1: "\"Our RAG works on 10,000 documents. Sales just signed a customer with 80 million.\" Vector search internals are how you answer without guessing.",
lead: "I'd teach vector search as <b>a ladder from a NumPy dot product to a sharded, filtered, quantised index</b>. Each rung is forced by scale, memory or a correctness bug, and each has a knob you can measure.",
memo: {h4: "The questions to memorize", html: "How many <b>vectors × dimensions</b>? (memory)<br>What <b>recall</b> at what <b>latency</b>? (index + knobs)<br>What <b>filters</b> and tenants? (correctness)", note: "Size it, tune it, filter it safely."},
meters: ["Scale handled", "Operational complexity"],
nextLabel: "Scale it up →",
chips: [["NP", "NumPy dot"], ["FLAT", "Flat index"], ["HNSW", "HNSW"], ["Q", "Quantisation"], ["FILT", "Filters"], ["HYB", "Hybrid"], ["SHARD", "Sharding"], ["MEAS", "Recall tests"]],
ladder: [
 {name: "NumPy dot product", add: ["NP"], q: 10, c: 5, complaint: "Fine for a demo of 5,000 chunks.", why: "Everything in a Python list.", fix: "Matrix of normalised vectors; argsort.", cost: "None.", measure: "Query time."},
 {name: "Flat index", add: ["FLAT"], q: 22, c: 12, complaint: "Exact and fast to ~a few hundred thousand.", why: "Linear cost per query.", fix: "FAISS flat or pgvector without index.", cost: "Low.", measure: "p95 latency vs N."},
 {name: "HNSW", add: ["HNSW"], q: 40, c: 25, complaint: "Millisecond queries on millions; RAM jumps.", why: "Graph links + full vectors in memory.", fix: "HNSW with M and efSearch tuned.", cost: "Memory, build time.", measure: "Recall@10 vs exact."},
 {name: "Quantisation", add: ["Q"], q: 55, c: 33, complaint: "Memory down 4–32×; recall dips.", why: "Compressed distances.", fix: "int8 or PQ, with re-scoring of top candidates.", cost: "Tuning, extra disk reads.", measure: "Recall after re-score; RAM."},
 {name: "Filters done right", add: ["FILT"], q: 66, c: 42, complaint: "Tenant filter returned empty results, then leaked once.", why: "Post-filtering; client-side filters.", fix: "Filtered ANN or partitions; server-enforced tenant filters.", cost: "Index design.", measure: "Results per filtered query; leak tests."},
 {name: "Hybrid search", add: ["HYB"], q: 76, c: 50, complaint: "Error codes and SKUs now found.", why: "Vectors miss exact tokens.", fix: "BM25 + vectors with RRF; reranker.", cost: "Second index.", measure: "Recall@k on exact-term queries."},
 {name: "Sharding + replicas", add: ["SHARD"], q: 87, c: 62, complaint: "80M vectors across nodes; survives a node loss.", why: "One machine's RAM.", fix: "Shard by tenant or hash; replicas; rolling rebuilds.", cost: "Cluster operations.", measure: "p95 under load; failover time."},
 {name: "Continuous recall tests", add: ["MEAS"], q: 95, c: 68, complaint: "You notice recall regressions before users do.", why: "Where you land.", fix: "Nightly recall@k vs exact sample; alerts.", cost: "A little compute.", measure: "Recall trend."}
],
principles: {h2: "Five rules for vector search", items: [
 ["Exact search is the truth", "Measure every approximate index against it."],
 ["Memory = N × d × bytes, plus the index", "Do this sum before choosing hardware or a vendor."],
 ["Every index has a recall knob", "nprobe or efSearch: tune it on your data."],
 ["Filters are correctness and security", "Server-enforced, tested, partitioned for big tenants."],
 ["Index recall ≠ RAG quality", "Embedding model and chunking usually matter more."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: 80 million chunks", h2: "Size it before picking a database",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Raw vectors</h4><p>80M × 1,024 dims × 4 bytes ≈ 328 GB at float32. Too big for one ordinary node.</p></div><div class="card"><h4>With int8</h4><p>≈ 82 GB vectors + ≈ 11 GB HNSW links (M = 16): fits a large-memory node; add a replica.</p></div><div class="card"><h4>With PQ (128 bytes each)</h4><p>≈ 10 GB in RAM; full vectors on SSD for re-scoring the top 100.</p></div><div class="card good"><h4>Decision</h4><p>Shard by tenant (largest tenants get their own shard), int8 HNSW per shard, nightly recall checks. Test cheaper Matryoshka truncation to 512 dims first.</p></div></div>`}],
chooser: {h2: "Which vector store and index?", lead: "Tick what's true.", qs: [
 ["pg", "We already run Postgres well", true], ["big", "More than ~50 million vectors", false], ["filters", "Heavy metadata or tenant filters", true], ["noops", "No team to operate another database", false], ["keyword", "Exact terms (codes, SKUs) matter a lot", false]],
 rec: a => { const c = [], w = [];
  if (a.pg && !a.big) { c.push("pgvector + HNSW"); w.push("One database, SQL joins, transactions; tune HNSW and test filters."); }
  if (a.big) { c.push("Dedicated store (Qdrant, Milvus, Weaviate)"); w.push("Sharding, quantisation and filtered ANN built in."); }
  if (a.noops) { c.push("Managed vector service"); w.push("Check cost at your scale and data residency."); }
  if (a.filters) w.push("Prefer engines with filtered ANN; partition large tenants; enforce filters server-side.");
  if (a.keyword) { c.push("Hybrid: BM25 + vectors"); w.push("RRF fusion, then a reranker on the top 50."); }
  if (!c.length) { c.push("Flat index to start"); w.push("Small data: exact search, no tuning needed."); }
  return {chips: c, why: w}; }},
calc: {h2: "Monthly RAM cost of an index", lead: "Example cloud memory price only; change it to your provider's.", fields: [
 {id: "n", label: "Vectors (millions)", min: 1, max: 500, step: 1, value: 50},
 {id: "d", label: "Dimensions", min: 256, max: 3072, step: 128, value: 1024},
 {id: "b", label: "Bytes per dimension (4, 2, 1)", min: 1, max: 4, step: 1, value: 4},
 {id: "r", label: "Replicas", min: 1, max: 3, step: 1, value: 2},
 {id: "p", label: "$ per GB of RAM per month", min: 2, max: 15, step: 0.5, value: 5}],
 compute: v => { const vec = v.n * 1e6 * v.d * v.b / 1e9, graph = v.n * 1e6 * 32 * 4 * 1.1 / 1e9, gb = (vec + graph) * 1.3 * v.r, cost = gb * v.p;
  return {rows: [["Vectors per replica", vec / (vec + graph), "", vec.toFixed(0) + " GB"], ["Graph per replica", graph / (vec + graph), "o", graph.toFixed(0) + " GB"]],
   msg: `With 30% headroom and ${v.r} replica(s): about <b>${gb.toFixed(0)} GB</b> of RAM, roughly <b>$${cost.toFixed(0)} per month</b>. Try 1 byte per dimension (int8) to see why quantisation is usually the first move.`}; }},
debug: {h2: "When vector search misbehaves", rows: [
 ["Relevant doc never retrieved", "Embedding model or chunking, not the index", "Check with exact search first; if still missing, fix embeddings or chunks"],
 ["Recall fine in tests, worse in prod", "efSearch or nprobe left at defaults on bigger data", "Re-measure recall vs exact at prod scale; tune"],
 ["Filtered queries return few or no results", "Post-filtering", "Filtered ANN, pre-filter or partitions"],
 ["Customer saw another customer's doc", "Tenant filter missing or client-side", "Server-enforced filters; partition; leak tests in CI"],
 ["Memory keeps growing after deletes", "HNSW tombstones", "Compaction or periodic rebuild"],
 ["Error codes not found", "Dense vectors blur exact tokens", "Add BM25 hybrid search"],
 ["Scores look random after model change", "Mixed embeddings from two models", "Re-embed everything; version the index"]]},
roles: [
 {own: ["Embedding choice", "Chunking + index tuning for one product", "Recall measurement"], ask: ["\"How does HNSW work?\"", "\"How do you know retrieval is good?\""], build: ["Recall vs latency curves on your RAG data"], deep: "HNSW section, efSearch widget, debug table."},
 {own: ["Vector store selection", "Multi-tenant isolation", "Cost at scale"], ask: ["\"pgvector or a vector DB?\"", "\"How do you isolate tenants?\""], build: ["A decision record comparing two stores at your scale"], deep: "Chooser, worked example, filters."},
 {own: ["Running the cluster", "Sharding, replicas, rebuilds", "RAM capacity"], ask: ["\"Size an index for 500M vectors.\""], build: ["A sharded deployment with a rebuild runbook"], deep: "Memory calculator, quantisation."}
],
beyond: {h2: "What I'd add", items: [
 ["DiskANN-style indexes", "Graph indexes designed to live mostly on SSD for billion-scale with small RAM."],
 ["GPU vector search", "GPU libraries build and query huge indexes much faster for batch jobs."],
 ["Embedding drift", "New content can shift clusters; IVF centroids may need retraining."],
 ["Late-interaction models", "ColBERT-style multi-vector retrieval: higher quality, more storage."],
 ["Freshness", "Plan how fast new documents become searchable and how updates replace old chunks."]
]},
script: {h2: "45 minutes: \"Design semantic search over 100 million support documents for 500 enterprise tenants.\"", lead: "A retrieval-heavy design round.", tl: [
 ["0–5", "Clarify", "QPS, latency target, freshness, tenant sizes, languages, permission model."],
 ["5–12", "Size", "Vectors × dims × bytes; index overhead; replicas; decide on quantisation."],
 ["12–22", "Index", "HNSW (or IVF-PQ at bigger scale), knobs, re-scoring, recall target."],
 ["22–30", "Tenancy", "Partitions for big tenants, filtered ANN for the rest, server-enforced ACLs."],
 ["30–38", "Quality", "Hybrid BM25 + vectors, reranker, recall@k on labelled queries."],
 ["38–45", "Operate", "Sharding, ingestion pipeline, re-embedding plan, recall monitoring."]],
 good: ["\"Let me size memory first.\"", "\"I'd measure recall against exact search.\"", "\"Tenant filters are enforced server-side.\"", "\"Quantise and re-score the top candidates.\"", "\"Index recall and answer quality are different metrics.\""],
 bad: ["\"Just use Pinecone\" with no sizing.", "Ignoring filters and tenants.", "No recall measurement.", "Mixing embeddings from two models.", "Assuming similarity scores are probabilities."]},
homework: {h2: "This week: open the black box", weeks: [
 ["Day 1 · Baseline", "Embed 200k chunks; exact search with NumPy or FAISS flat; time it."],
 ["Day 2 · HNSW", "Build HNSW; plot recall@10 vs latency for 5 efSearch values."],
 ["Day 3 · Compress", "int8 and PQ; recall before and after re-scoring; memory saved."],
 ["Day 4 · Filters", "Add tenant metadata; compare post-filter vs filtered search."]],
 show: ["Recall vs latency chart.", "Memory table per method.", "Filter test results."],
 why: "Few candidates can explain HNSW or size an index; a chart you made yourself settles the deep dive."},
drills: {h2: "Scenario questions", practise: ["Size it.", "Name the index and knob.", "Check filters."], items: [
 ["Memory for 20M × 768 float32 vectors?", "≈ 61 GB raw, plus about 2.8 GB of HNSW links at M = 16."],
 ["Recall is 0.82 with HNSW.", "Raise efSearch (and maybe M); measure against exact search."],
 ["Index won't fit in RAM.", "int8 or PQ with re-scoring; shard; disk-based index."],
 ["Tenant filter returns nothing.", "Post-filtering; use filtered ANN or partitions."],
 ["Queries with product codes fail.", "Hybrid search with BM25."],
 ["You switched embedding models.", "Re-embed the whole corpus; new index version; swap atomically."],
 ["When is pgvector the right answer?", "Existing Postgres, moderate scale, SQL joins and transactions needed."]]},
capstone: {h2: "Lesson 03 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Exact baseline.</li><li>HNSW recall vs latency curve.</li><li>Quantisation memory and recall table.</li><li>Filter correctness tests.</li></ol></div><div class="card good"><h4>Use it</h4><p>Add the chart to your RAG project write-up. Next: <a href="../04-LLM-Security-and-Guardrails/index.html">Lesson 04: LLM security and guardrails</a>.</p></div></div>`}
};
