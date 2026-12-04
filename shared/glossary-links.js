/* Links each lesson glossary term (table#gloss, first column) to its AI Engineering Dictionary entry
   and adds a "more terms" link under the table. Needs ../../glossary/term-index.js loaded first.
   Lesson glossaries are rendered by app.js, so this runs after it. */
{
const IDX = window.GLOSSARY_INDEX || {};
const DICT = "../../glossary/index.html";
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const find = raw => {
  const n = norm(raw);
  if (IDX[n]) return IDX[n];
  for (const part of raw.split(/\s*[\/,]\s*|\s+vs\s+|\s+and\s+/i)) { const p = norm(part); if (IDX[p]) return IDX[p]; }
  const sing = n.replace(/s$/, ""); if (IDX[sing]) return IDX[sing];
  if (IDX[n + "s"]) return IDX[n + "s"];
  return null;
};
const run = () => {
  const table = document.getElementById("gloss");
  if (!table) return;
  let linked = 0;
  table.querySelectorAll("tbody tr").forEach(tr => {
    const cell = tr.querySelector("td");
    if (!cell || cell.querySelector("a")) return;
    const id = find(cell.textContent);
    if (!id) return;
    const target = cell.querySelector("b") || cell;
    const a = document.createElement("a");
    a.href = DICT + "#" + id;
    a.title = "Open in the AI Engineering Dictionary";
    a.textContent = target.textContent;
    target.textContent = "";
    target.appendChild(a);
    linked++;
  });
  const box = table.closest(".scroll") || table;
  if (!box.nextElementSibling || !box.nextElementSibling.classList.contains("dict-note")) {
    const p = document.createElement("p");
    p.className = "dict-note";
    p.style.cssText = "margin:10px 0 0;font-size:14.5px";
    p.innerHTML = `${linked ? `${linked} of these terms link to their full entry. ` : ""}<a href="${DICT}"><b>Open the AI Engineering Dictionary →</b></a> (every term from every course: meaning, where it's used, how, why and alternatives).`;
    box.after(p);
  }
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
}
