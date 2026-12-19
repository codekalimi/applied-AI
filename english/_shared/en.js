/* Course 16 · Interview English: one engine for every page.
   <body data-mode="home|lesson|phrasebook">. Lesson data files call EN_DATA.push({...}).
   No browser storage: content pages only. Content strings are written for this course and may contain simple HTML. */
(function () {
'use strict';
const MODE = document.body.dataset.mode, BASE = MODE === 'lesson' ? '../' : '';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, el = document) => el.querySelector(s);
const metaOf = n => EN_LESSONS.find(l => l.n === n);

/* ---------- code highlighting (Python, YAML-ish, shell are all fine as plain) ---------- */
const KW = new Set('def return for while if elif else in not and or None True False class import from break continue lambda yield with as is pass async await try except finally raise'.split(' '));
const hl = code => code.replace(/#[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d+(?:\.\d+)?|[\s\S]/g, t => {
  if (t[0] === '#') return `<span class="c">${esc(t)}</span>`;
  if (t[0] === '"' || t[0] === "'") return `<span class="s">${esc(t)}</span>`;
  if (/^[A-Za-z_]/.test(t)) return KW.has(t) ? `<span class="k">${t}</span>` : t;
  if (/^\d/.test(t)) return `<span class="n">${t}</span>`;
  return esc(t);
});
const code = (c, title) => `<div class="codebox">${title ? `<div class="codehead">${title}</div>` : ''}<pre><code>${hl(c)}</code></pre></div>`;

/* ---------- builders ---------- */
const list = (a, cls = 'clean') => `<ul class="${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const pairs = a => a.map(r => `<details class="fu"><summary>${r[0]}</summary><div><p>${r[1]}</p></div></details>`).join('');
const table = (cols, rows, cls = '') => `<div class="scroll"><table class="stack ${cls}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(String(cols[i]).replace(/<[^>]+>/g, ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const blanks = t => t.replace(/\[([^\]]+)\]/g, '<span class="blank">$1</span>');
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
  if (b.phrases) return `<div class="phrasegrid">${b.phrases.map(g => `<div class="pgroup"><h4>${g.h}</h4><ul class="clean plist">${g.items.map(x => `<li>${blanks(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  if (b.fixes) return table(['Instead of', 'Say', 'Why'], b.fixes.map(r => [`<span class="bad-say">${r[0]}</span>`, `<span class="good-say">${r[1]}</span>`, r[2]]), 'fixtab');
  if (b.dialogue) return `<div class="dialogue">${b.dialogue.map(([who, line]) => `<div class="dline ${who === 'You' ? 'you' : 'them'}"><span class="who">${who}</span><p>${blanks(line)}</p></div>`).join('')}</div>`;
  if (b.prompt) return `<div class="codebox"><div class="codehead">${b.title && !/prompt/i.test(b.title) ? '✉️' : '🎙️'} ${b.title || 'Practice prompt for Claude voice mode'}</div><pre class="ptext">${esc(b.prompt)}</pre></div>`;
  if (b.milestones) return `<ol class="evo ms">${b.milestones.map((m, i) => `<li><div class="ev"><span class="vv">M${i + 1}</span><div><h3>${m[0]}</h3><p>${m[1]}</p><p class="trig">Done when: ${m[2]}</p><p class="small"><b>Record:</b> ${m[3]}</p></div></div></li>`).join('')}</ol>`;
  return '';
}
function topbar(on) {
  return `<header class="top"><div class="wrap"><a class="brand" href="${BASE}index.html" style="text-decoration:none">Interview English</a>
  <nav class="nav" aria-label="Lessons">${EN_LESSONS.map(l => `<a href="${BASE}${l.dir}/index.html"${on === l.n ? ' class="on" aria-current="page"' : ''} title="${esc(l.t)}">${l.n}</a>`).join('')}<a href="${BASE}phrasebook.html">Phrasebook</a></nav></div></header>`;
}
const footer = () => `<footer class="band"><div class="wrap small">Course 16 of the study site, written from scratch. Indian English is a valid variety of English; these lessons only adjust the few habits that slow down conversations with global interviewers. Content pages only: practise out loud, ideally with Claude's voice mode and a human partner. <a href="${BASE}../index.html">All courses</a></div></footer>`;

/* ---------- lesson page ---------- */
function lessonPage() {
  const L = EN_DATA[0], meta = metaOf(L.n), k = EN_LESSONS.indexOf(meta), prev = EN_LESSONS[k - 1], next = EN_LESSONS[k + 1];
  document.title = `Lesson ${L.n} · ${meta.t}`;
  const S = (L.sections || []).map(s => [s.id, s.nav || s.h, `<div class="sh">${s.part ? `<p class="part">${s.part}</p>` : ''}<h2>${s.h}</h2>${s.lead ? `<p class="lead">${s.lead}</p>` : ''}</div>${s.two ? `<div class="two"><div>${s.two[0].map(block).join('')}</div><div>${s.two[1].map(block).join('')}</div></div>` : ''}${(s.blocks || []).map(block).join('')}`]);
  if (L.cards && L.cards.length) S.push(['lock', 'Check yourself', `<div class="sh"><p class="part">Remember</p><h2>Check yourself</h2><p class="lead">Answer out loud, then open to compare.</p></div>${L.cards.map(c => `<details class="qa rcard"><summary>${c.q}</summary><div><p>${c.a}</p></div></details>`).join('')}`]);
  const repo = '';
  $('#page').innerHTML = topbar(L.n) + `
  <section class="band hero"><div class="wrap">
   <div class="herohead"><div><p class="part" style="color:inherit;opacity:.85">${EN_PARTS[meta.part]} · Lesson ${L.n} of ${EN_LESSONS.length}</p><h1>${meta.t}</h1><p class="lead">${L.lead}</p></div>
    <div class="box"><h4>🎯 Why it matters</h4><p>${L.why}</p>${repo}</div></div>
   <div class="map"><div class="two even"><div class="analogy" style="margin:0"><h4>🏠 Everyday picture: ${L.an.t}</h4><p>${L.an.s}</p></div><div><div class="pov bigidea"><p class="povline">${L.big}</p></div></div></div>
    <nav class="jump" aria-label="Sections">${S.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('')}</nav></div>
  </div></section>
  ${S.map((s, i) => `<section class="band${i % 2 ? ' alt' : ''}" id="${s[0]}"><div class="wrap">${s[2]}</div></section>`).join('')}
  <section class="band"><div class="wrap"><div class="row">${prev ? `<a class="navbtn ghost" href="../${prev.dir}/index.html">← ${prev.n} ${esc(prev.t)}</a>` : ''}${next ? `<a class="navbtn" href="../${next.dir}/index.html">Next: ${next.n} ${esc(next.t)} →</a>` : `<a class="navbtn" href="../phrasebook.html">Open the phrasebook →</a>`}</div></div></section>` + footer();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
}

/* ---------- home and portfolio ---------- */
function loadAll(done) { let left = EN_LESSONS.length; EN_LESSONS.forEach(l => { const s = document.createElement('script'); s.src = l.dir + '/lesson-data.js'; s.onload = s.onerror = () => { if (--left === 0) done(); }; document.body.appendChild(s); }); }
function homePage() {
  $('#tiles').innerHTML = ['A', 'B', 'C'].map(p => `<h3 class="parth">${EN_PARTS[p]}</h3><div class="tiles">${EN_LESSONS.filter(l => l.part === p).map(l => `<a class="lesson" href="${l.dir}/index.html"><span class="n">Lesson ${l.n}</span><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p></a>`).join('')}</div>`).join('');
}
function phrasebookPage() {
  const sorted = EN_DATA.slice().sort((a, b) => a.n.localeCompare(b.n));
  $('#book').innerHTML = sorted.map(L => { const m = metaOf(L.n), groups = (L.sections || []).flatMap(s => (s.blocks || []).concat(s.two ? s.two.flat() : [])).filter(b => b.phrases).flatMap(b => b.phrases);
    return groups.length ? `<section class="bookpart"><h2><a href="${m.dir}/index.html">${m.n} · ${esc(m.t)}</a></h2>${block({phrases: groups})}</section>` : ''; }).join('');
}

if (MODE === 'lesson') lessonPage();
else loadAll(MODE === 'home' ? homePage : phrasebookPage);
})();
