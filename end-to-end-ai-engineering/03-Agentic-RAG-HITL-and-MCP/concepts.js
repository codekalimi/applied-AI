window.CONCEPTS = [
{
 id: "agentic-rag", emoji: "🔎", name: "Agentic RAG: the agent decides when and where to retrieve",
 lead: "Instead of always retrieving once, an agent holds retrieval as a tool: it skips retrieval for small talk, searches when facts are needed, picks between sources (catalogue, reviews, web), and can search again with a better query.",
 analogy: {emoji: "🧑‍🏫", title: "a reference librarian vs a vending machine", paras: [
  "A vending machine gives whatever is in slot B4. A librarian asks what you need, decides whether a book is needed at all, checks the right shelf or the archive, and looks again if the first book doesn't answer it."],
  punch: "A librarian, not a vending machine."},
 why: {paras: ["Static RAG retrieves once and can't notice bad results, use live data or plan multi-step lookups. Agentic RAG adds judgement, at the cost of extra calls."]},
 steps: ["Expose each retriever as a tool with a precise description.", "Give a policy: when to retrieve, when to answer directly.", "Let the agent choose sources and queries.", "Optionally grade results and retry (corrective RAG).", "Answer with references; cap iterations."],
 uses: [
  {t: "Shopping assistant", rows: [["Path", "items search → reviews for found items → answer"]]},
  {t: "Enterprise search", rows: [["Path", "wiki → tickets → Slack archive"]]},
  {t: "Research assistant", rows: [["Path", "internal docs, then web search if needed"]]}],
 tools: "LangGraph, tool calling, Qdrant, MCP servers for each source.",
 helps: ["Multi-source and multi-hop questions", "Mixed traffic with small talk"],
 hurts: ["Simple FAQ bots (static RAG is cheaper)", "Strict latency budgets"],
 oneliner: "Agentic RAG wraps retrievers as tools so the agent decides whether, where and how to retrieve, can combine sources and refine queries, with iteration caps and references.",
 hook: "A librarian, not a vending machine."
},
{
 id: "corrective-rag", emoji: "♻️", name: "Corrective RAG (grade, rewrite, retry)",
 lead: "After retrieving, check whether the results actually help. If they don't, rewrite the query and retrieve again, or fall back to another source; after a limited number of tries, honestly say nothing was found.",
 analogy: {emoji: "📦", title: "checking a delivery before signing", paras: [
  "You open the parcel before signing. Wrong item? You don't keep it; you ask for a replacement. Wrong again? You ask for a refund instead of pretending it's fine."],
  punch: "Check the parcel before you sign."},
 why: {paras: ["Answering from irrelevant context is how RAG hallucinates. A cheap relevance check plus one retry fixes many failures."]},
 steps: ["Retrieve as usual.", "Grade relevance of each result (LLM or score threshold).", "If enough is relevant, generate.", "If not, rewrite the query (or switch source) and retrieve again.", "After N tries, answer 'not found' and log it."],
 uses: [
  {t: "Vague queries", rows: [["Fix", "\"something for my ears\" → \"wireless earbuds\""]]},
  {t: "Out-of-catalogue", rows: [["Fix", "Honest 'we don't sell fridges'"]]},
  {t: "Fresh info", rows: [["Fix", "Fall back to web search"]]}],
 tools: "LangGraph conditional edges, grader prompts with structured output, re-rank scores as thresholds.",
 helps: ["Noisy or ambiguous queries", "Reducing hallucination"],
 hurts: ["Unlimited retries (cost loops)", "Over-strict graders rejecting good context"],
 oneliner: "Corrective RAG grades retrieved context, rewrites and retries once or twice if it's irrelevant, or falls back to another source, and otherwise answers honestly that nothing was found.",
 hook: "Check the parcel before you sign."
},
{
 id: "agent-fault-tolerance", emoji: "🛡️", name: "Fault tolerance: retries, circuit breakers, rollbacks, fallbacks",
 lead: "Patterns that keep an agent working when tools or models fail: retry transient errors with growing waits, stop calling a broken service for a while, undo half-finished actions, and fall back to a simpler answer.",
 analogy: {emoji: "🚉", title: "a train journey with a backup plan", paras: [
  "Train late? Wait and check again. Line keeps failing? Stop checking every minute and take the bus. Booked the hotel for the wrong date? Cancel it. Note where you are so you don't restart the trip."],
  punch: "Wait, switch, cancel, remember."},
 why: {compare: {head: ["Failure", "Pattern"], rows: [["Timeout, rate limit", "Retry with exponential backoff"], ["Service down for a while", "Circuit breaker + fallback"], ["Half-finished multi-step action", "Rollback / compensation"], ["Model or provider outage", "Backup model or degraded answer"], ["Hallucinated tool call", "Schema validation before execution"]]}},
 steps: ["Set a timeout on every tool and model call.", "Retry transient errors with backoff and a max.", "Open a circuit breaker after repeated failures.", "Compensate (undo) earlier steps if a later one fails.", "Return a degraded answer that says what's missing.", "Monitor error, retry, breaker and fallback rates."],
 uses: [
  {t: "Reviews API down", rows: [["Behaviour", "Answer from items only, note reviews unavailable"]]},
  {t: "Payment fails after reserve", rows: [["Behaviour", "Release the reserved stock"]]},
  {t: "LLM provider outage", rows: [["Behaviour", "Route to backup provider (e.g. via LiteLLM)"]]}],
 tools: "tenacity (retries), circuit-breaker libraries, LiteLLM fallbacks, LangGraph checkpoints.",
 helps: ["Production agents with external dependencies", "Multi-step actions"],
 hurts: ["Aggressive retries that overload services", "Silent fallbacks nobody monitors"],
 oneliner: "I wrap tools with timeouts, exponential-backoff retries and circuit breakers, compensate half-finished actions, and degrade gracefully with logged fallbacks, monitoring error and fallback rates.",
 hook: "Wait, switch, cancel, remember."
},
{
 id: "hitl-checkpoints", emoji: "✋", name: "Human-in-the-loop checkpoints",
 lead: "Designed pauses where a person reviews before the agent continues: approving or rejecting an action, editing the agent's state, checking a tool call's arguments, or validating an answer before it's sent.",
 analogy: {emoji: "🏦", title: "a bank's maker-checker rule", paras: [
  "One clerk prepares a large transfer; a second officer must approve it. Small routine transactions go straight through."],
  punch: "Maker prepares, checker approves."},
 why: {paras: ["Agents make confident mistakes. For irreversible, costly or sensitive steps, a human gate prevents harm, satisfies compliance and builds trust."]},
 steps: ["Classify tools/actions by risk.", "Insert an interrupt before risky steps.", "Show the human exactly what will happen.", "Persist state while waiting (durable checkpointer).", "Resume on approve; take the alternative path on reject.", "Log decisions; relax gates where reliability is proven."],
 uses: [
  {t: "Place order", rows: [["Pattern", "Approve/reject with order summary"]]},
  {t: "Wrong product picked", rows: [["Pattern", "Edit state, then resume"]]},
  {t: "Refund amount", rows: [["Pattern", "Intercept tool call, edit amount"]]}],
 tools: "LangGraph interrupts + checkpointers, approval UIs (Slack, web), audit logs.",
 helps: ["Payments, emails, deletions", "Regulated domains", "Low-confidence cases"],
 hurts: ["Gating everything (slow, reviewers rubber-stamp)", "Pauses without durable state"],
 oneliner: "I add human-in-the-loop interrupts at irreversible or sensitive steps (approve/reject, edit state, intercept tool calls, validate output), with durable state while waiting and audit logs, relaxing gates as reliability is proven.",
 hook: "Maker prepares, checker approves."
},
{
 id: "feedback-on-traces", emoji: "👍", name: "Human feedback attached to traces",
 lead: "Thumbs up/down, ratings and comments from users (and labels from experts) are stored against the exact trace of the run they judge, so every complaint can be opened, diagnosed and turned into an eval case.",
 analogy: {emoji: "🧾", title: "a complaint with the bill number", paras: [
  "\"The food was bad\" helps nobody. \"Bill #1427, the paneer was cold\" lets the manager find the order, the cook and the time, and fix the cause."],
  punch: "Complaints need a bill number."},
 why: {paras: ["Feedback without context is a mood. Linked to the trace, it shows the retrieval, prompt version and tool calls behind a bad answer."]},
 steps: ["Return the trace ID with every answer.", "Collect thumbs/ratings/comments in the UI.", "Attach them to the trace in the observability platform.", "Review negative traces weekly; tag causes.", "Add them to eval datasets; fix and re-evaluate."],
 uses: [
  {t: "Capstone", rows: [["Flow", "Streamlit 👍/👎 → submit_feedback(trace_id) → LangSmith"]]},
  {t: "Support bot", rows: [["Flow", "Agent rating after each chat"]]},
  {t: "Expert review", rows: [["Flow", "Doctors label a weekly sample"]]}],
 tools: "LangSmith feedback API (course), Langfuse scores, annotation queues.",
 helps: ["Finding real-world failures", "Growing eval datasets"],
 hurts: ["Feedback nobody reviews", "Treating thumbs as the only quality metric"],
 oneliner: "I return a trace ID with each answer and attach user ratings and comments to that trace, review negative ones weekly, tag causes and convert them into eval cases.",
 hook: "Complaints need a bill number."
},
{
 id: "mcp-protocol", emoji: "🔌", name: "MCP: Model Context Protocol",
 lead: "An open standard for connecting AI applications to tools and data. Tools are written once as MCP servers; any MCP host (an agent, an IDE, a desktop assistant) connects through MCP clients and can discover and call them.",
 analogy: {emoji: "🧳", title: "a universal travel adapter", paras: [
  "Instead of carrying a different plug for every country, one adapter fits every socket. Every device and every wall only needs to support the standard once."],
  punch: "One plug standard for every tool."},
 why: {compare: {head: ["Capability", "Controlled by", "Example"], rows: [["Tools", "Model", "get_formatted_item_context"], ["Resources", "Application", "A product catalogue file"], ["Prompts", "User", "A 'compare products' template"]]}},
 steps: ["Write the tool as a function with a clear docstring.", "Expose it in an MCP server (e.g. FastMCP).", "Run it (stdio locally, HTTP remotely).", "In the host, create an MCP client per server.", "List tools, pass them to the LLM, execute chosen calls via the client.", "Secure: auth, scopes, logging."],
 uses: [
  {t: "Capstone", rows: [["Servers", "items_mcp_server, reviews_mcp_server in Docker"]]},
  {t: "IDE assistants", rows: [["Servers", "Git, files, issue tracker"]]},
  {t: "Enterprise", rows: [["Servers", "CRM, HR system, data warehouse"]]}],
 tools: "FastMCP / official MCP SDKs, LangChain MCP adapters, Claude Desktop and other MCP hosts.",
 helps: ["Reusing tools across agents and teams", "Central auth and logging for tools"],
 hurts: ["Tiny single-agent apps (extra moving parts)", "Exposing write tools without authorisation"],
 oneliner: "MCP standardises tool and data access: servers expose model-controlled tools, application-controlled resources and user-controlled prompts; hosts connect through one client per server, turning N×M integrations into N+M.",
 hook: "One plug standard for every tool."
},
{
 id: "thread-checkpointer", emoji: "📁", name: "Multi-turn memory with a checkpointer and thread IDs",
 lead: "LangGraph saves the full graph state after each step under a thread ID. The next message in the same conversation resumes from that state, so the agent remembers earlier turns; durable storage (Postgres) keeps it across restarts and replicas.",
 analogy: {emoji: "🏥", title: "a patient file at the clinic", paras: [
  "The receptionist pulls your file by patient ID. The doctor reads last visit's notes before asking anything. Without the file, every visit starts from zero."],
  punch: "Pull the file by ID before you start."},
 why: {paras: ["Follow-ups like 'cheaper ones?' only make sense with history. Persistence also lets a run pause for human approval and resume later."]},
 steps: ["Create a thread ID per chat session in the UI.", "Compile the graph with a checkpointer.", "Pass config {thread_id} on every call.", "Use Postgres (not memory) in production.", "Trim or summarise long histories.", "Clean up old threads per retention policy."],
 uses: [
  {t: "Shopping chat", rows: [["Effect", "\"Show me cheaper ones\" refers to last results"]]},
  {t: "Approval flows", rows: [["Effect", "Paused run resumes after manager approves"]]},
  {t: "Debugging", rows: [["Effect", "Replay a thread's state history"]]}],
 tools: "LangGraph InMemorySaver (dev), PostgresSaver (course), Redis/SQLite savers.",
 helps: ["Multi-turn assistants", "Human-in-the-loop pauses"],
 hurts: ["Unbounded state growth", "Sharing thread IDs across users (privacy)"],
 oneliner: "LangGraph checkpointers persist graph state per thread ID after every step, giving multi-turn memory and resumable runs; I use Postgres in production and trim or summarise long histories.",
 hook: "Pull the file by ID."
},
{
 id: "sse-streaming", emoji: "📡", name: "Streaming agent progress with SSE",
 lead: "While the agent works, the backend streams small status updates ('Looking for items…', 'Fetching reviews…') and then the answer over Server-Sent Events, so users see progress instead of a spinner.",
 analogy: {emoji: "🛵", title: "a food delivery tracking screen", paras: [
  "\"Order confirmed → being prepared → rider picked up → 5 minutes away.\" The food takes the same time, but you're calm because you can see it moving."],
  punch: "Show the rider on the map."},
 why: {paras: ["Agent runs take seconds. Perceived latency matters as much as real latency; progress messages and token streaming make the wait feel shorter and build trust."]},
 steps: ["Stream graph events (node start/end) from LangGraph.", "Map them to friendly messages.", "Send as SSE (text/event-stream) from FastAPI.", "UI shows status live, then the final answer.", "Include the trace ID in the final event for feedback.", "Handle reconnects and heartbeats."],
 uses: [
  {t: "Capstone", rows: [["Messages", "Analysing the question… → Planning… → Looking for items…"]]},
  {t: "Deep research tools", rows: [["Messages", "Searching 12 sources…"]]},
  {t: "Chat UIs", rows: [["Messages", "Token-by-token answers"]]}],
 tools: "LangGraph stream modes, FastAPI StreamingResponse, SSE in browsers/Streamlit.",
 helps: ["Multi-step agents", "Long generations"],
 hurts: ["Leaking internal details in status text", "Proxies that buffer streams (configure them)"],
 oneliner: "I stream LangGraph node events as friendly status messages and tokens over SSE, returning the trace ID in the final event, which cuts perceived latency for multi-step agents.",
 hook: "Show the rider on the map."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "agentic-rag": {
  alt: "Left: a vending machine giving the item in slot B4. Right: a librarian who checks two shelves and an archive before handing over the right book.",
  key: [["Vending machine", "static RAG: one fixed retrieval"], ["Librarian choosing shelves", "agent choosing sources (items, reviews, web)"], ["Looking again", "refined second retrieval"]],
  draw: I => [
   I.box(18, 30, 200, 210, "Vending machine"), `<rect x="48" y="70" width="140" height="110" rx="8" class="f-panel"/>`, I.text(118, 125, "slot B4", {size: 14}), I.text(118, 212, "same slot every time", {size: 12.5, cls: "t soft"}),
   I.box(250, 30, 332, 210, "Librarian", {accent: true}), I.person(300, 140, {c: "orange"}),
   ...[["Items shelf", 60], ["Reviews shelf", 120], ["Archive (web)", 180]].map(([t, y]) => [I.arrow(332, 140, 392, y + 16, {accent: true}), I.box(396, y, 170, 40, null), I.text(481, y + 20, t, {size: 13.5, weight: 600})]),
   I.tag(118, 272, "static RAG", {w: 100, soft: true}), I.tag(416, 272, "agent picks where to look", {w: 200})
  ]},
 "corrective-rag": {
  alt: "A parcel is opened before signing: wrong item, so a replacement is requested; the replacement is right and gets signed; a third failure would mean a refund.",
  key: [["Opening the parcel", "grading retrieved results"], ["Asking for a replacement", "rewrite the query and retrieve again"], ["Refund after repeated failure", "honest 'not found' after N tries"]],
  draw: I => [
   I.box(18, 60, 150, 120, "Delivery 1"), I.text(93, 126, "wrong item", {size: 14}), I.cross(93, 158),
   I.arrow(172, 120, 222, 120, {accent: true}), I.text(197, 98, "rewrite", {size: 12.5, cls: "t soft"}),
   I.box(226, 60, 150, 120, "Delivery 2", {accent: true}), I.text(301, 126, "right item", {size: 14, weight: 600}), I.tick(301, 158),
   I.arrow(380, 120, 430, 120), I.box(434, 60, 148, 120, null), I.text(508, 110, "sign + answer", {size: 14, weight: 600}), I.text(508, 140, "(or 'not found'", {size: 12.5, cls: "t soft"}), I.text(508, 160, "after 2 tries)", {size: 12.5, cls: "t soft"}),
   I.tag(300, 240, "grade → rewrite → retry (max 2)", {w: 240})
  ]},
 "agent-fault-tolerance": {
  alt: "A traveller's backup plan: wait for the late train (retry), switch to the bus after repeated delays (circuit breaker + fallback), cancel the wrong hotel booking (rollback).",
  key: [["Wait and check again", "retry with exponential backoff"], ["Switch to the bus", "circuit breaker + fallback"], ["Cancel the wrong booking", "rollback / compensation"]],
  draw: I => [
   ...[["Train late", "wait 1s, 2s, 4s", "retry + backoff"], ["Line keeps failing", "take the bus", "breaker + fallback"], ["Wrong hotel date", "cancel booking", "rollback"]].map(([h, sub, tag], i) => [
     I.box(18 + i * 196, 40, 172, 140, h, {accent: i === 1}), I.text(104 + i * 196, 110, sub, {size: 14}), i === 2 ? I.text(104 + i * 196, 145, "↩", {size: 24}) : i === 1 ? I.text(104 + i * 196, 145, "🚌", {size: 22}) : I.text(104 + i * 196, 145, "⏱", {size: 22}),
     I.tag(104 + i * 196, 216, tag, {w: 150, soft: i !== 1})
   ]),
   I.text(300, 270, "fail soft, never silent", {size: 14, weight: 600})
  ]},
 "hitl-checkpoints": {
  alt: "A bank counter: a clerk prepares a large transfer slip, an officer approves it with a stamp; small slips go straight through.",
  key: [["Clerk preparing the slip", "the agent proposing an action"], ["Officer's stamp", "human approval checkpoint"], ["Small slips straight through", "low-risk actions run automatically"]],
  draw: I => [
   I.person(70, 140, {c: "sky", label: "Clerk = agent"}),
   I.box(130, 60, 170, 110, null), I.text(215, 92, "Transfer ₹2,00,000", {size: 13, weight: 600}), I.text(215, 120, "to: supplier X", {size: 12.5}), I.text(215, 146, "awaiting approval", {size: 12.5, cls: "t soft"}),
   I.arrow(304, 115, 380, 115, {accent: true}),
   I.person(430, 140, {c: "orange", label: "Officer = human"}), `<circle cx="520" cy="80" r="26" class="f-orange"/>`, I.text(520, 80, "OK", {size: 14, cls: "t on-o", weight: 700}),
   I.box(130, 210, 300, 46, null, {dim: true}), I.text(280, 233, "₹500 slips → straight through", {size: 13.5}),
   I.tag(520, 232, "maker → checker", {w: 130})
  ]},
 "feedback-on-traces": {
  alt: "A complaint card saying 'Bill #1427: paneer was cold' is pinned to the matching bill, which links to the cook and the order time.",
  key: [["Complaint with bill number", "feedback attached to a trace ID"], ["The bill", "the trace: retrieval, prompt version, tool calls"], ["Fixing the cause", "eval case + fix"]],
  draw: I => [
   I.box(18, 50, 200, 110, null, {accent: true}), I.text(118, 84, "👎 \"wrong earbuds\"", {size: 14, weight: 600}), I.text(118, 116, "trace #1427", {size: 13, cls: "t soft"}),
   I.arrow(222, 104, 282, 104, {accent: true}),
   I.box(286, 30, 180, 160, "Trace #1427"), I.text(302, 80, "retrieve: 5 items", {size: 12.5, anchor: "start"}), I.text(302, 106, "prompt: v7", {size: 12.5, anchor: "start"}), I.text(302, 132, "tool: items search", {size: 12.5, anchor: "start"}), I.text(302, 158, "answer: …", {size: 12.5, anchor: "start"}),
   I.arrow(470, 104, 510, 104), I.box(514, 64, 70, 80, null), I.text(549, 98, "eval", {size: 13, weight: 600}), I.text(549, 120, "case", {size: 13, weight: 600}),
   I.tag(300, 250, "complaints need a bill number", {w: 230})
  ]},
 "mcp-protocol": {
  alt: "A universal travel adapter in the middle: on the left, different AI apps; on the right, different tool servers; all connect through the same plug.",
  key: [["Different devices", "MCP hosts (agents, IDEs, assistants)"], ["Universal adapter", "the MCP standard (clients ↔ servers)"], ["Different sockets", "MCP servers: items, reviews, CRM"]],
  draw: I => [
   ...["Shopping agent", "IDE assistant", "Desktop chat"].map((t, i) => [I.box(18, 40 + i * 70, 150, 50, null), I.text(93, 65 + i * 70, t, {size: 13.5, weight: 600}), `<path d="M168 ${65 + i * 70} L256 150" class="thick"/>`]),
   `<rect x="256" y="118" width="88" height="64" rx="12" class="f-orange"/>`, I.text(300, 150, "MCP", {size: 16, cls: "t on-o", weight: 700}),
   ...["items server", "reviews server", "CRM server"].map((t, i) => [`<path d="M344 150 L432 ${65 + i * 70}" class="thick"/>`, I.box(432, 40 + i * 70, 150, 50, null), I.text(507, 65 + i * 70, t, {size: 13.5, weight: 600})]),
   I.tag(93, 270, "hosts", {w: 80, soft: true}), I.tag(300, 270, "one standard: N + M", {w: 170}), I.tag(507, 270, "servers", {w: 90, soft: true})
  ]},
 "thread-checkpointer": {
  alt: "A clinic receptionist pulls a patient file by ID; the doctor reads last visit's notes before the new question.",
  key: [["Patient ID", "thread_id"], ["The file", "saved graph state (messages, results)"], ["Reading last notes first", "resuming from the checkpoint"]],
  draw: I => [
   I.box(18, 40, 200, 200, "File cabinet"), ...["thread A12", "thread B07", "thread C33"].map((t, i) => [`<rect x="36" y="${80 + i * 50}" width="164" height="38" rx="6" class="${i === 1 ? "box-o" : "box"}"/>`, I.text(118, 99 + i * 50, t, {size: 13.5, weight: i === 1 ? 700 : null})]),
   I.arrow(222, 150, 284, 150, {accent: true}),
   I.box(288, 70, 150, 150, "Last visit"), I.text(363, 128, "asked: earbuds", {size: 12.5}), I.text(363, 154, "shown: 5 items", {size: 12.5}),
   I.person(510, 150, {c: "orange", label: "Doctor = agent"}), I.bubble(450, 30, 132, 50, ["\"cheaper", "ones?\""], {size: 13}),
   I.tag(300, 272, "resume state by thread ID", {w: 210})
  ]},
 "sse-streaming": {
  alt: "A delivery-app tracking screen with steps: order confirmed, being prepared, rider picked up, arriving; mapped to agent steps: analysing, planning, looking for items, answer.",
  key: [["Tracking steps", "streamed status events (SSE)"], ["Same delivery time", "the agent isn't faster"], ["Calm customer", "lower perceived latency"]],
  draw: I => [
   I.box(150, 14, 300, 250, null),
   ...[["Analysing the question…", true], ["Planning…", true], ["Looking for items: earbuds", true], ["Answer ready", false]].map(([t, done], i) => [`<circle cx="190" cy="${66 + i * 56}" r="11" class="${done ? "f-orange" : "f-panel"}"/>`, I.text(212, 66 + i * 56, t, {size: 14, anchor: "start", weight: i === 2 ? 700 : null}), i < 3 ? `<path d="M190 ${78 + i * 56} V${110 + i * 56}" class="ln"/>` : ""]),
   I.tag(520, 140, "SSE stream", {w: 110}), I.tag(300, 286, "like delivery tracking", {w: 150, soft: true})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
