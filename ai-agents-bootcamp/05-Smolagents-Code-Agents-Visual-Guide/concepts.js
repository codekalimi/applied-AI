window.CONCEPTS = [
{
 id: "code-vs-tool", emoji: "🐍", name: "Code agents vs tool-calling agents",
 lead: "A tool-calling agent writes each action as a JSON tool call, one at a time. A code agent writes each action as a small Python program that can call tools, loop and use libraries in one go.",
 analogy: {emoji: "📝", title: "giving instructions to an assistant", paras: [
  "Tool-calling: one request form at a time. \"Form: look up price. Country: Germany.\" Then the next form, and the next.",
  "Code agent: one note: \"For each of these 4 countries, look up the price, convert to dollars, tell me the cheapest.\""],
  punch: "Tool agent fills one form at a time; code agent writes one smart note."},
 why: {compare: {head: ["", "Tool-calling agent", "Code agent"], rows: [["Action format", "JSON", "Python code"], ["Steps for 10 items", "~10+ LLM calls", "1–2 calls"], ["Flexibility", "Only predefined tools", "Tools + loops + libraries"], ["Safety", "Safer", "Runs generated code: needs sandboxing"]]}},
 steps: ["The model thinks about what to do.", "Tool agent: outputs one JSON tool call; code agent: outputs a Python snippet.", "Your system executes it (code agent: in a restricted interpreter or sandbox).", "The result becomes the observation.", "Repeat until `final_answer`."],
 uses: [
  {t: "Cheapest country for a phone", rows: [["Code agent", "Loops over countries and uses `min()`"]]},
  {t: "Data analysis", rows: [["Code agent", "Uses pandas to group and chart"]]},
  {t: "Refunds", rows: [["Tool agent", "One strictly typed refund tool: easier to audit"]]}],
 helps: ["Code agents: data work, many items, libraries", "Tool agents: simple, high-risk, auditable actions", "Choosing per task"],
 hurts: ["Code agents without a sandbox", "Small models writing buggy code", "Tool agents doing many repetitive steps"],
 oneliner: "Both run the same Thought, Action, Observation loop; a tool-calling agent emits structured JSON calls while a code agent emits Python that can call tools, loop and use libraries. Code agents are more flexible and use fewer steps but need sandboxed execution; tool-calling agents are simpler and easier to secure.",
 hook: "One form at a time, or one smart note."
},
{
 id: "smolagents", emoji: "🤗", name: "smolagents",
 lead: "smolagents is Hugging Face's small, simple agent library: three things make an agent: an agent type (CodeAgent or ToolCallingAgent), tools, and a model.",
 analogy: {emoji: "🍜", title: "instant noodles", paras: [
  "Noodles, masala, hot water: three things and you have a meal in minutes. You can add vegetables later."],
  punch: "smolagents: agent type + tools + model, ready in minutes."},
 why: {paras: ["It's the gentlest way into code frameworks: a few lines, clear console traces, and it makes the agent loop easy to see."]},
 steps: ["`pip install smolagents`.", "Pick a model (e.g. `InferenceClientModel`, a hosted open model).", "Pick tools (e.g. `DuckDuckGoSearchTool()`).", "`agent = CodeAgent(tools=[...], model=model)`.", "`agent.run(\"your task\")` and read the steps."],
 uses: [
  {t: "Book recommendations", rows: [["Agent", "CodeAgent + web search"]]},
  {t: "Vision", rows: [["Agent", "CodeAgent + GPT-4o, passing images"]]},
  {t: "Multi-agent", rows: [["Agent", "Manager CodeAgent with a managed web agent"]]}],
 helps: ["Learning agents in code", "Quick prototypes", "Using open models from Hugging Face"],
 hurts: ["Complex production workflows needing state and approvals", "Running generated code without a sandbox", "Default models changing under you"],
 oneliner: "smolagents is Hugging Face's minimal agent framework: an agent class (CodeAgent or ToolCallingAgent), a list of tools and a model, run with agent.run. It's great for learning and prototypes, with OpenTelemetry support for tracing.",
 hook: "Instant noodles: three ingredients, an agent in minutes."
},
{
 id: "observability", emoji: "🔭", name: "Observability and tracing (Langfuse)",
 lead: "Observability means being able to see everything your agent did: every LLM call, tool call, prompt, token count, latency and error. Tracing tools like Langfuse record this for every run.",
 analogy: {emoji: "📹", title: "CCTV in a shop", paras: [
  "When stock goes missing, the owner checks the CCTV to see what actually happened, instead of guessing.",
  "Without cameras, it's just arguments."],
  punch: "Tracing is CCTV for your agent."},
 why: {paras: ["Agents are non-deterministic and multi-step; when something goes wrong, the console is too messy to read. Traces show the hidden system prompt, each step and the cost. There's no evaluation without observability."]},
 steps: ["Create a Langfuse project and API keys.", "Install OpenTelemetry instrumentation for your framework.", "Run the agent as usual.", "Open the trace: see steps, prompts, tool calls, tokens, latency.", "Add evaluations on top (LLM-as-judge, human review)."],
 uses: [
  {t: "Debugging a wrong answer", rows: [["Trace shows", "The search returned irrelevant results in step 1"]]},
  {t: "Cost control", rows: [["Trace shows", "Tokens per step growing with history"]]},
  {t: "Learning frameworks", rows: [["Trace shows", "The hidden system prompt smolagents uses"]]}],
 tools: "Common tools: Langfuse, Arize Phoenix, LangSmith, Datadog / OpenTelemetry backends.",
 helps: ["Debugging agents", "Tracking cost and latency", "The base for evaluation"],
 hurts: ["Logging sensitive data without redaction", "Collecting traces nobody reviews", "Paying for huge trace volumes"],
 oneliner: "Observability for agents means tracing every run as spans for LLM calls, tool calls and steps, with prompts, tokens, latency and errors, using OpenTelemetry and backends like Langfuse or Phoenix. It's the prerequisite for debugging and evaluation, with redaction and retention for sensitive data.",
 hook: "CCTV for your agent: see what happened instead of guessing."
},
{
 id: "context-growth", emoji: "📚", name: "Agent memory growth",
 lead: "Each step's thought, action and observation is added to the prompt for the next step. Memory helps the agent remember, but the prompt keeps growing, and so do cost and latency.",
 analogy: {emoji: "📞", title: "a long phone call where you repeat everything", paras: [
  "Imagine each time you speak, you first repeat the entire conversation so far. By minute 20, each sentence takes ages."],
  punch: "Agent memory growth: every step re-reads the whole story so far."},
 why: {paras: ["It explains why long agent runs get slow and expensive, and why techniques like trimming observations, summaries and multi-agent splits matter."]},
 steps: ["Step 1: system prompt + task.", "Step 2: + step 1's thought, action, observation.", "Step N: + everything before.", "Control: trim big observations, summarise old steps, cap steps."],
 uses: [
  {t: "Web research", rows: [["Problem", "Whole web pages pasted into memory"], ["Fix", "Return summaries or snippets only"]]},
  {t: "Chat agents", rows: [["Problem", "Long chat history"], ["Fix", "Window + summary"]]},
  {t: "Multi-step tasks", rows: [["Problem", "60 steps in one context"], ["Fix", "Split across agents"]]}],
 helps: ["Explaining cost and latency growth", "Designing tool outputs", "Deciding when to split agents"],
 hurts: ["Huge observations", "No step limits", "Summaries dropping key facts"],
 oneliner: "Agent memory within a run is the accumulating context: each step's thought, action and observation is appended to the prompt, so tokens and latency grow with steps. I control it by keeping tool outputs small, summarising older steps, capping steps and splitting work across agents.",
 hook: "A phone call where you repeat everything before every sentence."
},
{
 id: "sandbox", emoji: "🧪", name: "Sandboxed code execution",
 lead: "A sandbox is an isolated environment where agent-written code can run without touching your real system, secrets or network.",
 analogy: {emoji: "🏖️", title: "a children's sandpit", paras: [
  "Kids can dig, build and knock things over in the sandpit. Whatever they do, the living room stays clean."],
  punch: "The sandbox is the sandpit: play freely, the house stays safe."},
 why: {paras: ["Code agents execute model-written code. A prompt injection or bug could read your API keys or delete files. A sandbox limits the damage."]},
 steps: ["Run generated code in an isolated container or microVM (E2B, Docker, Modal…).", "No secrets in the sandbox environment.", "Limit network, CPU, memory and time.", "Allow-list Python imports.", "Destroy the sandbox after the run."],
 uses: [
  {t: "Data analysis agent", rows: [["Sandbox", "Runs pandas on uploaded CSVs only"]]},
  {t: "Coding assistant", rows: [["Sandbox", "Runs tests in a throwaway container"]]},
  {t: "Public demo", rows: [["Sandbox", "No access to company systems at all"]]}],
 helps: ["Any code agent used by real users", "Untrusted inputs or web content", "Compliance requirements"],
 hurts: ["Extra latency to start sandboxes", "Infrastructure cost", "Restrictions that block legitimate work"],
 oneliner: "Because code agents execute model-generated code, I run it in an isolated sandbox with no secrets, restricted network, resource and time limits and allow-listed imports, destroyed after each run. smolagents' local interpreter restrictions help, but they're not a security boundary for real users.",
 hook: "The sandpit: dig freely, the living room stays clean."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "code-vs-tool": {
  alt: "Left: four separate request forms, one per country, each a round trip. Right: one note saying 'for each of these 4 countries, look up the price, convert to dollars, tell me the cheapest'.",
  key: [["One form at a time", "tool calling: one JSON call per LLM step"], ["One note with a loop", "code agent: a short program with loops and variables"], ["Fewer trips", "fewer LLM calls, so less cost and latency"]],
  draw: I => [
   I.box(18, 20, 270, 220, "Tool calling"),
   ...["Germany", "France", "Japan", "India"].map((c, i) => [`<rect x="40" y="${58 + i * 42}" width="160" height="32" rx="6" class="box"/>`, I.text(120, 74 + i * 42, "Form: price, " + c, {size: 12.5}), I.text(246, 74 + i * 42, "trip " + (i + 1), {size: 12, cls: "t soft"})]),
   I.box(312, 20, 270, 220, "Code agent", {accent: true}),
   I.text(330, 70, "for c in countries:", {size: 13.5, anchor: "start", weight: 600}), I.text(350, 98, "p = price(c)", {size: 13.5, anchor: "start"}), I.text(350, 126, "usd = convert(p)", {size: 13.5, anchor: "start"}), I.text(330, 154, "print(min(...))", {size: 13.5, anchor: "start"}),
   I.text(447, 208, "one trip", {size: 14, weight: 700}),
   I.tag(153, 270, "4 LLM steps", {w: 110, soft: true}), I.tag(447, 270, "1 LLM step", {w: 110})
  ]},
 "smolagents": {
  alt: "Instant noodles: noodles plus masala plus hot water make a meal in minutes; you can add vegetables later.",
  key: [["Noodles", "the model"], ["Masala", "the tools"], ["Hot water", "the agent loop (CodeAgent)"], ["Vegetables added later", "extras: memory, more tools, planning"]],
  draw: I => [
   ...[["Noodles", "model", "the brain"], ["Masala", "tools", "what it can do"], ["Hot water", "CodeAgent loop", "makes it run"]].map(([h, tag, sub], i) => [
     I.box(18 + i * 150, 60, 120, 90, h, {accent: i === 2}), I.text(78 + i * 150, 116, sub, {size: 12.5, cls: "t soft"}), I.tag(78 + i * 150, 186, tag, {w: 120, soft: i !== 2}),
     i < 2 ? I.text(150 + i * 150, 106, "+", {size: 24, weight: 700}) : ""
   ]),
   I.text(462, 106, "=", {size: 24, weight: 700}),
   I.pot(530, 116), I.text(530, 166, "a working agent", {size: 13, weight: 600}),
   I.text(300, 252, "in a few lines of code; add more later", {size: 14, cls: "t soft"})
  ]},
 "observability": {
  alt: "A shop owner checks the CCTV recording frame by frame to see what happened, instead of arguing and guessing.",
  key: [["CCTV recording", "traces of every step: prompts, tool calls, outputs, tokens, time"], ["Frame by frame", "spans you can step through"], ["Seeing what actually happened", "debugging from evidence instead of guessing"]],
  draw: I => [
   `<rect x="30" y="30" width="50" height="26" rx="5" class="f-ink"/><path d="M80 43 l20 -10 v20 z" class="f-ink"/>`, I.text(110, 46, "CCTV = tracing", {size: 14, anchor: "start", weight: 600}),
   ...[["Step 1", "Thought: search prices"], ["Step 2", "Tool: search(...) 1.2s"], ["Step 3", "Error: bad JSON"], ["Step 4", "Retry → answer"]].map(([h, b], i) => [
     I.box(18 + i * 144, 90, 132, 100, h, {accent: i === 2}), I.text(84 + i * 144, 150, b.split(": ").length > 1 ? [b.split(": ")[0] + ":", b.split(": ")[1]] : b, {size: 12.5})
   ]),
   I.person(520, 236, {c: "orange"}), I.text(470, 244, "owner sees what happened", {size: 13.5, anchor: "end", weight: 600})
  ]},
 "context-growth": {
  alt: "A phone call where before every sentence you repeat the whole conversation so far: each turn's bar is longer than the last.",
  key: [["Repeating everything before each sentence", "the full history is sent to the model on every step"], ["Bars getting longer", "input tokens grow each step"], ["Minute 20 takes ages", "cost and latency rise; old details get lost"]],
  draw: I => [
   ...[1, 2, 3, 4, 5].map(i => [
     I.text(60, 34 + i * 40, "Turn " + i, {size: 13.5, anchor: "start"}),
     `<rect x="130" y="${22 + i * 40}" width="${i * 70}" height="22" rx="5" class="f-sky"/>`,
     `<rect x="${130 + i * 70 - 34}" y="${22 + i * 40}" width="34" height="22" rx="5" class="f-orange"/>`
   ]),
   `<rect x="130" y="258" width="30" height="14" rx="3" class="f-sky"/>`, I.text(168, 266, "repeated history", {size: 12.5, anchor: "start", cls: "t soft"}),
   `<rect x="320" y="258" width="30" height="14" rx="3" class="f-orange"/>`, I.text(358, 266, "new sentence", {size: 12.5, anchor: "start", cls: "t soft"})
  ]},
 "sandbox": {
  alt: "Kids dig, build and knock things over in a sandpit; a wall keeps the living room clean whatever they do.",
  key: [["Sandpit", "an isolated sandbox (container, E2B, Docker, WASM)"], ["Kids knocking things over", "model-written code that may be buggy or unsafe"], ["Clean living room", "your real machine, files and secrets, untouched"]],
  draw: I => [
   I.box(18, 40, 300, 200, "Sandpit = sandbox", {accent: true}),
   I.person(90, 150, {c: "orange"}), I.person(220, 150, {c: "orange"}),
   `<rect x="130" y="190" width="40" height="30" rx="4" class="box-d"/><rect x="150" y="168" width="40" height="22" rx="4" class="box-d" transform="rotate(20 170 179)"/>`,
   I.text(168, 230, "model's code runs here", {size: 12.5, cls: "t soft"}),
   `<rect x="334" y="30" width="12" height="220" rx="3" class="f-ink"/>`, I.text(340, 270, "wall", {size: 12.5, cls: "t soft"}),
   I.box(362, 40, 220, 200, "Living room"), I.text(472, 120, "your files", {size: 14}), I.text(472, 146, "your secrets", {size: 14}), I.tick(472, 196)
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
