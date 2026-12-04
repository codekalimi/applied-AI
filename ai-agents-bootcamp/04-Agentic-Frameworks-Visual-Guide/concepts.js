window.CONCEPTS = [
{
 id: "framework", emoji: "🧱", name: "Agent frameworks",
 lead: "An agent framework is a library or platform that gives you ready-made pieces (the agent loop, tool wrappers, memory, multi-agent wiring) so you don't build everything from scratch.",
 analogy: {emoji: "🏠", title: "building a house", paras: [
  "You could make your own bricks, cement and doors. Or buy standard bricks and ready-made doors, and spend your effort on the design."],
  punch: "Frameworks are standard bricks and doors for agents."},
 why: {paras: ["The ReAct loop, tool parsing, retries and tracing are the same in every project. Frameworks give you them for free, so you can focus on prompts, tools and evaluation."]},
 steps: ["Pick a framework for your needs (control vs speed).", "Define the model, tools and prompt in its terms.", "Use its prebuilt agent (e.g. `create_react_agent`).", "Add tracing and evaluation.", "Replace pieces with custom code where you need more control."],
 uses: [
  {t: "LangGraph", rows: [["Gives", "Graph-based agents with state and checkpoints"]]},
  {t: "LlamaIndex", rows: [["Gives", "RAG indexes and agents over your documents"]]},
  {t: "CrewAI", rows: [["Gives", "Role-based multi-agent teams"]]}],
 helps: ["Getting a working agent quickly", "Using well-tested building blocks", "Teams sharing a common structure"],
 hurts: ["Abstractions hiding what's happening when it breaks", "Fast-changing APIs", "Lock-in to one framework's way of thinking"],
 oneliner: "Agent frameworks package the common machinery (agent loop, tool integration, memory, orchestration and tracing hooks) so teams focus on prompts, tools and evaluation. I pick by required control and team skills, keep business logic framework-agnostic, and make sure I understand the loop underneath.",
 hook: "Standard bricks and doors: spend your effort on the house design."
},
{
 id: "code-low-no", emoji: "🎚️", name: "Code vs low-code vs no-code",
 lead: "Code frameworks (LangGraph, LlamaIndex, smolagents) give full control. Low-code tools (n8n, Langflow, CrewAI) offer visual or very simple building blocks with code when needed. No-code products (Manus, Deep Research) let you use agents without building them.",
 analogy: {emoji: "🍛", title: "getting dinner", paras: [
  "**Code**: cook from scratch: total control, most effort.", "**Low-code**: a meal kit: ingredients measured, you can add your own spices.", "**No-code**: order from a restaurant: fastest, but you can't change the recipe."],
  punch: "Cook, meal kit, or restaurant: choose by control vs effort."},
 why: {compare: {head: ["", "Code", "Low-code", "No-code"], rows: [["Control", "Full", "Medium", "Little"], ["Speed to start", "Slowest", "Fast", "Instant"], ["Who builds", "Developers", "Developers + business users", "Anyone"], ["Deep integration", "Best", "Partial", "Minimal"]]}},
 steps: ["Ask who will build and maintain it.", "Ask how deeply it must integrate with your systems.", "Ask how fast you need a prototype.", "Prototype in low/no-code if useful; move to code for control."],
 uses: [
  {t: "Enterprise customer-facing agent", rows: [["Choice", "Code (LangGraph)"]]},
  {t: "Internal ops automation", rows: [["Choice", "Low-code (n8n)"]]},
  {t: "Market research report", rows: [["Choice", "No-code (Deep Research, Manus)"]]}],
 helps: ["Choosing tools in a design discussion", "Matching tools to team skills", "Planning a prototype-to-production path"],
 hurts: ["Using no-code where you need custom tools or integration", "Choosing by popularity (GitHub stars)", "Rewriting prototypes too late"],
 oneliner: "Code frameworks give the most control and integration, low-code tools trade some control for speed with an escape hatch into code, and no-code products let you use finished agents. I choose by who builds and maintains it, how deep the integration must be, and how fast we need results.",
 hook: "Cook from scratch, use a meal kit, or order from a restaurant."
},
{
 id: "langflow", emoji: "🔗", name: "Visual agent builders (Langflow)",
 lead: "Langflow lets you build agents by dragging blocks (chat input, tools, agent, model, output) onto a canvas and wiring them together. You can open any block's code when you need to.",
 analogy: {emoji: "🧩", title: "Lego with instructions", paras: [
  "You snap together ready-made pieces into a working model, and you can see exactly how pieces connect.",
  "If a piece doesn't exist, you can shape a custom one."],
  punch: "Langflow: agent Lego you can see and rearrange."},
 why: {paras: ["Seeing the model, tools and prompt as boxes makes agents understandable for non-developers and speeds up prototyping. It's the same recipe as code: LLM + tools + prompt."]},
 steps: ["Start a new flow or template (e.g. \"Simple Agent\").", "Connect tools (URL reader, calculator) to the Agent block.", "Set the model provider and API key.", "Write agent instructions.", "Test in the Playground; watch each block tick green."],
 uses: [
  {t: "Simple Q&A agent", rows: [["Blocks", "Chat input → Agent (URL tool, calculator) → Chat output"]]},
  {t: "Travel planner", rows: [["Blocks", "City selector → local expert → concierge agents"]]},
  {t: "YouTube insights", rows: [["Blocks", "Comments + transcript tools → insight agent"]]}],
 helps: ["Quick prototypes and demos", "Explaining agents to non-technical people", "Trying ideas before coding"],
 hurts: ["Complex custom logic and tools", "Version control and testing at scale", "Production systems needing deep integration"],
 oneliner: "Langflow is a visual builder where agents are assembled from components such as inputs, tools, an agent block with a model and instructions, and outputs, with code available behind each block. It's great for prototyping and teaching, while code frameworks suit production control.",
 hook: "Agent Lego: snap blocks together and see every connection."
},
{
 id: "multi-agent-pipeline", emoji: "🧑‍🤝‍🧑", name: "Multi-agent pipelines",
 lead: "Instead of one agent doing everything, several agents each do one job in sequence, like the travel planner: city selection agent → local expert agent → travel concierge agent.",
 analogy: {emoji: "🍽️", title: "a restaurant kitchen line", paras: [
  "One cook preps vegetables, another cooks, another plates. Each focuses on their station and passes the dish along."],
  punch: "A multi-agent pipeline is a kitchen line for tasks."},
 why: {paras: ["Each agent gets a smaller, focused prompt and only the tools it needs, so it does its part better, and you can debug each stage separately."]},
 steps: ["Split the task into stages.", "Give each agent its own instructions and tools.", "Pass each agent's output to the next.", "Check the final output."],
 uses: [
  {t: "Trip planning", rows: [["Pipeline", "Choose city (search) → local guide (search + URL) → itinerary + budget (calculator)"]]},
  {t: "Content creation", rows: [["Pipeline", "Research → write → edit"]]},
  {t: "Lead generation", rows: [["Pipeline", "Find leads → research → draft emails"]]}],
 helps: ["Clearly separate stages", "Different tools per stage", "Easier debugging"],
 hurts: ["Errors flowing down the line", "More LLM calls and latency", "Simple tasks that one agent handles well"],
 oneliner: "A multi-agent pipeline splits work into specialised agents that run in sequence, each with focused instructions and tools, passing outputs forward. It improves focus and debuggability, at the cost of more calls and the risk of errors propagating between stages.",
 hook: "The kitchen line: prep, cook, plate, each at their own station."
},
{
 id: "deep-research", emoji: "🔬", name: "Deep research agents",
 lead: "Deep research products (ChatGPT, Claude, Gemini Deep Research, Manus) take a research question and spend minutes searching, reading many sources, and writing a cited report.",
 analogy: {emoji: "🧑‍🎓", title: "a research intern for a day", paras: [
  "You give an intern a question in the morning. They read dozens of articles, take notes, and hand you a report with references by evening."],
  punch: "Deep research: a tireless intern who reads 50 sources and cites them."},
 why: {paras: ["They show what's possible with agents: planning, many searches, reading, and synthesising, with no building required."]},
 steps: ["The agent plans what to research.", "Runs many searches and reads pages.", "Takes notes and checks sources.", "Writes a structured report with citations."],
 uses: [
  {t: "Market research", rows: [["Question", "\"Size of India's EV two-wheeler market\""]]},
  {t: "Technical comparison", rows: [["Question", "\"PostgreSQL vs MongoDB for our use case\""]]},
  {t: "Literature review", rows: [["Question", "\"Recent research on agent evaluation\""]]}],
 helps: ["Broad research questions", "First drafts of reports", "When you don't need to build anything"],
 hurts: ["Questions about private company data", "Over-trusting citations without checking", "Tasks needing integration with your systems"],
 oneliner: "Deep research agents are no-code products that plan, run many searches, read and synthesise sources into a cited report. They're powerful for open research but can't access private systems, so sources still need verification.",
 hook: "A tireless research intern who reads 50 sources by evening."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const bricks = (x, y, n, cls) => Array.from({length: n}, (_, k) => `<rect x="${x + (k % 3) * 34 + (Math.floor(k / 3) % 2) * 17}" y="${y - Math.floor(k / 3) * 20}" width="30" height="16" rx="2" class="${cls}"/>`).join("");
const P = {
 "framework": {
  alt: "Two ways to build a house: make your own bricks, cement and doors, or buy standard bricks and ready-made doors and spend your effort on the design.",
  key: [["Making your own bricks and doors", "writing the agent loop, tool parsing, memory and retries yourself"], ["Standard bricks and ready doors", "a framework's ready parts (LangGraph, CrewAI, smolagents)"], ["Effort on the design", "your time goes into the actual product logic"]],
  draw: I => [
   I.box(18, 24, 270, 200, "From scratch"), I.text(153, 70, "make bricks, cement, doors…", {size: 13.5}), bricks(100, 160, 5, "f-sky"), I.text(153, 200, "months, mostly plumbing", {size: 13, cls: "t soft"}),
   I.box(312, 24, 270, 200, "With a framework", {accent: true}), I.text(447, 70, "buy bricks + ready doors", {size: 13.5}), bricks(370, 170, 15, "f-orange"), `<rect x="500" y="110" width="40" height="76" rx="4" class="box"/>`,
   I.text(447, 210, "effort goes into the design", {size: 13, weight: 600}),
   I.tag(153, 262, "you build the plumbing", {w: 180, soft: true}), I.tag(447, 262, "framework = ready parts", {w: 190})
  ]},
 "code-low-no": {
  alt: "Three ways to get dinner: cook from scratch (code), a meal kit (low-code), or order from a restaurant (no-code). Control goes down and speed goes up from left to right.",
  key: [["Cook from scratch", "code: full control, most effort (Python, LangGraph)"], ["Meal kit", "low-code: visual builder plus custom code (Langflow)"], ["Restaurant order", "no-code: fastest, can't change the recipe"]],
  draw: I => [
   ...[["Code", "cook from scratch"], ["Low-code", "meal kit + your spices"], ["No-code", "order from restaurant"]].map(([h, sub], i) => [
     I.box(18 + i * 196, 20, 172, 170, h, {accent: i === 1}), I.text(104 + i * 196, 64, sub, {size: 13}),
     i === 0 ? I.pot(104, 160) : i === 1 ? I.stack(276, 148, 3, {w: 56, h: 40}) : I.doc(474, 100, {w: 48, h: 62})
   ]),
   I.arrow(40, 214, 570, 214, {accent: true}), I.text(40, 238, "more control", {size: 13, anchor: "start", weight: 600}), I.text(570, 238, "more speed", {size: 13, anchor: "end", weight: 600}),
   I.text(300, 280, "Pick by how much you need to change the recipe", {size: 14, cls: "t soft"})
  ]},
 "langflow": {
  alt: "Lego-like blocks snapped together: Input, Prompt, LLM, Output, with a custom-shaped block for something that doesn't exist yet.",
  key: [["Ready-made pieces", "Langflow components: inputs, prompts, models, tools, outputs"], ["Visible connections", "the flow is a picture you can read"], ["Custom-shaped piece", "a custom Python component when nothing fits"]],
  draw: I => [
   ...[["Chat input", false], ["Prompt", false], ["LLM", true], ["Output", false]].map(([t, on], i) => [
     `<rect x="${24 + i * 146}" y="90" width="112" height="70" rx="8" class="${on ? "box-o" : "box"}"/>`,
     `<rect x="${44 + i * 146}" y="78" width="20" height="12" rx="3" class="f-panel"/><rect x="${96 + i * 146}" y="78" width="20" height="12" rx="3" class="f-panel"/>`,
     I.text(80 + i * 146, 125, t, {size: 14, weight: 600}),
     i < 3 ? I.arrow(138 + i * 146, 125, 168 + i * 146, 125) : ""
   ]),
   `<rect x="226" y="200" width="150" height="50" rx="8" class="box dash"/>`, I.text(301, 225, "custom piece", {size: 13.5, weight: 600}),
   I.arrow(301, 196, 301, 164, {dash: true}),
   I.tag(300, 36, "snap pieces together = Langflow", {w: 240})
  ]},
 "multi-agent-pipeline": {
  alt: "A restaurant kitchen line: one cook preps vegetables, the next cooks, the last plates, each passing the dish along.",
  key: [["Each cook's station", "one agent with one focused job"], ["Passing the dish along", "each agent's output is the next one's input"], ["Plated dish", "the final result of the pipeline"]],
  draw: I => [
   ...[["Prep cook", "chops vegetables", "Agent 1"], ["Line cook", "cooks the curry", "Agent 2"], ["Plater", "plates + garnish", "Agent 3"]].map(([n, job, tag], i) => [
     I.person(100 + i * 200, 90, {c: i === 2 ? "orange" : "sky", label: n}),
     I.box(30 + i * 200, 160, 140, 56, null), I.text(100 + i * 200, 188, job, {size: 13}),
     I.tag(100 + i * 200, 252, tag, {w: 90, soft: i !== 2}),
     i < 2 ? I.arrow(176 + i * 200, 188, 224 + i * 200, 188, {accent: true}) : ""
   ])
  ]},
 "deep-research": {
  alt: "You give an intern a question in the morning; they read dozens of articles and take notes; by evening they hand you a report with references.",
  key: [["Morning question", "the research brief"], ["Reading dozens of articles", "many search and read steps in a loop"], ["Notes", "intermediate findings kept outside the context"], ["Evening report with references", "a cited, structured final report"]],
  draw: I => [
   I.text(80, 30, "Morning", {size: 14, weight: 600}), I.person(80, 120, {c: "sky", label: "You"}), I.bubble(20, 190, 140, 56, ["\"Is solar worth", "it in Pune?\""], {size: 13}),
   I.arrow(124, 120, 200, 120, {accent: true}),
   I.person(236, 130, {c: "orange", label: "Intern = agent"}), I.stack(306, 110, 6, {w: 50, h: 64}), I.text(320, 30, "reads 40 articles", {size: 13.5, weight: 600}),
   I.arrow(390, 120, 450, 120, {accent: true}),
   I.text(520, 30, "Evening", {size: 14, weight: 600}), I.doc(490, 70, {w: 64, h: 84, hl: true}), I.text(522, 176, "report", {size: 13.5, weight: 600}), I.text(522, 196, "+ references", {size: 12.5, cls: "t soft"}),
   I.tag(330, 270, "search → read → note → repeat → write", {w: 290})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
