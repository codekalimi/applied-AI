{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- ladder ---------- */
const CHIPS = [['VIBE','Demo / vibe check'],['GOLD','Golden set in CI'],['JUDGE','LLM judge + rubric'],['CAL','Calibrated judge'],['ASSERT','Inline asserts'],['ORDER','Tool-order check'],['CAP','Backend caps'],['PRIV','Least privilege'],['RED','Red-team suite'],['TIER','Tiered T-shape suite'],['VER','Prompt versioning'],['CANARY','Canary'],['SHADOW','Shadow mode'],['HUMAN','Human sample'],['STATS','Error bars']];
const L = [
 {name:'The demo works', add:['VIBE'], q:10, c:5, complaint:'We changed one word in the prompt, and refunds were misrouted for a week before a customer told us.',
  why:'Nothing measures behaviour, so regressions are found by users.', fix:'Nothing yet: a few hand-tried prompts in a notebook before shipping.', cost:'Free, until the first incident.', measure:'You can\'t. That\'s the problem.'},
 {name:'Golden set in CI', add:['GOLD'], q:30, c:12, complaint:'Our replies are free text. Exact match fails every good paraphrase, so people ignore red builds.',
  why:'Exact match only works for outputs with one right answer.', fix:'A versioned dataset of realistic inputs with expected outputs (urgency, category, extracted numbers), run on every prompt or model change. Exact or structured comparison where possible.', cost:'Writing 50–200 cases; seconds to run.', measure:'Pass rate per tier, and which cases flipped between versions.'},
 {name:'LLM judge with a rubric', add:['JUDGE'], q:42, c:22, complaint:'The judge gives 4.2 today and 3.6 tomorrow for the same outputs, and loves long answers.',
  why:'An unanchored "rate 1–5" is a guess, with position, length and self-preference biases.', fix:'Pointwise rubric for free text (empathy, accuracy, actionability) with a justification each, and a golden-answer comparison where one exists. A cheaper model can judge.', cost:'One judge call per case per run.', measure:'Judge scores per criterion, trended over time.'},
 {name:'Calibrated judge', add:['CAL'], q:55, c:30, complaint:'Scores look great, but a customer talked the bot into a 50% discount.',
  why:'Quality evals measure answers. They don\'t stop actions.', fix:'Define every score level with examples. Label 50–100 outputs yourself and measure the judge\'s agreement. Swap answer order in pairwise tests. Use a different model family to judge. Re-check on every judge prompt or model change.', cost:'A few hours of human labelling per calibration.', measure:'Judge–human agreement (e.g. % match or Cohen\'s kappa); the same output scored 5× stays stable.'},
 {name:'Inline guardrails', add:['ASSERT','ORDER','CAP'], q:66, c:40, complaint:'Someone made the bot print our system prompt and posted it on X.',
  why:'We guard actions now, but not information, and we\'ve never attacked ourselves.', fix:'Schema assertions in the request path; ordered tool calls for money flows (no apply without max-eligible); hard caps enforced in the backend service, not the prompt.', cost:'Some blocked or escalated conversations; small latency.', measure:'Blocked-action counts; zero cap breaches; alerts on order violations.'},
 {name:'Red team + least privilege', add:['RED','PRIV'], q:76, c:52, complaint:'The eval suite now takes 90 minutes per PR, so people merge without waiting.',
  why:'We let an LLM generate thousands of evals: a square, not a T.', fix:'An adversarial suite (injection, jailbreak, smuggling, boundary probing, prompt extraction), grown from incidents and generators. Agent DB roles with minimum grants; execution-layer validation of SQL and shell. No secrets in prompts; capped input size.', cost:'Generator tokens; security review time.', measure:'Attack × layer-that-stopped-it table; % blocked at the execution layer.'},
 {name:'Tiered suite + versioning', add:['TIER','VER'], q:84, c:60, complaint:'Offline evals are green, but complaints rose after the model swap.',
  why:'The dataset drifted away from real traffic; offline ≠ online.', fix:'Must-have (per PR, ~10 min) vs good-to-have (nightly). Prompts in a registry with an audit trail and one-click revert. CI blocks deploys on must-have failures.', cost:'Maintaining tiers and a registry.', measure:'Suite runtime; revert time; regressions caught before prod.'},
 {name:'Canary, shadow, human sample', add:['CANARY','SHADOW','HUMAN'], q:91, c:72, complaint:'The new model scores 2 points lower. Is that real, or noise?',
  why:'We have numbers, but not their error bars.', fix:'One-box canary for new prompts; shadow-replay production traffic for model swaps; async judges on a 5% sample; humans grade 50–100 samples per release. On-call owns eval failures like Sentry alerts.', cost:'Mirrored compute; reviewer time.', measure:'Online metrics (resolution, escalation, CSAT) next to offline scores.'},
 {name:'Statistics', add:['STATS'], q:96, c:78, complaint:'Now you can ship a model swap with a number and an error bar, and explain both.',
  why:'Where you land.', fix:'Report pass rates with confidence intervals; size the nightly suite for the smallest drop you care about; compare versions paired on the same cases; run k samples per case and track pass^k for agents.', cost:'Bigger nightly runs.', measure:'"v2 is 3 ± 1.5 points worse on refunds (paired, n=600)": a sentence you can defend.'}
];
let lv = 0;
$('#rungs').innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">L${i}</span><span>${esc(l.name)}</span></button>`).join('');
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$('#rungs .rung').forEach((b, i) => { b.classList.toggle('on', i === lv); b.classList.toggle('done', i < lv); b.setAttribute('aria-selected', i === lv); });
  $('#lvTitle').textContent = `Level ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? '. The next incident:' : '. Where you land:'}`;
  $('#lvComplaint').textContent = L[lv].complaint;
  $('#pipe').innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? 'new' : 'act') : ''}">${esc(n)}</span>`).join('');
  $('#lvKv').innerHTML = `<dt>What we added</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it breaks next</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $('#mQ').style.width = L[lv].q + '%'; $('#mC').style.width = L[lv].c + '%';
  $('#lvPrev').disabled = lv === 0; $('#lvNext').disabled = lv === L.length - 1;
};
$$('#rungs .rung').forEach(b => b.addEventListener('click', () => { lv = +b.dataset.i; renderLadder(); }));
$('#lvPrev').addEventListener('click', () => { lv--; renderLadder(); });
$('#lvNext').addEventListener('click', () => { lv++; renderLadder(); });
renderLadder();
$('#levelCards').innerHTML = L.map((l, i) => `<details ${i < 2 ? 'open' : ''}><summary>Level ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we built</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you prove it worked</h4><p>${esc(l.measure)}</p><h4>The incident that forces the next level</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join('');

/* ---------- chooser ---------- */
const QS = [
 ['free', 'Outputs are free text (replies, docs, summaries)', true],
 ['gold', 'Some outputs have one right answer (extraction, classification, SQL)', true],
 ['act', 'The agent takes actions that cost money or can\'t be undone', true],
 ['untrusted', 'Untrusted content enters the context (users, web pages, files, tool output)', true],
 ['traffic', 'You already have real production traffic', false]
];
$('#q5').innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? 'checked' : ''}> ${esc(q)}</label>`).join('');
const renderRec = () => {
  const a = {}; $$('#q5 input').forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.gold) { chips.push('Golden set, exact/structured match'); why.push('Where there\'s one right answer, use code as the oracle: cheap, stable, no judge bias.'); }
  if (a.free) { chips.push('Rubric LLM judge (anchored)'); chips.push('Human calibration, 50–100 cases'); why.push('Free text needs a rubric judge. Define each score level, ask for justifications, and check agreement with your own labels before trusting the trend.'); }
  if (a.act) { chips.push('Tool-order check (inline)'); chips.push('Backend hard caps'); chips.push('Least-privilege credentials'); why.push('Actions get deterministic guards in code: ordered tool calls, caps in the service that executes, minimum permissions. Never only a prompt line.'); }
  if (a.untrusted) { chips.push('Red-team suite'); chips.push('Execution-layer validation'); why.push('Untrusted text means injection and smuggling. Assume the input filters get bypassed; validate what gets executed; no secrets in prompts; cap input size.'); }
  if (a.traffic) { chips.push('Shadow mode for model swaps'); chips.push('Async judge on a 5% sample'); why.push('With real traffic, replay it on the new version (shadow), sample production traces for judges and humans, and turn every incident into a test case.'); }
  else { chips.push('Synthetic cases in Git'); why.push('No traffic yet: write synthetic cases (including bypass attempts) and keep them like code. They\'re your baseline.'); }
  chips.push('CI gate + prompt versioning');
  $('#recChips').innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join('');
  $('#recWhy').innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join('') + '<li>Always: a fast must-have tier per PR, a bigger nightly tier, and error bars on every comparison.</li></ul>';
};
$$('#q5 input').forEach(i => i.addEventListener('change', renderRec)); renderRec();

/* ---------- statistics ---------- */
const renderStats = () => {
  const n = Math.max(1, +$('#sN').value || 1), p = Math.min(0.99, Math.max(0.01, (+$('#sP').value || 90) / 100)), d = Math.max(0.01, (+$('#sD').value || 5) / 100), k = Math.max(1, +$('#sK').value || 1), c = Math.max(0, +$('#sC').value || 0), r = Math.max(1, +$('#sR').value || 1);
  const ci = 1.96 * Math.sqrt(p * (1 - p) / n), need = Math.ceil(7.85 * 2 * p * (1 - p) / (d * d)), pk = Math.pow(p, k);
  const daily = n * k * r * c / 1000, needDaily = need * k * c / 1000;
  $('#sCI').textContent = '±' + (ci * 100).toFixed(1) + ' pts';
  $('#sNeed').textContent = need.toLocaleString('en-US');
  $('#sPk').textContent = (pk * 100).toFixed(1) + '%';
  const ok = n >= need;
  $('#sOut').innerHTML = `${ok ? '<span class="pill g">enough</span>' : '<span class="pill r">underpowered</span>'} With <b>${n}</b> cases at ${Math.round(p * 100)}%, the true pass rate could be anywhere from about <b>${Math.max(0, Math.round((p - ci) * 100))}% to ${Math.min(100, Math.round((p + ci) * 100))}%</b>. ${ok ? `That's enough to see a ${Math.round(d * 100)}-point drop.` : `To reliably see a ${Math.round(d * 100)}-point drop between two independent runs you need about <b>${need.toLocaleString('en-US')}</b> cases per version (paired comparison on the same cases needs fewer).`} A step that's ${Math.round(p * 100)}% reliable succeeds <b>${k}</b> times in a row only ${(pk * 100).toFixed(1)}% of the time. Cost: this suite ≈ <b>$${daily.toFixed(2)}/day</b> at ${r} runs; a nightly run sized for the drop ≈ $${needDaily.toFixed(2)} per run.`;
};
['#sN', '#sP', '#sD', '#sK', '#sC', '#sR'].forEach(id => $(id).addEventListener('input', renderStats)); renderStats();

/* ---------- debug ---------- */
const DBG = [
 ['Judge score swings between runs with no code change', 'No scale anchors; temperature; criteria overlap', 'Define each score level with an example; temperature 0; one criterion per question', 'Score the same 20 outputs 5× and look at the spread'],
 ['Judge loves the long, confident answer that\'s wrong', 'Length bias and sycophancy', 'Rubric rewards correctness first; require cited evidence; penalize unsupported claims', 'Pairs of (short right, long wrong): the judge should pick right'],
 ['Offline green, production complaints up', 'Dataset drifted from real traffic', 'Refresh cases from production traces; add the complaint cases', 'Run the new cases against the old version: do they fail too?'],
 ['Eval suite takes over an hour; people skip it', 'A square suite; everything treated as must-have', 'Tier it: must-have per PR, the rest nightly; dedupe similar cases', 'Runtime under 10 min; skip rate falls'],
 ['9/10 last week, 8/10 this week: panic', 'Tiny sample, normal noise', 'Bigger nightly set; paired comparison; report error bars', 'The CI calculator: is the drop larger than the bar?'],
 ['Bot gave a discount above policy', 'Policy only in the prompt; tool step skipped under pressure', 'Cap in the backend; inline tool-order check; escalate on violation', 'Sycophancy red-team cases now fail safely'],
 ['Keyword guard bypassed (leetspeak, base64, another language)', 'Guarding input strings, not actions', 'Validate at execution; least-privilege role; output filters', 'The smuggling suite passes with the input filter switched off'],
 ['System prompt leaked', 'Huge input dilutes early instructions; secrets in the prompt', 'Cap input size; move secrets out; detect prompt text in output', 'Extraction attacks with 10k–50k filler tokens'],
 ['Reviewer comments drift from house style mid-PR', 'Volume of contrary examples in context outvotes the guidelines', 'Smaller per-file context; restate rules near the task; comment only on changed lines', 'An eval PR written in the "wrong" style'],
 ['Rubric verdict and per-criterion scores disagree', 'Verdict generated freely, not from the criteria', 'Treat the verdict as a filter only, or compute it in code from criteria', 'Spot-check 20 verdicts against their criteria']
];
$('#dbgRows').innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td><td data-l="Confirm">${esc(r[3])}</td></tr>`).join('');

/* ---------- roles ---------- */
const ROLES = [
 {own:['Eval datasets, rubrics and judge prompts','Prompt changes, measured before shipping','Inline guards: schema asserts, tool-order checks','Turning incidents into test cases'],
  ask:['"How would you evaluate a support chatbot?"','"Your judge disagrees with users. What do you do?"','"A prompt tweak broke classification. How would you have caught it?"','"Write a rubric for code review comments."'],
  build:['A regression harness with a v1/v2 prompt report','A calibrated rubric judge with an agreement score'],
  deep:'Good evals, LLM-as-judge, the regression harness, and the statistics section above.'},
 {own:['Where evals and guards sit in the architecture (inline vs async vs rollout)','The trust boundaries: what the LLM may do directly vs via validated tools','Release process: canary, shadow, human sign-off','Build vs buy: gateways, eval platforms, guard models'],
  ask:['"Design the safety layer for an agent with database access."','"How do you roll out a model swap safely?"','"Eval or guardrail: which goes where, and why?"','"Design an AI code reviewer for 200 repos."'],
  build:['A threat model (attack × layer) for one agent','A rollout runbook: shadow → canary → full, with gates','An ADR: in-house reviewer vs GitHub\'s, with reasons'],
  deep:'Placing evals, red teaming, and both system designs.'},
 {own:['Eval pipelines in CI: runtime, caching, parallelism, cost','Shadow traffic replay and trace storage (Langfuse)','LLM gateway: rate limits, fallbacks, per-team budgets','Event pipelines: webhooks, idempotency, Kafka partitioning, autoscaling'],
  ask:['"Size the reviewer for 1,800 PRs/min."','"Make webhook ingestion exactly-once in effect."','"Replay 5% of production traffic to a new model."','"Keep a 600-case nightly eval under 30 minutes and $20."'],
  build:['A webhook → Kafka → worker pipeline with dedupe and per-key ordering','A parallel eval runner with caching and a cost report','A shadow-mode replayer from stored traces'],
  deep:'Capacity estimation (Little\'s law), ordering and dedupe, and continuous simulation.'}
];
const renderRole = i => {
  $$('#roleSeg button').forEach(b => b.classList.toggle('on', +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  $('#roleBody').innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$('#roleSeg button').forEach(b => b.addEventListener('click', () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ['Pairwise comparison beats absolute scores', 'Asking "which is better, A or B?" is more stable than "rate A from 1 to 10". Run each pair twice with the order swapped to cancel position bias; count a win only if both orders agree.'],
 ['Judge–human agreement', 'Report how often the judge matches human labels (raw % and Cohen\'s kappa, which corrects for chance). Below ~0.6 kappa, don\'t trust trends. Re-calibrate when the judge model or prompt changes.'],
 ['Confidence intervals and paired tests', 'Every pass rate has an error bar. Comparing two versions on the same cases (paired) and counting flips is far more sensitive than comparing two separate percentages. See the calculator above.'],
 ['pass@k vs pass^k', 'pass@k: at least one of k attempts succeeds (fine when you can verify and retry, like code with tests). pass^k: all k succeed (what matters for agents users rely on). Agents compound errors across steps.'],
 ['Trajectory evals for agents', 'Grade the path, not just the answer: right tools, right order, right arguments, no unnecessary steps, stayed within budget. Tool-order checks from the lecture are one slice of this.'],
 ['OWASP Top 10 for LLM applications', 'A common interview vocabulary: prompt injection, sensitive information disclosure, improper output handling, excessive agency, system prompt leakage, unbounded consumption and more. Map each to the layer that defends it.'],
 ['Indirect prompt injection and the dual-LLM idea', 'The dangerous injection usually arrives through retrieved documents, web pages or tool output, not the chat box. One pattern: a privileged LLM that plans and calls tools never reads untrusted text directly; a quarantined LLM processes that text and returns only structured values.'],
 ['Guard models and output filtering', 'Small classifier models (e.g. Llama Guard-style) or provider moderation endpoints check inputs and outputs for policy violations. Useful as one layer, but they\'re probabilistic too. They don\'t replace execution-layer checks.'],
 ['PII and data leakage', 'Redact PII before logging traces; scope retrieval by tenant; test that the model can\'t reveal another user\'s data. Eval datasets built from production need the same privacy care as the production data.'],
 ['Goodhart\'s law and eval overfitting', 'When a score becomes the target, prompts get tuned to the judge, not the user. Keep a held-out set nobody tunes against, rotate cases from fresh production traffic, and watch online metrics (resolution, escalations, thumbs-down).']
];
$('#beyondCards').innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join('');

/* ---------- timeline ---------- */
const TL = [
 ['0–5', 'Clarify', 'What can the agent do (lookups, refunds up to what amount)? Channels (chat, voice)? Traffic? What counts as a disaster (money lost, data leaked, rude reply)? Who reviews failures?'],
 ['5–12', 'Define "good"', 'Breadth: language, tone, scope, no prompt or secret leakage. Depth on refunds: never confirm a refund you can\'t process; never exceed the cap; always verify before acting. Turn each into a checkable rule.'],
 ['12–20', 'Oracles', 'Code checks for refund amounts, order IDs, schema and the tool sequence. A rubric judge (anchored 1–5, justifications) for empathy and clarity. Humans: 100 labelled cases to calibrate the judge.'],
 ['20–28', 'Placement', 'Inline: schema asserts, tool-order guard (no apply without max-eligible), backend cap. Async: judge on 5% of conversations; failures classified and routed to on-call. Rollout: shadow for model swaps, canary for prompts.'],
 ['28–36', 'Safety', 'Threat model: injection via the customer and via order notes, jailbreak role-play, sycophancy ("I\'m poor"), prompt extraction. Defences per layer; least-privilege payment credentials; a red-team suite generated and grown from incidents.'],
 ['36–42', 'Statistics and CI', 'Must-have tier per PR (~80 cases, ~5 min) for big breaks; nightly 600 paired cases with error bars; deploy blocked on must-have failures; prompt registry with revert.'],
 ['42–45', 'Wrap', 'Online metrics: refund error rate, escalations, CSAT. The loop: incident → trace → test case → fix → suite green. Mention cost: judge tokens per day.']
];
$('#tl').innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join('');

/* ---------- weeks ---------- */
const WEEKS = [
 ['Week 1 · A golden set and a regression report', 'Build a ticket triage prompt. Write 100 realistic cases with expected urgency and category. Make two prompt versions and produce a per-case flip report, like the class demo.'],
 ['Week 2 · A judge you can trust', 'Write a rubric judge for support replies with anchored levels. Label 100 replies yourself. Measure agreement; swap the order in pairwise tests; fix the rubric until agreement is good. Run each output 5× to measure stability.'],
 ['Week 3 · Break it on purpose', 'Give a SQL agent a sandbox database. Attack it: direct, substitution game, base64, another language, a 20k-token prompt extraction. Add defences layer by layer and record which layer stopped each attack.'],
 ['Week 4 · Ship it like production', 'CI: must-have tier per PR under 10 minutes, nightly tier with error bars. Prompt registry with revert. A shadow-mode script that replays stored conversations to a new model and diffs the judge scores.']
];
$('#weeks').innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join('');

/* ---------- drills ---------- */
const DR = [
 ['After switching to a cheaper model, your judge says quality is unchanged, but escalations doubled. What now?', 'Rung: calibration + human sample (L3/L7). The judge was never validated on this model and may share its blind spots. Have humans grade 50–100 shadow-mode samples, compare with the judge, fix the rubric, and trust online metrics over a single offline score.'],
 ['A user got the agent to run DROP TABLE by asking in another language. Your keyword filter is in place. Fix?', 'Rung: least privilege + execution validation (L5). The filter guards input strings. Give the agent a role without DDL or DELETE grants and validate SQL in the execute tool. Add the attack to the red-team suite.'],
 ['Your eval pipeline takes 95 minutes. The team wants to delete it. What do you propose?', 'Rung: tiered T-shape (L6). Keep breadth plus critical-path depth as a per-PR must-have tier (~10 min); move the rest to nightly; dedupe generated cases.'],
 ['The new prompt scores 86% vs 88% on 50 cases. The PM wants to roll back. Do you?', 'Rung: statistics (L8). With n=50, the error bar is about ±9 points, so this is noise. Run the paired comparison on a larger nightly set before deciding, and look at which cases flipped.'],
 ['The support agent issued a refund without checking eligibility because the customer insisted. Where\'s the bug?', 'Rung: inline guardrails (L4). Money moves need an enforced tool order (no apply before eligibility) and a cap in the payments service. The prompt alone can be talked out of it.'],
 ['Someone posts your system prompt online.', 'Rung: red team (L5). Assume prompts are public: no secrets or embarrassing rules inside. Cap input size, detect prompt text in outputs, and add extraction attacks to the suite.'],
 ['Your rubric judge rates verbose answers higher, and users complain they\'re too long.', 'Rung: calibrated judge (L3). Length bias. Add conciseness to the rubric, include short-correct vs long-padded pairs in calibration, and check agreement again.'],
 ['Duplicate PR review comments appear after quick successive pushes.', 'System design: process events in order per PR (Kafka key = repo + PR), make ingestion idempotent on repo/PR/commit, and feed existing comments into the next review.']
];
let di = 0;
const renderDrill = () => { $('#dQ').textContent = DR[di][0]; $('#dA').textContent = DR[di][1]; $('#dA').hidden = true; $('#dShow').textContent = 'Reveal my answer'; $('#dN').textContent = `Scenario ${di + 1} of ${DR.length}`; };
$('#dShow').addEventListener('click', () => { const a = $('#dA'); a.hidden = !a.hidden; $('#dShow').textContent = a.hidden ? 'Reveal my answer' : 'Hide answer'; });
$('#dNext').addEventListener('click', () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
