window.CONCEPTS = [
{
 id: "context-window", emoji: "🧠", name: "Context window as working memory",
 lead: "The context window is everything the model can see right now: instructions, conversation, documents, tool results. It's limited, every token costs money, and models pay least attention to the middle of very long contexts.",
 analogy: {emoji: "🧑‍🍳", title: "a chef's kitchen counter", paras: [
  "A chef can only work with what's on the counter. The pantry may be huge, but if the spice isn't on the counter, it isn't in the dish.",
  "Pile too much on the counter and things get lost in the clutter, usually whatever is in the middle."],
  punch: "The context window is the counter: limited space, keep only what this dish needs."},
 why: {paras: ["Most agent quality and cost problems are really context problems: too much irrelevant text, important facts buried in the middle, or the conversation growing until it overflows."], bullets: ["Cost: you pay for every input token on every call", "Latency: longer prompts are slower", "Quality: \"lost in the middle\": facts buried mid-context get missed"]},
 steps: ["Set a token budget per part: system prompt, history, retrieved docs, tool results.", "Put the most important information at the start or end.", "Trim or summarise old turns and large tool outputs.", "Retrieve only what's relevant instead of loading everything.", "Measure: tokens per call and answer quality as context grows."],
 uses: [
  {t: "Long customer chats", rows: [["Problem", "After 50 messages the bot forgets the order ID"], ["Fix", "Keep key facts in a pinned summary"]]},
  {t: "Coding agent", rows: [["Problem", "Huge log dumps fill the context"], ["Fix", "Tools return only the last 50 lines or the error"]]},
  {t: "RAG answers", rows: [["Problem", "20 chunks, answer buried in chunk 11"], ["Fix", "Rerank and keep top 4, best first"]]},
  {t: "Cost control", rows: [["Problem", "Every call resends a 6k-token system prompt"], ["Fix", "Prompt caching and shorter instructions"]]}],
 helps: ["Thinking about it for every agent: it's the core constraint", "Long conversations and multi-step agents", "Budgeting cost and latency"],
 hurts: ["Assuming a 1M-token window means you can dump everything", "Aggressive trimming that drops facts you need", "Ignoring position effects"],
 oneliner: "The context window is the agent's working memory: finite, billed per token and weakest in the middle. I manage it explicitly with per-section token budgets, retrieval instead of dumping, summarisation of old turns and tool outputs, and putting critical information at the edges, and I monitor tokens per call alongside quality.",
 hook: "The chef's counter: the pantry is big, but only what's on the counter goes in the dish."
},
{
 id: "memory-types", emoji: "🗃️", name: "The four kinds of agent memory",
 full: "Working, episodic, semantic and procedural",
 lead: "Agents need different memories for different questions: what's happening now (working), what happened before (episodic), what's true (semantic), and how to do things (procedural).",
 analogy: {emoji: "👩‍🏫", title: "a school teacher", paras: [
  "**Working**: the lesson she's teaching right now.", "**Episodic**: \"Last week Ravi struggled with fractions.\"", "**Semantic**: facts: \"A fraction is part of a whole.\"", "**Procedural**: how to run a class, take attendance, set an exam."],
  punch: "A good agent, like a good teacher, uses all four."},
 why: {compare: {head: ["Memory", "Answers", "Stored as"], rows: [["Working", "What am I doing now?", "The current context"], ["Episodic", "What happened with this user before?", "Logged events, past conversations"], ["Semantic", "What facts do I know?", "Knowledge base, user profile facts"], ["Procedural", "How do I do this?", "Prompts, tool code, learned instructions"]]}},
 steps: ["Decide what each memory type stores for your product.", "Working memory: the prompt, managed with a budget.", "Episodic: log important events; retrieve by user and time.", "Semantic: store stable facts (\"prefers Hindi\", \"vegetarian\") with source and date.", "Procedural: improve instructions and tools based on what works."],
 uses: [
  {t: "Food delivery assistant", rows: [["Semantic", "\"Vegetarian, allergic to peanuts\""], ["Episodic", "\"Last order was late; we gave a coupon\""]]},
  {t: "Support agent", rows: [["Episodic", "Previous tickets from this customer"], ["Procedural", "Refund steps that worked"]]},
  {t: "Personal tutor", rows: [["Episodic", "Topics the student got wrong"], ["Semantic", "Syllabus facts"]]},
  {t: "Coding agent", rows: [["Semantic", "Project conventions"], ["Procedural", "\"Run tests with `make test`\""]]}],
 helps: ["Personalised, multi-session products", "Agents that should improve over time", "Designing what to store and why"],
 hurts: ["Storing everything: retrieval gets noisy", "Stale or wrong facts never corrected", "Privacy: remembering things users didn't expect"],
 oneliner: "I separate agent memory into working memory in the context, episodic memory of past events, semantic memory of facts and preferences, and procedural memory of how to do tasks. Each has its own storage, write policy and retrieval, with timestamps and sources so stale facts can be corrected, and with clear user consent for what's remembered.",
 hook: "The teacher: today's lesson, last week's struggles, the facts, and how to run a class."
},
{
 id: "memory-compression", emoji: "🗜️", name: "Memory compression",
 lead: "When history grows too big, shrink it without losing what matters: drop old turns (trim), keep a running summary (summarise), or pull out key facts (extract).",
 analogy: {emoji: "📒", title: "class notes before exams", paras: [
  "You don't re-read every lecture before an exam. You keep summary notes and a one-page formula sheet.",
  "Throw away the notes and you fail; keep everything and you run out of time."],
  punch: "Memory compression is the night-before formula sheet."},
 why: {compare: {head: ["Strategy", "How", "Loses"], rows: [["Trim / window", "Keep only the last N turns", "Older details"], ["Summarise", "LLM writes a running summary", "Nuance and exact wording"], ["Extract facts", "Save key facts as structured notes", "Anything not extracted"]]}, paras: ["Most products combine them: recent turns verbatim, a summary of older ones, and key facts pinned."]},
 steps: ["Set a token budget for history.", "Keep the last few turns verbatim.", "When over budget, summarise older turns into a running summary.", "Extract durable facts (names, IDs, preferences, decisions) into a pinned list.", "Test that important facts survive compression."],
 uses: [
  {t: "Support chat", rows: [["Pinned facts", "Order ID, issue, promised resolution"], ["Summary", "\"Customer reported late delivery; refund initiated\""]]},
  {t: "Coding agent", rows: [["Compress", "Old tool outputs replaced by \"ran tests: 3 failures in auth\""]]},
  {t: "Sales assistant", rows: [["Extract", "Budget, decision maker, timeline from long calls"]]},
  {t: "Therapy or coaching apps", rows: [["Careful", "Summaries must not distort sensitive details; keep consent"]]}],
 helps: ["Long conversations or agent runs", "Cost and latency pressure", "Facts that must persist across sessions"],
 hurts: ["Summaries that silently drop the one detail that mattered", "Summaries of summaries drifting from the truth", "Compressing too early when context is still small"],
 oneliner: "I compress memory with a mix of a sliding window of recent turns, a running summary of older context, and extracted key facts pinned in a structured block. I test compression with fact-recall checks, because silent loss of a critical detail is the main risk.",
 hook: "The night-before formula sheet: not every lecture, not nothing."
},
{
 id: "orchestrator", emoji: "🎼", name: "Orchestrator and specialists",
 lead: "An orchestrator agent receives a big task, splits it, sends parts to specialist agents, and assembles the results, where assembling means real synthesis, not just stapling outputs together.",
 analogy: {emoji: "🏗️", title: "a building contractor", paras: [
  "The contractor doesn't lay every brick. They hire the electrician, plumber and painter, tell each what to do, and check the work fits together.",
  "A bad contractor just staples their bills together; a good one makes sure the switches aren't behind the wardrobe."],
  punch: "The orchestrator is the contractor: split, dispatch, and make it fit."},
 why: {paras: ["Specialists with focused prompts and tools do better than one agent juggling everything, and their contexts stay small. But one agent with good tools is enough for most use cases, so add orchestration only when it measurably helps."]},
 steps: ["**Receive** the task and decide if it really needs splitting.", "**Split** into sub-tasks with clear inputs and expected outputs.", "**Dispatch** to specialists (in parallel where independent).", "**Assemble**: synthesise, resolve conflicts, fill gaps.", "Check the final result against the original request."],
 uses: [
  {t: "Investment research report", rows: [["Specialists", "Financials, news sentiment, competitor analysis"], ["Assemble", "One recommendation with evidence"]]},
  {t: "Incident response", rows: [["Specialists", "Logs analyst, metrics analyst, recent-deploys checker"], ["Assemble", "Likely root cause and next steps"]]},
  {t: "Travel planning", rows: [["Specialists", "Flights, hotels, local guide"], ["Assemble", "One coherent itinerary within budget"]]},
  {t: "Code migration", rows: [["Specialists", "One per module"], ["Assemble", "Consistent interfaces, integration tests"]]}],
 helps: ["Clearly separable sub-tasks", "Different tools or expertise per part", "Parallel work saves time"],
 hurts: ["Simple tasks: more calls, more cost, more failure points", "Hand-offs lose context", "Assembly done as concatenation, producing contradictions"],
 oneliner: "The orchestrator-specialist pattern has one agent receive the task, split it into well-specified sub-tasks, dispatch them to focused specialists, often in parallel, and synthesise the results. It helps with separable, multi-skill work, but one well-equipped agent is often enough, so I use it only when evaluation shows a gain worth the extra cost.",
 hook: "The building contractor: hire specialists, then make sure the switches aren't behind the wardrobe."
},
{
 id: "critic", emoji: "🧐", name: "Critic and refiner",
 lead: "A second agent's only job is to judge the first agent's work and give specific, actionable feedback. The first agent revises. Repeat until it passes or a limit is hit.",
 analogy: {emoji: "📰", title: "a newspaper editor", paras: [
  "A reporter files a story. The editor doesn't say \"make it better\"; they say \"para 3 has no source; the headline overstates the numbers\".",
  "The reporter fixes exactly that. A couple of rounds later, it's printed."],
  punch: "Critic and refiner: a reporter and an editor with a red pen."},
 why: {paras: ["Generating and judging are different skills. A separate critic with a rubric catches errors the writer is blind to, especially if it checks against real evidence (tests, sources)."]},
 steps: ["Refiner produces a draft.", "Critic evaluates against a rubric or checks (tests, sources, format) and returns specific issues.", "Refiner revises addressing each issue.", "Stop when the critic passes it, or after N rounds.", "Log rounds and remaining issues."],
 uses: [
  {t: "Code generation", rows: [["Critic", "Runs tests and linters; reports failures"], ["Why it works", "Real, objective feedback"]]},
  {t: "Marketing copy", rows: [["Critic", "Checks brand rules, claims, length"]]},
  {t: "SQL generation", rows: [["Critic", "Runs the query on sample data; checks columns"]]},
  {t: "Report writing", rows: [["Critic", "Checks every claim has a citation"]]}],
 helps: ["Clear quality criteria exist", "Feedback can be grounded (tests, sources)", "Output quality matters more than speed"],
 hurts: ["Vague critiques (\"improve it\") that cause random rewrites", "Endless loops without a round limit", "Critic and writer sharing the same blind spots"],
 oneliner: "In the critic-refiner pattern, a dedicated critic evaluates a draft against a rubric or objective checks and returns specific, actionable issues that the refiner fixes, with a round limit. It works best when feedback is grounded in tests or sources; vague critiques just cause churn.",
 hook: "The reporter and the editor with a red pen."
},
{
 id: "mixture-of-agents", emoji: "🎛️", name: "Mixture of agents",
 lead: "Give the same task to several agents or models independently, then let an aggregator read all their answers and write the best combined one.",
 analogy: {emoji: "🍽️", title: "a cooking competition with a head judge", paras: [
  "Five cooks make their own biryani from the same brief. The head chef tastes all five and writes the final recipe: the rice from cook 2, the masala from cook 4, the garnish from cook 1."],
  punch: "Mixture of agents: many independent attempts, one wise aggregator."},
 why: {paras: ["Different models or prompts make different mistakes. An aggregator that sees several attempts can combine strengths and spot outliers, often beating any single model on hard open-ended tasks."]},
 steps: ["Send the task to N proposers (different models or prompts).", "Collect all answers.", "An aggregator model reads them and synthesises a final answer, noting disagreements.", "Optionally repeat with another layer.", "Evaluate against a single-model baseline to confirm it's worth the cost."],
 uses: [
  {t: "Strategy or business analysis", rows: [["Proposers", "3 models analyse the same market"], ["Aggregator", "Combines arguments, flags disagreements"]]},
  {t: "Translation of important documents", rows: [["Proposers", "Several translations"], ["Aggregator", "Picks the most accurate phrasing per section"]]},
  {t: "Hard coding problems", rows: [["Proposers", "Several solutions"], ["Aggregator", "Merges the correct approach, with tests"]]},
  {t: "Medical literature summaries (with review)", rows: [["Proposers", "Independent summaries"], ["Aggregator", "Consensus summary with uncertainties"]]}],
 helps: ["Hard, open-ended tasks", "Quality matters more than cost", "Models with complementary strengths"],
 hurts: ["N times the cost and latency", "Aggregator may average into blandness", "Simple tasks where one model is already right"],
 oneliner: "Mixture of agents runs several independent proposers, different models or prompts, on the same task and has an aggregator synthesise the best answer from all of them. It can beat single models on hard open-ended tasks by combining complementary strengths, at multiples of the cost, so I benchmark it against a single strong model first.",
 hook: "Five cooks, one head chef who takes the best from each biryani."
},
{
 id: "deadlocks", emoji: "🔄", name: "Agent hand-off loops and deadlocks",
 lead: "In multi-agent systems, agent A hands to B, B hands back to A, forever, or two agents each wait for the other. One misconfigured rule can take down the whole pipeline.",
 analogy: {emoji: "🏢", title: "a government office runaround", paras: [
  "Counter 1: \"Get this stamped at counter 2.\" Counter 2: \"First get approval from counter 1.\"",
  "You walk between them all day and nothing gets done."],
  punch: "Agent deadlocks are the counter 1 ↔ counter 2 runaround."},
 why: {paras: ["As soon as agents can delegate to each other, cycles are possible. Without limits they burn tokens, time and money while appearing \"busy\"."]},
 steps: ["Give every task a hop count and a maximum; stop when it's exceeded.", "Track the path (A → B → A) and detect repeats.", "Define clear ownership: which agent finally decides for each task type.", "Add timeouts and a budget per task.", "On a detected loop, escalate to a human or a fallback, with the trace."],
 uses: [
  {t: "Support triage", rows: [["Loop", "Billing agent says \"technical issue\", tech agent says \"billing issue\""], ["Fix", "Triage owns the final routing; max 2 hand-offs"]]},
  {t: "Incident auto-remediation", rows: [["Loop", "Two agents keep re-running the same diagnostic"], ["Fix", "Dedupe actions; budget per incident"]]},
  {t: "Research agents", rows: [["Loop", "Planner keeps asking researcher for \"more detail\""], ["Fix", "Round limit and explicit done criteria"]]},
  {t: "Approval chains", rows: [["Deadlock", "Each agent waits for the other's approval"], ["Fix", "Defined order and timeouts"]]}],
 helps: ["Thinking about it whenever agents can delegate", "Pipelines running unattended", "Cost-sensitive systems"],
 hurts: ["Limits set too low, cutting off legitimate long tasks", "Silent failure: loop detected but nobody alerted", "Unclear ownership"],
 oneliner: "Multi-agent systems can cycle, with agents handing work back and forth, or deadlock waiting on each other. I prevent that with hop limits, path tracking for repeated states, clear ownership of final decisions, per-task timeouts and budgets, and escalation with the trace when a loop is detected.",
 hook: "The government office runaround: counter 1 sends you to 2, counter 2 sends you to 1."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "context-window": {
  alt: "A chef's small kitchen counter: only what's on the counter goes into the dish; the big pantry behind holds everything else, and items piled in the middle of the counter get lost.",
  key: [["Counter", "the context window: limited, and every token on it costs money"], ["Pantry", "everything else: documents, history and databases outside the prompt"], ["Clutter in the middle", "lost in the middle: facts buried mid-context get missed"], ["Picking only what the dish needs", "retrieval, trimming and summaries instead of dumping everything"]],
  draw: I => [
   I.box(18, 18, 200, 262, "Pantry"), ...Array.from({length: 12}, (_, k) => `<rect x="${36 + (k % 3) * 58}" y="${52 + Math.floor(k / 3) * 54}" width="46" height="40" rx="5" class="box-d"/>`),
   I.text(118, 268, "documents, history, DBs", {size: 12, cls: "t soft"}),
   I.arrow(220, 120, 262, 140, {accent: true}), I.text(244, 100, "only what's needed", {size: 12.5, cls: "t soft"}),
   I.box(266, 120, 314, 110, "Counter (context window)", {accent: true}),
   ...[0, 1, 2, 3, 4].map(i => `<rect x="${284 + i * 58}" y="158" width="44" height="40" rx="5" class="${i === 2 ? "box-d" : "box"}"/>`),
   I.text(400, 214, "lost in the middle", {size: 12.5, cls: "t soft"}),
   I.person(424, 70, {c: "sky"}), I.text(470, 40, "Chef = LLM", {size: 13, anchor: "start", weight: 600}),
   I.tag(423, 262, "limited, paid per token", {w: 180})
  ]},
 "memory-types": {
  alt: "A teacher uses four memories: today's lesson, last week's struggles of a student, textbook facts, and how to run a class.",
  key: [["Today's lesson", "working memory: the current context"], ["\"Ravi struggled with fractions\"", "episodic memory: past events with this user"], ["Textbook facts", "semantic memory: stable facts and preferences"], ["How to run a class", "procedural memory: instructions, tools, how-to"]],
  draw: I => [
   I.person(300, 150, {c: "orange"}), I.text(300, 30, ["Teacher", "= agent"], {size: 14, weight: 600}),
   ...[["Working", "today's lesson", 20, 24], ["Episodic", "\"Ravi struggled", 400, 24, "with fractions\""], ["Semantic", "textbook facts", 20, 176], ["Procedural", "how to run a class", 400, 176]].map(([h, a, x, y, b]) => [
     I.box(x, y, 180, 100, h, {accent: h === "Working"}), I.text(x + 90, y + 58, b ? [a, b] : a, {size: 13.5, lh: 17})
   ]),
   I.arrow(202, 74, 270, 120), I.arrow(398, 74, 330, 120), I.arrow(202, 226, 270, 186), I.arrow(398, 226, 330, 186)
  ]},
 "memory-compression": {
  alt: "A thick pile of lecture notes becomes a single formula sheet before an exam: recent notes kept, older ones summarised, key formulas pinned.",
  key: [["Pile of lecture notes", "the full conversation or agent history"], ["Last two lectures kept as they are", "sliding window of recent turns"], ["Summary page", "a running summary of older history"], ["Formula sheet", "key facts extracted and pinned (IDs, decisions, preferences)"]],
  draw: I => [
   I.stack(30, 150, 7, {w: 70, h: 90}), I.text(80, 266, "all lecture notes", {size: 13, cls: "t soft"}),
   I.arrow(140, 140, 200, 140, {accent: true}), I.text(170, 116, "shrink", {size: 13, cls: "t soft"}),
   I.box(210, 30, 116, 108, "Last 2"), I.text(268, 94, ["kept as", "they are"], {size: 13}),
   I.box(340, 30, 116, 108, "Summary"), I.text(398, 94, ["older notes", "in short"], {size: 13}),
   I.box(470, 30, 112, 108, "Formulas", {accent: true}), I.text(526, 94, ["key facts", "pinned"], {size: 13}),
   I.tag(268, 176, "window", {w: 80}), I.tag(398, 176, "summary", {w: 90}), I.tag(526, 176, "extracted facts", {w: 120}),
   I.text(396, 236, "Fits the budget, keeps what matters", {size: 15, weight: 600})
  ]},
 "orchestrator": {
  alt: "A building contractor hires an electrician, plumber and painter, gives each a job, and checks that their work fits together.",
  key: [["Contractor", "the orchestrator: receives, splits, dispatches and assembles"], ["Electrician, plumber, painter", "specialist agents with focused prompts and tools"], ["Making sure switches aren't behind the wardrobe", "assembling means real synthesis, not stapling outputs together"]],
  draw: I => [
   I.person(300, 70, {c: "orange", label: "Contractor"}),
   ...[["Electrician", 100], ["Plumber", 300], ["Painter", 500]].map(([n, x]) => [I.arrow(300, 124, x, 168, {accent: true}), I.person(x, 210, {c: "sky", label: n})]),
   I.tag(80, 288, "specialist agents", {w: 140}), I.tag(300, 288, "orchestrator assembles", {w: 180}),
   I.text(500, 32, "\"does it all fit?\"", {size: 13, cls: "t soft"})
  ]},
 "critic": {
  alt: "A reporter files a story; an editor marks specific problems in red; the reporter fixes them; after a couple of rounds the story is printed.",
  key: [["Reporter's draft", "the refiner agent's output"], ["Editor's red-pen notes", "the critic's specific, actionable feedback (from a rubric, tests or sources)"], ["Revised story", "the refiner fixing exactly those issues"], ["Printed after round 2", "stop when the critic passes it, or after a round limit"]],
  draw: I => [
   I.person(60, 160, {c: "sky", label: "Reporter"}),
   I.doc(120, 70, {w: 60, h: 80}), I.text(150, 170, "draft", {size: 13, cls: "t soft"}),
   I.arrow(186, 110, 246, 110),
   I.box(250, 40, 200, 140, "Editor's notes", {accent: true}),
   I.text(268, 84, "✗ para 3: no source", {size: 13.5, anchor: "start"}), I.text(268, 114, "✗ headline overstates", {size: 13.5, anchor: "start"}), I.text(268, 144, "✓ tone is fine", {size: 13.5, anchor: "start"}),
   I.arrow(350, 184, 160, 194, {dash: true, curve: [250, 236], label: "fix these", lx: 250, ly: 240}),
   I.arrow(454, 110, 506, 110, {accent: true}), I.doc(512, 70, {w: 60, h: 80, hl: true}), I.text(542, 170, "printed", {size: 13, weight: 600}),
   I.tag(350, 278, "critic = specific feedback", {w: 200})
  ]},
 "mixture-of-agents": {
  alt: "Five cooks each make their own biryani from the same brief; the head chef tastes all five and writes the final recipe from the best parts.",
  key: [["Five cooks, same brief", "several proposer agents or models working independently"], ["Head chef tasting all five", "the aggregator reading every answer"], ["Final recipe from the best parts", "one synthesised answer that combines strengths and notes disagreements"]],
  draw: I => [
   ...[0, 1, 2, 3, 4].map(i => [I.person(60 + i * 120, 90, {c: "sky"}), I.text(60 + i * 120, 140, "Cook " + (i + 1), {size: 13, cls: "t soft"}), I.arrow(60 + i * 120, 154, 300, 196, {accent: i === 1 || i === 3})]),
   I.person(300, 232, {c: "orange"}), I.text(390, 232, "Head chef", {size: 14, anchor: "start", weight: 600}),
   I.tag(100, 274, "independent proposers", {w: 170}), I.tag(500, 274, "aggregator picks the best", {w: 190})
  ]},
 "deadlocks": {
  alt: "Two government office counters each send the citizen to the other one, so they walk back and forth all day and nothing gets done.",
  key: [["Counter 1 ↔ counter 2", "two agents handing the task back to each other"], ["Walking back and forth", "a hand-off loop that burns tokens and time"], ["Supervisor with a rule", "hop limits, loop detection and one owner for the final decision"]],
  draw: I => [
   I.box(20, 40, 170, 120, "Counter 1"), I.text(105, 110, ["\"Get it stamped", "at counter 2\""], {size: 13}),
   I.box(410, 40, 170, 120, "Counter 2"), I.text(495, 110, ["\"First get approval", "from counter 1\""], {size: 13}),
   I.arrow(194, 80, 406, 80, {accent: true}), I.arrow(406, 124, 194, 124, {accent: true}),
   I.person(300, 112, {c: "sky"}), I.text(300, 176, "citizen = the task", {size: 13, cls: "t soft"}),
   I.box(150, 212, 300, 66, null, {dim: true}), I.text(300, 234, "Fix: max 2 hand-offs, then escalate", {size: 14, weight: 600}), I.text(300, 258, "one counter owns the final decision", {size: 13, cls: "t soft"})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
