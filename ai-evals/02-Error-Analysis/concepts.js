window.CONCEPTS = [
{
 id: "dimension-tuples", emoji: "🎲", name: "Synthetic queries from dimensions",
 lead: "To make realistic test queries without real users, pick the dimensions that vary in your product (intent, persona, difficulty), generate combinations of values (tuples), then turn each tuple into a natural message in a separate step.",
 analogy: {emoji: "🏏", title: "a coach's net session", paras: [
  "A good coach doesn't bowl 100 random balls. They vary length, line and pace on purpose (yorker, bouncer, slower ball outside off) so every weakness of the batter gets tested."],
  punch: "Vary on purpose, not at random."},
 why: {compare: {head: ["Approach", "Result"], rows: [["\"LLM, give me 100 user queries\"", "Generic, repetitive, easy cases"], ["Dimensions → tuples → queries", "Covers intents, personas and hard scenarios"]]}},
 steps: ["Use the product yourself to build intuition.", "Pick ≥3 dimensions with real variance.", "Generate ~50 tuples (cross product or LLM); drop unrealistic ones.", "For each tuple, prompt an LLM separately to write a realistic query.", "Review, deduplicate, then run your bot."],
 uses: [
  {t: "Leasing agent", rows: [["Tuple", "(schedule tour, budget prospect, missing info)"], ["Query", "\"hey can i see a 1bhk sometime this wk? cheap pls\""]]},
  {t: "Recipe Bot", rows: [["Tuple", "(vegan, just eggs?!, beginner)"], ["Catches", "Conflicting constraints"]]}],
 tools: "Any LLM, a spreadsheet, a small script for the cross product.",
 helps: ["Cold start", "Covering edge cases on purpose"],
 hurts: ["Skipping review: unrealistic queries waste reading time"],
 oneliner: "I generate synthetic queries by choosing product dimensions like intent, persona and complexity, sampling tuples of values, and turning each tuple into a natural message in a separate LLM call, then reviewing for realism.",
 hook: "Vary on purpose, not at random."
},
{
 id: "open-coding", emoji: "📝", name: "Open coding",
 lead: "Reading each trace and writing a short, specific note about what went wrong, in your own words and without a predefined list. In long traces, note only the first upstream failure.",
 analogy: {emoji: "🔍", title: "a detective's notebook", paras: [
  "At the crime scene the detective writes what they see (\"window open, muddy shoe print, clock stopped at 9:10\") without naming the culprit yet. Theories come later."],
  punch: "Write what you see, not who did it."},
 why: {compare: {head: ["Note", "Verdict"], rows: [["\"Offered tour times in the past\"", "Good: specific"], ["\"Bad response\"", "Too vague"], ["\"Embeddings are weak on dates\"", "Root-causing too early"]]}},
 steps: ["Read the system prompt first.", "Read the trace end to end.", "Find the first thing that went wrong.", "Write one plain, specific note.", "Move on quickly; repeat for ~100 traces."],
 uses: [
  {t: "NurtureBoss", rows: [["Note", "Booked a second tour instead of moving the first"]]},
  {t: "Tutor Bot", rows: [["Note", "Gave the homework answer directly"]]}],
 tools: "Spreadsheet or a simple review UI with a notes box.",
 helps: ["Discovering failures you didn't expect"],
 hurts: ["Starting from a generic error list; noting every downstream error"],
 oneliner: "In open coding I read each trace and write a short, specific note on the first upstream failure, without a predefined list, so categories emerge from the data rather than my assumptions.",
 hook: "Write what you see, not who did it."
},
{
 id: "axial-coding", emoji: "🗂️", name: "Axial coding and the failure taxonomy",
 lead: "Grouping open-coding notes into a small set of named failure modes, each with a title, one-sentence definition and examples. The result should be mutually exclusive and collectively exhaustive (MECE).",
 analogy: {emoji: "🧺", title: "sorting a lost-and-found box", paras: [
  "First every item gets a scribbled tag (\"blue thing, maybe a bottle\"). Then you set up proper bins (bottles, umbrellas, phones, keys) and re-sort everything. A few bins end up holding most items."],
  punch: "Scribbled tags, then proper bins."},
 why: {paras: ["A pile of 100 notes can't drive decisions. A taxonomy tells you what kinds of failure exist, how often each happens, and which evaluator to build first. It's also something an executive can read."]},
 steps: ["Read all the open codes.", "Cluster similar ones (an LLM can suggest).", "Name each cluster; write a one-sentence definition.", "Check MECE: no overlaps, nothing important missing.", "Cover quality, performance, safety and UX."],
 uses: [
  {t: "NurtureBoss", rows: [["Modes", "Handoff, scheduling, incorrect info, tool-failure handling, formatting"]]},
  {t: "Tutor Bot", rows: [["Modes", "Policy violation, safety guardrail, retrieval relevance"]]}],
 tools: "Spreadsheet, ChatGPT or Julius for suggestions, your judgement.",
 helps: ["Prioritising fixes", "Defining evaluators"],
 hurts: ["Letting an LLM define categories unchecked"],
 oneliner: "I axial-code open notes into a MECE taxonomy of failure modes with titles, definitions and examples (LLM-assisted, human-decided), and that taxonomy becomes my list of evaluators.",
 hook: "Scribbled tags, then proper bins."
},
{
 id: "theoretical-saturation", emoji: "🧽", name: "Theoretical saturation",
 lead: "The point where reading more traces stops revealing new kinds of failure. About 100 diverse traces is the usual rule of thumb.",
 analogy: {emoji: "🍽️", title: "tasting a new restaurant's menu", paras: [
  "The first ten dishes teach you a lot about the kitchen. By dish 80 you're mostly seeing the same strengths and the same mistakes. That's when you've learnt what there is to learn."],
  punch: "Stop when the surprises stop."},
 why: {paras: ["Stop too early and you miss whole categories; reading forever wastes expert time. Shreya's warning: before ~100, \"I'm not learning anything\" often means \"I'm tired\"."]},
 steps: ["Review traces in batches of ~20.", "Count new failure modes per batch.", "Keep going while new ones appear.", "Stop when a batch adds none (around 100).", "Restart when the product or users change."],
 uses: [
  {t: "Batch tracking", rows: [["Batch 1", "5 new"], ["Batch 3", "1 new"], ["Batch 5", "0 new: stop"]]}],
 tools: "A counter in your spreadsheet.",
 helps: ["Knowing when you're done"],
 hurts: ["Confusing fatigue with saturation"],
 oneliner: "I keep open coding until theoretical saturation (new batches stop revealing new failure modes), usually around 100 diverse traces, and I track new modes per batch so it's a measured stop, not a tired one.",
 hook: "Stop when the surprises stop."
},
{
 id: "trace-bootstrapping", emoji: "🥾", name: "Trace bootstrapping",
 lead: "Creating traces to analyse when you don't have production logs: replay historical proxy data (tickets, emails, transcripts) through the new system, or write scenarios from user journeys for a brand-new product.",
 analogy: {emoji: "🚗", title: "a driving-school simulator", paras: [
  "A new driver can't learn from accidents they haven't had yet. The simulator replays real tricky situations (a child running out, a lorry cutting in) so mistakes show up before the real road."],
  punch: "Replay the past before the future arrives."},
 why: {compare: {head: ["Situation", "Where traces come from"], rows: [["Live product", "Production logs (start with negative signals)"], ["Replacing a manual workflow", "Historical backtesting with proxy data"], ["Zero to one", "User journeys + personas → scenarios"]]}},
 steps: ["Identify which of the three situations you're in.", "Gather proxy data or write scenarios.", "Keep human answers as ground truth where they exist.", "Run each case through the AI to create traces.", "Analyse them the usual way."],
 uses: [
  {t: "Tutor Bot", rows: [["Proxy data", "LMS posts, TA emails"], ["Ground truth", "TA replies"]]},
  {t: "Support bot", rows: [["Proxy data", "Salesforce cases, call transcripts"]]}],
 tools: "Data exports, scripts to replay cases, scenario sheets.",
 helps: ["Starting evals before launch"],
 hurts: ["Proxy data that doesn't match how users talk to a bot"],
 oneliner: "Without production traces I bootstrap them: backtest historical proxy data like tickets and transcripts through the new system, or write journey-based scenarios for a cold start, keeping human answers as ground truth.",
 hook: "Replay the past before the future arrives."
},
{
 id: "binary-labels", emoji: "✅", name: "Pass/fail labels, not 1–5 scores",
 lead: "For each failure mode, label a trace simply pass or fail. Binary labels are easier to define, agree on and act on than Likert-style 1–5 scales.",
 analogy: {emoji: "🚦", title: "a traffic light vs a mood rating", paras: [
  "A traffic light is red or green, and every driver knows what to do. If signals showed \"3.4 out of 5 green\", drivers would argue at every junction."],
  punch: "Red or green, not 3.4."},
 why: {compare: {head: ["", "1–5 scale", "Pass/fail per mode"], rows: [["Definition", "What's a 3 vs a 4?", "Did it break this rule?"], ["Agreement", "Low", "Higher"], ["Action", "Unclear", "Fix this mode"]]}},
 steps: ["One column per failure mode.", "Mark 1 if the trace shows that failure, else 0.", "Write the definition so two people would agree.", "Sum columns for prevalence.", "Only consider scales later, if ever."],
 uses: [
  {t: "Recipe Bot", rows: [["Mode", "Ignores dietary constraint: 0/1"]]}],
 tools: "Spreadsheet columns, annotation UI buttons.",
 helps: ["Clear prevalence numbers", "Training and checking LLM judges later"],
 hurts: ["Hiding nuance on truly graded qualities"],
 oneliner: "I label each failure mode pass/fail rather than 1–5, because binary labels are easier to define, agree on and turn into prevalence numbers and judge targets.",
 hook: "Red or green, not 3.4."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "dimension-tuples": {
  alt: "Three columns of values (intent, persona, difficulty) with one value from each joined by lines into a tuple, which becomes a chat message.",
  key: [["Columns", "dimensions"], ["Joined values", "a tuple"], ["Chat bubble", "the natural query"]],
  draw: I => [
   ...[["intent", ["tour", "pets", "repair"]], ["persona", ["budget", "luxury", "resident"]], ["difficulty", ["clear", "vague", "off-topic"]]].map(([h, vals], c) => [
    I.text(70 + c * 120, 40, h, {size: 14, weight: 600}),
    ...vals.map((v, r) => I.box(25 + c * 120, 60 + r * 55, 90, 40, null, {accent: r === [0, 0, 1][c]})), ...vals.map((v, r) => I.text(70 + c * 120, 80 + r * 55, v, {size: 13}))]),
   I.arrow(380, 135, 420, 135, {accent: true}),
   I.bubble(430, 90, 150, 70, "cheap tour\nthis wk??", {accent: true}),
   I.tag(200, 270, "one value per column = a tuple", {w: 240})
  ]},
 "open-coding": {
  alt: "A detective's notebook with three short observations beside a trace made of message boxes, with the third box circled as the first failure.",
  key: [["Notebook lines", "open codes"], ["Circled step", "first upstream failure"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => I.box(40, 30 + i * 58, 190, 44, null, {accent: i === 2, dim: i === 3})),
   ...["user: move my tour", "tool: get slots", "tool: schedule (new!)", "reply: booked ✓"].map((t, i) => I.text(135, 52 + i * 58, t, {size: 12.5})),
   I.lens(255, 168),
   I.box(320, 30, 250, 220, "Notebook"),
   I.text(445, 90, "booked a 2nd tour", {size: 13.5}), I.text(445, 120, "instead of moving", {size: 13.5}), I.text(445, 150, "the first one", {size: 13.5}),
   I.tag(445, 215, "what, not why", {w: 120})
  ]},
 "axial-coding": {
  alt: "Scattered sticky notes on the left flow into three labelled bins on the right: scheduling, handoff, wrong info; the first bin is fullest.",
  key: [["Sticky notes", "open codes"], ["Bins", "failure modes"], ["Fullest bin", "most common mode"]],
  draw: I => [
   ...[[30, 40], [110, 70], [50, 120], [140, 150], [70, 200], [20, 170]].map(([x, y]) => I.doc(x, y, {w: 50, h: 40})),
   I.arrow(205, 140, 265, 140, {accent: true}),
   ...[["scheduling", 3], ["handoff", 2], ["wrong info", 1]].map(([t, n], i) => [I.box(280 + i * 105, 70, 95, 150, null, {accent: i === 0}), I.stack(305 + i * 105, 190, n, {w: 40, h: 26}), I.text(327 + i * 105, 90, t, {size: 12.5, weight: 600})]),
   I.tag(300, 268, "scribbled tags, then proper bins", {w: 250})
  ]},
 "theoretical-saturation": {
  alt: "A bar chart of new failure modes found per batch of 20 traces: 5, 3, 1, 0, 0, with a 'stop' flag at the first zero.",
  key: [["Bars", "new failure modes per batch"], ["Flag", "saturation: stop"]],
  draw: I => [
   `<path d="M60 240 H560" class="ar" fill="none"/>`,
   ...[5, 3, 1, 0, 0].map((n, i) => [`<rect x="${90 + i * 95}" y="${240 - n * 30}" width="56" height="${Math.max(n * 30, 2)}" rx="6" class="${i < 3 ? "f-sky" : "f-soft"}"/>`, I.text(118 + i * 95, 258, "batch " + (i + 1), {size: 12}), I.text(118 + i * 95, 228 - n * 30, String(n), {size: 14, weight: 700})]),
   I.tag(403, 140, "stop here", {w: 100}), I.arrow(403, 155, 403, 205, {accent: true}),
   I.tag(200, 30, "new failure types per 20 traces", {w: 250})
  ]},
 "trace-bootstrapping": {
  alt: "Three doors labelled live logs, history and scenarios, each leading into a simulator screen that produces traces.",
  key: [["Live logs", "production traces"], ["History", "backtesting proxy data"], ["Scenarios", "cold start"]],
  draw: I => [
   ...[["live logs", 0], ["history", 1], ["scenarios", 2]].map(([t, i]) => [I.box(30, 30 + i * 80, 150, 60, t, {titleY: 34, accent: i === 1}), I.arrow(184, 60 + i * 80, 300, 140)]),
   I.box(310, 80, 160, 120, "simulator", {accent: true}), I.text(390, 140, "🚗 replay", {size: 16}),
   I.arrow(474, 140, 510, 140), I.stack(518, 160, 3, {w: 40, h: 50}),
   I.tag(390, 250, "traces to analyse", {w: 150})
  ]},
 "binary-labels": {
  alt: "Left: a traffic light showing green and red. Right: a dial reading 3.4 out of 5 with a confused person.",
  key: [["Traffic light", "pass/fail per failure mode"], ["3.4 dial", "ambiguous Likert score"]],
  draw: I => [
   I.box(80, 40, 90, 200, null), `<circle cx="125" cy="90" r="28" class="f-bad"/>`, `<circle cx="125" cy="180" r="28" class="f-good"/>`,
   I.tag(125, 270, "pass / fail", {w: 110}),
   I.box(300, 60, 220, 140, null, {dim: true}), `<path d="M340 170 A70 70 0 0 1 480 170" class="ar" fill="none"/>`, `<path d="M410 170 L450 120" class="ar-o" fill="none"/>`, I.text(410, 190, "3.4 / 5 ?", {size: 16, weight: 700}),
   I.person(560, 150, {c: "soft"}),
   I.tag(410, 240, "what's a 3 vs a 4?", {w: 160, soft: true})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
