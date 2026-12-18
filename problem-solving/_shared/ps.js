/* Course 12 · Problem Solving the Google Way: one engine for every page.
   <body data-mode="home|lesson|review|cheat">. Lesson data files call PS_DATA.push({...}).
   localStorage: ps-v1 ratings {id:{r,box,due,at}} · ps-notes {id:text} · ps-plan {taskId:true}
   · ps-errlog [entries] · ps-mocks [history]. Content strings are written for this course and may contain simple HTML. */
(function () {
'use strict';
const MODE = document.body.dataset.mode, BASE = MODE === 'lesson' ? '../' : '';
const K = {rate: 'ps-v1', notes: 'ps-notes', plan: 'ps-plan', err: 'ps-errlog', mock: 'ps-mocks'};
const DAY = 86400000, GAPS = [1, 3, 7, 14, 30];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let mem = load(K.rate, {}), notes = load(K.notes, {});
const today = () => new Date().toLocaleDateString('en-CA');   /* local YYYY-MM-DD (not UTC) */

/* ---------- spaced repetition ---------- */
function rate(id, r) {
  const old = mem[id], box = r === 1 ? 0 : r === 2 ? 1 : old ? Math.min(old.box + 1, GAPS.length - 1) : 2;
  mem[id] = {r, box, due: Date.now() + GAPS[box] * DAY, at: Date.now()}; store(K.rate, mem); return mem[id];
}
const isDue = id => mem[id] && mem[id].due <= Date.now();
const whenText = m => { if (!m) return 'Not rated yet'; const d = Math.round((m.due - Date.now()) / DAY); return d <= 0 ? 'Due for review now' : `Next review in ${d} day${d === 1 ? '' : 's'}`; };
const LABELS = {card: ["Didn't know", 'Shaky', 'Got it'], prob: ["Couldn't solve", 'Needed hints', 'Solved alone']};
const rateBar = (id, kind = 'card') => { const m = mem[id], L = LABELS[kind]; return `<div class="rate" data-id="${id}"><span class="small"><b>${kind === 'prob' ? 'After you attempt it:' : 'Say it out loud, then rate:'}</b></span>
  <button class="rb ghost r${m && m.r === 1 ? ' on' : ''}" data-r="1">${L[0]}</button><button class="rb ghost o${m && m.r === 2 ? ' on' : ''}" data-r="2">${L[1]}</button><button class="rb ghost g${m && m.r === 3 ? ' on' : ''}" data-r="3">${L[2]}</button>
  <span class="small muted due">${whenText(m)}</span></div>`; };
function wireRates(root, after) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.rate .rb'); if (!b) return;
    const box = b.closest('.rate'), m = rate(box.dataset.id, +b.dataset.r);
    $$('.rb', box).forEach(x => x.classList.toggle('on', x === b)); $('.due', box).textContent = whenText(m);
    if (after) after(box.dataset.id, m);
  });
}

/* ---------- code highlighting (Python) ---------- */
const KW = new Set('def return for while if elif else in not and or None True False class import from break continue lambda yield with as is pass nonlocal global try except finally raise del assert'.split(' '));
const BI = new Set('len range enumerate min max sum sorted list dict set tuple int str float abs zip map print any all reversed isinstance self heapq heappush heappop heapify heappushpop deque defaultdict Counter bisect_left bisect_right collections math inf ord chr divmod'.split(' '));
function hl(code) {
  return code.replace(/#[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d+(?:\.\d+)?|[\s\S]/g, t => {
    if (t[0] === '#') return `<span class="c">${esc(t)}</span>`;
    if (t[0] === '"' || t[0] === "'") return `<span class="s">${esc(t)}</span>`;
    if (/^[A-Za-z_]/.test(t)) return KW.has(t) ? `<span class="k">${t}</span>` : BI.has(t) ? `<span class="b">${t}</span>` : t;
    if (/^\d/.test(t)) return `<span class="n">${t}</span>`;
    return esc(t);
  });
}
const code = (c, title) => `<div class="codebox">${title ? `<div class="codehead">${title}</div>` : ''}<pre><code>${hl(c)}</code></pre></div>`;

/* ---------- small builders ---------- */
const metaOf = n => PS_LESSONS.find(l => l.n === n);
const list = (a, cls = 'clean') => `<ul class="${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const pairs = a => a.map(r => `<details class="fu"><summary>${r[0]}</summary><div><p>${r[1]}</p></div></details>`).join('');
const table = (cols, rows, cls = '') => `<div class="scroll"><table class="stack ${cls}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(String(cols[i]).replace(/<[^>]+>/g, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function topbar(on) {
  return `<header class="top"><div class="wrap"><a class="brand" href="${BASE}index.html" style="text-decoration:none">Problem Solving</a>
  <nav class="nav" aria-label="Lessons">${PS_LESSONS.map(l => `<a href="${BASE}${l.dir}/index.html"${on === l.n ? ' class="on" aria-current="page"' : ''} title="${esc(l.t)}">${l.n}</a>`).join('')}<a href="${BASE}review.html"${on === 'review' ? ' class="on"' : ''}>Review</a><a href="${BASE}cheatsheet.html"${on === 'cheat' ? ' class="on"' : ''}>Cheat sheet</a></nav></div></header>`;
}
const footer = () => `<footer class="band"><div class="wrap small">Course 12 of the study site, written from scratch for this course. Practice problems are referenced by their well-known LeetCode names and numbers and open on leetcode.com; the hints, approaches and Python solutions here are original and were run against test cases. Interview format notes describe what candidates commonly report about Google-style coding rounds; companies change their process, so treat them as typical, not official. Ratings, notes and tracker data are saved only in this browser. <a href="${BASE}../index.html">All courses</a></div></footer>`;

/* ---------- blocks for free-form sections ---------- */
function block(b) {
  if (b.html) return b.html;
  if (b.p) return `<p>${b.p}</p>`;
  if (b.say) return `<div class="say30"><h5>🎤 Say it like this</h5><p>${b.say}</p></div>`;
  if (b.analogy) return `<div class="analogy"><h4>🏠 ${b.analogy.t}</h4><p>${b.analogy.s}</p></div>`;
  if (b.callout) return `<div class="callout ${b.callout.cls || ''}"><h4>${b.callout.t}</h4><p>${b.callout.s}</p></div>`;
  if (b.table) return table(b.table.cols, b.table.rows, b.table.cls || '');
  if (b.pairs) return (b.title ? `<h3>${b.title}</h3>` : '') + pairs(b.pairs);
  if (b.steps) return `<ol class="steps">${b.steps.map(s => `<li><b>${s[0]}</b>${s[1] ? ` · ${s[1]}` : ''}</li>`).join('')}</ol>`;
  if (b.grid) return `<div class="grid${b.cols || 2}">${b.grid.map(g => `<div class="card ${g[2] || ''}"><h4>${g[0]}</h4><p>${g[1]}</p></div>`).join('')}</div>`;
  if (b.list) return list(b.list);
  if (b.code) return code(b.code, b.title);
  if (b.viz) return PSViz.box(b.viz);
  if (b.spot) return spotBlock(b.spot);
  if (b.mock) return mockBlock(b.mock);
  if (b.plan) return planBlock(b.plan);
  if (b.errlog) return errBlock();
  return '';
}

/* ---------- practice problems with hint ladders ---------- */
const HINT_BTN = ['Show hint 1', 'Show hint 2', 'Show the approach', 'Show the solution', 'Everything is shown'];
function prob(p, i) {
  const steps = [['Hint 1', `<p>${p.h1}</p>`], ['Hint 2', `<p>${p.h2}</p>`], ['Approach', `<p>${p.approach}</p>`], ['Solution', code(p.code, 'Python') + `<p class="cx">${p.cx}</p>`]];
  return `<article class="prob" id="${p.id}"><div class="probhead"><span class="pill d-${p.diff.toLowerCase()}">${p.diff}</span><span class="small muted">#${i + 1}</span>
   <h3><a href="https://leetcode.com/problems/${p.slug}/" target="_blank" rel="noopener">${p.lc}. ${p.name} ↗</a></h3></div>
   <p class="small"><b>Why it's on the ladder:</b> ${p.why}</p>
   <div class="hl8">${steps.map((s, k) => `<div class="hstep" data-k="${k}" hidden><h5>${s[0]}</h5>${s[1]}</div>`).join('')}</div>
   <div class="row"><button class="ghost hintbtn" data-next="0">${HINT_BTN[0]}</button><span class="small muted">Try for 20–25 minutes before the first hint.</span></div>
   <label class="field pnote"><b>My notes: where I got stuck, what the trigger was</b><textarea class="fin note" data-id="${p.id}" rows="2">${esc(notes[p.id] || '')}</textarea></label>
   ${rateBar(p.id, 'prob')}</article>`;
}
function wireHints(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.hintbtn'); if (!b) return;
    const card = b.closest('.prob'), k = +b.dataset.next, step = $(`.hstep[data-k="${k}"]`, card); if (!step) return;
    step.hidden = false; b.dataset.next = k + 1; b.textContent = HINT_BTN[k + 1]; if (k + 1 >= 4) b.disabled = true;
  });
  root.addEventListener('input', e => { const t = e.target.closest('textarea.note'); if (!t) return; notes[t.dataset.id] = t.value; store(K.notes, notes); });
}

/* ---------- spot-the-pattern quiz ---------- */
function spotBlock(items) {
  return `<div class="spot"><p class="spotscore small muted" aria-live="polite">Answer each one; your score for this visit appears here. Options are shuffled on every visit.</p>${items.map((q, i) => {
   const order = q.opts.map((_, k) => k).sort(() => Math.random() - .5);   /* shuffle so the answer position can't be learned */
   return `<article class="squiz" id="${q.id}" data-a="${order.indexOf(q.a)}"><p class="part">Problem ${i + 1}</p><h3>${q.p}</h3>
   <div class="sopts">${order.map((k, pos) => `<button class="ghost sopt" data-k="${pos}">${q.opts[k]}</button>`).join('')}</div>
   <div class="sres" hidden><p class="sverdict"></p><p>${q.why}</p>${q.ref ? `<p class="small">Practise: ${q.ref}</p>` : ''}</div></article>`; }).join('')}</div>`;
}
function wireSpot(root) {
  let right = 0, done = 0;
  root.addEventListener('click', e => {
    const b = e.target.closest('.sopt'); if (!b) return;
    const card = b.closest('.squiz'); if (card.dataset.done) return; card.dataset.done = '1';
    const ok = +b.dataset.k === +card.dataset.a; done++; if (ok) right++;
    $$('.sopt', card).forEach(x => { x.disabled = true; if (+x.dataset.k === +card.dataset.a) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    const res = $('.sres', card); res.hidden = false; $('.sverdict', res).innerHTML = ok ? '✅ <b>Right.</b>' : '❌ <b>Not quite.</b> The highlighted option is the best fit.';
    rate(card.id, ok ? 3 : 1);
    $$('.spotscore', root).forEach(sc => { sc.textContent = `This visit: ${right} of ${done} right. Wrong ones come back on the Review page tomorrow.`; });
  });
}

/* ---------- mock round ---------- */
const PHASES = [[0, 5, 'Clarify and examples'], [5, 15, 'Brute force → better approach, agree on it'], [15, 35, 'Write the code'], [35, 42, 'Dry-run, edge cases, complexity'], [42, 45, 'Follow-ups and questions']];
const RUBRIC = [['Problem solving', 'Got from the problem to an approach with reasoning, used hints well'], ['Algorithms', 'Chose a fitting technique, knew its time and space cost'], ['Coding', 'Clean, correct code without running it; good names and structure'], ['Communication', 'Thought out loud, checked assumptions, tested own code']];
const CHECK = ['Asked clarifying questions (input size, edge cases, output format)', 'Worked 1–2 examples by hand before coding', 'Stated a brute force and its complexity', 'Agreed the approach before coding', 'Dry-ran the code on an example', 'Checked edge cases (empty, one item, duplicates, negatives)', 'Stated final time and space complexity', 'Answered a follow-up'];
function mockBlock(bank) {
  return `<div class="mock" data-bank='${esc(JSON.stringify(bank.map((b, i) => i)))}'>
   <div class="row mockpick"><label class="field" style="min-width:min(100%,340px)"><b>Problem</b><select class="mocksel"><option value="r">Random (recommended)</option>${bank.map((b, i) => `<option value="${i}">${esc(b.t)}</option>`).join('')}</select></label><button class="mockstart">Start the 45-minute round</button></div>
   <div class="mockrun" hidden>
    <div class="clockrow"><span class="big2 mclock">45:00</span><div class="mphase"></div><button class="ghost mstop">Finish now</button></div>
    <div class="meter"><i class="mbar" style="width:0%"></i></div>
    <div class="mprob"></div>
    <label class="field"><b>Your work: clarifications, approach, code. No running it.</b><textarea class="fin mtext" rows="16" spellcheck="false" placeholder="# Clarify:\n# Examples:\n# Brute force:\n# Better:\n\ndef solve(...):\n    ..."></textarea></label>
    <details class="fu mfollow"><summary>Interviewer follow-ups (open after you have working code)</summary><div class="mfu"></div></details>
   </div>
   <div class="mockscore" hidden></div>
   <h3>Your past rounds</h3><div class="mhist"></div></div>`;
}
function wireMock(root, bank) {
  const el = $('.mock', root); if (!el) return;
  let cur = null, t0 = 0, timer = null;
  const hist = () => { const H = load(K.mock, []); $('.mhist', el).innerHTML = H.length ? table(['Date', 'Problem', 'Minutes', 'Scores (PS / Alg / Code / Comm)', 'Checklist'], H.slice().reverse().map(h => [h.d, esc(h.t), h.min, h.s.join(' / '), `${h.c}/${CHECK.length}`])) : '<p class="muted">No rounds yet. Do your first one this week.</p>'; };
  hist();
  const tick = () => {
    const used = (Date.now() - t0) / 60000, left = Math.max(0, 45 - used), mm = Math.floor(left), ss = Math.floor((left - mm) * 60);
    $('.mclock', el).textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    $('.mbar', el).style.width = Math.min(100, used / 45 * 100) + '%'; $('.mbar', el).classList.toggle('over', left <= 0);
    const ph = PHASES.find(p => used >= p[0] && used < p[1]) || PHASES[PHASES.length - 1];
    $('.mphase', el).innerHTML = `<b>Now:</b> ${ph[2]} <span class="small muted">(${ph[0]}–${ph[1]} min)</span>`;
    if (left <= 0) finish();
  };
  const finish = () => {
    if (!cur) return; clearInterval(timer); timer = null;
    const min = Math.round((Date.now() - t0) / 60000);
    $('.mockrun', el).hidden = true; const sc = $('.mockscore', el); sc.hidden = false;
    sc.innerHTML = `<h3>Score yourself honestly (1 = weak, 4 = strong)</h3>${RUBRIC.map((r, i) => `<div class="rub"><b>${r[0]}</b> <span class="small muted">${r[1]}</span><div class="seg">${[1, 2, 3, 4].map(v => `<button class="ghost rsc" data-i="${i}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
     <h4 style="margin-top:16px">Did you…</h4>${CHECK.map((c, i) => `<label class="chk"><input type="checkbox" class="mchk" data-i="${i}"> ${c}</label>`).join('<br>')}
     <div class="row" style="margin-top:14px"><button class="msave">Save this round</button><span class="small muted">Then compare with the reference: ${cur.ref || ''}</span></div>`;
    const sel = [0, 0, 0, 0];
    sc.onclick = e => { const b = e.target.closest('.rsc'); if (b) { sel[+b.dataset.i] = +b.dataset.v; $$(`.rsc[data-i="${b.dataset.i}"]`, sc).forEach(x => x.classList.toggle('on', x === b)); }
      if (e.target.closest('.msave')) { if (sel.includes(0)) { alert('Give a score for all four areas first.'); return; } const H = load(K.mock, []); H.push({d: today(), t: cur.t, min, s: sel, c: $$('.mchk', sc).filter(x => x.checked).length}); store(K.mock, H); sc.innerHTML = '<p>✅ Saved. Look at your lowest score: that is what to practise this week.</p>'; hist(); cur = null; } };
  };
  $('.mockstart', el).onclick = () => {
    const v = $('.mocksel', el).value; cur = bank[v === 'r' ? Math.floor(Math.random() * bank.length) : +v];
    $('.mprob', el).innerHTML = `<div class="callout"><h4>${esc(cur.t)}</h4><p>${cur.p}</p>${cur.ex ? `<pre class="vpre">${esc(cur.ex)}</pre>` : ''}</div>`;
    $('.mfu', el).innerHTML = list(cur.fu); $('.mtext', el).value = ''; $('.mockrun', el).hidden = false; $('.mockscore', el).hidden = true;
    t0 = Date.now(); clearInterval(timer); timer = setInterval(tick, 1000); tick(); $('.mtext', el).focus();
  };
  $('.mstop', el).onclick = finish;
}

/* ---------- 10-week plan tracker ---------- */
function planBlock(weeks) {
  const done = load(K.plan, {});
  return `<div class="plan"><div class="row"><span class="big2 ptotal"></span><span class="muted">of the plan done</span></div><div class="meter"><i class="pbar"></i></div>
   ${weeks.map((w, wi) => `<details class="fu pweek"${wi === 0 ? ' open' : ''}><summary>Week ${w.w}: ${w.t} <span class="small muted pw" data-w="${wi}"></span></summary><div><p class="muted">${w.goal}</p>${w.tasks.map((t, ti) => { const id = `w${wi}t${ti}`; return `<label class="chk ptask"><input type="checkbox" data-id="${id}"${done[id] ? ' checked' : ''}> ${t}</label>`; }).join('')}</div></details>`).join('')}</div>`;
}
function wirePlan(root) {
  const el = $('.plan', root); if (!el) return;
  const paint = () => { const all = $$('input[data-id]', el), d = all.filter(x => x.checked).length; $('.ptotal', el).textContent = Math.round(100 * d / all.length) + '%'; $('.pbar', el).style.width = (100 * d / all.length) + '%';
    $$('.pweek', el).forEach((w, wi) => { const xs = $$('input', w); $(`.pw[data-w="${wi}"]`, el).textContent = `· ${xs.filter(x => x.checked).length}/${xs.length}`; }); };
  el.addEventListener('change', e => { const x = e.target.closest('input[data-id]'); if (!x) return; const done = load(K.plan, {}); if (x.checked) done[x.dataset.id] = true; else delete done[x.dataset.id]; store(K.plan, done); paint(); });
  paint();
}

/* ---------- error log ---------- */
const PATTERNS = ['Hashing / prefix sums', 'Two pointers', 'Sliding window', 'Binary search', 'Stack / monotonic stack', 'Linked list', 'Trees', 'Heap / top-K', 'Intervals / greedy', 'Graphs', 'Backtracking', 'Dynamic programming', 'Trie / bits / maths', 'Other'];
function errBlock() {
  return `<div class="errlog"><div class="grid2 errform">
    <label class="field"><b>Problem</b><input class="fin" data-f="p" placeholder="e.g. 76. Minimum Window Substring"></label>
    <label class="field"><b>Pattern (in hindsight)</b><select class="fin" data-f="pat">${PATTERNS.map(p => `<option>${p}</option>`).join('')}</select></label>
    <label class="field"><b>Result</b><select class="fin" data-f="res"><option>Couldn't solve</option><option>Needed hints</option><option>Solved, but slow or buggy</option><option>Solved alone</option></select></label>
    <label class="field"><b>Minutes spent</b><input class="fin" data-f="min" type="number" min="0" placeholder="30"></label>
    <label class="field" style="grid-column:1/-1"><b>Why didn't I see it? (the real reason, not "I forgot")</b><textarea class="fin" data-f="why" rows="2" placeholder="I didn't notice the array was sorted, so I never thought of two pointers."></textarea></label>
    <label class="field" style="grid-column:1/-1"><b>The trigger I'll remember next time</b><input class="fin" data-f="trig" placeholder="sorted + pair/target → two pointers"></label>
   </div><div class="row" style="margin:10px 0 18px"><button class="eadd">Add to error log</button><button class="ghost ecsv">Download as CSV</button></div>
   <h3>Re-solve queue <span class="small muted">(3 days, then 7, then 21 after each attempt)</span></h3><div class="equeue"></div>
   <h3>All entries</h3><div class="eall"></div></div>`;
}
function wireErr(root) {
  const el = $('.errlog', root); if (!el) return;
  const STEPS = [3, 7, 21];
  const due = e => e.stage >= STEPS.length ? null : new Date(new Date(e.last + 'T12:00:00').getTime() + STEPS[e.stage] * DAY).toLocaleDateString('en-CA');
  const paint = () => {
    const E = load(K.err, []);
    const q = E.map((e, i) => [e, i]).filter(([e]) => due(e) && due(e) <= today());
    $('.equeue', el).innerHTML = q.length ? table(['Problem', 'Trigger to remember', 'Due', ''], q.map(([e, i]) => [esc(e.p), esc(e.trig), due(e), `<button class="ghost eok" data-i="${i}">Re-solved ✓</button>`])) : '<p class="muted">Nothing due. Entries come back 3, 7 and 21 days after you log or re-solve them.</p>';
    $('.eall', el).innerHTML = E.length ? table(['Date', 'Problem', 'Pattern', 'Result', 'Why I missed it', 'Trigger', 'Next re-solve', ''], E.slice().reverse().map((e) => { const i = E.indexOf(e); return [e.d, esc(e.p), esc(e.pat), esc(e.res), esc(e.why), esc(e.trig), due(e) || 'done', `<button class="linkish edel" data-i="${i}">delete</button>`]; })) : '<p class="muted">Empty. Log every problem you couldn\'t solve alone: the log is where the learning happens.</p>';
    const counts = {}; E.forEach(e => counts[e.pat] = (counts[e.pat] || 0) + 1);
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (top.length) $('.eall', el).insertAdjacentHTML('afterbegin', `<p><b>Most missed patterns:</b> ${top.map(([p, c]) => `${esc(p)} (${c})`).join(', ')}. Spend next week's extra time there.</p>`);
  };
  el.addEventListener('click', e => {
    if (e.target.closest('.eadd')) {
      const v = f => $(`[data-f="${f}"]`, el).value.trim();
      if (!v('p') || !v('why')) { alert('Add at least the problem and why you missed it.'); return; }
      const E = load(K.err, []); E.push({d: today(), last: today(), stage: 0, p: v('p'), pat: v('pat'), res: v('res'), min: v('min'), why: v('why'), trig: v('trig')}); store(K.err, E);
      $$('input[data-f],textarea[data-f]', el).forEach(x => x.value = ''); paint();
    }
    const ok = e.target.closest('.eok'); if (ok) { const E = load(K.err, []); const x = E[+ok.dataset.i]; x.stage++; x.last = today(); store(K.err, E); paint(); }
    const del = e.target.closest('.edel'); if (del && confirm('Delete this entry?')) { const E = load(K.err, []); E.splice(+del.dataset.i, 1); store(K.err, E); paint(); }
    if (e.target.closest('.ecsv')) {
      const E = load(K.err, []), cols = ['d', 'p', 'pat', 'res', 'min', 'why', 'trig'], q = s => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;
      const blob = new Blob([[cols.join(','), ...E.map(x => cols.map(c => q(x[c])).join(','))].join('\n')], {type: 'text/csv'});
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'error-log.csv'; a.click();
    }
  });
  paint();
}

/* ---------- lesson page ---------- */
function lessonPage() {
  const L = PS_DATA[0], meta = metaOf(L.n), k = PS_LESSONS.indexOf(meta), prev = PS_LESSONS[k - 1], next = PS_LESSONS[k + 1];
  document.title = `Lesson ${L.n} · ${meta.t}`;
  const S = [], add = (id, nav, h, inner, part) => S.push([id, nav, `<div class="sh">${part ? `<p class="part">${part}</p>` : ''}<h2>${h}</h2></div>${inner}`]);
  if (L.brute) add('brute', 'Brute force', 'Brute force first, and where it wastes work',
    `<p class="lead">${L.brute.d}</p>${code(L.brute.code, 'Brute force')}<div class="card bad"><h4>The waste</h4>${list(L.brute.waste)}</div><p class="cx">${L.brute.cx}</p>`, 'Step 1');
  if (L.insight) add('insight', 'The insight', 'The insight that removes the waste',
    `<div class="pov"><p class="povline">${L.insight.key}</p></div><div class="two"><div><p>${L.insight.d}</p></div><div>${L.insight.inv ? `<div class="callout inv"><h4>🔒 The rule that stays true (invariant)</h4><p>${L.insight.inv}</p></div>` : ''}</div></div>`, 'Step 2');
  if (L.viz) add('watch', 'Watch it', 'Watch it work, step by step', `<p class="lead">Press Next and say out loud what will happen before it does. Change the inputs and run it again on your own examples, especially edge cases.</p>${L.viz.map(PSViz.box).join('')}`, 'Step 3');
  if (L.tpl) add('template', 'Template', 'The template: type it, don\'t copy it',
    `<p class="lead">Type it into your editor line by line, saying what each line is for. Then close this page and write it again from memory. That second time is the real practice.</p>${code(L.tpl.code, L.tpl.title)}<p class="cx">${L.tpl.cx}</p><h3>Why each part is there</h3>${table(['Part', 'Why it is there'], L.tpl.notes)}`, 'Step 4');
  (L.sections || []).forEach(s => add(s.id, s.nav || s.h, s.h, `${s.lead ? `<p class="lead">${s.lead}</p>` : ''}${s.two ? `<div class="two"><div>${s.two[0].map(block).join('')}</div><div>${s.two[1].map(block).join('')}</div></div>` : ''}${(s.blocks || []).map(block).join('')}`, s.part));
  if (L.variants) add('variants', 'Variants', 'Variants: what changes', table(['Variant', 'What changes in the template'], L.variants), 'Stretch it');
  if (L.bugs) add('bugs', 'Common bugs', 'Bugs that cost people the round', table(['Bug', 'How to avoid it'], L.bugs, 'failtab'), 'Careful');
  if (L.follow) add('follow', 'Follow-ups', 'Google-style follow-ups', `<p class="lead">After a working solution, expect one of these. Answer out loud before opening.</p>${pairs(L.follow)}`, 'Go further');
  if (L.ladder) add('ladder', 'Practice ladder', 'Practice ladder', `<p class="lead">Easy to hard. Open the problem on LeetCode, set a 25-minute timer, and use the hints one at a time only when stuck. Rate honestly: problems you couldn't solve come back on the Review page to re-solve after 1 day, then 3, 7, 14, 30.</p>${L.ladder.map(prob).join('')}`, 'Practise');
  if (L.cards && L.cards.length) add('lock', 'Lock it in', 'Lock it in', `<p class="lead">Answer each out loud before opening it, then rate yourself.</p>${L.cards.map(c => `<div class="rcard"><details class="qa"><summary>${c.q}</summary><div><p>${c.a}</p></div></details>${rateBar(c.id)}</div>`).join('')}`, 'Remember');

  const right = L.signals ? `<div class="sig"><h4>👂 You'll see this in the problem</h4><div class="chips">${L.signals.map(s => `<span class="chip act">${s}</span>`).join('')}</div>${L.disguise ? `<p class="small" style="margin:10px 0 0"><b>In disguise:</b> ${L.disguise.join(' · ')}</p>` : ''}</div>` : L.big ? `<div class="pov bigidea"><p class="povline">${L.big}</p></div>` : '';
  $('#page').innerHTML = topbar(L.n) + `
  <section class="band hero"><div class="wrap">
   <div class="herohead"><div><p class="part" style="color:inherit;opacity:.85">${PS_PARTS[meta.part]} · Lesson ${L.n} of ${PS_LESSONS.length}</p><h1>${meta.t}</h1><p class="lead">${L.lead}</p></div>
    <div class="box"><h4>🎯 Why interviewers care</h4><p>${L.why}</p></div></div>
   <div class="map"><div class="two even"><div class="analogy" style="margin:0"><h4>🏠 Everyday picture: ${L.an.t}</h4><p>${L.an.s}</p></div><div>${right}</div></div>
    <nav class="jump" aria-label="Sections">${S.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('')}</nav></div>
  </div></section>
  ${S.map((s, i) => `<section class="band${i % 2 ? ' alt' : ''}" id="${s[0]}"><div class="wrap">${s[2]}</div></section>`).join('')}
  <section class="band"><div class="wrap"><div class="row">${prev ? `<a class="navbtn ghost" href="../${prev.dir}/index.html">← ${prev.n} ${esc(prev.t)}</a>` : ''}${next ? `<a class="navbtn" href="../${next.dir}/index.html">Next: ${next.n} ${esc(next.t)} →</a>` : `<a class="navbtn" href="../cheatsheet.html">Open the cheat sheet →</a>`}</div></div></section>` + footer();
  const root = $('#page');
  $$('.viz', root).forEach(PSViz.start);
  wireRates(root); wireHints(root); wireSpot(root); wirePlan(root); wireErr(root);
  const mb = (L.sections || []).flatMap(s => (s.blocks || []).concat(s.two ? s.two.flat() : [])).find(b => b.mock); if (mb) wireMock(root, mb.mock);
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 50); }
}

/* ---------- all lessons (home, review, cheat) ---------- */
function loadAll(done) { let left = PS_LESSONS.length; PS_LESSONS.forEach(l => { const s = document.createElement('script'); s.src = l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); }); }
const spotsOf = L => (L.sections || []).flatMap(s => (s.blocks || []).filter(b => b.spot).flatMap(b => b.spot));
function items() {
  return PS_DATA.slice().sort((a, b) => a.n.localeCompare(b.n)).flatMap(L => {
    const dir = metaOf(L.n).dir;
    return (L.cards || []).map(c => ({id: c.id, kind: 'card', q: c.q, a: c.a, L, href: `${dir}/index.html#lock`}))
      .concat((L.ladder || []).map(p => ({id: p.id, kind: 'prob', q: `Re-solve from scratch: ${p.lc}. ${p.name}`, a: `<b>Approach:</b> ${p.approach}<br><span class="small">${p.cx}</span>`, L, href: `${dir}/index.html#${p.id}`, lc: p.slug})))
      .concat(spotsOf(L).map(s => ({id: s.id, kind: 'card', q: `Which pattern? ${s.p}`, a: `<b>${s.opts[s.a]}.</b> ${s.why}`, L, href: `${dir}/index.html#${s.id}`})));
  });
}
function homePage() {
  const all = items(), due = all.filter(c => isDue(c.id)).length;
  $('#tiles').innerHTML = ['A', 'B', 'C'].map(p => `<h3 class="parth">${PS_PARTS[p]}</h3><div class="tiles">${PS_LESSONS.filter(l => l.part === p).map(l => {
    const d = PS_DATA.find(x => x.n === l.n), ids = d ? all.filter(c => c.L === d).map(c => c.id) : [], n = ids.length || 1, c = r => ids.filter(id => mem[id] && mem[id].r === r).length;
    const nprob = d && d.ladder ? d.ladder.length : 0;
    return `<a class="lesson" href="${l.dir}/index.html"><span class="n">Lesson ${l.n}</span><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p><span class="meta">${nprob ? nprob + ' problems · ' : ''}${ids.length} items · ${c(3)} solid · ${c(2)} shaky · ${c(1)} missed</span><div class="prog"><i class="g" style="width:${100 * c(3) / n}%"></i><i class="o" style="width:${100 * c(2) / n}%"></i><i class="r" style="width:${100 * c(1) / n}%"></i></div></a>`;
  }).join('')}</div>`).join('');
  const probs = all.filter(x => x.kind === 'prob');
  $('#due').textContent = due ? `Review today (${due} due) →` : 'Review →';
  $('#stats').textContent = `${probs.length} practice problems · ${probs.filter(p => mem[p.id] && mem[p.id].r === 3).length} solved alone · ${due} items due today`;
}
function reviewPage() {
  const all = items();
  const sets = {due: () => all.filter(c => isDue(c.id)).sort((a, b) => mem[a.id].due - mem[b.id].due), probs: () => all.filter(c => c.kind === 'prob' && mem[c.id] && mem[c.id].r < 3),
    weak: () => all.filter(c => c.kind === 'card' && mem[c.id] && mem[c.id].r < 3), rand: () => all.filter(c => c.kind === 'card').sort(() => Math.random() - .5).slice(0, 8)};
  const label = {due: 'Due today', probs: 'Problems to re-solve', weak: 'Shaky concepts', rand: '8 random concepts'};
  let cur, deck = [], i = 0; const box = $('#deck');
  $('#modes').innerHTML = Object.keys(sets).map(k => `<button data-k="${k}">${label[k]} (<span>${sets[k]().length}</span>)</button>`).join('');
  const counts = () => $$('#modes button').forEach(b => { if (b.dataset.k !== 'rand') $('span', b).textContent = sets[b.dataset.k]().length; });
  function start(k) { cur = k; deck = sets[k](); i = 0; $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); show(); }
  function show() {
    if (!deck.length) { box.innerHTML = `<div class="fc"><p class="q">${cur === 'due' ? 'Nothing is due today. 🎉' : 'Nothing in this list yet.'}</p><p class="a">Rate cards and problems on the lesson pages; they come back after 1, 3, 7, 14 and 30 days.</p></div>`; return; }
    if (i >= deck.length) { box.innerHTML = `<div class="fc"><p class="q">Done: ${deck.length} item${deck.length === 1 ? '' : 's'}. ✅</p><div class="row"><button class="ghost" id="again">Go again</button></div></div>`; $('#again').onclick = () => start(cur); return; }
    const c = deck[i], m = mem[c.id];
    box.innerHTML = `<div class="fc"><p class="small muted">${i + 1} of ${deck.length} · Lesson ${c.L.n} · ${m ? 'last: ' + LABELS[c.kind][m.r - 1] : 'new'}</p><p class="q">${c.q}</p>
     <p class="a">${c.kind === 'prob' ? `Open it on <a href="https://leetcode.com/problems/${c.lc}/" target="_blank" rel="noopener">LeetCode ↗</a> and solve it again in a blank editor, without looking at your old code. Then rate.` : 'Answer out loud first, then reveal.'}</p>
     <div class="row"><button id="reveal">${c.kind === 'prob' ? 'Show the approach' : 'Show the answer'}</button><a class="small" href="${c.href}">Open in the lesson</a></div>
     <div id="ans" hidden><div class="say30"><h5>Answer</h5><p>${c.a}</p></div></div>${rateBar(c.id, c.kind)}</div>`;
    $('#reveal').onclick = () => { $('#ans').hidden = false; $('#reveal').hidden = true; };
  }
  wireRates(box, () => { counts(); setTimeout(() => { i++; show(); }, 350); });
  $('#modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(b.dataset.k); });
  start(sets.due().length ? 'due' : 'rand');
}
function cheatPage() {
  const sorted = PS_DATA.slice().sort((a, b) => a.n.localeCompare(b.n));
  $('#cheatA').innerHTML = sorted.filter(L => L.cheat).map(L => `<h3>${L.cheat.t}</h3>${L.cheat.steps ? `<ol class="steps">${L.cheat.steps.map(s => `<li><b>${s[0]}</b> · ${s[1]}</li>`).join('')}</ol>` : ''}${L.cheat.table ? table(L.cheat.table.cols, L.cheat.table.rows) : ''}`).join('');
  $('#cheatB').innerHTML = sorted.filter(L => L.skel).map(L => { const m = metaOf(L.n); return `<article class="cheatcard"><h3><a href="${m.dir}/index.html">${m.n} · ${esc(m.t)}</a></h3><p class="small"><b>Signals:</b> ${L.signals.slice(0, 4).join(' · ')}</p><p class="small"><b>Core idea:</b> ${L.insight.key}</p>${code(L.skel)}<p class="small cx">${L.tpl.cx}</p></article>`; }).join('');
}

if (MODE === 'lesson') lessonPage();
else loadAll(MODE === 'home' ? homePage : MODE === 'review' ? reviewPage : cheatPage);
})();
