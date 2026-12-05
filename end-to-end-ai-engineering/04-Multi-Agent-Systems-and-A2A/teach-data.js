window.TEACH = {
h1: "Every extra agent is another thing that can misunderstand, loop or disagree. Split only when one agent visibly struggles, and keep one brain in charge.",
lead: "Multi-agent systems are fashionable, which makes them dangerous in interviews: people propose five agents for a two-step task. I'd teach Sprint 4 as <b>a reluctant split</b>: start with one agent, watch it fail in a specific way, split off exactly one specialist to fix that failure, and repeat. Then cover coordination, shared state and A2A as the price of each split.",
memo: {h4: "The questions to memorize", html: "Why can't <b>one agent</b> do it?<br>Who is <b>in charge</b>?<br>Where is the <b>single source of truth</b>?", note: "If you can't answer the first, don't split. If you can't answer the other two, the split will fail."},
meters: ["Capability", "Coordination overhead"],
nextLabel: "Split one more →",
chips: [["ONE", "One agent, all tools"], ["ROUTE", "Intent router"], ["CART", "Cart agent"], ["COORD", "Coordinator + plan"], ["STATE", "Shared state + locks"], ["WARE", "Warehouse agent"], ["LIMIT", "Hop limits + loop guard"], ["A2A", "A2A across teams"]],
ladder: [
 {name: "One agent, all tools", add: ["ONE"], q: 40, c: 10, complaint: "With six tools it sometimes adds items to the cart when asked to compare them.", why: "Too many tools and mixed responsibilities in one prompt.", fix: "Sprint 3 agent plus cart tools bolted on.", cost: "Baseline.", measure: "Wrong-tool rate per intent."},
 {name: "Intent router", add: ["ROUTE"], q: 52, c: 16, complaint: "Cart requests go to the right place, but the Q&A agent's prompt still mentions carts.", why: "Routing exists but responsibilities aren't separated.", fix: "Router classifies product Q&A vs cart operations vs other.", cost: "One cheap classification call.", measure: "Router accuracy on labelled intents."},
 {name: "Cart agent", add: ["CART"], q: 62, c: 26, complaint: "Clean separation. But 'find X and add it' needs both agents, and nobody plans that.", why: "No planner for multi-step requests.", fix: "Separate Shopping Cart Agent: own prompt, add/get/remove tools, Postgres table.", cost: "Another agent to evaluate.", measure: "Cart task success; zero cart actions from Q&A agent."},
 {name: "Coordinator + plan", add: ["COORD"], q: 74, c: 40, complaint: "Multi-step works. Two agents once updated the cart from stale data.", why: "No single source of truth or concurrency control.", fix: "Coordinator writes a structured plan, delegates, takes control back after each step, re-plans.", cost: "Extra LLM calls per request.", measure: "Plan success rate; steps per request."},
 {name: "Shared state + locks", add: ["STATE"], q: 82, c: 46, complaint: "Consistent now. But it happily adds out-of-stock items.", why: "No stock awareness.", fix: "Cart in one Postgres table; atomic updates; graph state as working memory; agents read fresh state.", cost: "Database design work.", measure: "Conflicting updates = 0."},
 {name: "Warehouse agent", add: ["WARE"], q: 88, c: 56, complaint: "Stock-aware. One request bounced between agents 11 times.", why: "No hop limit.", fix: "Warehouse table with synthetic stock; check-availability tools; coordinator checks before adding.", cost: "Another agent, more latency on cart flows.", measure: "Out-of-stock adds = 0."},
 {name: "Hop limits + loop guard", add: ["LIMIT"], q: 92, c: 60, complaint: "Bounded. Another team's ordering agent is in CrewAI and needs to join.", why: "Different framework, no shared code.", fix: "Max delegations per request, loop detection, fallback answer; trace every hand-off.", cost: "Some requests end early.", measure: "Hops per request p95; loop incidents."},
 {name: "A2A across teams", add: ["A2A"], q: 95, c: 70, complaint: "Specialists cooperate across frameworks, with one coordinator in charge.", why: "Where you land.", fix: "Expose the ordering agent via A2A: agent card, task lifecycle, auth; coordinator calls it as a remote agent.", cost: "Network calls, security, versioning.", measure: "Cross-agent task success and latency."}
],
principles: {h2: "Five rules for multi-agent systems", items: [
 ["Split on evidence", "Name the failure (wrong tools, overloaded context, different permissions) that one agent can't fix. No failure, no split."],
 ["One brain in charge", "A coordinator with the plan makes systems traceable and controllable. Peer-to-peer hand-offs are for mature teams."],
 ["Narrow jobs, narrow tools", "Each agent gets the smallest prompt and toolset that does its job, and nothing that changes data it doesn't own."],
 ["One source of truth", "Shared state in one place with atomic updates. Agents that keep private copies drift apart."],
 ["Bound the conversation", "Hop limits, loop detection and a fallback. Agents talking to agents can run forever."]
]},
extra: [{id: "split", nav: "Split test", part: "The question to ask before splitting", h2: "One agent or several? Use this test out loud",
 html: `<div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Symptom in traces</th><th>Split?</th><th>Better first try</th></tr></thead><tbody>
 <tr><td data-l="Symptom">Wrong tool chosen among 8+ tools</td><td data-l="Split?">Maybe</td><td data-l="Better first try">Router + fewer tools per path; better descriptions</td></tr>
 <tr><td data-l="Symptom">Context overloaded with unrelated data</td><td data-l="Split?">Yes</td><td data-l="Better first try">Separate agents with their own context</td></tr>
 <tr><td data-l="Symptom">Different permissions (read vs write user data)</td><td data-l="Split?">Yes</td><td data-l="Better first try">Separate agent with scoped tools</td></tr>
 <tr><td data-l="Symptom">Slow because steps run one by one</td><td data-l="Split?">No</td><td data-l="Better first try">Parallelisation inside one workflow</td></tr>
 <tr><td data-l="Symptom">Answers lack depth</td><td data-l="Split?">No</td><td data-l="Better first try">Better retrieval, prompts or a stronger model</td></tr>
 <tr><td data-l="Symptom">Another team owns part of the work</td><td data-l="Split?">Yes</td><td data-l="Better first try">Their agent behind A2A or an API</td></tr>
 </tbody></table></div>`}],
chooser: {h2: "Which coordination design fits?", lead: "Tick what's true for your system.", qs: [
 ["multi", "Requests often need several specialists in sequence", true], ["trace", "You need clear audit trails of decisions", true], ["parallel", "Specialists can work independently in parallel", false], ["teams", "Agents are owned by different teams or frameworks", false], ["shared", "Agents modify the same data (cart, orders)", true], ["latency", "Latency budget is tight", false]],
 rec: a => { const c = [], w = [];
  if (a.multi || a.trace) { c.push("Central coordinator"); w.push("A supervisor with a structured plan keeps multi-step work traceable and controllable."); }
  if (a.parallel) { c.push("Parallel fan-out"); w.push("Run independent workers at once and merge results in shared state."); }
  if (a.shared) { c.push("Single source of truth + atomic updates"); w.push("Keep shared data in one store; use transactions or locks."); }
  if (a.teams) { c.push("A2A for remote agents"); w.push("Agent cards, task lifecycle and auth instead of custom integrations."); }
  if (a.latency) { c.push("Short path for simple requests"); w.push("Route simple questions straight to one agent; reserve the coordinator for multi-step ones."); }
  if (!a.multi && !a.teams && !a.parallel) { c.push("Probably one agent"); w.push("Nothing here demands multiple agents."); }
  c.push("Hop limits"); return {chips: c, why: w}; }},
calc: {h2: "What does each extra agent hop cost?", lead: "Every delegation adds at least one LLM call and a round-trip. Illustrative numbers.", fields: [
 {id: "q", label: "Requests per day", min: 100, max: 100000, step: 100, value: 5000},
 {id: "h", label: "Agent hops per multi-step request", min: 1, max: 12, value: 4},
 {id: "m", label: "% of requests that are multi-step", min: 0, max: 100, value: 30},
 {id: "s", label: "Seconds per hop", min: 0.5, max: 8, step: 0.1, value: 1.5, fmt: v => v.toFixed(1)},
 {id: "c", label: "Cost per hop ($ per 1,000 hops)", min: 0.5, max: 30, step: 0.5, value: 4, fmt: v => "$" + v.toFixed(1)}],
 compute: v => { const multi = v.q * v.m / 100, single = v.q - multi;
  const hops = single * 2 + multi * (v.h + 1), month = hops * 30 * v.c / 1000;
  const latSingle = 2 * v.s, latMulti = (v.h + 1) * v.s;
  return {rows: [["Simple request latency", latSingle, "", latSingle.toFixed(1) + " s"], ["Multi-step latency", latMulti, "o", latMulti.toFixed(1) + " s"], ["Monthly cost ($)", month, "", "$" + month.toFixed(0)]],
   msg: `Multi-step requests take about <b>${latMulti.toFixed(1)} s</b> (${v.h} hops + coordinator) vs ${latSingle.toFixed(1)} s on the short path. At ${v.q.toLocaleString()} requests a day the system makes ~${Math.round(hops).toLocaleString()} agent calls, about <b>$${month.toFixed(0)}/month</b>. Levers: route simple requests to one agent, merge hops that always happen together, run independent workers in parallel, and stream progress.` }; }},
debug: {h2: "When the multi-agent system misbehaves", rows: [
 ["Agents bounce a task back and forth", "Unclear boundaries, no hop limit", "Task tagging, coordinator-only routing, max hops, loop detection"],
 ["Same search run by two agents", "No shared results", "Store results in shared state; workers check before fetching"],
 ["Cart shows an item twice", "Concurrent updates or retries without idempotency", "Atomic upserts; idempotency keys; single writer"],
 ["Out-of-stock item added", "Plan skipped the stock check", "Coordinator rule: stock check before cart writes; validate in the cart tool too"],
 ["Coordinator's prompt keeps growing", "Full worker outputs pasted into its context", "Workers return compact summaries; details stay in state"],
 ["Can't tell which agent made the mistake", "Traces don't show hand-offs", "One trace per request with a span per agent and its inputs/outputs"],
 ["Remote A2A agent hangs", "No timeout or task status polling", "Timeouts, task lifecycle checks, fallback path"],
 ["Simple questions got slower after the split", "Everything goes through the coordinator", "Router short path for single-agent requests"]]},
roles: [
 {own: ["Implementing worker agents and their tools", "Coordinator prompts and plans", "Shared state design in LangGraph", "Per-agent and end-to-end evals"], ask: ["\"When would you use multiple agents?\"", "\"Build a coordinator that plans and delegates.\"", "\"How do agents share state?\"", "\"How do you stop agents looping?\""], build: ["Capstone with coordinator, Q&A, cart and warehouse agents", "Eval set of multi-step requests with expected delegation order"], deep: "Ladder, split test, debug table."},
 {own: ["Topology decisions (one vs many agents)", "Centralised vs decentralised orchestration", "Data ownership per agent", "A2A/MCP strategy"], ask: ["\"Design a multi-agent e-commerce assistant.\"", "\"Supervisor or peer-to-peer?\"", "\"MCP vs A2A?\"", "\"How do teams integrate their agents?\""], build: ["A design doc with a split justification table", "An integration plan using agent cards and MCP servers"], deep: "Chooser, principles, A2A section."},
 {own: ["Running agents as services", "Shared stores and their consistency", "Inter-agent networking, auth, timeouts", "Distributed tracing across agents"], ask: ["\"How do you deploy five agents?\"", "\"How do you trace a request across agents?\"", "\"What happens if the cart DB is slow?\"", "\"How do you secure agent-to-agent calls?\""], build: ["Docker Compose with agents, Postgres, MCP servers and propagated trace IDs", "Load test of multi-step requests with latency per hop"], deep: "Calculator, sync mechanisms, debug table."}
],
beyond: {h2: "What I'd add to Sprint 4", items: [
 ["Delegation evals", "Measure whether the coordinator picked the right agent in the right order, not just the final result."],
 ["Compact hand-off contracts", "Define typed inputs and outputs per worker (Pydantic). Workers return summaries; raw data stays in state."],
 ["Idempotent cart operations", "Retries and re-plans shouldn't double-add. Use idempotency keys or upserts."],
 ["Per-agent models", "Use small fast models for workers with narrow jobs and a stronger one for the coordinator."],
 ["Distributed tracing", "Propagate one trace ID through all agents and remote A2A calls."],
 ["Permissions per agent", "The Q&A agent can't write; the cart agent can only touch the current user's cart."],
 ["Human approval for orders", "Multi-agent doesn't remove HITL: place_order still needs explicit confirmation."],
 ["Know the A2A vs MCP line", "Tools and data via MCP; peer agents with their own reasoning via A2A. Don't wrap simple functions as agents."]
]},
script: {h2: "45 minutes: \"Design a multi-agent shopping assistant that answers questions, checks stock and manages the cart.\"", lead: "A multi-agent system-design interview built on Sprint 4.", tl: [
 ["0–5", "Clarify", "Request types and mix, actions allowed, latency, scale, existing services (inventory, cart), teams and frameworks involved."],
 ["5–12", "Justify the split", "Start from one agent; show the failure (tool confusion, permissions); split into Q&A, Warehouse and Cart workers."],
 ["12–20", "Orchestration", "Router short path for simple questions; coordinator with structured plans for multi-step; take control back after each step; re-plan."],
 ["20–27", "State + data", "Graph state as working memory, cart and stock in Postgres as truth, atomic updates, idempotency keys."],
 ["27–34", "Integration", "Tools via MCP; another team's ordering agent via A2A (agent card, tasks, auth); timeouts and fallbacks."],
 ["34–41", "Quality + ops", "Delegation and end-to-end evals, hop limits, loop detection, distributed tracing, cost per request."],
 ["41–45", "Wrap", "Split on evidence, one coordinator, one source of truth, bounded conversations."]],
 good: ["\"Simple questions take the short path; only multi-step requests reach the coordinator.\"", "\"Each worker has a narrow prompt and only the tools it owns.\"", "\"The cart lives in Postgres with atomic updates; agents never keep private copies.\"", "\"Max four hand-offs per request, with loop detection.\"", "\"Tools via MCP, peer agents via A2A.\""],
 bad: ["Five agents for a two-step task.", "Agents talking peer-to-peer with no limits.", "No plan for concurrent updates.", "Evaluating only final answers.", "Confusing MCP and A2A."]},
homework: {h2: "This week: split your capstone, carefully", weeks: [
 ["Day 1 · Evidence", "Log wrong-tool choices of your single agent across 30 requests; decide whether a split is justified."],
 ["Day 2 · Cart agent", "Create cart tables and add/get/remove tools; a focused cart agent; router with a cart intent."],
 ["Day 3 · Coordinator", "A coordinator that writes a structured plan, delegates and re-plans; hop limit and fallback."],
 ["Day 4 · Stock + evals", "Warehouse table with synthetic stock and a warehouse agent; 15 multi-step requests with expected delegation order."]],
 show: ["Your split justification table.", "A trace of one multi-step request across agents.", "Delegation accuracy and steps per request.", "The cart updating live in the UI."],
 why: "Interviewers increasingly ask 'when would you NOT use multiple agents?' A measured, reluctant split is the senior answer."},
drills: {h2: "Scenario questions: why split, who leads, what's true", practise: ["Justify the split with a failure.", "Name who is in charge.", "Name the single source of truth."], items: [
 ["A teammate proposes 6 agents for a FAQ bot.", "Ask for the failure that one agent can't handle. A FAQ bot is a RAG workflow; multi-agent adds cost and failure modes."],
 ["Requests bounce between the Q&A and cart agents.", "Unclear boundaries and no coordinator rules. Add task tagging, coordinator-only routing and a hop limit."],
 ["Two agents add the same item to the cart.", "Concurrent writes without idempotency. Single writer (cart agent), atomic upserts, idempotency keys."],
 ["A partner's CrewAI agent must handle orders.", "Integrate via A2A: fetch its agent card, send tasks, track lifecycle, authenticate, time out and fall back."],
 ["Multi-step requests take 12 seconds.", "Count hops in traces; merge always-together steps; parallelise independent workers; stream progress; short path for simple requests."],
 ["The coordinator forgets earlier results in long plans.", "Its context is overloaded; keep results in shared state and pass compact summaries."],
 ["Leadership asks why the new system costs more.", "Show cost per request type; multi-step flows cost more but complete tasks; simple requests still take the cheap path."],
 ["An agent added an item the user never asked for.", "Check the plan and trajectory; tighten coordinator rules; require confirmation for cart writes; add the case to evals."]]},
capstone: {h2: "Sprint 4 deliverable: extend your capstone with agent-to-agent interaction", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Split justification from traces.</li><li>Cart agent with Postgres tools and live cart UI.</li><li>Coordinator with structured plans and re-planning.</li><li>Warehouse agent with stock checks.</li><li>Hop limits, loop guard, delegation evals; optional A2A remote agent.</li></ol></div><div class="card good"><h4>Portfolio checklist</h4><ul class="clean"><li>Topology diagram with data ownership.</li><li>One multi-agent trace.</li><li>Delegation accuracy and cost per request type.</li></ul><p style="margin:0">Next: <a href="../05-Deployment-Cost-Security-and-CICD/index.html">deployment, cost, security and CI/CD</a>.</p></div></div>`}
};
