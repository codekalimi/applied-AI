window.NOTES = {
brand: "Lesson 04 · Context engineering",
footer: "A visual explanation of Day 5 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recording and the whiteboard notes.",
hero: {
 h1: "The context window is the only thing the model can see. Day 5 finishes advanced RAG (re-ranking, query decomposition, hierarchical and RAPTOR RAG, vectorless RAG), then treats the context itself as something to engineer.",
 lead: "Day 5 completes the RAG toolbox: the <b>fusion → re-rank → generate</b> pipeline, <b>agentic RAG</b> with <b>query decomposition</b>, <b>HyDE</b> examples, <b>hierarchical/clustered RAG</b>, <b>RAPTOR</b> (a tree of summaries) and <b>vectorless RAG</b> like PageIndex (no embeddings, LLM reasoning over a book-like index). Then <b>context engineering</b>: what goes into the window (system prompt, history, tool outputs, retrieved context, the current query), how models attend to it (<b>primacy</b>, <b>recency</b>, <b>lost in the middle</b>), six common context patterns, and five strategies: <b>expansion, compression, selection, pruning, ordering</b>.",
 three: "Retrieval decides which information is available; context engineering decides what the model actually reads, in what order, within a token budget. Models pay most attention to the beginning and end of the context, so place instructions first and the question last, and keep the middle lean. Expand when context is missing, compress or prune when it's bloated, select what's relevant and order it deliberately.",
 stations: [["pipeline", "Fuse → re-rank", "Cross-encoder before the LLM"], ["decompose", "Agentic RAG", "Query decomposition"], ["tree", "Hierarchical + RAPTOR", "Summaries of summaries"], ["vectorless", "Vectorless RAG", "PageIndex"], ["what", "What's in the context", "Five ingredients"], ["attention", "Lost in the middle", "Primacy + recency", 1], ["patterns", "Context patterns", "Static → full agent"], ["strategies", "Five strategies", "Expand, compress, select, prune, order", 1]]
},
sections: [
{id: "pipeline", nav: "Re-ranking", part: "Advanced retrieval pipeline", h2: "Several retrievers, fused with RRF, then re-ranked by a cross-encoder before the LLM writes",
 html: `<div class="two"><div>
 <div class="flowbox"><span class="n">user query</span><span class="a">→</span><span class="n">retriever 1</span><span class="n">retriever 2</span><span class="n">retriever 3</span><span class="a">→</span><span class="n o">1 · fusion (RRF)</span><span class="a">→</span><span class="n o">2 · re-rank (cross-encoder)</span><span class="a">→</span><span class="n">LLM generation</span></div>
 <ul class="clean"><li><b>Fusion</b> merges ranked lists cheaply, without going back to the stores and without an LLM call.</li><li><b>Re-ranking</b> runs a slower, more accurate model (a cross-encoder reads the query and each candidate together) on the fused shortlist, and keeps the top few.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a talent show's two rounds</h4><p>Several judges each send their favourite acts to the next round (fusion). In the final, a panel watches every shortlisted act carefully side by side (re-ranking) and picks the top five for the show.</p></div>
 </div></div>`},
{id: "decompose", nav: "Agentic + decomposition", part: "Agentic RAG and query decomposition", h2: "An agent with retrieval tools can split one complex question into several simpler searches",
 html: `<div class="two"><div>
 <p>In agentic RAG the agent's LLM gets the system prompt, the user query and a list of retrieval tools (semantic, lexical…), and decides which to call. With <b>query decomposition</b>, a question like "How does billing work, and which errors can it raise in the task flow?" becomes separate searches: billing logic, billing errors, task flow; each retrieved with the best tool, then combined.</p>
 <h4>HyDE examples from class</h4><ul class="clean"><li>"Explain search algo?" → the LLM writes a hypothetical "Binary search… here's code and examples" text, which is used for retrieval.</li><li>"Explain how auth works" → a hypothetical answer mentioning JWT and sessions retrieves the real auth code better than the bare question.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a wedding checklist</h4><p>"Plan the wedding" is too big to act on. Split it into venue, caterer, decorator and invitations, give each to the right person, and combine the results.</p></div>
 <div class="card bad"><h4>Cost</h4><p>Each decomposition and each extra search is more latency and tokens; use it for genuinely compound questions.</p></div>
 </div></div>`},
{id: "tree", nav: "Hierarchical + RAPTOR", part: "Hierarchical RAG and RAPTOR", h2: "Group and summarise the corpus so retrieval can start broad and zoom in",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Hierarchical / clustered RAG</b>: documents are grouped by topic (auth, orders, products). Search first finds the right group, then the right documents inside it, which avoids mixing near-identical names across modules.</li><li><b>RAPTOR</b>: cluster chunks, write a summary for each cluster, then summarise the summaries, building a tree. A query can match a high-level summary ("how does the order system work?") or a leaf chunk ("what does cancel_order return?"). Stored as a tree, it fits naturally in a graph DB.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a textbook's contents, chapter summaries and pages</h4><p>For "what is this book about?" you read the back cover; for a chapter's idea, its summary; for a formula, the exact page. RAPTOR builds those summary layers automatically.</p></div>
 <div class="card"><h4>Trade-off</h4><p>Many LLM summarisation calls at indexing time, and summaries go stale when data changes; worth it for large corpora with both broad and detailed questions.</p></div>
 </div></div>`},
{id: "vectorless", nav: "Vectorless RAG", part: "Vectorless RAG: PageIndex", h2: "No embeddings, no similarity search: an LLM navigates a book-like index",
 html: `<div class="two"><div>
 <p><b>Vectorless RAG</b> approaches such as <b>PageIndex</b> build a table-of-contents-style tree of a long document (sections, sub-sections, pages). At question time an LLM <b>reasons</b> over that index ("the answer is probably in section 4.2"), opens those pages and reads them, the way a person uses a book's index.</p>
 <ul class="clean"><li>No semantic similarity scores.</li><li>No embeddings or vector DB.</li><li>LLM reasoning chooses where to look.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a lawyer with a statute book</h4><p>She doesn't flip through every page looking for similar words; she reads the contents, reasons "this is a tenancy issue, see chapter 7", and goes straight there.</p></div>
 <div class="card"><h4>When it fits</h4><p>Long, well-structured documents (reports, manuals, regulations) where structure matters more than similarity; costs more LLM calls per question.</p></div>
 </div></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Clarifications from the Day 5 session",
 html: `<div class="grid2">
 <div class="card"><h4>Why fuse before re-ranking?</h4><p>Re-ranking everything directly means sending far more documents through the expensive model (and potentially into context). RRF is "pure maths": no LLM, no re-reading documents, so it cheaply trims the list first.</p></div>
 <div class="card"><h4>What makes RAG "agentic"</h4><p>"Whenever we use another LLM call to make a decision (which DB to use, when, how, or even to generate the query itself), it is called agentic RAG." In the demo, the outer agent (senior-engineer prompt) calls a retrieval tool whose inner router agent chooses semantic or lexical search.</p></div>
 <div class="card"><h4>HyDE's guess is never the answer</h4><p>The hypothetical document only identifies a <b>neighbourhood</b> in embedding space; "the answer is framed from real documents only". The HyDE paper reports gains with standard metrics like recall@1k and nDCG@10: evaluation again.</p></div>
 <div class="card"><h4>RAPTOR vs PageIndex</h4><p>RAPTOR <b>clusters similar chunks</b> and summarises them bottom-up. PageIndex follows the <b>document's own structure</b> (root = project summary, then sections), and the LLM reasons down the tree: "reasoning-based retrieval", like walking a B+ tree instead of scanning every row.</p></div>
 <div class="card"><h4>When users write vague queries</h4><p>Don't keep asking them to rephrase: rewrite or expand the query, or use HyDE, so the system performs well with real users' short questions.</p></div>
 <div class="card"><h4>Selection vs compression</h4><p>Choosing 10 of 100 candidate chunks is <b>selection</b> (nothing is rewritten). Summarising old turns is <b>compression</b>. Both save tokens, in different ways.</p></div>
 </div>`},
{id: "what", nav: "Context contents", part: "Context engineering: what's in the window", h2: "Tokens cost money and space is limited, so decide what to read, how to structure it, and how to budget it",
 html: `<div class="two"><div>
 <p>Prompt engineering became <b>context engineering</b>: designing everything the model sees for each call. Concerns from the whiteboard: tokens and money are limited; what to read; how to structure it; the architecture; evaluation; <b>token budgeting</b>; memory (short- and long-term).</p>
 <h4>The five ingredients of context</h4><ol class="steps"><li><b>System prompt</b>: role, rules, format.</li><li><b>Conversation history / memory</b>.</li><li><b>Tool outputs</b>.</li><li><b>Retrieved context</b> (RAG chunks).</li><li><b>The current user query</b>.</li></ol>
 </div><div>
 <div class="analogy"><h4>Analogy: packing a cabin bag</h4><p>A strict 7 kg limit. You choose what goes in (selection), roll clothes tight (compression), leave out duplicates (pruning), and put what you need first on top (ordering).</p></div>
 <div class="card"><h4>Short-term vs long-term memory</h4><p><b>Short-term</b>: this chat or session. <b>Long-term</b>: across sessions, like user preferences. Both compete for the same token budget (lesson 05).</p></div>
 </div></div>`},
{id: "attention", nav: "Lost in the middle", part: "How models read long context", h2: "Beginning and end get attention; the middle gets lost",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Primacy effect</b>: the beginning of the context is attended strongly, partly because training data is usually structured with instructions and key information first.</li><li><b>Recency effect</b>: the end is strong too; the model has just read it.</li><li><b>Lost in the middle</b>: facts buried in the middle of a long context are used less reliably.</li></ul>
 <p>Practical rule: <b>instructions at the start, the question at the end, the most relevant retrieved chunks near the edges</b>, and keep the middle as short as you can.</p>
 </div><div data-w="attn"></div></div>`},
{id: "patterns", nav: "Context patterns", part: "Six context patterns", h2: "From a static prompt to a full agent context, each pattern adds an ingredient",
 html: `<div data-w="pat"></div>`},
{id: "strategies", nav: "Strategies", part: "Five context strategies", h2: "Expand, compress, select, prune, order",
 html: `<div data-w="strat"></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: preparing a minister's briefing file</h4><p>An aide adds missing background (expansion), turns 40-page reports into one-page summaries (compression), includes only what's relevant to tomorrow's meeting (selection), removes outdated memos (pruning), and puts the key decision on page one (ordering).</p></div>`}
],
widgets: {
 attn: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Where should the key fact go?</h4><label class="field"><span>Position of the key fact in a long context: <b id="ap">50</b>%</span><input type="range" id="api" min="0" max="100" value="50"></label><div class="ctx" id="aout"></div><p class="small muted" id="amsg" style="margin:6px 0 0"></p>`;
  const draw = () => { const p = +el.querySelector("#api").value; el.querySelector("#ap").textContent = p;
   const use = 0.55 + 0.4 * Math.pow(Math.abs(p - 50) / 50, 1.3);
   el.querySelector("#aout").innerHTML = `<div class="ctxrow"><span>Chance the model uses it</span><div class="t"><i class="${use < 0.7 ? "o" : ""}" style="width:${use * 100}%"></i></div><span class="v">${Math.round(use * 100)}%</span></div>`;
   el.querySelector("#amsg").textContent = p < 15 ? "Beginning: primacy effect, strongly attended." : p > 85 ? "End: recency effect, strongly attended." : p > 35 && p < 65 ? "Middle: lost-in-the-middle zone. Move it to an edge or shorten the context." : "Getting weaker towards the middle."; };
  el.querySelector("#api").addEventListener("input", draw); draw(); }},
 pat: {type: "steps", title: "Context patterns (from the whiteboard)", items: [
  ["Static", "<p><b>System prompt + user query</b>. A simple assistant with no memory.</p>"],
  ["Conversational", "<p><b>System prompt + conversation history (memory) + user query</b>. A chatbot that remembers the chat.</p>"],
  ["RAG", "<p><b>System prompt + retrieved chunks + user query</b>. Answers grounded in documents.</p>"],
  ["RAG + memory", "<p><b>System prompt + memory + retrieved chunks + user query</b>. A document assistant that remembers the conversation.</p>"],
  ["Tools", "<p><b>System prompt + tool outputs + current query</b>, with tools like calendar, stock API, Gmail, Slack, GitHub.</p>"],
  ["Full agent", "<p><b>System prompt + retrieved docs + memory + tool outputs + user query</b>. Everything competes for the budget, so the strategies below matter most here.</p>"]]},
 strat: {type: "tabs", title: "The five strategies", items: [
  ["Expansion", "<h4>Context expansion</h4><p>Add what's missing: retrieve more, add definitions, include neighbouring chunks (the parent function of a matched line), or ask a clarifying question.</p>", ''],
  ["Compression", "<h4>Context compression</h4><p>Keep meaning, cut tokens: <b>summarise</b> old conversation turns, condense long tool outputs, strip boilerplate.</p>", 'turns 1–20 (6,000 tokens) → summary (300 tokens)\nlast 4 turns kept verbatim'],
  ["Selection", "<h4>Context selection</h4><p>Choose only what's relevant to this query: top-k retrieval, relevant memories, the right tool results.</p>", ''],
  ["Pruning", "<h4>Context pruning</h4><p>Remove what hurts: <b>deduplication</b>, stale or old items, irrelevant results, failed tool attempts.</p>", ''],
  ["Ordering", "<h4>Context ordering</h4><p>Place for attention: system instructions first, most relevant evidence near the edges, the user question last.</p>", '[system prompt]\n[most relevant chunk]\n[other context …]\n[second most relevant chunk]\n[user question]']]}
},
oneline: "Advanced RAG fuses retrievers with RRF and re-ranks with a cross-encoder, decomposes compound queries, and can use hierarchical, RAPTOR or vectorless (PageIndex) retrieval; context engineering then manages the five ingredients of the window (system prompt, memory, tool outputs, retrieved context, query) within a token budget, using expansion, compression, selection, pruning and ordering, with instructions first and the question last to avoid lost-in-the-middle.",
qa: [
 ["What's the order of fusion and re-ranking?", "Retrieve from several sources, fuse with RRF (cheap, no LLM), then re-rank the shortlist with a cross-encoder or LLM, then generate.", ""],
 ["What is query decomposition?", "Splitting a compound question into simpler sub-queries, retrieving for each (possibly with different tools), then combining.", ""],
 ["What is RAPTOR?", "A tree built by clustering chunks and recursively summarising them, so retrieval can match at different levels of abstraction.", ""],
 ["What is vectorless RAG?", "Retrieval without embeddings: an LLM reasons over a document's structured index (e.g. PageIndex) to choose sections to read.", ""],
 ["What is context engineering?", "Designing everything the model sees per call (instructions, memory, tool outputs, retrieved data, query) within a token budget.", ""],
 ["What is 'lost in the middle'?", "Models use information at the start and end of a long context more reliably than information in the middle.", "Primacy and recency effects."],
 ["Name the five context strategies.", "Expansion, compression, selection, pruning and ordering.", ""],
 ["How would you order a RAG prompt?", "System instructions first, most relevant chunks near the edges, other context in the middle, user question last.", ""],
 ["What's in a full agent context?", "System prompt, retrieved docs, memory, tool outputs and the current user query.", ""],
 ["Short-term vs long-term memory?", "Short-term covers the current session; long-term persists across sessions, like preferences.", ""],
 ["What's token budgeting?", "Allocating a maximum number of tokens to each context ingredient so cost and quality stay under control.", ""]
],
gloss: [
 ["Re-ranking", "Reordering retrieved candidates with a more accurate model."],
 ["Cross-encoder", "Model scoring query and document together."],
 ["Query decomposition", "Splitting a complex question into simpler sub-queries."],
 ["Hierarchical RAG", "Retrieving first by topic group, then within it."],
 ["RAPTOR", "Recursive clustering and summarisation into a retrieval tree."],
 ["Vectorless RAG", "Retrieval by LLM reasoning over a structured index, without embeddings."],
 ["PageIndex", "A vectorless, table-of-contents-style retrieval approach."],
 ["Context engineering", "Designing what goes into the model's context window."],
 ["Token budgeting", "Allocating token limits to each context part."],
 ["Primacy effect", "Strong attention to the beginning of the context."],
 ["Recency effect", "Strong attention to the end of the context."],
 ["Lost in the middle", "Weaker use of information in the middle of long contexts."],
 ["Context compression", "Summarising or condensing context to save tokens."],
 ["Context pruning", "Removing duplicate, stale or irrelevant context."],
 ["Context ordering", "Placing context pieces for best attention."]
]
};
