{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* hero: alternate the token through both halves */
const sts = $$('#map .st'); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle('on', i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), {rootMargin: '-40% 0px -55% 0px'});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) navObs.observe(t); });

/* ---------- working memory experiment ---------- */
const STEPS = [['Schema snapshot (incl. rollback cmd)', 260], ['Row counts & volume', 180], ['Index inventory', 170], ['Foreign-key audit', 240], ['Stored-procedure audit', 200], ['Application query scan', 210], ['Lock & downtime analysis', 190], ['Replication lag check', 180], ['Risk assessment', 220], ['Deployment checklist', 200]];
const SYS = 150;
let wmMode = 'none';
const renderWm = () => {
  $$('#wmSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === wmMode));
  const B = +$('#wmBud').value; $('#wmBudV').textContent = B;
  $('#wmPrescWrap').style.display = wmMode === 'sum' ? '' : 'none';
  const presc = $('#wmPresc').checked;
  let kept = [], rows = [], factAlive = true, over = false, events = [];
  STEPS.forEach(([n, t], i) => {
    if (wmMode === 'ext') {
      const ctx = SYS + t + (i ? 300 : 0); rows.push(ctx); return;
    }
    kept.push({n, t, i});
    if (wmMode === 'sum' && (i + 1) % 5 === 0) {
      const sumTok = presc ? 230 : 120;
      kept = [{n: 'summary', t: sumTok, i: -1, sum: true}];
      if (!presc) factAlive = false;
      events.push(`step ${i + 1}: summarized → ${sumTok} tokens`);
    }
    let ctx = SYS + kept.reduce((a, k) => a + k.t, 0);
    if (wmMode === 'evict') {
      while (ctx > 0.9 * B && kept.length > 1) { const ev = kept.shift(); if (ev.i === 0) factAlive = false; events.push(`step ${i + 1}: evicted "${ev.n}"`); ctx -= ev.t; }
    }
    if (ctx > B) over = true;
    rows.push(ctx);
  });
  const max = Math.max(B * 1.15, ...rows);
  $('#wmBars').innerHTML = rows.map((v, i) => `<div class="ctxrow"><span>Step ${i + 1}</span><div class="t"><i class="${v > B ? 'o' : ''}" style="width:${v / max * 100}%"></i><b style="left:${B / max * 100}%"></b></div><span class="v">${v} tok</span></div>`).join('');
  let recall;
  if (wmMode === 'none') recall = over ? '<span class="pill r">over budget</span> The context blew past the budget. In real life: errors, truncation, or huge bills.' : '<span class="pill g">recalled</span> Everything is still in context (it fit this time). Raise the cost or lower the budget to see it break.';
  else if (wmMode === 'evict') recall = factAlive ? '<span class="pill g">recalled</span> Eviction never had to drop step 1.' : '<span class="pill r">lost</span> Sliding-window eviction dropped step 1, and the rollback command went with it.';
  else if (wmMode === 'sum') recall = factAlive ? '<span class="pill g">likely recalled</span> The prescriptive summary was told to keep exact commands. Still lossy, so keep an eval for it.' : '<span class="pill r">lost</span> The ultra-dense summary squeezed the exact command out, as happened in class.';
  else recall = '<span class="pill g">recalled</span> Every step went to the external store (ChromaDB in class), and a semantic query pulled the step 1 note back. The context stays nearly flat.';
  $('#wmOut').innerHTML = `<b>Recall test:</b> ${recall}${events.length ? '<br><span class="small muted">' + esc(events.join(' · ')) + '</span>' : ''}`;
};
$$('#wmSeg button').forEach(b => b.addEventListener('click', () => { wmMode = b.dataset.m; renderWm(); }));
$('#wmBud').addEventListener('input', renderWm); $('#wmPresc').addEventListener('change', renderWm); renderWm();

/* ---------- which memory ---------- */
const MQ = [
 ['"What was the rate limit we agreed for customer 42?"', 'External key-value', 'A named fact with a known key, e.g. customer_42_rate_limit. Exact-match lookup. Fast, precise, and no false positives.'],
 ['"Find past incidents similar to \'DB connection pool exhausted\'."', 'Vector memory', 'Fuzzy similarity over verbose text. Then let the agent filter the top-k, because some will be false positives.'],
 ['"What happened, in order, during last Tuesday\'s deploy?"', 'Episodic memory', 'Sequence and cause-and-effect matter. Store events with timestamps and query them in order. Embeddings would lose the order.'],
 ['"What did the user say two messages ago?"', 'In-context', 'It\'s still in the working memory. No retrieval needed.'],
 ['"Does this user usually want hotels with a pool?"', 'Semantic (aggregated) memory', 'A preference distilled from many episodes. Store it as a key-value or graph fact with a confidence and a decay.'],
 ['"Last time this alert fired, what fixed it?"', 'Procedural / episodic', 'What the agent (or on-call) did and whether it worked. Use it as a guide, not a script.']
];
$('#memQs').innerHTML = MQ.map((q, i) => `<button class="doc ghost" data-i="${i}" style="text-align:left;grid-template-columns:minmax(0,1fr);min-height:44px;cursor:pointer;background:var(--bg);color:var(--ink);font:15px Inter,sans-serif">${esc(q[0])}</button>`).join('');
$$('#memQs button').forEach(b => b.addEventListener('click', () => { $$('#memQs button').forEach(x => x.classList.toggle('win', x === b)); const q = MQ[+b.dataset.i]; $('#memAns').innerHTML = `<b>${esc(q[1])}</b>: ${esc(q[2])}`; }));

/* ---------- decay ---------- */
const MEM = [['Likes Java', .7, 0, 1, false, 120], ['Switched to Go', .8, 200, 3, false, 180], ['Got married (anniversary 12 Feb)', 1, 10, 2, true], ['Capital of India is New Delhi (fact)', .9, 0, 0, true], ['Prefers window seats', .6, 30, 6, false, 150], ['Ordered pizza last Friday', .3, 5, 0, false, 20]];
const renderDc = () => {
  const D = +$('#dc').value; $('#dcV').textContent = D;
  $('#dcBars').innerHTML = MEM.map(([n, imp, c, acc, perm, hl]) => {
    if (D < c) return `<div class="ctxrow"><span>day ${c}</span><div class="t"></div><span class="v">not yet</span></div><div class="small muted" style="margin:-2px 0 4px">${esc(n)}</div>`;
    const s = perm ? imp : Math.min(1, imp * Math.exp(-(D - c) / hl) * (1 + 0.3 * Math.log(1 + acc)));
    const gone = s < 0.05;
    return `<div class="ctxrow"><span>${perm ? 'pinned' : 'decays'}</span><div class="t"><i class="${gone ? '' : (s > .6 ? 'o' : '')}" style="width:${s * 100}%"></i></div><span class="v">${gone ? 'forgotten' : s.toFixed(2)}</span></div><div class="small muted" style="margin:-2px 0 4px">${esc(n)}</div>`;
  }).join('');
};
$('#dc').addEventListener('input', renderDc); renderDc();

/* ---------- evolving memory ---------- */
const EV = [
 ['I am Arpit, I am an engineer from Bangalore.', [['ADD', 'Arpit', 'WORKS_AS', 'engineer'], ['ADD', 'Arpit', 'LIVES_IN', 'Bangalore']]],
 ['Actually, I just moved to Bangalore from another city.', [['UPSERT', 'Arpit', 'LIVES_IN', 'Bangalore']]],
 ["I'm now a Principal Engineer 2 working at Razorpay.", [['UPSERT', 'Arpit', 'WORKS_AS', 'Principal Engineer 2 at Razorpay']]],
 ['I primarily code in Python for AI.', [['ADD', 'Arpit', 'CODES_IN', 'Python']]],
 ["I'm starting to use Rust for performance-critical parts.", [['ADD', 'Arpit', 'CODES_IN', 'Rust']]],
 ["I'm meeting Sam at Sardo Sofia today.", [['ADD', 'Arpit', 'MEETING_WITH', 'Sam'], ['ADD', 'Arpit', 'MEETING_AT', 'Sardo Sofia'], ['ADD', 'Arpit', 'MEETING_DATE', 'today']]],
 ['The meeting with Sam has moved to next Tuesday.', [['UPSERT', 'Arpit', 'MEETING_DATE', 'next Tuesday']]],
 ["Sam can't make it, I'm meeting Sara instead.", [['UPSERT', 'Arpit', 'MEETING_WITH', 'Sara']]],
 ["I'm also meeting Pratik at McDonald's next Friday.", [['UPSERT', 'Arpit', 'MEETING_WITH', 'Pratik'], ['UPSERT', 'Arpit', 'MEETING_AT', "McDonald's"], ['UPSERT', 'Arpit', 'MEETING_DATE', 'next Friday']], true]
];
let evI = 0;
const renderEv = () => {
  let mem = [], changed = new Set();
  EV.slice(0, evI).forEach(([, ops], k) => ops.forEach(([op, s, r, o]) => {
    let idx = op === 'UPSERT' ? mem.findIndex(m => m[0] === s && m[1] === r) : -1;
    if (idx >= 0) mem[idx] = [s, r, o]; else { mem.push([s, r, o]); idx = mem.length - 1; }
    if (k === evI - 1) changed.add(idx);
  }));
  $('#evTable tbody').innerHTML = mem.length ? mem.map((m, i) => `<tr class="${changed.has(i) ? 'hi' : ''}"><td>${esc(m[0])}</td><td><code>${esc(m[1])}</code></td><td>${esc(m[2])}</td></tr>`).join('') : '<tr><td colspan="3" class="muted">empty memory</td></tr>';
  if (!evI) { $('#evMsg').innerHTML = 'Press <b>Next message</b>. Each user message goes to an extraction LLM that outputs ADD / UPSERT / DELETE operations.'; $('#evNote').textContent = ''; }
  else {
    const [msg, ops, bad] = EV[evI - 1];
    $('#evMsg').innerHTML = `<b>User:</b> "${esc(msg)}"<br><span class="small">${ops.map(o => `<span class="pill ${o[0] === 'ADD' ? 'g' : 'o'}">${o[0]}</span> ${esc(o[2])} → ${esc(o[3])}`).join(' &nbsp; ')}</span>`;
    $('#evNote').innerHTML = bad ? '<b>The bug from class:</b> "also" meant a <i>second</i> meeting, but the model UPSERTed and the Sara meeting is gone. The fix: model meetings as their own entities, give the extractor examples of "also" → ADD, and add an eval for it. "It\'s not a silver bullet."' : ({1: 'Fresh facts, so ADD.', 2: 'Same value: UPSERT is a no-op. LIVES_IN can only have one current value.', 3: 'Job changed: UPSERT replaces the old value instead of appending.', 4: 'A person can code in many languages, so ADD.', 5: 'ADD again. Python stays.', 6: 'A new event: three facts.', 7: 'Date changed: UPSERT.', 8: 'Person changed: UPSERT, and the place stays (could be the same venue).'}[evI] || '');
  }
  $('#evNext').disabled = evI >= EV.length;
};
$('#evNext').addEventListener('click', () => { evI++; renderEv(); });
$('#evReset').addEventListener('click', () => { evI = 0; renderEv(); });
renderEv();

/* ---------- deep research lanes ---------- */
const DR = [['Lead planner', 0, 3, 'o'], ['Web: discoveries that challenged Pluto', 0, 8], ['Self-knowledge: the 2006 IAU planet definition', 0, 5], ['Web: Pluto\'s discovery & early classification', 0, 7], ['Research critic', 0, 3, 'o'], ['Lead synthesizer', 0, 4, 'o']];
const renderDr = animate => {
  const par = $('#drPar').checked;
  let t = 3, spans = [];
  spans.push([0, 3]);
  if (par) { const end = 3 + Math.max(DR[1][2], DR[2][2], DR[3][2]); [1, 2, 3].forEach(i => spans[i] = [3, 3 + DR[i][2]]); t = end; }
  else { [1, 2, 3].forEach(i => { spans[i] = [t, t + DR[i][2]]; t += DR[i][2]; }); }
  spans[4] = [t, t + 3]; t += 3; spans[5] = [t, t + 4]; t += 4;
  $('#drLanes').innerHTML = DR.map((d, i) => `<div class="lane"><span>${esc(d[0])}</span><div class="t"><i class="${d[3] || ''}" style="left:${spans[i][0] / t * 100}%;width:${animate ? 0 : (spans[i][1] - spans[i][0]) / t * 100}%" data-w="${(spans[i][1] - spans[i][0]) / t * 100}"></i></div></div>`).join('');
  if (animate) requestAnimationFrame(() => $$('#drLanes i').forEach(el => { el.style.transition = reduce ? 'none' : 'width .9s ease'; el.style.width = el.dataset.w + '%'; }));
  $('#drOut').innerHTML = `Total wall time ≈ <b>${t} units</b> (${par ? 'specialists in parallel, so you wait only for the slowest' : 'sequential, so the specialist times add up'}). Final report: <i>"From Ninth Planet to Dwarf World"</i>, combining web findings and self-knowledge, after the critic flagged gaps.`;
};
$('#drRun').addEventListener('click', () => renderDr(true)); $('#drPar').addEventListener('change', () => renderDr(false)); renderDr(false);

/* ---------- critic-refiner ---------- */
let crMode = 'vague';
const renderCr = () => {
  $$('#crSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === crMode));
  const max = +$('#crMax').value; $('#crMaxV').textContent = max;
  const bugs = ['fails on empty input []', 'touching intervals [1,2],[2,3] not merged', 'drops the last interval for single-element input'];
  const fixes = ['guard: if not intervals: return [] before intervals[0]', 'compare start <= last_end (not <) when merging', 'append the final interval after the loop'];
  let open = [0, 1, 2], lines = ['<span class="d">Task: implement merge_intervals(). Refiner writes v1.</span>', `<span class="o">TESTS</span> v1: ${open.length} of 3 hidden edge cases failing`];
  let i = 0;
  for (; i < max && open.length; i++) {
    if (crMode === 'vague') {
      lines.push(`<span class="t">CRITIC</span> "This is wrong, please try again."`);
      if (i % 2 === 1) { const b = open.shift(); lines.push(`<span class="a">REFINER</span> rewrites from scratch… happens to fix: ${bugs[b]}`); }
      else lines.push(`<span class="e">REFINER</span> rewrites from scratch… no improvement`);
    } else {
      const b = open.shift();
      lines.push(`<span class="t">CRITIC</span> "Line 3 ${bugs[b]}. Suggested fix: ${fixes[b]}."`);
      lines.push(`<span class="a">REFINER</span> applies the targeted fix`);
    }
    lines.push(`<span class="o">TESTS</span> v${i + 2}: ${open.length} of 3 failing`);
  }
  lines.push(open.length ? `<span class="e">STOP</span> max iterations (${max}) reached with ${open.length} case(s) still failing. Escalate or ship with known issues.` : `<span class="a">STOP</span> quality threshold met after ${i} critique round(s).`);
  $('#crTerm').innerHTML = lines.join('\n');
};
$$('#crSeg button').forEach(b => b.addEventListener('click', () => { crMode = b.dataset.m; renderCr(); }));
$('#crMax').addEventListener('input', renderCr); renderCr();

/* ---------- MoA ---------- */
const renderMoa = () => {
  const P = +$('#moa').value, div = $('#moaDiv').checked; $('#moaV').textContent = P;
  const times = [60, 75, 90, 70, 85, 95];
  const t = Math.max(...times.slice(0, P)) + (P > 1 ? 20 : 0);
  const q = 70 + (div ? 18 : 6) * (1 - Math.pow(0.5, P - 1));
  $('#moaCost').textContent = (P + (P > 1 ? 0.5 : 0)).toFixed(1) + '×';
  $('#moaTime').textContent = t + ' s';
  $('#moaQ').textContent = Math.round(q);
  $('#moaNote').innerHTML = `${P === 1 ? 'One agent: the baseline.' : `${P} full agentic loops plus an aggregator. You wait for the slowest proposer (${Math.max(...times.slice(0, P))} s) and pay for all of them.`} ${div ? 'Diverse proposers catch each other\'s mistakes, so quality rises with diminishing returns.' : 'Same-model proposers mostly agree, including on the same mistakes, so the gain is small.'} Numbers are illustrative.`;
};
$('#moa').addEventListener('input', renderMoa); $('#moaDiv').addEventListener('change', renderMoa); renderMoa();

/* ---------- deadlock ---------- */
$('#dlRun').addEventListener('click', () => {
  const cap = $('#dlCap').checked, cyc = $('#dlCyc').checked, sup = $('#dlSup').checked;
  const L = ['<span class="d">Ticket #8812: "My blender arrived cracked. I want a refund."</span>'];
  const agents = ['refund', 'shipping']; let hops = 0, seen = new Set(), done = false;
  while (!done) {
    const from = agents[hops % 2], to = agents[(hops + 1) % 2];
    const edge = from + '→' + to;
    hops++;
    L.push(`<span class="t">hop ${hops}</span> ${from} agent → ${to} agent: "${from === 'refund' ? 'Item damaged. Need shipping-fault confirmation first.' : 'Refund requested. Need refund approval before logging the fault.'}"`);
    if (sup && hops >= 2) { L.push('<span class="a">SUPERVISOR</span> No convergence after 2 handoffs. Rule: damage confirmed by photo → approve the refund now, log the shipping fault asynchronously. <b>Resolved.</b>'); done = true; break; }
    if (cyc && seen.has(edge)) { L.push(`<span class="a">CYCLE DETECTED</span> the delegation log already contains ${edge}. Break the loop and route to a human or supervisor.`); done = true; break; }
    seen.add(edge);
    if (cap && hops >= 4) { L.push('<span class="e">MAX HANDOFFS (4)</span> Stop and escalate to a human with the full trail. Not elegant, but bounded.'); done = true; break; }
    if (hops >= 10) { L.push('<span class="e">… and so on all night.</span> About 300 handoffs by morning, the ticket never resolved, tokens burned, and an angry customer. <b>A misconfigured handoff rule brought the pipeline down.</b>'); done = true; }
  }
  $('#dlTerm').innerHTML = L.join('\n');
});
$('#dlTerm').innerHTML = '<span class="d">Choose the safeguards, then run the ticket.</span>';

/* ---------- incident capacity ---------- */
const renderIc = () => {
  const A = +$('#icA').value, B = +$('#icB').value, H = +$('#icH').value, Lc = +$('#icL').value, V = Math.max(1, +$('#icV').value), D = Math.min(95, +$('#icD').value) / 100;
  const avg = A / 86400, peak = avg * B * H, win = peak * 90, eff = win * (1 - D);
  const srvRaw = Math.ceil(win / V), srv = Math.ceil(eff / V);
  $('#icAvg').textContent = avg.toFixed(3) + '/s';
  $('#icPeak').textContent = peak.toFixed(1) + '/s';
  $('#icSrv').textContent = srv;
  $('#icOut').innerHTML = `In one 90 s P1 window: <b>${Math.round(win)}</b> incidents at peak → ${srvRaw} servers at ${V}/VM before dedupe, <b>${srv}</b> after removing ${Math.round(D * 100)}%. LLM load: about <b>${Math.round(peak * (1 - D) * Lc)}</b> new LLM calls/s (each lasts several seconds, so concurrency is higher). Size your rate limits with headroom, across 2+ providers. Storage at 100 KB/alert: <b>${(A * 100 / 1e6).toFixed(1)} GB/day</b>, ${(A * 100 * 30 / 1e6).toFixed(0)} GB/month.`;
};
$$('#icA,#icB,#icH,#icL,#icV,#icD').forEach(e => e.addEventListener('input', renderIc)); renderIc();

/* ---------- interview ---------- */
const QA = [
 ['How do you manage an agent\'s context window?', 'Budgets (steps, tool calls, tokens), then evict, summarize, or offload to external memory and fetch on demand.', 'The context window is working memory: limited, costly, weakest in the middle. Eviction is cheap but risky (you can\'t know future needs), so evict only content known to be dead (finished subtasks, verbose tool output, reasoning after a decision). Summarization is general-purpose but lossy, so be prescriptive about what to preserve. Offloading keeps the context flat and recalls via search. Keep the system prompt separate so it\'s never evicted, and remember that rewriting history breaks prompt caching.'],
 ['Compare eviction, summarization and external storage.', 'Eviction: free, but it loses data and can drop what\'s needed later. Summarization: general but lossy and costs an LLM call. External: flat context and precise recall, but adds infrastructure and retrieval errors.', 'Pick by use case: deterministic workflows can evict known-dead steps; chatbots and research assistants tolerate summaries; multi-session preferences and CRM need external memory. Test with recall evals: critical facts must survive whatever strategy you choose.'],
 ['What are the four memory architectures?', 'In-context (working), external key-value (named facts, exact keys), vector (semantic, fuzzy), episodic (ordered events and prior runs).', 'KV needs a known key. Vector depends on embedding quality and returns false positives, so let the agent filter top-k. Episodic memory loses its sequence and causality if squashed into embeddings. The cognitive-science terms: episodic (when), semantic (aggregated across episodes), procedural (what actions worked).'],
 ['What should an agent persist to long-term memory?', 'Decisions that change future behaviour: policies, user preferences, observed external state, approvals and rejections with rationale, conflict resolutions.', 'Noisy memory lowers retrieval signal-to-noise and brings back contradictions. Persist only after a decision is confirmed (subtask finished, critic signed off), because partial writes corrupt memory. Use canonical keys, tag with task, agent and timestamp, and support range lookups over past decisions.'],
 ['How do you handle changing user preferences in memory?', 'Extract triples with ADD/UPSERT/DELETE operations, with single-valued relations upserted, plus decay and importance scores.', 'E.g. LIVES_IN is single-valued, so upsert; CODES_IN is multi-valued, so add. Use an enum of relations, keep the source conversation id, run extraction async (CDC → queue → cheap model, batched), and write evals for tricky cases ("also meeting X" must ADD). Preferences decay; facts and pinned events don\'t.'],
 ['What is importance-weighted retention?', 'Score memories by state change, explicit importance, access frequency, recency and contradictions; let low scores decay until forgotten.', 'It mimics human memory and keeps the store small and relevant. A personal assistant forgets "liked Java" after "switched to Go" but never forgets a marriage. Arpit\'s idea: a PageRank-like boost for memories linked to frequently referenced ones.'],
 ['When should you use multiple agents instead of one?', 'When the task splits, subtasks run in parallel without shared state, need different models, exceed one context window, or need scoped responsibility and tool isolation.', 'One agent with large context and tools is enough for most cases and simpler. The real value of multi-agent is determinism and reliability (lower variance, isolation), not speed. In production, prefer known paths; an agent that spawns arbitrary agents can\'t meet an SLO.'],
 ['Explain the orchestrator-specialist pattern and its failure modes.', 'The orchestrator receives, splits, dispatches and assembles by synthesis. Specialists run their own loops and return final outputs. Failures: context overflow while assembling, and misclassification.', 'Package each subtask with full context, a clear response format and a token budget so specialists never need clarification. Have specialists return key claims. Validate classification. Parallelize independent subtasks (asyncio.gather, goroutines). Across machines, use shared state (DB plus workers, Temporal) rather than immature A2A.'],
 ['What makes a good critic in critic-refiner?', 'Actionable, specific feedback: the error\'s location plus a suggested fix direction, with a fixed iteration cap and a quality threshold.', '"This is wrong, try again" wastes iterations. Use it where correctness beats speed and the output is evaluable (tests, constraints). The critic can run its own loop, e.g. web search for fact-checking. Uses: moderation, SQL optimization, contracts, RAG answer quality.'],
 ['What is Mixture of Agents and its trade-offs?', 'The same task goes to several proposer agents and an aggregator synthesizes the best answer. Usually better quality, but higher latency and linear token cost, and it needs diverse proposers.', 'Each proposer is a full agentic loop. Good for high-stakes analysis (medical domains, fact-checking against different corpora). Justify it with evals; same-model proposers share blind spots.'],
 ['How do deadlocks happen between agents and how do you prevent them?', 'Agent A hands to B and B hands back to A, often from two teams\' reasonable-sounding handoff rules. Prevent with max iterations, explicit convergence criteria, a supervisor, and cycle detection on a delegation log.', 'Model handoffs as a state machine, log every delegation, and detect repeated edges deterministically, or have a supervisor declare the result. The most common root cause is leaving decisions open-ended.'],
 ['Design an incident auto-remediation system.', 'Webhook ingest → standardize → dedupe (service + condition) → priority Kafka topics → executor fleet running orchestrator + specialists with strict step and time caps → crisp triage with citations posted to Jira/Slack. No autonomous irreversible actions.', 'SLA: P1 p99 90 s, so about 3–5 serial LLM calls. Tools: metrics, logs, deploys, feature flags, runbook RAG, similar incidents. Postgres for state and procedural memory. Phase 2: a background critic, an incident chat, postmortem generation. Execution via MCP command executor with HITL on arguments and a central command log. LLM fallback across 2+ providers and rate-limit headroom.'],
 ['How would you size the incident system?', '5,000/day ≈ 0.06/s; ×50 burst ≈ 3/s; ×3 headroom ≈ 10/s. A 90 s window means ~900 incidents; 1 core each, 4 per VM, ~225 servers, ~100 after dedupe.', 'Persist and enqueue every alert for zero loss (about 30 reads and 10 writes per second). LLM: 4–6 calls per triage, so plan rate limits per key or across multiple keys and providers. Storage: 100 KB/alert ≈ 500 MB/day ≈ 15 GB/month, hot 30 days then S3.'],
 ['Why not let the agent restart pods by itself during an outage?', 'Remediation can be irreversible and an outage is the worst time for an AI mistake. The on-call is present anyway.', 'Flag each tool reversible or irreversible. Allow only reversible actions autonomously, if any. Expose actions through a command executor with HITL approval of arguments, and log every command. Raise autonomy gradually as confidence and evals prove out.'],
 ['How do you make an agent system resilient to LLM provider outages?', 'At least two providers (or the same model via Bedrock/Azure), separate keys and rate limits, and a prompt registry per model, tested with evals.', 'Prompts don\'t transfer cleanly between models, so keep model-specific prompt versions. Define a degradation policy (fewer specialists, a cheaper model, or a deterministic fallback) and alert on your own queue depth.'],
 ['Skills inside one agent, or separate agents?', 'Separate agents when you need tool or RBAC isolation, different models or independent scaling. Skills when a single agent with an SDK is enough.', 'Skills are fast to iterate in plain English (good for go-to-market). At scale, convert known flows into deterministic workflows and call the LLM only for judgement, which cuts cost and increases predictability.'],
 ['What is a blackboard architecture?', 'A shared global state that all agents read and write, instead of private state plus messages.', 'Great for coordination visibility, but expensive (each agent reads the board) and a point of contention. You need synchronization or merge rules and a message schema. Optimize by giving each agent only the relevant slice.'],
 ['Static topology or dynamic agent spawning?', 'Start static: fixed agents and handoff rules, a predictable path. Go dynamic only if static measurably degrades.', 'Dynamic spawning triggers on complexity caps, missing tools or explicit help signals, and must define context transfer, capabilities and completion criteria. It costs predictability and SLOs.']
];
$('#qaList').innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p><p class="muted" style="margin:0">${esc(l)}</p></div></details>`).join('');
let fcI = 0;
const renderFC = () => { $('#fcQ').textContent = QA[fcI][0]; $('#fcA').textContent = QA[fcI][1]; $('#fcA').hidden = true; $('#fcShow').textContent = 'Show answer'; $('#fcN').textContent = `Card ${fcI + 1} of ${QA.length}`; };
$('#fcShow').addEventListener('click', () => { const a = $('#fcA'); a.hidden = !a.hidden; $('#fcShow').textContent = a.hidden ? 'Show answer' : 'Hide answer'; });
$('#fcNext').addEventListener('click', () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const G = [
 ['Working memory', 'The context window: what the model sees on this call.'],
 ['Context budget', 'Caps on steps, tool calls, tokens and $ per run.'],
 ['Eviction', 'Removing content from the context (sliding window or rule-based).'],
 ['Summarization / compaction', 'Replacing older messages with a condensed summary.'],
 ['External memory', 'Storage outside the context (DB, disk), fetched on demand.'],
 ['Key-value memory', 'Named facts retrieved by exact key (Redis, DynamoDB).'],
 ['Vector memory', 'Embeddings retrieved by semantic similarity.'],
 ['Episodic memory', 'Ordered records of events and prior runs.'],
 ['Semantic memory', 'Patterns aggregated across many episodes (stable preferences).'],
 ['Procedural memory', 'What actions worked before; reinforces good behaviour.'],
 ['Rolling summarization', 'Summarize every N turns.'],
 ['Hierarchical consolidation', 'Extract episodes and keep a structured or graph memory updated.'],
 ['Importance-weighted retention', 'Score and decay memories; forget low scores.'],
 ['Canonical key', 'A deterministic, readable memory key (user_123_preference_food).'],
 ['UPSERT', 'Insert or replace an existing value (single-valued facts).'],
 ['Triple', 'Subject–relation–object fact, as in graph databases.'],
 ['Cypher', 'A graph query language that LLMs can write given a schema.'],
 ['CDC', 'Change data capture: stream DB changes to consumers asynchronously.'],
 ['Orchestrator', 'Agent that splits work, dispatches to specialists and synthesizes.'],
 ['Specialist agent', 'Agent with a narrow job, its own loop, tools and maybe model.'],
 ['Tool isolation', 'Each agent gets only the tools its job needs.'],
 ['Critic-Refiner', 'A second agent critiques; the first refines until the threshold or the cap.'],
 ['Mixture of Agents', 'Several proposers on the same task plus an aggregator.'],
 ['Deadlock (agents)', 'Agents handing work back and forth forever.'],
 ['Convergence criteria', 'An explicit rule for when a loop must decide and stop.'],
 ['Supervisor agent', 'The final authority that declares the result or breaks cycles.'],
 ['A2A', 'Agent-to-Agent protocol for cross-agent handoff (immature per the class).'],
 ['Blackboard', 'Shared global state all agents read and write.'],
 ['Dynamic spawning', 'Creating agents at runtime based on observed complexity.'],
 ['Dedupe / grouping', 'Collapsing repeated or cascading alerts into one incident.'],
 ['Prompt registry', 'Versioned prompts per model and use case.']
];
$('#gloss tbody').innerHTML = G.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join('');
}
