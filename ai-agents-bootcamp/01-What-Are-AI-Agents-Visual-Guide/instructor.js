{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["CODE","Fixed code path"],["LLM","LLM call"],["ROUTE","Router"],["TOOL","Tool calling"],["LOOP","ReAct loop"],["STOP","Step / cost limits"],["MEM","Memory"],["HITL","Human approval"],["EVAL","Evals + traces"],["MULTI","Agents calling agents"]];
const L = [
 {name: "A script", add: ["CODE"], q: 10, c: 5, complaint: "The weekly report script emailed an empty report when the data source changed format. It couldn't tell.",
  why: "Code follows the path exactly; it can't read or judge anything.", fix: "Plain code: fetch, format, send. Your code owns 100% of the control flow.", cost: "Cheap, fast, testable.", measure: "Unit tests. Behaviour is fully predictable."},
 {name: "One LLM call", add: ["LLM"], q: 25, c: 10, complaint: "It summarizes candidate transcripts nicely, but someone still has to decide who to shortlist and file it.",
  why: "The model understands text but decides nothing about what happens next.", fix: "Add an LLM call inside the script (summarize, extract). Agency level ☆☆☆: output doesn't change the flow.", cost: "Tokens per call; some output variance.", measure: "Quality of the summaries on a sample."},
 {name: "Router", add: ["ROUTE"], q: 35, c: 18, complaint: "It routes tickets to billing or tech well, but can't look up the order a customer is asking about.",
  why: "It can choose a branch, but it can't fetch information or act.", fix: "Let the model's output pick a branch (if/else). Level ★☆☆.", cost: "Misroutes become a new failure mode.", measure: "Routing accuracy on labelled examples."},
 {name: "Tool calling", add: ["TOOL"], q: 50, c: 30, complaint: "It can search flights or hotels when asked, but a whole trip needs many steps, and it stops after one.",
  why: "One decision per request: no planning across steps.", fix: "Give the model tool definitions; it picks the tool and arguments; your code runs it. Level ★★☆ (ChatGPT web search).", cost: "Wrong tool or wrong arguments; tool errors to handle.", measure: "Tool-choice accuracy; argument validity."},
 {name: "Multi-step agent (ReAct)", add: ["LOOP", "STOP"], q: 72, c: 55, complaint: "It planned the whole trip, then booked a non-refundable hotel before the leave was approved.",
  why: "The model now owns sequencing, and nothing checks its riskiest actions.", fix: "The Thought → Action → Observation loop until done, with max steps, max cost and timeouts. Level ★★★.", cost: "Compounding errors across steps; variable cost and latency.", measure: "End-to-end task success over many runs; steps and tokens per task."},
 {name: "Memory + human in the loop", add: ["MEM", "HITL", "EVAL"], q: 86, c: 68, complaint: "The screener works, but the team wants separate specialists for transcription, scoring and scheduling, owned by different people.",
  why: "One agent doing everything is hard to own, test and scale.", fix: "Persist corrections and preferences (memory); require approval for irreversible or costly actions; trace and evaluate every run. This is the lecture's full definition.", cost: "Review time, storage, eval effort.", measure: "Accuracy vs human labels; repeat-mistake rate after feedback."},
 {name: "Multi-agent", add: ["MULTI"], q: 95, c: 85, complaint: "Now you can split work across agents, and you must manage how they hand off, fail and loop.",
  why: "Where you land, with distributed-systems problems included.", fix: "Specialist agents started by an orchestrator (CrewAI, LangGraph later in the bootcamp).", cost: "More tokens, more coordination, harder debugging.", measure: "Per-agent and end-to-end success; handoff errors; cost per task."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">L${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Level ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". Why you'd go further:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we added</dt><dd>${esc(L[lv].fix)}</dd><dt>Why go further</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Level ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What the model now controls</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you prove it works</h4><p>${esc(l.measure)}</p><h4>Why you'd go further</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["lang", "The task needs reading, writing or judging natural language (emails, transcripts, documents)", true],
 ["path", "You can write down every step in advance (the path rarely changes)", true],
 ["open", "Inputs vary so much that the next step depends on what was just found", false],
 ["risk", "Some actions are irreversible or costly (payments, emails to customers, rejections)", true],
 ["volume", "It runs at high volume, where cost and latency per task matter", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (!a.lang) { chips.push("Plain code / automation"); why.push("No language understanding needed: write normal code (or an n8n workflow without an AI node). It's cheaper, faster and fully testable."); }
  else if (a.path && !a.open) { chips.push("Workflow with LLM steps"); why.push("You know the path: code orchestrates fixed steps and calls the LLM only where language is involved (the hiring screener is mostly this)."); }
  else { chips.push("Agent (ReAct loop)"); why.push("The next step depends on what was found, so let the model choose actions in a loop, with a step limit."); }
  if (a.lang && a.path && a.open) { chips.push("Workflow + agentic step"); why.push("Mixed: keep the fixed parts as a workflow, and give only the open-ended part to an agent."); }
  if (a.risk) { chips.push("Human approval gate", "Hard limits in code"); why.push("Irreversible or costly actions need a human approval step and limits enforced by code, not by the prompt."); }
  if (a.volume) { chips.push("Smaller model / caching", "Cost per task budget"); why.push("High volume: measure cost per task, use smaller models where quality allows, and cache repeated work."); }
  if (a.lang) { chips.push("Evals from day 1"); why.push("Any LLM step needs a labelled sample to measure quality before you trust it."); }
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- calculator ---------- */
const money = n => "$" + Math.round(n).toLocaleString("en-US");
const renderCalc = () => {
  const n = Math.max(1, +$("#cN").value || 1), p = Math.min(1, Math.max(0.5, (+$("#cP").value || 97) / 100)), T = Math.max(1, +$("#cT").value || 1), M = Math.max(0, +$("#cM").value || 0), H = Math.max(0, +$("#cH").value || 0), A = Math.max(0, +$("#cA").value || 0), R = Math.min(1, Math.max(0, (+$("#cR").value || 0) / 100)), RM = Math.max(0, +$("#cRM").value || 0);
  const s = Math.pow(p, n), before = T * M / 60 * H;
  const after = T * A + T * (1 - s) * M / 60 * H + T * s * R * RM / 60 * H;
  $("#oS").textContent = (s * 100).toFixed(0) + "%"; $("#oB").textContent = money(before); $("#oA").textContent = money(after);
  const save = before - after;
  $("#cOut").innerHTML = `${n} steps at ${(p * 100).toFixed(1)}% each → the whole task succeeds <b>${(s * 100).toFixed(0)}%</b> of the time; the other ${Math.round(T * (1 - s))} tasks a month fall back to a human. ` + (save > 0 ? `<span class="pill g">worth it</span> Net saving ≈ <b>${money(save)}/month</b> (${Math.round(save / before * 100)}%).` : '<span class="pill r">not worth it yet</span> The agent costs more than it saves: improve per-step reliability, shorten the chain, or narrow the scope.') + ` Try 10 steps at 95%.`;
};
["#cN", "#cP", "#cT", "#cM", "#cH", "#cA", "#cR", "#cRM"].forEach(id => $(id).addEventListener("input", renderCalc)); renderCalc();

/* ---------- misconceptions ---------- */
const DBG = [
 ["\"It uses GPT, so it's an agent.\"", "An LLM call alone is not an agent. Without tools and a say in what happens next, it's a text generator.", "Who decides the next step, and can it act?"],
 ["\"More autonomy is always better.\"", "More agency means more value only if reliability keeps up; errors compound across steps.", "What's the end-to-end success rate, and what does a failure cost?"],
 ["\"Agents will replace the whole team.\"", "Today they replace steps; humans stay for judgement calls, review and exceptions (the discovery call, the final hire).", "Which steps, and where does a human check?"],
 ["\"The LLM runs the tools.\"", "The model only outputs a request (tool name + arguments); your code executes it and returns the result.", "What validates the arguments before execution?"],
 ["\"An agent remembers everything.\"", "By default it remembers only what's in the current context; long-term memory is something you build and store.", "What's saved between runs, and how is it retrieved?"],
 ["\"n8n / CrewAI / LangGraph are different technologies.\"", "They're different ways to wire the same loop: LLM + tools + state + control flow.", "What does this framework handle for me that my 30-line loop doesn't?"],
 ["\"It worked in my demo.\"", "One run is one sample; LLMs vary from run to run.", "How often does it succeed over 20–50 runs?"],
 ["\"Agents are all hype.\"", "Real workflows (lead qualification, screening, support triage) show measurable value; many flashy demos don't.", "Point A, point B, and the value in time or money: can you measure it?"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="They say"><b>${esc(r[0])}</b></td><td data-l="True">${esc(r[1])}</td><td data-l="Ask">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Turning a business process into an agent canvas (A, B, tools, decisions)", "Writing tool definitions and the agent loop", "Choosing the agency level per step", "Measuring success over many runs"],
  ask: ["\"What is an agent? Give an example from your work.\"", "\"Agent or workflow for this use case?\"", "\"Walk me through a ReAct loop.\"", "\"How would you know your agent works?\""],
  build: ["A 30-line agent loop with one tool and a step limit", "Three agent canvases for real processes"],
  deep: "The definition, agency levels, and the hiring-agent design."},
 {own: ["Where agents fit in the business, and where they don't", "Human-in-the-loop and approval policy", "Build vs buy: frameworks, no-code (n8n), platforms", "Risk, privacy and compliance (e.g. hiring data)"],
  ask: ["\"Which processes in a company should get agents first?\"", "\"How do you keep a high-agency agent safe?\"", "\"n8n or a code framework? Defend it.\"", "\"What could go wrong with an AI screening candidates?\""],
  build: ["A one-page agent opportunity map for a business, with value estimates", "An approval-and-escalation policy for one agent"],
  deep: "Agency vs value, ROI and compounding reliability, and the misconceptions table."},
 {own: ["Running agent loops reliably: timeouts, retries, step limits", "Tool execution sandboxes and credentials", "Tracing every step (Langfuse/Arize later in the bootcamp)", "Cost per task and capacity"],
  ask: ["\"What infrastructure does an agent need beyond an LLM API?\"", "\"How do you stop an agent loop from running forever?\"", "\"How would you trace and debug a multi-step agent?\"", "\"Estimate the cost of screening 500 videos.\""],
  build: ["A loop runner with step, time and cost limits, logging every step", "A cost estimate for the hiring screener (transcription + LLM)"],
  deep: "The 10-line loop, the reliability/ROI calculator, and tool execution."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Workflows vs agents", "A workflow is LLM steps on a path your code defines; an agent lets the model choose the path. Most production systems are workflows with one or two agentic steps. Know when each fits."],
 ["How tool calling actually works", "You describe tools (name, description, JSON schema of arguments); the model returns a structured request; your code validates it, runs it, and sends the result back as a new message. The model never runs anything itself."],
 ["The agent loop's stop conditions", "Final answer, max steps, max tokens or cost, timeout, or an error the agent can't recover from. Without them, a loop can run (and bill) forever."],
 ["Compounding errors", "Per-step success multiplies: p^n. That's why short chains, checks between steps and human checkpoints matter more than a smarter prompt."],
 ["Memory types", "Short-term (the current conversation/context window) vs long-term (stored facts, preferences, past corrections, retrieved when relevant). The lecture's \"memory\" is mostly the second."],
 ["Evaluating agents", "Score the outcome (did it reach point B?) and the trajectory (right tools, right order, no wasted steps). The bootcamp covers Langfuse and Arize for this."],
 ["Guardrails and permissions", "Least-privilege tools, approval for irreversible actions, input/output checks, and limits enforced in code, especially once agents act on email, money or hiring."],
 ["Model Context Protocol (MCP)", "A standard way to expose tools and data to agents, so one integration works across many agent apps. Increasingly how tools get plugged in."],
 ["Cost and latency", "Each loop step is an LLM call; multi-step agents cost and take more than one call. Estimate tokens per task and pick model sizes per step."],
 ["Responsible use in hiring", "Screening people is high-stakes: bias across accents and audio quality, consent, data retention, and keeping a human as the decision-maker. Many jurisdictions regulate automated hiring decisions."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "How many candidates per role and per month? Video length? Which skills are assessed? Who makes the hiring decision? Turnaround time? Languages and accents? Consent and retention rules?"],
 ["5–10", "Canvas", "Point A: videos on the platform. Point B: a ranked shortlist with evidence. Value: recruiter hours saved. Decision points: the score per rubric item and the ranking."],
 ["10–20", "Pipeline (workflow)", "Platform API/webhook → download → audio extraction → speech-to-text → store transcript. Deterministic, retryable, idempotent per candidate ID. No LLM needed here."],
 ["20–28", "The agentic part", "LLM scores each answer against a written rubric, quoting the transcript as evidence; structured output (scores, evidence, flags). Optional: follow-up tool calls (e.g. check a claimed certification)."],
 ["28–35", "Human in the loop", "Recruiters see the ranking with evidence; they make the decision; their overrides are stored and used to refine the rubric and prompt (memory)."],
 ["35–41", "Evaluation and fairness", "Before launch: compare with recruiter rankings on 50 candidates. Test that accent, gender and audio quality don't shift scores. Monitor disagreement rates after launch."],
 ["41–45", "Cost and operations", "Transcription + LLM cost per candidate; batch overnight; trace each run; alert on failures; delete data per the retention policy."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Read ReAct", "Read the ReAct paper (the lecturer's homework). Write a 5-sentence summary in your own words: thought, action, observation, and why combining them beats either alone."],
 ["Day 2 · Three agent canvases", "Pick three processes from your own job or life. For each: point A, point B, value, tools, decision points, memory, human checkpoints, agency level. Mark which steps don't need an LLM."],
 ["Day 3 · Write the loop", "In Python, with any LLM SDK: one tool (e.g. a calculator or a fake flight search), the loop from \"First principles\", a max-steps limit, and print every thought, action and observation."],
 ["Day 4 · Measure it", "Run 20 different questions through your loop. Record success, steps and tokens. Calculate per-step success and compare with p^n."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["A tool that summarizes every PDF uploaded to a shared folder.", "Workflow with an LLM step (☆☆☆): the code decides everything; the LLM only summarizes. Not an agent."],
 ["A support bot that decides whether a message is billing, tech or sales, and forwards it.", "Router (★☆☆): one decision, fixed branches. Measure routing accuracy."],
 ["A chatbot that looks up order status when a customer asks.", "Tool caller (★★☆): the model chooses the lookup tool and arguments; validate the order ID before running it."],
 ["An assistant that researches competitors, compiles a report, and emails it to the team every Monday.", "Multi-step agent (★★★) for the research, inside a scheduled workflow. Add a human check before emailing externally."],
 ["A nightly job that copies new rows from one database to another.", "Plain code. No language understanding, so no LLM needed."],
 ["An agent that books non-refundable travel for employees.", "High agency + irreversible spend: require human approval before booking, budget limits in code, and an audit log."],
 ["Your 8-step agent is 96% reliable per step. Your manager wants it fully autonomous.", "0.96^8 ≈ 72% end to end. Shorten the chain, add validation between steps, and keep a human fallback for the ~28% failures."],
 ["A travel agent that delegates flight booking to one agent and hotels to another.", "Multi-agent (★★★): worth it only if the specialists need different tools or owners. Plan for handoff failures and loops."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
