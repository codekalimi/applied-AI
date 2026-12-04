/* Tiny SVG toolkit for analogy pictures on concept pages.
   A concept's picture is {alt, key: [[picture part, what it means]], draw: I => [svg strings]}.
   Every shape uses CSS classes (see concept-cards.css .ill) so colours follow light and dark mode.
   Canvas is 600 × 300; keep in-picture labels to 1–3 words and put full meanings in the key. */
window.ILL = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const lines = (x, y, text, o = {}) => {
    const arr = Array.isArray(text) ? text : [text], lh = o.lh || (o.size || 16) * 1.25;
    const y0 = y - (arr.length - 1) * lh / 2;
    return `<text x="${x}" y="${y0}" class="${o.cls || "t"}" text-anchor="${o.anchor || "middle"}" dominant-baseline="middle" font-size="${o.size || 16}"${o.weight ? ` font-weight="${o.weight}"` : ""}>${arr.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("")}</text>`;
  };
  const I = {
    svg: (parts, alt) => `<svg class="ill" viewBox="0 0 600 300" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ahd"/></marker><marker id="aho" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="aho"/></marker></defs><rect x="0" y="0" width="600" height="300" rx="14" class="bg"/>${parts.flat().join("")}</svg>`,
    text: (x, y, t, o) => lines(x, y, t, o),
    /* a person: head + body; o.c = "sky" | "orange" | "ink" | "soft" */
    person: (x, y, o = {}) => `<g><circle cx="${x}" cy="${y - 22}" r="13" class="f-${o.c || "sky"}"/><rect x="${x - 17}" y="${y - 6}" width="34" height="38" rx="14" class="f-${o.c || "sky"}"/>${o.label ? lines(x, y + 48, o.label, {size: o.size || 14, cls: "t soft"}) : ""}</g>`,
    /* speech bubble pointing down-left to (x, y+h) */
    bubble: (x, y, w, h, t, o = {}) => `<g><path d="M${x} ${y} h${w} a10 10 0 0 1 10 10 v${h - 20} a10 10 0 0 1 -10 10 h${-w + 34} l-14 12 l2 -12 h-22 a10 10 0 0 1 -10 -10 v${-(h - 20)} a10 10 0 0 1 10 -10 z" class="${o.accent ? "bub-o" : "bub"}"/>${lines(x + w / 2, y + h / 2, t, {size: o.size || 14, weight: o.weight})}</g>`,
    /* rounded box with optional title strip */
    box: (x, y, w, h, title, o = {}) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="${o.accent ? "box-o" : o.dim ? "box-d" : "box"}"/>${title ? lines(x + w / 2, y + (o.titleY || 20), title, {size: o.size || 15, weight: 600}) : ""}</g>`,
    /* small pill label that maps the picture to the concept (orange = "this means…") */
    tag: (x, y, t, o = {}) => { const w = o.w || Math.max(60, String(t).length * 7.6 + 20); return `<g><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="13" class="${o.soft ? "tag-s" : "tag"}"/>${lines(x, y + 1, t, {size: 13, weight: 600, cls: o.soft ? "t" : "t on-o"})}</g>`; },
    arrow: (x1, y1, x2, y2, o = {}) => `<g><path d="M${x1} ${y1} ${o.curve ? `Q${o.curve[0]} ${o.curve[1]} ` : "L"}${x2} ${y2}" class="${o.accent ? "ar-o" : "ar"}${o.dash ? " dash" : ""}" marker-end="url(#${o.accent ? "aho" : "ah"})"/>${o.label ? lines(o.lx ?? (x1 + x2) / 2, o.ly ?? ((y1 + y2) / 2 - 12), o.label, {size: 13, cls: "t soft"}) : ""}</g>`,
    tick: (x, y) => `<g><circle cx="${x}" cy="${y}" r="11" class="f-good"/><path d="M${x - 5} ${y} l3.5 4 l6.5 -8" class="tickmark"/></g>`,
    cross: (x, y) => `<g><circle cx="${x}" cy="${y}" r="11" class="f-bad"/><path d="M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8" class="tickmark"/></g>`,
    /* a document with lines; o.hl highlights it */
    doc: (x, y, o = {}) => `<g><path d="M${x} ${y} h${(o.w || 34) - 10} l10 10 v${(o.h || 44) - 10} h${-(o.w || 34)} z" class="${o.hl ? "box-o" : "box"}"/>${[0, 1, 2].map(i => `<path d="M${x + 6} ${y + 16 + i * 8} h${(o.w || 34) - 14}" class="ln"/>`).join("")}</g>`,
    pot: (x, y) => `<g><path d="M${x - 34} ${y - 30} h68 l-6 46 a10 10 0 0 1 -10 8 h-36 a10 10 0 0 1 -10 -8 z" class="f-orange"/><path d="M${x - 40} ${y - 32} h80" class="thick"/><path d="M${x + 34} ${y - 22} q22 4 10 22" class="thick nofill"/>${[-14, 0, 14].map(d => `<path d="M${x + d} ${y - 42} q-6 -10 0 -20 q6 -10 0 -20" class="steam"/>`).join("")}</g>`,
    cup: (x, y, o = {}) => `<g><path d="M${x - 12} ${y - 12} h24 l-3 22 h-18 z" class="${o.c ? "f-" + o.c : "f-orange"}"/><path d="M${x + 12} ${y - 8} q9 2 1 11" class="thin nofill"/></g>`,
    jar: (x, y, label, o = {}) => `<g><rect x="${x - 28}" y="${y - 40}" width="56" height="62" rx="10" class="${o.hl ? "box-o" : "box"}"/><rect x="${x - 22}" y="${y - 50}" width="44" height="12" rx="4" class="f-soft"/>${lines(x, y - 8, label, {size: 11.5, weight: 600, lh: 13})}</g>`,
    check: (x, y, on) => `<g><rect x="${x}" y="${y - 9}" width="18" height="18" rx="4" class="${on ? "f-good" : "box"}"/>${on ? `<path d="M${x + 4} ${y} l3.5 4 l6.5 -8" class="tickmark"/>` : ""}</g>`,
    cloud: (x, y, w, h, t) => `<g><ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" class="bub"/><circle cx="${x - w / 2 + 6}" cy="${y + h / 2 + 8}" r="6" class="bub"/><circle cx="${x - w / 2 - 6}" cy="${y + h / 2 + 20}" r="4" class="bub"/>${lines(x, y, t, {size: 14})}</g>`,
    phone: (x, y, t) => `<g><rect x="${x - 34}" y="${y - 60}" width="68" height="120" rx="12" class="box"/><rect x="${x - 26}" y="${y - 44}" width="52" height="26" rx="6" class="f-panel"/>${lines(x, y - 31, t, {size: 9.5, lh: 11})}</g>`,
    speaker: (x, y) => `<g><path d="M${x - 14} ${y - 8} h10 l14 -12 v40 l-14 -12 h-10 z" class="f-ink"/><path d="M${x + 16} ${y - 6} q8 6 0 14 M${x + 22} ${y - 12} q14 12 0 26" class="thin nofill"/></g>`,
    lens: (x, y) => `<g><circle cx="${x}" cy="${y}" r="16" class="lensc"/><path d="M${x + 11} ${y + 11} l14 14" class="thick"/></g>`,
    trophy: (x, y) => `<g><path d="M${x - 18} ${y - 26} h36 v14 a18 18 0 0 1 -36 0 z" class="f-orange"/><path d="M${x - 4} ${y + 6} h8 v10 h10 v8 h-28 v-8 h10 z" class="f-orange"/></g>`,
    stack: (x, y, n, o = {}) => Array.from({length: n}, (_, i) => `<rect x="${x + i * 4}" y="${y - i * 4}" width="${o.w || 40}" height="${o.h || 50}" rx="4" class="${o.dim ? "box-d" : "box"}"/>`).join("")
  };
  return I;
})();
