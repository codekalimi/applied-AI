/* Course 17 · Infrastructure Deep Dives (engine adapted from Course 15): one engine for every page.
   <body data-mode="home|lesson|index">. Lesson data files call LC_DATA.push({...}). All reference code is run against tests in lld/_tests.
   No browser storage: content pages only. Content strings are written for this course and may contain simple HTML. */
(function () {
'use strict';
const MODE = document.body.dataset.mode, BASE = MODE === 'lesson' ? '../' : '';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, el = document) => el.querySelector(s);
const metaOf = n => LC_LESSONS.find(l => l.n === n);

/* ---------- code highlighting (Python, YAML-ish, shell are all fine as plain) ---------- */
const KW = new Set('def return for while if elif else in not and or None True False class import from break continue lambda yield with as is pass async await try except finally raise nonlocal global del assert'.split(' '));
const BI = new Set('self cls len range enumerate min max sum sorted list dict set tuple int str float abs print isinstance super property staticmethod classmethod dataclass field Enum auto ABC abstractmethod Protocol Optional threading Lock RLock Condition Semaphore Event Thread deque defaultdict OrderedDict heapq time Decimal'.split(' '));
const hl = code => code.replace(/#[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d+(?:\.\d+)?|[\s\S]/g, t => {
  if (t[0] === '#') return `<span class="c">${esc(t)}</span>`;
  if (t[0] === '"' || t[0] === "'") return `<span class="s">${esc(t)}</span>`;
  if (/^[A-Za-z_]/.test(t)) return KW.has(t) ? `<span class="k">${t}</span>` : BI.has(t) ? `<span class="b">${t}</span>` : t;
  if (/^\d/.test(t)) return `<span class="n">${t}</span>`;
  return esc(t);
});
const code = (c, title) => `<div class="codebox">${title ? `<div class="codehead">${title}</div>` : ''}<pre><code>${hl(c)}</code></pre></div>`;

/* ---------- builders ---------- */
const list = (a, cls = 'clean') => `<ul class="${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const pairs = a => a.map(r => `<details class="fu"><summary>${r[0]}</summary><div><p>${r[1]}</p></div></details>`).join('');
const table = (cols, rows, cls = '') => `<div class="scroll"><table class="stack ${cls}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(String(cols[i]).replace(/<[^>]+>/g, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const flow = f => `<div class="flowbox">${f.map((s, i) => (i ? '<span class="a" aria-hidden="true">→</span>' : '') + `<span class="n${s.startsWith('*') ? ' o' : ''}">${s.replace(/^\*/, '')}</span>`).join('')}</div>`;
function block(b) {
  if (b.html) return b.html;
  if (b.p) return `<p>${b.p}</p>`;
  if (b.h3) return `<h3>${b.h3}</h3>`;
  if (b.say) return `<div class="say30"><h5>🎤 Say it like this</h5><p>${b.say}</p></div>`;
  if (b.analogy) return `<div class="analogy"><h4>🏠 ${b.analogy.t}</h4><p>${b.analogy.s}</p></div>`;
  if (b.callout) return `<div class="callout ${b.callout.cls || ''}"><h4>${b.callout.t}</h4><p>${b.callout.s}</p></div>`;
  if (b.table) return table(b.table.cols, b.table.rows, b.table.cls || '');
  if (b.pairs) return (b.title ? `<h3>${b.title}</h3>` : '') + pairs(b.pairs);
  if (b.steps) return `<ol class="steps">${b.steps.map(s => `<li><b>${s[0]}</b>${s[1] ? ` · ${s[1]}` : ''}</li>`).join('')}</ol>`;
  if (b.grid) return `<div class="grid${b.cols || 2}">${b.grid.map(g => `<div class="card ${g[2] || ''}"><h4>${g[0]}</h4><p>${g[1]}</p></div>`).join('')}</div>`;
  if (b.list) return list(b.list);
  if (b.code) return code(b.code, b.title);
  if (b.flow) return flow(b.flow);
  if (b.exercise) { const x = b.exercise; return `<article class="prob" id="${x.id}"><p class="part">Exercise</p><h3 style="margin:2px 0 8px">${x.title}</h3><div class="callout"><p>${x.prompt}</p>${x.reqs ? list(x.reqs) : ''}</div>
     ${(x.hints || []).map((h, i) => `<details class="fu"><summary>Hint ${i + 1}</summary><div><p>${h}</p></div></details>`).join('')}
     ${x.design ? `<details class="fu"><summary>Design (classes and responsibilities)</summary><div>${table(['Class', 'Responsibility'], x.design)}</div></details>` : ''}
     <details class="fu ans"><summary>Reference solution (type it, don't copy)</summary><div>${code(x.code, 'Python')}${x.cx ? `<p class="cx">${x.cx}</p>` : ''}</div></details>
     ${x.tests ? `<details class="fu"><summary>Tests that this solution passes</summary><div>${code(x.tests, 'Python tests')}</div></details>` : ''}
     ${x.follow ? `<h4 style="margin-top:14px">Follow-ups the interviewer adds</h4>${pairs(x.follow)}` : ''}</article>`; }
  if (b.milestones) return `<ol class="evo ms">${b.milestones.map((m, i) => `<li><div class="ev"><span class="vv">M${i + 1}</span><div><h3>${m[0]}</h3><p>${m[1]}</p><p class="trig">Done when: ${m[2]}</p><p class="small"><b>Record:</b> ${m[3]}</p></div></div></li>`).join('')}</ol>`;
  return '';
}
function topbar(on) {
  return `<header class="top"><div class="wrap"><a class="brand" href="${BASE}index.html" style="text-decoration:none">Infrastructure Deep Dives</a>
  <nav class="nav" aria-label="Lessons">${LC_LESSONS.map(l => `<a href="${BASE}${l.dir}/index.html"${on === l.n ? ' class="on" aria-current="page"' : ''} title="${esc(l.t)}">${l.n}</a>`).join('')}<a href="${BASE}question-bank.html"${on === 'bank' ? ' class="on"' : ''}>Question bank</a></nav></div></header>`;
}
const footer = () => `<footer class="band"><div class="wrap small">Course 17 of the study site, written from scratch. Reference code is Python 3 and was run against the checks shown. Hardware numbers are approximate and product details change between versions: check current documentation before quoting exact figures. Notes on what companies ask describe common reports, not guarantees. <a href="${BASE}../index.html">All courses</a></div></footer>`;

/* ---------- lesson page ---------- */
function lessonPage() {
  const L = LC_DATA[0], meta = metaOf(L.n), k = LC_LESSONS.indexOf(meta), prev = LC_LESSONS[k - 1], next = LC_LESSONS[k + 1];
  document.title = `Lesson ${L.n} · ${meta.t}`;
  const S = (L.sections || []).map(s => [s.id, s.nav || s.h, `<div class="sh">${s.part ? `<p class="part">${s.part}</p>` : ''}<h2>${s.h}</h2>${s.lead ? `<p class="lead">${s.lead}</p>` : ''}</div>${s.two ? `<div class="two"><div>${s.two[0].map(block).join('')}</div><div>${s.two[1].map(block).join('')}</div></div>` : ''}${(s.blocks || []).map(block).join('')}`]);
  if (L.cards && L.cards.length) S.push(['lock', 'Check yourself', `<div class="sh"><p class="part">Remember</p><h2>Check yourself</h2><p class="lead">Answer out loud, then open to compare.</p></div>${L.cards.map(c => `<details class="qa rcard"><summary>${c.q}</summary><div><p>${c.a}</p></div></details>`).join('')}`]);
  const repo = '';
  $('#page').innerHTML = topbar(L.n) + `
  <section class="band hero"><div class="wrap">
   <div class="herohead"><div><p class="part" style="color:inherit;opacity:.85">${LC_PARTS[meta.part]} · Lesson ${L.n} of ${LC_LESSONS.length}</p><h1>${meta.t}</h1><p class="lead">${L.lead}</p></div>
    <div class="box"><h4>🎯 Why it matters</h4><p>${L.why}</p>${repo}</div></div>
   <div class="map"><div class="two even"><div class="analogy" style="margin:0"><h4>🏠 Everyday picture: ${L.an.t}</h4><p>${L.an.s}</p></div><div><div class="pov bigidea"><p class="povline">${L.big}</p></div></div></div>
    <nav class="jump" aria-label="Sections">${S.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('')}</nav></div>
  </div></section>
  ${S.map((s, i) => `<section class="band${i % 2 ? ' alt' : ''}" id="${s[0]}"><div class="wrap">${s[2]}</div></section>`).join('')}
  <section class="band"><div class="wrap"><div class="row">${prev ? `<a class="navbtn ghost" href="../${prev.dir}/index.html">← ${prev.n} ${esc(prev.t)}</a>` : ''}${next ? `<a class="navbtn" href="../${next.dir}/index.html">Next: ${next.n} ${esc(next.t)} →</a>` : `<a class="navbtn" href="../question-bank.html">Open the question bank →</a>`}</div></div></section>` + footer();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
}

/* ---------- home and portfolio ---------- */
function loadAll(done) { let left = LC_LESSONS.length; LC_LESSONS.forEach(l => { const s = document.createElement('script'); s.src = l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); }); }
function homePage() {
  $('#tiles').innerHTML = Object.keys(LC_PARTS).map(p => `<h3 class="parth">${LC_PARTS[p]}</h3><div class="tiles">${LC_LESSONS.filter(l => l.part === p).map(l => `<a class="lesson" href="${l.dir}/index.html"><span class="n">Lesson ${l.n}</span><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p></a>`).join('')}</div>`).join('');
}
function bankPage() {
  const L = LC_DATA.find(x => x.bank); if (!L) return;
  $('#bank').innerHTML = table(['#', 'Question', 'Key points to cover', 'Most relevant for', 'Lesson'], L.bank.map((r, i) => [i + 1, ...r]));
}

if (MODE === 'lesson') lessonPage();
else loadAll(MODE === 'home' ? homePage : bankPage);
})();
