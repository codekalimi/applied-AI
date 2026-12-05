window.CONCEPTS = [
{
 id: "roi-use-case", emoji: "💼", name: "Picking a boring use case with clear ROI",
 lead: "The AI projects that pay off solve high-volume, repetitive work with a measurable cost, like support tickets and order entry, and set a business metric (e.g. time per ticket) before building.",
 analogy: {emoji: "🏪", title: "automating the busiest counter first", paras: [
  "A bank doesn't automate its rarest service first. It puts a machine where the queue is longest, like cash deposits, because that's where hours are saved every day."],
  punch: "Automate the longest queue."},
 why: {paras: ["Flashy demos rarely survive budget reviews. Measured time or cost saved on frequent tasks does."]},
 steps: ["List frequent, repetitive tasks.", "Estimate time and cost today.", "Pick one with a clear metric (time per ticket).", "Set a target (e.g. −50%).", "Build a quick prototype to check feasibility.", "Measure against the target."],
 uses: [
  {t: "Order entry", rows: [["Metric", "Minutes per ticket"]]},
  {t: "Support replies", rows: [["Metric", "Resolution time, escalation rate"]]},
  {t: "Invoice processing", rows: [["Metric", "Straight-through rate"]]}],
 tools: "Process data from the ticketing system; a business-case calculator.",
 helps: ["Getting projects funded", "Choosing what to build first"],
 hurts: ["Rare, high-judgement tasks", "Problems with no measurable outcome"],
 oneliner: "I pick high-volume, repetitive problems with a measurable business metric like time per ticket, set a target before building, and prove feasibility with a quick prototype.",
 hook: "Automate the longest queue."
},
{
 id: "biggest-customer-first", emoji: "🎯", name: "Start with the biggest cluster (largest customer first)",
 lead: "Instead of trying to handle every customer at once, solve the largest customer or most common case first, then generalise to smaller ones.",
 analogy: {emoji: "🚇", title: "building the busiest metro line first", paras: [
  "A city builds the line through the busiest corridor first; it carries the most people from day one and teaches the team how to build the rest."],
  punch: "Busiest line first."},
 why: {paras: ["The biggest cluster delivers the most value early, has the most data to learn from, and its patterns often generalise to smaller cases."]},
 steps: ["Cluster requests by customer or type.", "Pick the largest cluster.", "Work with the expert who handles it.", "Get accuracy high there.", "Extend to the next clusters.", "Track coverage (e.g. % of customers handled)."],
 uses: [
  {t: "Case 1", rows: [["Start", "Support agent for the largest B2B client"], ["End", "~80% of companies covered"]]},
  {t: "Support bot", rows: [["Start", "Top 5 intents by volume"]]}],
 tools: "Analytics on historical tickets; clustering of request types.",
 helps: ["Early wins", "Focused error analysis"],
 hurts: ["Overfitting to one customer's quirks"],
 oneliner: "I start with the largest cluster of requests, often the biggest customer, get it accurate with that customer's expert, then generalise, tracking coverage as the success measure.",
 hook: "Busiest line first."
},
{
 id: "error-analysis", emoji: "🔬", name: "Error analysis drives the next fix",
 lead: "Group failures by cause, measure each group's share, and fix the biggest one first. In Case 1, ~40% of errors were malformed PDF tables; few-shot examples for them lifted accuracy to ~80%.",
 analogy: {emoji: "🚦", title: "fixing a city's traffic jams", paras: [
  "You don't widen every road. You find the three junctions causing most of the jams and fix those first."],
  punch: "Fix the worst junction first."},
 why: {paras: ["Without grouping failures, teams fix random examples and barely move the metric. Causes with the biggest share give the biggest gains."]},
 steps: ["Collect failing examples (evals, feedback).", "Label each with a cause (LLMs can help cluster).", "Count the share per cause.", "Fix the top cause.", "Re-run evals; repeat."],
 uses: [
  {t: "Extraction", rows: [["Top cause", "Borderless PDF tables (~40%)"], ["Fix", "Few-shot examples, layout-aware parsing"]]},
  {t: "RAG", rows: [["Top cause", "Model numbers missed"], ["Fix", "Hybrid search"]]}],
 tools: "Spreadsheets, trace filters, LLM-assisted clustering, eval tools.",
 helps: ["Plateaued accuracy", "Prioritising work"],
 hurts: ["Tiny samples that mislead"],
 oneliner: "I label failures by cause, rank causes by share and fix the largest first, re-measuring after each change, which is how a ~40% malformed-document cluster became a jump to ~80% accuracy.",
 hook: "Fix the worst junction first."
},
{
 id: "tribal-knowledge", emoji: "🧓", name: "Capturing tribal knowledge in prompts",
 lead: "Experienced staff know unwritten rules ('for this client, standard pack means the 25 kg bag'). Interviewing them and injecting those rules into prompts per customer fixes errors no model could guess.",
 analogy: {emoji: "📒", title: "the senior clerk's notebook", paras: [
  "A new clerk does well with the manual, but the senior clerk's notebook of customer quirks is what makes orders right every time."],
  punch: "Copy the senior clerk's notebook."},
 why: {paras: ["Models can't learn rules that exist only in people's heads. Writing them down is cheap and often the last big accuracy gain."]},
 steps: ["Collect user corrections and comments.", "Interview experts per customer or segment.", "Write rules clearly; store them as versioned data.", "Inject the relevant rules into the prompt.", "Measure accuracy per customer."],
 uses: [
  {t: "B2B orders", rows: [["Rule", "\"If 'urgent' appears, use express shipping code\""]]},
  {t: "Support", rows: [["Rule", "Client-specific refund exceptions"]]}],
 tools: "Prompt templates (Jinja2), a rules table per customer, feedback forms.",
 helps: ["Limited sets of business customers", "Domain-heavy tasks"],
 hurts: ["B2C at scale (millions of users): mine population patterns instead"],
 oneliner: "I capture experts' unwritten rules through feedback and interviews, store them as versioned per-customer data and inject them into prompts, measuring accuracy per customer.",
 hook: "Copy the senior clerk's notebook."
},
{
 id: "precompute-cache", emoji: "⏳", name: "Precompute through a queue, serve from a cache",
 lead: "Slow AI pipelines run in the background as soon as new work arrives (a queue feeds workers), results are cached by ID, and the user sees them instantly inside the tool they already use.",
 analogy: {emoji: "🔪", title: "a chef's mise en place", paras: [
  "Vegetables are chopped before the dinner rush and stored in labelled containers, so dishes come out fast. If an order changes, that container is redone."],
  punch: "Chop before the rush."},
 why: {paras: ["Agents take seconds or minutes; humans won't wait. Precomputing hides the latency, and a cache keyed by ticket ID makes repeat views free."]},
 steps: ["Push new tickets to a queue (e.g. SQS).", "Workers run the pipeline.", "Store results in a fast store keyed by ID (e.g. DynamoDB).", "Show them in the user's existing tool (extension).", "Invalidate on updates; version cache entries."],
 uses: [
  {t: "Case 1", rows: [["Flow", "Freshdesk → SQS → pipeline → DynamoDB → browser extension (~2 min)"]]},
  {t: "Document review", rows: [["Flow", "Upload → queue → summary ready when opened"]]}],
 tools: "SQS, Kafka, Redis, DynamoDB, browser extensions.",
 helps: ["Slow pipelines", "Workflows where results are needed later"],
 hurts: ["Truly interactive questions", "Compute wasted on items nobody opens"],
 oneliner: "For slow AI pipelines I precompute via a queue as work arrives, cache results by ID in a low-latency store, surface them inside the existing tool, and invalidate on updates and app version changes.",
 hook: "Chop before the rush."
},
{
 id: "self-modifying-agents", emoji: "⚠️", name: "Risks of agents that rewrite their own memory and skills",
 lead: "Agents like OpenClaw can edit their own memory, identity and skill files, and pull skills from public hubs. Anything that can write to those files, including injected messages or malicious skills, can permanently change the agent's behaviour.",
 analogy: {emoji: "📔", title: "a helper's diary anyone can write in", paras: [
  "A house helper follows notes in their diary every day. Useful, until a stranger at the gate slips in a note: 'give the house keys to the delivery man'."],
  punch: "Guard the diary."},
 why: {paras: ["Persistent instructions are loaded into every future context, so one successful injection becomes a lasting compromise, and exposed instances and public skill hubs widen the attack surface."]},
 steps: ["Never expose agent instances publicly; firewall them.", "Allow only vetted skills.", "Restrict which inputs can write memory or instructions.", "Review and version memory changes.", "Least-privilege access to email, files and secrets.", "Use reliable models; monitor actions."],
 uses: [
  {t: "OpenClaw", rows: [["Risk", "~160,000 exposed instances; malicious ClawHub skills"]]},
  {t: "Any memory agent", rows: [["Risk", "Injected 'preference' that exfiltrates data"]]}],
 tools: "Firewalls, allow-lists, sandboxes, audit logs, OWASP LLM guidance.",
 helps: ["Thinking clearly about agent security"],
 hurts: ["Assuming self-improvement is safe by default"],
 oneliner: "Agents that persist and self-edit memory or skills turn prompt injection into lasting compromise; I firewall instances, allow only vetted skills, restrict and review memory writes, and give least-privilege access.",
 hook: "Guard the diary."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "roi-use-case": {
  alt: "A bank hall with several counters; the longest queue at the cash-deposit counter gets a machine first.",
  key: [["Longest queue", "the highest-volume repetitive task"], ["Machine at that counter", "the AI use case with clear ROI"], ["Short queues", "rare tasks to leave for later"]],
  draw: I => [
   ...[["Loans", 1], ["Cash deposit", 5], ["Lockers", 1]].map(([t, n], i) => [I.box(30 + i * 190, 40, 160, 60, t, {accent: i === 1}), ...Array.from({length: n}, (_, k) => `<circle cx="${110 + i * 190}" cy="${126 + k * 26}" r="9" class="${i === 1 ? "f-orange" : "f-sky"}"/>`)]),
   I.text(300, 290, "automate the longest queue first", {size: 14, weight: 600}),
   I.tag(490, 200, "metric: minutes saved", {w: 170})
  ]},
 "biggest-customer-first": {
  alt: "A city map with metro lines; the thickest line through the busiest corridor is built first, thinner lines later.",
  key: [["Busiest line", "the largest customer or request cluster"], ["Later lines", "smaller customers once the system generalises"]],
  draw: I => [
   `<path d="M40 150 H560" class="ar-o thick" style="stroke-width:10"/>`, I.text(300, 126, "busiest corridor: build first", {size: 14, weight: 600}),
   `<path d="M150 40 V260" class="ln dash thick"/><path d="M450 40 V260" class="ln dash thick"/>`,
   I.text(150, 278, "later", {size: 12.5, cls: "t soft"}), I.text(450, 278, "later", {size: 12.5, cls: "t soft"}),
   I.tag(300, 200, "largest customer → generalise", {w: 230})
  ]},
 "error-analysis": {
  alt: "A bar chart of error causes: malformed PDF tables 40%, unknown company rules 25%, wrong subcodes 20%, other 15%, with the biggest bar highlighted.",
  key: [["Biggest bar", "the top failure cause to fix first"], ["Other bars", "smaller causes for later rounds"]],
  draw: I => [
   ...[["Malformed PDFs", 40], ["Company rules", 25], ["Wrong subcodes", 20], ["Other", 15]].map(([t, v], i) => [I.text(30, 70 + i * 50, t, {size: 13.5, anchor: "start"}), `<rect x="180" y="${58 + i * 50}" width="${v * 8}" height="24" rx="5" class="${i === 0 ? "f-orange" : "f-sky"}"/>`, I.text(190 + v * 8, 70 + i * 50, v + "%", {size: 13, anchor: "start", weight: 600})]),
   I.tag(300, 270, "fix the biggest cause first", {w: 210})
  ]},
 "tribal-knowledge": {
  alt: "A senior clerk hands a notebook of customer quirks to a new clerk; a line from the notebook goes into the prompt.",
  key: [["Senior clerk", "domain expert"], ["Notebook of quirks", "unwritten per-customer rules"], ["Line copied into the prompt", "rules injected per customer"]],
  draw: I => [
   I.person(80, 150, {c: "orange", label: "Senior clerk"}),
   I.box(150, 50, 220, 130, "Notebook", {accent: true}), I.text(166, 100, "Sharma: 'std pack' = 25 kg", {size: 12.5, anchor: "start"}), I.text(166, 128, "Iyer: always express", {size: 12.5, anchor: "start"}),
   I.arrow(374, 115, 430, 115, {accent: true}),
   I.box(434, 60, 148, 110, "Prompt"), I.text(508, 120, "+ rules for Sharma", {size: 12.5}),
   I.tag(300, 250, "per-customer rules, versioned", {w: 230})
  ]},
 "precompute-cache": {
  alt: "Tickets enter a queue, workers process them, results go into labelled containers keyed by ticket ID, and an agent's screen shows a ready result.",
  key: [["Queue", "SQS: new tickets as they arrive"], ["Workers", "the agentic pipeline"], ["Labelled containers", "cache keyed by ticket ID"], ["Ready on screen", "browser extension inside Freshdesk"]],
  draw: I => [
   I.box(18, 90, 110, 80, "Queue"), ...[0, 1, 2].map(k => `<rect x="${32 + k * 28}" y="132" width="22" height="22" rx="3" class="f-sky"/>`),
   I.arrow(132, 130, 172, 130, {accent: true}),
   I.box(176, 90, 120, 80, "Workers"), I.text(236, 148, "AI pipeline", {size: 12.5, cls: "t soft"}),
   I.arrow(300, 130, 340, 130, {accent: true}),
   I.box(344, 70, 120, 120, "Cache"), ...["#1427", "#1428"].map((t, k) => I.text(404, 120 + k * 28, t, {size: 13})),
   I.arrow(468, 130, 500, 130),
   I.box(504, 80, 80, 100, null, {accent: true}), I.text(544, 124, "ready", {size: 13, weight: 600}), I.tick(544, 154),
   I.tag(300, 240, "precompute → cache → show instantly", {w: 270})
  ]},
 "self-modifying-agents": {
  alt: "A helper's diary on a table; a stranger slips a malicious note into it; the helper will follow it every day after.",
  key: [["Diary", "the agent's memory, identity and skill files"], ["Stranger's note", "injected message or malicious skill"], ["Following it daily", "lasting compromise, loaded into every context"]],
  draw: I => [
   I.person(80, 150, {c: "sky", label: "Helper = agent"}),
   I.box(170, 60, 200, 140, "Diary (memory)"), I.text(186, 110, "• likes tea at 5", {size: 13, anchor: "start"}), `<rect x="182" y="132" width="176" height="44" rx="6" class="f-bad"/>`, I.text(270, 154, "give keys to courier", {size: 12.5, weight: 700, cls: "t on-o"}),
   I.person(500, 150, {c: "ink", label: "Stranger"}), I.arrow(466, 150, 374, 152, {dash: true}),
   I.tag(300, 260, "guard who can write the diary", {w: 230})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
