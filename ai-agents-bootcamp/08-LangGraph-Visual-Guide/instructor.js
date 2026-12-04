{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["GRAPH","Graph + conditional edges"],["STRUCT","Structured routing"],["LOOP","Tool loop + recursion limit"],["CKPT","Checkpointer"],["HITL","Human approval (interrupt)"],["SUB","Subgraphs"],["TEST","Tests + traces"]];
const L = [
 {name: "The lecture's email graph", add: ["GRAPH"], q: 25, c: 15, complaint: "A reply saying \"Not spam, looks legitimate\" got routed to the spam bin.",
  why: "Routing parses free text (\"spam\" in text and \"ham\" not in text).", fix: "StateGraph with five nodes, a conditional edge from classify_email, compiled and invoked.", cost: "Low.", measure: "Does each sample email follow the expected path?"},
 {name: "Structured routing", add: ["STRUCT"], q: 38, c: 18, complaint: "Now we want it to look up the sender in the CRM and check the calendar before drafting.",
  why: "No tools and no loop yet.", fix: "model.with_structured_output(Classification) with is_spam: bool, category: Literal[...], reason: str; route on the fields.", cost: "A schema to maintain.", measure: "Routing accuracy on 50 labelled emails."},
 {name: "Tool loop with limits", add: ["LOOP"], q: 52, c: 28, complaint: "It works, but a crash halfway loses everything, and we can't see past runs' state.",
  why: "State lives only in memory for one invoke.", fix: "assistant ⇄ ToolNode with tools_condition inside the drafting step; recursion_limit to stop runaway loops.", cost: "More LLM calls.", measure: "Tool-call success rate; steps per run."},
 {name: "Checkpointing", add: ["CKPT"], q: 66, c: 36, complaint: "Legal wants a human to approve any reply to a partner before it's sent.",
  why: "Nothing pauses the run for a person.", fix: "compile(checkpointer=…) (SQLite/Postgres in production) and a thread_id per email; state saved after every node.", cost: "A database; state schema migrations.", measure: "Runs resumed after failures."},
 {name: "Human-in-the-loop", add: ["HITL"], q: 80, c: 46, complaint: "The graph is getting huge: triage, CRM, calendar, drafting, legal review, sending.",
  why: "One flat graph becomes hard to read and own.", fix: "An interrupt before send_email: the run pauses, a UI shows the draft, a human approves or edits, the graph resumes with Command(resume=…).", cost: "A review UI; latency while waiting.", measure: "Approval rate; edits per draft."},
 {name: "Subgraphs", add: ["SUB"], q: 88, c: 58, complaint: "Every change risks breaking a branch nobody tested.",
  why: "No automated tests.", fix: "Split into subgraphs (triage, research, drafting) with their own state, composed into a parent graph; teams own subgraphs.", cost: "Interfaces between subgraphs.", measure: "Time to change one part safely."},
 {name: "Tests + traces", add: ["TEST"], q: 95, c: 66, complaint: "Each branch is tested, each run traced, and approvals audited.",
  why: "Where you land.", fix: "Unit tests per node and router (fixed state in → expected update out), mocked LLMs; end-to-end evals; Langfuse traces linked to thread IDs.", cost: "Test maintenance.", measure: "Branch coverage; regressions caught before deploy."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">R${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Rung ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". The next problem:" : ". Where you land:"}`;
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
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Rung ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we did</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you'd measure it</h4><p>${esc(l.measure)}</p><h4>The next problem</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["known", "You can write the steps down in advance (a known process)", true],
 ["open", "The number and order of steps depends on the input (open-ended research)", false],
 ["risk", "Some steps are irreversible or regulated (money, emails, records)", true],
 ["long", "Runs can last minutes to days or wait for people", false],
 ["explain", "You must explain to auditors why each path was taken", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.known && !a.open) { chips.push("Workflow graph"); why.push("Known steps → fixed nodes and conditional edges in code; LLM calls inside nodes for judgement."); }
  else if (a.open && !a.known) { chips.push("Agent loop (assistant ⇄ tools)"); why.push("Open-ended → let the model choose tools; cap with recursion_limit; trace everything."); }
  else { chips.push("Hybrid graph"); why.push("Fixed skeleton for the known parts; agent loops in the nodes that need open-ended work."); }
  if (a.risk) { chips.push("Interrupt before risky nodes"); why.push("Pause for human approval before irreversible actions; make those nodes idempotent."); }
  if (a.long) { chips.push("Durable checkpointer"); why.push("Postgres/SQLite checkpointer + thread IDs so runs survive restarts and waits."); }
  if (a.explain) { chips.push("Structured routing + audit log"); why.push("Route on typed fields and store the state history: every branch is explainable."); }
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- reliability calculator ---------- */
const ids = ["n", "p", "r", "c"];
const renderRel = () => {
  const v = Object.fromEntries(ids.map(k => [k, +$("#" + k).value])); ids.forEach(k => $("#" + k + "V").textContent = v[k]);
  const p = v.p / 100, n = v.n, r = v.r;
  const pNo = Math.pow(p, n), pStep = 1 - Math.pow(1 - p, r + 1), pRetry = Math.pow(pStep, n);
  /* restart: each attempt runs steps until the first failure; repeat until a whole attempt succeeds */
  const stepsPerAttempt = p >= 1 ? n : (1 - pNo) / (1 - p), costRestart = p >= 1 ? n * v.c : v.c * stepsPerAttempt / pNo;
  /* resume: each step is retried in place until it succeeds */
  const costResume = n * v.c / p;
  const row = (lab, val, max, txt, cl) => `<div class="ctxrow"><span>${lab}</span><div class="t"><i class="${cl}" style="width:${Math.min(100, val / max * 100)}%"></i></div><span class="v">${txt}</span></div>`;
  const mx = Math.max(costRestart, costResume);
  $("#relOut").innerHTML = '<b class="small">Chance a run completes</b>' + row("No retries", pNo, 1, Math.round(pNo * 100) + "%", "o") + row(`${r} retr${r === 1 ? "y" : "ies"}/step`, pRetry, 1, Math.round(pRetry * 100) + "%", "") +
    '<b class="small" style="margin-top:6px">Expected cost per completed run</b>' + row("Restart from scratch", costRestart, mx, "$" + costRestart.toFixed(3), "o") + row("Resume (checkpoint)", costResume, mx, "$" + costResume.toFixed(3), "");
  $("#relMsg").innerHTML = `With ${n} steps at ${v.p}% each, a run with no retries completes only <b>${Math.round(pNo * 100)}%</b> of the time. Per-step retries lift that to <b>${Math.round(pRetry * 100)}%</b>. When something does fail, resuming from a checkpoint costs about <b>$${costResume.toFixed(3)}</b> per completed run versus <b>$${costRestart.toFixed(3)}</b> restarting from scratch. ${n >= 15 ? "Long runs make checkpoints essential." : "Add steps to see the gap grow."}`;
};
ids.forEach(k => $("#" + k).addEventListener("input", renderRel)); renderRel();

/* ---------- pitfalls ---------- */
const DBG = [
 ["GraphRecursionError / run never ends", "Assistant keeps calling tools; no exit condition", "Set recursion_limit; clearer stop criteria in the prompt; return useful tool errors"],
 ["Message history disappears between nodes", "State key without a reducer gets overwritten", "Annotated[list, add_messages] for messages; reducers for any accumulating key"],
 ["Wrong branch taken on some inputs", "Routing on free-text parsing", "Structured output (Pydantic/TypedDict) and route on fields; unit-test routers"],
 ["Tool exists but the model never calls it", "Tool not in bind_tools list (or not in ToolNode)", "Single tools list used for both bind_tools and ToolNode"],
 ["Model calls a tool that isn't described", "System prompt lists tools manually and drifted from the real list", "Rely on bind_tools schemas; generate any tool description from the same list"],
 ["KeyError in a node", "Node expects a state key that wasn't initialised", "Defaults in initial state; Optional types; validate state at START"],
 ["Restart loses progress / approvals", "No checkpointer or no stable thread_id", "Persistent checkpointer (Postgres); thread_id per business object"],
 ["Payment or email sent twice", "Retry or resume re-ran a side-effect node", "Idempotency keys; check-before-act; interrupt before side effects"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Designing state schemas and nodes", "Structured routing", "Tool loops with limits", "Unit tests for nodes and routers"],
  ask: ["\"Why LangGraph over LangChain?\"", "\"Implement ReAct in LangGraph from scratch.\"", "\"How do reducers work?\"", "\"Add human approval to this graph.\""],
  build: ["The email sorter with structured routing, a CRM tool loop and an approval interrupt", "Tests for every router"],
  deep: "N-E-S, the assistant⇄tools loop, reducers, interrupts."},
 {own: ["Workflow vs agent decisions", "Where humans approve", "Durability and audit requirements", "Decomposition into subgraphs/teams"],
  ask: ["\"Design an expense-approval agent.\"", "\"Which decisions should code make vs the LLM?\"", "\"How do you make agent runs auditable?\"", "\"How do multiple teams build one agent system?\""],
  build: ["A design doc for a graph with code/model decision split, interrupts and checkpoints", "A subgraph ownership plan"],
  deep: "Decision tool, interview script, subgraphs."},
 {own: ["Checkpointer databases", "Long-running and resumable execution", "Scaling graph workers and queues", "Tracing and state inspection"],
  ask: ["\"Where do checkpoints live and how big do they get?\"", "\"Run 10k concurrent graph executions.\"", "\"Resume after a deploy mid-run?\"", "\"Handle state schema changes for paused runs?\""],
  build: ["A Postgres-checkpointed graph surviving a process restart", "A worker queue executing graph runs with retries"],
  deep: "Checkpointing, idempotency, the reliability calculator."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["create_react_agent", "The prebuilt that builds the assistant⇄tools graph for you (lecture 4's recommendation). Write it by hand once to understand it, then use the prebuilt."],
 ["Checkpointers and threads", "compile(checkpointer=…) saves state after every super-step under a thread_id. Memory for local tests; SQLite/Postgres for real use. Enables resume, time travel and inspection."],
 ["Interrupts (human-in-the-loop)", "interrupt() inside a node (or interrupt_before on compile) pauses the run; resume with Command(resume=value). The standard way to add approvals."],
 ["Streaming", "graph.stream() yields updates per node (or tokens), useful for UIs that show progress."],
 ["Structured output for routing", "with_structured_output(Schema) makes the model return typed fields; route on them instead of parsing text."],
 ["Subgraphs", "A compiled graph can be a node in another graph, with its own state: the way to build multi-agent systems and split ownership."],
 ["Send API / map-reduce", "Fan out one node into many parallel runs (e.g. one per document) and gather results: parallel workers from lecture 6, in LangGraph."],
 ["Long-term memory stores", "Beyond per-thread state, a store can keep facts across threads (user preferences), with namespaces."],
 ["Testing graphs", "Nodes are functions: test them with fixed state. Mock the LLM for deterministic router tests; run evals end-to-end."],
 ["Deployment", "LangGraph can run as a server (LangGraph Platform) or inside your own service (FastAPI + Postgres checkpointer + queue). Know the trade-offs."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "Volumes, receipt formats (photos, PDFs), policy source, approval rules, payment system, audit requirements, SLAs."],
 ["5–12", "State + nodes", "State: expense_id, receipt, extracted (typed), policy_result, amount, approval, payout_status, history. Nodes: extract (vision LLM → schema), check_policy (rules + LLM for ambiguous), route, request_approval, payout, notify."],
 ["12–19", "Edges", "Conditional edges in code: policy violation → reject/notify; amount ≤ $500 → payout; > $500 → request_approval. The LLM never decides the threshold."],
 ["19–26", "Human-in-the-loop", "request_approval interrupts; manager UI shows receipt + extraction + policy notes; approve/reject resumes the thread with Command(resume=…)."],
 ["26–33", "Durability + safety", "Postgres checkpointer, thread_id = expense_id; payout idempotent (idempotency key); retries with backoff on the payment API."],
 ["33–40", "Quality", "Unit tests per router; labelled receipts to evaluate extraction; traces per expense; audit log of approvals."],
 ["40–45", "Wrap", "Code decides rules and money; the model reads receipts and drafts explanations; humans approve the risky part; everything is resumable and auditable."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Break and fix routing", "Run the email notebook. Make the classifier say \"Not spam, legitimate\" and watch it misroute. Replace with structured output; add 20 labelled emails and a router test."],
 ["Day 2 · Add a tool loop", "Inside drafting, add an assistant⇄ToolNode loop with a fake CRM lookup tool. Set recursion_limit and trace it in Langfuse."],
 ["Day 3 · Checkpoint + interrupt", "Compile with a SQLite checkpointer; interrupt before a send node; stop the Python process; restart and resume the thread with an approval."],
 ["Day 4 · Polish", "Draw the graph, write tests for every node, and record a 2-minute demo of pause → approve → resume."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["Customer support: refund requests under $50 are automatic; above that a human decides.", "Workflow graph: classify (structured) → conditional edge on amount (code) → auto-refund node or interrupt for approval. Idempotent refund node."],
 ["A research assistant that decides which sources to search, in any order.", "Agent loop: assistant ⇄ ToolNode with search/fetch tools, recursion_limit, traced."],
 ["Your graph crashes at step 9 of 12 about 5% of the time.", "Checkpointer + per-node retries; resume from the failed node instead of restarting."],
 ["The messages list only ever contains the last message.", "Missing reducer: annotate messages with add_messages."],
 ["Legal requires knowing why each contract was flagged.", "Structured routing with stored reasons in state; checkpoint history as the audit trail."],
 ["Three teams want to own triage, research and drafting separately.", "Subgraphs with defined input/output state, composed in a parent graph."],
 ["After resuming a paused run, an email was sent twice.", "Side-effect node re-executed: add idempotency (check sent flag/ID) and interrupt before the send, not after."],
 ["Should the LLM decide whether an order is 'high value' (> $10k)?", "No: a numeric threshold is a code edge. Use the LLM to extract the amount reliably, then route in code."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
