window.CONCEPTS = [
{
 id: "agent-anatomy", emoji: "🧩", name: "Agent = LLM + tools + context + harness",
 lead: "An agent isn't just a model. It's a model (reasoning), tools (actions and data), context (what it reads) and a harness (the code that runs the loop, enforces limits and handles errors).",
 analogy: {emoji: "🚗", title: "a car, not just an engine", paras: [
  "A powerful engine alone goes nowhere. It needs wheels to move (tools), fuel and a map (context), and a chassis with brakes and steering (the harness)."],
  punch: "The engine is the LLM; the car is the agent."},
 why: {paras: ["Most agent failures come from the parts around the model: missing tools, wrong context, no limits. Designing all four parts deliberately is the job."]},
 steps: ["Pick the model for the reasoning needed.", "List tools for the actions and data required.", "Decide what context goes in (system prompt, retrieved data, memory).", "Build the harness: loop, tool execution, limits, errors, logging.", "Trace and evaluate the whole thing."],
 uses: [
  {t: "Codebase assistant", rows: [["Tools", "search_codebase"], ["Context", "Retrieved code chunks"], ["Harness", "Call limits, tracing"]]},
  {t: "Coding agent (Claude Code)", rows: [["Tools", "Read/edit files, run commands"], ["Harness", "Permissions, context management"]]}],
 tools: "LangChain create_agent, LangGraph, provider SDKs.",
 helps: ["Structuring designs", "Debugging which part failed"],
 hurts: ["Treating the model as the whole product"],
 oneliner: "I describe an agent as LLM + tools + context + harness, and design each part deliberately, since most failures come from tools, context or the harness rather than the model.",
 hook: "The engine isn't the car."
},
{
 id: "llm-limits", emoji: "🚧", name: "The five limits of LLMs",
 lead: "Raw LLMs are dated (training cut-off), stateless (no memory), context-limited (and pay per input token), probabilistic (answers vary), and unable to act. Each limit maps to a system component that fixes it.",
 analogy: {emoji: "📚", title: "a brilliant professor locked in a library", paras: [
  "Read everything until last year, forgets you when you leave, holds only a few books on the desk, sometimes answers differently when asked twice, and can't leave the room to check anything."],
  punch: "Brilliant, but locked in."},
 why: {compare: {head: ["Limit", "Fix"], rows: [["Dated", "RAG, web search tools"], ["Stateless", "Memory"], ["Context window", "Retrieval, compression, context engineering"], ["Probabilistic", "Evals, guardrails, structured outputs"], ["Can't act", "Tools"]]}},
 steps: ["For a use case, list which limits matter.", "Add one component per relevant limit.", "State the trade-off of each component.", "Measure that the gap is closed."],
 uses: [
  {t: "IPL 2025 winner", rows: [["Limit", "Dated"], ["Fix", "Web search tool"]]},
  {t: "Chat that remembers you", rows: [["Limit", "Stateless"], ["Fix", "Memory"]]},
  {t: "Whole-codebase Q&A", rows: [["Limit", "Context window"], ["Fix", "RAG"]]}],
 tools: "RAG, tools, memory stores, eval frameworks.",
 helps: ["Opening any system design answer"],
 hurts: ["Adding components that fix no real gap"],
 oneliner: "I start designs from the LLM's limits (dated, stateless, context-bound, probabilistic, unable to act) and add one component per gap: retrieval, memory, context management, evals and tools.",
 hook: "Brilliant, but locked in."
},
{
 id: "tool-call-sequence", emoji: "📞", name: "The tool-calling sequence",
 lead: "The app sends the question and tool list to the LLM; the LLM replies with a tool call; the app runs it and sends back the result; the LLM writes the final answer.",
 analogy: {emoji: "🧑‍💼", title: "a manager and an assistant", paras: [
  "The manager can't leave the cabin. Asked who won the IPL, she tells the assistant 'search the web for this'. The assistant searches, reads the result back, and the manager answers."],
  punch: "The manager decides; the assistant does."},
 why: {paras: ["It turns a text generator into something that can fetch fresh data and take actions, while your code stays in control of what actually runs."]},
 steps: ["User query reaches the app.", "App sends query + tool definitions to the LLM.", "LLM returns a tool call (name + arguments).", "App executes the tool (API, DB, code).", "App sends the tool response back.", "LLM produces the final answer."],
 uses: [
  {t: "Web search", rows: [["Call", "web_search('IPL 2025 winner')"]]},
  {t: "Codebase Q&A", rows: [["Call", "search_codebase('AuthService')"]]},
  {t: "Email", rows: [["Call", "send_mail(to, subject, body)"]]}],
 tools: "Provider function calling, LangChain tools, MCP.",
 helps: ["Fresh data", "Actions"],
 hurts: ["Vague tool descriptions", "Unvalidated arguments for risky actions"],
 oneliner: "In tool calling the app sends the query plus tool schemas, the model returns a structured call, the app executes it and returns the result, and the model answers; the model decides, the app acts.",
 hook: "The manager decides; the assistant does."
},
{
 id: "semantic-search", emoji: "🧭", name: "Semantic search with embeddings",
 lead: "Text is converted into vectors so that similar meanings land close together. A vector database finds the chunks nearest to the question's vector, even when they share no words.",
 analogy: {emoji: "📖", title: "a library arranged by topic", paras: [
  "Books on similar subjects sit on the same shelf even if their titles share no words. Ask for 'payment problems' and the librarian walks to the shelf where 'checkout exceptions' also lives."],
  punch: "Shelved by meaning, not by title."},
 why: {paras: ["Natural language varies endlessly. Keyword search misses synonyms and rephrasing; embeddings capture meaning, which is what users actually ask about."]},
 steps: ["Chunk the data.", "Embed each chunk with an embedding model.", "Store vectors (Chroma, Milvus, FAISS, Pinecone).", "Embed the question with the same model.", "Return the top-k nearest chunks."],
 uses: [
  {t: "Codebase", rows: [["Query", "\"How does login work?\" finds AuthService.login"]]},
  {t: "Support docs", rows: [["Query", "\"couldn't pay\" finds 'payment failure'"]]}],
 tools: "OpenAI embeddings, sentence-transformers, Chroma (course), Milvus, FAISS, Pinecone.",
 helps: ["Conceptual, paraphrased questions"],
 hurts: ["Exact identifiers and error codes (add BM25)"],
 oneliner: "Semantic search embeds chunks and queries into vectors and retrieves nearest neighbours from a vector DB, matching meaning across different wording, though it needs lexical search for exact identifiers.",
 hook: "Shelved by meaning."
},
{
 id: "code-chunk-size", emoji: "✂️", name: "Chunk size for code",
 lead: "How big each indexed piece is. For code, small chunks (256 tokens) cut classes and functions apart, so no piece holds the full logic; larger, structure-aligned chunks (1,500 tokens, or whole functions/classes) keep units intact.",
 analogy: {emoji: "📜", title: "tearing a recipe book into strips", paras: [
  "Tear every 256 letters and one strip says 'add the masala and', the next 'cook for 10 minutes'. Neither is a usable recipe. Tear at recipe boundaries and every piece works."],
  punch: "Tear at recipe boundaries."},
 why: {paras: ["The course measured it: chunk 256 → 1,500 raised precision from 0.33 to 0.78 and recall from 0.36 to 0.65. Better embeddings barely helped until chunks were big enough."]},
 steps: ["Start with structure-aware splitting (Python separators).", "Try a few sizes (256, 800, 1,500).", "Measure on a fixed question set.", "Move to AST chunking for whole functions/classes.", "Watch prompt length and k."],
 uses: [
  {t: "Code", rows: [["Best unit", "Whole function or class"]]},
  {t: "Docs", rows: [["Best unit", "Section or paragraph"]]}],
 tools: "LangChain RecursiveCharacterTextSplitter with from_language(Python), AST chunkers.",
 helps: ["Questions about whole units of logic"],
 hurts: ["Huge chunks that bloat prompts and dilute matches"],
 oneliner: "For code I chunk along structure: tiny fixed chunks split functions and classes, and the course's tests showed 256 → 1,500 tokens lifting precision from 0.33 to 0.78; AST chunking goes further.",
 hook: "Tear at recipe boundaries."
},
{
 id: "call-limits", emoji: "⛽", name: "Tracing and call-limit middleware",
 lead: "The harness caps how many model calls and tool calls an agent can make per run and records every step in a trace, so runs stay affordable and failures are explainable.",
 analogy: {emoji: "📱", title: "a prepaid recharge with a call log", paras: [
  "You can talk freely within the balance; when it runs out, the call ends. The call log shows exactly who you called and for how long."],
  punch: "A balance and a call log."},
 why: {paras: ["Agents can loop on poor results. Caps make cost and latency predictable; traces show which step went wrong."]},
 steps: ["Enable tracing (LangSmith).", "Add ModelCallLimitMiddleware (e.g. 5).", "Add ToolCallLimitMiddleware per tool (e.g. 2 searches).", "Use exit_behavior='end' for graceful stops.", "Review traces of slow or failed runs."],
 uses: [
  {t: "Codebase agent", rows: [["Caps", "5 model calls, 2 searches"]]},
  {t: "Research agent", rows: [["Caps", "10 searches, 60 seconds"]]}],
 tools: "LangChain middleware, LangSmith, Langfuse.",
 helps: ["Cost control", "Debugging"],
 hurts: ["Caps too low for genuinely hard questions"],
 oneliner: "I trace every run and cap model and tool calls with middleware that exits gracefully, so agent cost and latency stay bounded and failures can be diagnosed from traces.",
 hook: "A balance and a call log."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "agent-anatomy": {
  alt: "A car with labelled parts: engine (LLM), wheels (tools), fuel and map (context), chassis with steering and brakes (harness).",
  key: [["Engine", "the LLM"], ["Wheels", "tools"], ["Fuel and map", "context"], ["Chassis, brakes, steering", "the harness: loop, limits, errors"]],
  draw: I => [
   `<rect x="120" y="110" width="360" height="90" rx="20" class="box"/><rect x="200" y="70" width="200" height="50" rx="14" class="box"/>`,
   `<circle cx="190" cy="210" r="28" class="f-ink"/><circle cx="410" cy="210" r="28" class="f-ink"/>`,
   `<rect x="250" y="130" width="100" height="50" rx="8" class="f-orange"/>`, I.text(300, 155, "LLM", {size: 15, cls: "t on-o", weight: 700}),
   I.tag(80, 60, "context = fuel + map", {w: 160}), I.tag(520, 60, "harness = brakes", {w: 140}), I.tag(190, 266, "tools = wheels", {w: 120}), I.tag(410, 266, "tools", {w: 70})
  ]},
 "llm-limits": {
  alt: "A professor at a desk in a locked library with five labels: last year's books, no memory of visitors, small desk, two different answers, a locked door.",
  key: [["Last year's books", "dated knowledge"], ["Forgets visitors", "stateless"], ["Small desk", "context window"], ["Two different answers", "probabilistic"], ["Locked door", "can't act"]],
  draw: I => [
   I.box(150, 30, 300, 220, "Locked library"), I.person(300, 150, {c: "orange", label: "Professor = LLM"}),
   ...[["dated", 60, 50], ["stateless", 60, 120], ["small desk", 60, 190], ["varies", 540, 80], ["can't act", 540, 170]].map(([t, x, y]) => I.tag(x, y, t, {w: 100})),
   `<rect x="436" y="120" width="14" height="60" rx="3" class="f-ink"/>`
  ]},
 "tool-call-sequence": {
  alt: "Numbered arrows between a user, an app, an LLM and a web-search tool showing the six steps of a tool call.",
  key: [["1 · User asks the app", ""], ["2 · App sends query + tools to the LLM", ""], ["3 · LLM returns a tool call", ""], ["4–5 · App runs the tool, sends the result back", ""], ["6 · LLM answers; app replies", ""]],
  draw: I => [
   I.person(50, 150, {c: "sky", label: "User"}), I.box(150, 110, 110, 80, "App"), I.box(420, 30, 150, 70, "LLM", {accent: true}), I.box(420, 200, 150, 70, "Web search"),
   I.arrow(86, 140, 146, 140, {label: "1", lx: 116, ly: 126}), I.arrow(264, 120, 416, 70, {accent: true, label: "2 query + tools", lx: 330, ly: 72}),
   I.arrow(416, 92, 264, 140, {dash: true, label: "3 tool call", lx: 350, ly: 130}), I.arrow(264, 170, 416, 230, {accent: true}), I.text(296, 240, "4 run tool", {size: 12.5, cls: "t soft"}),
   I.arrow(416, 250, 264, 186, {dash: true}), I.text(360, 276, "5 result", {size: 12.5, cls: "t soft"}),
   I.text(110, 234, "6 answer", {size: 13, weight: 600})
  ]},
 "semantic-search": {
  alt: "A library with shelves by topic: 'payment problems' and 'checkout exceptions' on the same shelf, 'cricket scores' on a far shelf.",
  key: [["Shelf by topic", "nearby vectors = similar meaning"], ["Same shelf, different titles", "semantic match without shared words"], ["Far shelf", "unrelated content"]],
  draw: I => [
   I.box(30, 40, 300, 200, "Payments shelf", {accent: true}), ...["payment failure", "checkout exception", "couldn't pay"].map((t, i) => [`<rect x="50" y="${84 + i * 46}" width="260" height="34" rx="6" class="box"/>`, I.text(180, 101 + i * 46, t, {size: 13.5})]),
   I.box(380, 40, 200, 200, "Sports shelf"), I.text(480, 120, "cricket scores", {size: 13.5}),
   I.tag(180, 270, "close in meaning = close vectors", {w: 240})
  ]},
 "code-chunk-size": {
  alt: "A recipe torn into strips mid-sentence (cross) versus torn at recipe boundaries (tick).",
  key: [["Strips mid-sentence", "256-token chunks splitting functions"], ["Recipe boundaries", "structure-aligned chunks (whole functions/classes)"]],
  draw: I => [
   I.box(18, 30, 260, 200, "Every 256 letters"), I.text(40, 84, "…add the masala and", {size: 13.5, anchor: "start"}), `<path d="M30 104 H266" class="ln dash"/>`, I.text(40, 130, "cook for 10 minutes…", {size: 13.5, anchor: "start"}), I.cross(148, 196),
   I.box(322, 30, 260, 200, "At recipe boundaries", {accent: true}), I.text(340, 84, "Dal tadka (whole)", {size: 13.5, anchor: "start", weight: 600}), `<path d="M334 104 H570" class="ln"/>`, I.text(340, 130, "Paneer masala (whole)", {size: 13.5, anchor: "start", weight: 600}), I.tick(452, 196),
   I.tag(300, 268, "precision 0.33 → 0.78 (256 → 1,500)", {w: 270})
  ]},
 "call-limits": {
  alt: "A prepaid phone showing a balance bar and a call log of model and tool calls.",
  key: [["Balance", "call limits per run"], ["Call log", "the trace of every step"], ["Call ends at zero", "graceful exit at the cap"]],
  draw: I => [
   `<rect x="200" y="20" width="200" height="260" rx="24" class="box"/>`,
   I.text(300, 56, "Balance", {size: 14, weight: 600}), `<rect x="230" y="70" width="140" height="14" rx="7" class="f-panel"/><rect x="230" y="70" width="56" height="14" rx="7" class="f-orange"/>`, I.text(300, 104, "model calls 2/5", {size: 12.5, cls: "t soft"}),
   I.text(300, 140, "Call log", {size: 14, weight: 600}),
   ...["LLM → search", "search → 4 chunks", "LLM → answer"].map((t, i) => I.text(300, 170 + i * 26, t, {size: 12.5})),
   I.tag(100, 150, "caps", {w: 70}), I.tag(500, 150, "trace", {w: 70})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
