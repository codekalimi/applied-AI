/* Course 13 · Behavioral Interviews for Senior Roles: one engine for every page.
   <body data-mode="home|lesson|review|cheat">. Lesson data files call BH_DATA.push({...}).
   Browser storage only (never written to the repo):
   bh-v1 ratings {id:{r,box,due,at}} · bh-stories [story] · bh-notes {promptId:text} · bh-mocks [history].
   Course content strings are written for this course and may contain simple HTML; user text is always escaped. */
(function () {
'use strict';
const MODE = document.body.dataset.mode, BASE = MODE === 'lesson' ? '../' : '';
const K = {rate: 'bh-v1', stories: 'bh-stories', notes: 'bh-notes', mock: 'bh-mocks'};
const DAY = 86400000, GAPS = [1, 3, 7, 14, 30];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const today = () => new Date().toLocaleDateString('en-CA');   /* local YYYY-MM-DD (not UTC) */
const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; a.click(); };
let mem = load(K.rate, {}), notes = load(K.notes, {});
const stories = () => load(K.stories, []);
const themeName = k => (BH_THEMES.find(t => t.k === k) || {}).name || k;
const metaOf = n => BH_LESSONS.find(l => l.n === n);
const themeDir = k => { const t = BH_THEMES.find(x => x.k === k); return t ? metaOf(t.n).dir : ''; };

/* ---------- spaced repetition ---------- */
function rate(id, r) {
  const old = mem[id], box = r === 1 ? 0 : r === 2 ? 1 : old ? Math.min(old.box + 1, GAPS.length - 1) : 2;
  mem[id] = {r, box, due: Date.now() + GAPS[box] * DAY, at: Date.now()}; store(K.rate, mem); return mem[id];
}
const isDue = id => mem[id] && mem[id].due <= Date.now();
const whenText = m => { if (!m) return 'Not rated yet'; const d = Math.round((m.due - Date.now()) / DAY); return d <= 0 ? 'Due for review now' : `Next review in ${d} day${d === 1 ? '' : 's'}`; };
const LABELS = {card: ["Didn't know", 'Shaky', 'Got it'], story: ['Rambled / forgot', 'Okay', 'Crisp, under 2.5 min']};
const rateBar = (id, kind = 'card') => { const m = mem[id], L = LABELS[kind]; return `<div class="rate" data-id="${id}"><span class="small"><b>${kind === 'story' ? 'Told it out loud? Rate:' : 'Say it out loud, then rate:'}</b></span>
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

/* ---------- builders ---------- */
const list = (a, cls = 'clean') => `<ul class="${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const pairs = a => a.map(r => `<details class="fu"><summary>${r[0]}</summary><div><p>${r[1]}</p></div></details>`).join('');
const table = (cols, rows, cls = '') => `<div class="scroll"><table class="stack ${cls}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(String(cols[i]).replace(/<[^>]+>/g, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function topbar(on) {
  return `<header class="top"><div class="wrap"><a class="brand" href="${BASE}index.html" style="text-decoration:none">Behavioral Interviews</a>
  <nav class="nav" aria-label="Lessons">${BH_LESSONS.map(l => `<a href="${BASE}${l.dir}/index.html"${on === l.n ? ' class="on" aria-current="page"' : ''} title="${esc(l.t)}">${l.n}</a>`).join('')}<a href="${BASE}06-Writing-and-Polishing-Stories/index.html#builder">My stories</a><a href="${BASE}review.html"${on === 'review' ? ' class="on"' : ''}>Review</a><a href="${BASE}cheatsheet.html"${on === 'cheat' ? ' class="on"' : ''}>Cheat sheet</a></nav></div></header>`;
}
const footer = () => `<footer class="band"><div class="wrap small">Course 13 of the study site, written from scratch. Example answers follow a fictional engineer, Meera, at a fictional company; any resemblance to real people or firms is accidental. Notes on how companies evaluate describe publicly shared principles and what candidates commonly report; processes change, so treat them as typical, not official. 🔒 Your stories, notes and scores are stored only in this browser: use the backup button in Lesson 06 to keep a copy. <a href="${BASE}../index.html">All courses</a></div></footer>`;

/* ---------- blocks ---------- */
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
  if (b.example) return example(b.example);
  if (b.prompts) return promptsBlock(b.prompts);
  if (b.builder) return '<div class="builder"></div>';
  if (b.coverage) return '<div class="coverage"></div>';
  if (b.timer) return timerBlock();
  if (b.mystories) return `<div class="mystories" data-theme="${b.mystories}"></div>`;
  if (b.mock) return '<div class="bmock"></div>';
  return '';
}
function example(x) {
  return `<div class="two exm"><div class="card bad"><h4>❌ ${x.wt || 'Weak answer'}</h4>${x.weak.split('\n\n').map(p => `<p>${p}</p>`).join('')}</div><div class="card good"><h4>✅ ${x.st || 'Strong answer'}</h4>${x.strong.split('\n\n').map(p => `<p>${p}</p>`).join('')}</div></div>${x.diffs ? `<h3>What changed</h3>${table(['Weak', 'Strong'], x.diffs)}` : ''}`;
}

/* ---------- private notes prompts ---------- */
function promptsBlock(ps) {
  return `<div class="prompts">${ps.map(p => `<label class="field prompt"><b>${p.q}</b>${p.hint ? `<span class="small muted">${p.hint}</span>` : ''}<textarea class="fin note" data-id="${p.id}" rows="3">${esc(notes[p.id] || '')}</textarea></label>`).join('')}
   <div class="row"><button class="ghost pdl">Download these notes (Markdown)</button><span class="small muted">🔒 Saved only in this browser.</span></div></div>`;
}
function wirePrompts(root) {
  root.addEventListener('input', e => { const t = e.target.closest('textarea.note'); if (!t) return; notes[t.dataset.id] = t.value; store(K.notes, notes); });
  root.addEventListener('click', e => {
    const b = e.target.closest('.pdl'); if (!b) return;
    const box = b.closest('.prompts'), md = $$('.prompt', box).map(l => `## ${$('b', l).textContent}\n\n${$('textarea', l).value || '_(empty)_'}\n`).join('\n');
    download(`behavioral-notes-${today()}.md`, `# My behavioural prep notes\n\n${md}`, 'text/markdown');
  });
}

/* ---------- story builder ---------- */
const FIELDS = [['title', 'Short title', 'e.g. "Rescued the delayed fraud-model launch"', 1], ['oneliner', 'One-line hook (what you\'d say first)', 'I led …, which …', 1], ['context', 'Private context: role, team, year (only for you)', 'Senior ML engineer, payments team, 2024', 1],
  ['s', 'Situation (1–2 sentences)', 'The setting and why it mattered', 3], ['t', 'Task (your responsibility)', 'What YOU were on the hook for', 2], ['a', 'Action (what YOU did, 3–5 steps)', 'I … Then I … I convinced …', 6], ['r', 'Result (with numbers)', 'Cut latency from 900 ms to 300 ms; launch 2 weeks early; ₹X saved', 3], ['l', 'Learning (what you\'d do differently / now always do)', 'Since then I …', 2], ['probes', 'Likely follow-ups and my answers', 'What would you do differently? What did your manager think? …', 4]];
function storyStats(s) {
  const spoken = ['s', 't', 'a', 'r', 'l'].map(k => s[k] || '').join(' '), words = (spoken.match(/\S+/g) || []).length, secs = Math.round(words / 150 * 60);
  const I = ((s.a || '').match(/\b(I|I'm|I've|I'd|my|me)\b/g) || []).length, we = ((s.a || '').match(/\b(we|we're|we've|our|us)\b/gi) || []).length;
  const warn = [];
  if (!/\d/.test(s.r || '')) warn.push('Result has no number: add a metric, size, time or money.');
  if (we > I) warn.push(`Action says "we/our" ${we}× and "I/my" ${I}×: interviewers want YOUR part.`);
  if (secs > 170) warn.push(`About ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} spoken: cut it towards 2:00.`);
  if (!(s.l || '').trim()) warn.push('No learning yet: senior answers end with a reflection.');
  if (!(s.themes || []).length) warn.push('No themes tagged: tag 2–4 themes it can answer.');
  return {words, secs, warn};
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function storyCard(s, compact) {
  const st = storyStats(s);
  return `<article class="story" data-id="${s.id}"><div class="row" style="justify-content:space-between"><h3>${esc(s.title || 'Untitled story')}</h3><span class="small muted">≈ ${mmss(st.secs)} spoken · ${st.words} words</span></div>
   ${s.oneliner ? `<p class="hookline">${esc(s.oneliner)}</p>` : ''}<div class="chips">${(s.themes || []).map(k => `<span class="chip act">${esc(themeName(k))}</span>`).join('')}</div>
   ${compact ? `<details class="fu"><summary>Full story</summary><div>${['s', 't', 'a', 'r', 'l'].map(k => s[k] ? `<p><b>${'STARL'['starl'.indexOf(k)]}:</b> ${esc(s[k]).replace(/\n/g, '<br>')}</p>` : '').join('')}${s.probes ? `<p><b>Follow-ups:</b> ${esc(s.probes).replace(/\n/g, '<br>')}</p>` : ''}</div></details>` : ''}
   ${st.warn.length ? `<ul class="clean swarn">${st.warn.map(w => `<li>⚠️ ${w}</li>`).join('')}</ul>` : '<p class="small sok">✅ Passes the checks: numbers, "I", length, learning, themes.</p>'}
   ${compact ? '' : `<div class="row"><button class="ghost sedit">Edit</button><button class="ghost sdel">Delete</button></div>`}</article>`;
}
function wireBuilder(root) {
  const el = $('.builder', root); if (!el) return;
  let editing = null;
  const paint = () => {
    const S = stories();
    el.innerHTML = `<div class="row" style="margin-bottom:14px"><button class="snew">+ New story</button><button class="ghost smd">Export all as Markdown</button><button class="ghost sbak">Download backup (JSON)</button><label class="ghost btn sres" style="display:inline-flex;align-items:center;border:1.5px solid var(--ink);color:var(--ink);background:transparent">Restore backup<input type="file" accept="application/json" hidden></label></div>
     <p class="small muted">🔒 ${S.length} stor${S.length === 1 ? 'y' : 'ies'} saved only in this browser. Real names, employers and numbers stay on your machine; download a backup now and then.</p>
     <div class="sform"></div><div class="slist">${S.length ? S.map(s => storyCard(s)).join('') : '<p class="muted">No stories yet. Start with the three you are proudest of, then fill the gaps shown by the coverage grid in Lesson 05.</p>'}</div>`;
    if (editing) form(editing);
  };
  const form = s => {
    $('.sform', el).innerHTML = `<div class="callout"><h4>${s.id ? 'Edit story' : 'New story'}</h4>
     ${FIELDS.map(([k, label, ph, rows]) => `<label class="field"><b>${label}</b>${rows > 1 ? `<textarea class="fin" data-k="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(s[k] || '')}</textarea>` : `<input class="fin" data-k="${k}" placeholder="${esc(ph)}" value="${esc(s[k] || '')}">`}</label>`).join('')}
     <p style="margin:10px 0 4px"><b>Themes this story can answer</b> <span class="small muted">(2–4 is ideal)</span></p><div class="themepick">${BH_THEMES.map(t => `<label class="chk"><input type="checkbox" value="${t.k}"${(s.themes || []).includes(t.k) ? ' checked' : ''}> ${t.name}</label>`).join('')}</div>
     <div class="sliveck small"></div>
     <div class="row" style="margin-top:12px"><button class="ssave">Save story</button><button class="ghost scancel">Cancel</button></div></div>`;
    const live = () => { const cur = collect(s); const st = storyStats(cur); $('.sliveck', el).innerHTML = `≈ ${mmss(st.secs)} spoken · ${st.words} words${st.warn.length ? '<br>' + st.warn.map(w => '⚠️ ' + w).join('<br>') : '<br>✅ Looks complete.'}`; };
    $('.sform', el).oninput = live; $('.sform', el).onchange = live; live();
    $('.sform', el).scrollIntoView({block: 'start'});
  };
  const collect = base => { const s = Object.assign({}, base); $$('.sform [data-k]', el).forEach(x => s[x.dataset.k] = x.value.trim()); s.themes = $$('.themepick input', el).filter(x => x.checked).map(x => x.value); return s; };
  el.addEventListener('click', e => {
    if (e.target.closest('.snew')) { editing = {}; paint(); }
    else if (e.target.closest('.scancel')) { editing = null; paint(); }
    else if (e.target.closest('.ssave')) {
      const s = collect(editing); if (!s.title) { alert('Give the story a short title first.'); return; }
      const S = stories(); if (!s.id) { s.id = 'x' + Date.now().toString(36); s.created = today(); S.push(s); } else S[S.findIndex(x => x.id === s.id)] = s;
      s.updated = today(); store(K.stories, S); editing = null; paint();
    }
    else if (e.target.closest('.sedit')) { editing = stories().find(x => x.id === e.target.closest('.story').dataset.id); paint(); }
    else if (e.target.closest('.sdel')) { const id = e.target.closest('.story').dataset.id; if (confirm('Delete this story? This cannot be undone (unless you have a backup).')) { store(K.stories, stories().filter(x => x.id !== id)); paint(); } }
    else if (e.target.closest('.smd')) {
      const md = stories().map(s => `## ${s.title}\n\n> ${s.oneliner || ''}\n\n*Themes:* ${(s.themes || []).map(themeName).join(', ')}  \n*Context:* ${s.context || ''}\n\n**Situation.** ${s.s || ''}\n\n**Task.** ${s.t || ''}\n\n**Action.** ${s.a || ''}\n\n**Result.** ${s.r || ''}\n\n**Learning.** ${s.l || ''}\n\n**Follow-ups.**\n${s.probes || ''}\n`).join('\n---\n\n');
      download(`my-stories-${today()}.md`, `# My interview stories\n\n${md}`, 'text/markdown');
    }
    else if (e.target.closest('.sbak')) download(`behavioral-backup-${today()}.json`, JSON.stringify({stories: stories(), notes: load(K.notes, {}), mocks: load(K.mock, [])}, null, 1), 'application/json');
  });
  el.addEventListener('change', e => {
    const f = e.target.closest('.sres input'); if (!f || !f.files[0]) return;
    f.files[0].text().then(t => { try { const d = JSON.parse(t); if (!Array.isArray(d.stories)) throw 0; if (!confirm(`Restore ${d.stories.length} stories (replacing the ${stories().length} here)?`)) return; store(K.stories, d.stories); if (d.notes) store(K.notes, d.notes); if (d.mocks) store(K.mock, d.mocks); notes = load(K.notes, {}); paint(); } catch (x) { alert('That file is not a backup from this course.'); } });
  });
  paint();
}

/* ---------- coverage grid ---------- */
function wireCoverage(root) {
  const el = $('.coverage', root); if (!el) return;
  const S = stories();
  if (!S.length) { el.innerHTML = `<div class="callout warn"><h4>No stories yet</h4><p>Add stories in <a href="${BASE}06-Writing-and-Polishing-Stories/index.html#builder">the story builder</a> and tag their themes; this grid then shows which themes are covered and where the gaps are.</p></div>`; return; }
  const cnt = k => S.filter(s => (s.themes || []).includes(k)).length, good = BH_THEMES.filter(t => cnt(t.k) >= 2).length;
  el.innerHTML = `<p><b>${good} of ${BH_THEMES.length} themes</b> have at least two stories. ${good === BH_THEMES.length ? '✅ Full coverage.' : 'Aim for two per theme so you never reuse the same story twice in one interview.'}</p>
   <div class="scroll"><table class="covg"><thead><tr><th>Theme</th>${S.map((s, i) => `<th title="${esc(s.title)}">${i + 1}</th>`).join('')}<th>Total</th></tr></thead><tbody>${BH_THEMES.map(t => `<tr class="${cnt(t.k) === 0 ? 'gap0' : cnt(t.k) === 1 ? 'gap1' : ''}"><td><a href="${BASE}${themeDir(t.k)}/index.html">${t.name}</a></td>${S.map(s => `<td>${(s.themes || []).includes(t.k) ? '✓' : ''}</td>`).join('')}<td><b>${cnt(t.k)}</b></td></tr>`).join('')}</tbody></table></div>
   <ol class="small covkey">${S.map(s => `<li>${esc(s.title)}</li>`).join('')}</ol>`;
}

/* ---------- my stories for a theme ---------- */
function wireMyStories(root) {
  $$('.mystories', root).forEach(el => {
    const k = el.dataset.theme, S = stories().filter(s => (s.themes || []).includes(k));
    el.innerHTML = S.length ? S.map(s => storyCard(s, true)).join('') : `<div class="callout warn"><h4>No story tagged for this theme yet</h4><p>Open <a href="${BASE}06-Writing-and-Polishing-Stories/index.html#builder">the story builder</a>, write one using the anatomy above, and tag it "${esc(themeName(k))}". Then come back and tell it out loud with the timer.</p></div>`;
  });
}

/* ---------- answer timer ---------- */
function timerBlock() {
  return `<div class="atimer"><div class="row"><span class="big2 tclock">0:00</span><span class="tstage small"></span></div><div class="meter"><i class="tbar"></i></div>
   <div class="row" style="margin-top:10px"><button class="tgo">Start</button><button class="ghost treset">Reset</button><span class="small muted">Green up to 2:00 · amber to 2:30 · red past 3:00.</span></div></div>`;
}
function wireTimers(root) {
  $$('.atimer', root).forEach(el => {
    let t0 = 0, run = null, acc = 0;
    const paint = () => { const s = Math.floor(acc + (run ? (Date.now() - t0) / 1000 : 0)); $('.tclock', el).textContent = mmss(s);
      const st = s < 120 ? ['good', 'Good pace'] : s < 150 ? ['ok', 'Start landing the result'] : s < 180 ? ['warn', 'Wrap up now: result and learning'] : ['over', 'Too long: they stopped listening a while ago'];
      el.dataset.stage = st[0]; $('.tstage', el).textContent = st[1]; $('.tbar', el).style.width = Math.min(100, s / 180 * 100) + '%'; };
    el.addEventListener('click', e => {
      if (e.target.closest('.tgo')) { if (run) { acc += (Date.now() - t0) / 1000; clearInterval(run); run = null; $('.tgo', el).textContent = 'Resume'; } else { t0 = Date.now(); run = setInterval(paint, 250); $('.tgo', el).textContent = 'Pause'; } }
      if (e.target.closest('.treset')) { clearInterval(run); run = null; acc = 0; $('.tgo', el).textContent = 'Start'; paint(); }
    });
    paint();
  });
}

/* ---------- mock behavioural round ---------- */
const MRUB = [['Structure', 'Clear STAR-L, easy to follow'], ['Specific "I"', 'Your own actions, concrete details'], ['Impact', 'Result with numbers or clear outcome'], ['Reflection', 'Learning, trade-offs, what you\'d change']];
function bank() {
  const out = [];
  BH_DATA.forEach(L => { const m = metaOf(L.n); if (m.theme && L.wordings) L.wordings.forEach(q => out.push({q, theme: m.theme, probes: (L.probes || []).map(p => p[0])})); if (L.common) L.common.forEach(c => out.push({q: c.q, theme: 'common', probes: c.probes || []})); });
  return out;
}
function wireMock(root) {
  const el = $('.bmock', root); if (!el) return;
  const B = bank(); let deck = [], i = 0, scores = [], t0 = 0, timer = null;
  const hist = () => { const H = load(K.mock, []); return H.length ? table(['Date', 'Questions', 'Avg Structure', 'Avg "I"', 'Avg Impact', 'Avg Reflection'], H.slice().reverse().map(h => [h.d, h.n, ...h.avg.map(x => x.toFixed(1))])) : '<p class="muted">No rounds yet.</p>'; };
  const startScreen = () => { clearInterval(timer); el.innerHTML = `<div class="row"><label class="field" style="min-width:220px"><b>How many questions?</b><select class="mn"><option>4</option><option selected>6</option><option>8</option></select></label><label class="field" style="min-width:260px"><b>Focus</b><select class="mf"><option value="all">All themes (recommended)</option>${BH_THEMES.map(t => `<option value="${t.k}">${t.name}</option>`).join('')}<option value="common">The questions everyone gets</option></select></label><button class="mgo">Start the round</button></div><p class="small muted">${B.length} questions in the bank. Answer each out loud as if in the interview; the timer runs per answer.</p><h3>Your past rounds</h3>${hist()}`; };
  const show = () => {
    clearInterval(timer);
    if (i >= deck.length) {
      const avg = [0, 1, 2, 3].map(k => scores.reduce((a, s) => a + s[k], 0) / scores.length), H = load(K.mock, []);
      H.push({d: today(), n: deck.length, avg}); store(K.mock, H);
      const low = MRUB[avg.indexOf(Math.min(...avg))][0];
      el.innerHTML = `<div class="callout"><h4>Round complete ✅</h4><p>Averages: ${MRUB.map((r, k) => `${r[0]} <b>${avg[k].toFixed(1)}</b>`).join(' · ')}. Your weakest area this round: <b>${low}</b>. Work on that in your next three stories.</p></div><div class="row"><button class="mnew">Another round</button></div><h3>History</h3>${hist()}`; return;
    }
    const q = deck[i]; t0 = Date.now();
    el.innerHTML = `<p class="small muted">Question ${i + 1} of ${deck.length} · ${q.theme === 'common' ? 'Common question' : esc(themeName(q.theme))}</p><p class="mq">${q.q}</p>
     <div class="row"><span class="big2 mclock">0:00</span><span class="small muted mst"></span></div><div class="meter"><i class="mbar"></i></div>
     <div class="row" style="margin-top:10px"><button class="mdone">I've finished my answer</button></div><div class="mafter" hidden></div>`;
    timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('.mclock', el).textContent = mmss(s); $('.mbar', el).style.width = Math.min(100, s / 180 * 100) + '%'; $('.mbar', el).classList.toggle('over', s > 150); $('.mst', el).textContent = s < 120 ? 'good pace' : s < 150 ? 'land the result' : 'wrap up'; }, 250);
  };
  el.addEventListener('click', e => {
    if (e.target.closest('.mgo')) { const n = +$('.mn', el).value, f = $('.mf', el).value; const pool = B.filter(q => f === 'all' || q.theme === f); deck = pool.slice().sort(() => Math.random() - .5).slice(0, n); i = 0; scores = []; if (!deck.length) return; show(); }
    if (e.target.closest('.mdone')) {
      clearInterval(timer); const q = deck[i], secs = Math.floor((Date.now() - t0) / 1000), probes = q.probes.slice().sort(() => Math.random() - .5).slice(0, 2);
      $('.mdone', el).hidden = true; const a = $('.mafter', el); a.hidden = false;
      a.innerHTML = `<p class="small">You took <b>${mmss(secs)}</b>${secs > 180 ? ' (too long: aim for 2–2.5 min)' : secs < 60 ? ' (short: did you include actions and a result?)' : ''}.</p>
       ${probes.length ? `<div class="callout"><h4>The interviewer digs deeper: answer these out loud too</h4>${list(probes)}</div>` : ''}
       <h4>Score this answer (1 = weak, 4 = strong)</h4>${MRUB.map((r, k) => `<div class="rub"><b>${r[0]}</b> <span class="small muted">${r[1]}</span><div class="seg">${[1, 2, 3, 4].map(v => `<button class="ghost rsc" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
       <div class="row"><button class="mnext">Next question →</button></div>`;
      a._sc = [0, 0, 0, 0];
    }
    const r = e.target.closest('.rsc'); if (r) { const a = $('.mafter', el); a._sc[+r.dataset.k] = +r.dataset.v; $$(`.rsc[data-k="${r.dataset.k}"]`, a).forEach(x => x.classList.toggle('on', x === r)); }
    if (e.target.closest('.mnext')) { const a = $('.mafter', el); if (a._sc.includes(0)) { alert('Score all four areas first: honest scores are the point.'); return; } scores.push(a._sc); i++; show(); }
    if (e.target.closest('.mnew')) startScreen();
  });
  startScreen();
}
function loadOthers(done) {
  const have = new Set(BH_DATA.map(L => L.n)), need = BH_LESSONS.filter(l => !have.has(l.n)); let left = need.length; if (!left) return done();
  need.forEach(l => { const s = document.createElement('script'); s.src = BASE + l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); });
}

/* ---------- lesson page ---------- */
function lessonPage() {
  const L = BH_DATA[0], meta = metaOf(L.n), k = BH_LESSONS.indexOf(meta), prev = BH_LESSONS[k - 1], next = BH_LESSONS[k + 1];
  document.title = `Lesson ${L.n} · ${meta.t}`;
  const S = [], add = (id, nav, h, inner, part) => S.push([id, nav, `<div class="sh">${part ? `<p class="part">${part}</p>` : ''}<h2>${h}</h2></div>${inner}`]);
  if (meta.theme) {
    add('testing', 'Really testing', 'What they are really testing', `<div class="two"><div>${list(L.testing)}</div><div><div class="callout"><h4>📋 How it gets asked</h4>${list(L.wordings)}</div></div></div>`, 'Step 1');
    add('anatomy', 'Strong answer', 'Anatomy of a strong answer', table(['Part', 'What to put in it'], L.anatomy), 'Step 2');
    add('example', 'Weak vs strong', 'The same story, told weakly and strongly', `<p class="lead">${L.exampleIntro}</p>${example(L.example)}`, 'Step 3');
    add('probes', 'Follow-ups', 'Follow-ups they use to dig', `<p class="lead">Interviewers probe 2–3 levels deep to check the story is real and that the scope was yours. Prepare these for each of your stories.</p>${pairs(L.probes)}`, 'Step 4');
    add('flags', 'Red flags', 'Red flags for this theme', `<div class="redflag"><h5>🚩 Answers that hurt you</h5>${list(L.flags)}</div>`, 'Avoid');
    add('mine', 'Your stories', 'Your stories for this theme', `<p class="lead">Stories you've tagged with this theme in the builder. Pick one, start the timer, and tell it out loud.</p><div class="two"><div>${block({mystories: meta.theme})}</div><div>${timerBlock()}</div></div>`, 'Practise');
  }
  (L.sections || []).forEach(s => add(s.id, s.nav || s.h, s.h, `${s.lead ? `<p class="lead">${s.lead}</p>` : ''}${s.two ? `<div class="two"><div>${s.two[0].map(block).join('')}</div><div>${s.two[1].map(block).join('')}</div></div>` : ''}${(s.blocks || []).map(block).join('')}`, s.part));
  if (L.cards && L.cards.length) add('lock', 'Lock it in', 'Lock it in', `<p class="lead">Answer each out loud before opening it, then rate yourself.</p>${L.cards.map(c => `<div class="rcard"><details class="qa"><summary>${c.q}</summary><div><p>${c.a}</p></div></details>${rateBar(c.id)}</div>`).join('')}`, 'Remember');
  $('#page').innerHTML = topbar(L.n) + `
  <section class="band hero"><div class="wrap">
   <div class="herohead"><div><p class="part" style="color:inherit;opacity:.85">${BH_PARTS[meta.part]} · Lesson ${L.n} of ${BH_LESSONS.length}</p><h1>${meta.t}</h1><p class="lead">${L.lead}</p></div>
    <div class="box"><h4>🎯 Why it matters</h4><p>${L.why}</p></div></div>
   <div class="map"><div class="two even"><div class="analogy" style="margin:0"><h4>🏠 Everyday picture: ${L.an.t}</h4><p>${L.an.s}</p></div><div><div class="pov bigidea"><p class="povline">${L.big}</p></div></div></div>
    <nav class="jump" aria-label="Sections">${S.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('')}</nav></div>
  </div></section>
  ${S.map((s, i) => `<section class="band${i % 2 ? ' alt' : ''}" id="${s[0]}"><div class="wrap">${s[2]}</div></section>`).join('')}
  <section class="band"><div class="wrap"><div class="row">${prev ? `<a class="navbtn ghost" href="../${prev.dir}/index.html">← ${prev.n} ${esc(prev.t)}</a>` : ''}${next ? `<a class="navbtn" href="../${next.dir}/index.html">Next: ${next.n} ${esc(next.t)} →</a>` : `<a class="navbtn" href="../cheatsheet.html">Open the cheat sheet →</a>`}</div></div></section>` + footer();
  const root = $('#page');
  wireRates(root); wirePrompts(root); wireBuilder(root); wireCoverage(root); wireMyStories(root); wireTimers(root);
  if ($('.bmock', root)) loadOthers(() => wireMock(root));
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
}

/* ---------- home, review, cheat ---------- */
function items() {
  const cards = BH_DATA.slice().sort((a, b) => a.n.localeCompare(b.n)).flatMap(L => (L.cards || []).map(c => ({id: c.id, kind: 'card', q: c.q, a: c.a, L, href: `${metaOf(L.n).dir}/index.html#lock`})));
  const st = stories().map(s => ({id: 'st-' + s.id, kind: 'story', q: `Tell your story out loud in 2–2.5 minutes: "${esc(s.title)}"`, a: `<b>Hook:</b> ${esc(s.oneliner)}<br><b>Result:</b> ${esc(s.r)}<br><b>Learning:</b> ${esc(s.l)}<br><span class="small">Themes: ${(s.themes || []).map(themeName).join(', ')}</span>`, L: {n: '06'}, href: '06-Writing-and-Polishing-Stories/index.html#builder'}));
  return cards.concat(st);
}
function homePage() {
  const all = items(), due = all.filter(c => isDue(c.id)).length, S = stories(), cov = BH_THEMES.filter(t => S.filter(s => (s.themes || []).includes(t.k)).length >= 2).length;
  $('#tiles').innerHTML = ['A', 'B', 'C', 'D'].map(p => `<h3 class="parth">${BH_PARTS[p]}</h3><div class="tiles">${BH_LESSONS.filter(l => l.part === p).map(l => {
    const d = BH_DATA.find(x => x.n === l.n), ids = d ? (d.cards || []).map(c => c.id) : [], n = ids.length || 1, c = r => ids.filter(id => mem[id] && mem[id].r === r).length;
    const mine = l.theme ? S.filter(s => (s.themes || []).includes(l.theme)).length : null;
    return `<a class="lesson" href="${l.dir}/index.html"><span class="n">Lesson ${l.n}</span><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p><span class="meta">${mine !== null ? `${mine} of your stories · ` : ''}${ids.length} cards · ${c(3)} solid</span><div class="prog"><i class="g" style="width:${100 * c(3) / n}%"></i><i class="o" style="width:${100 * c(2) / n}%"></i><i class="r" style="width:${100 * c(1) / n}%"></i></div></a>`;
  }).join('')}</div>`).join('');
  $('#due').textContent = due ? `Review today (${due} due) →` : 'Review →';
  $('#stats').textContent = `${S.length} stories in your bank · ${cov} of ${BH_THEMES.length} themes covered twice · ${due} items due today`;
}
function reviewPage() {
  const all = items();
  const sets = {due: () => all.filter(c => isDue(c.id)).sort((a, b) => mem[a.id].due - mem[b.id].due), stories: () => all.filter(c => c.kind === 'story'), weak: () => all.filter(c => mem[c.id] && mem[c.id].r < 3), rand: () => all.filter(c => c.kind === 'card').sort(() => Math.random() - .5).slice(0, 8)};
  const label = {due: 'Due today', stories: 'My stories', weak: 'Shaky items', rand: '8 random cards'};
  let cur, deck = [], i = 0; const box = $('#deck');
  $('#modes').innerHTML = Object.keys(sets).map(k => `<button data-k="${k}">${label[k]} (<span>${sets[k]().length}</span>)</button>`).join('');
  const counts = () => $$('#modes button').forEach(b => { if (b.dataset.k !== 'rand') $('span', b).textContent = sets[b.dataset.k]().length; });
  function start(k) { cur = k; deck = sets[k](); i = 0; $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); show(); }
  function show() {
    $$('.atimer', box).forEach(() => {});
    if (!deck.length) { box.innerHTML = `<div class="fc"><p class="q">${cur === 'stories' ? 'No stories yet.' : cur === 'due' ? 'Nothing is due today. 🎉' : 'Nothing in this list yet.'}</p><p class="a">${cur === 'stories' ? 'Write stories in <a href="06-Writing-and-Polishing-Stories/index.html#builder">the builder</a>; they appear here for timed practice.' : 'Rate cards and stories; they come back after 1, 3, 7, 14 and 30 days.'}</p></div>`; return; }
    if (i >= deck.length) { box.innerHTML = `<div class="fc"><p class="q">Done: ${deck.length} item${deck.length === 1 ? '' : 's'}. ✅</p><div class="row"><button class="ghost" id="again">Go again</button></div></div>`; $('#again').onclick = () => start(cur); return; }
    const c = deck[i], m = mem[c.id];
    box.innerHTML = `<div class="fc"><p class="small muted">${i + 1} of ${deck.length} · ${m ? 'last: ' + LABELS[c.kind][m.r - 1] : 'new'}</p><p class="q">${c.q}</p>
     ${c.kind === 'story' ? timerBlock() : '<p class="a">Answer out loud first, then reveal.</p>'}
     <div class="row"><button id="reveal">${c.kind === 'story' ? 'Show my notes' : 'Show the answer'}</button><a class="small" href="${c.href}">Open in the course</a></div>
     <div id="ans" hidden><div class="say30"><h5>${c.kind === 'story' ? 'Your notes' : 'Answer'}</h5><p>${c.a}</p></div></div>${rateBar(c.id, c.kind)}</div>`;
    wireTimers(box);
    $('#reveal').onclick = () => { $('#ans').hidden = false; $('#reveal').hidden = true; };
  }
  wireRates(box, () => { counts(); setTimeout(() => { i++; show(); }, 350); });
  $('#modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(b.dataset.k); });
  start(sets.due().length ? 'due' : stories().length ? 'stories' : 'rand');
}
function cheatPage() {
  const sorted = BH_DATA.slice().sort((a, b) => a.n.localeCompare(b.n));
  $('#cheatA').innerHTML = sorted.filter(L => L.cheat).map(L => `<h3>${L.cheat.t}</h3>${L.cheat.steps ? `<ol class="steps">${L.cheat.steps.map(s => `<li><b>${s[0]}</b> · ${s[1]}</li>`).join('')}</ol>` : ''}${L.cheat.list ? list(L.cheat.list) : ''}`).join('');
  const S = stories();
  $('#cheatB').innerHTML = sorted.filter(L => metaOf(L.n).theme).map(L => { const m = metaOf(L.n), mine = S.filter(s => (s.themes || []).includes(m.theme)); return `<article class="cheatcard"><h3><a href="${m.dir}/index.html">${m.n} · ${esc(m.t)}</a></h3><p class="small"><b>Core idea:</b> ${L.big}</p><p class="small"><b>They test:</b> ${L.testing.slice(0, 2).join(' · ')}</p><p class="small"><b>Expect:</b> ${L.probes.slice(0, 3).map(p => p[0]).join(' · ')}</p><p class="small"><b>My stories:</b> ${mine.length ? mine.map(s => esc(s.title)).join(' · ') : '<span class="muted">none yet</span>'}</p></article>`; }).join('');
}
function loadAll(done) { let left = BH_LESSONS.length; BH_LESSONS.forEach(l => { const s = document.createElement('script'); s.src = l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); }); }

if (MODE === 'lesson') lessonPage();
else loadAll(MODE === 'home' ? homePage : MODE === 'review' ? reviewPage : cheatPage);
})();
