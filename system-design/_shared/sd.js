/* Course 10 · System Design Concepts: one engine for every page.
   <body data-mode="home|lesson|review|cheat">. Lesson data files call SD_DATA.push({...}).
   Ratings and review dates live in localStorage under "sdc-v1": {conceptId: {r, box, due, at}}.
   Content strings are written for this course and may contain simple inline HTML (<b>, <code>, <i>). */
(function () {
'use strict';
window.SD_DATA = window.SD_DATA || [];
const MODE = document.body.dataset.mode;
const BASE = MODE === 'lesson' ? '../' : '';
const KEY = 'sdc-v1';
const DAY = 86400000;
const GAPS = [1, 3, 7, 14, 30];               /* days until the next review, by box */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- memory (spaced repetition) ---------- */
let mem = {};
try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
function rate(id, r) {
  const old = mem[id];
  let box;
  if (r === 1) box = 0;
  else if (r === 2) box = 1;
  else box = old ? Math.min(old.box + 1, GAPS.length - 1) : 2;   /* first "Got it" → 7 days; then one step up each time */
  mem[id] = {r, box, due: Date.now() + GAPS[box] * DAY, at: Date.now()};
  save();
  return mem[id];
}
const isDue = id => mem[id] && mem[id].due <= Date.now();
const whenText = m => {
  if (!m) return 'Not rated yet';
  const d = Math.round((m.due - Date.now()) / DAY);
  return d <= 0 ? 'Due for review now' : `Next review in ${d} day${d === 1 ? '' : 's'}`;
};
const RNAME = {1: "Didn't know", 2: 'Shaky', 3: 'Got it'};
const rateBar = (id) => {
  const m = mem[id];
  return `<div class="rate" data-id="${id}"><span class="small"><b>Close the page, say it out loud, then rate:</b></span>
   <button class="rb ghost r${m && m.r === 1 ? ' on' : ''}" data-r="1">Didn't know</button>
   <button class="rb ghost o${m && m.r === 2 ? ' on' : ''}" data-r="2">Shaky</button>
   <button class="rb ghost g${m && m.r === 3 ? ' on' : ''}" data-r="3">Got it</button>
   <span class="small muted due">${whenText(m)}</span></div>`;
};
function wireRates(root, after) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.rate .rb'); if (!b) return;
    const box = b.closest('.rate'), id = box.dataset.id, m = rate(id, +b.dataset.r);
    $$('.rb', box).forEach(x => x.classList.toggle('on', x === b));
    $('.due', box).textContent = whenText(m);
    if (after) after(id, m);
  });
}

/* ---------- shared pieces ---------- */
const lessonOf = id => SD_DATA.find(l => l.cs.some(c => c.id === id));
const allConcepts = () => SD_DATA.slice().sort((a, b) => a.n.localeCompare(b.n)).flatMap(l => l.cs.map(c => Object.assign({lesson: l}, c)));
function topbar(on) {
  const items = SD_LESSONS.map(l => `<a href="${BASE}${l.dir}/index.html"${on === l.n ? ' class="on" aria-current="page"' : ''} title="${esc(l.t)}">${l.n}</a>`).join('');
  return `<header class="top"><div class="wrap"><a class="brand" href="${BASE}index.html" style="text-decoration:none">System Design Concepts</a>
   <nav class="nav" aria-label="Lessons">${items}<a href="${BASE}review.html"${on === 'review' ? ' class="on"' : ''}>Review</a><a href="${BASE}cheatsheet.html"${on === 'cheat' ? ' class="on"' : ''}>Cheat sheet</a></nav></div></header>`;
}
const footer = () => `<footer class="band"><div class="wrap small">Course 10 of the study site. Written for this course in plain English; facts and numbers checked against the Hello Interview "System Design in a Hurry" material, official documentation (PostgreSQL, Redis, Kafka, DynamoDB, Cassandra, Elasticsearch, ZooKeeper) and Kleppmann's <i>Designing Data-Intensive Applications</i>. Hardware and latency numbers are typical 2025 values for well-tuned systems: use them to reason, not as limits. Your ratings are saved only in this browser. <a href="${BASE}../index.html">All courses</a></div></footer>`;
const flow = f => !f ? '' : `<div class="flowbox" aria-label="Flow">${f.map((s, i) => (i ? '<span class="a" aria-hidden="true">→</span>' : '') + `<span class="n${s.startsWith('*') ? ' o' : ''}">${s.replace(/^\*/, '')}</span>`).join('')}</div>`;
function progress(cs) {
  const n = cs.length || 1, c = k => cs.filter(x => mem[x.id] && mem[x.id].r === k).length, w = k => (100 * c(k) / n).toFixed(1) + '%';
  return {html: `<div class="prog"><i class="g" style="width:${w(3)}"></i><i class="o" style="width:${w(2)}"></i><i class="r" style="width:${w(1)}"></i></div>`,
    text: `${cs.length} concepts · ${c(3)} got it · ${c(2)} shaky · ${c(1)} didn't know`};
}

/* ---------- one concept ---------- */
function concept(c, i, n, alt) {
  const map = c.map ? `<table class="maptab"><thead><tr><th>In the story</th><th>In the system</th></tr></thead><tbody>${c.map.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table>` : '';
  const nums = c.nums && c.nums.length ? `<div class="nums"><h5>Numbers to quote</h5>${c.nums.map(r => `<p><b>${r[0]}:</b> ${r[1]}</p>`).join('')}</div>` : '';
  const fu = c.fu && c.fu.length ? `<h3>Follow-ups they ask</h3>${c.fu.map(r => `<details class="fu"><summary>${r[0]}</summary><div><p>${r[1]}</p></div></details>`).join('')}` : '';
  const used = c.used && c.used.length ? `<p class="usedin"><span class="small muted">Shows up in:</span> ${c.used.map(u => `<span class="tag">${u}</span>`).join('')}</p>` : '';
  return `<section class="band${alt ? ' alt' : ''} concept" id="${c.id}"><div class="wrap">
   <div class="sh"><p class="part">Concept ${i + 1} of ${n}</p><h2>${c.name}</h2><p class="hook">${c.hook}</p></div>
   <div class="two">
    <div>
     <div class="analogy"><h4>🏠 Daily life: ${c.an.t}</h4><p>${c.an.s}</p></div>
     ${map}${flow(c.flow)}
    </div>
    <div>
     <div class="say30"><h5>🎤 Say this in the interview (30–45 seconds)</h5><p>${c.say}</p></div>
     <div class="grid2 ua"><div class="card good"><h4>Use it when</h4><ul class="clean">${c.use.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="card bad"><h4>Avoid or be careful when</h4><ul class="clean">${c.avoid.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
     ${nums}
    </div>
   </div>
   ${fu}
   <div class="redflag"><h5>🚩 Red-flag answer (this fails you)</h5><p>${c.bad}</p></div>
   ${used}
   ${rateBar(c.id)}
  </div></section>`;
}

/* ---------- lesson page ---------- */
function lessonPage() {
  const L = SD_DATA[0], meta = SD_LESSONS.find(x => x.n === L.n), k = SD_LESSONS.indexOf(meta);
  const prev = SD_LESSONS[k - 1], next = SD_LESSONS[k + 1];
  document.title = `Lesson ${L.n} · ${meta.t}`;
  const tiles = L.cs.map((c, i) => `<a class="st" href="#${c.id}" data-id="${c.id}"><i></i><b>${i + 1}. ${c.name}</b><span>${c.an.t}</span></a>`).join('');
  const tests = L.cs.map(c => `<details class="qa"><summary>${c.test[0]}</summary><div><p>${c.test[1]}</p><p class="small"><a href="#${c.id}">Back to ${c.name} ↑</a></p></div></details>`).join('');
  $('#page').innerHTML = topbar(L.n) + `
  <section class="band hero"><div class="wrap">
   <div class="herohead"><div><p class="part" style="color:inherit;opacity:.85">Lesson ${L.n} of ${SD_LESSONS.length}</p><h1>${meta.t}</h1><p class="lead">${L.lead}</p></div>
    <div class="box"><h4>🍱 DabbaGo this week</h4><p>${L.story}</p></div></div>
   <div class="map"><div class="maptitle"><h3 style="margin:0">Concepts in this lesson</h3><span class="small muted" id="lprog"></span></div>
    <div class="stations">${tiles}</div>
    <div class="maplegend"><span><em>Dot colour</em> = your last rating: green got it, orange shaky, red didn't know, grey not rated.</span></div></div>
  </div></section>
  ${L.cs.map((c, i) => concept(c, i, L.cs.length, i % 2 === 1)).join('')}
  <section class="band alt" id="test"><div class="wrap">
   <div class="sh"><p class="part">Before you leave</p><h2>Test yourself</h2><p class="lead">Answer each one out loud before opening it. If you hesitate, rate that concept Shaky so it comes back.</p></div>
   <div class="two"><div>${tests}</div>
    <div><div class="analogy"><h4>✏️ Draw it from memory</h4><p>${L.draw}</p></div>
     <div class="say"><h4>Tomorrow morning</h4><p>Open <a href="../review.html">Review</a> first. Ten minutes on due cards beats an hour of re-reading.</p></div></div></div>
   <div class="row" style="margin-top:22px">${prev ? `<a class="btn ghost" style="display:inline-flex;align-items:center;text-decoration:none;color:var(--ink);background:transparent" href="../${prev.dir}/index.html">← Lesson ${prev.n}</a>` : ''}${next ? `<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="../${next.dir}/index.html">Lesson ${next.n}: ${esc(next.t)} →</a>` : `<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="../cheatsheet.html">Open the cheat sheet →</a>`}</div>
  </div></section>` + footer();
  const paintMap = () => {
    $$('.st').forEach(t => { const m = mem[t.dataset.id]; t.dataset.r = m ? m.r : ''; });
    $('#lprog').textContent = progress(L.cs).text;
  };
  paintMap();
  wireRates($('#page'), paintMap);
}

/* ---------- load every lesson's data (home, review, cheat) ---------- */
function loadAll(done) {
  let left = SD_LESSONS.length;
  SD_LESSONS.forEach(l => { const s = document.createElement('script'); s.src = l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); });
}

/* ---------- home ---------- */
function homePage() {
  const all = allConcepts(), due = all.filter(c => isDue(c.id)).length, rated = all.filter(c => mem[c.id]).length;
  const tiles = SD_LESSONS.map(l => {
    const d = SD_DATA.find(x => x.n === l.n), cs = d ? d.cs : [], p = progress(cs);
    return `<a class="lesson" href="${l.dir}/index.html"><span class="n">Lesson ${l.n}</span><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p><span class="meta">${p.text}</span>${p.html}</a>`;
  }).join('');
  $('#tiles').innerHTML = tiles;
  $('#due').textContent = due ? `Review today (${due} due) →` : 'Review →';
  $('#stats').textContent = `${all.length} concepts in ${SD_LESSONS.length} lessons · ${rated} rated so far · ${due} due for review today`;
}

/* ---------- review ---------- */
function reviewPage() {
  const all = allConcepts();
  const sets = {
    due: () => all.filter(c => isDue(c.id)).sort((a, b) => mem[a.id].due - mem[b.id].due),
    weak: () => all.filter(c => mem[c.id] && mem[c.id].r < 3),
    drill: () => { const pool = all.filter(c => mem[c.id]).length >= 5 ? all.filter(c => mem[c.id]) : all; return pool.slice().sort(() => Math.random() - .5).slice(0, 5); },
    fresh: () => all.filter(c => !mem[c.id])
  };
  const label = {due: 'Due today', weak: 'All shaky + didn\'t know', drill: 'Sunday drill: 5 random', fresh: 'Not rated yet'};
  let cur = 'due', deck = [], i = 0;
  const box = $('#deck');
  $('#modes').innerHTML = Object.keys(sets).map(k => `<button data-k="${k}">${label[k]} (<span>${sets[k]().length}</span>)</button>`).join('');
  function start(k) {
    cur = k; deck = sets[k](); i = 0;
    $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    show();
  }
  function counts() { $$('#modes button').forEach(b => { if (b.dataset.k !== 'drill') $('span', b).textContent = sets[b.dataset.k]().length; }); }
  function show() {
    if (!deck.length) {
      box.innerHTML = `<div class="fc"><p class="q">${cur === 'due' ? 'Nothing is due today. 🎉' : 'Nothing in this list.'}</p><p class="a">${cur === 'due' ? 'Cards appear here 1, 3, 7, 14 and 30 days after you rate them. Learn a new lesson, or try the Sunday drill.' : 'Rate concepts on the lesson pages to fill this list.'}</p></div>`;
      return;
    }
    if (i >= deck.length) {
      box.innerHTML = `<div class="fc"><p class="q">Done: ${deck.length} card${deck.length === 1 ? '' : 's'}. ✅</p><p class="a">Come back tomorrow. Anything you marked Shaky or Didn't know will be back soon.</p><div class="row"><button class="ghost" id="again">Go again</button></div></div>`;
      $('#again').onclick = () => start(cur);
      return;
    }
    const c = deck[i], m = mem[c.id];
    box.innerHTML = `<div class="fc">
      <p class="small muted">Card ${i + 1} of ${deck.length} · Lesson ${c.lesson.n} · ${m ? 'last rating: ' + RNAME[m.r] : 'new'}</p>
      <p class="q">${c.name}</p>
      <p class="a">Explain it out loud in 30–45 seconds. Start with the daily-life picture, then the system, then one trade-off.</p>
      <div class="row"><button id="reveal">Show the answer</button><a class="small" href="${c.lesson.dir || SD_LESSONS.find(l => l.n === c.lesson.n).dir}/index.html#${c.id}">Open the full card</a></div>
      <div id="ans" hidden>
       <div class="analogy"><h4>🏠 ${c.an.t}</h4><p>${c.hook}</p></div>
       <div class="say30"><h5>🎤 The answer to say</h5><p>${c.say}</p></div>
       ${c.nums && c.nums.length ? `<div class="nums"><h5>Numbers</h5>${c.nums.slice(0, 2).map(r => `<p><b>${r[0]}:</b> ${r[1]}</p>`).join('')}</div>` : ''}
       <div class="redflag"><h5>🚩 Don't say</h5><p>${c.bad}</p></div>
       ${rateBar(c.id)}
      </div></div>`;
    $('#reveal').onclick = () => { $('#ans').hidden = false; $('#reveal').hidden = true; $('#ans .rb').focus(); };
  }
  wireRates(box, () => { counts(); setTimeout(() => { i++; show(); }, 350); });
  $('#modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(b.dataset.k); });
  start(sets.due().length ? 'due' : (sets.fresh().length === all.length ? 'fresh' : 'weak'));
}

/* ---------- cheat sheet ---------- */
function cheatPage() {
  const render = () => {
    const weakOnly = $('#weak').checked;
    $('#sheet').innerHTML = SD_LESSONS.map(l => {
      const d = SD_DATA.find(x => x.n === l.n); if (!d) return '';
      const cs = d.cs.filter(c => !weakOnly || (mem[c.id] && mem[c.id].r < 3));
      if (!cs.length) return '';
      return `<h3><a href="${l.dir}/index.html">${l.n} · ${esc(l.t)}</a></h3><div class="scroll"><table class="cheat stack"><thead><tr><th>Concept</th><th>Remember it as</th><th>One line</th><th>Number to quote</th></tr></thead><tbody>${cs.map(c => {
        const m = mem[c.id];
        return `<tr><td data-l="Concept"><a href="${l.dir}/index.html#${c.id}">${c.name}</a>${m ? ` <span class="dot r${m.r}" title="${RNAME[m.r]}"></span>` : ''}</td><td data-l="Remember it as">${c.an.t}</td><td data-l="One line">${c.hook}</td><td data-l="Number">${c.nums && c.nums[0] ? `${c.nums[0][0]}: ${c.nums[0][1]}` : '–'}</td></tr>`;
      }).join('')}</tbody></table></div>`;
    }).join('') || '<p>Nothing rated Shaky or Didn\'t know yet.</p>';
  };
  $('#weak').addEventListener('change', render);
  render();
}

if (MODE === 'lesson') lessonPage();
else loadAll(MODE === 'home' ? homePage : MODE === 'review' ? reviewPage : cheatPage);
})();
