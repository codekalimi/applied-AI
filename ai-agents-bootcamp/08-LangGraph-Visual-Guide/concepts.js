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
