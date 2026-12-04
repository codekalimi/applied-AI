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

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "tools-prompt": {
  alt: "A hotel guest reads the room-service menu card, dials 9 and says the item name; the kitchen does the work and sends it up.",
  key: [["Menu card in the room", "tool descriptions placed in the prompt"], ["\"Dial 9 and say the item\"", "the format the model must use to call a tool"], ["Kitchen", "your code, which actually runs the tool"], ["Food sent up", "the tool result returned to the model"]],
  draw: I => [
   I.person(60, 160, {c: "sky", label: "Guest = LLM"}),
   I.box(120, 30, 190, 190, "Menu card", {accent: true}),
   ...["Masala tea", "Sandwich", "Laundry"].map((t, i) => I.text(140, 78 + i * 32, "• " + t, {size: 14, anchor: "start"})),
   I.text(215, 196, "\"dial 9 + item name\"", {size: 12.5, weight: 600}),
   I.arrow(314, 100, 400, 100, {accent: true, label: "call", lx: 357, ly: 86}),
   I.box(404, 30, 178, 176, "Kitchen = your code"), I.pot(493, 166),
   I.arrow(400, 150, 314, 190, {dash: true, label: "food sent up", lx: 362, ly: 218}),
   I.tag(215, 262, "menu = tool descriptions", {w: 190}), I.tag(493, 262, "kitchen runs the tool", {w: 160})
  ]},
 "cot": {
  alt: "Two exam papers: one with only the final answer, which is wrong; one with rough work in the margin, which is right.",
  key: [["Answer written directly", "the model answering with no reasoning"], ["Rough work in the margin", "chain-of-thought: reasoning steps first"], ["Fewer silly mistakes", "better accuracy on multi-step problems"]],
  draw: I => [
   I.box(18, 24, 270, 200, "Answer only"), I.text(153, 90, "48 × 25 = ?", {size: 16}), I.text(153, 140, "Answer: 1,000", {size: 16, weight: 700}), I.cross(153, 186),
   I.box(312, 24, 270, 200, "With rough work", {accent: true}), I.text(330, 76, "48 × 25 = ?", {size: 15, anchor: "start"}),
   `<path d="M470 54 V214" class="ln dash"/>`, I.text(526, 76, "rough:", {size: 12, cls: "t soft"}), I.text(526, 102, "48 × 100", {size: 12.5}), I.text(526, 124, "= 4,800", {size: 12.5}), I.text(526, 146, "÷ 4", {size: 12.5}),
   I.text(330, 150, "Answer: 1,200", {size: 15, anchor: "start", weight: 700}), I.tick(390, 186),
   I.tag(300, 262, "rough work = chain-of-thought", {w: 230})
  ]},
 "react": {
  alt: "A detective's chain: a thought about a Pune receipt, the action of calling the restaurant, the observation that he was there at 8 pm, and the conclusion that he couldn't be in Mumbai at 9.",
  key: [["Thought", "the model reasons about what to do"], ["Action", "a tool call: calling the restaurant"], ["Observation", "the real result, added to the context"], ["Next thought", "reasoning that now uses real evidence"]],
  draw: I => [
   ...[["Thought", ["Receipt is from", "a Pune restaurant"]], ["Action", ["Call the", "restaurant"]], ["Observation", ["\"He was here", "at 8 pm\""]], ["Thought", ["Couldn't be in", "Mumbai at 9"]]].map(([h, body], i) => [
     I.box(14 + i * 148, 60, 128, 120, h, {accent: i === 1 || i === 2}), I.text(78 + i * 148, 130, body, {size: 12.5}),
     i < 3 ? I.arrow(144 + i * 148, 120, 160 + i * 148, 120) : ""
   ]),
   I.arrow(500, 186, 90, 186, {dash: true, curve: [300, 250]}), I.text(300, 238, "repeat until solved", {size: 13, cls: "t soft"}),
   I.tag(300, 30, "think → act → observe → think", {w: 240})
  ]},
 "react-template": {
  alt: "A scientist's lab notebook: instructions on the first page, then every experiment written below; before each new experiment the scientist rereads the whole notebook.",
  key: [["First page instructions", "the system prompt: rules and tool list"], ["Each experiment written below", "the scratchpad: every Thought, Action and Observation so far"], ["Rereading before the next experiment", "the whole prompt is sent to the model again every step"], ["Notebook getting thicker", "context and cost grow every step"]],
  draw: I => [
   I.box(18, 18, 330, 264, "Lab notebook", {accent: true}),
   `<rect x="36" y="54" width="294" height="54" rx="6" class="box-d"/>`, I.text(183, 74, "Page 1: instructions", {size: 14, weight: 600}), I.text(183, 96, "+ list of tools", {size: 12.5, cls: "t soft"}),
   ...["Exp 1: thought, action, result", "Exp 2: thought, action, result", "Exp 3: ___ (next)"].map((t, i) => I.text(40, 140 + i * 40, t, {size: 14, anchor: "start", weight: i === 2 ? 700 : null})),
   I.person(470, 160, {c: "sky", label: "Scientist = LLM"}),
   I.arrow(440, 130, 352, 90, {accent: true, curve: [400, 80]}), I.text(470, 64, "rereads it all", {size: 13, weight: 600}), I.text(470, 86, "every step", {size: 13, cls: "t soft"}),
   I.tag(470, 262, "scratchpad grows each step", {w: 200})
  ]},
 "search-tool": {
  alt: "A well-read friend back from a year of trekking without internet guesses this week's news, until you hand them today's newspaper.",
  key: [["Well-read friend", "the LLM: lots of knowledge, up to its training cutoff"], ["A year offline", "the knowledge cutoff"], ["Guessing the news", "hallucinating about recent events"], ["Today's newspaper", "a search tool returning fresh results"]],
  draw: I => [
   I.person(120, 170, {c: "sky", label: "Friend (offline 1 year)"}), I.bubble(40, 30, 200, 56, ["\"This week's news?", "Umm… I'll guess\""], {size: 13.5}),
   I.person(480, 170, {c: "orange", label: "You"}),
   I.doc(296, 110, {w: 60, h: 76, hl: true}), I.text(326, 206, "today's paper", {size: 13, weight: 600}),
   I.arrow(450, 150, 364, 150, {accent: true}), I.arrow(290, 150, 160, 150, {accent: true}),
   I.tag(130, 268, "knowledge cutoff", {w: 140, soft: true}), I.tag(420, 268, "search = today's newspaper", {w: 210})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
