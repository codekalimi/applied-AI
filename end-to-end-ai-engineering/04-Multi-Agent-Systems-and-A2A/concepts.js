window.CONCEPTS = [
{
 id: "multi-agent-system", emoji: "🏥", name: "Multi-agent systems and when to use them",
 lead: "Several autonomous agents, each with its own job, tools and partial view, working together. Worth it when one agent is overloaded with tools or context, or when tasks need different expertise, permissions or teams.",
 analogy: {emoji: "🏥", title: "a hospital, not one doctor", paras: [
  "One doctor can't be receptionist, surgeon, pharmacist and billing clerk. A hospital has specialists, a shared patient file and a duty doctor who decides who sees the patient next. For a cold, though, one GP is enough."],
  punch: "Specialists for surgery, one GP for a cold."},
 why: {compare: {head: ["Benefit", "Cost"], rows: [["Specialisation", "More LLM calls"], ["Modularity", "Coordination bugs"], ["Less confusion per agent", "Harder tracing and evals"], ["Different models per agent", "More latency"]]}},
 steps: ["Start with one agent; trace its failures.", "Name the failure a split would fix.", "Split off one specialist with narrow tools.", "Add coordination (router or coordinator).", "Share state through one source of truth.", "Evaluate end-to-end and per agent."],
 uses: [
  {t: "Shopping assistant", rows: [["Agents", "Coordinator, Product Q&A, Cart, Warehouse"]]},
  {t: "Travel planning", rows: [["Agents", "Flights, hotels, weather, itinerary writer"]]},
  {t: "Deep research", rows: [["Agents", "Planner, searchers, writer, critic"]]}],
 tools: "LangGraph (course), CrewAI, Google ADK, A2A for cross-framework agents.",
 helps: ["Many tools and mixed responsibilities", "Work owned by different teams"],
 hurts: ["Simple Q&A or two-step tasks", "Tight latency budgets", "Teams without tracing and evals"],
 oneliner: "I split into multiple agents only when traces show one agent failing from tool overload, context overload or mixed permissions, then keep one coordinator, narrow workers and a single source of truth.",
 hook: "Specialists for surgery, one GP for a cold."
},
{
 id: "coordinator-pattern", emoji: "🧭", name: "Coordinator (supervisor) and planning",
 lead: "A coordinator agent turns the request into a plan of steps with owners, delegates each step to a worker, takes control back after each one, checks the new state and re-plans or finishes.",
 analogy: {emoji: "🏏", title: "a cricket captain", paras: [
  "The captain decides who bowls the next over based on the score and pitch. Bowlers bowl and hand the ball back; they don't negotiate among themselves mid-match. If a bowler is hit for runs, the captain changes the plan."],
  punch: "The captain picks the bowler, every over."},
 why: {compare: {head: ["", "Centralised", "Decentralised"], rows: [["Control", "One planner", "Agents hand off"], ["Tracing", "Easy", "Hard"], ["Risk", "Bottleneck", "Loops, duplication"]]}},
 steps: ["Coordinator writes a structured plan (steps, agent, inputs).", "Delegate the first step.", "Worker writes results to shared state.", "Control returns to the coordinator.", "Check state vs plan; re-plan if needed.", "Finish with a confirmation; enforce a hop limit."],
 uses: [
  {t: "\"Find it, check stock, add it\"", rows: [["Plan", "Q&A → Warehouse → Cart → confirm"]]},
  {t: "Out of stock", rows: [["Re-plan", "Suggest next-best product or ask the user"]]},
  {t: "Simple question", rows: [["Short path", "Router sends straight to Q&A"]]}],
 tools: "LangGraph supervisor graphs, structured outputs for plans, CrewAI hierarchical process.",
 helps: ["Multi-step requests across specialists", "Audit trails and global rules"],
 hurts: ["Simple requests (add a short path)", "Coordinators fed raw worker outputs (context bloat)"],
 oneliner: "A coordinator produces a structured plan, delegates steps to specialised workers, regains control after each, re-plans from shared state, and enforces hop limits, giving traceable multi-agent control.",
 hook: "The captain picks the bowler."
},
{
 id: "task-tagging", emoji: "🏷️", name: "Clear task boundaries (task tagging)",
 lead: "Every delegated task says exactly what to do, with which inputs, what success looks like and what not to worry about, so workers don't overlap, redo work or wander.",
 analogy: {emoji: "📝", title: "a contractor's work order", paras: [
  "\"Fix the bathroom\" gets you anything. \"Replace the leaking tap in bathroom 2 with the Jaquar model, don't touch the tiles, done by Friday\" gets exactly that."],
  punch: "Say the job, the limits and the finish line."},
 why: {paras: ["Vague delegation causes ping-pong loops, duplicated searches and agents doing others' jobs. Precise tasks make workers simple and testable."]},
 steps: ["Give each sub-task an action, owner and inputs.", "State success criteria and output format.", "State what's out of scope.", "Pass references to existing results instead of asking to redo them.", "Validate worker output against the contract."],
 uses: [
  {t: "Search step", rows: [["Tag", "\"List headphones under $200, sorted by rating; return IDs + prices\""]]},
  {t: "Review step", rows: [["Tag", "\"From these IDs, pick the top-rated; don't search again\""]]},
  {t: "Cart step", rows: [["Tag", "\"Add product <ID>, quantity 1, for user <U>\""]]}],
 tools: "Pydantic schemas for task inputs/outputs, structured plans.",
 helps: ["Preventing loops and duplicate work", "Testing workers in isolation"],
 hurts: ["Over-specified tasks that block reasonable judgement"],
 oneliner: "I give every delegated task a precise contract (action, inputs, success criteria, out-of-scope items and output schema), which prevents overlap, loops and redundant work between agents.",
 hook: "Job, limits, finish line."
},
{
 id: "shared-state-sync", emoji: "📋", name: "Shared state and synchronisation",
 lead: "Agents need one consistent view of the working data (conversation, plan, cart). A shared store acts as the single source of truth; events notify changes; locks and atomic updates stop two agents overwriting each other.",
 analogy: {emoji: "🍳", title: "a restaurant kitchen's order board", paras: [
  "Every order is on one board. A cook marks a dish when they take it so nobody cooks it twice. When it's ready, a bell rings for the waiter."],
  punch: "One board, mark it, ring the bell."},
 why: {compare: {head: ["Problem", "Fix"], rows: [["Race conditions", "Atomic updates / locks"], ["Duplicate work", "Task reservation, shared results"], ["Stale reads", "Read fresh from the source of truth"], ["Deadlocks", "Timeouts, ordering rules"]]}},
 steps: ["Choose the source of truth (graph state, DB table, Redis).", "All agents read and write it, never private copies.", "Use transactions for shared resources (cart).", "Reserve tasks before working on them.", "Publish events when async agents need to react.", "Monitor conflicts and retries."],
 uses: [
  {t: "Capstone", rows: [["Truth", "LangGraph state + Postgres cart table"]]},
  {t: "Coupons", rows: [["Risk", "Two agents apply discounts → use a transaction"]]},
  {t: "Inventory", rows: [["Event", "item_added → reserve stock"]]}],
 tools: "LangGraph state, PostgreSQL transactions, Redis, message queues (Kafka, SQS, Pub/Sub).",
 helps: ["Several agents touching the same data", "Asynchronous agents"],
 hurts: ["Heavy locking that slows everything", "Event systems for agents that run in one process"],
 oneliner: "I keep one source of truth for shared working state (graph state plus a transactional DB for things like carts), use atomic updates and task reservation to avoid races, and add pub/sub only for asynchronous agents.",
 hook: "One board, mark it, ring the bell."
},
{
 id: "a2a-protocol", emoji: "🤝", name: "A2A: agent-to-agent protocol",
 lead: "An open protocol from Google (April 2025) that lets agents built by different teams and frameworks discover each other and exchange tasks and messages as peers over standard web tech (HTTP, JSON-RPC, SSE).",
 analogy: {emoji: "📑", title: "companies trading with standard purchase orders", paras: [
  "Two companies with completely different internal software still trade smoothly: a public catalogue says what each sells, a standard purchase-order format says what's wanted, and order statuses track progress."],
  punch: "A shared catalogue, a standard order form, tracked status."},
 why: {compare: {head: ["Piece", "Role"], rows: [["Agent card", "Discovery: /.well-known/agent.json"], ["Skills", "What the agent can do"], ["Tasks", "Lifecycle: submitted → working → completed"], ["Messages / artifacts", "Typed parts: text, files, data"]]}},
 steps: ["Publish an agent card (name, URL, capabilities, skills).", "Client agent discovers it and authenticates.", "Send a task with a message.", "Track status (stream updates or push notifications).", "Receive artifacts; handle failure and timeouts.", "Propagate trace IDs for observability."],
 uses: [
  {t: "Cross-team ordering", rows: [["Example", "LangGraph supervisor → CrewAI ordering agent"]]},
  {t: "Vendor agents", rows: [["Example", "Your assistant asks a courier's agent for delivery slots"]]},
  {t: "Enterprise", rows: [["Example", "HR agent asks the IT agent to provision a laptop"]]}],
 tools: "A2A SDKs, Google ADK, frameworks with A2A adapters; MCP for tools alongside.",
 helps: ["Agents owned by different teams or vendors", "Long-running delegated tasks"],
 hurts: ["Agents inside one codebase (just call functions)", "Wrapping simple tools as agents (use MCP)"],
 oneliner: "A2A standardises agent-to-agent collaboration: agent cards for discovery, tasks with lifecycles, typed messages and artifacts over HTTP/JSON-RPC with streaming; I use MCP for tools and A2A for peer agents.",
 hook: "Shared catalogue, standard order, tracked status."
},
{
 id: "mcp-vs-a2a", emoji: "⚖️", name: "MCP vs A2A",
 lead: "MCP connects an agent to tools and data (functions it calls). A2A connects an agent to other agents (peers with their own reasoning that accept tasks). Many systems use both.",
 analogy: {emoji: "🏢", title: "using office equipment vs asking a colleague", paras: [
  "Using the printer or the database is like MCP: you operate a tool directly. Asking the finance team to approve a budget is like A2A: another thinking party takes the task and comes back with a result."],
  punch: "Use the printer; ask the colleague."},
 why: {compare: {head: ["", "MCP", "A2A"], rows: [["Connects", "Agent ↔ tools/data", "Agent ↔ agent"], ["Other side", "Deterministic functions", "Reasoning agent"], ["Units", "Tools, resources, prompts", "Tasks, messages, artifacts"], ["Discovery", "List tools", "Agent card"]]}},
 steps: ["Is the other side a function? Use MCP.", "Is it an autonomous agent owned by someone else? Use A2A.", "Expose your agent's own tools via MCP.", "Expose your agent itself via A2A if others delegate to it.", "Secure and trace both."],
 uses: [
  {t: "Capstone", rows: [["MCP", "items and reviews search"], ["A2A", "an external ordering agent"]]},
  {t: "Support", rows: [["MCP", "CRM lookup"], ["A2A", "billing team's agent"]]}],
 tools: "MCP SDKs / FastMCP; A2A SDKs / ADK.",
 helps: ["Clean architecture boundaries", "Interview clarity"],
 hurts: ["Using A2A for simple functions", "Using MCP to fake multi-agent conversations"],
 oneliner: "MCP is for agent-to-tool access (model-controlled tools, resources, prompts); A2A is for agent-to-agent delegation (agent cards, tasks, artifacts). Tools go in MCP servers; peer agents go behind A2A.",
 hook: "Use the printer; ask the colleague."
},
{
 id: "hop-limits", emoji: "🔂", name: "Hop limits and loop guards for agent conversations",
 lead: "Caps on how many times control can pass between agents in one request, plus detection of repeated hand-offs, with a graceful fallback when the cap is hit.",
 analogy: {emoji: "🏛️", title: "a government office's counter-to-counter runaround", paras: [
  "Counter 3 sends you to counter 7, which sends you back to counter 3. A good office has a rule: after two transfers, a supervisor handles your case."],
  punch: "Two transfers, then a supervisor."},
 why: {paras: ["Agents with unclear boundaries can ping-pong forever, burning money and time. Limits make cost and latency predictable and surface design bugs."]},
 steps: ["Count hand-offs in state.", "Stop at a maximum (e.g. 4–6 per request).", "Detect the same agent pair repeating.", "Return a fallback or escalate to a human.", "Log and alert on limit hits; fix boundaries."],
 uses: [
  {t: "Q&A ↔ cart loop", rows: [["Guard", "Stop after 2 repeats; coordinator decides"]]},
  {t: "Research crew", rows: [["Guard", "Max 10 searches total"]]},
  {t: "Remote A2A agent", rows: [["Guard", "Timeout + fallback path"]]}],
 tools: "LangGraph recursion limits and counters in state, timeouts, tracing alerts.",
 helps: ["Predictable cost", "Exposing unclear task boundaries"],
 hurts: ["Limits set too low for genuine multi-step work"],
 oneliner: "I bound multi-agent conversations with hop counters, repeated-hand-off detection and timeouts, returning a fallback or escalating, and treat limit hits as signals to fix agent boundaries.",
 hook: "Two transfers, then a supervisor."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "multi-agent-system": {
  alt: "A hospital with a duty doctor directing a patient to a specialist, a pharmacist and billing, all sharing one patient file; beside it, a single GP handling a cold.",
  key: [["Specialists", "worker agents with narrow tools"], ["Duty doctor", "coordinator / router"], ["Shared patient file", "shared state"], ["GP for a cold", "a single agent for simple tasks"]],
  draw: I => [
   I.box(18, 20, 400, 250, "Hospital = multi-agent"),
   I.person(90, 120, {c: "orange", label: "Duty doctor"}),
   ...[["Q&A", 70], ["Warehouse", 140], ["Cart", 210]].map(([t, y]) => [I.arrow(130, 110, 226, y, {accent: true}), I.box(230, y - 20, 120, 40, null), I.text(290, y, t, {size: 13.5, weight: 600})]),
   I.doc(372, 110, {w: 34, h: 46}), I.text(389, 176, "file", {size: 12, cls: "t soft"}),
   I.box(440, 80, 142, 150, "Cold?"), I.person(511, 160, {c: "sky", label: "one GP"}),
   I.tag(511, 262, "one agent is enough", {w: 150, soft: true})
  ]},
 "coordinator-pattern": {
  alt: "A cricket captain in the centre giving the ball to different bowlers in turn, with the ball returning to him after each over.",
  key: [["Captain", "coordinator with the plan"], ["Bowlers", "worker agents"], ["Ball returning each over", "control comes back after every step"], ["Changing bowlers", "re-planning from the new state"]],
  draw: I => [
   I.person(300, 84, {c: "orange", label: "Captain = coordinator"}),
   ...[["Q&A", 110], ["Warehouse", 300], ["Cart", 490]].map(([t, x]) => [I.person(x, 222, {c: "sky", label: t}), I.arrow(300 + (x - 300) * 0.2, 150, x - (x - 300) * 0.1, 188, {accent: true})]),
   I.tag(300, 30, "plan → delegate → take back → re-plan", {w: 280})
  ]},
 "task-tagging": {
  alt: "Two work orders: a vague one saying 'Fix the bathroom' with a cross, and a precise one listing the job, the limit and the deadline with a tick.",
  key: [["Vague order", "loose delegation (\"find headphones\")"], ["Precise work order", "a task contract with inputs, scope, success criteria"]],
  draw: I => [
   I.box(18, 40, 250, 180, "Vague"), I.text(143, 120, "\"Fix the bathroom\"", {size: 15}), I.cross(143, 180),
   I.box(292, 40, 290, 180, "Task contract", {accent: true}),
   ...["job: replace tap, bathroom 2", "inputs: Jaquar model", "out of scope: tiles", "done: by Friday"].map((t, i) => I.text(310, 82 + i * 30, "• " + t, {size: 13.5, anchor: "start"})), I.tick(437, 204),
   I.tag(143, 254, "agents wander", {w: 120, soft: true}), I.tag(437, 254, "job · limits · finish line", {w: 200})
  ]},
 "shared-state-sync": {
  alt: "A kitchen order board with three orders; one is marked as taken by a cook, a bell rings for a finished dish, and two cooks look at the same board.",
  key: [["Order board", "single source of truth (state / DB)"], ["Marking a dish as taken", "task reservation / locks"], ["Bell ringing", "events (pub/sub)"]],
  draw: I => [
   I.box(150, 20, 300, 180, "Order board", {accent: true}),
   ...[["#12 dosa", "taken: cook A"], ["#13 biryani", "free"], ["#14 paneer", "ready 🔔"]].map(([o, s], i) => [I.text(172, 72 + i * 40, o, {size: 14, anchor: "start", weight: 600}), I.text(428, 72 + i * 40, s, {size: 13, anchor: "end", cls: "t soft"})]),
   I.person(80, 150, {c: "sky", label: "Cook A"}), I.person(520, 150, {c: "sky", label: "Cook B"}),
   I.arrow(110, 120, 146, 90), I.arrow(490, 120, 454, 90),
   I.tag(300, 240, "one truth · reserve · notify", {w: 220})
  ]},
 "a2a-protocol": {
  alt: "Two companies exchange a standard purchase order: one reads the other's public catalogue card, sends an order form, and watches the status move from received to shipped.",
  key: [["Public catalogue card", "A2A agent card (/.well-known/agent.json)"], ["Standard order form", "task + message"], ["Status updates", "task lifecycle (submitted → working → completed)"]],
  draw: I => [
   I.box(18, 40, 170, 190, "Your agent"), I.text(103, 120, "LangGraph", {size: 14}), I.text(103, 146, "coordinator", {size: 13, cls: "t soft"}),
   I.box(412, 40, 170, 190, "Partner agent", {accent: true}), I.text(497, 120, "CrewAI", {size: 14}), I.text(497, 146, "ordering", {size: 13, cls: "t soft"}),
   I.box(222, 30, 156, 54, null), I.text(300, 50, "agent card", {size: 13, weight: 600}), I.text(300, 70, "skills, URL", {size: 12, cls: "t soft"}),
   I.arrow(192, 120, 408, 120, {accent: true}), I.text(300, 106, "task: PlaceOrder", {size: 13, weight: 600}),
   I.arrow(408, 170, 192, 170, {dash: true}), I.text(300, 192, "working → completed", {size: 12.5, cls: "t soft"}),
   I.tag(300, 270, "discover · send task · track status", {w: 260})
  ]},
 "mcp-vs-a2a": {
  alt: "An office worker uses a printer and a database directly (MCP) and separately hands a request to a colleague in finance who thinks and replies (A2A).",
  key: [["Printer, database", "MCP tools and resources"], ["Colleague in finance", "a peer agent reached via A2A"]],
  draw: I => [
   I.person(300, 150, {c: "orange", label: "Your agent"}),
   I.box(18, 50, 180, 70, null), I.text(108, 85, "🖨 printer / DB", {size: 14, weight: 600}),
   I.box(18, 160, 180, 70, null), I.text(108, 195, "🔍 search tool", {size: 14, weight: 600}),
   I.arrow(266, 130, 202, 90), I.arrow(266, 160, 202, 192),
   I.person(500, 150, {c: "sky", label: "Finance colleague"}), I.bubble(440, 40, 140, 50, ["\"I'll review", "and reply\""], {size: 13}),
   I.arrow(334, 140, 466, 140, {accent: true}),
   I.tag(108, 266, "MCP = use a tool", {w: 140}), I.tag(500, 266, "A2A = ask an agent", {w: 150})
  ]},
 "hop-limits": {
  alt: "A citizen bounced between counter 3 and counter 7; after two transfers a supervisor steps in.",
  key: [["Counter-to-counter bouncing", "agents handing a task back and forth"], ["Two-transfer rule", "hop limit + loop detection"], ["Supervisor", "fallback or human escalation"]],
  draw: I => [
   I.box(30, 60, 140, 90, "Counter 3"), I.box(430, 60, 140, 90, "Counter 7"),
   I.arrow(174, 90, 426, 90, {accent: true}), I.arrow(426, 120, 174, 120, {accent: true}),
   I.person(300, 172, {c: "sky", label: "the task"}),
   I.box(200, 244, 200, 44, null, {dim: true}), I.text(300, 266, "after 2 → supervisor", {size: 14, weight: 600}),
   I.tag(300, 40, "hop limit + loop guard", {w: 180})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
