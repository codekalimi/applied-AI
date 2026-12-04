{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["CREW","Sequential crew"],["CONTRACT","Output contracts"],["TOOLS","Real tools + checks"],["HUMAN","Human approval"],["TRACE","Traces + evals"],["ROUTE","Model routing"],["FLOW","Flows / LangGraph"]];
const L = [
 {name: "The notebook crew", add: ["CREW"], q: 25, c: 10, complaint: "Some runs give 1 email, some 3; the code that saves drafts breaks.",
  why: "expected_output is vague prose.", fix: "Two agents, two tasks, sequential process, Serper + file tools, kickoff with lead inputs.", cost: "Low.", measure: "Does it run? Do drafts read well?"},
 {name: "Output contracts", add: ["CONTRACT"], q: 40, c: 16, complaint: "Drafts are well-formed, but one mentions a funding round that never happened.",
  why: "No fact checking; the stub sentiment tool always says \"positive\".", fix: "expected_output with exact count and fields; output_pydantic=EmailDrafts (3 items: subject, body ≤150 words, cited_facts[]); task guardrail validates.", cost: "Schema design.", measure: "% outputs passing validation."},
 {name: "Real tools and checks", add: ["TOOLS"], q: 55, c: 28, complaint: "Facts are checked, but marketing worries about AI emails going out unreviewed.",
  why: "No human in the loop.", fix: "Replace the stub with an LLM/classifier tone check; a claim checker verifies each cited fact against its source; Serper results cached.", cost: "Extra calls; tool maintenance.", measure: "Unsupported-claim rate."},
 {name: "Human approval", add: ["HUMAN"], q: 68, c: 36, complaint: "Reviewers approve 70% unchanged, but we can't tell which prompt change helped.",
  why: "No traces or evaluation.", fix: "Drafts go to a review queue (human_input or an external UI); nothing sends without approval; edits are logged.", cost: "Reviewer time.", measure: "Approval rate; edit distance."},
 {name: "Traces + evaluation", add: ["TRACE"], q: 78, c: 46, complaint: "Quality is measured, but cost per lead is too high to scale to 1,000 leads/week.",
  why: "Every agent uses the largest model.", fix: "Trace runs (Portkey/Langfuse); an eval set of 30 leads scored for accuracy, personalisation and tone; run on every change.", cost: "Eval set upkeep.", measure: "Scores per release; cost per lead."},
 {name: "Model routing", add: ["ROUTE"], q: 86, c: 52, complaint: "Cheaper and good. But we now need retries, branching for lead size, and scheduled batches.",
  why: "A single crew is the wrong shape for a pipeline with branches.", fix: "Research and checks on a small model; writing on a large one; per-agent llm=…; compare on the eval set before switching.", cost: "Evaluation per model.", measure: "Cost per approved draft."},
 {name: "Flows or LangGraph", add: ["FLOW"], q: 94, c: 64, complaint: "Branching, retries, batching and approvals are explicit and tested.",
  why: "Where you land.", fix: "Wrap crews as steps in CrewAI Flows (or port to LangGraph): explicit state, conditional branches, checkpoints, scheduled runs.", cost: "More code.", measure: "Pipeline reliability; time to change."}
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
 ["roles", "The work naturally splits into distinct roles (research, write, review)", true],
 ["fast", "You need a working prototype or client demo this week", true],
 ["control", "You need branching, retries, checkpoints or approvals mid-run", false],
 ["nodev", "Non-developers will build and maintain it, mostly connecting SaaS apps", false],
 ["single", "One well-written prompt with a tool or two might be enough", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.single) { chips.push("Try one prompt first"); why.push("Before building a crew, test a single agent with a good prompt and tools; it's often enough, and 3× cheaper."); }
  if (a.nodev) { chips.push("n8n"); why.push("Business users connecting apps: a visual workflow tool is easier to own (next lecture)."); }
  if (a.roles && !a.control) { chips.push("CrewAI"); why.push("Role-based teams with a clear order: CrewAI expresses them fastest."); }
  if (a.control) { chips.push(a.roles ? "CrewAI Flows or LangGraph" : "LangGraph"); why.push("Explicit state, branches, checkpoints and human interrupts need a graph/flow layer."); }
  if (a.fast && a.control) why.push("Prototype the roles in CrewAI this week; port the stable steps to a graph later.");
  if (!chips.length) { chips.push("Single agent"); why.push("Nothing here needs multiple agents yet."); }
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- routing calculator ---------- */
const ids = ["a", "c", "t", "s", "r"];
const BIG = 5, SMALL = 0.3;
const renderCalc = () => {
  const v = Object.fromEntries(ids.map(k => [k, +$("#" + k).value]));
  $("#s").max = v.a; if (v.s > v.a) { v.s = v.a; $("#s").value = v.a; }
  ids.forEach(k => $("#" + k + "V").textContent = v[k]);
  const tokRun = v.a * v.c * v.t, perAgent = v.c * v.t;
  const allBig = tokRun / 1e6 * BIG, mixed = ((v.a - v.s) * perAgent * BIG + v.s * perAgent * SMALL) / 1e6;
  const mBig = allBig * v.r * 30, mMix = mixed * v.r * 30, mx = Math.max(mBig, 1);
  const row = (n, val, lab, cl) => `<div class="ctxrow"><span>${n}</span><div class="t"><i class="${cl}" style="width:${val / mx * 100}%"></i></div><span class="v">${lab}</span></div>`;
  $("#calcOut").innerHTML = row("All large model", mBig, "$" + Math.round(mBig).toLocaleString() + "/mo", "o") + row(`${v.s} agent${v.s === 1 ? "" : "s"} on small`, mMix, "$" + Math.round(mMix).toLocaleString() + "/mo", "");
  const save = mBig ? (1 - mMix / mBig) * 100 : 0;
  $("#calcMsg").innerHTML = `Each run uses ~<b>${(tokRun / 1000).toFixed(0)}k tokens</b> across ${v.a} agents. Moving ${v.s} of ${v.a} agents to a small model saves about <b>${Math.round(save)}%</b> (${"$" + Math.round(mBig - mMix).toLocaleString()} per month at ${v.r.toLocaleString()} runs/day). ${v.s === v.a ? "All-small is cheapest, but check the hardest agent (usually the writer or planner) doesn't lose quality." : "Good candidates: research summarisation, classification, formatting and checking agents."}`;
};
ids.forEach(k => $("#" + k).addEventListener("input", renderCalc)); renderCalc();

/* ---------- pitfalls ---------- */
const DBG = [
 ["Different number/format of outputs each run", "Vague expected_output", "Exact counts and fields; output_pydantic / output_json; validate"],
 ["Agent invents facts about a company or person", "No grounding check; search results summarised loosely", "Require source URLs per claim; claim-checker task; human review"],
 ["\"Checks\" always pass", "Stub tool (e.g. sentiment returns \"positive\")", "Implement the check for real; test it with known-bad inputs"],
 ["Writer ignores the planner's outline", "Context not passed or too long", "Set context=[plan] explicitly; keep plan output concise and structured"],
 ["Hierarchical manager loops or delegates badly", "Weak manager model or unclear roles", "Stronger manager_llm; distinct roles/goals; max_iter limits; or use sequential"],
 ["Costs climb with every agent added", "Every agent on the largest model; long backstories", "Per-agent llm routing; shorter backstories; fewer agents"],
 ["Agent stuck retrying a tool", "Tool errors not informative; no iteration cap", "Return clear error text; set max_iter / max_execution_time"],
 ["Search rate limits break batch runs", "Hundreds of leads at once", "Queue and throttle; cache search results; retries with backoff"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Crew design (roles, tasks, contracts)", "Custom tools that really work", "Structured outputs and validation", "Per-agent model choice with evals"],
  ask: ["\"Build a research-and-write crew.\"", "\"How do you make crew outputs consistent?\"", "\"Write a custom tool.\"", "\"CrewAI or LangGraph for this?\""],
  build: ["The outreach crew with Pydantic outputs, a real tone check and an approval queue", "A cost/quality comparison with model routing"],
  deep: "Output contracts, pitfalls, routing calculator."},
 {own: ["Framework choice and graduation path", "Human-in-the-loop design", "Compliance for customer-facing generation", "Cost model per business outcome"],
  ask: ["\"Design an AI outbound sales system.\"", "\"When does a prototype graduate to production?\"", "\"How do you keep AI-generated outreach compliant?\"", "\"Estimate cost per qualified lead.\""],
  build: ["A design doc for the outbound system with compliance and approvals", "A graduation checklist from CrewAI to Flows/LangGraph"],
  deep: "Decision tool, interview script, compliance."},
 {own: ["Model gateways and routing (e.g. Portkey, LiteLLM)", "Serving small models", "Batch execution and rate limits", "Tracing for crews"],
  ask: ["\"Route agents to different models with fallbacks.\"", "\"Self-host a small model for the research agent.\"", "\"Run 1,000 crews nightly within API limits.\"", "\"Trace a crew end to end.\""],
  build: ["A gateway config routing two agents to different providers with fallback", "A queued batch runner with throttling and caching"],
  deep: "Gateways, small-model serving, batch execution."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Structured outputs", "output_pydantic / output_json make a task return typed data, so the next task (or your code) can rely on fields instead of parsing prose."],
 ["Task guardrails", "A function that validates a task's output and asks the agent to retry if it fails: your acceptance criteria in code."],
 ["Human input", "Tasks can pause for human feedback (human_input=True) in development; in production use an external approval queue."],
 ["CrewAI Flows", "Event-driven orchestration of crews and Python steps with state, branching and routing: CrewAI's answer to graphs."],
 ["Memory types", "Short-term, long-term and entity memory let crews remember across tasks and runs; know what's stored and where, for privacy."],
 ["Delegation", "allow_delegation=True lets agents ask coworkers for help; powerful but can loop and add cost. Default off for predictability."],
 ["Model gateways", "Route each agent's calls through a gateway (Portkey, LiteLLM) for fallbacks, caching, budgets and logs."],
 ["Compliance in outreach", "Commercial email laws (e.g. CAN-SPAM, GDPR/PECR rules on consent) require honest identity, opt-out and lawful data use. Build them into the pipeline."],
 ["Evaluating generated outreach", "Offline: accuracy of facts, personalisation, tone, length. Online: reply and meeting rates, unsubscribe and spam complaints."],
 ["Small models in practice", "Fine-tuned or instruction-tuned models of 1–10B params handle classification, extraction and summarisation well; keep large models for planning and nuanced writing."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "Lead source and consent status? Markets and email laws? Who approves? Brand voice? Success metric (replies, meetings)? Volume and budget?"],
 ["5–12", "Pipeline", "Ingest leads → research (search + company site, cached) → profile (Pydantic) → draft 3 emails (contract) → checks → approval queue → send via email platform with tracking."],
 ["12–19", "Agents + models", "Research and profile on a small model; writer on a large model; checker on a small model with retrieval of sources. Per-agent llm, measured on an eval set."],
 ["19–26", "Accuracy", "Every personal claim needs a source URL; claim checker verifies; drafts without verified facts fall back to a generic template."],
 ["26–33", "Compliance + safety", "Consent and suppression lists checked before research; unsubscribe and sender identity in every email; PII minimised in traces; rate limits."],
 ["33–40", "Human + metrics", "Reviewers approve/edit; track approval rate, edit distance, replies, meetings, complaints; feed edits back into prompts."],
 ["40–45", "Wrap", "Start human-approved, earn automation with metrics; prototype in CrewAI, run as a Flow/graph with retries and batches."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Run + inspect", "Run both notebooks. Print the full prompt one agent receives; trim the backstories and compare outputs."],
 ["Day 2 · Contracts", "Add output_pydantic models for the plan and the email drafts; add a guardrail that rejects bodies over 150 words."],
 ["Day 3 · Real checks", "Replace the stub sentiment tool with an LLM-based tone check; add a claim checker that requires a source URL per fact."],
 ["Day 4 · Route + port", "Run 10 leads with all-large vs mixed models; compare quality and cost. Sketch the same pipeline as a LangGraph."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["Your blog crew sometimes returns the plan instead of the article.", "Task order or context problem: check tasks order and context=[...]; tighten the writer's expected_output; validate the final output type."],
 ["The outreach crew claims the prospect \"recently raised $50M\". It didn't.", "Unsupported claim: require source URLs for facts, add a claim-checker step, and fall back to non-specific wording when unverified."],
 ["Your manager wants the crew to send emails automatically.", "Not in v1: human approval queue, compliance checks, and metrics first; automate only segments with high approval rates."],
 ["Costs are too high at 1,000 leads/week.", "Route research/check agents to small models, cache search, shorten prompts, fewer agents; measure cost per approved draft."],
 ["You need: if the company has > 500 employees, use a different email template.", "A deterministic branch: CrewAI Flow router or LangGraph conditional edge on the profile's employee_count field."],
 ["A hierarchical crew keeps delegating back and forth.", "Use sequential where the order is known; otherwise stronger manager model, clearer roles, iteration limits."],
 ["The client asks: \"Why CrewAI and not LangGraph?\"", "CrewAI for fast role-based prototyping; LangGraph/Flows when we need explicit state, branching, checkpoints and approvals. Plan to graduate."],
 ["Your tone check flags nothing as negative, ever.", "It's probably a stub or broken: test with clearly negative inputs; never ship a check you haven't seen fail."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
