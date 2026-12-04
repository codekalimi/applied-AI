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
