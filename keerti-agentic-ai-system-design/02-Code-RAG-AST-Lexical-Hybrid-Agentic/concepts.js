window.CONCEPTS = [
{
 id: "ast-chunking", emoji: "🌳", name: "AST chunking for code",
 lead: "Parse code into its syntax tree and make one chunk per class or function, so every retrieved piece is a complete unit of logic instead of an arbitrary slice of text.",
 analogy: {emoji: "📚", title: "splitting a book by chapters, not by page count", paras: [
  "Cutting a book every 20 pages lands you mid-chapter. Splitting by chapters gives pieces that each make sense, because you used the book's own structure."],
  punch: "Split by the book's own chapters."},
 why: {paras: ["Code has structure that text splitters ignore. AST chunks raised precision at k=1 from 0.37 to 0.53 in the course's tests, though they miss module-level code like imports."]},
 steps: ["ast.parse() the source file.", "Set parent links with iter_child_nodes().", "Walk for ClassDef / FunctionDef nodes.", "ast.get_source_segment() for each node's code.", "Store with metadata (file, class, function).", "Add a module-level chunk for imports/constants."],
 uses: [
  {t: "Codebase Q&A", rows: [["Chunk", "AuthService (whole class)"]]},
  {t: "Code review bots", rows: [["Chunk", "Changed functions only"]]}],
 tools: "Python ast, tree-sitter (many languages), language servers.",
 helps: ["Questions about whole classes/functions"],
 hurts: ["Import and module-scope questions (add module chunks)", "Very large classes (split by method)"],
 oneliner: "AST chunking parses code and chunks by classes and functions so each chunk is a complete unit; it beats text splitting per chunk but needs extra module-level chunks for imports.",
 hook: "Split by the book's chapters."
},
{
 id: "bm25-lexical", emoji: "🔤", name: "BM25 lexical retrieval",
 lead: "Keyword search built from an inverted index (word → documents) plus BM25 ranking, which rewards term frequency, rare words and short documents. Ideal for exact identifiers.",
 analogy: {emoji: "📖", title: "the index at the back of a textbook", paras: [
  "Looking for 'photosynthesis'? The index gives exact pages instantly. It won't send you to 'how plants make food' unless that word is there."],
  punch: "Exact pages for exact words."},
 why: {compare: {head: ["Factor", "Effect on score"], rows: [["Term frequency", "More mentions → higher (diminishing)"], ["Word rarity (IDF)", "Rare words weigh much more"], ["Document length", "Shorter matching chunks rank higher"]]}},
 steps: ["Tokenise chunks (split camelCase/snake_case for code).", "Build an inverted index.", "For a query, get candidate chunks containing its words.", "Score with BM25 (k1 ≈ 1.5, b ≈ 0.75).", "Return top-k."],
 uses: [
  {t: "Code", rows: [["Query", "\"Find every place BillingError is raised\" → 1.0"]]},
  {t: "Logs/support", rows: [["Query", "Error code E-4012"]]}],
 tools: "rank_bm25 (course), Elasticsearch, OpenSearch, Solr.",
 helps: ["Exact names, codes, error strings"],
 hurts: ["Conceptual questions (BM25 alone was worst overall; faithfulness 0.28)"],
 oneliner: "BM25 ranks inverted-index candidates by term frequency, word rarity and document length, excelling at exact identifiers but failing on paraphrased conceptual questions, so I pair it with embeddings.",
 hook: "Exact pages for exact words."
},
{
 id: "hybrid-rrf-k", emoji: "⚖️", name: "Hybrid retrieval and RRF's k",
 lead: "Run several retrievers and merge their ranked lists with Reciprocal Rank Fusion: score = Σ 1/(k + rank). With k ≈ 60, agreement across retrievers matters more than one retriever's top pick.",
 analogy: {emoji: "🍛", title: "two food critics' lists", paras: [
  "One critic judges taste, the other value. A dhaba appearing on both lists at #3 and #4 deserves more trust than one that's #1 on only one list."],
  punch: "Trust what both critics agree on."},
 why: {compare: {head: ["Rank", "k = 0", "k = 60"], rows: [["1", "1.000", "0.0164"], ["2", "0.500", "0.0161"], ["10", "0.100", "0.0143"]]}},
 steps: ["Run BM25 and vector search (in parallel).", "Rank each list.", "Sum 1/(k + rank) per document across lists.", "Optionally weight retrievers.", "Return the top fused results."],
 uses: [
  {t: "Code RAG", rows: [["Result", "Best overall: precision 0.89, recall 0.82 at chunk 1,500"]]},
  {t: "E-commerce", rows: [["Mix", "Product names + descriptions"]]}],
 tools: "LangChain EnsembleRetriever (course), Qdrant/Elasticsearch hybrid.",
 helps: ["Mixed question types"],
 hurts: ["Broken chunks (fusion can't fix them)", "Tight latency without parallel retrieval"],
 oneliner: "Hybrid retrieval fuses ranked lists with RRF, Σ 1/(k+rank); ranks avoid score normalisation and k ≈ 60 makes cross-retriever agreement outweigh small rank gaps.",
 hook: "Trust what both critics agree on."
},
{
 id: "graphrag-code", emoji: "🕸️", name: "GraphRAG for code",
 lead: "An LLM extracts relationships from each file as (subject, predicate, object) facts such as A CALLS B or file IMPORTS Task; they form a graph whose neighbourhoods become the context for structural questions.",
 analogy: {emoji: "🌳", title: "a family tree", paras: [
  "It tells you exactly who is whose cousin and how many generations apart, but nothing about what anyone does for a living."],
  punch: "Great at relations, blind to behaviour."},
 why: {paras: ["Call chains, imports and dependencies aren't similarity questions. Graph neighbourhoods answer them directly (1.0 on call-chain questions), but values and logic aren't stored."]},
 steps: ["Extract triples per file with structured output.", "Use consistent ALL_CAPS predicates (CALLS, IMPORTS, DEPENDS_ON…).", "Build a graph (NetworkX or a graph DB).", "Find entities in the question.", "Collect neighbourhood edges (depth 2) as context.", "Answer only from that context."],
 uses: [
  {t: "Call chain", rows: [["Q", "Trace create_task"]]},
  {t: "Imports", rows: [["Q", "Which file imports both Task and Status?"]]}],
 tools: "LLM structured outputs, NetworkX (course), Neo4j, Microsoft GraphRAG.",
 helps: ["Structural and multi-hop questions"],
 hurts: ["Behavioural/value questions", "Cost of extraction and keeping it fresh"],
 oneliner: "GraphRAG for code extracts subject-predicate-object relationships per file into a graph and retrieves entity neighbourhoods, excelling at call chains and imports but blind to behavioural detail.",
 hook: "Great at relations, blind to behaviour."
},
{
 id: "retrieval-router", emoji: "🔀", name: "Agentic RAG: a router picks the retriever",
 lead: "Instead of always calling every retriever, a router agent reads the question and calls semantic search, lexical search, both, or another source, wrapped as a single retrieval tool for the main agent.",
 analogy: {emoji: "🏛️", title: "a librarian with two catalogues", paras: [
  "For 'books about grief' she uses the subject catalogue; for an exact ISBN, the number index; for 'Tolstoy's war novels', both."],
  punch: "The right catalogue for each request."},
 why: {paras: ["Different questions need different retrievers. Routing avoids wasted retrievals and noise, at the cost of an extra LLM call and possible routing mistakes."]},
 steps: ["Define sub-tools with sharp descriptions (when to use each).", "Router agent receives the query.", "It calls one or more sub-tools.", "Returns retrieved content unsummarised.", "Outer agent answers; call limits apply.", "Evaluate routing accuracy."],
 uses: [
  {t: "Exact name", rows: [["Route", "lexical_retrieval"]]},
  {t: "Conceptual", rows: [["Route", "semantic_retrieval"]]},
  {t: "Mixed", rows: [["Route", "both"]]}],
 tools: "LangChain create_agent with sub-tools (course), LangGraph routers.",
 helps: ["Mixed question traffic"],
 hurts: ["Tight latency", "Vague tool descriptions"],
 oneliner: "Agentic RAG wraps a router agent as one retrieval tool: it picks semantic, lexical or both per query using sharp tool descriptions, trading an extra LLM call for less noise.",
 hook: "The right catalogue for each request."
},
{
 id: "hyde", emoji: "🖼️", name: "HyDE: search with a hypothetical answer",
 lead: "The LLM first writes a plausible answer (e.g. a code snippet); that text is embedded and used for search, because it resembles real documents more than the question does.",
 analogy: {emoji: "📸", title: "showing a photo instead of describing", paras: [
  "Describing 'something to hold my phone on the bike' is vague; showing a photo of a similar mount gets you the right shelf, even if the photo isn't the exact product."],
  punch: "Show a picture of roughly what you want."},
 why: {paras: ["Questions and documents are written differently. A hypothetical answer bridges the gap, improving matches for vague queries, but adds a call and can mislead if the guess is wrong."]},
 steps: ["Prompt the LLM: write a short hypothetical answer/code.", "Embed the hypothetical text.", "Search the vector store with it.", "Answer from the real retrieved chunks.", "Use selectively; measure."],
 uses: [
  {t: "Vague code questions", rows: [["Q", "\"How are jobs scheduled?\" → fake Scheduler snippet → real Scheduler found"]]},
  {t: "Research search", rows: [["Q", "Short query → fake abstract"]]}],
 tools: "Any LLM + vector store; HyDE paper (2022).",
 helps: ["Short, vague queries", "Zero-shot retrieval"],
 hurts: ["Latency-sensitive paths", "Domains where guesses are often wrong"],
 oneliner: "HyDE generates a hypothetical answer document, embeds it and retrieves with it, improving recall for vague queries at the cost of an extra LLM call and the risk of a misleading guess.",
 hook: "Show a picture of what you want."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "ast-chunking": {
  alt: "A code tree: module at top, two classes below, methods under each class; boxes around each class mark chunks.",
  key: [["Tree", "the AST"], ["Box around a class", "one chunk = one complete unit"], ["Module node", "imports live here, missed by class-only chunking"]],
  draw: I => [
   I.box(240, 20, 120, 44, null), I.text(300, 42, "tasks.py", {size: 13.5, weight: 600}),
   I.box(60, 100, 200, 160, "class TaskService", {accent: true}), I.text(160, 168, "create_task()", {size: 13}), I.text(160, 196, "complete_task()", {size: 13}), I.text(160, 224, "assign()", {size: 13}),
   I.box(340, 100, 200, 160, "class Task", {accent: true}), I.text(440, 168, "fields", {size: 13}), I.text(440, 196, "status", {size: 13}),
   I.arrow(280, 66, 180, 96), I.arrow(320, 66, 420, 96),
   I.text(470, 42, "imports: module-level", {size: 12, cls: "t soft", anchor: "start"}),
   I.tag(300, 284, "one chunk per class / function", {w: 230})
  ]},
 "bm25-lexical": {
  alt: "A textbook index listing words with page numbers; 'BillingError' points to pages in billing.py, with a note that rare words score higher.",
  key: [["Index entries", "inverted index: word → chunks"], ["Rare word", "high IDF, strong signal"], ["Common word", "low IDF, weak signal"]],
  draw: I => [
   I.box(150, 20, 300, 230, "Index"),
   ...[["BillingError", "billing.py ×2", true], ["task", "tasks.py, notify.py, auth.py", false], ["session", "auth.py", false], ["the", "everywhere", false]].map(([w, p, on], i) => [I.text(170, 74 + i * 44, w, {size: 14, anchor: "start", weight: on ? 700 : null}), I.text(430, 74 + i * 44, p, {size: 12.5, anchor: "end", cls: "t soft"})]),
   I.tag(80, 74, "rare = strong", {w: 110}), I.tag(520, 206, "common = weak", {w: 120, soft: true}),
   I.tag(300, 278, "inverted index + ranking", {w: 200})
  ]},
 "hybrid-rrf-k": {
  alt: "Two critics' lists side by side; a dhaba ranked 3rd and 4th on both lists wins over one ranked 1st on only one list.",
  key: [["Two lists", "semantic and BM25 rankings"], ["On both lists", "agreement wins under RRF"], ["k = 60", "flattens small rank gaps"]],
  draw: I => [
   I.box(20, 20, 200, 170, "Taste critic"), ...["1. Fancy Café", "2. Sharma Dhaba", "3. Ram Bhojanalay"].map((t, i) => I.text(36, 70 + i * 36, t, {size: 13.5, anchor: "start", weight: t.includes("Sharma") ? 700 : null})),
   I.box(380, 20, 200, 170, "Value critic"), ...["1. Street Stall", "2. Ram Bhojanalay", "3. Sharma Dhaba"].map((t, i) => I.text(396, 70 + i * 36, t, {size: 13.5, anchor: "start", weight: t.includes("Sharma") ? 700 : null})),
   I.box(230, 200, 140, 60, null, {accent: true}), I.text(300, 220, "RRF", {size: 14, weight: 700}), I.text(300, 242, "Σ 1/(60+rank)", {size: 12.5}),
   I.arrow(140, 214, 226, 226, {accent: true}), I.arrow(460, 214, 374, 226, {accent: true}),
   I.tag(300, 284, "agreement beats one top pick", {w: 220})
  ]},
 "graphrag-code": {
  alt: "A small graph: TaskService CALLS PermissionPolicy and AuditLogger; tasks.py IMPORTS Task and Status.",
  key: [["Nodes", "classes, functions, files"], ["Labelled edges", "CALLS, IMPORTS, DEPENDS_ON"], ["Neighbourhood", "context for structural questions"]],
  draw: I => [
   ...[["TaskService", 140, 80, true], ["PermissionPolicy", 420, 50], ["AuditLogger", 420, 130], ["tasks.py", 140, 210, true], ["Task", 420, 200], ["Status", 420, 260]].map(([t, x, y, on]) => [`<rect x="${x - 70}" y="${y - 18}" width="140" height="36" rx="18" class="${on ? "box-o" : "box"}"/>`, I.text(x, y, t, {size: 13, weight: 600})]),
   I.arrow(210, 76, 350, 54, {accent: true, label: "CALLS", lx: 280, ly: 52}), I.arrow(210, 86, 350, 126, {accent: true, label: "CALLS", lx: 280, ly: 120}),
   I.arrow(210, 208, 350, 200, {label: "IMPORTS", lx: 280, ly: 192}), I.arrow(210, 216, 350, 256, {label: "IMPORTS", lx: 280, ly: 252})
  ]},
 "retrieval-router": {
  alt: "A librarian in the middle routes three requests: an exact ISBN to the number index, 'books about grief' to the subject catalogue, a mixed request to both.",
  key: [["Librarian", "router agent"], ["Number index", "lexical (BM25)"], ["Subject catalogue", "semantic search"], ["Both", "mixed queries"]],
  draw: I => [
   I.person(300, 150, {c: "orange", label: "Router agent"}),
   I.box(20, 50, 180, 60, null), I.text(110, 72, "\"Find AuditLogger\"", {size: 12.5}), I.text(110, 94, "→ lexical", {size: 13, weight: 700}),
   I.box(20, 190, 180, 60, null), I.text(110, 212, "\"How does auth work?\"", {size: 12.5}), I.text(110, 234, "→ semantic", {size: 13, weight: 700}),
   I.box(400, 120, 180, 60, null, {accent: true}), I.text(490, 142, "\"Billing + its errors\"", {size: 12.5}), I.text(490, 164, "→ both", {size: 13, weight: 700}),
   I.arrow(266, 130, 204, 86), I.arrow(266, 168, 204, 214), I.arrow(334, 150, 396, 150)
  ]},
 "hyde": {
  alt: "A question 'how are jobs scheduled?' becomes a hypothetical code snippet, which is embedded and matches the real Scheduler class.",
  key: [["Vague question", "user query"], ["Hypothetical snippet", "LLM-generated guess"], ["Real Scheduler class", "the document retrieved with the guess"]],
  draw: I => [
   I.bubble(18, 40, 170, 60, ["\"How are jobs", "scheduled?\""], {size: 13}),
   I.arrow(192, 80, 232, 110, {accent: true}),
   I.box(236, 70, 160, 110, "Guess (LLM)", {accent: true}), I.text(316, 124, "def schedule(job,", {size: 12}), I.text(316, 144, "  every=...)", {size: 12}),
   I.arrow(400, 125, 436, 125),
   I.box(440, 70, 142, 110, "Real code"), I.text(511, 124, "class Scheduler", {size: 12.5, weight: 600}), I.tick(511, 156),
   I.tag(300, 240, "search with the guess, answer from real code", {w: 320})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
