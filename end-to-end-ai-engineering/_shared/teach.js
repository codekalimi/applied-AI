/* Renders a "How I'd teach it" page from window.TEACH (written per lesson in teach-data.js). */
{
const T = window.TEACH;
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const li = a => '<ul class="clean">' + a.map(x => `<li>${x}</li>`).join("") + "</ul>";

const extra = T.extra || [];
const navItems = [["ladder", "The ladder"], ["principles", "First principles"], ["levels", "Level by level"], ...extra.map(x => [x.id, x.nav]), ["chooser", "Decision tool"], ["calc", "Calculator"], ["debug", "Debug guide"], ["roles", "By role"], ["beyond", "Beyond the sprint"], ["script", "Interview script"], ["plan", "Homework"], ["drill", "Drills"], ["capstone", "Capstone"]];
const nav = `<a href="../index.html">Course</a><a href="index.html">Lesson notes</a><a href="concepts.html">Concepts in plain English</a>` + navItems.map(([i, n]) => `<a href="#${i}">${esc(n)}</a>`).join("");

let alt = false; const sec = (id, part, h2, body, lead) => { alt = !alt; return `<section class="band ${alt ? "alt" : ""}" id="${id}"><div class="wrap"><p class="part">${part}</p><h2>${h2}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}${body}</div></section>`; };

const html = [];
html.push(`<div class="top"><div class="wrap"><span class="brand">How I'd teach it</span><nav class="nav" id="nav">${nav}</nav></div></div>`);
html.push(`<header class="band hero" id="ladder"><div class="wrap">
 <div class="herohead"><div><h1>${T.h1}</h1><p class="lead" style="margin-top:14px">${T.lead}</p></div>
 <div class="box"><h4>${T.memo.h4}</h4><p style="font-size:18px">${T.memo.html}</p><p class="small muted">${T.memo.note}</p></div></div>
 <div class="ladder"><div class="rungs" id="rungs" role="tablist" aria-label="Levels"></div><div>
  <div class="small muted" id="lvTitle"></div><p class="complaint" id="lvComplaint"></p><div class="pipe" id="pipe"></div><dl class="kv" id="lvKv"></dl>
  <div class="grid2" style="margin-top:14px"><div><span class="small muted">${T.meters[0]}</span><div class="meter"><i id="mQ"></i></div></div><div><span class="small muted">${T.meters[1]}</span><div class="meter"><i id="mC" style="background:var(--sky)"></i></div></div></div>
  <div class="row" style="margin-top:14px"><button id="lvPrev" class="ghost">Previous rung</button><button id="lvNext">${T.nextLabel || "Harden it →"}</button></div>
 </div></div>
</div></header>`);
alt = true;
html.push(sec("principles", "Lesson zero · First principles", T.principles.h2, `<div class="grid2" style="margin-top:16px">${T.principles.items.map(([t, d]) => `<div class="card"><h4>${t}</h4><p>${d}</p></div>`).join("")}</div>`));
html.push(sec("levels", "Level by level", "Each rung: the problem, the fix, and what it costs", `<div id="levelCards" style="margin-top:18px"></div>`));
extra.forEach(x => html.push(sec(x.id, x.part, x.h2, x.html, x.lead)));
html.push(sec("chooser", "Decision tool", T.chooser.h2, `<div class="two" style="margin-top:16px"><div class="demo"><div class="q5" id="q5"></div></div><div><h4>My recommendation</h4><div class="rec" id="recChips"></div><div class="answer" id="recWhy"></div></div></div>`, T.chooser.lead));
html.push(sec("calc", "The calculator", T.calc.h2, `<div class="two" style="margin-top:16px"><div class="demo" id="calcIn"></div><div><div class="ctx" id="cOut"></div><div class="answer" id="cMsg"></div></div></div>`, T.calc.lead));
html.push(sec("debug", "Debug guide", T.debug.h2, `<div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Symptom</th><th>Likely cause</th><th>Fix</th></tr></thead><tbody id="dbgRows"></tbody></table></div>`));
html.push(sec("roles", "Which job are you aiming for?", "Same sprint, three different jobs", `<div class="seg" id="roleSeg" role="group" aria-label="Role" style="margin:14px 0 16px"><button data-r="0" class="on">Applied AI Engineer</button><button data-r="1">AI Architect</button><button data-r="2">AI Infrastructure</button></div><div class="rolecard" id="roleBody"></div>`));
html.push(sec("beyond", "What I'd add to the sprint", T.beyond.h2, `<div class="grid2" style="margin-top:16px">${T.beyond.items.map(([t, d]) => `<div class="card"><h4>${t}</h4><p>${d}</p></div>`).join("")}</div>`));
html.push(sec("script", "Interview script", T.script.h2, `<div class="two" style="margin-top:16px"><div class="timeline">${T.script.tl.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${d}</p></div></div>`).join("")}</div><div><div class="card good" style="margin-bottom:14px"><h4>Phrases that signal seniority</h4>${li(T.script.good)}</div><div class="card bad"><h4>Traps candidates fall into</h4>${li(T.script.bad)}</div></div></div>`, T.script.lead));
html.push(sec("plan", "Your homework, as I'd assign it", T.homework.h2, `<div class="two even" style="margin-top:16px"><div>${T.homework.weeks.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${d}</p></div>`).join("")}</div><div><div class="card" style="margin-bottom:14px"><h4>What to show at the end</h4>${li(T.homework.show)}</div><div class="say"><h4>Why it matters</h4><p>${T.homework.why}</p></div></div></div>`));
html.push(sec("drill", "Drills", T.drills.h2, `<div class="two" style="margin-top:16px"><div class="flash"><div class="fc"><div class="q" id="dQ"></div><div class="a" id="dA" hidden></div></div><div class="row"><button id="dShow">Reveal my answer</button><button id="dNext" class="ghost">Next scenario</button><span class="small muted" id="dN"></span></div></div><div class="card"><h4>How to practise</h4><ol class="steps">${T.drills.practise.map(x => `<li>${x}</li>`).join("")}</ol></div></div>`));
html.push(sec("capstone", "Build it yourself", T.capstone.h2, T.capstone.html));
html.push(`<footer class="band"><div class="wrap"><p><b>Companion page.</b> The <a href="index.html">lesson notes</a> follow the sprint closely; this page is my own teaching take for Applied AI, Architect and Infrastructure interviews. ${T.footer || ""} Back to <a href="../index.html">the course index</a>.</p></div></footer>`);
$("#page").innerHTML = html.join("\n");

/* ladder */
const L = T.ladder, CH = T.chips;
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">R${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Rung ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". The next problem:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CH.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we did</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it's not enough</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Rung ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we did</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you'd measure it</h4><p>${esc(l.measure)}</p><h4>The next problem</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* chooser */
$("#q5").innerHTML = T.chooser.qs.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const r = T.chooser.rec(a);
  $("#recChips").innerHTML = r.chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + r.why.map(w => `<li>${w}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* calculator */
const C = T.calc;
$("#calcIn").innerHTML = C.fields.map(f => `<label class="field"><span>${f.label}: <b id="${f.id}V">${f.value}</b>${f.unit || ""}</span><input type="range" id="${f.id}" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${f.value}"></label>`).join("") + (C.checks || []).map(c => `<label class="chk" style="display:flex"><input type="checkbox" id="${c.id}" ${c.checked ? "checked" : ""}> <span>${c.label}</span></label>`).join("");
const renderCalc = () => {
  const v = {}; C.fields.forEach(f => { v[f.id] = +$("#" + f.id).value; $("#" + f.id + "V").textContent = f.fmt ? f.fmt(v[f.id]) : v[f.id].toLocaleString(); });
  (C.checks || []).forEach(c => v[c.id] = $("#" + c.id).checked);
  const out = C.compute(v), mx = Math.max(...out.rows.map(r => r[1]), 1e-9);
  $("#cOut").innerHTML = out.rows.map(([n, val, cl, lab]) => `<div class="ctxrow"><span>${esc(n)}</span><div class="t"><i class="${cl || ""}" style="width:${val / mx * 100}%"></i></div><span class="v">${esc(lab)}</span></div>`).join("");
  $("#cMsg").innerHTML = out.msg;
};
$$("#calcIn input").forEach(i => i.addEventListener("input", renderCalc)); renderCalc();

/* debug, roles, drills */
$("#dbgRows").innerHTML = T.debug.rows.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td></tr>`).join("");
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = T.roles[i];
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own.map(esc))}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask.map(esc))}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build.map(esc))}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);
const DR = T.drills.items; let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });
if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
}
