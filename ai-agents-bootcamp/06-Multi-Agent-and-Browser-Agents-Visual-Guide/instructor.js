{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["ONE","One agent + tools"],["PROMPT","Clear task + persona"],["PLAN","Planning steps"],["CHECK","Final-answer validator"],["SPLIT","Manager + specialist"],["PAR","Parallel workers + budgets"],["JUDGE","Calibrated LLM judge"]];
const L = [
 {name: "One agent, all tools", add: ["ONE"], q: 30, c: 10, complaint: "Made-up cricket stadiums, and runs vary from 1 to 8 minutes.",
  why: "Vague task, no plan; the agent wanders.", fix: "CodeAgent with search, visit-page and the travel-time tool; pandas allowed.", cost: "Cheapest to build.", measure: "Success rate over 10 runs; steps; tokens."},
 {name: "Sharper task and persona", add: ["PROMPT"], q: 42, c: 12, complaint: "Better, but on long runs it forgets what it already found and repeats searches.",
  why: "No explicit plan to track progress.", fix: "\"You're an expert analyst… visit the source URL to confirm numbers… say 'not available' if none.\" Coordinates given explicitly.", cost: "Minutes of prompt work.", measure: "Hallucinated items per report."},
 {name: "Planning", add: ["PLAN"], q: 58, c: 18, complaint: "Good data, but sometimes the map is missing or uses the wrong chart type.",
  why: "Nothing checks the final output before it's accepted.", fix: "planning_interval=4: facts known / to find / plan, updated every 4 steps.", cost: "Extra LLM calls for planning.", measure: "Repeated-search rate; completion rate."},
 {name: "Final-answer validator", add: ["CHECK"], q: 68, c: 26, complaint: "Now adding plotting makes the context huge: 50+ steps of search results plus plotting code.",
  why: "One context holds every sub-task's raw observations.", fix: "final_answer_checks: a vision model inspects saved_map.png and the steps, PASS/FAIL; failure means keep working.", cost: "One extra (multimodal) call per attempt.", measure: "Invalid final outputs caught."},
 {name: "Manager + web specialist", add: ["SPLIT"], q: 78, c: 45, complaint: "Quality is good, but researching 8 locations one after another takes 7 minutes.",
  why: "Workers run sequentially.", fix: "managed_agents=[web_agent]: research in its own context, only the summary returns; manager plots. Stronger model for the manager.", cost: "More calls; hand-off can lose detail.", measure: "Manager context size; quality vs single agent."},
 {name: "Parallel workers + budgets", add: ["PAR"], q: 84, c: 62, complaint: "Fast now. But is it actually good? The Helpfulness judge says 0.9 while users complain.",
  why: "The judge metric doesn't fit the task and was never validated.", fix: "Fan out one worker per location/sub-task in parallel; per-worker max_steps and token budgets; structured outputs.", cost: "Concurrency, rate limits, more infra.", measure: "p95 latency; cost per report."},
 {name: "Calibrated evaluation", add: ["JUDGE"], q: 93, c: 72, complaint: "Every change is scored by a judge we've checked against human labels; regressions block release.",
  why: "Where you land.", fix: "Task-fit metrics (correctness, hallucination, citation support); judge agreement measured on a labelled set; run on every change and on sampled production traces.", cost: "Labelling time; judge calls.", measure: "Judge–human agreement; release-over-release scores."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">R${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Rung ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". The next wall:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we added</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it's not enough</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Rung ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we added</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you'd measure it</h4><p>${esc(l.measure)}</p><h4>The next wall</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- patterns ---------- */
const PAT = [
 ["Manager → workers", "        [ Manager ]\n        /    |    \\\n  [Web]  [Data]  [Plot]\n  each with own tools + memory\n  results flow back up", "The lecture's design (managed_agents). The manager plans, delegates, combines.", "Distinct sub-tasks needing different tools or models; keeping the manager's context clean.", "Manager is a bottleneck; bad delegation instructions = bad results."],
 ["Sequential pipeline", "[Researcher] → [Analyst] → [Writer]\n  output of one is input of next", "Fixed order of stages, each specialised (lecture 4's Langflow travel planner).", "Well-understood workflows with clear stages.", "Errors propagate; no going back unless you add loops."],
 ["Parallel fan-out / fan-in", "          ┌→ [Worker A] ┐\n[Split] ──┼→ [Worker B] ┼→ [Merge]\n          └→ [Worker C] ┘", "Independent sub-tasks run at the same time, then merge.", "Per-item research (each location, each competitor).", "Saves time, not tokens; rate limits; merge conflicts."],
 ["Evaluator–optimizer", "[Generator] ──draft──→ [Critic]\n     ↑                     │\n     └──── feedback ───────┘\n  until PASS or N rounds", "One agent produces, another critiques, repeat (like final_answer_checks).", "Outputs with clear quality criteria: code, plots, reports.", "Loops can run long; critic must be reliable; cap rounds."],
 ["Router / handoff", "             ┌→ [Billing agent]\n[Router] ────┼→ [Tech agent]\n             └→ [Sales agent]", "Classify the request, hand it to the right specialist.", "Customer support, many distinct domains.", "Misroutes; context lost at handoff unless passed carefully."]
];
let pi = 0;
$("#patSeg").innerHTML = PAT.map((p, i) => `<button data-i="${i}" class="${i ? "" : "on"}">${esc(p[0])}</button>`).join("");
const renderPat = () => { $$("#patSeg button").forEach(b => b.classList.toggle("on", +b.dataset.i === pi)); const p = PAT[pi]; $("#patDiag").textContent = p[1]; $("#patCard").innerHTML = `<h4>${esc(p[0])}</h4><p>${esc(p[2])}</p><p><b>Use when:</b> ${esc(p[3])}</p><p style="margin:0"><b>Watch out:</b> ${esc(p[4])}</p>`; };
$$("#patSeg button").forEach(b => b.addEventListener("click", () => { pi = +b.dataset.i; renderPat(); })); renderPat();

/* ---------- chooser ---------- */
const QS = [
 ["ctx", "A single agent's context gets huge (many long tool outputs)", true],
 ["tools", "It needs more than ~10 tools across different domains", false],
 ["indep", "Sub-tasks are independent and could run in parallel", true],
 ["models", "Sub-tasks need different models or permissions", false],
 ["simple", "A single agent with planning already meets the quality bar", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.simple) { chips.push("Stay single-agent"); why.push("If one agent meets the bar, splitting only adds calls, latency and failure points."); }
  else {
    const score = (a.ctx ? 1 : 0) + (a.tools ? 1 : 0) + (a.indep ? 1 : 0) + (a.models ? 1 : 0);
    if (score === 0) { chips.push("Single agent + planning"); why.push("No signal that forces a split; improve prompt, tools and planning first."); }
    else {
      if (a.indep) { chips.push("Parallel fan-out"); why.push("Independent sub-tasks: run workers concurrently, merge structured results."); }
      if (a.ctx || a.tools) { chips.push("Manager → workers"); why.push("Give each worker a small tool set and its own context; return summaries."); }
      if (a.models) { chips.push("Per-agent models & permissions"); why.push("Use a strong model to plan, cheaper ones for workers; least-privilege tools per agent."); }
    }
  }
  chips.push("Measure vs single-agent baseline");
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- calculator ---------- */
const ids = ["k", "s", "t", "p", "l"];
const grow = (steps, sys, per) => steps * sys + per * steps * (steps - 1) / 2;
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? (n / 1e3).toFixed(0) + "k" : String(Math.round(n));
const renderCalc = () => {
  const v = Object.fromEntries(ids.map(k => [k, +$("#" + k).value])); ids.forEach(k => $("#" + k + "V").textContent = v[k]);
  const par = $("#par").checked;
  const sSteps = v.k * v.s, sTok = grow(sSteps, v.p, v.t), sTime = sSteps * v.l, sPeak = v.p + v.t * (sSteps - 1);
  const wTok = v.k * grow(v.s, v.p, v.t), mCalls = v.k + 2, mTok = grow(mCalls, v.p, 300), mTokAll = wTok + mTok;
  const mTime = (par ? v.s : v.k * v.s) * v.l + mCalls * v.l, mPeak = Math.max(v.p + v.t * (v.s - 1), v.p + 300 * (mCalls - 1));
  const mx = Math.max(sTok, mTokAll), tx = Math.max(sTime, mTime);
  const row = (n, val, max, cl, lab) => `<div class="ctxrow" style="grid-template-columns:9em minmax(0,1fr) 6em"><span>${n}</span><div class="t"><i class="${cl}" style="width:${val / max * 100}%"></i></div><span class="v">${lab}</span></div>`;
  $("#cOut").innerHTML = '<b class="small">Total input tokens</b>' + row("Single agent", sTok, mx, "o", fmt(sTok)) + row("Manager + workers", mTokAll, mx, "", fmt(mTokAll)) +
    '<b class="small" style="margin-top:6px">Wall-clock time</b>' + row("Single agent", sTime, tx, "o", sTime + " s") + row("Manager + workers", mTime, tx, "", mTime + " s") +
    '<b class="small" style="margin-top:6px">Largest single context</b>' + row("Single agent", sPeak, Math.max(sPeak, mPeak), "o", fmt(sPeak)) + row("Largest in multi", mPeak, Math.max(sPeak, mPeak), "", fmt(mPeak));
  $("#cMsg").innerHTML = `The biggest win is the <b>largest context</b>: ${fmt(sPeak)} → ${fmt(mPeak)} tokens, which is what drives hallucination and per-call latency. Total tokens ${mTokAll < sTok ? "also drop" : "can even rise"} (${fmt(sTok)} → ${fmt(mTokAll)}), because each worker re-pays the system prompt. ${par ? "Parallel workers cut wall-clock time" : "Tick 'parallel' to see wall-clock time drop"}; parallelism never reduces tokens.`;
};
ids.forEach(k => $("#" + k).addEventListener("input", renderCalc)); $("#par").addEventListener("change", renderCalc); renderCalc();

/* ---------- failure modes ---------- */
const DBG = [
 ["Manager re-asks the worker the same thing", "Repeated managed-agent spans with near-identical tasks", "Ask workers for structured outputs; tell the manager what 'done' means; cap calls per worker"],
 ["Details lost at hand-off", "Worker found coordinates, but the manager's input lacks them", "Define a return schema (list of {name, lat, lon, source}); don't rely on prose summaries"],
 ["Infinite delegation loop", "Manager ↔ worker spans alternate until max_steps", "Budgets on both; validator with clear PASS criteria; stop conditions"],
 ["Worker hallucinates; manager trusts it", "Final answer contains facts with no search span behind them", "Require source URLs; citation checker; manager verifies key facts"],
 ["One slow worker blocks everything", "Long span on one worker while others finished", "Timeouts per worker; partial results; parallel execution"],
 ["Provider errors (422/429)", "Error spans on InferenceClientModel.generate (seen in class)", "Retries with backoff, max_tokens set, fallback provider/model, paid tier"],
 ["Cost blow-up", "Total tokens 5–10× a single-agent baseline", "Cheaper models for workers, trimmed observations, fewer hand-offs, prompt caching"],
 ["Judge scores look great, users unhappy", "High helpfulness scores on traces users thumbs-down", "Pick task-fit metrics; calibrate judge against human labels; add user feedback signal"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="Failure"><b>${esc(r[0])}</b></td><td data-l="Trace">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td></tr>`).join("");

/* ---------- judge calibration ---------- */
const jids = ["jn", "jb", "jr", "jf"];
const renderJ = () => {
  const v = Object.fromEntries(jids.map(k => [k, +$("#" + k).value])); jids.forEach(k => $("#" + k + "V").textContent = v[k]);
  const bad = Math.round(v.jn * v.jb / 100), good = v.jn - bad;
  const tp = Math.round(bad * v.jr / 100), fn = bad - tp, fp = Math.round(good * v.jf / 100), tn = good - fp;
  const acc = (tp + tn) / v.jn, prec = tp + fp ? tp / (tp + fp) : 0;
  $("#cm tbody").innerHTML = `<tr><td data-l=""><b>Actually bad (${bad})</b></td><td data-l="Judge bad">✅ ${tp} caught</td><td data-l="Judge good">❌ ${fn} missed</td></tr><tr><td data-l=""><b>Actually good (${good})</b></td><td data-l="Judge bad">❌ ${fp} false alarms</td><td data-l="Judge good">✅ ${tn}</td></tr>`;
  $("#jMsg").innerHTML = `Agreement <b>${Math.round(acc * 100)}%</b>, but that hides the details: the judge <b>misses ${fn} of ${bad}</b> bad answers, and ${prec ? Math.round(prec * 100) : 0}% of its "bad" flags are real. ${v.jr < 80 ? "With recall this low, a green dashboard can still hide many bad answers: improve the judge prompt (clear rubric, examples), use a stronger judge model, or add a specific metric." : "Good recall. Re-check periodically, since judges drift when your outputs change."} With only ${v.jn} labels, these numbers are noisy; label more for decisions that matter.`;
};
jids.forEach(k => $("#" + k).addEventListener("input", renderJ)); renderJ();

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Custom tools with clear docstrings", "Building manager/worker agents", "Validators (final_answer_checks)", "Setting up judges and reading their scores"],
  ask: ["\"When would you use multiple agents?\"", "\"How do agents pass information?\"", "\"Write a custom tool for X.\"", "\"Your multi-agent system loops. Debug it.\""],
  build: ["The Harry Potter task as single, single+planning and manager+worker, compared on 10 runs", "A citation-checking validator"],
  deep: "Patterns, hand-off schemas, failure modes."},
 {own: ["Choosing orchestration patterns", "Model choice per agent (cost vs quality)", "Evaluation strategy and judge calibration", "Data privacy (private LLM endpoints)"],
  ask: ["\"Design a research assistant for sales.\"", "\"Single vs multi-agent: how do you decide?\"", "\"How do you know your evaluation is right?\"", "\"How do you keep client data private?\""],
  build: ["A design doc with a single-agent baseline and split criteria", "A judge calibration report"],
  deep: "Decision tool, calculator, judge calibration, interview script."},
 {own: ["Concurrency and rate limits for parallel workers", "Provider failover and retries", "Browser-agent infrastructure (headless browsers, isolation)", "Tracing pipelines and evaluation jobs"],
  ask: ["\"Run 500 browser agents safely: how?\"", "\"Handle 429s across providers.\"", "\"Schedule LLM-judge jobs over millions of traces.\"", "\"Host models privately for a client.\""],
  build: ["Parallel worker fan-out with a concurrency limit and retries", "A sandboxed headless-browser agent in Docker"],
  deep: "Parallelism, provider errors, browser isolation."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Context engineering", "Most multi-agent wins are really about controlling what each LLM call sees. Trim observations, summarise, use structured hand-offs: often you can get the same benefit inside one agent."],
 ["Structured hand-offs", "Ask workers to return JSON with a schema (and validate it), not prose. The manager can then compute on it reliably."],
 ["Cost of hand-offs", "Each sub-agent re-pays its system prompt and adds calls. Multi-agent systems commonly use several times the tokens of a single chat; budget for it."],
 ["Model routing", "Strong (expensive) model for planning and judging, cheaper models for routine workers: a big cost lever."],
 ["Judge biases", "LLM judges prefer longer answers, the first option shown, and outputs from their own model family. Use rubrics, pairwise comparison with swapped order, and different judge models."],
 ["Reference-based vs reference-free metrics", "With a ground-truth answer you can score correctness; without one you rely on criteria like faithfulness to sources. Build a small golden set when you can."],
 ["Browser agents vs APIs", "Prefer an API when one exists: faster, cheaper, more reliable. Use browser agents for sites without APIs, and isolate them (separate profile, no logged-in sessions)."],
 ["Computer-use models", "Newer models can operate full desktops from screenshots (computer use). Same loop as the browser agent, bigger blast radius: sandbox them."],
 ["Agent-to-agent protocols", "Standards like A2A describe how agents from different systems discover and call each other; MCP standardises tools. Useful vocabulary for architecture interviews."],
 ["Human in the loop for multi-agent", "Put approval points where actions become irreversible, and at hand-offs that commit money or send messages."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "How many competitors per report? Freshness? Format (slides, doc)? Sources allowed? Must claims be cited? Latency target (async OK)?"],
 ["5–12", "Baseline", "One agent: search, fetch, a notes tool, planning; outputs a cited report. Measure on 20 competitors."],
 ["12–20", "Split by evidence", "Context blows up past ~3 competitors → manager + one research worker per competitor, in parallel, each returning a JSON summary with source URLs."],
 ["20–27", "Quality gates", "Citation checker verifies each claim against its fetched source; validator checks the report structure; failed checks loop back with a cap."],
 ["27–35", "Evaluation", "Golden set of 30 reports reviewed by sales; LLM judge for faithfulness and coverage, calibrated against those labels; run on every change."],
 ["35–41", "Operations", "Per-worker budgets, timeouts, provider fallback, tracing per report, cost per report dashboard; injection defences on scraped text."],
 ["41–45", "Wrap", "Start single-agent, split only where measured, evaluate with a judge you've validated. Name the next step: caching repeated competitor research."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Baseline", "Run the single-agent Harry Potter task 5 times. Record steps, tokens, time and hallucinated items from Langfuse."],
 ["Day 2 · Improve one agent", "Add the persona prompt and planning_interval. Re-run 5 times; compare."],
 ["Day 3 · Split", "Build the manager + web agent version with the map check. Re-run 5 times; compare all three."],
 ["Day 4 · Evaluate", "Hand-label 15 outputs; set up a Langfuse judge for hallucination; compute its agreement with you. Write the recommendation."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["A FAQ bot answering from 20 help articles.", "Single agent (or plain RAG). No split: small context, one domain, low tool count."],
 ["Compare 12 vendors across price, features and reviews.", "Parallel fan-out: one worker per vendor with search/fetch, structured JSON back; manager merges into a table."],
 ["Support inbox with billing, technical and sales questions.", "Router/handoff pattern: classify, route to specialist agents with their own tools and permissions."],
 ["A code-generation agent whose output must pass tests.", "Evaluator–optimizer: generator writes code, tests/critic return failures, loop until pass or N rounds."],
 ["Your manager agent keeps asking the worker the same question.", "Define a structured return schema and 'done' criteria; cap worker calls; inspect the hand-off spans."],
 ["The multi-agent version costs 6× the single agent for +3% quality.", "Probably not worth it: try context trimming and planning in one agent, or cheaper worker models, then re-measure."],
 ["Your Helpfulness judge scores 0.9; users complain about wrong facts.", "Wrong metric. Add hallucination/faithfulness with a rubric, calibrate against human labels, add user feedback."],
 ["The team wants a browser agent to fill forms on a partner portal.", "Check for an API first. If none: isolated browser profile, no stored passwords, human approval before submit, audit screenshots."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
