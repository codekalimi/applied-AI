window.CONCEPTS = [
{
 id: "tools-prompt", emoji: "📜", name: "Giving tools to an LLM through the prompt",
 lead: "An LLM can't press buttons. It only reads and writes text. So we describe the available tools in the prompt and agree on a format; when the model writes a tool request in that format, our code runs it.",
 analogy: {emoji: "📞", title: "a hotel room service menu card", paras: [
  "The guest can't go to the kitchen. But the menu card lists what's available and says \"dial 9 and say the item name\".",
  "The guest reads the card, calls, and the kitchen does the work."],
  punch: "The tool description is the menu card in the prompt."},
 why: {paras: ["This is the core trick behind every agent: text in, text out, plus a convention for asking for actions. Modern APIs formalise it as function calling, but the idea is the same."]},
 steps: ["Write each tool's name, purpose and inputs in the system prompt (or the API's tools field).", "Tell the model the format for using a tool.", "The model writes a tool request.", "Your code detects it, runs the tool, and puts the result back in the conversation.", "The model continues with the result."],
 uses: [
  {t: "Search agent", rows: [["Tool in prompt", "`search(query)`: search the web for current information"]]},
  {t: "Calculator agent", rows: [["Tool in prompt", "`calculator(expression)`: exact arithmetic"]]},
  {t: "Booking assistant", rows: [["Tool in prompt", "`check_availability(date, city)`"]]}],
 helps: ["Understanding how any agent framework works underneath", "Debugging why a tool wasn't used (bad description)", "Building agents without a framework"],
 hurts: ["Vague descriptions", "Custom text formats that the model breaks", "Too many tools in one prompt"],
 oneliner: "LLMs only produce text, so tools are exposed by describing them in the prompt or the API's tool schema and agreeing on a call format; my code parses the model's tool request, executes it and returns the result into the context. Frameworks and native function calling automate exactly this.",
 hook: "The room-service menu card: the guest reads it and calls; the kitchen cooks."
},
{
 id: "cot", emoji: "🧮", name: "Chain-of-thought",
 lead: "Chain-of-thought means asking the model to think step by step before giving the final answer. It improves reasoning, but on its own it can't look anything up.",
 analogy: {emoji: "✏️", title: "rough work in an exam", paras: [
  "Students who do rough work in the margin make fewer silly mistakes than those who write the answer directly."],
  punch: "Chain-of-thought is rough work for the model."},
 why: {paras: ["Writing intermediate steps gives the model room to compute and catch errors. But it only uses what's already in its head, so it can reason perfectly from a wrong fact."]},
 steps: ["Add \"Let's think step by step\" or show worked examples.", "The model writes its reasoning.", "Then it writes a final answer.", "Your code uses only the final answer."],
 uses: [
  {t: "Word problems", rows: [["Effect", "Fewer arithmetic slips"]]},
  {t: "Planning a trip budget", rows: [["Effect", "Each cost item reasoned separately"]]},
  {t: "Logic puzzles", rows: [["Effect", "Better accuracy on multi-step logic"]]}],
 helps: ["Multi-step reasoning", "Understanding the model's logic", "Problems with all needed facts in the prompt"],
 hurts: ["Questions needing fresh facts (no tools)", "Simple tasks (wasted tokens)", "Treating the reasoning text as guaranteed truth"],
 oneliner: "Chain-of-thought prompting has the model generate intermediate reasoning before its answer, improving multi-step reasoning. But it's limited to the model's internal knowledge, which is why ReAct adds actions and observations to ground the reasoning.",
 hook: "Rough work in the exam margin: fewer silly mistakes, but no new facts."
},
{
 id: "react", emoji: "🔁", name: "ReAct: Thought, Action, Observation",
 lead: "ReAct combines reasoning and acting in a loop: the agent writes a Thought, takes an Action with a tool, reads the Observation, and repeats until it can give a Final Answer.",
 analogy: {emoji: "🕵️", title: "a detective solving a case", paras: [
  "Thought: \"The receipt is from a Pune restaurant.\" Action: call the restaurant. Observation: \"He was here at 8 pm.\" Thought: \"So he couldn't be in Mumbai at 9.\"",
  "Each step uses real evidence, not just imagination."],
  punch: "ReAct: think, check, learn, repeat."},
 why: {compare: {head: ["", "Chain-of-thought", "ReAct"], rows: [["Reasons", "✅", "✅"], ["Uses tools", "❌", "✅"], ["Corrects itself from real results", "❌", "✅"]]}},
 steps: ["Thought: decide what's needed next.", "Action: call a tool with input.", "Observation: read the tool's result.", "Repeat while more information is needed.", "Final Answer: respond to the user."],
 uses: [
  {t: "\"MacBook price in euros\"", rows: [["Loop", "Search price in USD → calculator converts → answer"]]},
  {t: "\"Who won yesterday's match?\"", rows: [["Loop", "Search → read scores → answer"]]},
  {t: "Support refund", rows: [["Loop", "Check order → check policy → decide"]]}],
 helps: ["Questions needing current or external facts", "Multi-step tasks", "Explainable agent behaviour"],
 hurts: ["Endless loops without a step limit", "Expensive when every step re-sends the history", "Weak models that break the format"],
 oneliner: "ReAct interleaves reasoning traces with tool actions: Thought, Action, Observation, repeated until a final answer. Grounding each step in real observations reduces hallucination and enables multi-step tasks; it's the loop most agent frameworks implement, with step limits.",
 hook: "The detective: think, check the evidence, update, repeat."
},
{
 id: "react-template", emoji: "📋", name: "The ReAct prompt template and scratchpad",
 lead: "Frameworks like LangChain use a prompt template that lists the tools and the Thought/Action/Observation format, plus a scratchpad where every previous step is pasted back in, so the model remembers what it already did.",
 analogy: {emoji: "🧾", title: "a lab notebook", paras: [
  "A scientist's notebook has the instructions on the first page and every experiment written below it.",
  "Each new experiment starts by reading what's already there."],
  punch: "The scratchpad is the lab notebook the model rereads every step."},
 why: {paras: ["The model has no memory between calls. The scratchpad is how earlier steps reach the next call, which is also why prompts grow, and costs rise, with every step."]},
 steps: ["Template: instructions + tool list + format + the question.", "`{agent_scratchpad}` starts empty.", "After each step, the Thought, Action and Observation are appended.", "The full prompt is sent again for the next step.", "The loop stops at \"Final Answer\"."],
 uses: [
  {t: "LangChain `create_react_agent`", rows: [["Combines", "LLM + prompt template + tools"]]},
  {t: "Debugging", rows: [["Use", "Read the scratchpad to see why the agent did something"]]},
  {t: "Cost control", rows: [["Use", "Trim long observations before appending"]]}],
 helps: ["Understanding agent memory within a task", "Debugging agent steps", "Estimating token cost"],
 hurts: ["Very long tool outputs flooding the scratchpad", "Many steps making each call slower and pricier", "Templates that don't match the model's style"],
 oneliner: "A ReAct template contains the instructions, tool descriptions, the Thought, Action, Observation format and an agent scratchpad where previous steps are appended. Since the model is stateless, the scratchpad is its short-term memory, and its growth drives cost, so I trim observations and cap steps.",
 hook: "The lab notebook: instructions on page one, every experiment below, reread each time."
},
{
 id: "search-tool", emoji: "🌐", name: "Web search as a tool",
 lead: "Search tools like DuckDuckGo, Serper or SerpAPI let an agent get today's information, because the model's own knowledge stops at its training cut-off.",
 analogy: {emoji: "📰", title: "a well-read friend who's been offline for a year", paras: [
  "Your friend knows a lot, but has been trekking in the Himalayas with no internet. Ask about this week's news and they'll guess, unless you hand them today's newspaper."],
  punch: "Search is handing the model today's newspaper."},
 why: {paras: ["Prices, schedules, scores and news change constantly. Search grounds answers in current information and gives sources to cite."]},
 steps: ["The agent decides it needs current info.", "Calls `search(query)`.", "Gets titles, snippets and links.", "Optionally visits the best page for details.", "Answers, citing sources."],
 uses: [
  {t: "Prices", rows: [["Query", "\"MacBook Air M3 price US\""]]},
  {t: "News", rows: [["Query", "\"RBI repo rate today\""]]},
  {t: "Research", rows: [["Query", "\"latest papers on agent evaluation\""]]}],
 tools: "Common tools: DuckDuckGo (free, no key), Serper, SerpAPI, Brave Search, Tavily.",
 helps: ["Time-sensitive questions", "Facts after the model's training cut-off", "Answers that need sources"],
 hurts: ["Snippets that are wrong or out of context", "Rate limits on free search tools", "Untrusted pages carrying prompt injection"],
 oneliner: "Web search tools give agents current information beyond the model's training cut-off by returning results the agent can read and cite. They're essential for time-sensitive questions, but results must be treated as untrusted data and rate limits handled.",
 hook: "Hand the friend back from the Himalayas today's newspaper."
}
];
