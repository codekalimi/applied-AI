window.TEACH = {
h1: "Every agentic system design answer starts the same way: what can't the LLM do on its own, and which piece of the system fixes it?",
lead: "Day 1 is the foundation of every system design interview in this space. I'd teach it as a <b>gap analysis</b>: list what a raw LLM can't do, add one system component per gap, and justify each with a trade-off. Then the RAG agent over a codebase becomes the first worked example, including the chunk-size failure that teaches more than any success.",
memo: {h4: "The questions to memorize", html: "Which LLM <b>limitation</b> does this component fix?<br>What does it <b>cost</b> (latency, tokens, complexity)?<br>How will I <b>know</b> it works?", note: "Say these three for every box you draw in a design interview."},
meters: ["Answer quality", "System complexity"],
nextLabel: "Close the next gap →",
chips: [["LLM", "Bare LLM"], ["PROMPT", "System prompt"], ["TOOL", "Search tool"], ["VEC", "Vector store"], ["CHUNK", "Right-sized chunks"], ["CITE", "Cite files / 'not found'"], ["TRACE", "Tracing"], ["CAPS", "Call limits"]],
ladder: [
 {name: "Bare LLM", add: ["LLM"], q: 10, c: 5, complaint: "\"What is AuthService for?\" It invents a generic answer.", why: "It has never seen this codebase.", fix: "Ask the model directly.", cost: "Nothing.", measure: "Does it mention real file or function names?"},
 {name: "System prompt", add: ["PROMPT"], q: 16, c: 8, complaint: "Tone is right, facts are still made up.", why: "No access to the code.", fix: "'You are a senior engineer…' with answering rules.", cost: "A few tokens.", measure: "Same as above."},
 {name: "Search tool", add: ["TOOL"], q: 30, c: 18, complaint: "It searches, but grep-style search misses 'how does login work?'.", why: "No semantic search.", fix: "search_codebase tool the agent must call before answering.", cost: "One extra call per question.", measure: "% questions where the tool is called."},
 {name: "Vector store", add: ["VEC"], q: 46, c: 28, complaint: "Semantic search works, but answers about classes are half right.", why: "Chunks of 256 tokens cut classes and functions apart.", fix: "Embed chunks into Chroma; retrieve top-k by similarity.", cost: "Indexing time; embedding cost.", measure: "Precision/recall on a question set."},
 {name: "Right-sized chunks", add: ["CHUNK"], q: 64, c: 32, complaint: "Much better. But sometimes it answers confidently from the wrong file.", why: "No grounding rule or citations.", fix: "Chunk size 1,500 with Python-aware splitting (AST next lesson).", cost: "Longer prompts.", measure: "Precision 0.33 → 0.78 in the course's tests."},
 {name: "Cite + 'not found'", add: ["CITE"], q: 74, c: 34, complaint: "Answers are grounded. A slow question ran 9 tool calls; why?", why: "No visibility into runs.", fix: "Must reference files and functions; say 'I could not find that in the codebase' otherwise.", cost: "Some honest 'not found' answers.", measure: "Faithfulness; rate of unsupported claims."},
 {name: "Tracing", add: ["TRACE"], q: 82, c: 38, complaint: "We see the loop now: it keeps re-searching.", why: "Nothing stops it.", fix: "LangSmith traces every model and tool call.", cost: "A tracing account; data in traces.", measure: "Time to explain a bad answer."},
 {name: "Call limits", add: ["CAPS"], q: 88, c: 42, complaint: "Grounded, visible and bounded: ready to measure properly (lesson 03).", why: "Where Day 1 lands.", fix: "ModelCallLimit (5) and ToolCallLimit (2) middleware, exit gracefully.", cost: "Rare cut-offs on hard questions.", measure: "Cost and latency per question."}
],
principles: {h2: "Five ideas for designing agentic systems", items: [
 ["Name the gap", "Every component should fix a specific LLM limitation: stale knowledge, no memory, small context, randomness, no actions."],
 ["The system gets smarter, not the model", "Tools, retrieval and memory change what the same model can do."],
 ["Data shape decides retrieval", "Code has structure; documents have sections. Chunk along the structure or answers break."],
 ["Make failure honest", "A grounded 'I couldn't find that' beats a fluent invention every time."],
 ["Bound and observe", "Limits on calls and traces of every step are part of the design, not afterthoughts."]
]},
extra: [{id: "frame", nav: "Interview frame", part: "A frame for any agentic design question", h2: "Requirements → gaps → components → trade-offs → measurement",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>1. Requirements</h4><p>Who are the users, what questions or tasks, what data, what latency and cost limits, what must never happen?</p></div>
 <div class="card"><h4>2. Gaps</h4><p>Which of the five LLM limits matter here? (Codebase Q&amp;A: dated + can't act + context window.)</p></div>
 <div class="card"><h4>3. Components</h4><p>One per gap: retrieval tool for knowledge, memory for state, tools for actions, harness for control.</p></div>
 <div class="card"><h4>4. Trade-offs + measurement</h4><p>Chunk size vs prompt length, more tool calls vs latency, autonomy vs predictability, and the metrics that prove each choice.</p></div></div>`}],
chooser: {h2: "Does this use case need RAG, tools, or just a prompt?", lead: "Tick what's true.", qs: [
 ["private", "Answers depend on private data (code, docs, records)", true], ["fresh", "Answers need up-to-date information", false], ["act", "The system must take actions (send, create, update)", false], ["fits", "All needed data fits easily in the prompt", false], ["exact", "Users ask about exact identifiers (class names, error codes)", true]],
 rec: a => { const c = [], w = [];
  if (a.fits && !a.fresh) { c.push("Put it in the prompt"); w.push("If everything fits, skip retrieval: long-context prompting is simpler."); }
  else if (a.private) { c.push("RAG over your data"); w.push("Private knowledge the model never saw needs retrieval at question time."); }
  if (a.fresh) { c.push("Web search / API tool"); w.push("Freshness comes from tools, not training."); }
  if (a.act) { c.push("Action tools + approvals"); w.push("Actions need tools, argument validation and human approval for risky steps."); }
  if (a.exact && c.some(x => x.includes("RAG"))) { c.push("Add lexical search (lesson 02)"); w.push("Embeddings blur exact identifiers; BM25 catches them."); }
  if (!c.length) { c.push("Plain LLM call"); w.push("No gap that needs extra components."); }
  c.push("Tracing + limits"); return {chips: c, why: w}; }},
calc: {h2: "How many chunks will your codebase make, and what will indexing cost?", lead: "Rough numbers for planning a code RAG index.", fields: [
 {id: "f", label: "Source files", min: 10, max: 50000, step: 10, value: 2000},
 {id: "l", label: "Average lines per file", min: 20, max: 2000, step: 10, value: 250},
 {id: "t", label: "Tokens per line", min: 5, max: 20, value: 10},
 {id: "c", label: "Chunk size (tokens)", min: 128, max: 4000, step: 64, value: 1500},
 {id: "k", label: "Chunks retrieved per question (k)", min: 1, max: 20, value: 4}],
 compute: v => { const tokens = v.f * v.l * v.t, chunks = Math.ceil(tokens / v.c), embedCost = tokens * 0.02 / 1e6, prompt = v.k * v.c + 500;
  return {rows: [["Total tokens", tokens, "", (tokens / 1e6).toFixed(1) + "M"], ["Chunks", chunks, "o", chunks.toLocaleString()], ["Prompt per question", prompt, "", prompt.toLocaleString() + " tok"]],
   msg: `${(tokens / 1e6).toFixed(1)}M tokens of code become about <b>${chunks.toLocaleString()} chunks</b>; embedding them once costs roughly <b>$${embedCost.toFixed(2)}</b> (at $0.02 per million tokens). Each question sends about <b>${prompt.toLocaleString()} tokens</b> of context. Bigger chunks mean fewer, more complete pieces but longer prompts: the lesson 03 measurements show 1,500 was a big win over 256 for code.` }; }},
debug: {h2: "When the first RAG agent misbehaves", rows: [
 ["Generic answers with no file names", "Agent didn't call the tool", "System prompt: always call search_codebase first; check traces"],
 ["Half-right answers about a class", "Chunks too small; class split", "Raise chunk size; use AST chunking"],
 ["'Find every place X is raised' fails", "Semantic search blurs exact identifiers; k too small", "Add BM25 (hybrid); raise k for cross-file questions"],
 ["Confident answer from the wrong file", "No grounding/citation rule", "Require file and function references; 'not found' path"],
 ["Runs take long and cost a lot", "Repeated tool calls", "ToolCallLimit/ModelCallLimit middleware; inspect traces"],
 ["Index out of date after code changes", "No re-indexing", "Re-index on change (lesson 09)"],
 ["Different answers each run", "Non-determinism", "Lower temperature; evaluate on a fixed question set"]]},
roles: [
 {own: ["Building the RAG agent end to end", "Chunking and retrieval settings", "System prompt and tool descriptions", "Tracing"], ask: ["\"Build a Q&A agent over our codebase.\"", "\"Why did your retrieval fail on some questions?\"", "\"How do you stop an agent looping?\"", "\"How did you pick chunk size?\""], build: ["The Day 1 RAG agent on a repo you know, with a 15-question test set", "A short note comparing chunk sizes"], deep: "Ladder, debug table, calculator."},
 {own: ["Mapping requirements to components", "Choosing between prompt, RAG and tools", "Trade-off discussions", "Measurement plan"], ask: ["\"Design a codebase assistant for 500 engineers.\"", "\"When is RAG the wrong choice?\"", "\"What are the trade-offs of bigger chunks?\"", "\"How would you evaluate it?\""], build: ["A one-page design using the interview frame", "A component-to-gap table"], deep: "Interview frame, chooser, principles."},
 {own: ["Vector DB deployment and persistence", "Indexing pipelines", "API keys and secrets", "Cost of indexing and queries"], ask: ["\"In-memory, local or managed vector DB?\"", "\"How long does indexing take for 10M lines?\"", "\"How do you re-index safely?\"", "\"Where are keys stored?\""], build: ["Persisted Chroma with an indexing script and timing", "A cost estimate for your repo"], deep: "Calculator, vector DB options."}
],
beyond: {h2: "What I'd add to Day 1", items: [
 ["A fixed question set from day one", "Write 15 questions with expected files before tuning anything; lesson 03 shows how to score them."],
 ["Metadata filters", "Store path, language, module and class in metadata so the agent can filter (e.g. only billing/)."],
 ["Chunk overlap", "A small overlap keeps context across boundaries when you can't chunk on structure."],
 ["Embedding model choice", "Code-aware embedding models can beat general ones; test on your questions."],
 ["Secrets in code", "Codebases contain keys and credentials. Scrub them before indexing and before sending to an API."],
 ["Index freshness", "Code changes daily; plan incremental re-indexing from the start."],
 ["Cost per question", "Track tokens in traces; context size × questions per day is your bill."]
]},
script: {h2: "45 minutes: \"Design an assistant that answers engineers' questions about our codebase.\"", lead: "Day 1 as a system design interview.", tl: [
 ["0–5", "Requirements", "Repo size and languages, users, question types (conceptual, exact identifiers, call chains), latency, privacy of code, update rate."],
 ["5–12", "Gaps", "LLM doesn't know the code (dated/private), can't read the repo (no actions), can't fit it (context window), may invent (probabilistic)."],
 ["12–22", "Design", "Indexing pipeline (load → chunk by structure → embed → vector DB with metadata); search tool; agent with grounding prompt; citations; 'not found' path."],
 ["22–30", "Trade-offs", "Chunk size vs prompt length; k vs noise; semantic vs lexical for identifiers; local vs managed vector DB; code privacy and provider choice."],
 ["30–38", "Measurement", "Question set with expected files; precision/recall; faithfulness; latency and cost per question; traces."],
 ["38–45", "Operations", "Re-indexing on commits, call limits, secrets scrubbing, monitoring; next steps: hybrid search, AST chunking, GraphRAG."]],
 good: ["\"Each component closes a specific LLM limitation.\"", "\"I chunk along code structure, not character counts.\"", "\"The agent must cite files, or say it couldn't find the answer.\"", "\"I'd measure retrieval on a fixed question set before tuning.\"", "\"Call limits and traces are part of the design.\""],
 bad: ["Jumping to multi-agent systems.", "Pasting the whole repo into the prompt.", "Ignoring exact-identifier questions.", "No evaluation plan.", "Sending code with secrets to an external API."]},
homework: {h2: "This week: build the Day 1 agent on your own repo", weeks: [
 ["Day 1 · Setup", "Virtual environment, keys in .env, clone the course repo, run the sample semantic RAG."],
 ["Day 2 · Your repo", "Point it at a repo you know; write 15 questions (conceptual + exact identifiers + call chains)."],
 ["Day 3 · Chunk experiments", "Try chunk sizes 256, 800, 1,500; note which questions pass."],
 ["Day 4 · Harness", "Add LangSmith tracing and call-limit middleware; review three failing traces."]],
 show: ["Your 15 questions and which pass per chunk size.", "Three trace screenshots with your diagnosis.", "Your system prompt."],
 why: "This is the base of the whole course project. A measured chunk-size experiment is also a great interview story."},
drills: {h2: "Scenario questions: gap, cost, proof", practise: ["Name the LLM gap.", "Name the cost.", "Name the proof."], items: [
 ["The agent answers 'What is AuthService for?' without calling the tool.", "Gap: no grounding. Fix: prompt rule to always search first; check traces; evaluate tool-call rate."],
 ["Questions about whole classes are half answered.", "Chunks too small; raise chunk size or chunk by AST; measure recall."],
 ["'Find every place BillingError is raised' fails.", "Exact identifier across files: add BM25/hybrid and raise k."],
 ["A teammate wants to paste the whole repo into a 1M-token context.", "Cost and latency per question, lost-in-the-middle, privacy; retrieval is cheaper and more precise; test both on the question set."],
 ["The agent made 8 searches for one question.", "Add tool-call limits; improve tool description; inspect why results weren't useful."],
 ["Answers differ between runs.", "Non-determinism: lower temperature, fixed evals, look at which chunks were retrieved."],
 ["Security asks what code leaves the company.", "Chunks sent to embedding and LLM APIs; scrub secrets; consider self-hosted models; access control on traces."]]},
capstone: {h2: "Lesson 01 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Semantic RAG agent over a real repo.</li><li>Grounding prompt with citations and 'not found'.</li><li>Chunk-size experiment.</li><li>Tracing and call limits.</li></ol></div><div class="card good"><h4>Next</h4><p>Lesson 02 fixes the remaining failures with AST chunking, BM25, hybrid search, GraphRAG and an agentic router: <a href="../02-Code-RAG-AST-Lexical-Hybrid-Agentic/index.html">Code RAG</a>.</p></div></div>`}
};
