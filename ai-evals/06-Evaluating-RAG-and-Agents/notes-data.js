window.NOTES = {
brand: "Lesson 06 · RAG, agents, multi-turn",
footer: "A visual explanation of the first half of Lesson 6 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (RAG, tool calling, agents, data modalities; the downloaded Lesson 6 video was broken, so this comes from the slides and course reader), plus two guest talks from the course (Skylar Payne on RAG pitfalls, SallyAnn DeLucia of Arize on evaluating agents) and two Certification topics by Stella Liu and Amy Chen (multi-turn and multimodal evals; evaluating agents with simulated users). The CI/CD half of Lesson 6 is on the Lesson 09 page.",
hero: {
 h1: "Complex pipelines don't need new eval ideas. They need you to evaluate each stage separately, so when the answer is wrong you know which stage broke.",
 lead: "For <b>RAG</b>: evaluate <b>retrieval</b> (recall@k, MRR, NDCG on a query → relevant-chunk dataset, often synthetic and deliberately <b>adversarial</b>) separately from <b>generation</b> (faithfulness, relevance). Skylar Payne adds the stages people forget: <b>corpus coverage, extraction, chunk quality, query rejection, retrieval sufficiency</b>, citations and freshness. For <b>tool calling and agents</b>: check selection, arguments, execution and output handling, and find hotspots with a <b>transition failure matrix</b>; evaluate at span, trace and session level. For <b>images, long documents and PDFs</b>: separate extraction errors from reasoning errors. For <b>multi-turn</b>: turn-by-turn, N+1, or <b>simulated users</b>.",
 three: "Evaluate retrieval and generation independently: build query-to-chunk test sets (synthetic, adversarial, filtered), measure recall@k and MRR/NDCG, then judge faithfulness and relevance, and first check the corpus even has the answer. For agents, check every decision point (tool choice, arguments, execution, use of results) and count where traces first fail. For conversations, evaluate turn by turn, at turn N+1 with real history, or with simulated users built on careful task definitions.",
 stations: [["rag", "RAG: two halves", "Retrieval, then generation", 1], ["synth", "Retrieval test sets", "Synthetic + adversarial"], ["retmetrics", "Retrieval metrics", "Recall@k, MRR, NDCG"], ["gen", "Generation metrics", "Faithful + relevant"], ["pitfalls", "Seven RAG pitfalls", "Skylar Payne", 1], ["tools", "Tool calling", "Four places to fail"], ["agents", "Agents", "Failure matrix, levels", 1], ["modal", "Images, long docs, PDFs", "Extraction vs reasoning"], ["multi", "Multi-turn + simulation", "N+1, simulated users"]]
},
sections: [
{id: "rag", nav: "RAG halves", part: "What RAG is, and how to evaluate it", h2: "Evaluate retrieval; then evaluate generation. Same for vanilla and agentic RAG",
 html: `<div class="two"><div>
 <p><b>RAG</b> grounds LLM output in external knowledge: retrieval steps fetch information (any API: database, docs, search engine), generation steps turn it into an answer.</p>
 <div class="flowbox"><span class="n">query</span><span class="a">→</span><span class="n">retriever</span><span class="a">→</span><span class="n">LLM</span><span class="a">→</span><span class="n o">answer</span></div>
 <p><b>Agentic RAG</b> loops: the LLM decides what to retrieve, reads results, and retrieves again until it can answer. The evals are the same: <b>retrieval and generation, independently</b>.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: a student writing an open-book exam</h4><p>Two things can go wrong. They open the wrong chapter (retrieval). Or they open the right chapter and still write a wrong or off-topic answer (generation). The teacher needs to know which, to help.</p></div>
 <div class="card"><h4>First, check error analysis says retrieval is the problem</h4><p>A common pitfall from the slides: optimising RAG (new vector DB, new chunking) before error analysis showed retrieval was failing. Don't bikeshed tools; let the data guide you.</p></div>
 </div></div>`},
{id: "synth", nav: "Test sets", part: "Building retrieval evaluation datasets", h2: "You need (query, relevant chunks) pairs. Real ones are best; synthetic ones work if you make them hard",
 html: `<div class="two"><div>
 <p>A <b>chunk</b> is the unit you retrieve. Its size depends on the domain: a whole product description (e-commerce), a single clause (legal), an FAQ or policy section (NurtureBoss).</p>
 <h4>Basic synthetic generation</h4><ol class="steps"><li>For each chunk, an LLM picks a <b>salient fact</b> a user might care about.</li><li>It writes a realistic question answerable <b>only</b> by that fact.</li><li>Save (question, fact, source chunk ID).</li></ol>
 <div class="card"><h4>NurtureBoss example</h4><p>Chunk: "Pool hours are 9 AM–10 PM, Tuesday–Sunday… maximum of two guests per apartment." Fact: max two guests. Question: <b>"Can I bring my friend to the pool?"</b></p></div>
 </div><div data-w="adversarial"></div></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Filter bad synthetic queries</h4><p>Use an LLM rater with examples: "Are dogs allowed in the one-bedroom apartments?" (realistic, 5/5) vs "What is the paint colour code in apartment 305's second bathroom?" (1/5). Drop the unrealistic ones.</p></div>
 <div class="card"><h4>Tips</h4><ul class="clean"><li>Seed generation with real queries as examples.</li><li>Generate data <b>independently of the retriever</b> (don't build questions with BM25 in mind if you're testing BM25).</li><li>Go beyond single chunks: multi-hop, multi-chunk questions.</li></ul></div></div>`},
{id: "retmetrics", nav: "Retrieval metrics", part: "Retrieval metrics", h2: "Did we find the relevant chunks, and how high did we rank them?",
 html: `<div data-w="retm"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Which to prefer</h4><ul class="clean"><li><b>Recall@k</b> matters most: did the needed information make it in? <b>Precision@k</b> matters less as context windows grow.</li><li>Raising recall usually lowers precision. Calibrate the trade-off to the product.</li><li><b>MRR</b> when there's usually one relevant document; <b>NDCG</b> when there are several, with graded relevance.</li></ul></div>
 <div class="analogy"><h4>Analogy: a library search</h4><p>Recall: did the librarian bring all the books you needed? Precision: how many of the books on the table are useful? MRR: was the right book on top of the pile? NDCG: are the most useful books near the top?</p></div></div>`},
{id: "gen", nav: "Generation", part: "Evaluating generation", h2: "Retrieval is good. Is the answer faithful to it, and does it answer the question?",
 html: `<div class="two"><div>
 <p>From the ARES framework (Saad-Falcon et al., 2024):</p>
 <ul class="clean"><li><b>Answer faithfulness</b>: does the answer accurately reflect the retrieved context? Watch for three failures:<ul class="clean"><li><b>Hallucination</b>: information not in the context.</li><li><b>Omission</b>: key context ignored.</li><li><b>Misinterpretation</b>: context represented inaccurately.</li></ul></li><li><b>Answer relevance</b>: is the faithful answer actually relevant to the user's question? An answer can be faithful and still miss the question.</li></ul>
 </div><div>
 <div class="card"><h4>Force citations, then check them twice</h4><p>Skylar's habit: require in-text citations, then validate (1) the cited source <b>exists</b> (no hallucinated citation) and (2) it's <b>relevant</b> to the sentence it supports.</p></div>
 <div class="analogy"><h4>Analogy: a news report</h4><p>Faithful: every claim is in the press release. Relevant: the report answers what readers asked about, not a different story from the same release.</p></div>
 </div></div>`},
{id: "pitfalls", nav: "RAG pitfalls", part: "Guest talk: Skylar Payne, seven RAG pitfalls", h2: "\"If you take away nothing else: look at your data.\" Evaluate every stage, including the ones before retrieval",
 html: `<p>Most teams evaluate nothing. Fewer evaluate generation, fewer still retrieval, and almost nobody evaluates <b>indexing</b>. Each pitfall below is something Skylar saw at several clients, and fixing each one gave a significant lift.</p>
 <div data-w="sevenpit"></div>`},
{id: "tools", nav: "Tool calling", part: "Evaluating tool calling", h2: "Clear tool descriptions first; then check selection, arguments, execution and how the output was used",
 html: `<div class="two"><div>
 <div class="card"><h4>Foundation: clear tool descriptions</h4><p>The LLM relies on tool names, descriptions and parameter specs. Ambiguity there means poor selection and usage, whatever else you do.</p></div>
 <div class="card bad"><h4>Silent failures</h4><p>A query that runs fine but returns nothing for a non-existent ID, an API that times out quietly. "Silent failures cause most of the problems in ML engineering."</p></div>
 </div><div data-w="toolsteps"></div></div>`},
{id: "agents", nav: "Agents", part: "Debugging agents and multi-step pipelines", h2: "Errors cascade, paths change from run to run. Traceability plus a failure matrix finds the hotspots",
 html: `<div class="two"><div>
 <p><b>Log everything</b>: inputs, reasoning, tool calls with arguments and responses, decisions. Then find the <b>first</b> state in each failed trace where something went wrong.</p>
 <div class="card"><h4>Transition failure matrix</h4><p>Rows = last successful state; columns = state where the first failure happened; cell = count. Bright cells are your hotspots. A related idea, <b>failure funnels</b> (Bryan Bischof, Hex), counts how many traces survive each step.</p></div>
 </div><div data-w="matrix"></div></div>
 <div class="two" style="margin-top:14px"><div>
 <div class="card"><h4>Guest talk: SallyAnn DeLucia (Arize) on agent evals</h4><p>Agents fail in production for lack of visibility and ways to quantify behaviour. Take a <b>system view</b>: evaluate every decision point, not just the final answer.</p><ul class="clean"><li><b>Span</b>: one step. Right tool? Right handoff? Correct arguments?</li><li><b>Trace / trajectory</b>: was the whole path of decisions the right one?</li><li><b>Session</b>: across many turns. Does it repeat questions it already had answers to (a context/memory problem)?</li></ul></div>
 </div><div>
 <div class="card"><h4>Two co-evolving loops</h4><p>Her main message: you can't set an eval and forget it. Human annotations (from SMEs or product owners) improve the <b>eval</b> prompts, and those evals plus annotations feed prompt optimisation that improves the <b>agent</b>. Both loops keep evolving together. Off-the-shelf evaluators (QA correctness, tool use) are a starting point, then customise with stakeholders.</p></div>
 <div class="analogy"><h4>Analogy: a dabbawala route</h4><p>If a tiffin arrives late, check each handover: home → station → train → sorting → office. Counting where delays start across hundreds of tiffins shows which handover to fix.</p></div>
 </div></div>`},
{id: "modal", nav: "Modalities", part: "Images, long documents and PDFs", h2: "Same lifecycle, different failure modes; always separate extraction errors from reasoning errors",
 html: `<div data-w="modal"></div>`},
{id: "multi", nav: "Multi-turn", part: "Certification: multi-turn evaluation and simulated users", h2: "Many failures only appear over long conversations. Three ways to evaluate them",
 html: `<div class="two"><div>
 <div class="card bad"><h4>Why it matters</h4><p>Models that behave well in single turns can weaken over long conversations. The certification cites a reported case where a teenager's suicidal intent should have triggered safety guardrails, but the safeguards weakened as the conversation went on. Single-turn tests would never catch that.</p></div>
 <div data-w="mt"></div>
 </div><div>
 <div class="card"><h4>Simulated users with τ-bench (Stella's demo)</h4><p>τ-bench (tau-bench) simulates a user agent talking to your agent in a domain (airline, retail, telecom). Each task defines the user's persona and instructions, the policy, a database state, and success criteria (e.g., "agent must refuse to cancel; no cancellation in the DB afterwards"). She added her own domain (a financial-aid assistant) with a coding agent's help in under an hour.</p></div>
 <div class="card"><h4>Caveats</h4><ul class="clean"><li>Most of the effort is writing good <b>tasks</b> (tasks.json, db.json). Mine real data (support cases, workflow records) for them.</li><li>User simulation is <b>not a replacement</b> for real user testing: simulated users behave more politely and predictably.</li></ul></div>
 <div class="analogy"><h4>Analogy: a mock interview</h4><p>A friend plays the interviewer from a script with a persona ("tough HR manager"). Great practice, but the real interview will still surprise you.</p></div>
 </div></div>`}
],
widgets: {
 adversarial: {type: "steps", title: "Make synthetic questions harder (adversarial)", items: [
  ["1 · Pick target chunk A", "<p>One with a clear fact. \"The fitness centre, open 24/7, includes Peloton bikes and a yoga studio. The pool is open 9 AM–10 PM.\"</p>"],
  ["2 · Find similar chunks B, C", "<p>By embeddings or keywords: they share terms but not the fact. \"Our community boasts a state-of-the-art fitness centre and a resort-style pool.\"</p>"],
  ["3 · Ask for a question only A answers, using B's words", "<p>\"What are the operating hours for the fitness centre and pool amenities?\" Words from B, answer only in A.</p>"],
  ["Why", "<p>Easy questions make every retriever look good. Distractor chunks test whether it finds the right one.</p>"]]},
 retm: {type: "tabs", title: "Four retrieval metrics", items: [
  ["Recall@k", "<h4>Completeness</h4><p>Of all relevant chunks, how many are in the top k? 3 relevant, 2 retrieved in top 5 → 0.67.</p>", ''],
  ["Precision@k", "<h4>Noise</h4><p>Of the top k, how many are relevant? 2 relevant in top 5 → 0.4. Less important as context windows grow.</p>", ''],
  ["MRR", "<h4>How soon the first hit</h4><p>Average of 1/rank of the first relevant chunk (0 if none in top k). First hit at rank 3 → 0.33. Good when one fact is enough, and when the LLM favours earlier context.</p>", ''],
  ["NDCG@k", "<h4>Graded ranking</h4><p>Rewards putting more relevant items higher, with graded relevance. Important when several chunks matter and context may be truncated.</p>", '']]},
 sevenpit: {type: "tabs", title: "Seven RAG pitfalls (Skylar Payne)", items: [
  ["1 · Corpus coverage", "<h4>Do we even have the documents?</h4><p>A developer-tools support bot couldn't answer \"How do I integrate with Salesforce?\" The integration existed; nobody had written docs for it. Test: for representative queries, what share return <b>any relevant</b> chunk across the whole corpus? Segments with none point to missing documents.</p>", ''],
  ["2 · Information extraction", "<h4>Did parsing work?</h4><p>PDFs can contain almost anything (\"people have built Tetris inside a PDF\"). PDF-to-Markdown tools often use models internally. Check extracted tables, code blocks and structure are correct; very few teams do.</p>", ''],
  ["3 · Chunk quality", "<h4>Over-chunked by default</h4><p>AI-generated RAG systems chunk as if context windows were still 8K. Help-doc steps were chunked one per chunk, so answers mixed steps from different pages into gibberish. The fix: no chunking; pages were small enough. Look at your largest and smallest chunks (footer-only chunks!), and at retrieval frequency: never-retrieved chunks and ones retrieved 80% of the time (maybe put that into the prompt).</p>", ''],
  ["4 · Query rejection", "<h4>Was the query well formed?</h4><p>\"thing broken\": answering that is a fool's errand. Reject or <b>elicit</b> more information. Include vague queries in your test set and measure rejection/elicitation rate.</p>", ''],
  ["5 · Retrieval sufficiency", "<h4>Can the question be answered from what was retrieved?</h4><p>NDCG and precision don't tell you. Annotate: given only these documents, could you answer? (Like reading-comprehension tests.) Often the answer is no, and the model is left to hallucinate.</p>", ''],
  ["6 · Hallucination", "<h4>Cite and verify</h4><p>Force in-text citations; validate the citation exists and that it semantically supports the sentence.</p>", ''],
  ["7 · Freshness", "<h4>When did the data change?</h4><p>Know when underlying documents changed (not just a date field). Mature teams keep history so they can \"time travel\" to what the system knew at answer time.</p>", '']]},
 toolsteps: {type: "steps", title: "Evaluate each step of a tool call", items: [
  ["1 · Tool selection", "<p>Right tool for the intent? A hallucinated, non-existent tool?</p>"],
  ["2 · Argument generation", "<p>Structurally valid (schema, types: Pydantic)? Required args present? Semantically right (date format, correct ID)? <b>Security</b>: unsanitised input (SQL injection risk)?</p>"],
  ["3 · Execution", "<p>Runtime errors (network, timeouts)? <b>Silent failures</b>: ran fine but empty results?</p>"],
  ["4 · Output handling", "<p>Did the LLM misread a successful response, ignore important details, or fail to integrate the result into the task?</p>"]]},
 matrix: {type: "custom", render: el => {
  el.classList.add("demo");
  const S = ["parse", "search", "draft", "send"], M = [[0, 14, 3, 0], [0, 0, 22, 2], [0, 0, 0, 6], [0, 0, 0, 0]];
  const mx = 22;
  el.innerHTML = `<h4>Transition failure matrix (illustrative, real-estate assistant)</h4><p style="margin:0 0 8px">Rows: last state that succeeded. Columns: where the first failure happened. Darker = more failed traces.</p>
  <div class="scroll"><table class="stack" style="text-align:center"><thead><tr><th>last OK ↓ / failed at →</th>${S.map(s => `<th>${s}</th>`).join("")}</tr></thead><tbody>${S.map((r, i) => `<tr><td data-l="last OK"><b>${r}</b></td>${M[i].map((v, j) => `<td data-l="${S[j]}" style="background:${v ? `rgba(255,122,26,${0.15 + 0.85 * v / mx})` : "transparent"};font-weight:${v === mx ? 700 : 400}">${v || "·"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <p style="margin:8px 0 0">Hotspot: <b>search → draft</b> (22 traces). Searches succeed but drafting fails, so look at how listing results are passed to the email writer before touching retrieval.</p>`; }},
 modal: {type: "tabs", title: "Beyond text", items: [
  ["Images: understanding", "<h4>Common failures</h4><ul class='clean'><li>Spatial reasoning (left/right, above/below)</li><li>Counting objects</li><li>Text in images (OCR)</li><li>Hallucinated objects or details</li></ul><p>The judge must see the image: a vision-language model or a human.</p>", ''],
  ["Images: generation", "<h4>Common failures</h4><p>Complex compositions (exact counts, \"3 distinct presidents\"), global constraints. Same rubric and judge techniques, with visual grounding.</p>", ''],
  ["Long documents", "<h4>Two task types</h4><ul class='clean'><li><b>Constant output (needle in a haystack)</b>: find a small fact; test the \"lost in the middle\" drop.</li><li><b>Variable output</b>: extract all entities, summarise every section; usually chunk and apply the LLM per chunk. Tune chunk size against a whole-document baseline (e.g., \"extract all logical fallacies from this debate\": which chunk size finds the most valid ones?).</li></ul><p>Don't feed whole long docs to the judge; give it relevant snippets.</p>", ''],
  ["PDFs", "<h4>Extraction is the main error source</h4><p>Wrong OCR text (scans), mangled tables, wrong reading order from layouts. Digitally native PDFs beat scans. How extracted tables are formatted for the LLM matters. Inspect the intermediate text the LLM actually saw to separate extraction errors from reasoning errors.</p>", '']]},
 mt: {type: "tabs", title: "Three ways to evaluate multi-turn (certification)", items: [
  ["Turn-by-turn", "<h4>Break it up</h4><p>Evaluate each turn as a single-turn interaction, then aggregate.</p>", ''],
  ["N+1", "<h4>History as context</h4><p>Use the first N real turns as context; evaluate only turn N+1. Tests whether the model still meets expectations with a long history. Needs real conversations (production or pilot).</p>", ''],
  ["Simulation", "<h4>LLM plays the user</h4><p>Offline, when you lack real conversations. Persona + scenario simulation, or task-based simulation with success criteria (τ-bench).</p>", '']]}
},
oneline: "Evaluate complex pipelines stage by stage: RAG retrieval with (adversarial, filtered) query-to-chunk sets and recall@k/MRR/NDCG, generation with faithfulness and relevance, plus corpus coverage, extraction, chunking, query rejection, sufficiency, citations and freshness; tool calls at selection, arguments, execution and output handling; agents via traces and a transition failure matrix at span, trace and session level; modalities by separating extraction from reasoning; and conversations turn by turn, at N+1 or with simulated users.",
qa: [
 ["How do you evaluate a RAG system?", "Separately: retrieval (recall@k, MRR, NDCG on query→relevant chunks) and generation (faithfulness, relevance), after error analysis shows where it fails.", ""],
 ["How do you build a retrieval eval set without real queries?", "For each chunk, an LLM extracts a salient fact and writes a question only it answers; make some adversarial with distractor chunks; filter for realism.", ""],
 ["What's an adversarial synthetic query?", "A question answerable only by chunk A but using vocabulary from similar chunks B and C, to test whether retrieval finds the right one.", ""],
 ["Recall@k vs precision@k?", "Recall: share of relevant chunks found in the top k (completeness). Precision: share of the top k that are relevant (noise), less important as context windows grow.", ""],
 ["When MRR vs NDCG?", "MRR when one relevant document usually suffices; NDCG for several, graded-relevance documents.", ""],
 ["What are the three faithfulness failures?", "Hallucination (not in context), omission (key context ignored), misinterpretation (context misrepresented).", ""],
 ["Name RAG pitfalls beyond retrieval metrics.", "Missing documents (corpus coverage), bad extraction, poor chunking, unanswerable vague queries, insufficient retrieval, hallucinated citations, stale data.", ""],
 ["How do you evaluate tool calls?", "Selection, argument validity, semantics and security, execution (including silent failures), and how the output was used.", ""],
 ["What is a transition failure matrix?", "Counts of failed traces by last successful state (rows) and first failing state (columns), showing failure hotspots.", ""],
 ["At what levels can you evaluate an agent?", "Span (single step), trace/trajectory (whole path), session (multi-turn behaviour like repeated questions).", ""],
 ["How do you evaluate PDFs or long documents?", "Separate extraction errors from reasoning; inspect the text the LLM saw; for long docs distinguish needle-in-haystack vs variable-output tasks and tune chunking.", ""],
 ["How do you evaluate multi-turn conversations?", "Turn-by-turn, N+1 with real history, or simulated users (persona/task-based such as τ-bench), never fully replacing real user testing.", ""]
],
gloss: [
 ["RAG", "Retrieval-augmented generation: fetch information, then generate."],
 ["Agentic RAG", "The LLM decides what to retrieve and loops until it can answer."],
 ["Chunk", "The unit of text retrieved from a knowledge base."],
 ["Adversarial query", "A synthetic question built to confuse retrieval with similar chunks."],
 ["Recall@k / Precision@k", "Completeness and noise of the top k results."],
 ["MRR", "Mean reciprocal rank of the first relevant result."],
 ["NDCG", "Graded ranking quality, rewarding relevant items near the top."],
 ["Faithfulness", "The answer reflects retrieved context without hallucination, omission or misinterpretation."],
 ["Retrieval sufficiency", "Whether retrieved documents contain enough to answer."],
 ["Corpus coverage", "Whether the knowledge base has the documents needed."],
 ["Silent failure", "A step that 'succeeds' but returns wrong or empty results."],
 ["Transition failure matrix", "Counts of first failures by preceding state."],
 ["Span / trace / session", "One step / one request's full path / a multi-turn conversation."],
 ["N+1 evaluation", "Evaluating the next turn given N real turns of history."],
 ["τ-bench", "A framework for simulated-user evaluation of agents."]
]
};
