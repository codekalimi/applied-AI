{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["NAIVE","Naive RAG"],["PARSE","Good parsing + metadata"],["CHUNK","Tuned chunking"],["HYBRID","Hybrid search"],["RERANK","Reranker"],["QUERY","Query rewriting"],["AGENT","Agentic loop + tools"],["EVAL","Eval + citations"]];
const L = [
 {name: "Naive RAG", add: ["NAIVE"], q: 35, c: 10, complaint: "Questions about the charts and tables get nonsense answers.",
  why: "The PDF parser flattened tables and figure labels into jumbled text.", fix: "Load → 1,024-token chunks → one embedding model → top-2 → answer (the lecture's first notebook).", cost: "Cheapest.", measure: "A 20-question golden set: how many answers are right?"},
 {name: "Better parsing + metadata", add: ["PARSE"], q: 48, c: 14, complaint: "Answers now use tables, but often miss the one sentence that matters inside a big chunk.",
  why: "Chunks are too large: the key fact is diluted among unrelated text.", fix: "A layout-aware parser (e.g. Docling, LlamaParse) that keeps tables and headings; store page, section and source as metadata.", cost: "Slower ingestion.", measure: "Spot-check parsed text for 10 pages; table questions accuracy."},
 {name: "Tuned chunking", add: ["CHUNK"], q: 57, c: 16, complaint: "Questions with product codes and names (\"SKU-4471\") still miss.",
  why: "Dense embeddings are weak at exact tokens like IDs and rare names.", fix: "Smaller chunks (~256–512 tokens) with overlap, split on headings; small-to-big: retrieve small chunks, pass their parent section.", cost: "More vectors to store.", measure: "Retrieval recall@5 on the golden set."},
 {name: "Hybrid search", add: ["HYBRID"], q: 66, c: 20, complaint: "Recall is up, but the top-5 has too much noise; answers ramble.",
  why: "Ranking quality of the first-stage retriever is limited.", fix: "Combine BM25 keyword search with vector search (e.g. reciprocal rank fusion); metadata filters (date, department).", cost: "A keyword index too.", measure: "recall@5 and precision@5."},
 {name: "Reranker", add: ["RERANK"], q: 75, c: 30, complaint: "Vague or multi-part questions (\"compare 2023 and 2025 adoption\") still fail.",
  why: "One query can't retrieve two different things well.", fix: "Retrieve top-30, rerank with a cross-encoder, keep top-4.", cost: "+50–200 ms per query.", measure: "precision@4; answer correctness."},
 {name: "Query rewriting", add: ["QUERY"], q: 81, c: 38, complaint: "Some questions need the web or another system, and some need a second look.",
  why: "Single-pass RAG can't fetch more or use tools.", fix: "LLM rewrites the question, splits multi-part questions into sub-queries, or generates a hypothetical answer to search with (HyDE).", cost: "+1 LLM call.", measure: "Accuracy on multi-part questions."},
 {name: "Agentic loop + tools", add: ["AGENT"], q: 88, c: 60, complaint: "Great answers, but we can't prove they're correct, or notice when quality drops.",
  why: "No ongoing evaluation or citations.", fix: "The lecture's design: query engines as tools (summary vs vector via a router), plus web/arXiv, inside the agent loop with a relevance check.", cost: "Several LLM calls per question.", measure: "Answer correctness; tool-use accuracy; latency."},
 {name: "Evaluation + citations", add: ["EVAL"], q: 95, c: 65, complaint: "Every answer cites chunks; retrieval and generation are scored on each release.",
  why: "Where you land.", fix: "Inline citations to chunk IDs; offline evals (context recall/precision, faithfulness, answer relevance, e.g. with Ragas); traces in Phoenix/Langfuse; user feedback.", cost: "Building and maintaining the eval set.", measure: "Metrics per release; user-reported misses."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">R${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Rung ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". The next problem:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we did</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it's not enough</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Rung ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we did</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you'd measure it</h4><p>${esc(l.measure)}</p><h4>The next problem</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["big", "The knowledge is too big for the context window (or many documents)", true],
 ["struct", "The data is mostly tables in a database", false],
 ["tools", "Answers sometimes need the web, APIs or several lookups", false],
 ["change", "The knowledge changes often or answers need citations", true],
 ["style", "The real problem is tone, format or a specialised task, not missing facts", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.struct) { chips.push("Text-to-SQL (structured RAG)"); why.push("Tables in a database: let the LLM write SQL against the schema; no embeddings needed."); }
  if (a.big || a.change) { chips.push(a.tools ? "Agentic RAG" : "RAG"); why.push(a.tools ? "Retriever as one tool plus web/APIs in an agent loop: handles multi-step and fresh information." : "Index the documents; retrieve top chunks; cite them. Simple, cheap, updatable."); }
  else if (!a.struct) { chips.push("Long context (no retrieval)"); why.push("Small, stable knowledge fits in the prompt: simpler than a retrieval stack. Use prompt caching."); }
  if (a.tools && !(a.big || a.change)) { chips.push("Agent with tools"); why.push("No big document set, but external lookups: a tool-using agent without a vector index."); }
  if (a.style) { chips.push("Fine-tuning (maybe)"); why.push("Fine-tune for behaviour, format or domain style, usually combined with RAG for facts, not instead of it."); }
  chips.push("Golden question set");
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- retrieval metrics ---------- */
const RANKS = [
  [0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  [1, 1, 1, 0, 0, 0, 0, 0, 0, 0]
];
const RNAME = ["Vector only", "Hybrid", "Hybrid + reranker"];
let rr = 0;
const renderM = () => {
  const k = +$("#k").value; $("#kV").textContent = k;
  $$("#retSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === rr));
  const r = RANKS[rr];
  $("#ranked").innerHTML = r.map((x, i) => `<div style="border:2px solid ${i < k ? "var(--orange)" : "var(--line)"};border-radius:8px;padding:6px 0;text-align:center;font:600 13px Inter,sans-serif;background:${x ? "light-dark(#e6f6ea,#123220)" : "var(--panel2)"};opacity:${i < k ? 1 : .45}">${i + 1}${x ? "<br>✓" : "<br>·"}</div>`).join("");
  const hits = r.slice(0, k).reduce((a, b) => a + b, 0), prec = hits / k, rec = hits / 3;
  const first = r.indexOf(1), mrr = first >= 0 && first < k ? 1 / (first + 1) : 0, tok = k * 500;
  const row = (n, v, lab, cl) => `<div class="ctxrow"><span>${n}</span><div class="t"><i class="${cl}" style="width:${v * 100}%"></i></div><span class="v">${lab}</span></div>`;
  $("#mOut").innerHTML = row("Recall@k", rec, Math.round(rec * 100) + "%", "o") + row("Precision@k", prec, Math.round(prec * 100) + "%", "") + row("MRR", mrr, mrr.toFixed(2), "") + row("Context", tok / 5000, tok.toLocaleString() + " tok", "");
  $("#mMsg").innerHTML = `<b>${RNAME[rr]}</b>, k=${k}: ${hits} of 3 relevant chunks reach the LLM. ${rec < 1 ? `The answer <b>can't</b> use the ${3 - hits} missing chunk(s); no prompt fixes that.` : "All the evidence is present."} ${prec < .5 ? "Most of the context is noise, which costs tokens and can distract the model." : ""} ${rr < 2 ? "Try the reranker: it moves relevant chunks to the top, so a small k gets full recall." : "Reranking gives full recall at k=3 with little noise: the reason production RAG retrieves wide, then reranks narrow."}`;
};
$$("#retSeg button").forEach(b => b.addEventListener("click", () => { rr = +b.dataset.r; renderM(); }));
$("#k").addEventListener("input", renderM); renderM();

/* ---------- debug ---------- */
const DBG = [
 ["Answer says \"the document doesn't mention it\" but it does", "Retrieval", "Check the retrieved chunks; try hybrid search, smaller chunks, query rewriting, higher k + reranker"],
 ["Answer is fluent but contains facts not in the chunks", "Generation", "Stricter prompt (\"answer only from context; say if unknown\"), cite chunk IDs, faithfulness eval, stronger model"],
 ["Table/figure questions fail", "Parsing", "Layout-aware parser; store tables as markdown; caption figures"],
 ["Exact codes, names or IDs aren't found", "Retrieval (dense)", "Add BM25/keyword search; metadata filters"],
 ["Answers mix old and new policy versions", "Data / metadata", "Version and date metadata; filter to latest; delete superseded docs from the index"],
 ["Right chunk retrieved but ranked 9th; answer misses it", "Ranking", "Reranker; reduce noise; put the best chunks first"],
 ["Multi-part question answered only halfway", "Query", "Decompose into sub-queries; agentic loop"],
 ["Employee sees content from a restricted folder", "Security (retrieval)", "Permission filters at query time; per-user ACL metadata; test with red-team queries"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Half">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Parsing, chunking and embedding choices", "Retriever tuning (hybrid, rerank, filters)", "Prompts that stay faithful and cite", "Golden sets and RAG evals"],
  ask: ["\"Walk me through a RAG pipeline.\"", "\"Your RAG bot gives wrong answers. Debug it.\"", "\"How do you choose chunk size?\"", "\"RAG vs agentic RAG?\""],
  build: ["RAG over a real PDF set with a results table across 4 retriever variants", "An agentic RAG agent with a router and a web tool"],
  deep: "The ladder, retrieval metrics, the diagnose table."},
 {own: ["RAG vs long context vs fine-tuning decisions", "Permission model and data governance", "Index freshness and lifecycle", "Cost and latency budgets"],
  ask: ["\"Design a knowledge assistant over 2M documents with permissions.\"", "\"When would you not use RAG?\"", "\"How do you keep the index fresh?\"", "\"How do you evaluate it?\""],
  build: ["A design doc with ACL-aware retrieval and an eval plan", "A decision memo: RAG vs fine-tuning for a use case"],
  deep: "Decision tool, interview script, permissions."},
 {own: ["Vector database operations (sharding, replication, backups)", "Ingestion pipelines at scale", "Embedding throughput and re-indexing", "Latency of retrieval + rerank"],
  ask: ["\"Size a vector DB for 500M chunks.\"", "\"Re-embed everything with a new model: how, with no downtime?\"", "\"How does an ANN index like HNSW trade recall for speed?\"", "\"Handle deletes in a vector index.\""],
  build: ["An ingestion pipeline with incremental updates and deletes", "A benchmark of two ANN index settings: recall vs latency"],
  deep: "FAISS/HNSW, ingestion, re-indexing."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Hybrid search and rank fusion", "Run BM25 and vector search, merge with reciprocal rank fusion. Cheap, robust, and catches exact terms dense vectors miss."],
 ["Rerankers", "A cross-encoder scores (question, chunk) pairs jointly: far more accurate than vector similarity, too slow for the whole corpus, so use it on the top 20–50."],
 ["ANN indexes", "HNSW (graph), IVF (clusters) and PQ (compression) trade a little recall for big speed and memory gains. That's what FAISS and vector DBs use under the hood."],
 ["Small-to-big / parent documents", "Embed small chunks for precise matching, then pass the surrounding section to the LLM for context."],
 ["Query transformations", "Rewriting, decomposition into sub-questions, and HyDE (embed a hypothetical answer) improve recall for vague or complex questions."],
 ["Lost in the middle", "Models may use information at the start and end of a long context better than the middle. Put the best chunks first and keep k small."],
 ["Contextual chunk headers", "Prepend document title and section to each chunk before embedding, so \"Revenue grew 12%\" knows which company and year it's about."],
 ["Permissions and multi-tenancy", "Store ACLs as metadata and filter at query time; separate indexes per tenant when isolation must be strict."],
 ["GraphRAG", "Builds a knowledge graph of entities and relations from documents; helps with questions about connections across many documents."],
 ["RAG evaluation metrics", "Context precision/recall (retrieval), faithfulness and answer relevance (generation). Ragas and similar libraries implement them with LLM judges."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "Document types and size growth? Who asks what (HR, engineering, sales)? Permission sources (SharePoint, Google Drive ACLs)? Freshness needs? Latency target? Languages?"],
 ["5–13", "Ingestion", "Connectors per source; layout-aware parsing; chunking with headers; metadata: source, owner, ACL groups, date, version. Incremental sync with deletes."],
 ["13–20", "Index + retrieval", "Embeddings in a vector DB with metadata filtering, plus a BM25 index; hybrid retrieval with ACL filter at query time; rerank top-40 → top-5."],
 ["20–27", "Generation", "Prompt: answer only from context, cite chunk IDs, say when unknown. Agentic mode for multi-part questions (sub-queries, other tools), with step limits."],
 ["27–34", "Evaluation", "Golden set per department; retrieval recall@k, faithfulness, correctness; red-team permission tests; online thumbs-up/down with trace links."],
 ["34–41", "Scale + ops", "Sharded vector DB; embedding job queue; re-embedding strategy (dual index during migration); caching frequent queries; cost per query dashboard."],
 ["41–45", "Wrap", "Biggest risks: permission leaks and stale documents. Both handled in retrieval, both tested continuously."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Baseline", "Run the lecture notebook on state.pdf. Write 20 questions with the page that answers each. Measure how often that page is retrieved in the top 5."],
 ["Day 2 · Chunking", "Try chunk sizes 256, 512, 1024. Re-measure retrieval recall. Inspect 5 failures."],
 ["Day 3 · Hybrid + rerank", "Add BM25 (LlamaIndex has a BM25 retriever) with fusion, then a reranker. Re-measure."],
 ["Day 4 · Agentic + eval", "Wrap the best retriever as a tool in an agent; score answers for correctness and faithfulness (by hand or Ragas). Write up the table."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["Users say the bot \"can't find\" the travel policy, which definitely exists.", "Retrieval. Check retrieved chunks for that question; likely vocabulary mismatch or parsing. Add hybrid search, chunk headers, query rewriting; measure recall@5."],
 ["Answers cite the right chunk but add a number that isn't in it.", "Generation. Tighten the prompt, require quotes/citations per claim, run a faithfulness eval, consider a stronger model."],
 ["Your knowledge base is 40 pages and rarely changes.", "Probably long context with prompt caching, no retrieval stack. Measure accuracy before adding RAG."],
 ["Sales asks: \"what were Q3 sales by region?\" and data is in Postgres.", "Text-to-SQL with schema descriptions and read-only access, not vector RAG."],
 ["After switching embedding models, quality dropped for half a day.", "Mixed vectors from two models in one index. Re-embed everything into a new index, then switch atomically."],
 ["A contractor sees snippets from HR documents.", "Permission leak at retrieval. Filter by ACL metadata at query time, sync ACLs on ingestion, add permission test cases."],
 ["Retrieval recall@10 is 95% but recall@3 is 50%.", "Ranking problem: add a reranker on top-20, then pass top-3–5."],
 ["Agentic RAG answers are better but take 12 s.", "Route simple questions to single-pass RAG; reserve the agent loop for complex ones; cap steps; cache."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
