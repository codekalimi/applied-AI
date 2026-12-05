/* Renders a lesson-notes page from window.NOTES (written per lesson in notes-data.js). */
{
const N = window.NOTES;
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const nav = [`<a href="../index.html">Course</a>`, `<a href="#map">Map</a>`]
  .concat(N.sections.map(s => `<a href="#${s.id}">${esc(s.nav)}</a>`))
  .concat([`<a href="#interview">Interview</a>`, `<a href="instructor.html"><b>How I'd teach it →</b></a>`, `<a href="concepts.html"><b>Concepts in plain English →</b></a>`]).join("");

const hero = `<header class="band hero" id="map"><div class="wrap">
 <div class="herohead"><div><h1>${N.hero.h1}</h1><p class="lead" style="margin-top:14px">${N.hero.lead}</p></div>
 <div class="box"><h4>The whole sprint in three sentences</h4><p>${N.hero.three}</p></div></div>
 <div class="map"><div class="maptitle"><h3 style="margin:0">The path through the sprint</h3><span class="small muted">Click any box to jump to it</span></div>
 <div class="stations st4">${N.hero.stations.map(([h, b, s, tool]) => `<a class="st ${tool ? "tool" : ""}" href="#${h}"><i></i><b>${esc(b)}</b><span>${esc(s)}</span></a>`).join("")}</div></div>
</div></header>`;

const sections = N.sections.map((s, i) => `<section class="band ${i % 2 === 0 ? "alt" : ""}" id="${s.id}"><div class="wrap">
 <div class="sh"><p class="part">Part ${i + 1} · ${s.part}</p><h2>${s.h2}</h2>${s.lead ? `<p class="lead">${s.lead}</p>` : ""}</div>
 ${s.html}
</div></section>`).join("\n");

const interview = `<section class="band ${N.sections.length % 2 === 0 ? "alt" : ""}" id="interview"><div class="wrap">
 <div class="sh"><p class="part">Interview prep</p><h2>Questions you should be able to answer after this sprint</h2></div>
 <div class="two"><div>
  <div class="flash"><div class="fc"><div class="q" id="fcQ"></div><div class="a" id="fcA" hidden></div></div>
  <div class="row"><button id="fcShow">Show answer</button><button id="fcNext" class="ghost">Next card</button><span class="small muted" id="fcN"></span></div></div>
  <div class="card"><h4>One-line summary</h4><p>${N.oneline}</p></div>
 </div><div id="qaList"></div></div>
 <h3>Glossary</h3>
 <div class="scroll"><table class="stack" id="gloss"><thead><tr><th>Term</th><th>Plain meaning</th></tr></thead><tbody></tbody></table></div>
</div></section>`;

const footer = `<footer class="band"><div class="wrap"><p><b>Study notes.</b> ${N.footer} Continue with <a href="instructor.html">how I'd teach it</a> or <a href="concepts.html">concepts in plain English</a>, or go back to <a href="../index.html">the course index</a>.</p></div></footer>`;

$("#page").innerHTML = `<div class="top"><div class="wrap"><span class="brand">${esc(N.brand)}</span><nav class="nav" id="nav">${nav}</nav></div></div>${hero}${sections}${interview}${footer}`;

/* widgets: <div data-w="name"></div> placeholders filled from N.widgets */
const W = N.widgets || {};
$$("[data-w]").forEach(el => {
  const w = W[el.dataset.w]; if (!w) return;
  if (w.type === "tabs") {
    el.classList.add("demo", "wtabs");
    el.innerHTML = `${w.title ? `<h4>${w.title}</h4>` : ""}<div class="seg" role="group">${w.items.map((it, i) => `<button data-i="${i}">${esc(it[0])}</button>`).join("")}</div><div class="two"><div class="card" style="margin:0"></div><div class="term"></div></div>`;
    const show = i => { $$(".seg button", el).forEach(b => b.classList.toggle("on", +b.dataset.i === i)); const it = w.items[i]; el.querySelector(".card").innerHTML = it[1]; el.querySelector(".term").innerHTML = it[2] || ""; el.querySelector(".term").hidden = !it[2]; el.querySelector(".two").style.gridTemplateColumns = it[2] ? "" : "minmax(0,1fr)"; };
    $$(".seg button", el).forEach(b => b.addEventListener("click", () => show(+b.dataset.i))); show(0);
  } else if (w.type === "steps") {
    el.classList.add("demo", "stepper");
    el.innerHTML = `${w.title ? `<h4>${w.title}</h4>` : ""}<div class="stp">${w.items.map((it, i) => `<button data-i="${i}">${i + 1}. ${esc(it[0])}</button>`).join("")}</div><div class="body"></div><div class="row" style="margin-top:10px"><button class="ghost prev">Back</button><button class="next">Next step →</button></div>`;
    let k = 0;
    const show = () => { $$(".stp button", el).forEach((b, i) => { b.classList.toggle("on", i === k); b.classList.toggle("done", i < k); }); el.querySelector(".body").innerHTML = w.items[k][1]; el.querySelector(".prev").disabled = k === 0; el.querySelector(".next").disabled = k === w.items.length - 1; };
    $$(".stp button", el).forEach(b => b.addEventListener("click", () => { k = +b.dataset.i; show(); }));
    el.querySelector(".prev").addEventListener("click", () => { k--; show(); }); el.querySelector(".next").addEventListener("click", () => { k++; show(); }); show();
  } else if (w.type === "quiz") {
    el.classList.add("demo", "quiz");
    el.innerHTML = `${w.title ? `<h4>${w.title}</h4>` : ""}<p class="q" style="font-weight:600"></p><div class="opts"></div><div class="answer" hidden></div><div class="row" style="margin-top:8px"><button class="ghost next">Next question</button><span class="small muted cnt"></span></div>`;
    let k = 0;
    const show = () => { const [q, opts, ok, why] = w.items[k]; el.querySelector(".q").textContent = q; el.querySelector(".cnt").textContent = `Question ${k + 1} of ${w.items.length}`; const a = el.querySelector(".answer"); a.hidden = true;
      el.querySelector(".opts").innerHTML = opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("");
      $$(".opt", el).forEach(b => b.addEventListener("click", () => { $$(".opt", el).forEach((x, i) => { x.classList.toggle("ok", i === ok); x.classList.toggle("no", i === +b.dataset.i && i !== ok); }); a.hidden = false; a.innerHTML = (+b.dataset.i === ok ? "<b>Right.</b> " : "<b>Not quite.</b> ") + why; })); };
    el.querySelector(".next").addEventListener("click", () => { k = (k + 1) % w.items.length; show(); }); show();
  } else if (w.type === "custom") { w.render(el); }
});

/* hero ticker + nav highlight */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* interview */
const QA = N.qa;
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();
$("#gloss tbody").innerHTML = N.gloss.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
}
