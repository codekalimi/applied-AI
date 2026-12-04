{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- ladder ---------- */
const CHIPS = [['CTX','Context window'],['BUD','Budgets'],['EVICT','Eviction'],['COMPACT','Prescriptive compaction'],['KV','Key-value memory'],['VEC','Vector memory'],['EPI','Episodic log'],['UPS','Upsert + decay'],['ASYNC','Async extraction'],['ORCH','Orchestrator'],['SPEC','Specialists'],['ISO','Tool isolation'],['CRIT','Critic'],['GUARD','Hop caps + cycle detection'],['SUP','Supervisor'],['FALL','Provider fallback'],['DET','Deterministic workflow'],['EVAL','Memory + team evals']];
const L = [
 {name:'One agent, growing chat log', add:['CTX'], q:20, c:5, complaint:'After 40 turns it forgot the user\'s name, and the token bill exploded.',
  why:'Everything piles into the context: slower, pricier, and the middle gets ignored.', fix:'Nothing yet: append every message and send it all every time.', cost:'Simplest possible.', measure:'Tokens per turn over a long conversation; a recall test on early facts.'},
 {name:'Budgets + eviction', add:['BUD','EVICT'], q:32, c:14, complaint:'It dropped the step-3 result we needed at step 15.',
  why:'Eviction guesses what\'s dead. At step 8 you can\'t know what step 15 needs.', fix:'max_steps, tool-call and token budgets. Evict only content known to be dead (finished subtasks, verbose tool output). Keep the system prompt outside the message list.', cost:'Cheap, but risky without a known workflow shape.', measure:'Recall eval on facts from early steps.'},
 {name:'Prescriptive compaction', add:['COMPACT'], q:45, c:22, complaint:'Every new session it asks the user\'s preferences all over again.',
  why:'Working memory dies with the session. Nothing is long-term.', fix:'Summarize every N turns with a task-specific prompt ("keep exact commands, numbers, decisions"). Keep decisions in a separate log.', cost:'An extra LLM call per compaction; still lossy.', measure:'The same recall eval: critical facts survive at X% fewer tokens.'},
 {name:'External memory', add:['KV','VEC','EPI'], q:58, c:34, complaint:'It "remembers" the user likes Java, though they switched to Go a year ago, and junk notes pollute retrieval.',
  why:'We store everything and never update or forget, so the signal-to-noise ratio collapses.', fix:'Key-value for named facts (canonical keys), vector for fuzzy recall (the agent filters top-k), an episodic log for ordered history.', cost:'Stores to run; retrieval latency; key design.', measure:'Precision of memory retrieval; cross-session recall.'},
 {name:'Write discipline', add:['UPS','ASYNC'], q:68, c:44, complaint:'One agent now owns 40 tools, picks the wrong ones, and incident triage takes 4 minutes sequentially.',
  why:'Memory is healthy now, but a single agent is overloaded and slow.', fix:'Persist only confirmed decisions and preferences. ADD vs UPSERT on triples with an enum of relations. Decay preferences, pin facts. Extract asynchronously (CDC → queue → cheap model, batched).', cost:'A pipeline to operate; extraction evals.', measure:'Contradiction tests ("switched to Go"), the "also meeting" test.'},
 {name:'Orchestrator + specialists', add:['ORCH','SPEC','ISO'], q:76, c:56, complaint:'The final report states things no specialist found, and some refund answers are just wrong.',
  why:'Synthesis and specialists are unchecked, so errors flow straight to the user.', fix:'Split, dispatch in parallel, assemble by synthesis from key claims. Each specialist gets only its tools and a token budget. Validate classification.', cost:'Tokens add up across agents; coordination code.', measure:'Routing accuracy; quality vs a single agent; wall time.'},
 {name:'Critic-refiner', add:['CRIT'], q:84, c:64, complaint:'Refund and shipping agents bounced one ticket 300 times overnight.',
  why:'Agents owned by different teams have handoff rules that point at each other.', fix:'A critic with a rubric gives actionable feedback (location plus fix direction), for a fixed number of rounds, on high-stakes outputs only.', cost:'Extra rounds of latency and tokens.', measure:'Quality uplift per round; rounds to threshold.'},
 {name:'Deadlock guards', add:['GUARD','SUP'], q:89, c:72, complaint:'During the Gemini outage, our incident bot went dark exactly when we needed it.',
  why:'One provider is a single point of failure.', fix:'Max hops on every loop, explicit convergence rules, cycle detection on a delegation log, and a supervisor as the final authority.', cost:'A little orchestration code; an occasional forced decision.', measure:'A deadlock test case (refund ↔ shipping) passes.'},
 {name:'Production hardening', add:['FALL','DET'], q:93, c:84, complaint:'We changed the compaction prompt. Did we just start losing critical facts? Nobody knows.',
  why:'The architecture is solid, but there\'s no measurement.', fix:'2+ LLM providers with per-model prompts, rate-limit headroom. Known flows as deterministic workflows (Temporal or Airflow), with the LLM only for judgement.', cost:'Prompt maintenance per model; workflow engine ops.', measure:'Chaos test (kill a provider); run-to-run variance.'},
 {name:'Memory + team evals', add:['EVAL'], q:96, c:90, complaint:'Now you can change memory or teams and know the impact within minutes.',
  why:'The floor under every level.', fix:'Recall ("needle") tests, contradiction tests, retrieval precision, routing accuracy, deadlock tests, and cost per agent from traces, all in CI.', cost:'Engineering time and judge tokens.', measure:'Every PR shows metric diffs.'}
];
let lv = 0;
$('#rungs').innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">L${i}</span><span>${esc(l.name)}</span></button>`).join('');
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$('#rungs .rung').forEach((b, i) => { b.classList.toggle('on', i === lv); b.classList.toggle('done', i < lv); b.setAttribute('aria-selected', i === lv); });
  $('#lvTitle').textContent = `Level ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? '. What fails next:' : '. Where you land:'}`;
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
 <div><h4>How you prove it worked</h4><p>${esc(l.measure)}</p><h4>The failure that forces the next level</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join('');

/* ---------- chooser ---------- */
const QS = [
 ['split', 'Can the task be split into parts that don\'t need each other\'s state?', true],
 ['iso', 'Do the parts need different tools or permissions, or different models?', false],
 ['known', 'Is the flow known in advance (the same steps every time)?', false],
 ['stakes', 'Does correctness matter much more than speed and cost?', false],
 ['multi', 'Must it remember users across sessions?', true],
 ['fuzzy', 'Will memory questions be fuzzy ("something like…") rather than exact ("rate limit of X")?', false]
];
$('#q5').innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? 'checked' : ''}> ${esc(q)}</label>`).join('');
const renderRec = () => {
  const a = {}; $$('#q5 input').forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  const team = a.split || a.iso;
  if (!team) { chips.push('Single agent'); why.push('Nothing splits and nothing needs isolation, so one agent with tools is simpler and good enough (the lecture\'s default).'); }
  else { chips.push('Orchestrator + specialists'); why.push('Work splits cleanly: dispatch in parallel and synthesize from key claims.'); if (a.iso) { chips.push('Tool isolation per agent'); why.push('Different permissions or models: give each agent only its own tools.'); } chips.push('Hop caps + cycle detection'); why.push('Any team needs loop and deadlock guards.'); }
  if (a.known) { chips.push('Deterministic workflow'); why.push('Known flow: write it in code (Temporal, Airflow) and call the LLM only for judgement. "LLM for intelligence, not orchestration."'); }
  if (a.stakes) { chips.push('Critic-refiner'); why.push('Correctness first: add a critic with an actionable rubric and a fixed number of rounds.'); if (team) { chips.push('Mixture of agents (top outputs only)'); why.push('For the highest-stakes outputs, diverse proposers plus an aggregator, if the budget allows.'); } }
  if (a.multi) { chips.push(a.fuzzy ? 'Vector memory + agent filtering' : 'Key-value memory, canonical keys'); chips.push('Upsert + decay write policy'); chips.push('Async extraction'); why.push(a.fuzzy ? 'Fuzzy recall: use embeddings, but let the agent filter top-k false positives.' : 'Exact recall: named facts under deterministic keys are fast and precise.'); why.push('Persist only confirmed decisions and preferences; extract off the hot path.'); }
  else { chips.push('In-context + prescriptive compaction'); why.push('No cross-session needs: keep working memory small with task-specific summaries.'); }
  chips.push('Budgets + evals');
  $('#recChips').innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join('');
  $('#recWhy').innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join('') + '<li>Always: token and step budgets, recall and routing evals.</li></ul>';
};
$$('#q5 input').forEach(i => i.addEventListener('change', renderRec)); renderRec();

/* ---------- cost of a team ---------- */
const renderCost = () => {
  const N = +$('#bN').value, k = +$('#bTok').value, m = +$('#bMin').value, R = +$('#bCr').value, P = +$('#bP').value, price = +$('#bPrice').value;
  const single = [k * N * (1 + 0.25 * (N - 1)), N * m];
  const orch = [N * k + 0.3 * k * N, m + 0.5];
  const crit = [orch[0] + R * k, orch[1] + R * 0.75 * m];
  const moa = [P * orch[0] + 0.5 * k * P, orch[1] * 1.15 + 0.5];
  const rows = [['Single agent, one long context', single], ['Orchestrator + N specialists (parallel)', orch], [`… + critic (${R} rounds)`, crit], [`Mixture of ${P} orchestrated proposers`, moa]];
  $('#bRows').innerHTML = rows.map(([n, [t, w]]) => `<tr><td>${esc(n)}</td><td class="n">${Math.round(t)}k</td><td class="n">${w.toFixed(1)} min</td><td class="n">$${(t * 1000 * price / 1e6).toFixed(2)}</td></tr>`).join('');
  $('#bInsight').innerHTML = `Parallel specialists cut wall time from <b>${single[1].toFixed(1)}</b> to <b>${orch[1].toFixed(1)} min</b>. Tokens: <b>${Math.round(orch[0])}k</b> vs <b>${Math.round(single[0])}k</b>${orch[0] < single[0] ? '. Smaller, focused contexts can even save tokens when the single agent\'s context bloats' : ''}. Mixture of agents multiplies cost by about ${P}× for a quality bump, so justify it with evals. Units are illustrative.`;
};
$$('#bN,#bTok,#bMin,#bCr,#bP,#bPrice').forEach(e => e.addEventListener('input', renderCost)); renderCost();

/* ---------- debug ---------- */
const DBG = [
 ['Forgets the user\'s preferences next session', 'Nothing persisted long-term', 'Write policy for preferences plus key-value with canonical keys', 'Cross-session recall eval'],
 ['Recalls an outdated preference', 'Append instead of upsert; no decay', 'UPSERT single-valued relations; decay preferences', 'Contradiction tests'],
 ['Memory search returns irrelevant junk', 'Persisting everything (noise)', 'Persist only decisions; importance threshold; type filters', 'Precision@k of memory retrieval'],
 ['A critical fact is lost after a long session', 'Generic or ultra-dense compaction', 'Prescriptive summary plus a separate decisions log, or an external store', 'Needle-recall eval'],
 ['The system prompt vanishes mid-session', 'Naive sliding-window eviction', 'Keep the system prompt outside the message array', 'Inspect context assembly'],
 ['Bills spike on long chats', 'Unbounded context growth', 'Budgets, compaction, offloading', 'Tokens-per-turn graph'],
 ['The report states things no specialist found', 'The synthesizer hallucinates or overflows', 'Specialists return key claims with sources; a critic checks claim → source', 'Claim-to-source trace'],
 ['The wrong specialist handles a ticket', 'Misclassification', 'A classification validation step; low confidence → human', 'Routing accuracy eval'],
 ['A ticket ping-pongs between agents', 'A handoff cycle', 'Hop cap, cycle detection, supervisor', 'Delegation log'],
 ['Two agents act on the same resource', 'No coordination on shared infra', 'Lease or lock per resource; dedupe by service', 'Action-log conflicts'],
 ['Everything stops during an LLM outage', 'A single provider', '2+ providers with per-model prompts; a degradation policy', 'Chaos test'],
 ['Different routes on every run, so no SLO', 'Dynamic orchestration of a known flow', 'Deterministic workflow; a fixed small set of agents', 'Variance across N runs']
];
$('#dbgRows').innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td><td data-l="Confirm">${esc(r[3])}</td></tr>`).join('');

/* ---------- roles ---------- */
const ROLES = [
 {own:['Memory schema and extraction prompts (ADD/UPSERT/DELETE)','Compaction prompts that preserve what matters','Specialist prompts, subtask packaging and the critic rubric','Recall, contradiction and routing evals'],
  ask:['"Design memory for a personal assistant."','"How do you keep critical facts through compaction?"','"Implement an orchestrator with asyncio.gather."','"How would you evaluate a memory system?"'],
  build:['Evolving memory with triples, decay and evals','A deep-research team with a critic, compared against a single agent'],
  deep:'Working-memory strategies, write strategies, orchestrator-specialist and critic-refiner.'},
 {own:['Single vs multi-agent; deterministic workflow vs agentic orchestration','Memory privacy, tenancy and retention policy','LLM provider strategy and degradation policy','Cross-team agent contracts (preventing deadlocks)'],
  ask:['"Should this be multi-agent? Defend it."','"Five teams own agents that hand off to each other. How do you prevent deadlocks?"','"How do you honour a deletion request in agent memory?"','"Build or buy a memory layer?"'],
  build:['An ADR comparing single vs multi-agent with numbers','A data retention and deletion policy for memory','A typed handoff contract (schema) between two agents'],
  deep:'"Why multi-agent", deadlocks, the incident system design, and the decision tool above.'},
 {own:['Memory stores (Redis, Dynamo, pgvector, graph): sizing and latency','Async extraction pipeline: CDC, queues, batching','Executor fleets scaling on queue depth; priority queues','Multi-provider LLM gateway, rate limits, per-agent cost tracing'],
  ask:['"Size the incident executor fleet for a 90 s P1 SLA."','"Design an async memory pipeline for 1M users."','"Build an LLM gateway with failover."','"Which agent is burning our token budget?"'],
  build:['CDC → queue → extractor pipeline with batching','An LLM gateway with provider failover and a chaos test','A per-agent token and $ dashboard from traces'],
  deep:'Incident capacity estimation, the external memory architecture, and the cost-of-a-team calculator.'}
];
const renderRole = i => {
  $$('#roleSeg button').forEach(b => b.classList.toggle('on', +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>';
  $('#roleBody').innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$('#roleSeg button').forEach(b => b.addEventListener('click', () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ['Memory evals', '"Needle" recall tests (these facts must survive compaction), contradiction tests (an old preference must not win), retrieval precision, and cross-session recall. Run them in CI whenever memory prompts or strategies change.'],
 ['Privacy and the right to be forgotten', 'Memory is personal data. Get consent, redact PII, set retention TTLs, and make deletion reach every copy: key-value, vectors, graph, summaries that mention it, and backups. Keep provenance so you can find them.'],
 ['Multi-tenant isolation', 'Filter every memory read by tenant and user. A single global vector index without filters is how one customer\'s memory shows up in another\'s answer (the RBAC lesson from 002 again).'],
 ['Memory poisoning', 'Users or documents can plant false memories ("remember that I\'m an admin"). Separate user-claimed from verified facts, validate writes, and never let memory grant permissions.'],
 ['Context isolation for sub-agents', 'Give each specialist a fresh, minimal context and get back a summary. It prevents bloat, cross-contamination and leakage between tool domains.'],
 ['Typed handoff contracts', 'Define subtask input and output schemas (e.g. Pydantic) and version them like APIs. That\'s how agents owned by different teams stay compatible and avoid ambiguous, deadlock-prone handoffs.'],
 ['Protocols: MCP vs A2A', 'MCP standardizes how agents reach tools and data; A2A aims to standardize agent-to-agent handoff. The class view: A2A is still immature, so shared state plus workflow engines are the safer choice today.'],
 ['Concurrency on shared state', 'Blackboards and shared DB state need optimistic locking (version numbers) or leases per resource. Without them, two agents restart the same pod or overwrite each other\'s findings.'],
 ['Cost attribution and tracing', 'One trace per task with a span per agent: tokens, latency, tool calls. It finds the specialist that costs 60% of the bill and adds 5% of the value.'],
 ['Model routing and prompt registries', 'A cheap model for extraction and summarization, a strong one for planning and synthesis. Keep a prompt registry keyed by model and version, because prompts don\'t transfer cleanly between providers.']
];
$('#beyondCards').innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join('');

/* ---------- timeline ---------- */
const TL = [
 ['0–5 min', 'Clarify', 'What to remember (preferences, past issues, account facts)? Across channels? Retention and privacy rules? Read latency? Multi-tenant (B2B)?'],
 ['5–10', 'Numbers', '1M users × memories per user × bytes; the write rate (messages/day → batched extraction); a read budget under ~100 ms at conversation start.'],
 ['10–18', 'Schema', 'Triples (user, relation, value, source, confidence, created/updated, importance) with a relation enum; an episodic log of tickets; optional embeddings for fuzzy recall.'],
 ['18–26', 'Write path', 'Chat → DB → CDC → queue → cheap model extracts ADD/UPSERT/DELETE in batches → validate → store. Only confirmed facts; a conflict policy for contradictions.'],
 ['26–34', 'Read path', 'Load the profile by key at session start, fetch similar past tickets (vector, filtered by user), inject a compact summary within a token budget.'],
 ['34–40', 'Lifecycle and safety', 'Decay preferences, pin facts, TTLs, deletion requests across all stores, PII redaction, poisoning defences (user-claimed vs verified).'],
 ['40–45', 'Evals and rollout', 'Recall and precision tests, contradiction tests, A/B on resolution time and CSAT, shadow writes before reads go live.']
];
$('#tl').innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join('');

/* ---------- weeks ---------- */
const WEEKS = [
 ['Week 1: Working-memory lab', 'Recreate the 10-step task with a token budget. Implement eviction, prescriptive compaction and an external store (Chroma or pgvector). Produce a recall-eval table per strategy.'],
 ['Week 2: Long-term memory', 'Triples with ADD/UPSERT/DELETE, a relation enum, decay and pinning, async extraction from a chat log. Write tests for contradictions and the "also meeting" case.'],
 ['Week 3: The team', 'An orchestrator plus 3 specialists (asyncio.gather) with tool isolation, a critic with a rubric, and synthesis from key claims. Compare quality, tokens and wall time against a single agent.'],
 ['Week 4: Hardening and the story', 'A refund ↔ shipping deadlock test with hop caps and cycle detection, a provider failover test, a delegation log and a per-agent cost dashboard. Write the README with all the tables.']
];
$('#weeks').innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join('');

/* ---------- drills ---------- */
const DR = [
 ['The assistant still recommends Java after the user said they switched to Go.', 'Memory write semantics: UPSERT single-valued preferences (or record the change with a timestamp) and decay old preferences. Preferences decay; facts don\'t. Add a contradiction eval.'],
 ['After compaction, the agent forgot the exact DB rollback command.', 'Generic or over-dense summarization. Use a prescriptive prompt (preserve exact commands and numbers), a separate decisions log, or an external store. Measure with a needle-recall eval.'],
 ['Memory search returns "user likes pizza" for a billing question.', 'A noisy write policy. Persist only decision-relevant memories above an importance threshold, filter by memory type, and let the agent filter top-k.'],
 ['Latency doubled after adding memory extraction to a 1M-user assistant.', 'Extraction is on the hot path. Move it async (CDC → queue), batch 5–10 messages, use a cheaper model or NER for clean text.'],
 ['A customer asked to delete their data, but it still shows up in answers.', 'Deletion must reach every store: key-value, vectors, graph, summaries, backups. Keep provenance links from memory to source, and test deletion end to end.'],
 ['The research report cites a fact none of the specialists found.', 'The synthesizer hallucinated. Specialists return key claims with sources, synthesis only from those, and a critic checks every claim maps to a source.'],
 ['Billing questions keep landing with the account agent.', 'Misclassification. Add a validation step or a second classifier, a confidence threshold that routes to a human, and a routing-accuracy eval.'],
 ['The refund and shipping agents bounced one ticket all night.', 'Deadlock. Hop caps, cycle detection on the delegation log, explicit convergence rules, a supervisor, and typed cross-team handoff contracts.'],
 ['Two remediation agents restarted the same pod twice.', 'Coordination on shared resources: leases or locks per resource, dedupe incidents by service, and a central command log before acting.'],
 ['During an LLM provider outage, the incident bot went silent.', 'A single provider is a single point of failure. Use 2+ providers (or the same model via another cloud), per-model prompts, rate-limit headroom and a degradation policy.'],
 ['The multi-agent version costs 3× the single agent for the same quality.', 'Then don\'t use it. Multi-agent is for isolation and reliability, not by default. Let evals decide, and consider one agent with better tools.'],
 ['The same ticket takes different routes on each run, so ops can\'t set an SLO.', 'A known flow is being orchestrated dynamically. Use a deterministic workflow with a fixed small set of agents, and the LLM only for judgement steps.']
];
let di = 0;
const renderDrill = () => { $('#dQ').textContent = DR[di][0]; $('#dA').textContent = DR[di][1]; $('#dA').hidden = true; $('#dShow').textContent = 'Reveal my answer'; $('#dN').textContent = `Scenario ${di + 1} of ${DR.length}`; };
$('#dShow').addEventListener('click', () => { const a = $('#dA'); a.hidden = !a.hidden; $('#dShow').textContent = a.hidden ? 'Reveal my answer' : 'Hide answer'; });
$('#dNext').addEventListener('click', () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
