{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* hero ticker */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* ---------- landscape ---------- */
const FW = {
  code: ["Code-based", "Most control. For developers and deep enterprise integration.", [
    ["LangGraph", "LangChain team", "Builds agents as a graph of steps with shared state; its create_react_agent is the one LangChain's docs recommend for production. \"Probably one of the best code-based agentic tools at the moment.\"", "Covered with a hands-on Colab project.", "Open source"],
    ["LangChain", "LangChain team", "The original LLM-application framework; used in lecture 3's first agent. Its older create_react_agent is \"not well suited for production\", per its own docs.", "Used in lecture 3's notebooks.", "Open source"],
    ["LlamaIndex", "LlamaIndex", "Started as a framework for RAG (indexing documents, retrieval), now offers agent workflows. Great for agentic RAG.", "Covered: an agentic RAG project.", "Open source"],
    ["smolagents", "Hugging Face", "Hugging Face's own, very simple agent library: \"the simplest code-based framework to learn\".", "Next lecture: single, multi-agent, browser and vision agents.", "Open source"],
    ["AutoGen", "Microsoft", "Microsoft's multi-agent conversation framework. Popular, but once you know 2–3 code frameworks, others are easy.", "Mentioned only.", "Open source"]
  ]],
  low: ["Low-code", "Visual or very simple building blocks, with the option to edit code.", [
    ["CrewAI", "CrewAI", "Specializes in orchestrating multiple agents (\"crews\"). Python that reads like English: role, goal, backstory.", "Covered: multi-agent systems.", "Open source core"],
    ["Langflow", "DataStax", "A drag-and-drop canvas of components; every block's code can be opened and edited. ~78k GitHub stars.", "Used in this lecture: simple agent and travel planner.", "Open source"],
    ["n8n", "n8n", "Workflow automation with AI Agent nodes, chat models, tools and memory; easy custom code; runs in the browser. ~100k stars.", "A full lecture later, with MCP and monetizing.", "Open source (fair-code licence)"],
    ["Agno", "Agno (formerly Phidata)", "Full-stack framework for multi-agent systems; define agents in a few lines of Python, chat in a browser playground. ~30k stars.", "Shown, not covered.", "Open source"]
  ]],
  no: ["No-code", "No building at all: describe a task, agents do it.", [
    ["OpenAI Deep Research", "OpenAI", "Researches a topic across many sources and writes a report; Claude and Gemini have equivalents.", "Shown in class.", "Closed"],
    ["Manus", "Manus", "Runs agents on its own server and shows live what it's browsing, searching and writing (with a todo.md plan).", "Shown in class.", "Closed"],
    ["Microsoft Copilot Studio", "Microsoft", "No-code agent builder for business users inside Microsoft 365.", "Mentioned.", "Closed"],
    ["Google Vertex AI Agent Builder / ADK", "Google", "No-code agent building in Google Cloud; plus the code-based Agent Development Kit.", "Mentioned.", "ADK open source"]
  ]]
};
let fwSel = ["code", 0];
const renderFw = () => {
  $("#fwCols").innerHTML = Object.entries(FW).map(([k, [name, sub, items]]) => `<div class="fwcol"><h4>${esc(name)}</h4><p class="small muted" style="margin:0 0 4px">${esc(sub)}</p>${items.map((it, i) => `<button class="fwbtn ${fwSel[0] === k && fwSel[1] === i ? "on" : ""}" data-k="${k}" data-i="${i}">${esc(it[0])} <small>· ${esc(it[1])}</small></button>`).join("")}</div>`).join("");
  $$("#fwCols .fwbtn").forEach(b => b.addEventListener("click", () => { fwSel = [b.dataset.k, +b.dataset.i]; renderFw(); }));
  const it = FW[fwSel[0]][2][fwSel[1]];
  $("#fwCard").innerHTML = `<h4>${esc(it[0])} <span class="small muted">· ${esc(FW[fwSel[0]][0])} · ${esc(it[4])}</span></h4><p>${esc(it[2])}</p><p class="small" style="margin:0"><b>In this bootcamp:</b> ${esc(it[3])}</p>`;
};
renderFw();

/* ---------- same agent three families ---------- */
const FAM = {
  code: ['<span class="d"># LangGraph: the model, tools and prompt are Python objects</span>\n<span class="o">from</span> langgraph.prebuilt <span class="o">import</span> create_react_agent\n<span class="o">from</span> langchain_openai <span class="o">import</span> ChatOpenAI\n\nagent = create_react_agent(\n    model=ChatOpenAI(model=<span class="a">"gpt-4o-mini"</span>),\n    tools=[fetch_url, calculator],\n    prompt=<span class="a">"You are a helpful assistant that can use tools."</span>)\n\nagent.invoke({<span class="a">"messages"</span>: [(<span class="a">"user"</span>, <span class="a">"What is 12345 * 56789?"</span>)]})', "<b>Full control</b>: you can add custom tools, change the loop, connect to any internal system, test it, version it. Cost: you need to read and write code."],
  low: ['<span class="d">Langflow canvas</span>\n\n[ Chat Input ] ─────────────┐\n[ URL tool ]  ──tools──┐     ▼\n[ Calculator ]──tools──┴─▶ [ Agent ] ───▶ [ Chat Output ]\n                         model: OpenAI\n                         instructions: "You are a helpful\n                         assistant that can use tools…"\n\n<span class="d">click "Code" on any block to edit the Python behind it</span>', "<b>Visual and fast</b>: drag blocks, wire them, test in the Playground. You can still open the code. Weaker for complex custom tools and deep integration."],
  no: ['<span class="d">Manus / Deep Research</span>\n\nYou: "Compare PostgreSQL and MongoDB for my project and give me a PDF."\n\n<span class="d">[searching…] [browsing…] [creating file…] [updating todo.md…] [writing…]</span>\n\n→ a detailed report appears', "<b>Zero building</b>: you use a finished multi-agent product. You can't change its tools, prompts or model, or plug it deeply into your systems."]
};
let famF = "code";
const renderFam = () => { $$("#famSeg button").forEach(b => b.classList.toggle("on", b.dataset.f === famF)); $("#famView").innerHTML = FAM[famF][0]; $("#famOut").innerHTML = FAM[famF][1] + " Underneath: <b>a model, tools and a prompt</b>."; };
$$("#famSeg button").forEach(b => b.addEventListener("click", () => { famF = b.dataset.f; renderFam(); }));
renderFam();

/* ---------- langflow simple agent ---------- */
let lfM = "url", lfT = [];
const LF = {
  url: {tool: "#nUrl", ans: "Summary: the company focuses on making AI accessible to all; the home page highlights its mission, courses and research.\nTools used: fetch_content_text (URL tool).", note: "It chose the <b>URL tool</b>: the message asked about a web page."},
  math: {tool: "#nCalc", ans: "12345 × 56789 = 701,060,205.\nTool used: evaluate_expression (Calculator).", note: "It chose the <b>Calculator</b>: no URL needed. \"Based on the input text, the agent selects which tool it needs to use.\""}
};
const clearLf = () => { lfT.forEach(clearTimeout); lfT = []; ["#nIn", "#nUrl", "#nCalc", "#nAgent", "#nOut"].forEach(id => $(id).classList.remove("on", "ok")); $("#nOutT").textContent = "…"; };
const runLf = () => {
  clearLf(); const d = LF[lfM], seq = [["#nIn", 0], ["#nAgent", 500], [d.tool, 1100], ["#nAgent", 1700], ["#nOut", 2200]], dl = reduce ? 0 : 1;
  seq.forEach(([id, t], i) => lfT.push(setTimeout(() => { if (i) $(seq[i - 1][0]).classList.replace("on", "ok") || $(seq[i - 1][0]).classList.add("ok"); $(id).classList.remove("ok"); $(id).classList.add("on"); if (i === seq.length - 1) { $("#nOutT").textContent = d.ans; $("#nOut").classList.replace("on", "ok"); $("#lfOut").innerHTML = '<span class="pill g">done</span> ' + d.note; } }, t * dl)));
};
$$("#lfSeg button").forEach(b => b.addEventListener("click", () => { $$("#lfSeg button").forEach(x => x.classList.toggle("on", x === b)); lfM = b.dataset.m; clearLf(); $("#lfOut").textContent = "Press Send."; }));
$("#lfRun").addEventListener("click", runLf);
$("#lfOut").textContent = "Press Send.";

/* ---------- travel planner ---------- */
const TA = [
  ["City Selection Agent", "Search API", "Evaluates potential destinations from the request.", '<span class="o">City Selection Agent ›</span> For museums and history in mid-December: <b>Madrid</b> (Prado, Reina Sofía, Royal Palace), <b>Toledo</b> (day trip), <b>Seville</b> (Alcázar, cathedral). Recommended base: Madrid + Seville.'],
  ["Local Expert Agent", "Search API + URL loader", "Builds an in-depth guide: attractions, customs, unique experiences.", '<span class="t">Local Expert Agent ›</span> Prado opens 10:00 and is free 18:00–20:00; book the Alhambra-style timed entries early; dinner is late (21:00+); many museums close on Mondays; the AVE train Madrid→Seville takes ~2.5 h.'],
  ["Travel Concierge Agent", "Calculator", "Crafts the day-by-day itinerary, weather notes and budget.", '<span class="a">Travel Concierge Agent ›</span> 7 days · Spain · History &amp; museums\nDay 1 (15 Dec): arrive Madrid, Royal Palace…\nDay 2: Prado + Retiro…\nDay 3: Toledo day trip…\nDay 4: AVE to Seville, Alcázar…\n…\nBudget breakdown: flights ₹68,000 · hotels ₹42,000 · food ₹18,000 · entries ₹6,500 · local travel ₹9,000 → <b>≈ ₹1,43,500</b> per person <span class="d">(illustrative)</span>']
];
let trN = 0;
const renderTr = () => {
  $("#trAgents").innerHTML = TA.map(([n, tool, job], i) => `<div class="ag ${i < trN ? "done" : i === trN ? "on" : ""}"><h4>${i + 1}. ${esc(n)}</h4><span class="small">${esc(job)}</span><br><span class="tool">tool: ${esc(tool)}</span>${i < trN ? '<br><span class="pill g" style="margin-top:6px">done</span>' : ""}</div>`).join("");
  $("#trOut").innerHTML = trN ? TA.slice(0, trN).map(a => a[3]).join("\n\n") : '<span class="d">chat input ›</span> Create a trip from Pune to Spain on December 15. The traveler enjoys visiting old museums and historical attractions.';
  $("#trRun").disabled = trN >= TA.length;
  $("#trRun").textContent = trN >= TA.length ? "Itinerary ready" : `Run agent ${trN + 1}: ${TA[trN][0]}`;
};
$("#trRun").addEventListener("click", () => { trN++; renderTr(); });
$("#trReset").addEventListener("click", () => { trN = 0; renderTr(); });
renderTr();

/* ---------- interview ---------- */
const QA = [
  ["Why do agent frameworks exist?", "So you don't hand-write the agent loop, tool plumbing, memory and multi-agent orchestration every time: they package LLM + tools + prompt + loop into reusable building blocks.", "e.g. create_react_agent implements the Thought → Action → Observation loop."],
  ["Code vs low-code vs no-code frameworks?", "Code (LangGraph, LlamaIndex, smolagents) = most control and integration; low-code (n8n, Langflow, CrewAI) = visual or simple, fast prototypes, code optional; no-code (Manus, Deep Research) = use finished agents, no building.", "Choose by who builds and how much control and integration you need."],
  ["Why do enterprises still need code frameworks?", "Deep integration with internal systems, custom tools, testing, versioning and governance need the control only code gives.", "Low-code is great for demos and simple automations."],
  ["LangChain vs LangGraph?", "LangChain came first; its create_react_agent is older and, per its docs, not well suited for production. LangGraph models agents as graphs with state and is recommended for production agents.", "Both implement the same ReAct loop underneath."],
  ["What's special about LlamaIndex?", "It began as a RAG framework (indexing and retrieving documents) and now supports agents, which makes it strong for agentic RAG.", ""],
  ["What is CrewAI good at?", "Orchestrating several agents (a \"crew\"), each defined by a role, goal and backstory; code that reads almost like English.", "Covered later for multi-agent systems."],
  ["Where are the LLM, tools and prompt in a Langflow agent?", "The LLM is the Agent block's model provider; tools are the blocks wired into its tools input; the prompt is its instructions field (and the code behind it).", ""],
  ["Why split a task across several agents (the travel planner)?", "Each agent focuses on one job with its own instructions and tools, so the context stays small and each step is accountable; outputs flow to the next agent.", "Trade-off: more calls, more latency, errors can propagate."],
  ["When would a low-code tool not be enough?", "When you need custom tools (e.g. solving a CAPTCHA), complex logic, deep system integration or rigorous testing.", "Move to a code framework."],
  ["What is a browser agent?", "An agent that controls a web browser itself (navigate, scroll, click, read) to complete tasks, like OpenAI's Operator.", "Built with smolagents next lecture."],
  ["How do no-code research agents like Manus work?", "They run agents in a sandboxed environment that search, browse, keep a to-do plan and write files, coordinating several steps (and often several agents) for you.", "You can't change their tools or prompts."]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["Agentic framework", "A library or platform for building agents from ready-made parts."],
  ["Agentic workflow / application", "An app built from agents and tools to deliver value."],
  ["Code-based framework", "Agents built in code (LangGraph, LlamaIndex, smolagents, AutoGen)."],
  ["Low-code framework", "Visual or very simple building blocks, with optional custom code."],
  ["No-code tool", "Agents you use by describing tasks, with no building."],
  ["LangGraph", "Framework that models agents as graphs of steps with shared state."],
  ["LlamaIndex", "Framework strong in RAG and agentic RAG."],
  ["smolagents", "Hugging Face's simple agent library."],
  ["AutoGen", "Microsoft's multi-agent framework."],
  ["CrewAI", "Framework for teams of role-based agents."],
  ["Langflow", "Drag-and-drop builder for LLM flows and agents."],
  ["n8n", "Workflow automation tool with AI agent nodes."],
  ["Agno", "Multi-agent framework (formerly Phidata)."],
  ["Playground", "Langflow's chat panel for testing a flow."],
  ["Component / node", "A block on a visual canvas: input, tool, agent, model, output."],
  ["Agent instructions", "The system prompt you give an agent block."],
  ["Browser agent", "An agent that operates a web browser itself."],
  ["Vision agent", "An agent that can read images or screenshots."],
  ["Deep Research", "A no-code research agent in ChatGPT, Claude and Gemini."],
  ["Manus", "A no-code agent platform that shows its work live."],
  ["ADK", "Google's Agent Development Kit (code)."],
  ["Open source", "Code anyone can read, use and modify."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
