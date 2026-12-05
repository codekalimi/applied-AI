window.TEACH = {
h1: "\"Our RAG bot gives wrong answers. Where's the bug?\" If your only metric is end-to-end, you can't say. Stage-by-stage evals turn a mystery into a location.",
lead: "I'd teach Lesson 6 as <b>walking down a pipeline with a torch</b>: corpus → extraction → chunks → query → retrieval → sufficiency → generation → citations. Then the same idea for agents: every decision point gets a check, and a failure matrix shows where traces first break.",
memo: {h4: "The questions to memorize", html: "Is the answer even <b>in the corpus</b>?<br>Did <b>retrieval</b> find enough to answer?<br>Did <b>generation</b> stay faithful and on-question?", note: "Evaluate stages independently, upstream first."},
meters: ["Ability to locate failures", "Eval effort"],
nextLabel: "Next stage →",
chips: [["E2E", "End-to-end only"], ["COV", "Corpus coverage"], ["EXT", "Extraction checks"], ["CHK", "Chunk review"], ["RET", "Retrieval metrics"], ["SUF", "Sufficiency"], ["GEN", "Faithful + relevant"], ["AGT", "Agent step checks"]],
ladder: [
 {name: "End-to-end only", add: ["E2E"], q: 12, c: 5, complaint: "30% of answers are wrong. No idea why.", why: "One number for a many-stage system.", fix: "A judge on final answers.", cost: "Low.", measure: "Answer correctness."},
 {name: "Corpus coverage", add: ["COV"], q: 26, c: 10, complaint: "A whole segment of questions has no relevant docs at all.", why: "Missing documentation, not a RAG bug.", fix: "Share of representative queries with any relevant chunk.", cost: "A labelled query set.", measure: "Coverage by segment."},
 {name: "Extraction checks", add: ["EXT"], q: 38, c: 16, complaint: "Tables in PDFs were mangled.", why: "Parser errors upstream.", fix: "Spot-check extracted text, tables, code blocks.", cost: "A few hours.", measure: "Extraction error rate."},
 {name: "Chunk review", add: ["CHK"], q: 50, c: 20, complaint: "Steps from different pages got mixed.", why: "Over-chunking.", fix: "Inspect largest/smallest chunks and retrieval frequency; bigger or no chunks.", cost: "An afternoon.", measure: "Chunk size distribution."},
 {name: "Retrieval metrics", add: ["RET"], q: 64, c: 28, complaint: "Recall@5 0.71 on adversarial queries.", why: "Now measurable.", fix: "Synthetic + adversarial query→chunk set; recall@k, MRR, NDCG.", cost: "Generation + filtering.", measure: "Recall@k, MRR."},
 {name: "Sufficiency", add: ["SUF"], q: 74, c: 32, complaint: "Relevant docs found, but often not enough to answer.", why: "Relevance ≠ sufficiency.", fix: "Annotate 'answerable from these docs?'; later a judge.", cost: "Labelling.", measure: "Sufficiency rate."},
 {name: "Faithful + relevant", add: ["GEN"], q: 86, c: 38, complaint: "Generation failures isolated: omissions on long contexts.", why: "Generation measured separately.", fix: "Faithfulness (hallucination, omission, misinterpretation) + relevance judges; citation checks.", cost: "Judges + validation.", measure: "Faithfulness, relevance."},
 {name: "Agent step checks", add: ["AGT"], q: 94, c: 46, complaint: "Failure matrix shows search → draft is the hotspot.", why: "Where you land for agents.", fix: "Checks at tool selection, args, execution, output use; span/trace/session evals.", cost: "Tracing + checks.", measure: "First-failure counts per transition."}
],
principles: {h2: "Five rules for evaluating complex pipelines", items: [
 ["Upstream first", "Corpus and extraction problems make everything downstream look broken."],
 ["Retrieval and generation separately", "Different failures, different fixes."],
 ["Make test queries hard", "Adversarial and multi-hop questions; filter unrealistic ones."],
 ["Sufficiency, not just relevance", "Can the question actually be answered from what was retrieved?"],
 ["Every agent decision point", "Selection, arguments, execution, output use; find hotspots by first failure."]
]},
extra: [{id: "ragplan", nav: "RAG eval plan", part: "A RAG eval plan on one page", h2: "What to measure at each stage",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Indexing</h4><p>Corpus coverage by query segment; extraction spot checks; chunk size and retrieval-frequency review.</p></div><div class="card"><h4>Query</h4><p>Rejection/elicitation rate on vague queries.</p></div><div class="card"><h4>Retrieval</h4><p>Recall@k and MRR/NDCG on synthetic + adversarial + real queries; sufficiency labels.</p></div><div class="card good"><h4>Generation</h4><p>Faithfulness (hallucination, omission, misinterpretation), relevance, citation existence and support, freshness.</p></div></div>`}],
chooser: {h2: "Where should you look first?", lead: "Tick what you've observed.", qs: [
 ["none", "For some topics, no relevant chunk ever comes back", false], ["pdf", "Your sources are PDFs or scans", false], ["mixed", "Answers mix content from different documents", false], ["vague", "Many queries are short and vague", false], ["halluc", "Answers include facts not in the retrieved text", false], ["agent", "It's an agent with several tools", false]],
 rec: a => { const c = [], w = [];
  if (a.none) { c.push("Corpus coverage"); w.push("The documents may not exist; no retriever can fix that."); }
  if (a.pdf) { c.push("Extraction checks"); w.push("Inspect the text the LLM actually sees; tables and layout break often."); }
  if (a.mixed) { c.push("Chunk quality"); w.push("Likely over-chunking; try larger or whole-page chunks."); }
  if (a.vague) { c.push("Query rejection / elicitation"); w.push("Ask for clarification instead of guessing."); }
  if (a.halluc) { c.push("Faithfulness + citation checks"); w.push("Judge faithfulness; verify citations exist and support claims."); }
  if (a.agent) { c.push("Tool-step checks + failure matrix"); w.push("Find the transition where traces first fail."); }
  if (!c.length) { c.push("Retrieval metrics"); w.push("Build a query→chunk set and measure recall@k first."); }
  return {chips: c, why: w}; }},
calc: {h2: "Recall@k vs context cost", lead: "Retrieving more chunks raises recall but costs tokens. Illustrative numbers.", fields: [
 {id: "k", label: "Chunks retrieved (k)", min: 1, max: 30, value: 5},
 {id: "rel", label: "Relevant chunks per question", min: 1, max: 10, value: 3},
 {id: "hit", label: "Chance each relevant chunk ranks in the top 30 (%)", min: 30, max: 100, value: 85},
 {id: "tok", label: "Tokens per chunk", min: 100, max: 2000, step: 50, value: 400}],
 compute: v => { const r = Math.min(1, (v.hit / 100) * Math.min(1, v.k / Math.max(v.rel * 2, 1))), toks = v.k * v.tok;
  return {rows: [["Estimated recall@k", r, "o", (r * 100).toFixed(0) + "%"], ["Context tokens per query", toks / 12000, "", toks.toLocaleString()]],
   msg: `With k = ${v.k}, roughly <b>${(r * 100).toFixed(0)}%</b> of the needed chunks reach the model, at <b>${toks.toLocaleString()} tokens</b> of context per query. A rough model, but the trade-off is real: measure recall@k on your own set and pick the smallest k that gives enough recall (and check sufficiency, not just recall).`}; }},
debug: {h2: "When a RAG or agent pipeline misbehaves", rows: [
 ["Some topics always unanswered", "Missing documents", "Measure corpus coverage by segment; write the docs"],
 ["Answers mix steps from different pages", "Over-chunking", "Larger or whole-page chunks"],
 ["Garbled numbers from reports", "PDF table extraction", "Inspect extracted text; better parser or table formatting"],
 ["Retrieval metrics great, answers poor", "Easy synthetic queries or insufficient context", "Adversarial queries; sufficiency annotations"],
 ["Confident answers to 'thing broken'", "No query rejection", "Elicit clarification; test vague queries"],
 ["Agent 'succeeds' with empty results", "Silent tool failure", "Check result sizes and error fields; alert on empties"],
 ["Many agent failures, unclear where", "No first-failure analysis", "Transition failure matrix from traces"],
 ["Fine for 5 turns, fails at 20", "Long-context or memory issues", "N+1 evaluation; session-level checks; simulations"]]},
roles: [
 {own: ["Retrieval eval sets and metrics", "Faithfulness judges", "Tool-call validators"], ask: ["\"How do you evaluate a RAG pipeline?\"", "\"How would you debug an agent that fails 20% of the time?\""], build: ["A RAG eval with synthetic adversarial queries, recall@k, faithfulness, and a failure matrix for an agent"], deep: "Ladder, seven pitfalls, failure matrix."},
 {own: ["Corpus coverage and content gaps", "When to reject vs answer", "Agent scope"], ask: ["\"Users say the bot doesn't know things. What do you do?\"", "\"When should an assistant ask instead of answer?\""], build: ["A coverage report by query segment with content-gap actions"], deep: "Pitfalls 1 and 4, chooser."},
 {own: ["Ingestion and parsing pipelines", "Trace logging across agents", "Freshness and data versioning"], ask: ["\"How do you keep a RAG index fresh?\"", "\"How do you trace multi-agent workflows?\""], build: ["An ingestion pipeline with extraction checks and change history"], deep: "Pitfalls 2 and 7, modalities tabs."}
],
beyond: {h2: "What I'd add to Lesson 6", items: [
 ["Per-segment metrics", "Report retrieval and faithfulness by query type and source."],
 ["Context budget as a metric", "Track tokens per answer alongside recall."],
 ["Shadow retrieval experiments", "Log what a new retriever would have returned, compare offline."],
 ["Tool contract tests", "Unit-test tool schemas and error paths like any API."],
 ["Simulated users as smoke tests", "Run nightly; investigate anything new with real traces."]
]},
script: {h2: "45 minutes: \"Design the evaluation for a RAG-based internal docs assistant with a few tools.\"", lead: "A system-design style eval interview built on Lesson 6.", tl: [
 ["0–5", "Clarify", "Users, sources (PDFs? wikis?), freshness needs, tools, risk of wrong answers."],
 ["5–12", "Upstream", "Corpus coverage by segment; extraction checks; chunk strategy review."],
 ["12–22", "Retrieval", "Synthetic (fact → question), adversarial distractors, realism filter, real queries; recall@k, MRR/NDCG; sufficiency labels."],
 ["22–30", "Generation", "Faithfulness (hallucination, omission, misinterpretation), relevance, forced citations with checks."],
 ["30–38", "Tools/agent", "Selection, args (schema + security), execution incl. silent failures, output use; failure matrix."],
 ["38–45", "Conversations + ops", "N+1 or simulated users for multi-turn; staleness monitoring; CI on a golden set."]],
 good: ["\"First: is the answer even in the corpus?\"", "\"Retrieval and generation measured separately.\"", "\"Adversarial synthetic queries.\"", "\"Sufficiency, not just relevance.\"", "\"First-failure matrix for the agent.\""],
 bad: ["Only end-to-end accuracy.", "Swapping vector DBs without error analysis.", "Easy synthetic questions.", "Ignoring PDFs' extraction quality.", "Judging only the agent's final message."]},
homework: {h2: "This week: evaluate a retriever properly", weeks: [
 ["Day 1 · Dataset", "Generate 100 fact→question pairs from your corpus; filter for realism."],
 ["Day 2 · Adversarial", "Add 30 adversarial questions using distractor chunks."],
 ["Day 3 · Metrics", "Compute recall@k and MRR for BM25 and embeddings."],
 ["Day 4 · Upstream", "Check coverage for 20 real queries; inspect 10 chunks of each extreme size."]],
 show: ["Recall@k/MRR table by retriever and query type.", "Adversarial vs easy comparison.", "One upstream issue you found."],
 why: "\"How did you evaluate your RAG?\" is asked constantly. Stage-by-stage numbers are a standout answer."},
drills: {h2: "Scenario questions: stage, metric, fix", practise: ["Name the stage.", "Name the metric.", "Name the fix."], items: [
 ["\"How do I integrate with Salesforce?\" never retrieves anything useful.", "Corpus coverage: the docs don't exist."],
 ["Recall@5 is 0.95 but users still get wrong answers.", "Check sufficiency and faithfulness; maybe easy synthetic queries."],
 ["Answers combine instructions from two help pages.", "Chunk quality: over-chunked steps."],
 ["One chunk is retrieved for 80% of queries.", "Maybe it belongs in the prompt."],
 ["Agent returns 'no listings found' for a valid area.", "Silent failure in the search tool: check args and empty results."],
 ["Bot fine for short chats, unsafe in long ones.", "N+1 and session-level evaluation; simulations."],
 ["Scanned invoices give wrong totals.", "Extraction (OCR/table) error: inspect the intermediate text."]]},
capstone: {h2: "Lesson 06 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Synthetic + adversarial retrieval set.</li><li>Recall@k, MRR per retriever.</li><li>Faithfulness and relevance judges.</li><li>A failure matrix for one agent.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../07-Building-Test-Sets/index.html">Lesson 07: building test sets</a>.</p></div></div>`}
};
