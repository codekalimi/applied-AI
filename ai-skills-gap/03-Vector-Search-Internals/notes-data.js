window.NOTES = {
brand: "Lesson 03 · Vector search",
footer: "Lesson 3 of the AI Skills Gap course, written for this site. It opens the vector database black box that RAG courses treat as one box: similarity metrics, exact search, IVF, HNSW, quantisation, filtering, hybrid search and how to choose and measure a vector store. Numbers in the widgets are illustrative; benchmark on your own data.",
hero: {
 h1: "A vector database is not magic. It trades a little accuracy for a lot of speed using clusters, graphs and compression, and you can tune each trade.",
 lead: "RAG courses teach chunking, hybrid search and reranking. Senior interviews go one level down: <b>how does approximate nearest neighbour search actually work</b>, why is <b>HNSW</b> the default, when do <b>IVF</b> and <b>product quantisation</b> win, why do <b>metadata filters</b> break recall, how much <b>memory</b> will 50 million vectors need, and how do you <b>measure recall</b> instead of trusting defaults.",
 three: "Embeddings turn text into vectors where similar meaning means a small angle, so search is 'find the closest vectors'. Exact search compares against everything and is fine up to roughly a few hundred thousand vectors; beyond that, indexes like IVF (search only nearby clusters) and HNSW (walk a layered graph) answer in milliseconds at slightly lower recall, and quantisation shrinks memory several times over. Measure recall@k against exact search, tune the knobs (nprobe, efSearch), and plan filters and memory before you pick a database.",
 stations: [["embed", "Embeddings + metrics", "Cosine, dot, L2"], ["flat", "Exact search", "Baseline + memory", 1], ["ivf", "IVF", "Search nearby clusters"], ["hnsw", "HNSW", "A layered graph", 1], ["pq", "Quantisation", "Shrink the vectors"], ["filters", "Filters + tenants", "Where recall breaks"], ["hybrid", "Hybrid search", "BM25 + vectors + RRF"], ["choose", "Choosing a store", "And measuring it"]]
},
sections: [
{id: "embed", nav: "Embeddings", part: "Embeddings and similarity", h2: "Similar meaning → nearby vectors; the metric decides what 'nearby' means",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Metric</th><th>Measures</th><th>Use when</th></tr></thead><tbody>
 <tr><td data-l="Metric"><b>Cosine</b></td><td data-l="Measures">Angle between vectors, ignoring length</td><td data-l="Use when">Most text embeddings</td></tr>
 <tr><td data-l="Metric"><b>Dot product</b></td><td data-l="Measures">Angle and length together</td><td data-l="Use when">Vectors already normalised (then equals cosine), or the model was trained for it</td></tr>
 <tr><td data-l="Metric"><b>Euclidean (L2)</b></td><td data-l="Measures">Straight-line distance</td><td data-l="Use when">Some image models; equivalent ranking to cosine on normalised vectors</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>Practical rules</h4><ul class="clean"><li>Use the metric the embedding model was trained with; normalise vectors and dot product equals cosine.</li><li><b>Dimensions</b> (384, 768, 1024, 3072…) drive memory and speed linearly. Some models support <b>Matryoshka</b> embeddings: truncate to fewer dimensions with a small quality loss.</li><li>Pick models on your own data, using public leaderboards (MTEB) only as a shortlist. For Hindi, Tamil or Hinglish, test multilingual models explicitly.</li><li>Changing the embedding model means <b>re-embedding everything</b>; version your index.</li></ul></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a city map of meanings</h4><p>Every sentence gets a home address. "Train ticket refund" and "IRCTC cancellation money back" live on the same street; "cricket score" lives across town. Search means "who lives closest to this new address?".</p></div>
 <div class="say"><h4>Interview trap</h4><p>"Cosine similarity of 0.8 means 80% relevant." No: similarity scores aren't calibrated probabilities and their range differs by model. Use them for ranking, and tune thresholds per model on labelled data.</p></div>
 </div></div>`},
{id: "flat", nav: "Exact", part: "Exact (flat) search", h2: "Compare the query with every vector: perfect recall, cost grows with N × dimensions",
 html: `<div class="two"><div>
 <ul class="clean"><li>Exact k-nearest-neighbour search computes all N distances and keeps the top k. With SIMD on a CPU, a few hundred thousand 768-dimension vectors take milliseconds; GPUs push this much further.</li><li>It's the <b>ground truth</b> for measuring any approximate index: recall@k = share of the true top-k that the index returns.</li><li>Start here for small corpora. Many RAG systems over a few thousand documents never need an ANN index.</li></ul>
 <div class="card"><h4>Memory is the first wall</h4><p>Raw memory = N × d × bytes per number. 10M × 768 × 4 bytes (float32) ≈ <b>31 GB</b> before any index overhead. Use the calculator to see what indexes and quantisation do to that.</p></div>
 </div><div data-w="memcalc"></div></div>`},
{id: "ivf", nav: "IVF", part: "IVF: inverted file index", h2: "Cluster vectors into cells; at query time search only the few closest cells",
 html: `<div class="two"><div>
 <ol class="steps"><li><b>Train</b>: k-means splits vectors into <code>nlist</code> clusters (e.g. about √N to 4√N).</li><li><b>Index</b>: each vector is stored in the list of its nearest centroid.</li><li><b>Query</b>: find the <code>nprobe</code> closest centroids, then search only those lists exactly.</li></ol>
 <div class="card"><h4>The knob</h4><p>Higher <code>nprobe</code> → more cells searched → higher recall, slower queries. A true neighbour sitting just across a cell boundary is missed when nprobe is too small.</p></div>
 <div class="card"><h4>Strengths</h4><p>Low memory overhead, combines well with product quantisation (IVF-PQ) for billion-scale, and works well on GPUs. Weakness: needs training, and recall drops if data drifts away from the trained clusters.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: searching a library by section</h4><p>To find books like yours, go to the two or three closest sections (nprobe) instead of every shelf. Fast, but a perfect match shelved in the next section over is missed unless you check more sections.</p></div>
 </div></div>`},
{id: "hnsw", nav: "HNSW", part: "HNSW: hierarchical navigable small world", h2: "A layered graph: take highways across the city, then local streets to the exact house",
 html: `<div class="two"><div>
 <ul class="clean"><li>Each vector is a node linked to about <code>M</code> neighbours. Upper layers contain few nodes with long links (highways); the bottom layer has every node (local streets).</li><li><b>Search</b>: start at the top, greedily move to the neighbour closest to the query, drop a layer, repeat; at the bottom keep a candidate list of size <code>efSearch</code>.</li><li><b>Knobs</b>: <code>M</code> (links per node: memory and recall), <code>efConstruction</code> (build quality), <code>efSearch</code> (query-time recall vs latency).</li></ul>
 <div class="card"><h4>Why it's the default</h4><p>Excellent recall at millisecond latency, no training step, inserts are incremental. Most vector databases default to it.</p></div>
 <div class="card bad"><h4>Costs</h4><p>Graph links add memory (roughly N × 2M × 4 bytes for the bottom layer); the whole graph wants to live in RAM; deletes leave holes that need cleanup or rebuilds; builds are slow for very large N.</p></div>
 </div><div data-w="efsim"></div></div>`},
{id: "pq", nav: "Quantisation", part: "Compressing vectors", h2: "Store smaller numbers or short codes; search the compressed version, then re-score the best with full vectors",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Method</th><th>How</th><th>768-dim vector</th><th>Trade-off</th></tr></thead><tbody>
 <tr><td data-l="Method"><b>float32</b></td><td data-l="How">Full precision</td><td data-l="768-dim vector">3,072 bytes</td><td data-l="Trade-off">Baseline</td></tr>
 <tr><td data-l="Method"><b>float16 / bfloat16</b></td><td data-l="How">Half precision</td><td data-l="768-dim vector">1,536 bytes</td><td data-l="Trade-off">Almost no recall loss</td></tr>
 <tr><td data-l="Method"><b>Scalar (int8)</b></td><td data-l="How">Each number mapped to 256 levels</td><td data-l="768-dim vector">768 bytes</td><td data-l="Trade-off">Small loss; fast</td></tr>
 <tr><td data-l="Method"><b>Product quantisation (PQ)</b></td><td data-l="How">Split into m sub-vectors; each replaced by the ID of its nearest of 256 learned centroids</td><td data-l="768-dim vector">96 bytes with m = 96</td><td data-l="Trade-off">32× smaller; needs re-scoring for good recall</td></tr>
 <tr><td data-l="Method"><b>Binary</b></td><td data-l="How">Keep only the sign of each number</td><td data-l="768-dim vector">96 bytes</td><td data-l="Trade-off">Very fast Hamming distance; works with some models, re-score needed</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: PIN codes instead of full addresses</h4><p>Instead of writing a full address, you write the PIN code of each part of it (state, district, area). Much shorter, and good enough to find the neighbourhood; then you check the full addresses of the closest few.</p></div>
 <div class="card"><h4>The re-score pattern</h4><p>Search the compressed index for the top 100, fetch their full-precision vectors (from disk or RAM), recompute exact distances, return the top 10. You get most of the memory savings with most of the recall.</p></div></div>`},
{id: "filters", nav: "Filters", part: "Metadata filters and multi-tenancy", h2: "\"Similar documents, but only from this customer and this year\" is where many vector setups quietly fail",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Strategy</th><th>How</th><th>Problem</th></tr></thead><tbody>
 <tr><td data-l="Strategy"><b>Post-filter</b></td><td data-l="How">ANN top-k, then drop non-matching</td><td data-l="Problem">A strict filter can leave zero results</td></tr>
 <tr><td data-l="Strategy"><b>Pre-filter</b></td><td data-l="How">Filter first, then exact search over matches</td><td data-l="Problem">Slow if many vectors match</td></tr>
 <tr><td data-l="Strategy"><b>Filtered ANN</b></td><td data-l="How">Index skips non-matching nodes during the graph walk</td><td data-l="Problem">Very selective filters disconnect the graph; good engines switch to exact search automatically</td></tr>
 <tr><td data-l="Strategy"><b>Partition</b></td><td data-l="How">Separate index or namespace per tenant</td><td data-l="Problem">Many small indexes to manage</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card bad"><h4>Security, not just relevance</h4><p>In multi-tenant RAG, a missed tenant filter leaks one customer's documents to another. Enforce tenant and permission filters on the server side, test them, and prefer partitions for large tenants.</p></div>
 <div class="analogy"><h4>Analogy: a matrimonial site search</h4><p>"Closest matches" is easy. "Closest matches who are also in Pune, vegetarian and under 30" can leave you with nobody if you first take the top 10 overall and then filter.</p></div>
 </div></div>`},
{id: "hybrid", nav: "Hybrid", part: "Hybrid search recap", h2: "Vectors miss exact terms; keywords miss meaning. Run both and fuse the ranks",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>BM25</b> nails exact tokens: error codes, SKUs, names, "Section 80C".</li><li><b>Vectors</b> handle paraphrase: "money back" ↔ "refund".</li><li><b>Reciprocal Rank Fusion</b>: score = Σ 1 / (k + rank), with k often 60. No score calibration needed between the two systems.</li><li>Then a <b>cross-encoder reranker</b> on the top 50 for precision (covered in Course 4).</li></ul>
 </div><div>
 <div class="card"><h4>Sparse learned vectors</h4><p>Models like SPLADE produce sparse vectors that behave like smarter keyword search; some databases store sparse and dense vectors together.</p></div>
 <div class="card"><h4>Where it lives</h4><p>Elasticsearch and OpenSearch, Weaviate, Qdrant, Vespa and Postgres (pgvector + full-text search) all support some form of hybrid search. Check how fusion is done and whether you can tune it.</p></div>
 </div></div>`},
{id: "choose", nav: "Choose", part: "Choosing and measuring a vector store", h2: "Pick by scale, filters, operations and what you already run; then measure recall yourself",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Option</th><th>Good fit</th><th>Watch for</th></tr></thead><tbody>
 <tr><td data-l="Option"><b>pgvector (Postgres)</b></td><td data-l="Good fit">Up to tens of millions of vectors, you already run Postgres, need SQL joins and transactions</td><td data-l="Watch for">Tuning HNSW and filters; very large scale</td></tr>
 <tr><td data-l="Option"><b>Qdrant, Weaviate, Milvus</b></td><td data-l="Good fit">Dedicated vector workloads, filtering, quantisation, horizontal scale</td><td data-l="Watch for">Another system to operate</td></tr>
 <tr><td data-l="Option"><b>Elasticsearch / OpenSearch</b></td><td data-l="Good fit">Strong keyword search already in place; hybrid search</td><td data-l="Watch for">Memory use for vectors</td></tr>
 <tr><td data-l="Option"><b>Managed (Pinecone, cloud vector services)</b></td><td data-l="Good fit">No ops team, fast start</td><td data-l="Watch for">Cost at scale, data residency</td></tr>
 <tr><td data-l="Option"><b>FAISS (library)</b></td><td data-l="Good fit">Offline batch search, research, GPU indexes</td><td data-l="Watch for">Not a database: no persistence, filters or replication built in</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Measure it</h4><ol class="steps"><li>Take 500 real queries.</li><li>Compute exact top-10 with flat search.</li><li>Run the index; recall@10 = overlap ÷ 10.</li><li>Plot recall vs p95 latency for several efSearch or nprobe values.</li><li>Pick the cheapest point that meets your recall target (often 0.95+).</li></ol></div>
 <div class="say"><h4>Senior answer</h4><p>"Index recall and RAG answer quality are different metrics. I measure index recall against exact search, and end-to-end retrieval quality (recall@k on labelled queries) separately, because chunking and the embedding model usually matter more than the index."</p></div></div>`}
],
widgets: {
 memcalc: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>How much memory will my vectors need?</h4>
  <label class="field"><span>Vectors: <b id="vn">10</b> million</span><input type="range" id="n" min="0.1" max="1000" step="0.1" value="10"></label>
  <label class="field"><span>Dimensions: <b id="vd">768</b></span><input type="range" id="d" min="128" max="3072" step="128" value="768"></label>
  <label class="field"><span>Storage: <b id="vs">float32</b></span><input type="range" id="s" min="0" max="3" step="1" value="0"></label>
  <label class="field"><span>HNSW links per node M: <b id="vm">16</b></span><input type="range" id="m" min="8" max="64" step="4" value="16"></label>
  <div class="ctx" id="mout"></div>`;
  const ST = [["float32", 4], ["float16", 2], ["int8", 1], ["PQ (d/8 bytes)", null]];
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const n = g("n") * 1e6, d = g("d"), [sl, b] = ST[g("s")], M = g("m");
   el.querySelector("#vn").textContent = g("n"); el.querySelector("#vd").textContent = d; el.querySelector("#vs").textContent = sl; el.querySelector("#vm").textContent = M;
   const vec = n * (b ? d * b : d / 8), graph = n * 2 * M * 4 * 1.1, tot = vec + graph, gb = x => x / 1e9;
   const f = x => gb(x) >= 1 ? gb(x).toFixed(1) + " GB" : (x / 1e6).toFixed(0) + " MB";
   el.querySelector("#mout").innerHTML = [["Vectors", vec], ["HNSW graph links", graph], ["Total in RAM", tot]].map(([t, v], i) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${i === 2 ? "o" : ""}" style="width:${v / tot * 100}%"></i></div><span class="v">${f(v)}</span></div>`).join("") + `<p style="margin:8px 0 0">${gb(tot) > 256 ? "Too big for one machine: shard across nodes, use IVF-PQ or disk-based indexes." : gb(tot) > 64 ? "Needs a large-memory node or sharding; quantisation helps a lot here." : "Fits on one reasonable machine."} Add replicas for availability and roughly 30% headroom. With PQ, keep full vectors on disk for re-scoring.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 efsim: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>efSearch: recall vs latency (illustrative curve)</h4>
  <label class="field"><span>efSearch: <b id="ve">64</b></span><input type="range" id="e" min="10" max="512" step="2" value="64"></label>
  <div class="ctx" id="eout"></div>`;
  const draw = () => { const e = +el.querySelector("#e").value; el.querySelector("#ve").textContent = e;
   const rec = 1 - 0.35 * Math.exp(-e / 40), lat = 0.4 + e * 0.012;
   el.querySelector("#eout").innerHTML = `<div class="ctxrow"><span>Recall@10</span><div class="t"><i style="width:${rec * 100}%"></i></div><span class="v">${rec.toFixed(3)}</span></div><div class="ctxrow"><span>Query latency</span><div class="t"><i class="o" style="width:${lat / 6.6 * 100}%"></i></div><span class="v">${lat.toFixed(1)} ms</span></div><p style="margin:8px 0 0">${rec < 0.95 ? "Below a typical 0.95 target: raise efSearch." : e > 200 ? "Diminishing returns: latency keeps rising while recall barely moves." : "A sensible operating point."} Real curves depend on your data and M; measure them.</p>`; };
  el.querySelector("input").addEventListener("input", draw); draw(); }}
},
oneline: "Vector search finds the nearest embeddings by cosine, dot or L2; exact search is the recall baseline, IVF searches only the nprobe nearest clusters, HNSW walks a layered graph tuned by M and efSearch, quantisation (int8, PQ, binary) shrinks memory with re-scoring to recover recall, filters need pre-filtering or filtered ANN (and tenant isolation), hybrid search fuses BM25 and vectors with RRF, and you choose a store by scale, filters and operations, then measure recall@k against exact search.",
qa: [
 ["Cosine vs dot product vs L2?", "Cosine ignores length; dot product includes it (equals cosine on normalised vectors); L2 is straight-line distance. Use what the model was trained with.", ""],
 ["When is exact search enough?", "Small corpora (up to roughly a few hundred thousand vectors) or when perfect recall matters; it's also the baseline for measuring ANN recall.", ""],
 ["How does IVF work?", "k-means clusters; each vector stored in its nearest cluster; queries search only the nprobe nearest clusters.", ""],
 ["How does HNSW work?", "A layered proximity graph: greedy search from sparse top layers down to the full bottom layer with a candidate list of size efSearch.", ""],
 ["What do M and efSearch control?", "M: links per node (memory, recall). efSearch: query-time candidate list size (recall vs latency).", ""],
 ["Downsides of HNSW?", "Memory for graph links, wants RAM, deletes are awkward, slow builds at very large scale.", ""],
 ["What is product quantisation?", "Split vectors into sub-vectors and store each as the ID of its nearest learned centroid: e.g. 3,072 bytes → 96 bytes.", ""],
 ["Why re-score after quantised search?", "Compressed distances are approximate; re-computing exact distances for the top candidates recovers recall.", ""],
 ["Why can metadata filters hurt recall?", "Post-filtering a top-k can leave few or no results; filtered graph walks can disconnect with strict filters.", ""],
 ["How do you isolate tenants in a vector store?", "Server-enforced filters at minimum; separate namespaces or indexes for large tenants; test for leaks.", ""],
 ["How do you measure an ANN index?", "Recall@k against exact search on real queries, plotted against p95 latency for different knob settings.", ""],
 ["pgvector or a dedicated vector DB?", "pgvector if you already run Postgres and are under tens of millions of vectors with SQL needs; dedicated stores for larger scale, heavy filtering and quantisation features.", ""]
],
gloss: [
 ["Embedding", "A list of numbers representing meaning; similar meanings are close."],
 ["Cosine similarity", "Similarity based on the angle between vectors."],
 ["ANN", "Approximate nearest neighbour search: fast, slightly imperfect."],
 ["Recall@k", "Share of the true top-k results that the search returns."],
 ["IVF", "Inverted file index: vectors grouped by cluster; search the closest clusters."],
 ["nprobe", "How many IVF clusters to search per query."],
 ["HNSW", "Hierarchical Navigable Small World: a layered graph index."],
 ["efSearch", "HNSW candidate list size at query time."],
 ["Product quantisation", "Compressing vectors into short codes of centroid IDs."],
 ["Scalar quantisation", "Storing each number with fewer bits, e.g. int8."],
 ["Re-scoring", "Recomputing exact distances for top candidates after approximate search."],
 ["Matryoshka embeddings", "Embeddings that can be truncated to fewer dimensions."],
 ["RRF", "Reciprocal Rank Fusion: combining rankings by 1/(k + rank)."],
 ["pgvector", "Postgres extension for storing and searching vectors."],
 ["FAISS", "A library for fast vector search, not a database."]
]
};
