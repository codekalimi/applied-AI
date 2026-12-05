window.NOTES = {
brand: "Sprint 4 · Multi-agent + A2A",
footer: "A visual explanation of Sprint 4 of the End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI), written from the sprint's written lessons, the hands-on descriptions and the sprint review recording. The multi-agent code itself was shown in videos; snippets here are simplified.",
hero: {
 h1: "One agent with every tool gets confused. Sprint 4 splits the assistant into specialists: a coordinator that plans, a product Q&A agent, a shopping-cart agent and a warehouse manager, talking through shared state and, across frameworks, through A2A.",
 lead: "Sprint 4 covers <b>multi-agent systems</b>: what they are and <b>when they're worth it</b>; <b>planning, delegation and routing</b> (centralised supervisor vs decentralised hand-offs); <b>synchronisation and shared memory</b> (blackboard state, pub/sub, locks); and <b>agent-to-agent communication</b> with Google's <b>A2A protocol</b> (agent cards, tasks, messages). In the capstone, a <b>Coordinator Agent</b> plans multi-step requests and routes to a <b>Product Q&A Agent</b>, a new <b>Shopping Cart Agent</b> (Postgres cart tables and tools, live cart in the UI) and a <b>Warehouse Manager Agent</b> (stock data).",
 three: "Split into multiple agents only when one agent struggles: too many tools, overloaded context, or genuinely different expertise. Keep one planner in control for clarity, give each worker a narrow job and tools, and share state through a single source of truth. Use a protocol like A2A when agents are built by different teams or frameworks.",
 stations: [["what", "What a MAS is", "Autonomous specialists"], ["when", "When to use one", "And when not"], ["routing", "Planning + routing", "Supervisor vs hand-offs"], ["sync", "Shared memory", "Blackboard, pub/sub, locks"], ["a2a", "A2A protocol", "Agent cards, tasks"], ["cart", "Cart agent", "Postgres tools", 1], ["coordinator", "Coordinator", "Plan → delegate → replan", 1], ["warehouse", "Warehouse agent", "Stock checks", 1]]
},
sections: [
{id: "what", nav: "What a MAS is", part: "Multi-agent systems", h2: "Several autonomous agents, each with a local view, working together (or against each other)",
 html: `<div class="two"><div>
 <p>A <b>multi-agent system (MAS)</b> is "a computerised system composed of multiple interacting intelligent agents" in a shared environment. The lesson notes the recent name for LLM versions: <b>agentic AI</b>.</p>
 <ul class="clean"><li><b>Autonomy</b>: each agent controls its own actions and state.</li><li><b>Local view</b>: no agent sees everything; global behaviour emerges from sharing information.</li><li><b>Decentralisation</b>: control is distributed; a "manager", if present, coordinates rather than dictates.</li></ul>
 <p>Interactions can be <b>cooperation</b> (common goal), <b>coordination</b> (dependencies and order) or <b>competition</b> (different goals, e.g. negotiation).</p>
 <div class="card"><h4>Frameworks in this sprint</h4><p><b>LangGraph</b> (the capstone's graph), <b>CrewAI</b> as an alternative for role-based crews, and Google's <b>ADK</b>. Agents built in different frameworks can talk through <b>A2A</b>.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a hospital, not a single doctor</h4><p>One doctor can't be the receptionist, surgeon, pharmacist and billing clerk at once. A hospital has specialists, a shared patient file, and a duty doctor who decides who sees the patient next.</p></div>
 <div class="card"><h4>The capstone's agents</h4><ul class="clean"><li><b>Coordinator</b>: plans the steps, routes to workers, takes control back and re-plans.</li><li><b>Product Q&amp;A Agent</b>: the Sprint 3 agent (items + reviews via MCP).</li><li><b>Shopping Cart Agent</b>: add, view and remove cart items (Postgres).</li><li><b>Warehouse Manager Agent</b>: stock availability from a warehouse table.</li></ul></div>
 </div></div>`},
{id: "when", nav: "When to use", part: "Why and when to use multiple agents", h2: "Multi-agent is a cost you pay for modularity and specialisation, so make sure you need it",
 html: `<div class="two"><div>
 <h4>Benefits the lesson lists</h4><ul class="clean"><li><b>Distributed problem solving</b>: split work, run parts in parallel.</li><li><b>Specialisation</b>: tuned prompts, tools, even different models per agent (a big LLM for reasoning, a small one or plain code for lookups).</li><li><b>Modularity</b>: change one agent without breaking others; easier debugging.</li><li><b>Less complexity per agent</b>: fewer tools and instructions each, so fewer wrong tool choices.</li><li><b>Robustness and scalability</b>: add agents for new capabilities.</li></ul>
 </div><div>
 <h4>Signs you need it</h4><ul class="clean"><li>One agent has too many tools and keeps picking the wrong one.</li><li>Its context mixes search results, cart data and dialogue until answers degrade.</li><li>Tasks need different expertise, permissions or teams.</li></ul>
 <div class="card bad"><h4>Costs</h4><p>More LLM calls and latency, coordination bugs (loops, duplicated work, conflicting updates), harder tracing and evaluation. The instructor's earlier warning still holds: reliable fully autonomous multi-agent systems are not here yet, so keep the topology simple.</p></div>
 <div class="analogy"><h4>Analogy: a wedding with too much for one person</h4><p>One cousin can manage a small family dinner. A 500-guest wedding needs a caterer, a decorator, a DJ and a planner who coordinates them. Hiring all of them for the dinner would be absurd.</p></div>
 </div></div>`},
{id: "routing", nav: "Planning + routing", part: "Planning, delegation and task routing", h2: "Who decides what happens next: one supervisor, or the agents themselves?",
 html: `<div class="two"><div>
 <h4>Task planning: intent → plan</h4><p>Turn "Add the top-rated headphones under $200 to my cart" into ordered sub-tasks with owners. Plans can be generated by an LLM as structured output, e.g. a list of steps:</p>
 <div class="term">[{<span class="y">"action"</span>: <span class="y">"search_products"</span>, <span class="y">"query"</span>: <span class="y">"headphones under $200"</span>, <span class="y">"agent"</span>: <span class="y">"ProductQAAgent"</span>},
 {<span class="y">"action"</span>: <span class="y">"pick_top_rated"</span>, <span class="y">"agent"</span>: <span class="y">"ProductQAAgent"</span>},
 {<span class="y">"action"</span>: <span class="y">"check_stock"</span>, <span class="y">"agent"</span>: <span class="y">"WarehouseAgent"</span>},
 {<span class="y">"action"</span>: <span class="y">"add_to_cart"</span>, <span class="y">"product"</span>: <span class="y">"&lt;ID&gt;"</span>, <span class="y">"agent"</span>: <span class="y">"CartAgent"</span>}]</div>
 <div data-w="orch"></div>
 </div><div>
 <h4>Workflow design</h4><ul class="clean"><li><b>Routing logic</b>: rules where possible, LLM classification where needed.</li><li><b>Dependencies</b>: what must finish before what; what can run in parallel.</li><li><b>Fallbacks</b>: out of stock → next best product or ask the user.</li></ul>
 <h4>Best practices</h4><ul class="clean"><li><b>Clear task boundaries</b> ("task tagging"): say exactly what each agent must do and what success looks like.</li><li><b>Avoid redundant work</b>: share state so agents reuse results.</li><li>Limit hand-offs and depth to avoid ping-pong loops.</li><li>Log every delegation with inputs and outputs.</li></ul>
 <div class="analogy"><h4>Analogy: a cricket captain</h4><p>The captain decides who bowls the next over based on the situation; bowlers don't negotiate among themselves mid-match. That's centralised orchestration.</p></div>
 </div></div>`},
{id: "sync", nav: "Shared memory", part: "Synchronisation and memory sharing", h2: "Many agents, one truth: classic distributed-systems problems come back",
 html: `<div class="two"><div>
 <p>Agents need a consistent view of short-term state (the conversation, the cart, intermediate results). Without coordination you get <b>race conditions</b> (two agents update the cart at once), <b>redundant work</b>, <b>stale reads</b> and even <b>deadlocks</b> (agents waiting on each other).</p>
 <div data-w="syncw"></div>
 </div><div>
 <div class="card"><h4>The capstone's choice</h4><p>LangGraph's <b>single shared state</b> object is the working memory all agent nodes read and update, persisted by the Postgres checkpointer; the <b>cart lives in a Postgres table</b> as the single source of truth, so the UI can show the latest cart after every agent action.</p></div>
 <div class="analogy"><h4>Analogy: a shared kitchen order board</h4><p>Cooks don't shout orders at each other. Every order is on one board; whoever takes a dish marks it so nobody cooks it twice; when a dish is ready, a bell rings for the waiter (an event).</p></div>
 <div class="card"><h4>Trade-offs</h4><p>Consistency vs latency (locks slow things), coupling vs flexibility (shared store vs messages), fault tolerance (what if the store is down?) and complexity. Start with one shared store; add events only when agents run independently.</p></div>
 </div></div>`},
{id: "a2a", nav: "A2A", part: "Agent-to-agent communication (A2A)", h2: "MCP connects agents to tools; A2A connects agents to other agents",
 html: `<div class="two"><div>
 <p><b>A2A</b> treats each agent as a peer service that can receive a task, work on it and return results, like microservices for agents. Google introduced the <b>Agent2Agent protocol</b> in April 2025 with many partners, so agents built by different teams and frameworks (LangGraph, CrewAI, ADK…) can collaborate.</p>
 <h4>Key pieces</h4><ul class="clean"><li><b>Agent Card</b>: public JSON at <code>/.well-known/agent.json</code> with name, description, URL, version, <b>capabilities</b> (streaming, push notifications) and <b>skills</b> (with input/output modes and examples). Used for discovery.</li><li><b>Client and remote agents</b>: any agent can play either role.</li><li><b>Tasks</b> with a lifecycle (submitted → working → input-required → completed/failed), for long-running work.</li><li><b>Messages and artifacts</b> with typed parts (text, files, data).</li><li>Transport over <b>HTTP(S) with JSON-RPC</b>; streaming via SSE; push via webhooks; standard auth.</li></ul>
 </div><div>
 <div class="term"><span class="d"># simplified request / response from the lesson</span>
{ <span class="a">"sender"</span>: <span class="y">"LangGraphSupervisorAgent"</span>,
  <span class="a">"recipient"</span>: <span class="y">"CrewAIOrderingAgent"</span>,
  <span class="a">"task"</span>: <span class="y">"PlaceOrder"</span>,
  <span class="a">"parameters"</span>: {<span class="a">"item_id"</span>: <span class="y">"SKU-12345"</span>, <span class="a">"quantity"</span>: 2, <span class="a">"user_id"</span>: <span class="y">"user-001"</span>} }

{ <span class="a">"sender"</span>: <span class="y">"CrewAIOrderingAgent"</span>,
  <span class="a">"recipient"</span>: <span class="y">"LangGraphSupervisorAgent"</span>,
  <span class="a">"task"</span>: <span class="y">"PlaceOrder"</span>, <span class="a">"status"</span>: <span class="y">"success"</span>,
  <span class="a">"result"</span>: {<span class="a">"order_id"</span>: <span class="y">"ORDER-12345"</span>, <span class="a">"estimated_delivery"</span>: <span class="y">"2025-08-01"</span>} }</div>
 <div class="card"><h4>Design considerations</h4><ul class="clean"><li><b>Stateless vs stateful</b> exchanges (task IDs carry context).</li><li><b>Errors and retries</b>: idempotent tasks, timeouts.</li><li><b>Logging and monitoring</b> across agents (trace IDs propagated).</li><li>Security: auth between agents, least privilege.</li></ul></div>
 <div class="analogy"><h4>Analogy: companies exchanging purchase orders</h4><p>Two companies with different internal systems still trade smoothly using a standard purchase-order format, a public directory listing what each sells (the agent card) and order statuses (task lifecycle).</p></div>
 </div></div>`},
{id: "live", nav: "From the review", part: "From the live sprint review", h2: "What the instructor stressed on the call",
 html: `<div class="grid2">
 <div class="card"><h4>Why specialists at all</h4><p>One big agent with a huge prompt starts underperforming as instructions pile up. Workers get <b>much smaller prompts</b> and a few tools each. The coordinator is "more of a planner than anything else" and <b>almost never has tools</b> itself; workers can even be treated as the coordinator's tools.</p></div>
 <div class="card"><h4>"In reality, just use a coordinator"</h4><p>Peer-to-peer "network" architectures, where any agent can plan and delegate to any other, tend to <b>get lost and take more steps</b>. Rigid team structures behave predictably but show little emergent behaviour. For production, a coordinator with workers wins.</p></div>
 <div class="card"><h4>Evaluate each agent separately</h4><p>The coordinator can't judge where a worker got its information, so each agent needs its own evals, plus end-to-end ones. No agentic system reaches 100% accuracy; adding verifier agents everywhere costs tokens and money, so prefer guardrails and targeted fixes where failures are known (e.g. check that cited URLs exist).</p></div>
 <div class="card"><h4>How agents communicate</h4><ul class="clean"><li><b>Shared memory</b>: one state store (the capstone's LangGraph state).</li><li><b>Message passing</b>: each agent a microservice, called directly or via queues; you can't easily ship the whole state, so messages must carry what's needed. A2A assumes this distributed model.</li><li>Agent cards can be discovered via well-known URLs or exposed as <b>MCP resources</b>. Other proposals (e.g. IBM's ACP) exist; standards are still settling.</li></ul></div>
 <div class="card"><h4>Tracing distributed agents</h4><p>Agent traces have non-deterministic length (ReAct loops). Across services, propagate a unique trace ID in headers, often via a gateway/proxy layer, to stitch end-to-end traces, the same idea as microservice tracing.</p></div>
 <div class="card"><h4>Other answers</h4><ul class="clean"><li>Agents with no access to external or internal data rarely give ROI.</li><li>The same query can produce different results across sessions; sensitive questions are routed to a subsystem with strong evals.</li><li>For SQL agents: cluster real questions, then answer frequent clusters with tested SQL templates.</li><li>A2A implementation moved to Sprint 5's hands-on; "agent skills" (Anthropic) was flagged as an emerging topic.</li></ul></div>
 </div>`},
{id: "cart", nav: "Cart agent", part: "Hands-on: the Shopping Cart Agent", h2: "A new specialist with its own tools and its own table",
 html: `<div class="two"><div>
 <ol class="steps"><li>Create shopping-cart tables in <b>Postgres</b>.</li><li>Write three tools: <b>add to cart</b>, <b>get cart</b>, <b>remove from cart</b>.</li><li>Build a <b>Shopping Cart Agent</b> that only has these tools and a focused prompt.</li><li>Extend the router with a new intent: <b>shopping-cart operations</b>.</li><li>Backend: an endpoint returns the latest cart; the UI shows it live after each chat action.</li></ol>
 </div><div>
 <div class="term"><span class="d"># the cart agent's toolset (illustrative signatures)</span>
add_to_shopping_cart(user_id, product_id, quantity)
get_shopping_cart(user_id)
remove_from_cart(user_id, product_id)

<span class="d"># user: "add the second earbuds to my cart"</span>
router → cart intent → CartAgent → add_to_shopping_cart(...)
UI cart panel refreshes: 1 × Anker Soundcore ...</div>
 <div class="card"><h4>Why a separate agent</h4><p>The Q&amp;A agent's job is reading product data; the cart agent's job is changing user data. Separate prompts, tools and permissions keep each simple and limit the damage a confused agent can do.</p></div>
 </div></div>`},
{id: "coordinator", nav: "Coordinator", part: "Hands-on: the Coordinator Agent", h2: "Plan the steps, delegate, take control back, re-plan from the new state",
 html: `<div data-w="coord"></div>
 <div class="flowbox" style="margin-top:12px"><span class="n">User</span><span class="a">→</span><span class="n o">Coordinator (plan)</span><span class="a">→</span><span class="n">Product Q&amp;A</span><span class="a">/</span><span class="n">Warehouse</span><span class="a">/</span><span class="n">Cart</span><span class="a">→ back to →</span><span class="n o">Coordinator (re-plan or finish)</span></div>`},
{id: "warehouse", nav: "Warehouse agent", part: "Hands-on: the Warehouse Manager Agent", h2: "Stock awareness: synthetic warehouse data, tools, and one more agent node",
 html: `<div class="two"><div>
 <ol class="steps"><li>Create a warehouse/inventory table in Postgres.</li><li>Populate it with <b>synthetic stock data</b> for the items already in Qdrant.</li><li>Write tools to check availability (and reserve stock).</li><li>Add the <b>Warehouse Manager Agent</b> as a node in the LangGraph graph; the coordinator can now check stock before adding to the cart.</li><li>Move it into the backend.</li></ol>
 </div><div>
 <div class="card"><h4>A request that needs three agents</h4><p>"Find noise-cancelling headphones under $200 that are in stock and add the best-rated one to my cart." Product Q&amp;A finds candidates → Warehouse checks stock → Cart adds the item → Coordinator confirms. If out of stock, the coordinator re-plans with the next option.</p></div>
 <div class="card bad"><h4>Watch the cost</h4><p>Each hand-off is more LLM calls. Measure steps and latency per request type and keep simple questions on the short path (router → Q&amp;A only).</p></div>
 </div></div>`}
],
widgets: {
 orch: {type: "tabs", title: "Centralised vs decentralised routing", items: [
  ["Centralised (supervisor)", "<h4>Centralised orchestration</h4><p>One manager agent (or code) plans and delegates; workers report back to it, not to each other.</p><p><b>Pros</b>: clear, traceable logic; global rules and decisions; easier fallbacks. <b>Cons</b>: a bottleneck and single point of failure; the manager's context can grow; extra latency per hop.</p>", 'manager → QA agent → manager → Warehouse → manager → Cart → manager → answer'],
  ["Decentralised (hand-offs)", "<h4>Decentralised routing</h4><p>Agents decide the next agent themselves and hand off directly (peer-to-peer).</p><p><b>Pros</b>: no bottleneck, flexible, fewer hops. <b>Cons</b>: harder to trace and control, risk of loops (ping-pong), duplicated work, no one with the full picture.</p>", 'QA agent → Warehouse → Cart → answer\n(each decides who is next)'],
  ["Hybrid", "<h4>Hybrid</h4><p>A supervisor for planning and global rules, with limited direct hand-offs inside a team. Common in practice.</p>", '']]},
 syncw: {type: "tabs", title: "Coordination mechanisms", items: [
  ["Shared store (blackboard)", "<h4>Shared working memory</h4><p>One store all agents read and write: a LangGraph state object, a database table, Redis. Single source of truth; simplest to reason about.</p>", 'state = {messages, plan, cart, results}\nevery agent node reads → updates → passes on'],
  ["Pub/sub events", "<h4>Event-driven messaging</h4><p>Agents publish events (\"item_added_to_cart\") and others subscribe. Loosely coupled and asynchronous; harder ordering and debugging.</p>", 'CartAgent publishes: item_added(cart=42, sku=B0C4...)\nInventoryAgent subscribes → reserves stock'],
  ["Locks + reservations", "<h4>Locks, atomic updates and task reservation</h4><p>Only one agent updates a resource at a time (row locks, atomic DB operations); tasks are claimed before work starts so two agents don't do the same job.</p>", 'BEGIN; SELECT ... FOR UPDATE; UPDATE cart ...; COMMIT;']]},
 coord: {type: "steps", title: "Coordinator run: \"Is the Sony XM5 in stock? If yes, add it to my cart.\"", items: [
  ["Plan", "<p>The coordinator writes a plan as structured output: 1) find the product (Product Q&amp;A), 2) check stock (Warehouse), 3) if available, add to cart (Cart), 4) confirm.</p>"],
  ["Delegate step 1", "<p>Product Q&amp;A Agent searches items via MCP and returns the product ID and details into shared state.</p>"],
  ["Delegate step 2", "<p>Warehouse Manager Agent checks stock for that ID: <b>3 units available</b>.</p>"],
  ["Delegate step 3", "<p>Shopping Cart Agent calls <code>add_to_shopping_cart</code>. The UI's cart panel updates in real time.</p>"],
  ["Take control back", "<p>Control returns to the coordinator after each worker. It checks the new state against the plan: all steps done, so it writes the confirmation. Had stock been 0, it would re-plan (suggest an alternative or ask the user).</p>"]]}
},
oneline: "Multi-agent systems split work among specialised agents with local views; use them only when one agent is overloaded with tools, context or expertise. A coordinator plans and delegates (centralised) or agents hand off (decentralised); shared state and locks keep them consistent; A2A (agent cards, tasks, messages over HTTP/JSON-RPC) connects agents across frameworks. The capstone adds coordinator, cart and warehouse agents.",
qa: [
 ["What is a multi-agent system?", "Several autonomous agents with local views interacting in a shared environment to solve problems by cooperation, coordination or competition.", ""],
 ["When should you use multiple agents?", "When one agent has too many tools, overloaded context, or the work needs distinct expertise, permissions or teams; otherwise prefer one agent or a workflow.", ""],
 ["Centralised vs decentralised orchestration?", "Centralised: a supervisor plans and delegates, workers report back (clear, controllable, a bottleneck). Decentralised: agents hand off directly (flexible, harder to trace, loop risk).", ""],
 ["How does a planner turn intent into work?", "It produces a structured plan of sub-tasks with owners and order, executes step by step, and re-plans from the updated state.", ""],
 ["What are the main coordination problems?", "Race conditions, redundant work, stale reads, deadlocks and loops.", ""],
 ["Name coordination mechanisms.", "A shared store/blackboard (single source of truth), pub/sub events, locks/atomic operations and task reservation.", ""],
 ["What is A2A?", "Google's Agent2Agent protocol for agents to discover each other and exchange tasks and messages over HTTP/JSON-RPC, regardless of framework.", ""],
 ["What's in an A2A agent card?", "Name, description, URL, version, capabilities (streaming, push), skills with input/output modes and examples; served at /.well-known/agent.json.", ""],
 ["MCP vs A2A?", "MCP connects an agent to tools and data; A2A connects agents to other agents as peers.", ""],
 ["Why give the cart its own agent?", "Different job (changing user data), different tools and permissions; keeps prompts small and limits damage.", ""],
 ["How do you avoid infinite hand-offs?", "A coordinator with a step limit, explicit termination, loop detection and clear task boundaries.", ""],
 ["How do you evaluate a multi-agent system?", "End-to-end task success, per-agent quality, delegation correctness (right agent), steps/latency/cost per request, failure handling.", ""]
],
gloss: [
 ["Multi-agent system (MAS)", "Several interacting autonomous agents solving problems together."],
 ["Agentic AI", "A recent name for LLM-based multi-agent, autonomous systems."],
 ["Coordinator / supervisor", "An agent that plans and delegates to worker agents."],
 ["Worker agent", "A specialised agent that performs delegated tasks."],
 ["Centralised orchestration", "One decision-maker routes all tasks."],
 ["Decentralised routing", "Agents choose and hand off to the next agent themselves."],
 ["Hand-off", "Passing control of a task from one agent to another."],
 ["Task planning", "Turning a user request into ordered sub-tasks."],
 ["Task tagging", "Labelling each sub-task with clear scope and success criteria."],
 ["Blackboard pattern", "Agents coordinate through a shared read/write store."],
 ["Pub/sub", "Publishing events that subscribed agents react to."],
 ["Race condition", "Errors from two processes updating shared data at the same time."],
 ["Deadlock", "Agents waiting on each other forever."],
 ["Lock", "Ensures only one process updates a resource at a time."],
 ["A2A", "Agent2Agent: Google's open protocol for agent-to-agent communication."],
 ["Agent card", "Public JSON describing an agent's identity, capabilities and skills."],
 ["Skill (A2A)", "A task an agent advertises it can perform."],
 ["Task lifecycle", "States of a long-running task: submitted, working, input-required, completed, failed."],
 ["JSON-RPC", "A lightweight remote-call format used by A2A and MCP."],
 ["CrewAI", "Framework for role-based multi-agent crews."],
 ["ADK", "Google's Agent Development Kit for building agents."],
 ["Shopping Cart Agent", "Capstone agent with add/get/remove cart tools."],
 ["Warehouse Manager Agent", "Capstone agent that checks stock."]
]
};
