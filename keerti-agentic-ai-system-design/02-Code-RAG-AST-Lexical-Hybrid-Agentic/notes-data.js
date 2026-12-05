window.NOTES = {
brand: "Lesson 02 · Code RAG",
footer: "A visual explanation of Day 2 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recording, the whiteboard notes and the course's RAG code document. Results quoted are from the course's own evaluation document.",
hero: {
 h1: "Code is not prose. Day 2 retrieves it five ways (AST chunks, BM25 keywords, hybrid fusion, a knowledge graph and an agent that picks the retriever) and learns where each one breaks.",
 lead: "Day 1's semantic RAG failed on questions like \"Find every place <code>BillingError</code> is raised\" and split classes in half. Day 2 fixes that with <b>AST-based chunking</b> (chunk by class and function), <b>lexical RAG</b> with <b>BM25</b> (exact identifiers), <b>hybrid RAG</b> that fuses both with <b>Reciprocal Rank Fusion</b>, <b>GraphRAG</b> (an LLM extracts <i>subject–predicate–object</i> relationships into a graph), <b>agentic RAG</b> (a router agent decides which retriever to call) and <b>HyDE</b> (search with a hypothetical answer).",
 three: "Every RAG design has four levers: how data is stored (chunking, index), how it's retrieved (semantic, lexical, graph), the model, and the settings (chunk size, k, weights). Semantic search understands meaning but blurs exact names; BM25 matches exact names but not meaning; graphs capture structure but not behaviour. Combine them (hybrid) or let an agent choose (agentic), and measure which wins for each question type.",
 stations: [["levers", "Four design levers", "Store, retrieve, model, settings"], ["ast", "AST chunking", "Chunk by class and function", 1], ["bm25", "Lexical RAG (BM25)", "Inverted index + ranking", 1], ["hybrid", "Hybrid RAG + RRF", "Fuse rankings", 1], ["graph", "GraphRAG", "Code as relationships", 1], ["agentic", "Agentic RAG", "A router picks the retriever", 1], ["hyde", "HyDE", "Search with a guessed answer"], ["results", "What won", "By question type"]]
},
sections: [
{id: "levers", nav: "Design levers", part: "How to think about any RAG system", h2: "Four levers: how data is stored, how it's retrieved, the model, and the settings",
 html: `<div class="two"><div>
 <p>RAG has two halves: <b>data ingestion</b> (chunk → embed → store) and <b>data retrieval</b> (query → find → rank → give to the LLM). Every improvement in this lesson pulls one of four levers:</p>
 <ul class="clean"><li><b>How it's stored</b>: chunking strategy, chunk size and overlap, which index (vector, inverted, graph).</li><li><b>How it's retrieved</b>: semantic, lexical, graph, a mix, or an agent's choice.</li><li><b>The model</b>: embedding model and LLM.</li><li><b>Settings</b>: k, weights, thresholds.</li></ul>
 <div class="card"><h4>Embedding size is a trade-off</h4><p>Large embedding models give better semantic understanding but cost more <b>space, compute, latency and money</b>. Small ones are cheaper with less understanding. The course found chunking mattered far more than the embedding model (lesson 03).</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: organising a godown</h4><p>How you stack goods (by product, by date, by shop), how you find them (by label, by description, by a map of what's next to what), who searches (a new helper or an expert), and how many items you bring out at once. Change any one and finding things gets easier or harder.</p></div>
 <div class="card"><h4>Day 2's plan from the whiteboard</h4><ol class="steps"><li>Basic semantic RAG (vector DB + recursive splitter).</li><li>Make chunk size bigger.</li><li>Change chunking strategy: AST.</li><li>Lexical RAG: exact matches.</li><li>Hybrid: combine + re-rank.</li><li>Agentic RAG: an LLM decides.</li></ol></div>
 </div></div>`},
{id: "ast", nav: "AST chunking", part: "Semantic RAG with AST chunking", h2: "Understand the code first, then chunk it: one chunk per class or function",
 html: `<div class="two"><div>
 <p>Source code has structure. An <b>Abstract Syntax Tree (AST)</b> is the tree a compiler builds from code: modules contain classes, classes contain methods, methods contain statements. The same trees power <b>compilers, linters and IDE autocomplete</b>.</p>
 <div class="flowbox"><span class="n">Source code</span><span class="a">→</span><span class="n o">AST tree</span><span class="a">→</span><span class="n">find classes / functions</span><span class="a">→</span><span class="n">extract source</span><span class="a">→</span><span class="n o">chunks</span><span class="a">→</span><span class="n">embed + store</span></div>
 <h4>Python's ast APIs used</h4><ul class="clean"><li><code>ast.parse()</code>: code → tree.</li><li><code>ast.dump()</code>: print the tree to understand it.</li><li><code>ast.walk()</code>: visit every node.</li><li><code>ast.iter_child_nodes()</code>: direct children, used to set parent links (method → class).</li><li><code>ast.get_source_segment()</code>: original source for a node, which becomes the chunk.</li></ul>
 </div><div>
 <div class="term"><span class="a">import</span> ast
tree = ast.parse(source)
<span class="a">for</span> node <span class="a">in</span> ast.walk(tree):
    <span class="a">for</span> child <span class="a">in</span> ast.iter_child_nodes(node):
        child.parent = node                      <span class="d"># remember the class</span>
<span class="a">for</span> node <span class="a">in</span> ast.walk(tree):
    <span class="a">if</span> isinstance(node, (ast.ClassDef, ast.FunctionDef)):
        text = ast.get_source_segment(source, node)
        chunks.append(Document(page_content=text,
            metadata={<span class="y">"source"</span>: path, <span class="y">"name"</span>: node.name}))</div>
 <div class="card"><h4>AST vs RecursiveCharacterTextSplitter</h4><p>The splitter treats code as text with Python-ish separators; it doesn't know which method belongs to which class. AST <b>understands the code first and then chunks it</b>, so every chunk is a complete unit.</p></div>
 <div class="card bad"><h4>Its blind spot</h4><p>Chunking only class and function nodes drops <b>module-level code</b> such as import blocks. "Which file imports both Task and Status?" scored 0 with AST chunks.</p></div>
 </div></div>`},
{id: "bm25", nav: "BM25", part: "Lexical RAG", h2: "Exact names need exact matching: BM25 = inverted index + ranking",
 html: `<div class="two"><div>
 <p>Code questions often contain exact identifiers: error codes, class and function names like <code>OrderHandler</code>, <code>OrderProcessor</code>, <code>OrderCancellation</code>. Embeddings can blur those near-identical names. <b>Lexical retrieval</b> matches the words themselves; it's what Elasticsearch and Solr use by default.</p>
 <ul class="clean"><li><b>Inverted index</b>: word → documents containing it (like a book's index), for fast lookup.</li><li><b>BM25 ranking</b> of the candidates, based on:<ul class="clean"><li><b>Term frequency</b>: more mentions → higher (with diminishing returns).</li><li><b>Word rarity (IDF)</b>: rare words like "BillingError" count much more than common ones.</li><li><b>Document length penalty</b>: a match in a 10-word chunk beats one buried in 1,500 words.</li></ul></li></ul>
 <p>It doesn't understand meaning or synonyms, only matching words.</p>
 </div><div>
 <div data-w="bm25demo"></div>
 <div class="analogy"><h4>Analogy: the index at the back of a textbook</h4><p>Looking for "photosynthesis"? The index lists exact page numbers instantly. But it won't send you to the page about "how plants make food" unless that exact word is there.</p></div>
 </div></div>`},
{id: "hybrid", nav: "Hybrid + RRF", part: "Hybrid RAG and Reciprocal Rank Fusion", h2: "Hybrid isn't one technique; it's an architecture that combines retrievers and fuses their rankings",
 html: `<div class="two"><div>
 <p>Hybrid retrieval combines any strategies: lexical + semantic, semantic + graph, semantic + SQL, or several vector retrievers with different embedding models. The course uses LangChain's <b>EnsembleRetriever</b> over BM25 + Chroma, merged with <b>RRF</b>. Weights can tilt it: raise the semantic weight for conceptual questions, the BM25 weight for exact identifiers.</p>
 <h4>RRF in one line</h4><p><b>score(d) = Σ 1 / (k + rank)</b>, summed over every retriever that returned d.</p>
 <ul class="clean"><li><b>Why ranks, not scores?</b> BM25 scores, cosine similarities and metadata scores live on different scales; ranks don't need normalisation.</li><li><b>Why k = 60?</b> Without it, rank 1 gets 1.0 and rank 2 only 0.5, so one retriever's top pick dominates. With k = 60, rank 1 ≈ 0.0164 and rank 2 ≈ 0.0161: tiny rank differences matter less and <b>agreement across retrievers</b> matters more.</li><li>Simple, no training, works across any retrieval methods.</li></ul>
 </div><div>
 <div data-w="rrf"></div>
 <div class="analogy"><h4>Analogy: two critics' top-10 lists</h4><p>One food critic judges taste, another judges value. A dhaba on both lists, even at #3 and #4, deserves more trust than one that's #1 on a single list and missing from the other.</p></div>
 </div></div>`},
{id: "graph", nav: "GraphRAG", part: "GraphRAG for code", h2: "Turn the codebase into a graph of who calls, imports and depends on whom",
 html: `<div class="two"><div>
 <ol class="steps"><li>For each source file, an LLM with <b>structured output</b> extracts relationships as <b>(subject, predicate, object)</b> facts.</li><li>Predicates in ALL_CAPS: <code>DEFINES, IMPORTS, USES, CALLS, DEPENDS_ON, INHERITS_FROM, IMPLEMENTS, VALIDATES, SENDS_TO, CONFIGURES</code>; consistent names for the same class across files.</li><li>Add them as edges to a graph (NetworkX).</li><li>At question time, find the entities mentioned and collect their <b>neighbourhood</b> up to a depth (default 2) as context lines like <code>TaskService -[CALLS]-> AuditLogger</code>.</li><li>The LLM answers only from that context.</li></ol>
 </div><div>
 <div class="term">TaskService   -[DEFINES]->    create_task
create_task   -[CALLS]->      PermissionPolicy.check
create_task   -[CALLS]->      AuditLogger.record
AuthService   -[DEPENDS_ON]-> SessionStore
tasks.py      -[IMPORTS]->    Task
tasks.py      -[IMPORTS]->    Status</div>
 <div class="card good"><h4>Great at structure</h4><p>"Trace the call chain when create_task is called", "all methods inside TaskService", "which file imports both Task and Status": all scored 1.0 with GraphRAG.</p></div>
 <div class="card bad"><h4>Blind to behaviour</h4><p>The graph stores edges, not values or logic. Questions about what code actually does (checks, conditions, messages) do poorly; overall GraphRAG scored lower than hybrid.</p></div>
 <div class="analogy"><h4>Analogy: a family tree</h4><p>It tells you exactly who is whose cousin, but nothing about what anyone does for a living.</p></div>
 </div></div>`},
{id: "agentic", nav: "Agentic RAG", part: "Agentic RAG: a router decides", h2: "Instead of calling both retrievers every time, let an LLM pick the right one",
 html: `<div class="two"><div>
 <p>Three ways to use two retrievers (from the whiteboard):</p><ol class="steps"><li><b>Call both</b> (vector DB + BM25) and re-rank: hybrid RAG.</li><li><b>Classify first</b>: an LLM looks at the query and decides vector DB, BM25 or both.</li><li><b>Agentic</b>: an LLM decides which retrievers to call, what queries to send and how to combine, possibly in several rounds.</li></ol>
 <div class="term"><span class="d"># course architecture</span>
retrieval_tool          <span class="d"># the only tool the outer agent sees</span>
  └─ router agent
       ├─ semantic_retrieval   <span class="d"># "how does X work?"</span>
       └─ lexical_retrieval    <span class="d"># "find ClassName", error strings</span>
<span class="d"># outer agent: senior-engineer prompt + call limits</span></div>
 </div><div>
 <div data-w="routerquiz"></div>
 <div class="analogy"><h4>Analogy: a librarian who knows two catalogues</h4><p>For "books about grief", she uses the subject catalogue; for "the book with ISBN 978…", the exact-number index; for "Tolstoy's novels about war", both.</p></div>
 </div></div>`},
{id: "hyde", nav: "HyDE", part: "HyDE: hypothetical document embeddings", h2: "Search with what the answer might look like, not with the question",
 html: `<div class="two"><div>
 <p>Questions and code look different: "How are background jobs scheduled?" vs <code>class Scheduler: def run_every(...)</code>. <b>HyDE</b> asks the LLM to write a <b>hypothetical answer document</b> first (e.g. a plausible code snippet), embeds <i>that</i>, and searches with it. The guess is richer and closer in form to real documents, so matches improve. The course implements it by hand (LLM → hypothetical doc → embed → Chroma search) to show each step. Paper: "Precise Zero-Shot Dense Retrieval without Relevance Labels" (2022).</p>
 </div><div>
 <div class="analogy"><h4>Analogy: showing a photo instead of describing</h4><p>Telling a shopkeeper "something to hold my phone on the bike" is vague; showing a photo of a similar mount gets you the right shelf immediately, even if the photo isn't the exact product.</p></div>
 <div class="card bad"><h4>Trade-off</h4><p>An extra LLM call per query (latency and cost), and a confidently wrong guess can pull retrieval off course. Measure it on your question set.</p></div>
 </div></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Points the instructor stressed on Day 2",
 html: `<div class="grid2">
 <div class="card"><h4>No fixed chunk size or overlap</h4><p>"Is there one fixed answer for how big the chunk or overlap should be? No." It depends on how the data is written: short sentences, long functions, huge single lines. Experiment and measure.</p></div>
 <div class="card"><h4>A live bug worth remembering</h4><p>The tool-call limit didn't seem to work: the middleware had the <b>wrong tool name</b> (copied from docs). Tool-call limits are <b>per tool name</b>, so a typo silently disables the cap. Model-call and tool-call limits are separate controls.</p></div>
 <div class="card"><h4>More calls ≠ more accuracy</h4><p>"Accuracy is not achieved by calling the model or the tool again and again." If retrieval returns the wrong chunks, retrying the same search won't fix it; better chunking or a better retriever will.</p></div>
 <div class="card"><h4>BM25 details from the demo</h4><ul class="clean"><li><b>Stop words</b> (a, the, and, of…) are dropped before indexing: they carry no meaning.</li><li>A word in every document ("agent") barely matters; a rare one ("rag") matters a lot.</li><li>The inverted-index lookup is fast; the ranking step is where time goes.</li><li>A vector DB does <b>not</b> do exact search; that's BM25's job.</li></ul></div>
 <div class="card"><h4>Hybrid vs letting an LLM decide</h4><p>"An LLM deciding is always an extra call. Just because we can make an LLM call doesn't mean we should." Calling both retrievers and fusing them needs no extra model call; routing costs one, so it pays off only when it often avoids work.</p></div>
 <div class="card"><h4>Other answers</h4><ul class="clean"><li>RAG is a concept: whether ingestion "belongs" to RAG doesn't matter; the pipeline does.</li><li>LangChain calls every chunk a <code>Document</code>.</li><li>AST tooling exists for many languages, not just Python (tree-sitter-style parsers).</li><li>LangSmith traces may need a project name set to appear where you expect.</li></ul></div>
 </div>`},
{id: "results", nav: "What won", part: "Which approach wins which question", h2: "From the course's measurements: match the retriever to the question type",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Question type</th><th>Example</th><th>Best approach</th></tr></thead><tbody>
 <tr><td data-l="Type"><b>Exact identifier across files</b></td><td data-l="Example">"Find every place BillingError is raised"</td><td data-l="Best">BM25 / hybrid</td></tr>
 <tr><td data-l="Type"><b>Class structure, all methods</b></td><td data-l="Example">"What are the methods inside AuthService?"</td><td data-l="Best">GraphRAG or AST chunks; hybrid with large chunks</td></tr>
 <tr><td data-l="Type"><b>Multi-hop call chain</b></td><td data-l="Example">"Trace the call chain of create_task"</td><td data-l="Best">GraphRAG</td></tr>
 <tr><td data-l="Type"><b>Import relationships</b></td><td data-l="Example">"Which file imports both Task and Status?"</td><td data-l="Best">GraphRAG (AST chunks miss imports)</td></tr>
 <tr><td data-l="Type"><b>Conceptual / behavioural</b></td><td data-l="Example">"How does the app enforce access control?"</td><td data-l="Best">Semantic or hybrid with large chunks</td></tr>
 <tr><td data-l="Type"><b>Overall best</b></td><td data-l="Example">All questions</td><td data-l="Best">Hybrid (OpenAI embeddings + BM25), chunk 1,500: precision 0.89, recall 0.82</td></tr>
 </tbody></table></div>
 <p class="note">Full numbers and lessons in <a href="../03-RAG-Types-and-Evaluation/index.html">lesson 03</a>.</p>`}
],
widgets: {
 bm25demo: {type: "custom", render: el => {
  el.classList.add("demo");
  const docs = [["billing.py", "raise BillingError when plan limit exceeded raise BillingError on failed charge"], ["tasks.py", "create task assign task check owner is active"], ["auth.py", "login check password session token is active"], ["notify.py", "send slack message when task assigned"]];
  el.innerHTML = `<h4>Try BM25-style scoring</h4><input class="fin" id="bq" value="BillingError raised"><div class="ctx" id="bout" style="margin-top:8px"></div><p class="small muted" style="margin:6px 0 0">Simplified BM25 (k1 = 1.5, b = 0.75) over four toy chunks.</p>`;
  const tok = s => s.toLowerCase().replace(/[^a-z0-9_ ]/g, " ").split(/\s+/).filter(Boolean);
  const D = docs.map(([n, t]) => [n, tok(t)]), avg = D.reduce((a, d) => a + d[1].length, 0) / D.length;
  const draw = () => { const q = tok(el.querySelector("#bq").value);
   const sc = D.map(([n, t]) => { let s = 0; q.forEach(w => { const df = D.filter(d => d[1].includes(w)).length; if (!df) return; const idf = Math.log(1 + (D.length - df + 0.5) / (df + 0.5)); const tf = t.filter(x => x === w).length; s += idf * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * t.length / avg)); }); return [n, s]; }).sort((a, b) => b[1] - a[1]);
   const mx = Math.max(sc[0][1], 0.001);
   el.querySelector("#bout").innerHTML = sc.map(([n, s], i) => `<div class="ctxrow"><span>${n}</span><div class="t"><i class="${i === 0 && s > 0 ? "o" : ""}" style="width:${s / mx * 100}%"></i></div><span class="v">${s.toFixed(2)}</span></div>`).join(""); };
  el.querySelector("#bq").addEventListener("input", draw); draw(); }},
 rrf: {type: "custom", render: el => {
  el.classList.add("demo");
  const sem = ["auth.py: AuthService", "tasks.py: TaskService", "billing.py: charge()", "audit.py: AuditLogger"], lex = ["billing.py: BillingError", "billing.py: charge()", "tasks.py: TaskService", "notify.py: SlackWebhook"];
  el.innerHTML = `<h4>Try RRF: how much does k matter?</h4><label class="field"><span>k: <b id="rk">60</b></span><input type="range" id="rki" min="0" max="100" value="60"></label><div class="grid2 small"><div><b>Semantic</b><ol style="margin:4px 0 0 18px;padding:0">${sem.map(s => `<li>${s}</li>`).join("")}</ol></div><div><b>BM25</b><ol style="margin:4px 0 0 18px;padding:0">${lex.map(s => `<li>${s}</li>`).join("")}</ol></div></div><div class="ctx" id="rout" style="margin-top:8px"></div>`;
  const draw = () => { const k = +el.querySelector("#rki").value; el.querySelector("#rk").textContent = k; const sc = {};
   [sem, lex].forEach(l => l.forEach((d, i) => sc[d] = (sc[d] || 0) + 1 / (k + i + 1)));
   const top = Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = top[0][1];
   el.querySelector("#rout").innerHTML = top.map(([d, s], i) => `<div class="ctxrow"><span>${i + 1}. ${d}</span><div class="t"><i class="${i === 0 ? "o" : ""}" style="width:${s / mx * 100}%"></i></div><span class="v">${s.toFixed(4)}</span></div>`).join(""); };
  el.querySelector("#rki").addEventListener("input", draw); draw(); }},
 routerquiz: {type: "quiz", title: "You're the router: which retriever?", items: [
  ["Find the AuditLogger class", ["Semantic", "Lexical (BM25)", "Both"], 1, "An exact class name: BM25 finds it directly."],
  ["How does the app handle user authentication?", ["Semantic", "Lexical (BM25)", "Both"], 0, "Conceptual: the words may not appear in the code; embeddings bridge the gap."],
  ["Where is SlackWebhook used?", ["Semantic", "Lexical (BM25)", "Both"], 1, "Exact identifier usage across files."],
  ["How does billing work and what errors can it raise?", ["Semantic", "Lexical (BM25)", "Both"], 2, "Mixed: conceptual 'how' plus exact error names."],
  ["How are background jobs scheduled and executed?", ["Semantic", "Lexical (BM25)", "Both"], 0, "Conceptual and phrased in natural language."]]}
},
oneline: "Code RAG improves by matching retrieval to question types: AST chunks keep classes and functions whole, BM25 (inverted index + term-frequency/rarity/length ranking) nails exact identifiers, hybrid retrieval fuses both with RRF (k = 60), GraphRAG captures calls and imports as subject-predicate-object edges, an agentic router picks the retriever per query, and HyDE searches with a hypothetical answer.",
qa: [
 ["What is an AST and why use it for code RAG?", "A syntax tree of the code (modules, classes, functions). Chunking by its nodes keeps logical units whole, improving retrieval quality.", "AST chunks miss module-level code like imports."],
 ["How does BM25 rank documents?", "Candidates from an inverted index are scored by term frequency (diminishing returns), word rarity (IDF) and a document-length penalty.", ""],
 ["When does lexical search beat semantic?", "Exact identifiers: class and function names, error codes, API names.", ""],
 ["What is hybrid RAG?", "An architecture combining several retrievers (e.g. BM25 + vectors) and fusing their results, often with RRF.", ""],
 ["Explain RRF and the role of k.", "Score = Σ 1/(k + rank) across retrievers. Ranks avoid score normalisation; k (≈60) flattens small rank gaps so agreement across retrievers matters more than one top pick.", ""],
 ["How does GraphRAG work for code?", "An LLM extracts (subject, predicate, object) relationships per file into a graph; queries pull an entity's neighbourhood as context.", ""],
 ["Where does GraphRAG fail?", "Behavioural and value-level questions: the graph stores relationships, not logic or values.", ""],
 ["What is agentic RAG here?", "A router agent chooses semantic, lexical or both retrievers per query, wrapped as one tool for the outer agent.", ""],
 ["What is HyDE?", "Generate a hypothetical answer document with an LLM, embed it and search with it, since it resembles real documents more than the question does.", ""],
 ["What are the four levers of a RAG system?", "How data is stored, how it's retrieved, the models, and the settings (chunk size, k, weights).", ""],
 ["Larger or smaller embedding models?", "Larger understand better but cost more space, compute, latency and money; measure whether it matters (here chunking mattered more).", ""]
],
gloss: [
 ["AST", "Abstract Syntax Tree: the tree structure of source code."],
 ["ast.parse / ast.walk", "Python functions to build and traverse an AST."],
 ["AST chunking", "Splitting code by classes and functions."],
 ["Lexical retrieval", "Search by matching words."],
 ["BM25", "Classic keyword ranking using term frequency, rarity and length."],
 ["Inverted index", "A map from each word to the documents containing it."],
 ["IDF", "Inverse document frequency: how rare a word is."],
 ["Elasticsearch / Solr", "Search engines that use BM25 by default."],
 ["Hybrid RAG", "Combining several retrievers."],
 ["EnsembleRetriever", "LangChain retriever that merges results with RRF."],
 ["RRF", "Reciprocal Rank Fusion: score = Σ 1/(k + rank)."],
 ["GraphRAG", "Retrieval over a graph of entities and relationships."],
 ["Triple", "A (subject, predicate, object) fact like A CALLS B."],
 ["NetworkX", "Python library for graphs."],
 ["Agentic RAG", "An agent decides how and where to retrieve."],
 ["Router agent", "An agent that picks which tool or retriever to use."],
 ["HyDE", "Hypothetical Document Embeddings: search with a generated answer."]
]
};
