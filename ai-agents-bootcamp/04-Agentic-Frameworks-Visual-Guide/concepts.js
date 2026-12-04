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
