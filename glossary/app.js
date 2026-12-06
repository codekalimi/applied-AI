/* AI Engineering Dictionary renderer.
   Data: window.TERMS (pushed by terms-*.js) and window.COMPARE (compare.js).
   Term: {t, aka?, keys? (hidden extra names for search and lesson links), cat, meaning, example, how, why, alt?, related[], deep?[lessonCode, conceptId], in?[lessonCode]} */
{
const T = (window.TERMS || []).slice().sort((a, b) => a.t.localeCompare(b.t, "en", {sensitivity: "base"}));
const CMP = window.COMPARE || [];
const CATS = {
  llm: ["🧠", "LLM basics"], prompt: ["✍️", "Prompting"], rag: ["📚", "RAG & search"], agents: ["🤖", "Agents"],
  multi: ["🧑‍🤝‍🧑", "Multi-agent"], evals: ["🧪", "Evals & safety"], prod: ["🚀", "Production"], tools: ["🧰", "Frameworks & tools"]
};
const LESSONS = {
  "aam-001": ["applied-ai-masterclass/001-Prompt-LLMs-Reliably-Visual-Guide", "Course 1 · Lesson 001"],
  "aam-002": ["applied-ai-masterclass/002-Tool-Use-and-RAG-Visual-Guide", "Course 1 · Lesson 002"],
  "aam-003": ["applied-ai-masterclass/003-Building-Agents-Visual-Guide", "Course 1 · Lesson 003"],
  "aam-004": ["applied-ai-masterclass/004-Multi-Agent-and-Memory-Visual-Guide", "Course 1 · Lesson 004"],
  "aam-005": ["applied-ai-masterclass/005-Evals-and-Safety-Visual-Guide", "Course 1 · Lesson 005"],
  "aam-006": ["applied-ai-masterclass/006-Production-and-Gotchas-Visual-Guide", "Course 1 · Lesson 006"],
  "bc-01": ["ai-agents-bootcamp/01-What-Are-AI-Agents-Visual-Guide", "Course 2 · Lecture 01"],
  "bc-02": ["ai-agents-bootcamp/02-Large-Language-Models-Visual-Guide", "Course 2 · Lecture 02"],
  "bc-03": ["ai-agents-bootcamp/03-How-Agents-Work-ReAct-Visual-Guide", "Course 2 · Lecture 03"],
  "bc-04": ["ai-agents-bootcamp/04-Agentic-Frameworks-Visual-Guide", "Course 2 · Lecture 04"],
  "bc-05": ["ai-agents-bootcamp/05-Smolagents-Code-Agents-Visual-Guide", "Course 2 · Lecture 05"],
  "bc-06": ["ai-agents-bootcamp/06-Multi-Agent-and-Browser-Agents-Visual-Guide", "Course 2 · Lecture 06"],
  "bc-07": ["ai-agents-bootcamp/07-Agentic-RAG-LlamaIndex-Visual-Guide", "Course 2 · Lecture 07"],
  "bc-08": ["ai-agents-bootcamp/08-LangGraph-Visual-Guide", "Course 2 · Lecture 08"],
  "bc-09": ["ai-agents-bootcamp/09-CrewAI-Visual-Guide", "Course 2 · Lecture 09"],
  "bc-10": ["ai-agents-bootcamp/10-n8n-Workflow-Automation-Visual-Guide", "Course 2 · Lecture 10"],
  "e2e-00": ["end-to-end-ai-engineering/00-Problem-Framing-and-RAG-Foundations", "Course 3 · Sprint 00"],
  "e2e-01": ["end-to-end-ai-engineering/01-Retrieval-Quality-and-Context-Engineering", "Course 3 · Sprint 01"],
  "e2e-02": ["end-to-end-ai-engineering/02-Agents-and-Agentic-Systems", "Course 3 · Sprint 02"],
  "e2e-03": ["end-to-end-ai-engineering/03-Agentic-RAG-HITL-and-MCP", "Course 3 · Sprint 03"],
  "e2e-04": ["end-to-end-ai-engineering/04-Multi-Agent-Systems-and-A2A", "Course 3 · Sprint 04"],
  "e2e-05": ["end-to-end-ai-engineering/05-Deployment-Cost-Security-and-CICD", "Course 3 · Sprint 05"],
  "e2e-06": ["end-to-end-ai-engineering/06-Real-World-Agentic-Case-Studies", "Course 3 · Sprint 06"],
  "kp-01": ["keerti-agentic-ai-system-design/01-Agents-and-RAG-Foundations", "Course 4 · Lesson 01"],
  "kp-02": ["keerti-agentic-ai-system-design/02-Code-RAG-AST-Lexical-Hybrid-Agentic", "Course 4 · Lesson 02"],
  "kp-03": ["keerti-agentic-ai-system-design/03-RAG-Types-and-Evaluation", "Course 4 · Lesson 03"],
  "kp-04": ["keerti-agentic-ai-system-design/04-Advanced-RAG-and-Context-Engineering", "Course 4 · Lesson 04"],
  "kp-05": ["keerti-agentic-ai-system-design/05-Memory-in-Agentic-Apps", "Course 4 · Lesson 05"],
  "kp-06": ["keerti-agentic-ai-system-design/06-Building-a-Claude-Code-Style-Agent", "Course 4 · Lesson 06"],
  "kp-07": ["keerti-agentic-ai-system-design/07-MCP-and-Skills", "Course 4 · Lesson 07"],
  "kp-08": ["keerti-agentic-ai-system-design/08-Safety-and-Long-Running-Tasks", "Course 4 · Lesson 08"],
  "kp-09": ["keerti-agentic-ai-system-design/09-Production-RAG-Reindexing-Caching-Scaling", "Course 4 · Lesson 09"],
  "kp-10": ["keerti-agentic-ai-system-design/10-Interview-Questions-and-LLMOps", "Course 4 · Lesson 10"],
  "ev-01": ["ai-evals/01-What-Evals-Are-and-the-Lifecycle", "Course 5 · Lesson 01"],
  "ev-02": ["ai-evals/02-Error-Analysis", "Course 5 · Lesson 02"],
  "ev-03": ["ai-evals/03-Collaborative-Evaluation-and-Roles", "Course 5 · Lesson 03"],
  "ev-04": ["ai-evals/04-Automated-Evaluators", "Course 5 · Lesson 04"],
  "ev-05": ["ai-evals/05-Aligning-LLM-Judges", "Course 5 · Lesson 05"],
  "ev-06": ["ai-evals/06-Evaluating-RAG-and-Agents", "Course 5 · Lesson 06"],
  "ev-07": ["ai-evals/07-Building-Test-Sets", "Course 5 · Lesson 07"],
  "ev-08": ["ai-evals/08-Continuous-Human-Review", "Course 5 · Lesson 08"],
  "ev-09": ["ai-evals/09-Production-Monitoring-and-Impact", "Course 5 · Lesson 09"],
  "ev-10": ["ai-evals/10-Cost-Optimization-and-Interview-Prep", "Course 5 · Lesson 10"],
  "slm-01": ["slm-engineering/01-Transformers-from-the-Ground-Up", "Course 6 · Lesson 01"],
  "slm-02": ["slm-engineering/02-Data-Curation-and-Tokenization", "Course 6 · Lesson 02"],
  "slm-03": ["slm-engineering/03-Pretraining-a-125M-SLM", "Course 6 · Lesson 03"],
  "slm-04": ["slm-engineering/04-Fine-Tuning-LoRA-and-Sampling", "Course 6 · Lesson 04"],
  "slm-05": ["slm-engineering/05-RLHF-RLAIF-and-DPO", "Course 6 · Lesson 05"],
  "slm-06": ["slm-engineering/06-RAG-RAFT-and-Evals", "Course 6 · Lesson 06"],
  "slm-07": ["slm-engineering/07-Inference-Engineering", "Course 6 · Lesson 07"],
  "slm-08": ["slm-engineering/08-Cloud-and-Edge-Deployment", "Course 6 · Lesson 08"],
  "gap-01": ["ai-skills-gap/01-Role-Map-and-Gap-Audit", "Course 7 · Lesson 01"],
  "gap-02": ["ai-skills-gap/02-Python-and-LLM-API-Engineering", "Course 7 · Lesson 02"],
  "gap-03": ["ai-skills-gap/03-Vector-Search-Internals", "Course 7 · Lesson 03"],
  "gap-04": ["ai-skills-gap/04-LLM-Security-and-Guardrails", "Course 7 · Lesson 04"],
  "gap-05": ["ai-skills-gap/05-Multimodal-and-Voice-AI", "Course 7 · Lesson 05"],
  "gap-06": ["ai-skills-gap/06-Architecture-Decisions-and-Cost", "Course 7 · Lesson 06"],
  "gap-07": ["ai-skills-gap/07-Enterprise-AI-Platform-and-Governance", "Course 7 · Lesson 07"],
  "gap-08": ["ai-skills-gap/08-GPU-Fundamentals", "Course 7 · Lesson 08"],
  "gap-09": ["ai-skills-gap/09-Distributed-Training", "Course 7 · Lesson 09"],
  "gap-10": ["ai-skills-gap/10-Serving-at-Scale-on-Kubernetes", "Course 7 · Lesson 10"],
  "lfs-01": ["llm-from-scratch/01-Foundations-and-the-Build-Plan", "Course 8 · Lesson 01"],
  "lfs-02": ["llm-from-scratch/02-Tokenization-and-BPE", "Course 8 · Lesson 02"],
  "lfs-03": ["llm-from-scratch/03-Embeddings-and-Positional-Encoding", "Course 8 · Lesson 03"],
  "lfs-04": ["llm-from-scratch/04-Attention-Intuition-and-Dot-Products", "Course 8 · Lesson 04"],
  "lfs-05": ["llm-from-scratch/05-Queries-Keys-Values-and-Softmax", "Course 8 · Lesson 05"],
  "lfs-06": ["llm-from-scratch/06-Causal-and-Multi-Head-Attention", "Course 8 · Lesson 06"],
  "lfs-07": ["llm-from-scratch/07-Transformer-Block-and-GPT-Model", "Course 8 · Lesson 07"],
  "lfs-08": ["llm-from-scratch/08-Training-Loss-and-Backpropagation", "Course 8 · Lesson 08"],
  "lfs-09": ["llm-from-scratch/09-Text-Generation-and-Decoding", "Course 8 · Lesson 09"],
  "lfs-10": ["llm-from-scratch/10-Fine-Tuning-for-Classification", "Course 8 · Lesson 10"],
  "lfs-11": ["llm-from-scratch/11-Instruction-Fine-Tuning-and-Evaluation", "Course 8 · Lesson 11"],
  "lfs-12": ["llm-from-scratch/12-BERT-Masked-LM-and-Modern-Architectures", "Course 8 · Lesson 12"]
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
const slug = s => "t-" + s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const byName = new Map(); T.forEach(t => { byName.set(t.t.toLowerCase(), t); [...(t.aka || "").split(/,\s*/), ...(t.keys || [])].filter(Boolean).forEach(a => { if (!byName.has(a.toLowerCase())) byName.set(a.toLowerCase(), t); }); });
const letterOf = t => { const c = t.t[0].toUpperCase(); return /[A-Z]/.test(c) ? c : "#"; };

const relLinks = t => (t.related || []).map(r => { const x = byName.get(r.toLowerCase()); return x ? `<a href="#${slug(x.t)}" data-jump="${slug(x.t)}">${esc(x.t)}</a>` : `<span class="small muted" style="padding:4px 6px">${esc(r)}</span>`; }).join("");
const deepLink = t => { if (!t.deep) return ""; const [code, id] = t.deep; const L = LESSONS[code]; return L ? `<a class="deep" href="../${L[0]}/concepts.html#${id}">📖 Full explanation with analogy and real-world uses: ${esc(L[1])} →</a>` : ""; };
const seenIn = t => { const codes = [...new Set([...(t.deep ? [t.deep[0]] : []), ...(t.in || [])])].filter(c => LESSONS[c]); return codes.map(c => `<a href="../${LESSONS[c][0]}/index.html">${esc(LESSONS[c][1])}</a>`).join(" · "); };

const termHTML = t => `<details class="term" id="${slug(t.t)}" data-cat="${t.cat}" data-letter="${letterOf(t)}" data-search="${esc((t.t + " " + (t.aka || "") + " " + (t.keys || []).join(" ") + " " + t.meaning).toLowerCase())}">
 <summary><span><span class="tname">${esc(t.t)}</span>${t.aka ? `<span class="aka">also: ${esc(t.aka)}</span>` : ""}</span><span class="pill">${CATS[t.cat][0]} ${esc(CATS[t.cat][1])}</span><span class="gloss">${md(t.meaning)}</span></summary>
 <div class="tbody"><dl class="fields">
  <dt>Where it's used</dt><dd>${md(t.example)}</dd>
  <dt>How it's used</dt><dd>${md(t.how)}</dd>
  <dt>Why use it</dt><dd>${md(t.why)}</dd>
  ${t.alt ? `<dt>Alternatives</dt><dd>${md(t.alt)}</dd>` : ""}
  ${t.related && t.related.length ? `<dt>Related</dt><dd><div class="rel">${relLinks(t)}</div></dd>` : ""}
  ${seenIn(t) ? `<dt>Seen in</dt><dd>${seenIn(t)}</dd>` : ""}
 </dl>${deepLink(t) ? `<p style="margin:10px 0 0">${deepLink(t)}</p>` : ""}</div>
</details>`;

const cmpHTML = c => `<details class="cmp" id="cmp-${c.id}"><summary>⚖️ ${esc(c.title)}</summary><div class="inner">
 <div style="overflow-x:auto"><table class="cmp"><thead><tr>${c.head.map(h => `<th>${md(h)}</th>`).join("")}</tr></thead><tbody>${c.rows.map(r => `<tr>${r.map((x, j) => `<td data-l="${esc(c.head[j] || "")}">${md(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 <p class="pick"><b>Rule of thumb:</b> ${md(c.pick)}</p></div></details>`;

const letters = [...new Set(T.map(letterOf))];
const catCount = k => T.filter(t => t.cat === k).length;
document.title = "AI Engineering Dictionary";
document.body.innerHTML = `
<div class="top"><div class="wrap"><span class="brand">AI Engineering Dictionary</span><nav class="topnav" aria-label="Site"><a href="../index.html">← All courses</a><a href="#compare">Compare</a><a href="#quiz">Quiz me</a></nav></div></div>
<header class="hero"><div class="wrap">
 <p class="kicker">${T.length} terms · ${Object.keys(CATS).length} categories · ${CMP.length} comparisons</p>
 <h1>AI engineering terms, explained in plain English</h1>
 <p>Every term in the same short shape: what it means, where it's used, how and why it's used, what the alternatives are, and related terms. When a term has a full concept card (with an everyday analogy and real-world use cases), the entry links to it.</p>
</div></header>
<div class="toolbar"><div class="wrap">
 <div class="row1"><label class="sr" for="q">Search terms</label><input class="search" id="q" type="search" placeholder="Search ${T.length} terms… e.g. reranker, MCP, idempotency"><div class="row" style="margin:0"><button class="ghost" id="openall">Expand all</button></div></div>
 <div class="cats" role="group" aria-label="Categories"><button class="cat" data-cat="" aria-pressed="true">All<span class="n">${T.length}</span></button>${Object.entries(CATS).map(([k, [e, n]]) => `<button class="cat" data-cat="${k}" aria-pressed="false">${e} ${esc(n)}<span class="n">${catCount(k)}</span></button>`).join("")}</div>
 <nav class="az" aria-label="Jump to letter">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => `<a href="#L-${l}" class="${letters.includes(l) ? "" : "off"}">${l}</a>`).join("")}</nav>
</div></div>
<main class="wrap gmain">
 <section id="compare" aria-label="Comparisons" style="scroll-margin-top:200px">
  <h2 style="font-size:26px;margin:0 0 6px">Compare: the choices people actually make</h2>
  <p class="muted" style="margin:0 0 12px">Side-by-side tables for terms that are real alternatives to each other.</p>
  <div class="cmpgrid">${CMP.map(cmpHTML).join("")}</div>
 </section>
 <h2 style="font-size:26px;margin:30px 0 6px">All terms A–Z</h2>
 <p class="count" id="count"></p>
 <div id="list">${letters.map(l => `<h3 class="letter" id="L-${l}" data-letter="${l}">${l}</h3>` + T.filter(t => letterOf(t) === l).map(termHTML).join("")).join("")}</div>
 <section class="quiz" id="quiz" aria-label="Quiz">
  <h2 style="font-size:24px">Quiz me: which term is this?</h2>
  <p class="qm" id="qm"></p>
  <p class="qa" id="qa" hidden></p>
  <div class="row"><button id="qshow">Reveal the term</button><button class="ghost" id="qnext">Next</button></div>
 </section>
</main>
<footer><div class="wrap">Part of the AI engineering study guides. Entries are short on purpose; follow the deep-dive links for full explanations. <a href="../index.html">Back to all courses</a>.</div></footer>`;

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let cat = "";
const apply = () => {
  const q = $("#q").value.trim().toLowerCase();
  let n = 0;
  $$("details.term").forEach(d => { const show = (!cat || d.dataset.cat === cat) && (!q || d.dataset.search.includes(q)); d.hidden = !show; if (show) n++; });
  $$(".letter").forEach(h => h.hidden = !$$(`details.term[data-letter="${h.dataset.letter}"]`).some(d => !d.hidden));
  $$(".az a").forEach(a => { const l = a.getAttribute("href").slice(3); const any = $$(`details.term[data-letter="${l}"]`).some(d => !d.hidden); a.classList.toggle("off", !any); });
  $("#count").textContent = `Showing ${n} of ${T.length} terms` + (cat ? ` in ${CATS[cat][1]}` : "") + (q ? ` matching "${q}"` : "");
};
$("#q").addEventListener("input", apply);
$$(".cat").forEach(b => b.addEventListener("click", () => { cat = b.dataset.cat; $$(".cat").forEach(x => x.setAttribute("aria-pressed", x === b)); apply(); }));
$("#openall").addEventListener("click", e => { const open = e.currentTarget.textContent === "Expand all"; $$("details.term").forEach(d => { if (!d.hidden) d.open = open; }); e.currentTarget.textContent = open ? "Collapse all" : "Expand all"; });
const openTerm = id => { const d = document.getElementById(id); if (!d) return; if (d.hidden) { cat = ""; $("#q").value = ""; $$(".cat").forEach(x => x.setAttribute("aria-pressed", x.dataset.cat === "")); apply(); } d.open = true; d.scrollIntoView({block: "start", behavior: "instant"}); };
document.addEventListener("click", e => { const a = e.target.closest("[data-jump]"); if (a) { e.preventDefault(); history.replaceState(null, "", "#" + a.dataset.jump); openTerm(a.dataset.jump); } });
const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith("t-")) openTerm(h); };
window.addEventListener("hashchange", fromHash);
let qi = 0, qorder = T.map((_, i) => i).sort(() => Math.random() - .5);
const renderQ = () => { if (!T.length) return; const t = T[qorder[qi]]; $("#qm").innerHTML = "“" + md(t.meaning) + "”"; $("#qa").innerHTML = `<b>${esc(t.t)}</b> · <a href="#${slug(t.t)}" data-jump="${slug(t.t)}">open the entry</a>`; $("#qa").hidden = true; $("#qshow").textContent = "Reveal the term"; };
$("#qshow").addEventListener("click", () => { const a = $("#qa"); a.hidden = !a.hidden; $("#qshow").textContent = a.hidden ? "Reveal the term" : "Hide"; });
$("#qnext").addEventListener("click", () => { qi = (qi + 1) % T.length; renderQ(); });
apply(); renderQ(); fromHash();
}
