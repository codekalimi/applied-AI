/* Course 11 · System Design Thinking and Patterns: one engine for every page.
   <body data-mode="home|lesson|review|map">. Lesson data files call SDT_DATA.push({...}).
   Ratings live in localStorage "sdt-v1" {id: {r, box, due, at}}; drill notes in "sdt-notes" {id: text}.
   Content strings are written for this course and may contain simple inline HTML. */
(function () {
'use strict';
const MODE = document.body.dataset.mode;
const BASE = MODE === 'lesson' ? '../' : '';
const KEY = 'sdt-v1', NKEY = 'sdt-notes', DAY = 86400000, GAPS = [1, 3, 7, 14, 30];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const load = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let mem = load(KEY), notes = load(NKEY);

/* ---------- spaced repetition ---------- */
function rate(id, r) {
  const old = mem[id];
  const box = r === 1 ? 0 : r === 2 ? 1 : old ? Math.min(old.box + 1, GAPS.length - 1) : 2;
  mem[id] = {r, box, due: Date.now() + GAPS[box] * DAY, at: Date.now()};
  store(KEY, mem); return mem[id];
}
const isDue = id => mem[id] && mem[id].due <= Date.now();
const whenText = m => { if (!m) return 'Not rated yet'; const d = Math.round((m.due - Date.now()) / DAY); return d <= 0 ? 'Due for review now' : `Next review in ${d} day${d === 1 ? '' : 's'}`; };
const RNAME = {1: "Didn't know", 2: 'Shaky', 3: 'Got it'};
const rateBar = id => { const m = mem[id]; return `<div class="rate" data-id="${id}"><span class="small"><b>Say it out loud, then rate:</b></span>
  <button class="rb ghost r${m && m.r === 1 ? ' on' : ''}" data-r="1">Didn't know</button><button class="rb ghost o${m && m.r === 2 ? ' on' : ''}" data-r="2">Shaky</button><button class="rb ghost g${m && m.r === 3 ? ' on' : ''}" data-r="3">Got it</button>
  <span class="small muted due">${whenText(m)}</span></div>`; };
function wireRates(root, after) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.rate .rb'); if (!b) return;
    const box = b.closest('.rate'), id = box.dataset.id, m = rate(id, +b.dataset.r);
    $$('.rb', box).forEach(x => x.classList.toggle('on', x === b)); $('.due', box).textContent = whenText(m);
    if (after) after(id, m);
  });
}

/* ---------- shared bits ---------- */
const metaOf = n => SDT_LESSONS.find(l => l.n === n);
function topbar(on) {
  return `<header class="top"><div class="wrap"><a class="brand" href="${BASE}index.html" style="text-decoration:none">System Design Thinking</a>
  <nav class="nav" aria-label="Lessons">${SDT_LESSONS.map(l => `<a href="${BASE}${l.dir}/index.html"${on === l.n ? ' class="on" aria-current="page"' : ''} title="${esc(l.t)}">${l.n}</a>`).join('')}<a href="${BASE}review.html"${on === 'review' ? ' class="on"' : ''}>Review</a><a href="${BASE}pattern-map.html"${on === 'map' ? ' class="on"' : ''}>Pattern map</a></nav></div></header>`;
}
const footer = () => `<footer class="band"><div class="wrap small">Course 11 of the study site, written for this course. It builds on <a href="${BASE}../system-design/index.html">Course 10 (System Design Concepts)</a>, which has the concept cards this course links to. Patterns and numbers checked against the Hello Interview "System Design in a Hurry" material, Kleppmann's <i>Designing Data-Intensive Applications</i> and official documentation. The points of view are defaults to argue from, not rules. Ratings and notes are saved only in this browser. <a href="${BASE}../index.html">All courses</a></div></footer>`;
const flow = f => !f ? '' : `<div class="flowbox">${f.map((s, i) => (i ? '<span class="a" aria-hidden="true">→</span>' : '') + `<span class="n${s.startsWith('*') ? ' o' : ''}">${s.replace(/^\*/, '')}</span>`).join('')}</div>`;
const list = (a, cls = 'clean') => `<ul class="${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const pairs = a => a.map(r => `<details class="fu"><summary>${r[0]}</summary><div><p>${r[1]}</p></div></details>`).join('');
const table = (cols, rows, cls = '') => `<div class="scroll"><table class="stack ${cls}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(cols[i].replace(/<[^>]+>/g, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function progress(ids) {
  const n = ids.length || 1, c = k => ids.filter(id => mem[id] && mem[id].r === k).length, w = k => (100 * c(k) / n).toFixed(1) + '%';
  return {html: `<div class="prog"><i class="g" style="width:${w(3)}"></i><i class="o" style="width:${w(2)}"></i><i class="r" style="width:${w(1)}"></i></div>`, text: `${ids.length} recall cards · ${c(3)} got it · ${c(2)} shaky · ${c(1)} didn't know`};
}
const cardIds = L => (L.cards || []).map(c => c.id).concat((L.drills || []).map(d => d.id));

/* ---------- blocks used by free-form sections ---------- */
function block(b) {
  if (b.html) return b.html;
  if (b.say) return `<div class="say30"><h5>🎤 Say it like this</h5><p>${b.say}</p></div>`;
  if (b.analogy) return `<div class="analogy"><h4>🏠 ${b.analogy.t}</h4><p>${b.analogy.s}</p></div>`;
  if (b.table) return table(b.table.cols, b.table.rows, b.table.cls || '');
  if (b.pairs) return (b.title ? `<h3>${b.title}</h3>` : '') + pairs(b.pairs);
  if (b.steps) return `<ol class="steps">${b.steps.map(s => `<li><b>${s[0]}</b>${s[1] ? ` · ${s[1]}` : ''}</li>`).join('')}</ol>`;
  if (b.grid) return `<div class="grid${b.cols || 2}">${b.grid.map(g => `<div class="card ${g[2] || ''}"><h4>${g[0]}</h4><p>${g[1]}</p></div>`).join('')}</div>`;
  if (b.flow) return flow(b.flow);
  if (b.list) return list(b.list);
  if (b.tree) return treeBox(b.tree, b.id);
  return '';
}
function section(s, alt) {
  return `<section class="band${alt ? ' alt' : ''}" id="${s.id}"><div class="wrap"><div class="sh">${s.part ? `<p class="part">${s.part}</p>` : ''}<h2>${s.h}</h2>${s.lead ? `<p class="lead">${s.lead}</p>` : ''}</div>
   ${s.two ? `<div class="two"><div>${s.two[0].map(block).join('')}</div><div>${s.two[1].map(block).join('')}</div></div>` : ''}${(s.blocks || []).map(block).join('')}</div></section>`;
}

/* ---------- decision tree widget ---------- */
const TREES = {};
function treeBox(t, id) { TREES[id] = t; return `<div class="tree demo" data-tree="${id}" aria-live="polite"></div>`; }
function paintTree(el, path) {
  const t = TREES[el.dataset.tree]; let key = t.start; const crumbs = [];
  for (const i of path) { const o = t.nodes[key].o[i]; crumbs.push(`<li><span class="muted">${t.nodes[key].q}</span> <b>${o[0]}</b></li>`); key = o[1]; }
  let body;
  if (key.startsWith('=')) {
    const r = t.results[key.slice(1)];
    body = `<div class="tres"><p class="part">Use this</p><h3 style="margin:0 0 8px">${r.t}</h3><p>${r.d}</p></div><button class="ghost" data-act="reset">Start again</button>`;
  } else {
    const nd = t.nodes[key];
    body = `<p class="tq">${nd.q}</p><div class="topts">${nd.o.map((o, i) => `<button class="ghost" data-i="${i}">${o[0]}</button>`).join('')}</div>${path.length ? '<button class="linkish" data-act="back">← Back</button>' : ''}`;
  }
  el.innerHTML = `<h4>🧭 Pick the right variant <span class="small muted">answer, and it narrows down</span></h4>${crumbs.length ? `<ol class="crumbs">${crumbs.join('')}</ol>` : ''}${body}`;
  el._path = path;
}
function wireTrees(root) {
  $$('.tree', root).forEach(el => paintTree(el, []));
  root.addEventListener('click', e => {
    const el = e.target.closest('.tree'); if (!el) return; const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'reset') paintTree(el, []);
    else if (b.dataset.act === 'back') paintTree(el, el._path.slice(0, -1));
    else if (b.dataset.i != null) paintTree(el, el._path.concat(+b.dataset.i));
  });
}

/* ---------- lesson page ---------- */
function lessonPage() {
  const L = SDT_DATA[0], meta = metaOf(L.n), k = SDT_LESSONS.indexOf(meta), prev = SDT_LESSONS[k - 1], next = SDT_LESSONS[k + 1];
  document.title = `Lesson ${L.n} · ${meta.t}`;
  const S = [];  /* [id, nav label, html] */
  const add = (id, nav, h, inner, part) => S.push([id, nav, `<div class="sh">${part ? `<p class="part">${part}</p>` : ''}<h2>${h}</h2></div>${inner}`]);
  if (L.naive) add('naive', 'Naive try', 'The naive first try, and why it breaks',
    `<div class="two"><div><p>${L.naive.d}</p>${flow(L.naive.flow)}</div><div class="card bad"><h4>Where it breaks</h4>${list(L.naive.breaks)}</div></div>`, 'Step 1');
  if (L.evo) add('evolve', 'Evolution', 'How it evolves, one forced step at a time',
    `<p class="lead">Each step is added only when a number or a requirement forces it. Say the trigger out loud in the interview: that's what shows judgement.</p><ol class="evo">${L.evo.map(s => `<li><div class="ev"><span class="vv">${s.v}</span><div><h3>${s.t}</h3><p class="trig">Add it when: ${s.when}</p><p>${s.d}</p>${flow(s.flow)}</div></div></li>`).join('')}</ol>`, 'Step 2');
  if (L.tree) add('tree', 'Decision tree', 'Pick your variant', `<p class="lead">Answer the questions the way the interviewer's requirements answer them. The tree is the thinking you should do out loud.</p>${treeBox(L.tree, 'main')}`, 'Step 3');
  if (L.pov) add('pov', 'Point of view', 'My point of view',
    `<div class="pov"><p class="povline">${L.pov.line}</p></div><div class="two"><div><div class="say30"><h5>🎤 Say it like this</h5><p>${L.pov.say}</p></div></div><div><h3 style="margin-top:0">I change my mind when…</h3>${table(['If', 'Then'], L.pov.deviate)}</div></div>`, 'Step 4');
  if (L.seen) add('seen', 'Where it shows up', 'Where you\'ll see it', table(['System', 'How the pattern appears'], L.seen), 'Recognise it');
  if (L.fails) add('fails', 'How it fails', 'How it fails, and the fix', table(['What goes wrong', 'Fix'], L.fails, 'failtab'), 'Production reality');
  if (L.push) add('push', 'Pushback', 'What interviewers push on', `<p class="lead">Try answering each out loud before opening it.</p>${pairs(L.push)}`, 'Under pressure');
  (L.sections || []).forEach(s => S.push([s.id, s.nav || s.h, section(s).replace(/^<section[^>]*><div class="wrap">/, '').replace(/<\/div><\/section>$/, '')]));
  if (L.drills) add('drills', 'Drills', 'The drills', `<p class="lead">For each prompt: write down the patterns you'd use and your point of view in two lines (it saves in this browser), then open the worked answer and compare. Do them against a 5-minute timer.</p>${L.drills.map((d, i) => drill(d, i)).join('')}`, 'Practice');
  const links = (L.links || []).filter(id => SD10[id]).map(id => `<a href="../../system-design/${SD10[id][0]}/index.html#${id}">${SD10[id][1]}</a>`).join('');
  if (L.cards && L.cards.length) add('lock', 'Lock it in', 'Lock it in', `<p class="lead">Answer each out loud before opening it, then rate yourself. These come back on the Review page.</p>${L.cards.map(c => `<div class="rcard"><details class="qa"><summary>${c.q}</summary><div><p>${c.a}</p></div></details>${rateBar(c.id)}</div>`).join('')}${links ? `<div class="learn"><h5>Basics behind this lesson (Course 10 concept cards)</h5><div class="links">${links}</div></div>` : ''}`, 'Remember');

  const heroRight = `<div class="analogy" style="margin:0"><h4>🏠 Everyday picture: ${L.an.t}</h4><p>${L.an.s}</p></div>`;
  const sig = L.signals ? `<div class="sig"><h4>👂 You'll hear this in the question</h4><div class="chips">${L.signals.map(s => `<span class="chip act">${s}</span>`).join('')}</div>${L.notsig ? `<p class="small muted" style="margin:10px 0 0"><b>Not this pattern if:</b> ${L.notsig.join(' · ')}</p>` : ''}</div>` : '';
  $('#page').innerHTML = topbar(L.n) + `
  <section class="band hero"><div class="wrap">
   <div class="herohead"><div><p class="part" style="color:inherit;opacity:.85">${SDT_PARTS[meta.part]} · Lesson ${L.n} of ${SDT_LESSONS.length}</p><h1>${meta.t}</h1><p class="lead">${L.lead}</p></div>
    <div class="box"><h4>🍱 DabbaGo architecture review</h4><p>${L.story}</p></div></div>
   <div class="map"><div class="two even">${heroRight}<div>${sig || (L.big ? `<div class="pov bigidea"><p class="povline">${L.big}</p></div>` : '')}</div></div>
    <nav class="jump" aria-label="Sections">${S.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('')}</nav></div>
  </div></section>
  ${S.map((s, i) => `<section class="band${i % 2 ? ' alt' : ''}" id="${s[0]}"><div class="wrap">${s[2]}</div></section>`).join('')}
  <section class="band"><div class="wrap"><div class="row">${prev ? `<a class="navbtn ghost" href="../${prev.dir}/index.html">← ${prev.n} ${esc(prev.t)}</a>` : ''}${next ? `<a class="navbtn" href="../${next.dir}/index.html">Next: ${next.n} ${esc(next.t)} →</a>` : `<a class="navbtn" href="../pattern-map.html">Open the pattern map →</a>`}</div></div></section>` + footer();
  wireTrees($('#page')); wireRates($('#page')); wireDrills($('#page'));
}

/* ---------- drills ---------- */
function drill(d, i) {
  return `<article class="drill" id="${d.id}"><p class="part">Drill ${i + 1}</p><h3>${d.p}</h3>
   <label class="field"><b>Your patterns and point of view</b><textarea class="fin note" data-id="${d.id}" rows="3" placeholder="Patterns: … / My POV: …">${esc(notes[d.id] || '')}</textarea></label>
   <details class="fu"><summary>Hint</summary><div><p>${d.hint}</p></div></details>
   <details class="fu ans"><summary>Worked answer</summary><div>
    <p><b>Patterns:</b> ${d.pats.map(p => `<span class="tag">${p}</span>`).join('')}</p>
    <div class="pov small-pov"><p class="povline">${d.pov}</p></div>
    <ol class="steps">${d.answer.map(s => `<li>${s}</li>`).join('')}</ol>
    <div class="redflag"><h5>🚩 The trap</h5><p>${d.trap}</p></div></div></details>
   ${rateBar(d.id)}</article>`;
}
function wireDrills(root) {
  root.addEventListener('input', e => { const t = e.target.closest('textarea.note'); if (!t) return; notes[t.dataset.id] = t.value; store(NKEY, notes); });
}

/* ---------- loading all lessons ---------- */
function loadAll(done) {
  let left = SDT_LESSONS.length;
  SDT_LESSONS.forEach(l => { const s = document.createElement('script'); s.src = l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); });
}
function allCards() {
  return SDT_DATA.slice().sort((a, b) => a.n.localeCompare(b.n)).flatMap(L => (L.cards || []).map(c => ({id: c.id, q: c.q, a: c.a, L}))
    .concat((L.drills || []).map(d => ({id: d.id, q: d.p, a: `<b>Patterns:</b> ${d.pats.join(', ')}.<br><b>Point of view:</b> ${d.pov}`, L}))));
}

/* ---------- home ---------- */
function homePage() {
  const all = allCards(), due = all.filter(c => isDue(c.id)).length;
  $('#tiles').innerHTML = ['A', 'B', 'C'].map(p => `<h3 class="parth">${SDT_PARTS[p]}</h3><div class="tiles">${SDT_LESSONS.filter(l => l.part === p).map(l => {
    const d = SDT_DATA.find(x => x.n === l.n), pr = progress(d ? cardIds(d) : []);
    return `<a class="lesson" href="${l.dir}/index.html"><span class="n">Lesson ${l.n}</span><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p><span class="meta">${pr.text}</span>${pr.html}</a>`;
  }).join('')}</div>`).join('');
  $('#due').textContent = due ? `Review today (${due} due) →` : 'Review →';
  $('#stats').textContent = `${all.length} recall cards and drills · ${all.filter(c => mem[c.id]).length} rated · ${due} due today`;
}

/* ---------- review ---------- */
function reviewPage() {
  const all = allCards();
  const sets = {due: () => all.filter(c => isDue(c.id)).sort((a, b) => mem[a.id].due - mem[b.id].due), weak: () => all.filter(c => mem[c.id] && mem[c.id].r < 3),
    drill: () => all.slice().sort(() => Math.random() - .5).slice(0, 5), fresh: () => all.filter(c => !mem[c.id])};
  const label = {due: 'Due today', weak: "All shaky + didn't know", drill: '5 random', fresh: 'Not rated yet'};
  let cur, deck = [], i = 0; const box = $('#deck');
  $('#modes').innerHTML = Object.keys(sets).map(k => `<button data-k="${k}">${label[k]} (<span>${sets[k]().length}</span>)</button>`).join('');
  const counts = () => $$('#modes button').forEach(b => { if (b.dataset.k !== 'drill') $('span', b).textContent = sets[b.dataset.k]().length; });
  function start(k) { cur = k; deck = sets[k](); i = 0; $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); show(); }
  function show() {
    if (!deck.length) { box.innerHTML = `<div class="fc"><p class="q">${cur === 'due' ? 'Nothing is due today. 🎉' : 'Nothing in this list.'}</p><p class="a">Rate cards on the lesson pages; they come back after 1, 3, 7, 14 and 30 days.</p></div>`; return; }
    if (i >= deck.length) { box.innerHTML = `<div class="fc"><p class="q">Done: ${deck.length} card${deck.length === 1 ? '' : 's'}. ✅</p><div class="row"><button class="ghost" id="again">Go again</button></div></div>`; $('#again').onclick = () => start(cur); return; }
    const c = deck[i], m = mem[c.id], dir = metaOf(c.L.n).dir;
    box.innerHTML = `<div class="fc"><p class="small muted">Card ${i + 1} of ${deck.length} · Lesson ${c.L.n} · ${m ? 'last rating: ' + RNAME[m.r] : 'new'}</p><p class="q">${c.q}</p>
     <p class="a">Answer out loud first: the pattern, your default, and when you'd change your mind.</p>
     <div class="row"><button id="reveal">Show the answer</button><a class="small" href="${dir}/index.html#${c.id.startsWith('d') ? c.id : 'lock'}">Open the lesson</a></div>
     <div id="ans" hidden><div class="say30"><h5>Answer</h5><p>${c.a}</p></div>${rateBar(c.id)}</div></div>`;
    $('#reveal').onclick = () => { $('#ans').hidden = false; $('#reveal').hidden = true; };
  }
  wireRates(box, () => { counts(); setTimeout(() => { i++; show(); }, 350); });
  $('#modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(b.dataset.k); });
  start(sets.due().length ? 'due' : sets.fresh().length === all.length ? 'fresh' : 'weak');
}

/* ---------- pattern map ---------- */
function mapPage() {
  const sorted = SDT_DATA.slice().sort((a, b) => a.n.localeCompare(b.n));
  const pats = sorted.filter(L => L.pov && L.signals);
  $('#pmap').innerHTML = table(['Pattern', "You'll hear", 'My default', 'Change my mind when'], pats.map(L => {
    const m = metaOf(L.n); return [`<a href="${m.dir}/index.html"><b>${m.t}</b></a><br><span class="small muted">${L.an.t}</span>`, L.signals.slice(0, 4).join('<br>'), L.pov.line, L.pov.deviate.slice(0, 2).map(d => `${d[0]} → ${d[1]}`).join('<br><br>')];
  }), 'cheat');
  const thinking = sorted.filter(L => !L.pov && (L.cards || []).length);
  $('#principles').innerHTML = thinking.map(L => { const m = metaOf(L.n); return `<h3><a href="${m.dir}/index.html">${m.n} · ${esc(m.t)}</a></h3>${list((L.cards || []).map(c => `<b>${c.q}</b> ${c.a}`))}`; }).join('');
}

if (MODE === 'lesson') lessonPage();
else loadAll(MODE === 'home' ? homePage : MODE === 'review' ? reviewPage : mapPage);
})();
