window.TEACH = {
h1: "There is no best retriever, only the best retriever for a question type. The senior answer names the question types first.",
lead: "Day 2 throws six retrieval techniques at the same codebase. I'd teach it as a <b>question-type map</b>: sort real questions into conceptual, exact-identifier, structural and multi-hop, then show which technique wins each and what it costs. That map is exactly what interviewers want when they ask \"how would you improve retrieval?\"",
memo: {h4: "The questions to memorize", html: "What <b>type</b> of question is failing?<br>Which retriever is <b>built</b> for that type?<br>What does adding it <b>cost</b>?", note: "Never answer 'add hybrid search' before naming the failing question type."},
meters: ["Questions answered", "Pipeline complexity"],
nextLabel: "Add a technique →",
chips: [["SEM", "Semantic, big chunks"], ["AST", "AST chunks"], ["BM25", "BM25"], ["HYB", "Hybrid + RRF"], ["GRAPH", "GraphRAG"], ["ROUTE", "Agentic router"], ["HYDE", "HyDE (selective)"], ["EVAL", "Per-type evals"]],
ladder: [
 {name: "Semantic, big chunks", add: ["SEM"], q: 50, c: 10, complaint: "Conceptual questions work. 'Find every place BillingError is raised' fails.", why: "Embeddings blur exact identifiers.", fix: "Lesson 01 agent with chunk 1,500.", cost: "Baseline.", measure: "Precision 0.78 / recall 0.65 (course tests)."},
 {name: "AST chunks", add: ["AST"], q: 56, c: 18, complaint: "Whole classes now. Import questions score zero.", why: "Only class/function nodes are chunked.", fix: "Chunk by ClassDef/FunctionDef via ast.", cost: "Language-specific parsing.", measure: "Precision at k=1: 0.37 → 0.53."},
 {name: "BM25", add: ["BM25"], q: 62, c: 24, complaint: "Exact names found. Conceptual questions collapse.", why: "No understanding of meaning.", fix: "BM25 over an inverted index as a second retriever.", cost: "Another index.", measure: "Exact-identifier questions → 1.0; alone BM25 is the worst overall."},
 {name: "Hybrid + RRF", add: ["HYB"], q: 80, c: 32, complaint: "Best overall. Call chains and imports still miss.", why: "Neither retriever sees relationships.", fix: "EnsembleRetriever (BM25 + vectors) with RRF and tunable weights.", cost: "Two retrievals per query.", measure: "Precision 0.89 / recall 0.82 at chunk 1,500."},
 {name: "GraphRAG", add: ["GRAPH"], q: 86, c: 48, complaint: "Structure solved. But calling all three retrievers every time is slow.", why: "No routing.", fix: "LLM-extracted triples into a graph; neighbourhood retrieval.", cost: "LLM call per file to build the graph; re-extraction on changes.", measure: "Call-chain and import questions → 1.0."},
 {name: "Agentic router", add: ["ROUTE"], q: 90, c: 56, complaint: "Right retriever per question. Vague questions still retrieve poorly.", why: "Question wording doesn't resemble code.", fix: "Router agent chooses semantic / lexical / graph / several.", cost: "An extra LLM call; routing errors.", measure: "Routing accuracy on labelled questions."},
 {name: "HyDE (selective)", add: ["HYDE"], q: 92, c: 62, complaint: "Vague questions improve. Are we sure nothing regressed?", why: "No per-type measurement.", fix: "Generate a hypothetical code snippet and search with it for vague queries.", cost: "Extra call; wrong guesses can mislead.", measure: "Recall on vague questions."},
 {name: "Per-type evals", add: ["EVAL"], q: 95, c: 66, complaint: "Every technique earns its place with numbers per question type.", why: "Where you land.", fix: "Golden questions tagged by type; precision/recall/faithfulness per type and config.", cost: "Building the set.", measure: "The comparison table in lesson 03."}
],
principles: {h2: "Five rules for retrieval design", items: [
 ["Name the question type", "Conceptual, exact identifier, structural, multi-hop, behavioural: each needs different retrieval."],
 ["Chunk before you tune", "Chunk size moved metrics far more than the embedding model in the course's tests."],
 ["Exact names need exact search", "Embeddings blur near-identical identifiers; keep a lexical path."],
 ["Fuse by rank, not score", "RRF avoids comparing incompatible score scales and rewards agreement."],
 ["Structure lives in relationships", "Call chains and imports are graph questions, not similarity questions."]
]},
extra: [{id: "typemap", nav: "Question-type map", part: "The map to draw in interviews", h2: "Question type → retrieval technique → why",
 html: `<div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Question type</th><th>Technique</th><th>Why</th><th>Cost</th></tr></thead><tbody>
 <tr><td data-l="Type"><b>Conceptual</b></td><td data-l="Technique">Semantic (large chunks)</td><td data-l="Why">Wording differs from code; meaning matters</td><td data-l="Cost">Embedding index</td></tr>
 <tr><td data-l="Type"><b>Exact identifier</b></td><td data-l="Technique">BM25</td><td data-l="Why">Rare tokens score high; exact match</td><td data-l="Cost">Inverted index</td></tr>
 <tr><td data-l="Type"><b>Whole unit (class)</b></td><td data-l="Technique">AST chunks</td><td data-l="Why">Chunks align with code structure</td><td data-l="Cost">Parser per language</td></tr>
 <tr><td data-l="Type"><b>Relationships / multi-hop</b></td><td data-l="Technique">GraphRAG</td><td data-l="Why">Edges capture calls and imports</td><td data-l="Cost">LLM extraction per file</td></tr>
 <tr><td data-l="Type"><b>Mixed</b></td><td data-l="Technique">Hybrid + RRF or agentic routing</td><td data-l="Why">Combines strengths</td><td data-l="Cost">Extra retrieval or LLM call</td></tr>
 <tr><td data-l="Type"><b>Vague</b></td><td data-l="Technique">HyDE / query rewriting</td><td data-l="Why">Search text resembles documents</td><td data-l="Cost">Extra LLM call</td></tr>
 </tbody></table></div>`}],
chooser: {h2: "Which retrieval setup should this codebase assistant use?", lead: "Tick what your question log shows.", qs: [
 ["concept", "Many 'how does X work?' questions", true], ["exact", "Many questions with exact class/function names or error codes", true], ["chain", "Questions about call chains, imports or dependencies", false], ["latency", "Tight latency budget", false], ["vague", "Many vague or short questions", false]],
 rec: a => { const c = [], w = [];
  if (a.concept && a.exact) { c.push(a.latency ? "Hybrid (BM25 + vectors, RRF)" : "Agentic router over semantic + BM25"); w.push(a.latency ? "Both signals in one fused retrieval, no extra LLM call." : "Router picks per query; fewer wasted retrievals."); }
  else if (a.concept) { c.push("Semantic, large/AST chunks"); w.push("Conceptual questions need meaning."); }
  else if (a.exact) { c.push("BM25 first"); w.push("Exact identifiers dominate."); }
  if (a.chain) { c.push("GraphRAG for structural questions"); w.push("Relationships need a graph; route only those questions to it."); }
  if (a.vague) { c.push(a.latency ? "Query rewriting (cheap model)" : "HyDE"); w.push("Make the search text resemble the documents."); }
  c.push("Per-type evals"); return {chips: c, why: w}; }},
calc: {h2: "What does each extra retriever add to latency?", lead: "Illustrative timings; parallel retrieval helps.", fields: [
 {id: "vec", label: "Vector search (ms)", min: 10, max: 500, step: 10, value: 60},
 {id: "bm", label: "BM25 search (ms)", min: 5, max: 300, step: 5, value: 20},
 {id: "gr", label: "Graph lookup (ms)", min: 10, max: 500, step: 10, value: 80},
 {id: "llm", label: "Extra LLM call for routing / HyDE (ms)", min: 200, max: 3000, step: 50, value: 700}],
 checks: [{id: "par", label: "Run retrievers in parallel", checked: true}, {id: "route", label: "Use an LLM router first", checked: false}, {id: "hyde", label: "Use HyDE", checked: false}],
 compute: v => { const r = [v.vec, v.bm, v.gr]; const ret = v.par ? Math.max(...r) : r.reduce((a, b) => a + b, 0); const extra = (v.route ? v.llm : 0) + (v.hyde ? v.llm : 0); const total = ret + extra;
  return {rows: [["Retrieval", ret, "", ret + " ms"], ["Extra LLM calls", extra, "o", extra + " ms"], ["Total before answering", total, "", total + " ms"]],
   msg: `Retrieval itself is fast (${ret} ms ${v.par ? "in parallel" : "in sequence"}); <b>extra LLM calls dominate</b> (${extra} ms). A router saves work only if it often skips retrievers; HyDE helps vague questions but costs a full LLM call. Measure on your question mix.` }; }},
debug: {h2: "When code retrieval misbehaves", rows: [
 ["Exact identifier questions fail", "Semantic-only retrieval", "Add BM25 (hybrid) and raise k for cross-file lookups"],
 ["Import / module-level questions fail with AST", "Only class/function nodes chunked", "Add a module-level chunk per file (imports, constants)"],
 ["BM25 answers are hallucinated", "Vocabulary mismatch gives wrong chunks", "Use hybrid; don't use BM25 alone for conceptual questions"],
 ["Graph has duplicate nodes for the same class", "Inconsistent naming in extraction", "Prompt for consistent names; normalise names; dedupe"],
 ["Router keeps choosing semantic for exact names", "Vague tool descriptions", "Sharper descriptions and examples in the router prompt; evaluate routing"],
 ["Hybrid results dominated by one retriever", "Weights or small k in RRF", "Tune weights per query type; use k ≈ 60"],
 ["HyDE makes some answers worse", "Wrong hypothetical guess", "Use HyDE only for vague queries; compare per type"]]},
roles: [
 {own: ["Implementing AST chunking, BM25, hybrid, graph and routing", "Retriever tools and prompts", "Per-type eval runs"], ask: ["\"How would you improve RAG over a codebase?\"", "\"Explain BM25 and RRF.\"", "\"When would you use GraphRAG?\"", "\"How does agentic RAG differ from hybrid?\""], build: ["All six retrievers on one repo with a per-type results table", "A router agent with routing accuracy measured"], deep: "Ladder, type map, debug table."},
 {own: ["Choosing retrieval architecture per question mix", "Latency/cost budgets", "Index strategy (vector, inverted, graph)"], ask: ["\"Design code search for a 10M-line monorepo.\"", "\"Hybrid or agentic routing?\"", "\"How do you keep a code graph fresh?\"", "\"What would you measure?\""], build: ["A design doc with the question-type map and budgets"], deep: "Type map, chooser, calculator."},
 {own: ["Running vector, BM25 (Elasticsearch/OpenSearch) and graph stores", "Incremental re-indexing", "Parallel retrieval"], ask: ["\"How do you scale BM25 and vector search together?\"", "\"Graph DB or in-memory NetworkX?\"", "\"How do you re-index on every commit?\"", "\"Parallelise retrievers?\""], build: ["OpenSearch + vector store setup with parallel retrieval and timing"], deep: "Calculator, re-indexing (lesson 09)."}
],
beyond: {h2: "What I'd add to Day 2", items: [
 ["Module-level chunks", "Add one chunk per file for imports and constants to fix AST's blind spot."],
 ["Symbol tables", "Use a language server or ctags index for exact definitions and references, cheaper than an LLM-built graph."],
 ["Re-ranking", "A cross-encoder over the fused candidates can fix ordering further."],
 ["Metadata filters", "Filter by path, module or language before searching."],
 ["Graph maintenance", "Re-extract only changed files; version the graph with the code."],
 ["Tokenisation for code", "Split camelCase and snake_case for BM25 so 'billing error' matches BillingError."],
 ["Per-type routing evals", "Label questions by type and measure router accuracy directly."]
]},
script: {h2: "45 minutes: \"Our codebase assistant misses exact names and can't trace call chains. Fix it.\"", lead: "A retrieval-debugging interview built on Day 2.", tl: [
 ["0–5", "Clarify", "Languages, repo size, question log, latency budget, current setup and metrics."],
 ["5–12", "Classify failures", "Tag failing questions: conceptual, exact identifier, structural, multi-hop, vague."],
 ["12–20", "Chunking", "Large or AST-based chunks plus module-level chunks; measure first."],
 ["20–28", "Retrieval", "Hybrid BM25 + vectors with RRF; camelCase-aware tokenisation; tune weights."],
 ["28–35", "Structure", "GraphRAG or a symbol index for call chains and imports; route only those questions there."],
 ["35–41", "Routing + vague queries", "Agentic router or rules; HyDE/query rewriting for vague questions; measure routing accuracy."],
 ["41–45", "Wrap", "Per-type evals decide; keep only techniques that move their question type."]],
 good: ["\"First I'd tag the failing questions by type.\"", "\"Exact identifiers go to BM25; concepts to embeddings; fused with RRF.\"", "\"Call chains are a graph problem, not a similarity problem.\"", "\"AST chunks need a module-level chunk for imports.\"", "\"Each technique stays only if its question type improves.\""],
 bad: ["'Use a bigger embedding model.'", "Adding every technique without measurement.", "BM25 alone for natural-language questions.", "Ignoring re-indexing and graph freshness.", "No latency budget."]},
homework: {h2: "This week: run Day 2 on your repo", weeks: [
 ["Day 1 · AST", "Implement AST chunking plus a module-level chunk per file; compare with Day 1."],
 ["Day 2 · BM25 + hybrid", "Add BM25 and an EnsembleRetriever with RRF; try weights 0.7/0.3 and 0.3/0.7."],
 ["Day 3 · Graph", "Extract triples for 20 files; answer three call-chain questions."],
 ["Day 4 · Router", "Build the router agent; label 20 questions by type; measure routing accuracy."]],
 show: ["A per-type results table.", "Routing accuracy.", "One example each where BM25, semantic and graph win."],
 why: "Being able to say which retriever fits which question, with your own numbers, is a strong senior signal."},
drills: {h2: "Scenario questions: type, technique, cost", practise: ["Name the question type.", "Name the technique.", "Name the cost."], items: [
 ["'Which file imports both Task and Status?' fails with AST chunks.", "Import blocks aren't chunked: add module-level chunks or use the graph's IMPORTS edges."],
 ["BM25 answers conceptual questions with nonsense.", "Vocabulary mismatch: route conceptual questions to semantic or use hybrid."],
 ["Hybrid returns mostly BM25 results.", "Tune weights; check k in RRF; evaluate per type."],
 ["Leadership wants GraphRAG everywhere.", "Great for structure, weak for behaviour; route only structural questions; measure."],
 ["The router adds 700 ms per question.", "Use a smaller model or rules for routing; or hybrid without routing if latency matters more."],
 ["Short questions like 'scheduling?' retrieve junk.", "HyDE or query rewriting to make the search text resemble code."],
 ["New code isn't found.", "Incremental re-indexing for vectors, BM25 and the graph on each commit."]]},
capstone: {h2: "Lesson 02 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>AST + module-level chunking.</li><li>BM25 and hybrid with RRF.</li><li>GraphRAG for call chains.</li><li>Agentic router; HyDE for vague queries.</li></ol></div><div class="card good"><h4>Next</h4><p>Measure everything properly in <a href="../03-RAG-Types-and-Evaluation/index.html">lesson 03: RAG types and evaluation</a>.</p></div></div>`}
};
