window.CONCEPTS = [
{
 id: "similarity-metrics", emoji: "📏", name: "Similarity metrics",
 lead: "Cosine compares the angle between vectors, dot product compares angle and length, and Euclidean (L2) measures straight-line distance. On normalised vectors all three rank results the same way.",
 analogy: {emoji: "🗺️", title: "addresses on a city map", paras: [
  "Each sentence gets an address. Cosine asks 'are we facing the same direction from the city centre?'; L2 asks 'how far apart are our houses?'."],
  punch: "Same direction, or same street."},
 why: {compare: {head: ["Metric", "Ignores length?", "Typical use"], rows: [["Cosine", "Yes", "Text embeddings"], ["Dot", "No", "Normalised vectors, some models"], ["L2", "No", "Some image models"]]}},
 steps: ["Check which metric the model was trained for.", "Normalise vectors if using dot product as cosine.", "Use scores for ranking, not as probabilities.", "Tune thresholds per model on labelled data.", "Re-embed everything when the model changes."],
 uses: [{t: "RAG", rows: [["Default", "Cosine on normalised vectors"]]}],
 tools: "NumPy, FAISS, any vector store's metric setting.",
 helps: ["Correct ranking"],
 hurts: ["Treating 0.8 as '80% relevant'"],
 oneliner: "I use the metric the embedding model was trained for, normalise so dot product equals cosine, and treat scores as rankings with per-model thresholds, not probabilities.",
 hook: "Same direction, or same street."
},
{
 id: "exact-vs-ann", emoji: "🎯", name: "Exact vs approximate search",
 lead: "Exact (flat) search compares the query with every vector and is perfectly accurate; approximate nearest neighbour (ANN) indexes skip most comparisons for big speedups at slightly lower recall.",
 analogy: {emoji: "📚", title: "checking every shelf vs asking the librarian", paras: [
  "Checking every shelf always finds the book but takes all day. The librarian's guess is instant and right almost every time."],
  punch: "Every shelf, or a smart guess."},
 why: {paras: ["Exact search is the ground truth for measuring recall@k; ANN is needed when N × dimensions makes exact search too slow."]},
 steps: ["Start with exact search on small data.", "Switch to ANN when latency or cost demands it.", "Measure recall@k against exact.", "Tune knobs to your target.", "Re-measure as data grows."],
 uses: [{t: "Rule of thumb", rows: [["Up to ~few hundred thousand", "Exact is fine"], ["Millions+", "ANN"]]}],
 tools: "FAISS flat, pgvector, HNSW and IVF indexes.",
 helps: ["Speed at scale"],
 hurts: ["Unmeasured recall loss"],
 oneliner: "I start with exact search, move to ANN when scale demands it, and always measure ANN recall@k against exact results on real queries.",
 hook: "Every shelf, or a smart guess."
},
{
 id: "ivf-index", emoji: "🗂️", name: "IVF index",
 lead: "Inverted file indexing clusters vectors with k-means and, at query time, searches only the nprobe clusters whose centroids are nearest the query.",
 analogy: {emoji: "🏛️", title: "library sections", paras: [
  "Go only to the two or three sections closest to your topic. Fast, but a perfect match shelved one section over is missed unless you check more."],
  punch: "Search nearby sections only."},
 why: {paras: ["IVF has low memory overhead and pairs naturally with product quantisation (IVF-PQ) for very large, memory-tight indexes."]},
 steps: ["Train k-means with nlist centroids.", "Assign each vector to a list.", "At query time find nprobe nearest centroids.", "Search those lists.", "Tune nprobe for recall vs latency."],
 uses: [{t: "Billion scale", rows: [["Typical", "IVF-PQ on GPU or disk"]]}],
 tools: "FAISS IVF, Milvus IVF indexes.",
 helps: ["Memory-efficient large indexes"],
 hurts: ["Data drift away from trained centroids"],
 oneliner: "IVF clusters vectors with k-means and searches only the nprobe nearest clusters; it's memory-light and pairs with PQ for billion-scale, with nprobe as the recall knob.",
 hook: "Search nearby sections only."
},
{
 id: "hnsw-index", emoji: "🕸️", name: "HNSW index",
 lead: "Hierarchical Navigable Small World is a layered graph: sparse upper layers act like highways and the dense bottom layer like local streets, searched greedily with a candidate list of size efSearch.",
 analogy: {emoji: "🛣️", title: "highways then local streets", paras: [
  "To reach a house in another city you take the expressway, then a main road, then the lane. You never drive every street."],
  punch: "Highway, main road, lane."},
 why: {compare: {head: ["Knob", "Raises", "Costs"], rows: [["M", "Recall", "Memory"], ["efConstruction", "Graph quality", "Build time"], ["efSearch", "Recall", "Query latency"]]}},
 steps: ["Insert each vector, linking to M neighbours.", "Start queries at the top layer.", "Greedily move closer, then drop a layer.", "At the bottom keep efSearch candidates.", "Return the best k."],
 uses: [{t: "Default", rows: [["Used by", "Most vector databases and pgvector"]]}],
 tools: "hnswlib, FAISS HNSW, pgvector, Qdrant, Weaviate.",
 helps: ["High recall at millisecond latency"],
 hurts: ["RAM for links, deletes, huge builds"],
 oneliner: "HNSW is a layered proximity graph searched greedily from coarse to fine; M trades memory for recall and efSearch trades latency for recall, which is why it's the default index.",
 hook: "Highway, main road, lane."
},
{
 id: "product-quantization", emoji: "🗜️", name: "Vector quantisation (int8, PQ, binary)",
 lead: "Store vectors with fewer bits (int8) or as short codes of centroid IDs (product quantisation) to cut memory 4–32×, then re-score the top candidates with full vectors to recover recall.",
 analogy: {emoji: "📮", title: "PIN codes instead of full addresses", paras: [
  "Writing the PIN code for each part of an address is short and finds the neighbourhood. Then check the full address of the closest few houses."],
  punch: "Short codes first, full address last."},
 why: {compare: {head: ["Format", "Bytes (768 dims)"], rows: [["float32", "3,072"], ["int8", "768"], ["PQ (m = 96)", "96"], ["Binary", "96"]]}},
 steps: ["Pick int8 for an easy 4× saving.", "Use PQ when memory is tight.", "Search compressed vectors for top ~100.", "Re-score with full vectors.", "Measure recall before and after."],
 uses: [{t: "Big index", rows: [["RAM", "PQ codes"], ["SSD", "Full vectors for re-scoring"]]}],
 tools: "FAISS PQ, Qdrant and Milvus quantisation options.",
 helps: ["Fitting big indexes in RAM"],
 hurts: ["Recall without re-scoring"],
 oneliner: "I quantise vectors (int8 first, PQ when memory is tight), search the compressed index for top candidates and re-score them with full vectors to keep recall high.",
 hook: "Short codes first, full address last."
},
{
 id: "filtered-vector-search", emoji: "🔒", name: "Filtered vector search and tenancy",
 lead: "Combining similarity with metadata filters (tenant, date, permissions) needs pre-filtering, filtered ANN or partitions; naive post-filtering can return nothing or, worse, leak data.",
 analogy: {emoji: "💍", title: "a matrimonial site search", paras: [
  "Take the top 10 matches overall, then keep only those in Pune, vegetarian and under 30, and you may have nobody left. Filter while searching instead."],
  punch: "Filter while searching, not after."},
 why: {compare: {head: ["Strategy", "Risk"], rows: [["Post-filter", "Empty results"], ["Pre-filter", "Slow on broad filters"], ["Filtered ANN", "Strict filters break the graph"], ["Partition", "Many indexes"]]}},
 steps: ["List filters and their selectivity.", "Enforce tenant filters server-side.", "Use filtered ANN or partitions.", "Fall back to exact search for tiny filtered sets.", "Test for leaks in CI."],
 uses: [{t: "Multi-tenant RAG", rows: [["Big tenants", "Own partition"], ["Small tenants", "Shared index + filter"]]}],
 tools: "Qdrant payload filters, pgvector + SQL WHERE, namespaces.",
 helps: ["Correct, secure results"],
 hurts: ["Client-side filtering"],
 oneliner: "I treat filters as correctness and security: server-enforced tenant filters, filtered ANN or partitions instead of post-filtering, and leak tests in CI.",
 hook: "Filter while searching, not after."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "similarity-metrics": {
  alt: "Two arrows from a centre point with a small angle between them (cosine) and a dashed line between their tips (L2 distance).",
  key: [["Angle", "cosine"], ["Dashed line", "Euclidean distance"]],
  draw: I => [
   `<circle cx="150" cy="230" r="6" class="f-sky"/>`, I.arrow(150, 230, 420, 70, {accent: true}), I.arrow(150, 230, 470, 140),
   I.arrow(420, 70, 470, 140, {dash: true}), I.text(230, 180, "angle", {size: 13}), I.text(500, 100, "L2", {size: 13}),
   I.tag(300, 270, "same direction, or same street", {w: 240})
  ]},
 "exact-vs-ann": {
  alt: "Left: a person walking along every shelf; right: a librarian pointing directly to one shelf.",
  key: [["Left", "exact search: check everything"], ["Right", "ANN: jump close quickly"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => I.box(30 + i * 55, 60, 45, 150, null, {dim: true})), I.text(135, 240, "check every shelf", {size: 12}),
   ...[0, 1, 2, 3].map(i => I.box(300 + i * 55, 60, 45, 150, null, {accent: i === 2})),
   I.person(560, 150, {label: "librarian", c: "orange"}), I.arrow(535, 120, 430, 120, {accent: true})
  ]},
 "ivf-index": {
  alt: "Points grouped into four cells around centroids; a query star near two cells, which are highlighted as searched.",
  key: [["Cells", "k-means clusters"], ["Highlighted", "the nprobe cells searched"]],
  draw: I => [
   ...[[60, 40, true], [310, 40, true], [60, 160, false], [310, 160, false]].map(([x, y, a]) => I.box(x, y, 230, 110, null, {accent: a, dim: !a})),
   `<path d="M300 110 l6 14 15 2 -11 10 3 15 -13 -8 -13 8 3 -15 -11 -10 15 -2 z" class="f-orange"/>`,
   I.text(175, 95, "searched", {size: 13}), I.text(425, 95, "searched", {size: 13}), I.text(175, 215, "skipped", {size: 13}), I.text(425, 215, "skipped", {size: 13})
  ]},
 "hnsw-index": {
  alt: "Three stacked layers of dots: few dots with long links on top, more in the middle, many on the bottom; a path drops down through the layers.",
  key: [["Top layer", "highways (few nodes)"], ["Bottom layer", "every node"], ["Orange path", "greedy search"]],
  draw: I => [
   ...[[60, 3], [150, 6], [240, 11]].map(([y, n]) => [...Array(n)].map((_, i) => `<circle cx="${80 + i * (440 / (n - 1 || 1))}" cy="${y}" r="7" class="f-sky"/>`).join("")),
   `<path d="M80 60 L520 60 M80 150 L520 150 M80 240 L520 240" class="thin" fill="none"/>`,
   `<path d="M80 60 L300 60 L300 150 L432 150 L432 240 L476 240" class="thick" fill="none" style="stroke:#ff7a1a"/>`,
   I.text(560, 64, "top", {size: 12}), I.text(560, 244, "all", {size: 12})
  ]},
 "product-quantization": {
  alt: "A long bar labelled float32 vector next to a much shorter bar of small code blocks labelled PQ codes, with an arrow between.",
  key: [["Long bar", "full vector, 3,072 bytes"], ["Short blocks", "PQ codes, 96 bytes"]],
  draw: I => [
   `<rect x="40" y="70" width="520" height="34" rx="6" class="f-sky"/>`, I.text(300, 92, "float32: 3,072 bytes", {size: 13, weight: 600}),
   I.arrow(300, 110, 300, 160, {accent: true}),
   ...[...Array(8)].map((_, i) => `<rect x="${220 + i * 20}" y="170" width="16" height="34" rx="3" class="f-orange"/>`),
   I.text(300, 230, "PQ codes: 96 bytes", {size: 13, weight: 600}),
   I.tag(300, 270, "re-score the top few with full vectors", {w: 290})
  ]},
 "filtered-vector-search": {
  alt: "A funnel: many candidate dots enter; a tenant lock filter in the middle; only matching dots exit; a crossed-out path shows post-filtering leaving nothing.",
  key: [["Lock", "server-enforced tenant filter"], ["Crossed path", "post-filtering a small top-k"]],
  draw: I => [
   `<path d="M120 40 H480 L360 150 V250 H240 V150 Z" class="box"/>`,
   ...[...Array(9)].map((_, i) => `<circle cx="${160 + i * 35}" cy="70" r="7" class="${i % 3 === 0 ? "f-orange" : "f-sky"}"/>`),
   I.text(300, 135, "🔒 tenant filter", {size: 14}),
   ...[0, 1, 2].map(i => `<circle cx="${275 + i * 25}" cy="210" r="7" class="f-orange"/>`),
   I.cross(530, 150), I.text(530, 190, "filter after", {size: 12}), I.tick(70, 150), I.text(70, 190, "filter while", {size: 12})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
