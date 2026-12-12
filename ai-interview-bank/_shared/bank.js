/* Renders the interview question bank.
   Each lesson's bank-data.js pushes one object onto window.BANKS.
   <body data-mode="lesson|all|mock"> picks the page type. Ratings live in localStorage ("aib-v1"). */
{
const MODE = document.body.dataset.mode || "lesson";
const ROOT = MODE === "lesson" ? "../../" : "../";   // repo root, for links to Courses 1–8
const HOME = MODE === "lesson" ? "../" : "";         // this course's folder
const BANKS = (window.BANKS || []).slice().sort((a, b) => a.n.localeCompare(b.n));
const LESSONS = window.AIB_LESSONS || [];
const LINKS = window.AIB_LINKS || {};
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

const LVL = {screen: ["Screen", "b"], onsite: ["Onsite", "g"], senior: ["Senior", "o"]};
const TYPE = {concept: "Concept", scenario: "Scenario", debug: "Debug", design: "Design", tradeoff: "Trade-off", numbers: "Numbers", project: "Project"};
const ROLE = {eng: "Applied AI / AI Eng", arch: "Architect", infra: "Infra"};
const RATE = {1: ["Didn't know", "r"], 2: ["Shaky", "o"], 3: ["Got it", "g"]};
const KEY = "aib-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
let rated = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(rated)); } catch (e) {} };
const MIN = {concept: 2, numbers: 2, project: 4, scenario: 4, debug: 4, tradeoff: 4, design: 35};

/* every question gets a lesson reference and a display number */
const ALL = [];
BANKS.forEach(b => b.qs.forEach((q, i) => { q.lesson = b; q.num = b.n + "." + String(i + 1).padStart(2, "0"); ALL.push(q); }));
const companies = [...new Set(ALL.flatMap(q => q.co || []))].sort();

const learnLinks = q => (q.learn || []).filter(c => LINKS[c]).map(c => `<a href="${ROOT}${LINKS[c][0]}/index.html">${esc(LINKS[c][1])} →</a>`).join("");
const tags = q => `<span class="pill ${LVL[q.lvl][1]}">${LVL[q.lvl][0]}</span><span class="pill">${TYPE[q.type]}</span>${(q.role || []).map(r => `<span class="pill rl">${ROLE[r]}</span>`).join("")}${(q.co || []).map(c => `<span class="pill co" title="Reported in a public candidate account or company interview guide">${esc(c)}</span>`).join("")}`;

const answerHTML = q => `
 <div class="say30"><h5>Say this first (30 seconds)</h5><p>${q.short}</p></div>
 <h5>Full answer</h5><ul class="clean pts">${q.pts.map(p => `<li>${p}</li>`).join("")}</ul>
 ${q.nums ? `<div class="nums"><h5>Numbers to quote</h5><p>${q.nums}</p></div>` : ""}
 ${q.say ? `<div class="analogy"><h4>Say it simply</h4><p>${q.say}</p></div>` : ""}
 ${q.fu && q.fu.length ? `<h5>Likely follow-ups</h5>${q.fu.map(([f, a]) => `<details class="fu"><summary>${f}</summary><div><p>${a}</p></div></details>`).join("")}` : ""}
 ${q.bad ? `<div class="redflag"><h5>Red-flag answer</h5><p>${q.bad}</p></div>` : ""}
 ${learnLinks(q) ? `<div class="learn"><h5>Learn it</h5><div class="links">${learnLinks(q)}</div></div>` : ""}`;

const rateHTML = q => `<div class="rate" data-id="${q.id}"><span class="small muted">How did you do?</span>${Object.entries(RATE).map(([v, [l, c]]) => `<button class="ghost rb ${c} ${rated[q.id] == v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>`;

const card = q => `<details class="qcard" id="${q.id}" data-id="${q.id}">
 <summary><span class="qn">${q.num}</span><span class="qt">${q.q}</span><span class="qtags">${tags(q)}<span class="pill st" data-st="${q.id}"></span></span></summary>
 <div class="qbody">${answerHTML(q)}${rateHTML(q)}</div></details>`;

const lessonHref = (l, file = "index.html") => `${HOME}${l.dir}/${file}`;
const top = (extraNav = "") => `<div class="top"><div class="wrap"><span class="brand">AI Interview Question Bank</span><nav class="nav" id="nav"><a href="${HOME}index.html">Course</a>${extraNav}<a href="${HOME}all-questions.html"${MODE === "all" ? ' class="on"' : ""}>All questions</a><a href="${HOME}mock.html"${MODE === "mock" ? ' class="on"' : ""}><b>Mock round →</b></a></nav></div></div>`;

const filters = (withLesson) => `<div class="filters" id="filters">
 <input type="search" id="fq" class="fin" placeholder="Search questions and answers (try: KV cache, ACL, judge)" aria-label="Search questions">
 <div class="fsel">
 ${withLesson ? `<label class="field"><b>Lesson</b><select id="fl"><option value="">All lessons</option>${BANKS.map(b => `<option value="${b.n}">${b.n} · ${esc(b.title)}</option>`).join("")}</select></label>` : ""}
 <label class="field"><b>Level</b><select id="fv"><option value="">Any level</option>${Object.entries(LVL).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
 <label class="field"><b>Type</b><select id="ft"><option value="">Any type</option>${Object.entries(TYPE).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
 <label class="field"><b>Role</b><select id="fr"><option value="">Any role</option>${Object.entries(ROLE).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
 ${companies.length ? `<label class="field"><b>Reported at</b><select id="fc"><option value="">Any company</option>${companies.map(c => `<option>${esc(c)}</option>`).join("")}</select></label>` : ""}
 <label class="field"><b>My rating</b><select id="fs"><option value="">All</option><option value="0">Not practised</option><option value="12">Didn't know + Shaky</option><option value="3">Got it</option></select></label>
 </div>
 <div class="row"><button class="ghost" id="openAll">Open all answers</button><button class="ghost" id="closeAll">Close all</button><span class="small muted" id="count" aria-live="polite"></span></div>
 <div class="prog" id="prog" aria-hidden="true"></div>
</div>`;

function wireList(pool) {
 const val = id => ($("#" + id) || {}).value || "";
 const hay = q => (q.q + " " + q.short + " " + q.pts.join(" ") + " " + (q.nums || "") + " " + (q.fu || []).flat().join(" ")).replace(/<[^>]+>/g, " ").toLowerCase();
 pool.forEach(q => q._h = hay(q));
 const paint = () => {
  const s = val("fq").toLowerCase().trim(), l = val("fl"), v = val("fv"), t = val("ft"), r = val("fr"), c = val("fc"), st = val("fs");
  let shown = 0;
  pool.forEach(q => {
   const rt = rated[q.id] || 0;
   const ok = (!s || s.split(/\s+/).every(w => q._h.includes(w))) && (!l || q.lesson.n === l) && (!v || q.lvl === v) && (!t || q.type === t) && (!r || (q.role || []).includes(r)) && (!c || (q.co || []).includes(c)) && (!st || (st === "0" ? !rt : st === "12" ? rt === 1 || rt === 2 : rt === 3));
   const el = document.getElementById(q.id); el.hidden = !ok; if (ok) shown++;
   const p = el.querySelector("[data-st]"); p.className = "pill st " + (rt ? RATE[rt][1] : ""); p.textContent = rt ? RATE[rt][0] : "";
  });
  $$(".lgroup").forEach(g => g.hidden = !$$(".qcard", g).some(e => !e.hidden));
  const n = k => pool.filter(q => rated[q.id] == k).length;
  $("#count").textContent = `Showing ${shown} of ${pool.length} · Got it ${n(3)} · Shaky ${n(2)} · Didn't know ${n(1)}`;
  const w = k => (100 * n(k) / pool.length).toFixed(2) + "%";
  $("#prog").innerHTML = `<i class="g" style="width:${w(3)}"></i><i class="o" style="width:${w(2)}"></i><i class="r" style="width:${w(1)}"></i>`;
 };
 $$("#filters input, #filters select").forEach(e => e.addEventListener("input", paint));
 $("#openAll").onclick = () => $$(".qcard").forEach(d => { if (!d.hidden) d.open = true; });
 $("#closeAll").onclick = () => $$(".qcard").forEach(d => d.open = false);
 document.addEventListener("click", e => {
  const b = e.target.closest(".rb"); if (!b) return;
  const box = b.closest(".rate"), id = box.dataset.id, v = +b.dataset.v;
  if (rated[id] === v) delete rated[id]; else rated[id] = v;
  save(); $$(".rb", box).forEach(x => x.classList.toggle("on", rated[id] == x.dataset.v)); paint();
 });
 paint();
 if (location.hash) { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } }
}

if (MODE === "lesson") {
 const B = BANKS[0];
 const i = LESSONS.findIndex(l => l.n === B.n), prev = LESSONS[i - 1], next = LESSONS[i + 1];
 const nav = `${(B.extra || []).map(x => `<a href="#${x.id}">${esc(x.nav)}</a>`).join("")}<a href="#bank">Questions</a>`;
 const hero = `<header class="band hero"><div class="wrap">
  <p class="part" style="color:inherit;opacity:.85">Lesson ${B.n} of ${LESSONS.length} · ${B.qs.length} questions</p>
  <div class="herohead"><div><h1>${B.h1}</h1><p class="lead" style="margin-top:14px">${B.lead}</p></div>
  <div class="box"><h4>What this round is really testing</h4><ul class="clean" style="margin:0">${B.tests.map(t => `<li>${t}</li>`).join("")}</ul></div></div>
  <div class="map"><div class="grid2 hgrid">
   <div><h3 style="margin-top:0">Answer pattern for this topic</h3><ol class="steps">${B.pattern.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join("")}</ol></div>
   <div><h3 style="margin-top:0">Numbers to have ready</h3><div class="scroll"><table class="stack"><tbody>${B.numbers.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join("")}</tbody></table></div></div>
  </div>
  ${B.where && B.where.length ? `<h3>Where this topic shows up</h3><div class="where">${B.where.map(([c, w]) => `<div class="card"><h4>${c}</h4><p class="small">${w}</p></div>`).join("")}</div><p class="note">Company items come from public candidate accounts and prep guides (see sources at the bottom). Treat them as signals of what gets asked, not as a fixed script.</p>` : ""}
  </div></div></header>`;
 const extra = (B.extra || []).map((x, k) => `<section class="band ${k % 2 ? "" : "alt"}" id="${x.id}"><div class="wrap"><div class="sh"><p class="part">${esc(x.part || x.nav)}</p><h2>${x.h2}</h2>${x.lead ? `<p class="lead">${x.lead}</p>` : ""}</div>${x.html}</div></section>`).join("");
 const bank = `<section class="band" id="bank"><div class="wrap"><div class="sh"><p class="part">Question bank</p><h2>${B.qs.length} questions, answers hidden until you try</h2><p class="lead">Say your answer out loud first, then open the card. Rate yourself; the rating is saved in this browser and the <a href="${HOME}mock.html?l=${B.n}">mock round</a> can drill only the ones you missed.</p></div>
  ${filters(false)}<div class="qlist">${B.qs.map(card).join("")}</div></div></section>`;
 const foot = `<footer class="band"><div class="wrap"><p>${prev ? `<a href="${lessonHref(prev)}">← ${prev.n} ${esc(prev.t)}</a> · ` : ""}<a href="${HOME}index.html">Course index</a>${next ? ` · <a href="${lessonHref(next)}">${next.n} ${esc(next.t)} →</a>` : ""}</p><p class="small">${B.sources || ""}</p></div></footer>`;
 document.title = `Lesson ${B.n} · ${B.title} · AI Interview Question Bank`;
 $("#page").innerHTML = top(nav) + hero + extra + bank + foot;
 wireList(B.qs);
}

if (MODE === "all") {
 const groups = BANKS.map(b => `<div class="lgroup"><h3><a href="${lessonHref(b)}">${b.n} · ${esc(b.title)}</a></h3>${b.qs.map(card).join("")}</div>`).join("");
 $("#page").innerHTML = top() + `<header class="band hero"><div class="wrap"><h1>Every question in one bank</h1><p class="lead" style="margin-top:14px">${ALL.length} questions across ${BANKS.length} lessons. Filter by lesson, level, role or the companies where a question was reported, or search the answers. Your ratings are shared with the lesson pages and the mock round.</p></div></header>
 <section class="band"><div class="wrap">${filters(true)}<div class="qlist">${groups}</div></div></section>
 <footer class="band"><div class="wrap"><p><a href="index.html">Course index</a> · <a href="mock.html">Mock round →</a></p></div></footer>`;
 wireList(ALL);
}

if (MODE === "mock") {
 const qp = new URLSearchParams(location.search);
 $("#page").innerHTML = top() + `<header class="band hero"><div class="wrap"><h1>Mock round</h1><p class="lead" style="margin-top:14px">One question at a time, with a clock. Answer out loud as if the interviewer is listening, then reveal the model answer and rate yourself. Concept questions get 2 minutes, scenarios 4, full system designs 35.</p></div></header>
 <section class="band"><div class="wrap"><div class="two">
  <div class="demo"><h4>Set up the round</h4>
   <div class="mlessons">${BANKS.map(b => `<label class="chk"><input type="checkbox" value="${b.n}" ${!qp.get("l") || qp.get("l") === b.n ? "checked" : ""}> ${b.n} · ${esc(b.title)}</label>`).join("")}</div>
   <div class="fsel" style="margin-top:10px">
    <label class="field"><b>Level</b><select id="mv"><option value="">Any level</option>${Object.entries(LVL).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
    <label class="field"><b>Role</b><select id="mr"><option value="">Any role</option>${Object.entries(ROLE).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
    <label class="field"><b>Which questions</b><select id="ms"><option value="">All</option><option value="0">Not practised yet</option><option value="12">Only Didn't know + Shaky</option></select></label>
   </div>
   <div class="row" style="margin-top:12px"><button id="mstart">Start / next question</button><span class="small muted" id="mpool"></span></div>
  </div>
  <div class="demo" id="mcard"><p class="muted">Pick lessons and press Start.</p></div>
 </div></div></section>
 <footer class="band"><div class="wrap"><p><a href="index.html">Course index</a> · <a href="all-questions.html">All questions</a></p></div></footer>`;
 let timer = null, seen = new Set();
 const pool = () => {
  const ls = $$(".mlessons input:checked").map(i => i.value), v = $("#mv").value, r = $("#mr").value, s = $("#ms").value;
  return ALL.filter(q => ls.includes(q.lesson.n) && (!v || q.lvl === v) && (!r || (q.role || []).includes(r)) && (!s || (s === "0" ? !rated[q.id] : rated[q.id] === 1 || rated[q.id] === 2)));
 };
 const showPool = () => { $("#mpool").textContent = pool().length + " questions match"; };
 $$(".demo select, .mlessons input").forEach(e => e.addEventListener("input", () => { seen.clear(); showPool(); }));
 showPool();
 $("#mstart").onclick = () => {
  let p = pool(); if (!p.length) { $("#mcard").innerHTML = `<p>No questions match. Loosen the filters.</p>`; return; }
  let fresh = p.filter(q => !seen.has(q.id)); if (!fresh.length) { seen.clear(); fresh = p; }
  const q = fresh[Math.floor(Math.random() * fresh.length)]; seen.add(q.id);
  const lim = (q.time || MIN[q.type] || 3) * 60, t0 = Date.now();
  clearInterval(timer);
  $("#mcard").innerHTML = `<p class="small muted">${q.num} · <a href="${lessonHref(q.lesson)}#${q.id}">${esc(q.lesson.title)}</a></p><div class="qtags" style="margin-bottom:8px">${tags(q)}</div>
   <p class="mq">${q.q}</p><div class="clock"><span class="big2" id="mt">0:00</span><span class="small muted">target ${lim / 60} min</span></div><div class="meter"><i id="mbar" style="width:0"></i></div>
   <div class="row" style="margin-top:12px"><button id="mrev">Reveal model answer</button></div><div id="mans" hidden>${answerHTML(q)}${rateHTML(q)}</div>`;
  timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $("#mt").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); $("#mbar").style.width = Math.min(100, 100 * s / lim) + "%"; $("#mbar").classList.toggle("over", s > lim); }, 500);
  $("#mrev").onclick = () => { clearInterval(timer); $("#mans").hidden = false; $("#mrev").hidden = true; };
 };
 document.addEventListener("click", e => {
  const b = e.target.closest(".rb"); if (!b) return;
  const box = b.closest(".rate"), id = box.dataset.id, v = +b.dataset.v;
  if (rated[id] === v) delete rated[id]; else rated[id] = v;
  save(); $$(".rb", box).forEach(x => x.classList.toggle("on", rated[id] == x.dataset.v)); showPool();
 });
}
}
