window.CONCEPTS = [
{
 id: "graph-vs-chain", emoji: "🕸️", name: "Graphs vs chains",
 lead: "A chain runs steps in a straight line. A graph lets steps branch on conditions and loop back, which is how real decisions work: \"if the flight is under budget, book the hotel; otherwise search again\".",
 analogy: {emoji: "🚌", title: "a bus route vs city driving", paras: [
  "A bus follows a fixed route, stop after stop, no matter what (chain).",
  "Driving yourself, you turn at junctions, take detours when there's traffic, and circle back if you missed a turn (graph)."],
  punch: "Chains are bus routes; graphs are real driving."},
 why: {paras: ["Agents are full of if/else and retries. In a chain, you'd wrap every step in if/else and the code gets messy. In a graph, conditions are edges, so they're visible, testable and easy to change."]},
 steps: ["Draw the process as boxes (steps) and arrows (what comes next).", "Mark decision points as conditional arrows.", "Add loops where a step may repeat.", "Implement as a graph (LangGraph)."],
 uses: [
  {t: "Trip booking", rows: [["Graph", "Flight (loop until < $1,500) → hotel (loop) → plan"]]},
  {t: "Email triage", rows: [["Graph", "Classify → spam: bin; legit: draft → notify"]]},
  {t: "Document processing", rows: [["Graph", "Excel → pandas agent; PDF with tables → OCR; text → LLM"]]}],
 helps: ["Conditional logic", "Retries and loops", "Workflows you want to visualise and test"],
 hurts: ["Simple linear tasks (a chain is fine)", "Over-engineering small scripts", "Graphs so big nobody understands them (use subgraphs)"],
 oneliner: "Chains are linear sequences; graphs model branching, merging and cycles explicitly, so conditional logic and loops become edges rather than nested if/else. That's why LangGraph is preferred over LangChain's legacy agents for production agent workflows.",
 hook: "A bus route vs driving yourself through the city."
},
{
 id: "state", emoji: "📁", name: "State",
 lead: "State is the shared data every step of the graph reads and updates: the email, whether it's spam, the draft reply, the messages so far.",
 analogy: {emoji: "🗂️", title: "a file passed between office desks", paras: [
  "The file goes from desk to desk. Each clerk reads it, adds a stamp or a page, and passes it on.",
  "At the end, the file has everything that happened."],
  punch: "State is the file that travels between desks."},
 why: {paras: ["Explicit state makes every step's inputs and outputs clear, makes steps testable, and allows saving (checkpointing) and resuming."]},
 steps: ["Define a typed state (a `TypedDict`) with every key you need.", "Nodes receive the state and return only the keys they change.", "LangGraph merges the updates.", "Use reducers like `add_messages` for keys that should accumulate.", "The final state is returned by `invoke`."],
 uses: [
  {t: "Email agent", rows: [["State", "email, is_spam, spam_reason, email_draft, messages"]]},
  {t: "Vision agent", rows: [["State", "input_file, messages"]]},
  {t: "Expense approval", rows: [["State", "receipt, extracted fields, approval, payout_status"]]}],
 helps: ["Multi-step workflows", "Debugging and testing nodes", "Checkpointing and resume"],
 hurts: ["Missing reducers: messages get overwritten", "Huge state objects", "Keys used before they're set"],
 oneliner: "In LangGraph the state is a typed shared object that every node reads and partially updates; reducers define how updates combine, such as appending messages. Explicit state makes nodes testable and enables checkpointing.",
 hook: "The office file passed from desk to desk."
},
{
 id: "nodes-edges", emoji: "🔀", name: "Nodes and edges",
 lead: "Nodes are the steps (plain Python functions). Edges connect them: a direct edge always goes to the next node; a conditional edge picks the next node based on the state.",
 analogy: {emoji: "🚉", title: "railway stations and tracks", paras: [
  "Stations are where work happens (nodes). Tracks connect them (edges).",
  "At a junction, the signal decides which track the train takes (conditional edge)."],
  punch: "Nodes are stations, edges are tracks, conditional edges are junction signals."},
 why: {paras: ["Separating \"what each step does\" (nodes) from \"what happens next\" (edges) keeps logic clean and visible, and LangGraph can draw it."]},
 steps: ["`add_node(\"classify\", classify_email)`.", "`add_edge(START, \"read\")` for fixed flow.", "`add_conditional_edges(\"classify\", route_fn, {\"spam\": \"handle_spam\", \"legit\": \"draft\"})`.", "`compile()` then `invoke(initial_state)`."],
 uses: [
  {t: "Email sorter", rows: [["Conditional edge", "After classify: spam → bin, legitimate → draft"]]},
  {t: "Loan application", rows: [["Conditional edge", "Score ≥ threshold → approve path"]]},
  {t: "Agent loop", rows: [["Conditional edge", "Tool call? → tools; else → END"]]}],
 helps: ["Readable, testable flows", "Branching logic", "Visual diagrams for stakeholders"],
 hurts: ["Routing on fragile text parsing", "Missing exit edges: infinite loops", "Thinking node order matters (edges do)"],
 oneliner: "Nodes are functions that take state and return updates; edges define control flow: direct edges always proceed, conditional edges call a router on the state to choose the next node. Compiling the graph gives a runnable, drawable workflow.",
 hook: "Stations, tracks and junction signals."
},
{
 id: "tool-loop", emoji: "🔁", name: "The assistant and tools loop",
 lead: "To give a LangGraph agent tools, connect two nodes in a cycle: an assistant node (LLM with tools bound) and a tools node. If the assistant asks for a tool, go to tools and come back; if not, end.",
 analogy: {emoji: "🍳", title: "a chef and a kitchen helper", paras: [
  "The chef (assistant) says \"get me onions\". The helper (tools) fetches them. The chef continues, asks for tomatoes, and so on.",
  "When the chef needs nothing more, the dish is served."],
  punch: "Chef asks, helper fetches, until the dish is ready."},
 why: {paras: ["This two-node cycle is the Thought → Action → Observation loop drawn as a graph: the core of every LangGraph agent (and what `create_react_agent` builds for you)."]},
 steps: ["`llm.bind_tools(tools)`.", "Assistant node: invoke the LLM with messages.", "`ToolNode(tools)` executes requested calls.", "`add_conditional_edges(\"assistant\", tools_condition)`: tool call → tools, else END.", "`add_edge(\"tools\", \"assistant\")` to loop back."],
 uses: [
  {t: "\"Divide 6790 by 5\"", rows: [["Loop", "assistant → divide → assistant → END"]]},
  {t: "\"What should I buy for dinner?\" (image)", rows: [["Loop", "assistant → extract_text → assistant → END"]]},
  {t: "\"Count items, divide by 50\"", rows: [["Loop", "Two tool loops before END"]]}],
 helps: ["Any tool-using agent in LangGraph", "Understanding create_react_agent", "Adding tools without changing the graph"],
 hurts: ["No recursion limit: runaway loops", "Tool listed in the prompt but not bound", "Irreversible tools without approval"],
 oneliner: "A LangGraph tool agent is an assistant node with tools bound to the LLM, cycling with a ToolNode via tools_condition: tool calls route to tools and back, while a plain response routes to END. Adding a tool means adding it to the bound list; the graph is unchanged.",
 hook: "The chef asks, the helper fetches, until the dish is ready."
},
{
 id: "checkpointing", emoji: "💾", name: "Checkpointing and human-in-the-loop interrupts",
 lead: "A checkpointer saves the graph's state after every step. That lets a run resume after a crash, and pause for a human to approve before a risky node, even days later.",
 analogy: {emoji: "🎮", title: "save points and a pause button", paras: [
  "Save points mean a crash doesn't restart the game. The pause button means you can stop at the boss fight, ask a friend, then continue."],
  punch: "Checkpoints save progress; interrupts pause for a human."},
 why: {paras: ["Production agents run long, call flaky APIs and take actions that need approval (send email, pay). Durable state makes them reliable and auditable."]},
 steps: ["`graph = builder.compile(checkpointer=...)` (memory, SQLite or Postgres).", "Run with a `thread_id` per conversation or business object.", "Add an interrupt before risky nodes (e.g. send_email).", "Show the human the draft; resume with their decision.", "Make side-effect nodes idempotent."],
 uses: [
  {t: "Email sending", rows: [["Interrupt", "Before send_html_email"]]},
  {t: "Expense approval", rows: [["Interrupt", "Amount > $500 waits for a manager"]]},
  {t: "Long research", rows: [["Checkpoint", "Resume after a crash at step 9"]]}],
 helps: ["Long or expensive runs", "Approvals and audits", "Multi-turn conversations"],
 hurts: ["Non-idempotent side effects repeated on resume", "State schema changes breaking saved runs", "In-memory checkpointers in production"],
 oneliner: "LangGraph checkpointers persist state after each step under a thread ID, enabling resume after failures, inspection and human-in-the-loop interrupts before risky nodes. In production I use a durable store like Postgres and make side-effect nodes idempotent.",
 hook: "Video-game save points plus a pause button for the boss fight."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const dot = (x, y, on) => `<circle cx="${x}" cy="${y}" r="10" class="${on ? "f-orange" : "f-sky"}"/>`;
const P = {
 "graph-vs-chain": {
  alt: "Left: a bus follows a fixed route, stop after stop. Right: driving yourself, you turn at junctions, take detours, and circle back if you missed a turn.",
  key: [["Bus route, stop after stop", "a chain: fixed steps in a fixed order"], ["Turning at junctions", "conditional edges: the next step depends on the state"], ["Circling back", "loops: retry or repeat a step"], ["City driving", "a graph (LangGraph)"]],
  draw: I => [
   I.box(18, 24, 250, 210, "Bus route = chain"),
   `<path d="M50 130 H236" class="thick"/>`, ...[50, 112, 174, 236].map((x, i) => [dot(x, 130), I.text(x, 160, "Stop " + (i + 1), {size: 12, cls: "t soft"})]),
   I.box(292, 24, 290, 210, "City driving = graph", {accent: true}),
   `<path d="M320 180 H420 M420 180 L480 100 M420 180 L540 180 M480 100 L540 180" class="thick"/>`,
   dot(320, 180), dot(420, 180, true), dot(480, 100), dot(540, 180),
   I.arrow(540, 168, 432, 168, {accent: true, dash: true, curve: [486, 130]}),
   I.text(420, 210, "junction", {size: 12, cls: "t soft"}), I.text(520, 74, "detour", {size: 12, cls: "t soft"}), I.text(540, 210, "goal", {size: 12, cls: "t soft"}),
   I.tag(143, 270, "fixed order", {w: 110, soft: true}), I.tag(437, 270, "branches + loops", {w: 140})
  ]},
 "state": {
  alt: "A file is passed from desk to desk; each clerk reads it, adds a stamp or a page, and passes it on; at the end the file has everything that happened.",
  key: [["The file", "the state: a shared dictionary (TypedDict) passed between nodes"], ["Each clerk adds a stamp", "each node returns updates to the state"], ["File at the end", "the full record: messages, results, decisions"]],
  draw: I => [
   ...["Desk 1", "Desk 2", "Desk 3"].map((d, i) => [
     I.person(90 + i * 190, 80, {c: "sky", label: d}),
     I.doc(70 + i * 190, 150, {w: 44 + i * 6, h: 58}),
     ...Array.from({length: i + 1}, (_, k) => `<circle cx="${100 + i * 190 + k * 12}" cy="${196}" r="6" class="f-orange"/>`),
     i < 2 ? I.arrow(140 + i * 190, 180, 252 + i * 190, 180, {accent: true}) : ""
   ]),
   I.text(300, 240, "each desk adds a stamp, the file keeps everything", {size: 14, weight: 600}),
   I.tag(300, 276, "file = state", {w: 110})
  ]},
 "nodes-edges": {
  alt: "Railway stations connected by tracks; at a junction a signal decides which track the train takes.",
  key: [["Stations", "nodes: Python functions that do work"], ["Tracks", "edges: fixed connections between nodes"], ["Junction signal", "a conditional edge: a function that picks the next node"]],
  draw: I => [
   `<path d="M70 150 H270 M270 150 L430 70 M270 150 L430 230" class="thick"/>`,
   ...[["Start", 70, 150], ["Classify", 270, 150], ["Answer", 430, 70], ["Ask human", 430, 230]].map(([t, x, y], i) => [`<circle cx="${x}" cy="${y}" r="16" class="${i === 1 ? "f-orange" : "f-sky"}"/>`, I.text(x + (i > 1 ? 28 : 0), y + (i > 1 ? 0 : 36), t, {size: 14, weight: 600, anchor: i > 1 ? "start" : "middle"})]),
   `<rect x="256" y="84" width="18" height="36" rx="4" class="f-ink"/><circle cx="265" cy="94" r="5" class="f-good"/><circle cx="265" cy="110" r="5" class="f-bad"/>`, I.text(248, 106, "signal", {size: 12.5, cls: "t soft", anchor: "end"}),
   I.tag(130, 40, "station = node", {w: 130}), I.tag(170, 230, "track = edge", {w: 110}), I.tag(470, 276, "signal = conditional edge", {w: 190})
  ]},
 "tool-loop": {
  alt: "A chef asks a helper for onions, the helper fetches them, the chef asks for tomatoes, and so on; when the chef needs nothing more, the dish is served.",
  key: [["Chef", "the assistant node: the LLM decides what it needs"], ["Helper fetching onions", "the tools node runs the requested tool"], ["Back and forth", "the loop: assistant → tools → assistant"], ["Needs nothing more → serve", "tools_condition routes to END"]],
  draw: I => [
   I.person(120, 140, {c: "orange", label: "Chef = assistant"}),
   I.person(400, 140, {c: "sky", label: "Helper = tools"}),
   I.arrow(160, 110, 360, 110, {curve: [260, 60], accent: true}), I.text(260, 64, "\"get onions\"", {size: 13.5, weight: 600}),
   I.arrow(370, 150, 162, 150, {curve: [266, 220]}), I.text(266, 210, "onions", {size: 13.5}),
   I.arrow(120, 204, 120, 240, {dash: true}), I.box(40, 244, 160, 42, null, {accent: true}), I.text(120, 265, "nothing more → serve", {size: 13, weight: 600}),
   I.tag(256, 265, "→ END", {w: 80})
  ]},
 "checkpointing": {
  alt: "A video game with save points along the way and a pause button at the boss fight, where you ask a friend before continuing.",
  key: [["Save points", "a checkpointer saving state after every step (per thread_id)"], ["Crash doesn't restart the game", "resume from the last saved step"], ["Pause at the boss fight", "interrupt before a risky node"], ["Asking a friend", "human approval, then resume"]],
  draw: I => [
   `<path d="M30 160 H570" class="thick"/>`,
   ...[100, 220, 340].map((x, i) => [`<rect x="${x - 14}" y="142" width="28" height="36" rx="4" class="f-sky"/>`, I.text(x, 196, "save " + (i + 1), {size: 12.5, cls: "t soft"})]),
   `<rect x="452" y="134" width="44" height="52" rx="8" class="f-orange"/><rect x="465" y="146" width="6" height="28" class="f-panel"/><rect x="477" y="146" width="6" height="28" class="f-panel"/>`, I.text(474, 206, "pause", {size: 13, weight: 600}),
   I.text(540, 196, "boss", {size: 13, cls: "t soft"}),
   I.person(474, 52, {c: "sky"}), I.text(410, 46, "friend: \"go ahead\"", {size: 13, anchor: "end", weight: 600}),
   I.tag(220, 250, "save points = checkpointer", {w: 210}), I.tag(474, 250, "pause = interrupt", {w: 140})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
