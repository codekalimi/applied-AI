/* Renders a "Concepts in plain English" page from window.LESSON and window.CONCEPTS.
   Each concept: {id, emoji, name, full?, lead, plain[], analogy{title, emoji, paras[], punch}, why{paras[], compare?{head[], rows[][]}, bullets[]}, steps[], stepsNote?, uses[{t, rows[[label, text]], note?}], pattern?, helps[], hurts[], tools?, oneliner, hook}
   Text supports **bold**, `code` and > quote lines (in analogy paras). */
{
const L = window.LESSON, C = window.CONCEPTS || [];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
const KEY = "concepts-done:" + L.key;
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {} };

const para = p => p.startsWith("> ") ? `<blockquote>${md(p.slice(2))}</blockquote>` : `<p>${md(p)}</p>`;
const list = (a, cls = "plain") => `<ul class="${cls}">${a.map(x => `<li>${md(x)}</li>`).join("")}</ul>`;

const concept = (c, i) => {
  const cmp = c.why && c.why.compare ? `<div style="overflow-x:auto"><table class="cmp"><thead><tr>${c.why.compare.head.map(h => `<th>${md(h)}</th>`).join("")}</tr></thead><tbody>${c.why.compare.rows.map(r => `<tr>${r.map((x, j) => `<td data-l="${esc(c.why.compare.head[j] || "")}">${md(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  return `<article class="concept" id="${c.id}" data-search="${esc((c.name + " " + (c.full || "") + " " + c.lead + " " + c.hook).toLowerCase())}">
  <div class="chead"><div><h2>${c.emoji || ""} ${md(c.name)} in plain English</h2>${c.full ? `<p class="full">${md(c.full)}</p>` : ""}</div>
   <label class="done"><input type="checkbox" data-id="${c.id}" ${done.has(c.id) ? "checked" : ""}> I can explain this</label></div>
  <p class="lead">${md(c.lead)}</p>
  ${(c.plain || []).map(para).join("")}
  <div class="sec analogy"><h3>${c.analogy.emoji || "💡"} Everyday analogy: ${md(c.analogy.title)}</h3>${c.analogy.paras.map(para).join("")}${c.analogy.punch ? `<p class="punch">${md(c.analogy.punch)}</p>` : ""}</div>
  <div class="sec full-only"><h3>🎯 Why this helps</h3>${(c.why.paras || []).map(para).join("")}${cmp}${c.why.bullets ? list(c.why.bullets) : ""}</div>
  <div class="sec full-only"><h3>🛠️ How it works, step by step</h3><ol class="steps">${c.steps.map(s => `<li>${md(s)}</li>`).join("")}</ol>${c.stepsNote ? `<p class="small muted" style="margin-top:8px">${md(c.stepsNote)}</p>` : ""}</div>
  <div class="sec full-only"><h3>🌍 Real-world use cases</h3><div class="uses">${c.uses.map((u, k) => `<div class="use"><h4>${k + 1}. ${md(u.t)}</h4><dl>${u.rows.map(([a, b]) => `<dt>${md(a)}</dt><dd>${md(b)}</dd>`).join("")}</dl>${u.note ? `<p class="note">${md(u.note)}</p>` : ""}</div>`).join("")}</div>${c.pattern ? `<p class="pattern">${md(c.pattern)}</p>` : ""}${c.tools ? `<p class="tools-note">${md(c.tools)}</p>` : ""}</div>
  <div class="sec full-only"><h3>⚖️ When it helps and when it doesn't</h3><div class="tw"><div class="yes"><h4>✅ It helps when</h4>${list(c.helps)}</div><div class="no"><h4>⚠️ It hurts or costs when</h4>${list(c.hurts)}</div></div></div>
  <div class="sec"><h3>🎤 Interview-ready one-liner</h3><div class="oneliner"><p id="ol-${c.id}">"${md(c.oneliner)}"</p><button class="ghost" data-copy="${c.id}">Copy one-liner</button></div></div>
  <div class="sec"><div class="hook">🧠 <span><b>Memory hook:</b> ${md(c.hook)}</span></div></div>
 </article>`;
};

document.title = `${L.num} ${L.title}: concepts in plain English`;
document.body.innerHTML = `
<div class="top"><div class="wrap"><span class="brand">Concepts in plain English</span><nav class="topnav" aria-label="Lesson pages"><a href="${L.courseHref}">← ${esc(L.course)}</a><a href="index.html">Lesson notes</a><a href="instructor.html">How I'd teach it</a><a href="#deck">Flashcards</a></nav></div></div>
<header class="hero"><div class="wrap">
 <p class="kicker">${esc(L.course)} · ${esc(L.unit)} ${esc(L.num)} · ${C.length} concepts</p>
 <h1>${esc(L.title)}, explained like you'd explain it to a friend</h1>
 <p>${md(L.intro || "Every key idea from this lesson in the same shape: what it is in plain words, an everyday analogy, why it matters, how it works step by step, where it's used in the real world, when it helps or hurts, and a one-liner you can say in an interview.")}</p>
 <div class="howto"><span>1 · plain English</span><span>2 · everyday analogy</span><span>3 · why it helps</span><span>4 · step by step</span><span>5 · real-world uses</span><span>6 · trade-offs</span><span>7 · interview one-liner</span><span>8 · memory hook</span></div>
</div></header>
<div class="wrap layout">
 <aside class="rail" aria-label="Concepts in this lesson">
  <h4>Concepts</h4>
  <label class="sr" for="q">Search concepts</label><input class="search" id="q" type="search" placeholder="Search concepts…">
  <div class="chips" id="chips"></div>
  <p class="progress" id="prog"></p><div class="bar"><i id="progbar"></i></div>
  <div class="tools"><button class="ghost" id="revise" aria-pressed="false">Quick revise</button></div>
  <p class="small muted" style="margin-top:6px">Quick revise hides the long sections and keeps the plain words, analogy, one-liner and hook.</p>
 </aside>
 <main>
  ${C.map(concept).join("")}
  <section class="deck" id="deck" aria-label="Flashcards">
   <h2 style="font-size:26px">Flashcards: say it out loud</h2>
   <p class="muted" style="margin:6px 0 12px">See the concept name, explain it in your own words, then reveal the memory hook and the one-liner.</p>
   <div class="card"><div class="q" id="fq"></div><div class="a" id="fa" hidden></div></div>
   <div class="row"><button id="fshow">Reveal</button><button class="ghost" id="fnext">Next card</button><button class="ghost" id="fshuf">Shuffle</button><span class="small muted" id="fn"></span></div>
  </section>
 </main>
</div>
<footer><div class="wrap">Part of the ${esc(L.course)} study guides. Analogies and examples are simplified to teach the idea; check details against the lesson notes. <a href="${L.courseHref}">Back to the course</a>.</div></footer>`;

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const renderChips = () => {
  $("#chips").innerHTML = C.map(c => `<a class="chip" href="#${c.id}" data-id="${c.id}">${c.emoji || ""} <span>${md(c.name)}</span>${done.has(c.id) ? '<span class="tick">✓</span>' : ""}</a>`).join("");
  $("#prog").textContent = `${done.size} of ${C.length} concepts you can explain`;
  $("#progbar").style.width = (C.length ? done.size / C.length * 100 : 0) + "%";
};
renderChips();
$$(".done input").forEach(cb => cb.addEventListener("change", () => { cb.checked ? done.add(cb.dataset.id) : done.delete(cb.dataset.id); save(); renderChips(); }));
$("#q").addEventListener("input", e => {
  const q = e.target.value.trim().toLowerCase();
  $$(".concept").forEach(a => a.hidden = q && !a.dataset.search.includes(q));
  $$("#chips .chip").forEach(ch => { const a = document.getElementById(ch.dataset.id); ch.style.display = a.hidden ? "none" : ""; });
});
$("#revise").addEventListener("click", e => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", on); document.body.classList.toggle("revise", on); });
$$("[data-copy]").forEach(b => b.addEventListener("click", async () => {
  const t = document.getElementById("ol-" + b.dataset.copy).textContent;
  try { await navigator.clipboard.writeText(t); b.textContent = "Copied ✓"; } catch (e) { b.textContent = "Select and copy the text above"; }
  setTimeout(() => b.textContent = "Copy one-liner", 1800);
}));
let order = C.map((_, i) => i), fi = 0;
const renderCard = () => { if (!C.length) return; const c = C[order[fi]]; $("#fq").innerHTML = `${c.emoji || ""} ${md(c.name)}`; $("#fa").innerHTML = `<p style="margin:0 0 8px"><b>🧠 ${md(c.hook)}</b></p><p class="muted" style="margin:0">"${md(c.oneliner)}"</p>`; $("#fa").hidden = true; $("#fshow").textContent = "Reveal"; $("#fn").textContent = `Card ${fi + 1} of ${C.length}`; };
$("#fshow").addEventListener("click", () => { const a = $("#fa"); a.hidden = !a.hidden; $("#fshow").textContent = a.hidden ? "Reveal" : "Hide"; });
$("#fnext").addEventListener("click", () => { fi = (fi + 1) % C.length; renderCard(); });
$("#fshuf").addEventListener("click", () => { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } fi = 0; renderCard(); });
renderCard();
}
