window.CONCEPTS = [
{
 id: "agent-control-flow", emoji: "🧠", name: "An agent: the LLM decides the control flow",
 lead: "In a normal LLM app, your code fixes the steps (retrieve, then answer). In an agent, the LLM looks at the situation and decides the next step itself: call a tool, ask for more, or answer, looping until the goal is reached.",
 analogy: {emoji: "🩺", title: "a family doctor", paras: [
  "A doctor doesn't run the same tests on every patient. She listens, orders a blood test if needed (tool), reads the report (observation), maybe orders an X-ray, and stops when she can diagnose."],
  punch: "Listen, test, read the report, decide again."},
 why: {paras: ["Some tasks can't be scripted in advance: the next step depends on what you find. Agents handle those, at the cost of more calls, latency and unpredictability."]},
 steps: ["Give the LLM the goal, context and a list of tools.", "Think: it reasons about what to do.", "Act: it calls a tool or answers.", "Observe: the tool result is added to the state.", "Repeat until a final answer or a limit."],
 uses: [
  {t: "Shopping assistant", rows: [["Loop", "Search products → refine search → answer with references"]]},
  {t: "Support copilot", rows: [["Loop", "Look up order → check policy → draft reply"]]},
  {t: "Research assistant", rows: [["Loop", "Search → read → search again → summarise"]]}],
 tools: "LangGraph (course), OpenAI/Anthropic tool calling, smolagents, CrewAI.",
 helps: ["Open-ended, multi-step tasks", "Tasks where the path depends on results"],
 hurts: ["Simple questions a RAG call answers", "Tight latency budgets", "Unbounded loops without limits"],
 oneliner: "An agent is a system where the LLM decides the control flow through a think-act-observe loop with tools, rather than following a fixed chain; I use one only when steps can't be scripted, and always with limits.",
 hook: "Listen, test, read, decide."
},
{
 id: "tool-calling-schemas", emoji: "🛎️", name: "Tool calling: names, descriptions and schemas",
 lead: "You describe each tool to the model (name, what it does, typed arguments). The model replies with a structured request to call one; your code runs it and sends back the result. The model never executes anything itself.",
 analogy: {emoji: "🧑‍🍳", title: "a waiter's order slip", paras: [
  "The waiter (model) can't cook. He reads the menu (tool descriptions), writes a precise slip for the kitchen ('2 masala dosa, less oil'), and the kitchen (your code) cooks and sends the plate back."],
  punch: "The model writes the slip; your code cooks."},
 why: {paras: ["LLMs have knowledge cut-offs, weak exact maths and no access to your systems. Tools give them live data and actions, and make answers auditable."]},
 steps: ["Write a function with typed parameters and a clear docstring.", "Bind tools to the model (schemas sent with the request).", "Model returns text or a tool call (name + JSON args).", "Validate arguments; execute; return a tool message.", "Loop until the model answers."],
 uses: [
  {t: "Retrieval as a tool", rows: [["Tool", "get_formatted_item_context(query, top_k)"]]},
  {t: "Stock check", rows: [["Tool", "check_stock(product_id)"]]},
  {t: "Calculator", rows: [["Tool", "calculate_sum(a, b)"]]}],
 tools: "@tool and bind_tools (LangChain), ToolNode (LangGraph), provider function calling, MCP (Sprint 3).",
 helps: ["Live, private or exact information", "Taking actions in systems"],
 hurts: ["Vague or overlapping tool descriptions", "Unvalidated arguments", "Too many tools in one prompt"],
 oneliner: "Tool calling sends typed tool schemas with the request; the model returns a structured call that my code validates and executes, returning the result as a tool message, so descriptions are effectively prompts.",
 hook: "The model writes the slip; your code cooks."
},
{
 id: "workflow-patterns", emoji: "🚉", name: "Agentic workflow patterns",
 lead: "Five reusable patterns cover most single-agent systems: prompt chaining (fixed steps), routing (send to the right path), parallelisation (do parts at once), orchestrator-workers (plan and delegate at run time) and evaluator-optimizer (generate, check, improve).",
 analogy: {emoji: "🚆", title: "how a busy railway station handles passengers", paras: [
  "A queue moves counter to counter (chaining). The enquiry desk points you to the right platform (routing). Many ticket windows serve people at once (parallel). The station master assigns staff as problems appear (orchestrator). The TTE checks tickets and sends people back if something's wrong (evaluator)."],
  punch: "Queue, enquiry desk, many windows, station master, TTE."},
 why: {compare: {head: ["Pattern", "Use when"], rows: [["Prompt chaining", "Steps are known"], ["Routing", "Inputs fall into types"], ["Parallelisation", "Parts are independent"], ["Orchestrator-workers", "Subtasks decided at run time"], ["Evaluator-optimizer", "Clear criteria to check against"]]}},
 steps: ["Ask: can one RAG call do it?", "If steps are known, chain them.", "Add routing for distinct input types.", "Parallelise independent parts.", "Use an orchestrator only for unpredictable subtasks.", "Add an evaluator loop where criteria are clear; cap rounds."],
 uses: [
  {t: "Capstone router", rows: [["Pattern", "Routing: product questions vs everything else"]]},
  {t: "Capstone query expansion", rows: [["Pattern", "Parallelisation with LangGraph Send"]]},
  {t: "Report writing", rows: [["Pattern", "Evaluator-optimizer against a rubric"]]}],
 tools: "LangGraph (nodes, conditional edges, Send), plain Python, any LLM API.",
 helps: ["Predictable, testable systems", "Choosing autonomy deliberately"],
 hurts: ["Stacking patterns without evidence", "Free agents where a chain would do"],
 oneliner: "Most agentic systems compose five patterns: chaining, routing, parallelisation, orchestrator-workers and evaluator-optimizer; I start with the simplest and add autonomy only when evals show it's needed.",
 hook: "Queue, desk, windows, master, TTE."
},
{
 id: "query-expansion", emoji: "🛍️", name: "Query expansion with parallel retrieval",
 lead: "A question with several intents ('a tablet for my kid, a watch for me, a laptop for my wife') retrieves badly as one vector. An LLM rewrites it into separate focused queries, each is retrieved in parallel, and one answer is composed from all results.",
 analogy: {emoji: "🏬", title: "a family splitting the shopping list at a mall", paras: [
  "Instead of everyone wandering the mall together looking for everything, one person goes to the electronics store, another to the watch shop, another to the laptop counter, and they meet at the food court with what they found."],
  punch: "Split the list, shop in parallel, meet at the food court."},
 why: {paras: ["One embedding of a multi-intent question averages the intents and finds mediocre matches for each. Separate queries find the best match per intent."]},
 steps: ["Detect or always run expansion on the question.", "LLM outputs a list of statements (structured output).", "Fan out retrieval per statement (LangGraph Send).", "Collect results in state (append reducer).", "Aggregator writes one answer with references."],
 uses: [
  {t: "Shopping", rows: [["Example", "Gift list for three people"]]},
  {t: "Travel", rows: [["Example", "Flights, hotel and visa questions in one message"]]},
  {t: "Support", rows: [["Example", "Billing and login problem together"]]}],
 tools: "Structured outputs (Pydantic), LangGraph Send for fan-out, any retriever.",
 helps: ["Multi-intent or compound questions", "Vague queries that benefit from rephrasing"],
 hurts: ["Simple single-intent questions (extra call)", "Over-expansion into irrelevant queries"],
 oneliner: "For multi-intent questions I expand the query into focused statements with structured output, fan out retrieval in parallel, and aggregate one grounded answer, which raises recall per intent.",
 hook: "Split the list, meet at the food court."
},
{
 id: "termination-safeguards", emoji: "🛑", name: "Termination criteria and safeguards",
 lead: "Rules that decide when an agent stops and what it may never do: a final-answer signal, a maximum number of iterations, time and token budgets, loop detection, and limits on risky tools.",
 analogy: {emoji: "🏏", title: "an over in cricket", paras: [
  "A bowler gets six balls, then the over ends, however it's going. The umpire also stops play for rain or bad light. Rules end things even when the players would carry on."],
  punch: "Six balls, then the over ends."},
 why: {paras: ["Without limits, agents loop on bad tool results, burn money and time out. A graceful fallback ('I couldn't find that') is far better than an endless or rambling run."]},
 steps: ["Define a final-answer signal in the output schema.", "Cap iterations (e.g. 3 tool rounds).", "Set time and token budgets per request.", "Detect repeated identical tool calls.", "Return a fallback answer when a limit hits.", "Log and alert on cap-hit rates."],
 uses: [
  {t: "Capstone", rows: [["Rule", "end if final_answer or iteration > 2"]]},
  {t: "Research agent", rows: [["Rule", "Stop after 10 searches or 60 seconds"]]},
  {t: "Coding agent", rows: [["Rule", "Stop when tests pass or after 5 attempts"]]}],
 tools: "LangGraph conditional edges and recursion limits, timeouts, token counters in traces.",
 helps: ["Predictable cost and latency", "Avoiding runaway loops"],
 hurts: ["Caps set too low for genuinely long tasks", "Fallbacks that hide real failures (log them)"],
 oneliner: "Every agent gets explicit termination: a final-answer signal, an iteration cap, time and token budgets and loop detection, with a graceful fallback and alerts on how often limits are hit.",
 hook: "Six balls, then the over ends."
},
{
 id: "agent-memory", emoji: "🗄️", name: "Agent memory: short-term and long-term",
 lead: "Short-term memory keeps the current conversation (per thread). Long-term memory keeps useful facts across sessions, like preferences, in a store the agent can search, often retrieved before answering or saved after.",
 analogy: {emoji: "🏪", title: "a kirana shopkeeper", paras: [
  "During your visit he remembers what you just asked for. Over the years he remembers you buy Amul butter and pay monthly, and greets you with it."],
  punch: "Today's list, and years of habits."},
 why: {compare: {head: ["", "Short-term", "Long-term"], rows: [["Scope", "One thread", "Across sessions"], ["Stored in", "Checkpointer", "Store / vector DB"], ["Risk", "Context too long", "Stale facts, privacy"]]}},
 steps: ["Keep conversation state per thread ID (checkpointer).", "Trim or summarise long histories.", "Decide what deserves long-term storage.", "Retrieve memories before answering, or via a memory tool.", "Write new facts after responses; update or delete stale ones.", "Get consent and protect personal data."],
 uses: [
  {t: "Shopping assistant", rows: [["Short-term", "\"Show me cheaper ones\" refers to the last results"], ["Long-term", "Prefers Sony, budget ~$100"]]},
  {t: "Personal assistant", rows: [["Long-term", "Name, timezone, meeting habits"]]}],
 tools: "LangGraph checkpointers (InMemorySaver, Postgres), LangGraph store, Mem0, vector DBs.",
 helps: ["Multi-turn conversations", "Personalisation"],
 hurts: ["Storing everything forever", "Memories that contradict new facts", "Privacy without consent"],
 oneliner: "Short-term memory is thread-scoped state saved by a checkpointer; long-term memory is a searchable store used via pre-prompt retrieval, a memory tool or post-response writing, with care for staleness and privacy.",
 hook: "Today's list, years of habits."
},
{
 id: "reflection-loop", emoji: "🔁", name: "Reflection: critique and revise",
 lead: "After producing an answer, the agent (or a second model) critiques it against the instructions and facts, then revises it, possibly a few times, before returning it.",
 analogy: {emoji: "🧮", title: "a CA rechecking a tax return", paras: [
  "Before filing, a chartered accountant goes through the return line by line against the documents, marks what's wrong, fixes it, and only then submits."],
  punch: "Check line by line before you file."},
 why: {paras: ["A second look catches hallucinations and instruction violations. It costs extra calls and latency, so it pays off where quality matters more than speed."]},
 steps: ["Generate a draft.", "Critique it with explicit criteria (facts vs context, format, policy).", "If issues are found, revise with the critique.", "Stop when the critique passes or after N rounds.", "Measure quality gain vs added latency."],
 uses: [
  {t: "Product comparisons", rows: [["Check", "Every spec matches the retrieved listing"]]},
  {t: "Customer emails", rows: [["Check", "Tone, policy, no promises we can't keep"]]},
  {t: "Code generation", rows: [["Check", "Runs tests; fixes failures"]]}],
 tools: "LangGraph generate/reflect loops, separate judge models, rubric prompts.",
 helps: ["High-value answers", "Tasks with checkable criteria"],
 hurts: ["Latency-sensitive chat", "Vague critique prompts (no real improvement)"],
 oneliner: "Reflection adds a critique-then-revise step with explicit criteria and a round limit, trading latency for fewer hallucinations; I apply it selectively where measured quality gains justify it.",
 hook: "Check line by line before you file."
},
{
 id: "trajectory-eval", emoji: "🛣️", name: "Agent evaluation and trajectories",
 lead: "Evaluating an agent means checking not just the final answer but the path: did it call the right tools, with sensible arguments, in a reasonable number of steps, and did it stay within policy?",
 analogy: {emoji: "🚗", title: "a driving-test examiner", paras: [
  "The examiner doesn't just check that you reached the destination. She watches whether you used the indicator, checked mirrors and stopped at signals. Arriving after jumping a red light still fails."],
  punch: "How you drove, not just where you arrived."},
 why: {paras: ["A correct answer reached by the wrong path is luck and won't generalise. Trajectory checks catch missing tool calls, wasted steps and policy breaches."]},
 steps: ["Build a dataset of tasks with expected answers and expected tool calls.", "Run the agent; capture traces.", "Code evaluator: compare tool sequence to the expected one.", "LLM judge: answer correctness and faithfulness.", "Track steps, latency and cost per task.", "Review a human sample weekly; run on every change."],
 uses: [
  {t: "Shopping agent", rows: [["Expect", "search tool called for any product question"]]},
  {t: "Support agent", rows: [["Expect", "order lookup before refund policy"]]},
  {t: "Booking agent", rows: [["Expect", "confirmation step before booking"]]}],
 tools: "LangSmith datasets and evaluators (course), custom Python checks, LLM-as-judge.",
 helps: ["Catching lucky or unsafe paths", "Regression testing agents"],
 hurts: ["Over-strict exact matching where several paths are valid", "Judges not calibrated against humans"],
 oneliner: "I evaluate agents on answers and trajectories: tasks with expected tool calls checked by code, answer quality by a calibrated judge, plus steps, latency and cost, run on every change.",
 hook: "How you drove, not just where you arrived."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "agent-control-flow": {
  alt: "A doctor listens to a patient, orders a blood test, reads the report, then decides on an X-ray or a diagnosis.",
  key: [["Listening", "think: the LLM reasons over the state"], ["Ordering a test", "act: a tool call"], ["Reading the report", "observe: the tool result added to state"], ["Diagnosis", "final answer, ending the loop"]],
  draw: I => [
   I.person(70, 150, {c: "orange", label: "Doctor = LLM"}),
   I.box(150, 30, 140, 56, null), I.text(220, 58, "1. listen / think", {size: 13.5, weight: 600}),
   I.box(320, 30, 140, 56, null, {accent: true}), I.text(390, 58, "2. order a test", {size: 13.5, weight: 600}),
   I.box(320, 130, 140, 56, null), I.text(390, 158, "3. read report", {size: 13.5, weight: 600}),
   I.box(150, 130, 140, 56, null), I.text(220, 158, "4. decide again", {size: 13.5, weight: 600}),
   I.arrow(294, 58, 316, 58, {accent: true}), I.arrow(390, 90, 390, 126, {accent: true}), I.arrow(316, 158, 294, 158, {accent: true}), I.arrow(220, 126, 220, 90, {accent: true}),
   I.box(480, 160, 104, 56, null, {accent: true}), I.text(532, 188, "diagnosis", {size: 13.5, weight: 700}), I.arrow(462, 170, 478, 182, {dash: true}),
   I.tag(300, 260, "the LLM decides the next step", {w: 230})
  ]},
 "tool-calling-schemas": {
  alt: "A waiter reads the menu card and writes an order slip; the kitchen cooks from the slip and sends the plate back.",
  key: [["Menu card", "tool names, descriptions, typed arguments"], ["Order slip", "the model's structured tool call (JSON)"], ["Kitchen", "your code executing the tool"], ["Plate sent back", "the tool result message"]],
  draw: I => [
   I.box(18, 40, 140, 170, "Menu = tools"), I.text(88, 100, "search(query)", {size: 12.5}), I.text(88, 128, "check_stock(id)", {size: 12.5}), I.text(88, 156, "calc(a, b)", {size: 12.5}),
   I.person(220, 150, {c: "sky", label: "Waiter = LLM"}),
   I.box(270, 40, 150, 70, null, {accent: true}), I.text(345, 64, "slip:", {size: 12.5, cls: "t soft"}), I.text(345, 88, "search(\"earbuds\")", {size: 13, weight: 600}),
   I.arrow(424, 76, 470, 100, {accent: true}),
   I.box(474, 80, 108, 90, "Kitchen"), I.text(528, 140, "your code", {size: 12.5, cls: "t soft"}),
   I.arrow(474, 170, 260, 200, {dash: true}), I.text(380, 214, "plate = tool result", {size: 13, cls: "t soft"}),
   I.tag(300, 272, "the model never cooks", {w: 180})
  ]},
 "workflow-patterns": {
  alt: "A railway station with five areas: a queue of counters, an enquiry desk pointing to platforms, many ticket windows, a station master assigning staff, and a TTE checking tickets.",
  key: [["Queue of counters", "prompt chaining"], ["Enquiry desk", "routing"], ["Many ticket windows", "parallelisation"], ["Station master", "orchestrator-workers"], ["TTE checking tickets", "evaluator-optimizer"]],
  draw: I => [
   ...[["Queue", "chaining"], ["Enquiry desk", "routing"], ["Many windows", "parallel"], ["Station master", "orchestrator"], ["TTE check", "evaluator"]].map(([h, t], i) => [
     I.box(12 + i * 118, 50, 106, 120, null, {accent: i === 1}), I.text(65 + i * 118, 78, h, {size: 13, weight: 600}),
     I.person(65 + i * 118, 128, {c: i === 3 ? "orange" : "sky"}),
     I.tag(65 + i * 118, 206, t, {w: 96, soft: i !== 1})
   ]),
   I.text(300, 268, "pick the simplest pattern that works", {size: 14, weight: 600})
  ]},
 "query-expansion": {
  alt: "A family at a mall splits up: one goes to a tablet shop, one to a watch shop, one to a laptop counter, and they meet at the food court.",
  key: [["Splitting the list", "LLM expands the query into statements"], ["Three shops at once", "parallel retrieval (LangGraph Send)"], ["Meeting at the food court", "aggregator writes one answer"]],
  draw: I => [
   I.box(18, 100, 150, 80, null), I.text(93, 128, "\"tablet, watch,", {size: 12.5}), I.text(93, 150, "laptop\"", {size: 12.5}),
   ...[["Tablet shop", 40], ["Watch shop", 120], ["Laptop counter", 200]].map(([t, y]) => [I.arrow(172, 140, 236, y + 22, {accent: true}), I.box(240, y, 140, 46, null), I.text(310, y + 23, t, {size: 13.5, weight: 600})]),
   ...[62, 142, 222].map(y => I.arrow(384, y, 436, 142)),
   I.box(440, 100, 142, 84, "Food court", {accent: true}), I.text(511, 160, "one answer", {size: 13}),
   I.tag(93, 230, "expand", {w: 90}), I.tag(310, 278, "retrieve in parallel", {w: 160}), I.tag(511, 230, "aggregate", {w: 100})
  ]},
 "termination-safeguards": {
  alt: "A cricket over: six ball markers, the sixth ending the over, and an umpire signalling stop; a sign reads 'fallback: couldn't find it'.",
  key: [["Six balls then the over ends", "iteration cap"], ["Umpire stopping for rain", "time or token budget"], ["Ending gracefully", "fallback answer instead of looping"]],
  draw: I => [
   ...[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${70 + i * 70}" cy="110" r="22" class="${i === 5 ? "f-orange" : "f-sky"}"/>`),
   ...[0, 1, 2, 3, 4, 5].map(i => I.text(70 + i * 70, 110, String(i + 1), {size: 15, weight: 700, cls: i === 5 ? "t on-o" : "t"})),
   I.text(420, 160, "over ends", {size: 14, weight: 700}),
   I.person(530, 140, {c: "ink", label: "Umpire"}),
   I.box(60, 200, 300, 56, null, {dim: true}), I.text(210, 228, "fallback: \"couldn't find that\"", {size: 14, weight: 600}),
   I.tag(450, 228, "cap · budget · fallback", {w: 180})
  ]},
 "agent-memory": {
  alt: "A kirana shopkeeper with a small note of today's list and a thick ledger of a customer's habits over years.",
  key: [["Today's list", "short-term memory (thread state)"], ["Ledger of habits", "long-term memory (store)"], ["Greeting with your usual", "retrieving memory before answering"]],
  draw: I => [
   I.person(300, 150, {c: "orange", label: "Shopkeeper = agent"}),
   I.box(30, 50, 190, 150, "Today's list", {accent: true}), I.text(48, 104, "• earbuds", {size: 14, anchor: "start"}), I.text(48, 132, "• \"cheaper ones?\"", {size: 14, anchor: "start"}),
   I.box(380, 50, 200, 150, "Ledger (years)"), I.text(398, 104, "• likes Sony", {size: 14, anchor: "start"}), I.text(398, 132, "• budget ~$100", {size: 14, anchor: "start"}), I.text(398, 160, "• pays monthly", {size: 14, anchor: "start"}),
   I.arrow(224, 126, 266, 136), I.arrow(376, 126, 334, 136),
   I.tag(125, 240, "short-term", {w: 110}), I.tag(480, 240, "long-term", {w: 110, soft: true})
  ]},
 "reflection-loop": {
  alt: "A chartered accountant with a draft tax return, a checklist with one item crossed, a corrected version, and then a 'filed' stamp.",
  key: [["Draft return", "the first answer"], ["Line-by-line checklist", "critique against criteria"], ["Corrected version", "revision"], ["Filed", "returned after passing, or after N rounds"]],
  draw: I => [
   I.doc(30, 80, {w: 70, h: 90}), I.text(65, 196, "draft", {size: 13, cls: "t soft"}),
   I.arrow(110, 124, 160, 124),
   I.box(164, 50, 180, 150, "Checklist", {accent: true}), I.text(182, 96, "✓ income matches", {size: 13, anchor: "start"}), I.text(182, 124, "✗ deduction wrong", {size: 13, anchor: "start"}), I.text(182, 152, "✓ format OK", {size: 13, anchor: "start"}),
   I.arrow(348, 124, 398, 124, {accent: true}), I.doc(404, 80, {w: 70, h: 90, hl: true}), I.text(439, 196, "revised", {size: 13, weight: 600}),
   I.arrow(484, 124, 520, 124), I.tick(546, 124), I.text(546, 160, "filed", {size: 13, weight: 600}),
   I.tag(300, 262, "critique → revise, max N rounds", {w: 240})
  ]},
 "trajectory-eval": {
  alt: "A driving test route with checkpoints: indicator, mirror, stop at signal; one car reaches the destination after jumping a red light and fails.",
  key: [["Checkpoints on the route", "expected tool calls in order"], ["Reaching the destination", "the final answer"], ["Jumping the red light", "a wrong or unsafe path, even with the right answer"]],
  draw: I => [
   `<path d="M40 200 H540" class="thick"/>`,
   ...[["indicator", 130], ["mirror", 250], ["stop at signal", 370]].map(([t, x], i) => [`<circle cx="${x}" cy="200" r="12" class="${i === 2 ? "f-bad" : "f-good"}"/>`, I.text(x, 168, t, {size: 13, weight: 600})]),
   I.text(370, 236, "jumped!", {size: 13, cls: "t soft"}), I.cross(370, 262),
   I.trophy(520, 130), I.text(520, 236, "arrived", {size: 13, cls: "t soft"}),
   I.person(60, 96, {c: "ink", label: "Examiner"}),
   I.tag(300, 50, "check the path, not just the destination", {w: 300})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
