{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["NOCODE","No-code exploration"],["N8N","Low-code prototype"],["CREW","Multi-agent prototype"],["OWN","Own loop / simple code"],["GRAPH","Graph + state (LangGraph)"],["EVAL","Tracing + evals"],["SHARED","Shared tools + guardrails"]];
const L = [
 {name: "Explore with no-code", add: ["NOCODE"], q: 10, c: 5, complaint: "Manus wrote a great competitor report, but we want this every Monday, using our CRM data.",
  why: "No-code tools can't touch your systems or run on a schedule you control.", fix: "Use Deep Research or Manus to explore whether agents can do the job at all.", cost: "A subscription; no engineering.", measure: "Is the output useful? Would someone pay for it?"},
 {name: "Prototype in n8n / Langflow", add: ["N8N"], q: 30, c: 15, complaint: "The n8n flow works for the sales team, but now three agents need to hand work to each other with specific roles.",
  why: "Simple flows are easy; coordinated multi-agent roles get messy on a canvas.", fix: "Wire a trigger, an AI Agent node, a CRM tool and an email tool. A business user can see and tweak it.", cost: "Hosting; credentials in the tool.", measure: "Runs per week; time saved for the team."},
 {name: "Multi-agent with CrewAI", add: ["CREW"], q: 45, c: 30, complaint: "It works in demos, but when it fails we don't know why, and we can't add a custom approval step easily.",
  why: "High-level abstractions hide the loop you need to debug and customize.", fix: "Researcher, analyst and writer agents with roles, goals and tasks in a crew.", cost: "More LLM calls; less visibility.", measure: "Report quality; failure rate."},
 {name: "Understand the loop (smolagents / your own)", add: ["OWN"], q: 58, c: 40, complaint: "We understand it now, but production needs retries, resumable state and human approval mid-run.",
  why: "A simple loop has no durable state or branching.", fix: "Rebuild the core agent with a simple code framework or your own ReAct loop, so the team understands every step.", cost: "Developer time.", measure: "The trace is readable step by step."},
 {name: "Production graph (LangGraph)", add: ["GRAPH"], q: 78, c: 62, complaint: "Reliable, but we can't tell if a prompt change made it worse, or what each run costs.",
  why: "No evaluation or observability yet.", fix: "Model the agent as a graph: explicit nodes, edges, state, checkpoints, human-approval interrupts, retries.", cost: "More code; framework learning curve.", measure: "Recovery from failures; approval flow works."},
 {name: "Tracing + evaluation", add: ["EVAL"], q: 88, c: 72, complaint: "Now five teams build agents in three frameworks, each with its own CRM connector and API keys.",
  why: "Tools and credentials are duplicated and ungoverned.", fix: "Trace every run (Langfuse/Arize, coming later); a test set scored on every change.", cost: "Tracing infrastructure; building test sets.", measure: "Success rate, cost and latency per run, tracked over releases."},
 {name: "A shared platform", add: ["SHARED"], q: 96, c: 85, complaint: "Any framework can now plug into governed tools, and every agent is traced and evaluated the same way.",
  why: "Where you land.", fix: "Shared tool servers (e.g. MCP), a secrets vault, guardrails and one observability standard; teams choose the framework that fits.", cost: "A platform team.", measure: "Time for a new team to ship a safe agent."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">S${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Stage ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". Why it moves on:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we did</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it's not enough</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Stage ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we did</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you'd judge it</h4><p>${esc(l.measure)}</p><h4>Why the project moves on</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- concept map ---------- */
const MAP = [
  ["The model (brain)", "a Model class (e.g. InferenceClientModel, LiteLLMModel)", "model= in create_react_agent / a chat model", "llm= on the agent", "llm= on each Agent", "Chat Model sub-node", "Model provider field on the Agent"],
  ["Tools (body)", "@tool-decorated functions", "tools=[...] (Python functions)", "FunctionTool, QueryEngineTool", "tools=[...] on an Agent", "Tool sub-nodes (HTTP, SerpAPI, Code…)", "Tool components wired into the Agent"],
  ["Prompt (instructions)", "system prompt / instructions", "prompt= (system message)", "system_prompt", "role, goal, backstory + Task description", "System message in the AI Agent node", "Agent instructions field"],
  ["The loop", "CodeAgent / ToolCallingAgent run loop", "graph: agent node ↔ tools node until done", "ReActAgent / FunctionAgent workflow", "Crew process (sequential or hierarchical)", "AI Agent node runs tools until done", "Agent component (tool-calling loop)"],
  ["State / memory", "agent memory of steps", "State + checkpointer (resumable)", "chat memory buffer", "memory=True on the Crew", "Memory sub-node", "Message history component"],
  ["Several agents", "managed agents", "subgraphs / supervisor pattern", "multi-agent workflows", "a Crew of Agents and Tasks", "agents as tools / sub-workflows", "several Agent blocks wired together"]
];
$("#mapT tbody").innerHTML = MAP.map(r => `<tr>${r.map((c, i) => i ? `<td data-l="${["", "smolagents", "LangGraph", "LlamaIndex", "CrewAI", "n8n", "Langflow"][i]}">${esc(c)}</td>` : `<td data-l="Concept"><b>${esc(c)}</b></td>`).join("")}</tr>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["dev", "Developers will build and maintain it", true],
 ["deep", "It must integrate deeply with internal systems and be customer-facing", false],
 ["fast", "You need a working demo this week", false],
 ["multi", "The job naturally splits into roles (researcher, writer, reviewer)", false],
 ["rag", "It's mostly about answering from your documents", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (!a.dev) { chips.push(a.fast ? "n8n (or Langflow)" : "n8n"); why.push("Non-developers maintain it: a visual low-code tool lets them see and change the flow. Plan who owns it."); }
  else {
    if (a.deep) { chips.push("LangGraph"); why.push("Customer-facing and deeply integrated: you need explicit state, retries, human approval and tests. LangGraph gives that control."); }
    else if (a.fast) { chips.push("smolagents or Langflow"); why.push("A quick developer demo: smolagents (a few lines) or a Langflow template."); }
    else { chips.push("smolagents → LangGraph"); why.push("Start simple to learn the loop, move to LangGraph as requirements grow."); }
  }
  if (a.multi) { chips.push("CrewAI (or LangGraph supervisor)"); why.push("Role-based teams: CrewAI expresses roles and tasks quickly; in LangGraph use a supervisor/subgraph pattern for more control."); }
  if (a.rag) { chips.push("LlamaIndex"); why.push("Document-heavy: LlamaIndex's indexing and query tools make agentic RAG straightforward."); }
  chips.push("Tracing from day 1");
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "<li>Always: keep business logic and tools outside framework-specific code so you can switch later.</li></ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- decision matrix ---------- */
const CRIT = [["control", "Control & customization", 4], ["speed", "Speed to first prototype", 3], ["ease", "Usable by non-developers", 1], ["multi", "Multi-agent orchestration", 2], ["integ", "Integration with your systems", 4], ["obs", "Testing & observability", 3], ["lock", "Avoiding lock-in", 2]];
const OPTS = [
  ["LangGraph", [5, 2, 1, 5, 5, 4, 4]],
  ["LlamaIndex", [4, 3, 1, 3, 4, 4, 4]],
  ["smolagents", [3, 4, 2, 3, 3, 3, 4]],
  ["CrewAI", [3, 4, 2, 5, 3, 3, 4]],
  ["n8n", [3, 5, 4, 3, 4, 3, 3]],
  ["Langflow", [3, 5, 4, 3, 3, 2, 4]],
  ["No-code (Manus / Deep Research)", [1, 5, 5, 2, 1, 1, 1]]
];
const W = Object.fromEntries(CRIT.map(c => [c[0], c[2]]));
$("#wts").innerHTML = CRIT.map(([k, n]) => `<label class="field"><span>${esc(n)}: <b id="wv_${k}">${W[k]}</b></span><input type="range" min="0" max="5" step="1" value="${W[k]}" data-k="${k}"></label>`).join("");
const renderM = () => {
  const tot = CRIT.reduce((a, c) => a + W[c[0]], 0) || 1;
  const sc = OPTS.map(([n, s]) => [n, CRIT.reduce((a, c, i) => a + W[c[0]] * s[i], 0) / tot]).sort((a, b) => b[1] - a[1]);
  $("#rank").innerHTML = sc.map(([n, v], i) => `<div class="ctxrow" style="grid-template-columns:minmax(0,12em) minmax(0,1fr) 3em"><span>${i + 1}. ${esc(n)}</span><div class="t"><i class="${i ? "" : "o"}" style="width:${v / 5 * 100}%"></i></div><span class="v">${v.toFixed(2)}</span></div>`).join("");
  const top = sc[0][0], gap = sc[0][1] - sc[1][1];
  $("#rankOut").innerHTML = `With these weights, <b>${esc(top)}</b> scores highest${gap < 0.15 ? `, but only just ahead of <b>${esc(sc[1][0])}</b>. That's a real trade-off: decide by building a small prototype in both` : ""}. Try raising "Usable by non-developers" and "Speed", or "Control" and "Integration", to see the ranking flip.`;
};
$$("#wts input").forEach(r => r.addEventListener("input", () => { W[r.dataset.k] = +r.value; $("#wv_" + r.dataset.k).textContent = r.value; renderM(); }));
renderM();

/* ---------- misconceptions ---------- */
const DBG = [
 ["\"The framework makes the agent smart.\"", "The model and your prompts and tools do. The framework wires them together.", "What model, tools and prompt does it use underneath?"],
 ["\"Pick the one with the most GitHub stars.\"", "Stars measure attention, not fit for your team, use case or production needs.", "Who builds and maintains it, and what control is needed?"],
 ["\"Low-code can't go to production.\"", "Many internal automations run happily in n8n; the limits are complex custom logic, testing and governance.", "What happens when it fails, and who fixes it?"],
 ["\"No-code agents can be customized for our data.\"", "Mostly no: you use them as products. Deep integration needs code.", "Can it reach our systems securely and on our schedule?"],
 ["\"Learning one framework locks me in.\"", "The concepts transfer; the second and third framework take hours, not weeks.", "Can I map its model / tools / prompt / loop / state?"],
 ["\"More agents = better results.\"", "Splitting helps focus, but adds calls, latency and hand-off errors.", "Does each agent have a distinct job and tools?"],
 ["\"The framework handles security.\"", "Credentials, permissions and data access are still your responsibility, especially in shared low-code tools.", "Where are the API keys stored, and who can see them?"],
 ["\"Upgrading the framework is safe.\"", "Agent frameworks change fast and break APIs (e.g. LangChain's legacy agents).", "Are versions pinned, and do tests run on upgrade?"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="They say"><b>${esc(r[0])}</b></td><td data-l="True">${esc(r[1])}</td><td data-l="Ask">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Building agents in 2–3 frameworks fluently", "Custom tools and their descriptions", "Choosing the simplest framework that works", "Porting a prototype into code"],
  ask: ["\"Which agent frameworks have you used, and how do they differ?\"", "\"Rebuild this n8n workflow in code.\"", "\"Why LangGraph over LangChain's create_react_agent?\"", "\"How would you add a custom tool in X?\""],
  build: ["The same agent in Langflow, smolagents and LangGraph, with a comparison table", "A custom tool used across two frameworks"],
  deep: "The concept map, the three families, LangGraph vs LangChain."},
 {own: ["Framework strategy and graduation criteria", "Governance: who can build what, with which data", "Build vs buy for agent platforms", "Avoiding lock-in"],
  ask: ["\"Design the company's agent platform strategy.\"", "\"When does a low-code workflow need to be rewritten?\"", "\"How do you evaluate a new agent framework?\"", "\"How do you prevent tool sprawl across teams?\""],
  build: ["A weighted decision matrix for a real scenario, with your reasoning", "Graduation criteria from low-code to code"],
  deep: "The decision matrix, the growth ladder, and the interview script."},
 {own: ["Hosting low-code tools (e.g. self-hosted n8n) securely", "Secrets management for agent tools", "Shared tool services and gateways", "Observability across frameworks"],
  ask: ["\"How would you self-host n8n for 200 users?\"", "\"Where should agent credentials live?\"", "\"How do you trace agents built in different frameworks?\"", "\"How do you roll out a framework upgrade safely?\""],
  build: ["Self-host n8n with a secrets store and SSO notes", "One tracing setup receiving runs from two frameworks"],
  deep: "Shared platform stage, credentials, observability."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Abstraction leaks", "High-level frameworks are fast until something goes wrong; then you need to understand the loop underneath. That's why lecture 3 came before this one."],
 ["Framework churn and version pinning", "Agent APIs change often (LangChain's initialize_agent is legacy). Pin versions, wrap framework calls behind your own interfaces, and run tests on upgrades."],
 ["State and checkpointing", "Production agents must survive crashes and pause for humans. LangGraph's checkpointers and interrupts exist for this; simple loops don't have it."],
 ["Model Context Protocol (MCP)", "A standard way to expose tools and data to any agent app. Build a tool once as an MCP server and use it from many frameworks. (Coming with n8n.)"],
 ["Agent-to-agent protocols", "Standards like A2A aim to let agents built in different frameworks talk to each other. Useful to know, still maturing."],
 ["Observability across frameworks", "Use one tracing standard (e.g. OpenTelemetry-based tools like Langfuse) so agents in any framework can be compared and debugged the same way."],
 ["Security in low-code tools", "Shared canvases often hold API keys and broad access. Use credential stores, least privilege, self-hosting where needed, and audit logs."],
 ["Licensing", "\"Open source\" varies: n8n uses a fair-code licence with commercial limits; others are MIT/Apache. Check before building a product on it."],
 ["Testing agent workflows", "Unit-test tools, mock the LLM for deterministic tests, and keep an evaluation set for end-to-end quality, whichever framework you use."],
 ["Cost visibility", "Multi-agent templates (like the travel planner) multiply LLM calls. Measure calls and tokens per run before scaling a prototype."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "How many teams? What do business teams automate (internal, low risk) vs engineering (customer-facing)? Data sensitivity? Existing identity, secrets and observability stack?"],
 ["5–12", "Two tracks", "Track A: low-code (n8n) for internal automations, owned by teams. Track B: code (LangGraph) for customer-facing or high-risk agents, owned by engineering."],
 ["12–20", "Graduation criteria", "Move from A to B when: customer-facing, touches money or PII, needs custom logic or tests, exceeds a volume threshold, or has no clear owner."],
 ["20–28", "Shared foundations", "One tool layer (MCP servers or internal APIs) for CRM, email and data; a secrets vault; least-privilege service accounts; approved model list via a gateway."],
 ["28–35", "Quality and safety", "Tracing for every agent (Langfuse), evaluation sets for Track B, guardrails on outputs, human approval for irreversible actions."],
 ["35–41", "Operations", "Self-host n8n (or managed with SSO), version control for workflows, pinned framework versions, cost dashboards per team."],
 ["41–45", "Wrap", "Review quarterly: are teams graduating sensibly? Is any framework becoming a bottleneck? The concepts stay; tools can be swapped behind the shared layer."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Langflow", "Install Langflow, run the Simple Agent template, open the Agent's code and find the prompt. Then run the Travel Planning Agents template with your own trip."],
 ["Day 2 · n8n", "Create an n8n account (or self-host), build an AI Agent node with a chat model, a search tool and memory. Ask the NVIDIA question from class and your own."],
 ["Day 3 · Code", "Build the same search + calculator agent in a code framework (smolagents next lecture, or LangGraph's create_react_agent). Fill in the concept-map row for each tool you used."],
 ["Day 4 · Compare", "Write the comparison table and a one-paragraph recommendation for a business-team demo vs a production feature. Use the decision matrix to back it up."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["The HR team wants an agent that summarizes new job applications into a sheet every morning.", "Low-code (n8n): internal, simple, team-owned. Add a human check before any decision on candidates."],
 ["A bank wants a customer-facing agent that can freeze cards.", "Code (LangGraph): explicit state, human/strong verification before the action, audit logs, tests. Not low-code."],
 ["A founder wants to test whether an agent can write market reports at all.", "No-code first (Deep Research / Manus) to validate value before building anything."],
 ["Your Langflow prototype needs a step that waits for a manager's approval, sometimes for days.", "Graduate to a code framework with durable state and interrupts (e.g. LangGraph checkpoints)."],
 ["A team wants a researcher, an analyst and a writer agent working together on reports.", "CrewAI for a quick role-based crew; LangGraph supervisor if you need tighter control and testing."],
 ["The company's main need is answering questions from 50,000 policy documents.", "LlamaIndex (agentic RAG) or a RAG stack; an agent loop only if questions need multi-step retrieval."],
 ["After a LangChain upgrade, three agents stopped working.", "Version pinning plus tests; isolate framework calls behind your own interfaces; budget for migrations."],
 ["Five teams each built their own CRM connector with their own API keys.", "Platform problem: one shared, governed tool (e.g. an MCP server or internal API) with a secrets vault and least privilege."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
