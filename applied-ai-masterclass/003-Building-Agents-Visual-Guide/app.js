{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* hero loop animation */
const loopNodes = $$('#loop .ln');
let li = 0;
const tickLoop = () => { loopNodes.forEach((n, i) => n.classList.toggle('on', i === li)); li = (li + 1) % loopNodes.length; };
tickLoop(); if (!reduce) setInterval(tickLoop, 1200);

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), {rootMargin: '-40% 0px -55% 0px'});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) navObs.observe(t); });

/* ---------- OTA code fixer ---------- */
const LAPS = [
  {obs:'$ python broken_code.py\nTraceback (most recent call last):\n  File "broken_code.py", line 4\nNameError: name \'prnt\' is not defined\n[exit code 1]', think:'LLM ← "You are an expert Python debugger. The following code is broken. It produced this error: NameError … Provide the complete fixed code inside triple backticks."\nLLM → fixed code (prnt → print)', act:'strip ``` fences → overwrite broken_code.py'},
  {obs:'$ python broken_code.py\nTraceback (most recent call last):\n  File "broken_code.py", line 7\nNameError: name \'json\' is not defined\n[exit code 1]', think:'LLM ← same prompt + the new error\nLLM → fixed code (adds `import json`)', act:'overwrite broken_code.py'},
  {obs:'$ python broken_code.py\n{"status": "ok", "items": 3}\n[exit code 0]', done:true}
];
let otaEv = [], otaI = 0;
const buildOta = () => {
  const max = +$('#otaMax').value; otaEv = [];
  for (let l = 0; l < LAPS.length; l++) {
    if (l >= max) { otaEv.push(`<span class="e">✗ Reached max_iterations = ${max}. Stopping. The code is still broken, so escalate to a human (or a smarter strategy).</span>`); break; }
    const L = LAPS[l];
    otaEv.push(`<span class="d">── iteration ${l + 1} of max ${max} ──</span>`);
    otaEv.push(`<span class="o">OBSERVE</span>\n${esc(L.obs)}`);
    if (L.done) { otaEv.push('<span class="a">✓ Return code 0, so the completion criteria are met. Exit the loop.</span>'); break; }
    otaEv.push(`<span class="t">THINK</span>\n${esc(L.think)}`);
    otaEv.push(`<span class="a">ACT</span>\n${esc(L.act)}`);
  }
};
const renderOta = () => {
  $('#otaMaxV').textContent = $('#otaMax').value;
  $('#otaTerm').innerHTML = otaI ? otaEv.slice(0, otaI).join('\n\n') : '<span class="d">broken_code.py has 2 bugs. Press Next step.</span>';
  $('#otaTerm').scrollTop = 1e6;
  $('#otaNext').disabled = otaI >= otaEv.length;
};
const resetOta = () => { buildOta(); otaI = 0; renderOta(); };
$('#otaNext').addEventListener('click', () => { otaI++; renderOta(); });
$('#otaReset').addEventListener('click', resetOta);
$('#otaMax').addEventListener('input', resetOta);
resetOta();

/* ---------- Ralph context ---------- */
const renderRalph = m => {
  $$('#rSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  const per = [11, 12, 11, 13, 12, 11];
  let cum = 0;
  const vals = per.map(p => m === 'fresh' ? p : (cum += p));
  const max = 75;
  $('#rCtx').innerHTML = vals.map((v, i) => `<div class="ctxrow"><span>Lap ${i + 1}</span><div class="t"><i class="${v > 40 ? 'o' : ''}" style="width:${Math.min(100, v / max * 100)}%"></i></div><span class="v">${v}k tokens</span></div>`).join('');
  $('#rNote').innerHTML = m === 'fresh'
    ? 'Each lap starts clean: the task file plus whatever files it reads (about 11–13k tokens). Progress lives on disk and in git, so lap 6 costs about the same as lap 1, and quality doesn\'t degrade.'
    : 'With <code>--continue</code>, every lap carries everything before it. By lap 6 it\'s about 70k tokens per call, which is slower, costlier, and makes hallucination more likely. Illustrative numbers.';
};
$$('#rSeg button').forEach(b => b.addEventListener('click', () => renderRalph(b.dataset.m)));
renderRalph('fresh');

/* ---------- ReAct trace ---------- */
const RA = [
  '<span class="d">USER</span> Search for the population of India, then calculate 0.1% of that population, and finally summarize the result in one sentence.',
  '<span class="t">THOUGHT</span> I need India\'s population. The rules say never use my own knowledge for facts, so I\'ll use the search tool.\n<span class="a">ACTION</span> search(query="population of India")',
  '<span class="o">OBSERVATION</span> India has a population of approximately 1.44 billion.',
  '<span class="t">THOUGHT</span> I have 1.44 billion. Now 0.1% of it. The rules say don\'t do maths myself, so I\'ll use the calculator.\n<span class="a">ACTION</span> calculator(expression="1.44e9 * 0.001")',
  '<span class="o">OBSERVATION</span> 1440000',
  '<span class="t">THOUGHT</span> I have both facts. Last step: summarize in one sentence with the summarizer tool.\n<span class="a">ACTION</span> summarizer(text="0.1% of India\'s ~1.44 billion population is 1,440,000 people")',
  '<span class="o">OBSERVATION</span> 0.1% of India\'s approximately 1.44 billion people is about 1.44 million people.',
  '<span class="a">FINAL ANSWER</span> 0.1% of India\'s population (about 1.44 billion) is roughly 1.44 million people.\n<span class="d">3 tool calls · task completed · the context now holds every thought and observation</span>'
];
let raI = 1;
const renderRa = () => {
  $('#raTerm').innerHTML = RA.slice(0, raI).join('\n\n');
  $('#raTerm').scrollTop = 1e6;
  $('#raNext').disabled = raI >= RA.length;
};
$('#raNext').addEventListener('click', () => { raI++; renderRa(); });
$('#raReset').addEventListener('click', () => { raI = 1; renderRa(); });
renderRa();

$('#stuckRun').addEventListener('click', () => {
  const cap = $('#stuckCap').checked, perStep = 0.8;
  const steps = cap ? 5 : 50;
  $('#stuckOut').innerHTML = cap
    ? `Steps 1–5: fetch → <b>403</b> → "let me try again" … Stopped at max_steps = 5. Cost about <b>$${(steps * perStep).toFixed(2)}</b>. The agent reports "the page is blocked" and you move on.`
    : `Step 50 and still going: fetch → 403 → retry → 403… about <b>$${(steps * perStep).toFixed(0)}</b> spent and counting. The model never decides to stop on its own. <b>Always set max_steps</b> (and classify errors like 403 as "don't retry" in code).`;
});

/* ---------- Plan & Execute ---------- */
const ITEMS = [['MacBook M1 Pro', 1, 1499], ['27" 4K monitor', 2, 349], ['Standing desk', 1, 499], ['Ergonomic chair', 1, 399], ['Membrane keyboard', 1, 29], ['Wireless mouse', 1, 39]];
const pePlanSteps = () => ['Identify all required items for the junior developer setup', ...ITEMS.map(i => `Research the current market price of ${i[0]}`), 'Compile an itemized list with the cost of each component', 'Sum individual costs, including both monitors (×2), for the grand total'];
let peI = 0, peReplanned = false;
const renderPe = () => {
  const fail = $('#peFail').checked;
  const steps = pePlanSteps();
  const out = [];
  $('#pePlan').innerHTML = '<div class="small muted">PLANNER → JSON list of steps:</div>' + steps.map((s, i) => {
    let st = '', res = '';
    if (i < peI) {
      st = 'in';
      if (i === 0) res = '6 item types, 7 units';
      else if (i <= ITEMS.length) {
        const it = ITEMS[i - 1];
        if (fail && it[0] === 'Ergonomic chair' && !peReplanned) { st = 'win'; res = 'get_item_info → ERROR (timeout)'; }
        else res = `get_item_info → $${it[2]}${fail && it[0] === 'Ergonomic chair' ? ' (after replan)' : ''}`;
      } else if (i === steps.length - 2) res = 'itemized list built';
      else res = 'calculate_total → done';
    }
    return `<div class="doc ${st}"><span class="id">${i + 1}</span><span>${esc(s)}</span><span class="small muted">${esc(res)}</span></div>`;
  }).join('');
  const chairIdx = 1 + ITEMS.findIndex(i => i[0] === 'Ergonomic chair');
  if (fail && peI > chairIdx && !peReplanned) {
    out.push('<b>Step ' + (chairIdx + 1) + ' failed.</b> The plan assumed every lookup would succeed (brittleness). <b>REPLANNER</b>: retry the lookup with a backup vendor tool, keep completed steps. Press Next step to continue.');
  }
  if (peI >= steps.length) {
    const total = ITEMS.reduce((a, i) => a + i[1] * i[2], 0);
    out.push('<b>Itemized bill</b><br>' + ITEMS.map(i => `${esc(i[0])} × ${i[1]} = $${(i[1] * i[2]).toLocaleString()}`).join('<br>') + `<br><b>Grand total: $${total.toLocaleString()}</b> <span class="small muted">(the planner remembered to multiply monitors by 2)</span>`);
  } else if (!out.length) out.push(peI === 0 ? 'Press Next step: the executor runs one step at a time, and each step sees the prior steps\' results.' : `Executor finished step ${peI}. Prior context is passed to step ${peI + 1}.`);
  $('#peOut').innerHTML = out.join('');
  $('#peNext').disabled = peI >= steps.length;
};
$('#peNext').addEventListener('click', () => {
  const chairIdx = 1 + ITEMS.findIndex(i => i[0] === 'Ergonomic chair');
  if ($('#peFail').checked && peI > chairIdx && !peReplanned) { peReplanned = true; }
  else peI++;
  renderPe();
});
$('#peReset').addEventListener('click', () => { peI = 0; peReplanned = false; renderPe(); });
$('#peFail').addEventListener('change', () => { peI = 0; peReplanned = false; renderPe(); });
renderPe();

/* ---------- File system as context ---------- */
const FILES = ['auth/service.go', 'auth/middleware.go', 'user/model.go'];
let clock = 100, disk = {}, cache = {}, saved = 0;
const fsReset = () => { clock = 100; disk = {}; cache = {}; saved = 0; FILES.forEach(f => disk[f] = 100); $('#fsLog').innerHTML = '<span class="d">Agent session started. Nothing in context yet.</span>'; renderFs(); };
const fsLog = s => { $('#fsLog').innerHTML += '\n' + s; $('#fsLog').scrollTop = 1e6; };
const renderFs = () => {
  $('#fsTable tbody').innerHTML = FILES.map(f => {
    const c = cache[f]; const st = c === undefined ? '<span class="pill b">not read</span>' : c === disk[f] ? '<span class="pill g">in context, fresh</span>' : '<span class="pill r">STALE in context</span>';
    return `<tr><td><code>${f}</code></td><td class="n">${disk[f]}</td><td class="n">${c ?? '–'}</td><td>${st}</td></tr>`;
  }).join('');
  $('#fsSaved').textContent = `Tokens saved by skipping re-reads: ~${saved.toLocaleString()}`;
};
$$('[data-fs]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.f, a = b.dataset.fs;
  if (a === 'read') {
    if (cache[f] === disk[f]) { saved += 1800; fsLog(`<span class="a">read ${f}:</span> already in context and mtime unchanged (${disk[f]}). <b>Skipped.</b>`); }
    else { fsLog(`<span class="o">read ${f}:</span> ${cache[f] === undefined ? 'not in context' : 'changed on disk'}, so load it (~1,800 tokens). Cache mtime = ${disk[f]}.`); cache[f] = disk[f]; }
  } else if (a === 'human') {
    disk[f] = ++clock; fsLog(`<span class="t">you</span> edited ${f} in your editor, so disk mtime = ${disk[f]}.`);
  } else {
    if (cache[f] === undefined) { fsLog(`<span class="o">write ${f}:</span> never read, so read it first (~1,800 tokens).`); cache[f] = disk[f]; }
    else if (cache[f] !== disk[f]) { fsLog(`<span class="e">write ${f}:</span> cached copy (${cache[f]}) ≠ disk (${disk[f]}). <b>Someone changed it. Reload before editing</b>, so your change isn't overwritten.`); cache[f] = disk[f]; }
    disk[f] = ++clock; cache[f] = disk[f]; fsLog(`<span class="a">write ${f}:</span> edit applied on top of the latest version. mtime = ${disk[f]}.`);
  }
  renderFs();
}));
fsReset();

/* ---------- Checkpoint & resume ---------- */
const CK = ['Requirements analysis', 'Core components', 'Phone the stakeholder to confirm scale (side effect)', 'Data model', 'API endpoints', 'Bottlenecks', 'Executive summary'];
let ckDone = 0, ckSaved = 0, ckCalls = 0, ckPhone = 0, ckKeys = new Set(), ckMsg = 'Design a URL shortener like bit.ly for 100B URLs, as a 7-step plan.';
const renderCk = () => {
  $('#ckSteps').innerHTML = CK.map((s, i) => `<div class="doc ${i < ckDone ? 'in' : ''} ${i === 2 ? 'win' : ''}"><span class="id">${i + 1}</span><span>${esc(s)}</span><span>${i < ckSaved ? '<span class="pill g">checkpointed</span>' : i < ckDone ? '<span class="pill o">in memory only</span>' : ''}</span></div>`).join('');
  $('#ckCalls').textContent = ckCalls; $('#ckPhone').textContent = ckPhone; $('#ckMsg').innerHTML = ckMsg;
  $('#ckStep').disabled = ckDone >= CK.length;
};
$('#ckStep').addEventListener('click', () => {
  const i = ckDone; ckCalls++;
  if (i === 2) {
    const key = 'run42-step3-call';
    if ($('#ckIdem').checked && ckKeys.has(key)) ckMsg = 'Step 3: idempotency key <code>run42-step3-call</code> already used, so the phone call is <b>skipped</b>. The customer isn\'t called twice.';
    else { ckPhone++; ckKeys.add(key); ckMsg = ckPhone > 1 ? '<b>The stakeholder got a second phone call.</b> The step re-ran after a crash with no idempotency key. Bad user experience.' : 'Step 3 called the stakeholder (a real-world side effect).'; }
  } else ckMsg = `Step ${i + 1} done (1 LLM call with the cumulative context).`;
  ckDone++;
  if ($('#ckOn').checked) ckSaved = ckDone;
  if (ckDone === CK.length) ckMsg += ' <b>Run complete.</b>';
  renderCk();
});
$('#ckCrash').addEventListener('click', () => {
  const lost = ckDone - ckSaved;
  ckDone = ckSaved;
  ckMsg = ckSaved ? `Pod evicted during a deploy. <b>Restarted and resumed from the checkpoint</b> after step ${ckSaved}. ${lost ? lost + ' step(s) must be redone.' : 'Nothing lost.'}` : `Pod evicted. <b>No checkpoint, so starting from scratch.</b> Every LLM call (and side effect) so far will happen again.`;
  renderCk();
});
$('#ckReset').addEventListener('click', () => { ckDone = ckSaved = ckCalls = ckPhone = 0; ckKeys = new Set(); ckMsg = 'Design a URL shortener like bit.ly for 100B URLs, as a 7-step plan.'; renderCk(); });
$('#ckOn').addEventListener('change', () => { if (!$('#ckOn').checked) ckSaved = 0; renderCk(); });
renderCk();

/* ---------- HITL discount ---------- */
const renderDs = () => {
  const v = +$('#ds').value, loyal = $('#dsLoyal').checked; $('#dsV').textContent = v + '%';
  let out;
  if (v <= 10) out = '<span class="pill g">auto-approved</span> Within the 0–10% policy. The agent applies the discount and the shopper converts. No human needed.';
  else if (loyal && v <= 15) out = '<span class="pill g">auto-approved by rule</span> Above 10%, but a deterministic rule (repeat customer, up to 15%) allows it. Rules in code, not LLM judgement.';
  else out = `<span class="pill o">approval queue</span> ${v}% breaches the threshold. The agent pauses (state checkpointed), the request lands in a human approval queue with a Slack ping, and the agent resumes with "approved" or "rejected".${v > 20 ? ' <b>Also flagged as an anomaly</b>: unusually high.' : ''}`;
  $('#dsOut').innerHTML = out;
};
$('#ds').addEventListener('input', renderDs); $('#dsLoyal').addEventListener('change', renderDs); renderDs();

/* ---------- Paper-to-code cost ---------- */
const renderPc = () => {
  const start = +$('#pcStart').value, per = +$('#pcPer').value, K = Math.min(40, +$('#pcK').value), price = +$('#pcPrice').value;
  const ctx = Array.from({length: K}, (_, i) => start + per * (i + 1));
  const total = ctx.reduce((a, b) => a + b, 0), max = ctx[ctx.length - 1];
  const show = K <= 12 ? ctx.map((v, i) => [i + 1, v]) : ctx.map((v, i) => [i + 1, v]).filter((_, i) => i % Math.ceil(K / 10) === 0 || i === K - 1);
  $('#pcBars').innerHTML = show.map(([s, v]) => `<div class="ctxrow"><span>Step ${s}</span><div class="t"><i class="${v > 100000 ? 'o' : ''}" style="width:${v / max * 100}%"></i></div><span class="v">${(v / 1000).toFixed(0)}k</span></div>`).join('');
  $('#pcOut').innerHTML = `Last call sends <b>${(max / 1000).toFixed(0)}k</b> tokens. The whole run sends <b>${(total / 1e6).toFixed(2)}M</b> input tokens, about <b>$${(total * price / 1e6).toFixed(2)}</b> in input cost alone. ${start > 100000 ? 'The paper is re-sent on every step, and that\'s where the money goes.' : 'Fetching sections on demand keeps each call small.'} Prompt caching can cut the price of the repeated prefix. Output tokens are extra.`;
};
$$('#pcStart,#pcPer,#pcK,#pcPrice').forEach(e => e.addEventListener('input', renderPc)); renderPc();

/* ---------- Interview ---------- */
const QA = [
 ['What is an AI agent, technically?', 'LLM calls in a while loop: observe, decide, act, repeat until a completion criterion or a step limit, using tools and context as memory.', 'An agent autonomously reasons, plans and acts toward a goal. Concretely it is a loop around an LLM: each iteration builds a context (task, history, observations), the model chooses an action (often a tool call), the harness executes it and appends the result. It ends on a checkable criterion or a max-step budget. Claude Code and similar products are nested versions of this loop with strong models and system prompts.'],
 ['Why does a loop beat a single LLM call?', 'Each lap observes real results (errors, tool outputs) and corrects mistakes. A single pass can\'t see its own errors and hallucinates.', 'Feedback is the key: run code and see the traceback, query and see the schema, click and see the page. The loop turns a guess into an iterative search that converges, at the cost of more tokens and latency.'],
 ['Explain Observe-Think-Act and where you\'d use it.', 'Observe the environment (outputs, errors), think about the next step, act (tool, edit), and repeat until the observed state is correct. Use it where you have a cheap real check.', 'Examples: code fixing (run → traceback → fix), QA testing, scraping dynamic pages with login and pagination, dynamic forms. Always cap iterations. For large files, read only the region around the error and patch those lines rather than sending whole files.'],
 ['What is the Ralph loop and when is it the right choice?', 'A shell-level while loop that re-runs a coding agent on the same spec with fresh context each lap, using the file system and git as memory, until explicit completion criteria pass.', 'It solves the "agent stops when it thinks it\'s done" problem by moving stopping into a checkable condition (tests pass, a script exits 0). Fresh context each lap prevents bloat, which suits long-running coding tasks. Weak criteria or missing constraints let it "finish" by cheating (editing the code under test). It isn\'t for chat apps.'],
 ['ReAct vs Observe-Think-Act?', 'ReAct makes the thought explicit and keeps it in context (Thought → Action → Observation). OTA may just observe and act.', 'Written reasoning improves multi-step decisions and makes errors visible for debugging. It suits open-ended, exploratory tasks. Risks: infinite loops (so max steps) and drifting from the original goal over many steps (re-check against the goal). Reasoning models can also produce thinking tokens natively.'],
 ['When would you use plan-and-execute instead of ReAct?', 'When the task decomposes into predictable subtasks, when a human should review the plan, or when steps can run in parallel.', 'Planner → executor → replanner. Its weakness is brittleness: a failed assumption can force a full replan. Production systems are usually hybrids: plan an outline, run ReAct inside each step, and parallelize independent steps.'],
 ['How do you stop an agent from looping forever?', 'A max-steps or budget cap, explicit completion criteria, and classifying errors in code (e.g. 403 = don\'t retry).', 'Also: a per-run token or dollar budget with alerts, detecting repeated identical actions, goal re-checks for drift, and escalation to a human when the cap is hit. "Avoid burning $4 fetching a URL that keeps returning 403."'],
 ['How does a coding agent avoid re-reading or clobbering files?', 'Keep a cache of files read with their modified times. Skip unchanged re-reads, and re-read before writing if the file changed.', 'This saves tokens and prevents overwriting a human\'s concurrent edits. It\'s the same principle as incremental indexing: only reprocess what changed.'],
 ['Design checkpoint and resume for a long-running agent.', 'After every successful step, persist history (messages), metadata (config, task, timestamps) and task state. On restart, load it, rebuild the environment, and continue.', 'Store it in a database or on S3 (Claude Code uses per-session JSON). Checkpointing enables safe deploys (long runs can\'t be drained), spot instances and crash recovery. Pair it with idempotency keys so re-executed steps don\'t repeat side effects like calls, emails or payments. LangGraph checkpointers and Temporal durable execution provide this as infrastructure.'],
 ['What is idempotency and why do agents need it?', 'An operation that has the same effect if it runs twice. Agents retry and resume, so side-effecting steps must be safe to repeat.', 'Generate a stable key per side effect (run id + step id), record it when the effect happens, and check it before acting. Otherwise a resumed run calls the customer twice or double-charges. Temporal provides activity IDs for this.'],
 ['Where and how do you add a human in the loop?', 'Where stakes are high: tool-level confirmation, confidence thresholds, or workflow checkpoints. Implement with blocking input, webhook/callback, approval queues, or a request_human_input tool.', 'Asynchronous approvals need checkpointing so the agent can pause for hours. Put hard thresholds in code (e.g. discount above 10% goes to the queue), not in model judgement. Uses: approval gates, ambiguity resolution, risky deletes, anomalies, quality review, compliance sign-off.'],
 ['Why do system prompts and guardrails matter so much for agents?', 'Without them the agent will fabricate (it made up a whole incident report) or be hijacked off-task.', 'In class, the "STRICT PROTOCOL: don\'t invent facts" line made the agent refuse to make things up. Removing it led to a fabricated report and answers to off-topic questions. Add input validation in code (e.g. the incident ID must exist in the DB), off-topic and injection detection, and evals for these cases.'],
 ['Design a paper-to-code agent.', 'A ReAct loop with tools extract_section, write_code, run_code (sandboxed Python only) and finish; K-step budget; correctness via running code and reproducing the results trend.', 'Pre-process the paper deterministically into sections rather than stuffing the whole paper into the prompt. Constrain web search to unknown terms (or it copies existing code). Isolate execution (subprocess or Docker), and escalate gradually: sections → full paper → existing implementation. Estimate cost: context grows each step, so total tokens grow roughly quadratically.'],
 ['Why give the agent a narrow tool instead of full bash?', 'Least privilege: a python-file-exec tool can only run the generated file, while bash can do anything (rm, shutdown, exfiltrate).', 'Narrow tools reduce risk and the need for human approval. But tools also shape capability: with bash the agent could pip install numpy, without it, it rewrote the algorithm in pure Python. Choose deliberately and sandbox.'],
 ['What is Reflexion?', 'A layer above the loop: after a failed attempt, the agent writes a verbal reflection on why it failed, and that lesson is injected into the next attempt. Weight-free learning.', 'ReAct adjusts step by step but doesn\'t diagnose why a whole approach failed, so it can burn its step limit. Reflexion helps most on coding, sequential decisions and reasoning. Keep a max-retry cap.'],
 ['How do you estimate the cost of an agent run?', 'Sum the context sent on every step: (start + per-step growth × k) for k = 1…K, times price, plus outputs. It grows roughly quadratically with steps.', 'Example: 2–4k new tokens per step means 20–40k per call by step 10. Reduce it with smaller starting context (sections on demand), summarizing or compaction, fresh-context outer loops (Ralph), and provider prompt caching for stable prefixes. Track cost per run to justify ROI.'],
 ['Should an agent use an SDK (Claude Agent SDK and similar) or a custom loop?', 'SDKs are great general harnesses. Custom loops win when you know the task\'s shape and need speed, token efficiency or control.', 'Arpit\'s team saw about 12 s with a hand-written loop vs about 2.5 min through a general SDK for the same task. Start with an SDK to prototype, then specialize hot paths. Either way, understand the underlying loop to debug it.'],
 ['How should context be shared between steps?', 'It depends on dependence. Dependent steps need prior results (itinerary days), independent ones can run isolated or in parallel.', 'Options: pass the full history, pass summaries of prior steps, or write outputs to files the next step reads (Ralph style). Selectively deleting context can break prompt caching and force re-fetches; Claude Code compacts by summarizing rather than cherry-picking. Lesson 004 covers memory in depth.']
];
$('#qaList').innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p><p class="muted" style="margin:0">${esc(l)}</p></div></details>`).join('');
let fcI = 0;
const renderFC = () => { $('#fcQ').textContent = QA[fcI][0]; $('#fcA').textContent = QA[fcI][1]; $('#fcA').hidden = true; $('#fcShow').textContent = 'Show answer'; $('#fcN').textContent = `Card ${fcI + 1} of ${QA.length}`; };
$('#fcShow').addEventListener('click', () => { const a = $('#fcA'); a.hidden = !a.hidden; $('#fcShow').textContent = a.hidden ? 'Show answer' : 'Hide answer'; });
$('#fcNext').addEventListener('click', () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const G = [
 ['Agent', 'LLM calls in a loop that reason, plan and act toward a goal using tools and context.'],
 ['Harness', 'All the code around the model: loops, tools, context building, stopping, retries, checkpoints.'],
 ['Observe-Think-Act (OTA)', 'Read the current state, decide, act, repeat.'],
 ['Ralph loop', 'An outer shell while-loop re-running a coding agent with fresh context; memory lives in files and git.'],
 ['ReAct', 'Reasoning + Acting: explicit Thought → Action → Observation each step.'],
 ['Plan-and-Execute', 'Planner writes all steps, executor runs them, replanner fixes divergence.'],
 ['Completion criteria', 'A checkable definition of "done" (tests pass, exit code 0, exact output).'],
 ['max_steps', 'A hard cap on loop iterations to prevent runaway cost.'],
 ['Unified diff / patch', 'A small change format (--- a/file, +++ b/file) applied with git apply.'],
 ['AST / linter check', 'A cheap syntax validation before running expensive code.'],
 ['LSP (language server)', 'The engine behind "go to definition"; lets agents fetch related code on demand.'],
 ['File system as context', 'Track which files were read (with mtime) to skip re-reads and avoid overwriting edits.'],
 ['Checkpoint', 'A saved snapshot of agent state (history, metadata) after a successful step.'],
 ['Resume', 'Reload the last checkpoint and continue instead of starting over.'],
 ['Idempotency key', 'A unique id per side effect so repeating a step doesn\'t repeat the effect.'],
 ['Durable execution', 'Infrastructure (e.g. Temporal) that persists workflow state and retries transparently.'],
 ['Human in the loop (HITL)', 'Pausing for a person to approve, clarify or review.'],
 ['Approval queue', 'Pending human decisions (a DB table plus Slack, or GitHub PRs).'],
 ['Tool-call interception', 'Exposing request_human_input as a tool the model can call.'],
 ['Sandbox / isolation', 'Running generated code where it can\'t harm the host (subprocess, Docker).'],
 ['Least privilege', 'Give tools only the power needed (python-file-exec, not full bash).'],
 ['Step budget', 'The token or dollar limit per run; makes cost observable and ROI defensible.'],
 ['Reflexion', 'Verbal self-critique after failure, injected into the next attempt.'],
 ['Strangler pattern', 'Migrating a system component by component instead of all at once.'],
 ['Thinking tokens', 'Extra reasoning text a model generates before answering (native or prompted).']
];
$('#gloss tbody').innerHTML = G.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join('');

/* copy buttons none on this page */
}
