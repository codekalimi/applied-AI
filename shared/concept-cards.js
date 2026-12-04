/* Renders a "Concepts in plain English" page.
   Lesson page: window.LESSON + window.CONCEPTS.
   Course page: window.LESSON (mode "course") + window.GROUPS = [{num, title, dir, key, concepts[]}]; ticks are shared with each lesson page.
   Each concept: {id, emoji, name, full?, lead, plain[], analogy{title, emoji, paras[], punch}, why{paras[], compare?{head[], rows[][]}, bullets[]}, steps[], stepsNote?, uses[{t, rows[[label, text]], note?}], pattern?, helps[], hurts[], tools?, oneliner, hook}
   Text supports **bold**, `code` and > quote lines (in analogy paras). */
{
const L = window.LESSON;
const COURSE = L.mode === "course";
const GROUPS = COURSE ? (window.GROUPS || []) : [{num: L.num, title: L.title, dir: "", key: L.key, concepts: window.CONCEPTS || []}];
/* flatten: in course mode prefix ids with the lesson number so anchors stay unique */
const C = GROUPS.flatMap((g, gi) => g.concepts.map(c => Object.assign({}, c, {id: COURSE ? g.num + "-" + c.id : c.id, _orig: c.id, _g: gi})));
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
const keyOf = g => "concepts-done:" + g.key;
const done = new Set();
GROUPS.forEach(g => { try { JSON.parse(localStorage.getItem(keyOf(g)) || "[]").forEach(id => done.add(COURSE ? g.num + "-" + id : id)); } catch (e) {} });
const save = gi => { const g = GROUPS[gi]; const ids = C.filter(c => c._g === gi && done.has(c.id)).map(c => c._orig); try { localStorage.setItem(keyOf(g), JSON.stringify(ids)); } catch (e) {} };

const para = p => p.startsWith("> ") ? `<blockquote>${md(p.slice(2))}</blockquote>` : `<p>${md(p)}</p>`;
const list = (a, cls = "plain") => `<ul class="${cls}">${a.map(x => `<li>${md(x)}</li>`).join("")}</ul>`;

/* analogy picture: needs shared/illustrations.js (window.ILL) loaded before this file */
const pic = c => (c.picture && window.ILL) ? `<figure class="pic" style="margin:12px 0 0">${window.ILL.svg(c.picture.draw(window.ILL), c.picture.alt)}<p class="swipe">↔ Swipe to see the whole picture</p></figure>${c.picture.key ? `<dl class="pickey">${c.picture.key.map(([a, b]) => `<dt>${md(a)}</dt><dd>${md(b)}</dd>`).join("")}</dl>` : ""}` : "";
const cardPic = c => (c.picture && window.ILL) ? `<div class="cardpic">${window.ILL.svg(c.picture.draw(window.ILL), c.picture.alt)}</div>` : "";
const concept = c => {
  const cmp = c.why && c.why.compare ? `<div style="overflow-x:auto"><table class="cmp"><thead><tr>${c.why.compare.head.map(h => `<th>${md(h)}</th>`).join("")}</tr></thead><tbody>${c.why.compare.rows.map(r => `<tr>${r.map((x, j) => `<td data-l="${esc(c.why.compare.head[j] || "")}">${md(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  return `<article class="concept" id="${c.id}" data-g="${c._g}" data-search="${esc((c.name + " " + (c.full || "") + " " + c.lead + " " + c.hook + " " + GROUPS[c._g].title).toLowerCase())}">
  <div class="chead"><div><h2>${c.emoji || ""} ${md(c.name)} in plain English</h2>${c.full ? `<p class="full">${md(c.full)}</p>` : ""}</div>
   <label class="done"><input type="checkbox" data-id="${c.id}" ${done.has(c.id) ? "checked" : ""}> I can explain this</label></div>
  <p class="lead">${md(c.lead)}</p>
  ${(c.plain || []).map(para).join("")}
  <div class="sec analogy"><h3>${c.analogy.emoji || "💡"} Everyday analogy: ${md(c.analogy.title)}</h3>${c.analogy.paras.map(para).join("")}${c.analogy.punch ? `<p class="punch">${md(c.analogy.punch)}</p>` : ""}${pic(c)}</div>
  <div class="sec full-only"><h3>🎯 Why this helps</h3>${(c.why.paras || []).map(para).join("")}${cmp}${c.why.bullets ? list(c.why.bullets) : ""}</div>
  <div class="sec full-only"><h3>🛠️ How it works, step by step</h3><ol class="steps">${c.steps.map(s => `<li>${md(s)}</li>`).join("")}</ol>${c.stepsNote ? `<p class="small muted" style="margin-top:8px">${md(c.stepsNote)}</p>` : ""}</div>
  <div class="sec full-only"><h3>🌍 Real-world use cases</h3><div class="uses">${c.uses.map((u, k) => `<div class="use"><h4>${k + 1}. ${md(u.t)}</h4><dl>${u.rows.map(([a, b]) => `<dt>${md(a)}</dt><dd>${md(b)}</dd>`).join("")}</dl>${u.note ? `<p class="note">${md(u.note)}</p>` : ""}</div>`).join("")}</div>${c.pattern ? `<p class="pattern">${md(c.pattern)}</p>` : ""}${c.tools ? `<p class="tools-note">${md(c.tools)}</p>` : ""}</div>
  <div class="sec full-only"><h3>⚖️ When it helps and when it doesn't</h3><div class="tw"><div class="yes"><h4>✅ It helps when</h4>${list(c.helps)}</div><div class="no"><h4>⚠️ It hurts or costs when</h4>${list(c.hurts)}</div></div></div>
  <div class="sec"><h3>🎤 Interview-ready one-liner</h3><div class="oneliner"><p id="ol-${c.id}">"${md(c.oneliner)}"</p><button class="ghost" data-copy="${c.id}">Copy one-liner</button></div></div>
  <div class="sec"><div class="hook">🧠 <span><b>Memory hook:</b> ${md(c.hook)}</span></div></div>
 </article>`;
};
const groupHead = (g, gi) => COURSE ? `<div class="ghead" id="lesson-${esc(g.num)}" data-g="${gi}"><p class="kicker2">${esc(L.unit)} ${esc(g.num)} · ${g.concepts.length} concepts</p><h2>${esc(g.title)}</h2><p class="glinks"><a href="${g.dir}/index.html">Lesson notes</a><a href="${g.dir}/instructor.html">How I'd teach it</a><a href="${g.dir}/concepts.html">This lesson's concepts page</a></p></div>` : "";

const nav = COURSE
  ? `<a href="${L.courseHref}">← ${esc(L.course)}</a><a href="../index.html">All courses</a><a href="#deck">Flashcards</a>`
  : `<a href="${L.courseHref}">← ${esc(L.course)}</a><a href="index.html">Lesson notes</a><a href="instructor.html">How I'd teach it</a><a href="#deck">Flashcards</a>`;
const title = COURSE ? `${L.course}: every concept, explained like you'd explain it to a friend` : `${L.title}, explained like you'd explain it to a friend`;
const kicker = COURSE ? `${L.course} · ${GROUPS.length} ${L.unit.toLowerCase()}s · ${C.length} concepts` : `${L.course} · ${L.unit} ${L.num} · ${C.length} concepts`;
document.title = COURSE ? `${L.course}: all concepts in plain English` : `${L.num} ${L.title}: concepts in plain English`;

document.body.innerHTML = `
<div class="top"><div class="wrap"><span class="brand">Concepts in plain English</span><nav class="topnav" aria-label="Pages">${nav}</nav></div></div>
<header class="hero"><div class="wrap">
 <p class="kicker">${esc(kicker)}</p>
 <h1>${esc(title)}</h1>
 <p>${md(L.intro || "Every key idea in the same shape: what it is in plain words, an everyday analogy, why it matters, how it works step by step, where it's used in the real world, when it helps or hurts, and a one-liner you can say in an interview.")}</p>
 <div class="howto"><span>1 · plain English</span><span>2 · everyday analogy</span><span>3 · why it helps</span><span>4 · step by step</span><span>5 · real-world uses</span><span>6 · trade-offs</span><span>7 · interview one-liner</span><span>8 · memory hook</span></div>
</div></header>
<div class="wrap layout">
 <aside class="rail" aria-label="Concepts">
  <h4>${COURSE ? "Concepts by " + esc(L.unit.toLowerCase()) : "Concepts"}</h4>
  <label class="sr" for="q">Search concepts</label><input class="search" id="q" type="search" placeholder="Search concepts…">
  ${COURSE ? `<label class="sr" for="gsel">Show ${esc(L.unit.toLowerCase())}</label><select class="search" id="gsel"><option value="">All ${esc(L.unit.toLowerCase())}s</option>${GROUPS.map((g, gi) => `<option value="${gi}">${esc(L.unit)} ${esc(g.num)} · ${esc(g.title)}</option>`).join("")}</select>` : ""}
  <div class="chips" id="chips"></div>
  <p class="progress" id="prog"></p><div class="bar"><i id="progbar"></i></div>
  <div class="tools"><button class="ghost" id="revise" aria-pressed="false">Quick revise</button></div>
  <p class="small muted" style="margin-top:6px">Quick revise hides the long sections and keeps the plain words, analogy, one-liner and hook.${COURSE ? " Ticks are shared with each lesson's own concepts page." : ""}</p>
 </aside>
 <main>
  ${GROUPS.map((g, gi) => groupHead(g, gi) + C.filter(c => c._g === gi).map(concept).join("")).join("")}
  <section class="deck" id="deck" aria-label="Flashcards">
   <h2 style="font-size:26px">Flashcards: say it out loud</h2>
   <p class="muted" style="margin:6px 0 12px">See the picture or the concept name, explain it in your own words, then reveal the answer, memory hook and one-liner.${COURSE ? " The deck follows the search and lesson filter." : ""}</p>
   <div class="card"><div class="q" id="fq"></div><div class="a" id="fa" hidden></div></div>
   <div class="row"><button id="fshow">Reveal</button><button class="ghost" id="fnext">Next card</button><button class="ghost" id="fshuf">Shuffle</button><span class="small muted" id="fn"></span></div>
  </section>
 </main>
</div>
<footer><div class="wrap">Part of the ${esc(L.course)} study guides. Analogies and examples are simplified to teach the idea; check details against the lesson notes. <a href="${L.courseHref}">Back to the course</a>.</div></footer>`;

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const visible = () => C.filter(c => !document.getElementById(c.id).hidden);
const renderChips = () => {
  const chip = c => `<a class="chip" href="#${c.id}" data-id="${c.id}">${c.emoji || ""} <span>${md(c.name)}</span>${done.has(c.id) ? '<span class="tick">✓</span>' : ""}</a>`;
  $("#chips").innerHTML = COURSE
    ? GROUPS.map((g, gi) => `<p class="chipgroup" data-g="${gi}">${esc(L.unit)} ${esc(g.num)}</p>` + C.filter(c => c._g === gi).map(chip).join("")).join("")
    : C.map(chip).join("");
  $("#prog").textContent = `${done.size} of ${C.length} concepts you can explain`;
  $("#progbar").style.width = (C.length ? done.size / C.length * 100 : 0) + "%";
  applyFilter();
};
const applyFilter = () => {
  const q = $("#q").value.trim().toLowerCase(), gs = COURSE ? $("#gsel").value : "";
  $$(".concept").forEach(a => a.hidden = (q && !a.dataset.search.includes(q)) || (gs !== "" && a.dataset.g !== gs));
  $$(".ghead").forEach(h => h.hidden = !$$(`.concept[data-g="${h.dataset.g}"]`).some(a => !a.hidden));
  $$("#chips .chip").forEach(ch => { ch.style.display = document.getElementById(ch.dataset.id).hidden ? "none" : ""; });
  $$("#chips .chipgroup").forEach(p => { p.style.display = $$(`.concept[data-g="${p.dataset.g}"]`).some(a => !a.hidden) ? "" : "none"; });
};
$$(".done input").forEach(cb => cb.addEventListener("change", () => { cb.checked ? done.add(cb.dataset.id) : done.delete(cb.dataset.id); save(C.find(c => c.id === cb.dataset.id)._g); renderChips(); }));
$("#q").addEventListener("input", () => { applyFilter(); resetDeck(); });
if (COURSE) $("#gsel").addEventListener("change", () => { applyFilter(); resetDeck(); });
$("#revise").addEventListener("click", e => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", on); document.body.classList.toggle("revise", on); });
$$("[data-copy]").forEach(b => b.addEventListener("click", async () => {
  const t = document.getElementById("ol-" + b.dataset.copy).textContent;
  try { await navigator.clipboard.writeText(t); b.textContent = "Copied ✓"; } catch (e) { b.textContent = "Select and copy the text above"; }
  setTimeout(() => b.textContent = "Copy one-liner", 1800);
}));
let deck = [], fi = 0;
const renderCard = () => {
  if (!deck.length) { $("#fq").textContent = "No concepts match the current filter."; $("#fa").hidden = true; $("#fn").textContent = ""; return; }
  const c = deck[fi], g = GROUPS[c._g];
  const where = COURSE ? `<span class="small muted" style="display:block;font:14px Inter,sans-serif;margin-top:6px">${esc(L.unit)} ${esc(g.num)} · ${esc(g.title)}</span>` : "";
  /* with a picture: show the picture and ask for the concept; without: show the name */
  $("#fq").innerHTML = c.picture && window.ILL ? `${cardPic(c)}<span style="display:block;margin-top:8px">Which concept does this picture explain?</span>${where}` : `${c.emoji || ""} ${md(c.name)}${where}`;
  $("#fa").innerHTML = `${c.picture && window.ILL ? `<p style="margin:0 0 8px;font:600 20px Outfit,Inter,sans-serif">${c.emoji || ""} ${md(c.name)}</p>` : ""}<p style="margin:0 0 8px"><b>🧠 ${md(c.hook)}</b></p><p class="muted" style="margin:0">"${md(c.oneliner)}"</p>`;
  $("#fa").hidden = true; $("#fshow").textContent = "Reveal"; $("#fn").textContent = `Card ${fi + 1} of ${deck.length}`;
};
const resetDeck = () => { deck = visible(); fi = 0; renderCard(); };
$("#fshow").addEventListener("click", () => { if (!deck.length) return; const a = $("#fa"); a.hidden = !a.hidden; $("#fshow").textContent = a.hidden ? "Reveal" : "Hide"; });
$("#fnext").addEventListener("click", () => { if (!deck.length) return; fi = (fi + 1) % deck.length; renderCard(); });
$("#fshuf").addEventListener("click", () => { for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } fi = 0; renderCard(); });
renderChips(); resetDeck();
}
