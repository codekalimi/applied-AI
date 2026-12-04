{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* hero ticker + nav */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* ---------- why ---------- */
const renderWhy = () => {
  const n = +$("#nd").value; $("#ndV").textContent = n;
  const per = 15000, whole = n * per, rag = 3 * 800 + 300, win = 128000;
  const mx = Math.max(whole, win);
  const bar = (l, v, cl) => `<div class="bar"><span>${l}</span><div class="t"><i class="${cl}" style="width:${Math.min(100, v / mx * 100)}%"></i></div><span class="v">${v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : Math.round(v / 1000) + "k"}</span></div>`;
  $("#whyBars").innerHTML = bar("Stuff everything", whole, "o") + bar("A 128k window", win, "") + bar("RAG (top-3 chunks)", rag, "");
  $("#whyOut").innerHTML = whole > win ? `${n} documents × ~15k tokens = <b>${Math.round(whole / 1000).toLocaleString()}k tokens</b>: beyond a 128k context window. RAG sends ~3k tokens per question, regardless of how many documents you have.` : `${n} document(s) fit (${Math.round(whole / 1000)}k tokens), but you pay for all of them on every question, and the model must find the needle. RAG sends ~3k.`;
};
$("#nd").addEventListener("input", renderWhy); renderWhy();

/* ---------- embeddings toy ---------- */
const CH = [
  ["p1", "Authors and contributors: Alex Singla, Alexander Sukharevsky, Lareina Yee (senior partner, McKinsey Global Institute director) and others."],
  ["p3", "Adoption: more organizations now use AI in at least one business function, and generative AI use has grown quickly across functions."],
  ["p5", "Governance: CEO oversight of AI governance is linked with higher bottom-line impact; larger firms more often have dedicated governance roles."],
  ["p8", "Risks: companies are actively mitigating risks such as inaccuracy, cybersecurity, intellectual property and privacy."],
  ["p11", "Workflows: redesigning workflows is the practice most associated with bottom-line value from generative AI."],
  ["p14", "Workforce: organizations expect reskilling, new roles such as AI compliance specialists, and shifts in headcount."],
  ["p18", "KPIs: relatively few companies track well-defined KPIs for their generative AI solutions."],
  ["p22", "Lareina Yee comments that we remain in early stages of gen AI, but are beginning to see how it may reshape organizations."]
];
const STOP = new Set("the a an of and or to in on for is are what who how do does about with by as at from this that it its be say says report document according companies company".split(" "));
const toks = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.replace(/(ing|ed|es|s)$/, ""));
const vec = s => { const v = {}; toks(s).forEach(t => v[t] = (v[t] || 0) + 1); return v; };
const cos = (a, b) => { let d = 0, na = 0, nb = 0; for (const k in a) { na += a[k] ** 2; if (b[k]) d += a[k] * b[k]; } for (const k in b) nb += b[k] ** 2; return na && nb ? d / Math.sqrt(na * nb) : 0; };
const QS = ["Who is Lareina Yee?", "What risks are companies mitigating?", "What drives bottom-line value: workflow redesign?", "How does AI change the workforce and roles?"];
let q = QS[0];
$("#qSeg").innerHTML = QS.map((x, i) => `<button data-i="${i}" class="${i ? "" : "on"}">${esc(x)}</button>`).join("");
const renderEmb = () => {
  const k = +$("#k").value; $("#kV").textContent = k;
  const qv = vec(q), sc = CH.map(([id, t]) => [id, t, cos(qv, vec(t))]);
  const order = [...sc].sort((a, b) => b[2] - a[2]), hits = new Set(order.slice(0, k).filter(x => x[2] > 0).map(x => x[0]));
  $("#chunkList").innerHTML = order.map(([id, t, s]) => `<div class="ck ${hits.has(id) ? "hit" : ""}"><span><b>${id}</b> · ${esc(t)}</span><span class="sc">${s.toFixed(2)}</span><div class="sb"><i style="width:${Math.min(100, s * 100)}%"></i></div></div>`).join("") + (hits.size ? "" : '<p class="small muted">No chunk shares any words with this question, so nothing is retrieved. A real embedding model would still find meaning-level matches.</p>');
};
$$("#qSeg button").forEach(b => b.addEventListener("click", () => { $$("#qSeg button").forEach(x => x.classList.toggle("on", x === b)); q = QS[+b.dataset.i]; $("#qText").value = ""; renderEmb(); }));
$("#qText").addEventListener("input", e => { if (e.target.value.trim()) { $$("#qSeg button").forEach(x => x.classList.remove("on")); q = e.target.value; renderEmb(); } });
$("#k").addEventListener("input", renderEmb); renderEmb();

/* ---------- pipeline ---------- */
const PS = [
  ["Load", "SimpleDirectoryReader reads state.pdf → 26 documents (one per page). Parsing quality decides everything downstream."],
  ["Chunk", "SentenceSplitter(chunk_size=1024) → 27 nodes. Smaller chunks = more precise retrieval, less context each."],
  ["Models", "Choose two models: an LLM (gpt-3.5-turbo) to write answers, and an embedding model (text-embedding-ada-002, 1,536 dims) to make vectors."],
  ["Index", "Embed every chunk and store the vectors: VectorStoreIndex(nodes). In production this is a vector database."],
  ["Query", "The user asks: \"Who is Lareina Yee?\". The question is embedded with the same embedding model."],
  ["Retrieve", "Similarity search returns the top-k chunks (here 2: page 1 and her quote), each with a score. This is the R."],
  ["Augment + generate", "The chunks' text is added to the prompt; the LLM answers from it. This is the AG: an answer grounded in your document."]
];
let pI = 0;
const renderP = () => {
  $("#pipe7").innerHTML = PS.map((p, i) => `<div class="pst ${i === pI ? "on" : i < pI ? "done" : ""}"><b>${i + 1}. ${esc(p[0])}</b></div>`).join("");
  $("#pOut").innerHTML = `<b>${pI + 1}. ${esc(PS[pI][0])}</b>: ${esc(PS[pI][1])}`; $("#pStepN").textContent = `Step ${pI + 1} of ${PS.length}`;
  $("#pPrev").disabled = pI === 0; $("#pNext").disabled = pI === PS.length - 1;
};
$("#pPrev").addEventListener("click", () => { pI--; renderP(); }); $("#pNext").addEventListener("click", () => { pI++; renderP(); }); renderP();

/* ---------- code ---------- */
$("#ragCode").innerHTML = '<span class="o">from</span> llama_index.core <span class="o">import</span> SimpleDirectoryReader, VectorStoreIndex, Settings\n<span class="o">from</span> llama_index.core.node_parser <span class="o">import</span> SentenceSplitter\n<span class="o">from</span> llama_index.llms.openai <span class="o">import</span> OpenAI\n<span class="o">from</span> llama_index.embeddings.openai <span class="o">import</span> OpenAIEmbedding\n\n<span class="d"># 1. load</span>\ndocuments = SimpleDirectoryReader(input_files=[<span class="a">"state.pdf"</span>]).load_data()\n<span class="d"># 2. chunk</span>\nnodes = SentenceSplitter(chunk_size=1024).get_nodes_from_documents(documents)\n<span class="d"># 3. models</span>\nSettings.llm = OpenAI(model=<span class="a">"gpt-3.5-turbo"</span>)\nSettings.embed_model = OpenAIEmbedding(model=<span class="a">"text-embedding-ada-002"</span>)\n<span class="d"># 4. index</span>\nvector_index = VectorStoreIndex(nodes)\nquery_engine = vector_index.as_query_engine()\n\n<span class="d"># 5–7. ask, retrieve, generate</span>\nresponse = query_engine.query(<span class="a">"Who is Lareina Yee?"</span>)\nprint(response)\n\n<span class="d"># check the retrieval!</span>\n<span class="o">for</span> n <span class="o">in</span> response.source_nodes:\n    print(n.score, n.metadata, n.text[:200])';

/* ---------- flow ---------- */
const FL = {
  rag: ['<span>Query</span><em>→</em><span>Embed</span><em>→</em><span>Search vector DB</span><em>→</em><span>Top-k chunks</span><em>→</em><span>Prompt + chunks</span><em>→</em><span>LLM</span><em>→</em><span class="hl">Answer</span>', "One straight line: <b>retrieve once, generate once</b>. If the chunks were wrong or insufficient, the answer is wrong. No other sources."],
  agentic: ['<span>Query</span><em>→</em><span class="hl">Think: need more info?</span><em>→</em><span class="hl">Pick a tool</span><em>→</em><span>Query engine (RAG) · Web search · APIs</span><em>→</em><span>Observation added to prompt</span><em>→</em><span>LLM drafts answer</span><em>→</em><span class="hl">Relevant enough?</span><em>— no: loop back ↺ · yes →</em><span class="hl">Answer</span>', "The same RAG search, now <b>one tool among several</b>, inside the <b>Thought → Action → Observation loop</b>. More robust; more LLM calls."]
};
let fl = "rag";
const renderFl = () => { $$("#flowSeg button").forEach(b => b.classList.toggle("on", b.dataset.f === fl)); $("#flowView").innerHTML = FL[fl][0]; $("#flowOut").innerHTML = FL[fl][1]; };
$$("#flowSeg button").forEach(b => b.addEventListener("click", () => { fl = b.dataset.f; renderFl(); })); renderFl();

/* ---------- router ---------- */
const RQ = [
  ["Summarize the report's key findings", 0, "summary_tool: SummaryIndex with tree_summarize reads all chunks and summarizes hierarchically."],
  ["What percentage of companies track gen-AI KPIs?", 1, "vector_tool: retrieves the specific chunk with the statistic."],
  ["Who is Lareina Yee according to the document?", 1, "vector_tool: a specific fact about a person."],
  ["How are companies restructuring to adopt gen AI?", 0, "summary_tool: a broad, high-level question across the report."]
];
let rq = 0;
$("#rtSeg").innerHTML = RQ.map((r, i) => `<button data-i="${i}" class="${i ? "" : "on"}">${esc(r[0])}</button>`).join("");
const renderRt = () => {
  $$("#rtSeg button").forEach(b => b.classList.toggle("on", +b.dataset.i === rq)); const r = RQ[rq];
  $("#rtOut").innerHTML = `<span class="d">query ›</span> ${esc(r[0])}\n\n<span class="y">LLMSingleSelector</span> reads the two tool descriptions:\n  0: "Useful for summarization questions related to the State of AI paper."\n  1: "Useful for retrieving specific context from the State of AI paper."\n\n<span class="t">Selecting query engine ${r[1]}</span>: ${esc(r[2])}`;
};
$$("#rtSeg button").forEach(b => b.addEventListener("click", () => { rq = +b.dataset.i; renderRt(); })); renderRt();
$("#routerCode").innerHTML = 'summary_index = SummaryIndex(nodes)\nvector_index = VectorStoreIndex(nodes)\n\nsummary_tool = QueryEngineTool.from_defaults(\n    query_engine=summary_index.as_query_engine(\n        response_mode=<span class="a">"tree_summarize"</span>, use_async=<span class="o">True</span>),\n    description=<span class="a">"Useful for summarization questions…"</span>)\nvector_tool = QueryEngineTool.from_defaults(\n    query_engine=vector_index.as_query_engine(),\n    description=<span class="a">"Useful for retrieving specific context…"</span>)\n\nrouter = RouterQueryEngine(\n    selector=LLMSingleSelector.from_defaults(),\n    query_engine_tools=[summary_tool, vector_tool], verbose=<span class="o">True</span>)\n\nquery_engine_tool = QueryEngineTool.from_defaults(\n    query_engine=router,\n    name=<span class="a">"state_of_ai_report_assistant"</span>,\n    description=<span class="a">"Answers questions based on the McKinsey 2025 State of AI report."</span>)\n\nagent = AgentWorkflow.from_tools_or_functions(\n    tools_or_functions=[query_engine_tool],\n    llm=Settings.llm,\n    system_prompt=system_prompt)   <span class="d"># detailed: which tool when, examples, refuse off-topic</span>\n\nresponse = <span class="o">await</span> agent.run(<span class="a">"Who is Lareina Yee… where and in what context?"</span>)';

/* ---------- phoenix ---------- */
$("#phCode").innerHTML = '!pip install llama-index-callbacks-arize-phoenix arize-phoenix\n\n<span class="o">import</span> llama_index, os\nos.environ[<span class="a">"OTEL_EXPORTER_OTLP_HEADERS"</span>] = f<span class="a">"api_key={PHOENIX_API_KEY}"</span>\nllama_index.core.set_global_handler(\n    <span class="a">"arize_phoenix"</span>, endpoint=<span class="a">"https://llamatrace.com/v1/traces"</span>)';
const PH = [
  ["AgentWorkflow.run", "o", "#8fd0f5", "agent", "The main agent run: input question, final response, total tokens and latency."],
  ["  llm (gpt-3.5-turbo)", "t", "#ffb070", "LLM call", "The agent's LLM decides to call state_of_ai_report_assistant."],
  ["  tool: state_of_ai_report_assistant", "y", "#ffe08a", "tool call", "Yellow = a tool call. Arguments: the question. Output: the router's answer."],
  ["    embedding", "p", "#c9a7ff", "embedding", "Purple = the question text being turned into a 1,536-dim vector."],
  ["    retriever", "c", "#7fe3e3", "retrieved docs", "Cyan = retrieved chunks with scores: page 1 (authors list) and the page with her quote."],
  ["    llm (synthesize)", "t", "#ffb070", "LLM call", "The query engine's LLM writes an answer from the retrieved text."],
  ["  llm (final answer)", "t", "#ffb070", "LLM call", "The agent's LLM writes the final response: where and in what context she is mentioned."]
];
let phI = 4;
const renderPh = () => {
  $("#phTree").innerHTML = PH.map(([n, c, col, kind], i) => `<button data-i="${i}" style="display:flex;justify-content:space-between;gap:8px;width:calc(100% - ${(n.length - n.trimStart().length) * 7}px);margin:4px 0 4px ${(n.length - n.trimStart().length) * 7}px;text-align:left;background:var(--panel2);color:var(--ink);border:1.5px solid ${i === phI ? "var(--orange)" : "var(--line)"};border-left:6px solid ${col};border-radius:8px;padding:6px 10px;min-height:40px;cursor:pointer;font:14px Inter,sans-serif"><span>${esc(n.trim())}</span><span class="small muted">${kind}</span></button>`).join("");
  $$("#phTree button").forEach(b => b.addEventListener("click", () => { phI = +b.dataset.i; renderPh(); }));
  $("#phView").innerHTML = `<span class="${PH[phI][1]}">■ ${esc(PH[phI][3])}</span>\n${esc(PH[phI][4])}`;
};
renderPh();

$("#toolsCode").innerHTML = '<span class="o">from</span> llama_index.tools.arxiv <span class="o">import</span> ArxivToolSpec\n<span class="o">from</span> llama_index.tools.brave_search <span class="o">import</span> BraveSearchToolSpec\n\narxiv_tools = ArxivToolSpec().to_tool_list()\nbrave_tools = BraveSearchToolSpec(api_key=BRAVE_KEY).to_tool_list()\n\nenhanced_tools = [query_engine_tool]      <span class="d"># the report (router → summary/vector)</span>\nenhanced_tools.extend(brave_tools)        <span class="d"># the web</span>\nenhanced_tools.extend(arxiv_tools)        <span class="d"># research papers</span>\n\nenhanced_agent = AgentWorkflow.from_tools_or_functions(\n    tools_or_functions=enhanced_tools,\n    llm=Settings.llm,\n    system_prompt=<span class="a">"""You are an AI research assistant with access to:\n    1. The McKinsey 2025 State of AI report\n    2. Web search capabilities\n    3. ArXiv research paper search\n    …combine insights from the report with recent research and web findings."""</span>)\n\n<span class="o">await</span> enhanced_agent.run(<span class="a">"Who is Lareina Yee in the McKinsey document… then\n1. search the web with Brave… 2. search ArXiv… 3. combine into a profile"</span>)';

/* ---------- interview ---------- */
const QA = [
  ["What is RAG?", "Retrieval-Augmented Generation: embed document chunks, retrieve those most similar to the question, add their text to the prompt, and let the LLM answer from them.", "Also called grounded generation; reduces hallucination."],
  ["Why not just put all documents in the context window?", "Limited windows, cost per token on every query, and models struggle to find the relevant part in huge contexts (needle in a haystack).", ""],
  ["What is an embedding?", "A vector of numbers representing the meaning of text, produced by an embedding model, so that similar meanings are close together.", "Compared with cosine similarity or dot product."],
  ["What does the LLM actually receive in RAG?", "The retrieved chunks' text plus the question. Embeddings are only used to find the chunks.", ""],
  ["How do you choose chunk size?", "It depends on the data: smaller chunks give precise retrieval but less context; larger give more context but more noise. Consider sentence/paragraph, semantic or hybrid chunking, and test retrieval quality.", ""],
  ["What is a vector database / FAISS for?", "Storing many vectors and finding nearest neighbours fast using approximate indexes instead of comparing against every vector.", ""],
  ["RAG vs fine-tuning?", "RAG: update knowledge by updating the index; cite sources; pay a retrieval step per query. Fine-tuning: change weights; good for behaviour/style; costly to update.", ""],
  ["What are plain RAG's limitations?", "Retrieve once, generate once: no retry if context is insufficient, no planning, no external tools.", ""],
  ["What is agentic RAG?", "An agent whose tools include a retriever/query engine, so it can decide when to retrieve, retrieve repeatedly, use other tools, and check relevance before answering.", ""],
  ["What does a RouterQueryEngine do?", "Uses an LLM selector to choose which query engine (e.g. summary vs vector) should answer a query, based on their descriptions.", ""],
  ["How do you debug a RAG answer?", "Inspect source nodes / retriever spans: were the right chunks retrieved, with what scores? Then check whether the answer is faithful to them.", "Tools: Arize Phoenix, Langfuse."]
];
$("#qaList").innerHTML = QA.map(([q2, s, l]) => `<details class="qa"><summary>${esc(q2)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["RAG", "Retrieval-Augmented Generation."],
  ["Grounded generation", "Answering from supplied source text."],
  ["Embedding model", "Turns text into meaning vectors."],
  ["Cosine similarity", "How aligned two vectors are (1 = same direction)."],
  ["Chunk / node", "A piece of a document that's embedded and retrieved."],
  ["Chunking strategy", "How documents are split: page, paragraph, sentence, semantic, hybrid."],
  ["Vector database", "Stores vectors and supports similarity search."],
  ["FAISS", "Meta's library for fast vector similarity search."],
  ["Top-k", "How many chunks to retrieve."],
  ["Parsing", "Converting files (PDF, slides, images) into text."],
  ["Docling", "An open-source parser for complex documents."],
  ["LlamaIndex", "Framework for RAG and agents."],
  ["SimpleDirectoryReader", "LlamaIndex file loader."],
  ["SentenceSplitter", "LlamaIndex chunker that respects sentence boundaries."],
  ["VectorStoreIndex", "Index for similarity search over chunks."],
  ["SummaryIndex", "Index that reads all chunks to summarize."],
  ["Query engine", "Object that takes a question and returns an answer from an index."],
  ["QueryEngineTool", "Wraps a query engine as an agent tool."],
  ["RouterQueryEngine", "Picks which query engine should answer."],
  ["AgentWorkflow", "LlamaIndex's agent runner."],
  ["LlamaHub", "Community collection of LlamaIndex tools and loaders."],
  ["MTEB", "Massive Text Embedding Benchmark leaderboard."],
  ["Arize Phoenix", "Open-source LLM tracing and evaluation tool."],
  ["Structured RAG", "Querying structured data (e.g. via generated SQL) instead of embeddings."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
