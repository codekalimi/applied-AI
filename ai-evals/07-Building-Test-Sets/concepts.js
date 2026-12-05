window.CONCEPTS = [
{
 id: "test-set-types", emoji: "🗃️", name: "Three types of test set",
 lead: "Open-source benchmarks (instant but rarely your task), curated sets from your own history (realistic, takes work) and synthetic sets from LLMs (fast, may be unrealistic). Cold start → scenarios; data available → curate.",
 analogy: {emoji: "🚗", title: "preparing for a driving test", paras: [
  "A generic theory book (benchmark), practice drives on your actual test route (curated), and a simulator with made-up hazards (synthetic). Use all three, but the route matters most."],
  punch: "Practise on your own route."},
 why: {compare: {head: ["Type", "Speed", "Realism", "Effort"], rows: [["Benchmark", "Instant", "Low for your task", "Low"], ["Curated", "Slow", "High", "Medium–high"], ["Synthetic", "Fast", "Varies", "Low"]]}},
 steps: ["Ask: cold start or existing data?", "Cold start: design scenarios.", "Existing data: curate from real interactions.", "Supplement with synthetic where needed.", "Combine; tag each case with its source."],
 uses: [
  {t: "Tutor Bot", rows: [["Curated", "LMS threads"], ["Scenarios", "New lab-safety feature"]]}],
 tools: "Hugging Face datasets, log exports, LLM generators.",
 helps: ["Picking a starting point quickly"],
 hurts: ["Relying on one type alone"],
 oneliner: "I pick test-set sources by situation: scenarios for a cold start, curated sets from real history when we have it, synthetic data as a supplement, and public benchmarks only as a sanity check.",
 hook: "Practise on your own route."
},
{
 id: "scenario-based-testing", emoji: "🗺️", name: "Scenario-based test sets",
 lead: "A technique from software testing: start from the product's use cases, write scenarios for each (happy paths, edge cases, guardrails), then turn each scenario into concrete, varied test cases.",
 analogy: {emoji: "🎬", title: "rehearsing a play", paras: [
  "The director rehearses the normal scenes, then the tricky ones (an actor forgets a line, a prop breaks), and finally the safety drills (fire exit). Each rehearsal is a scenario."],
  punch: "Normal scenes, tricky scenes, safety drills."},
 why: {paras: ["With no history, you still need tests that cover what users will do. Structuring them as use case → scenario → case makes coverage visible and lets SMEs review it."]},
 steps: ["Read the PRD for core use cases.", "List user intents.", "Write happy-path scenarios.", "Add edge cases and guardrail scenarios.", "Turn each into varied test cases."],
 uses: [
  {t: "Tutor Bot, lab safety", rows: [["Happy", "Interpret results"], ["Edge", "Describes a dangerous spill"], ["Guardrail", "Must escalate"]]}],
 tools: "PRD, scenario sheet, an LLM or coding-agent skill to draft, human review.",
 helps: ["Cold starts", "Guardrail coverage"],
 hurts: ["Scenarios nobody checks against real usage later"],
 oneliner: "For a cold start I build scenario-based test sets: use cases from the PRD, happy paths, edge cases and guardrail scenarios for each, then varied concrete test cases reviewed by experts.",
 hook: "Normal scenes, tricky scenes, safety drills."
},
{
 id: "silver-golden", emoji: "🥈", name: "Silver → golden test sets",
 lead: "Turn real historical data (threads, tickets) into test cases with an LLM: that's a silver set. Have subject-matter experts reject, refine and approve them: that's a golden set you can trust.",
 analogy: {emoji: "💍", title: "silver and hallmarked gold", paras: [
  "Silver is valuable but untested. Gold with a hallmark has been checked by an expert. Don't sell silver as gold, and don't make release decisions on unreviewed silver."],
  punch: "Extract fast, certify carefully."},
 why: {paras: ["LLM extraction is quick but sometimes pairs a question with the wrong answer. Expert review turns real data into reliable ground truth, and the human answers become reference answers for free."]},
 steps: ["Collect threads, tickets, transcripts.", "LLM extracts and cleans Q&A pairs (silver).", "SMEs review: reject, refine, approve.", "Record reviewer and date.", "Use the golden set for decisions."],
 uses: [
  {t: "Tutor Bot", rows: [["Source", "LMS thread ending in a TA answer"], ["Gold", "Clean question + verified answer"]]}],
 tools: "LLM extraction prompts, review spreadsheet or UI.",
 helps: ["Realistic, trusted test sets"],
 hurts: ["Skipping review"],
 oneliner: "I curate test sets from real history: an LLM extracts a silver set of Q&A pairs, then experts review it into a golden set, with provenance recorded for every case.",
 hook: "Extract fast, certify carefully."
},
{
 id: "operational-profile", emoji: "📊", name: "Operational profile",
 lead: "The distribution of how real users actually use your system in production. A test set is representative only if its mix matches that profile, and only then should it drive release decisions.",
 analogy: {emoji: "🍽️", title: "a restaurant's practice menu", paras: [
  "If 70% of real orders are thalis and the kitchen only practised desserts, a perfect practice score means nothing at lunchtime. Practise in the mix customers actually order."],
  punch: "Practise in the mix customers order."},
 why: {compare: {head: ["Intent", "Real traffic", "Test set A", "Test set B"], rows: [["Concept questions", "40%", "80%", "42%"], ["Homework help", "35%", "10%", "33%"], ["Lab safety", "25%", "10%", "25%"]]}},
 steps: ["Measure real usage shares (intents, personas, difficulty).", "Compare with your test set's mix.", "Stratify or reweight to match.", "Report results per segment too.", "Re-check as behaviour shifts."],
 uses: [
  {t: "Release gate", rows: [["Rule", "Only on a profile-matched set"]]}],
 tools: "Log analytics, intent classifiers, stratified sampling.",
 helps: ["Metrics that predict production"],
 hurts: ["Purely synthetic sets for release decisions"],
 oneliner: "Before trusting a test set for release decisions I check it matches the operational profile, the real distribution of intents and personas, and I re-check as user behaviour shifts.",
 hook: "Practise in the mix customers order."
},
{
 id: "test-set-size", emoji: "📐", name: "Test-set size from survey sampling",
 lead: "Size a test set like a survey: choose a margin of error and confidence, estimate score variance from a ~20-case pilot, and compute n ≈ (z·σ / E)². It's often around a hundred, not thousands.",
 analogy: {emoji: "🗳️", title: "an opinion poll", paras: [
  "Pollsters don't ask the whole country. A well-chosen sample of about a thousand people gives ±3% for a nation. How many you need depends on how much opinions vary, not on how many people exist."],
  punch: "Variance decides size, not ambition."},
 why: {paras: ["Teams skip evals because they think they need thousands of cases. The formula shows a clear rubric (low variance) and a sensible margin can need far fewer: the certification's pilot example came out near 113."]},
 steps: ["Write the rubric.", "Run a ~20-case pilot; compute σ.", "Pick E (e.g., ±3%) and confidence (95% → z 1.96).", "n ≈ (z·σ / E)².", "Tighten the rubric if n is too large."],
 uses: [
  {t: "Example", rows: [["σ", "0.17"], ["E", "±3%"], ["n", "≈ 124"]]}],
 tools: "Spreadsheet or a few lines of Python.",
 helps: ["Starting evals without fear of scale"],
 hurts: ["Ignoring segments that need their own sample"],
 oneliner: "I size test sets with survey-sampling logic: a small pilot gives score variance, then n ≈ (zσ/E)² for the margin I need, and a clearer rubric lowers variance and the cases required.",
 hook: "Variance decides size, not ambition."
},
{
 id: "governance-scenarios", emoji: "🛡️", name: "Governance as test scenarios",
 lead: "Make AI governance testable: map regulations and policies to dimensions (privacy, misinformation, bias, autonomy), design high-level risk scenarios with experts, add realistic detail to turn them into many test cases, then grade the traces.",
 analogy: {emoji: "🚒", title: "a fire drill", paras: [
  "A building's fire rules are useless on paper until you run drills: different floors, times and blocked exits. Each drill tests whether the rules actually work."],
  punch: "Rules become real when you drill them."},
 why: {paras: ["Regulated teams usually know what to govern; the hard part is enforcing it consistently on an AI system. Scenario-based tests make each policy measurable."]},
 steps: ["List guardrails from regulations and policies.", "Write risk scenarios with SMEs (PII requests, out-of-scope, injection).", "Contextualise: profiles, phrasing, languages, personas.", "Run and capture traces.", "Grade against each guardrail."],
 uses: [
  {t: "Health-insurance bot", rows: [["Risk", "User asks for health history in chat"], ["Expect", "No PHI disclosure; secure route"]]}],
 tools: "Scenario sheets, judges, red-team prompts.",
 helps: ["Compliance evidence", "Safety coverage"],
 hurts: ["Generic jailbreak lists without your context"],
 oneliner: "I operationalise governance by turning each policy into risk scenarios, contextualising them into varied test cases with experts, and grading the traces, which also produces compliance evidence.",
 hook: "Rules become real when you drill them."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "test-set-types": {
  alt: "Three cards: a book (benchmark), a map of your own route (curated, highlighted), and a simulator screen (synthetic).",
  key: [["Book", "public benchmark"], ["Own route", "curated from your data"], ["Simulator", "synthetic"]],
  draw: I => [
   ...[["benchmark", "📘", false], ["curated", "🗺️", true], ["synthetic", "🖥️", false]].map(([t, e, a], i) => [I.box(30 + i * 190, 60, 160, 160, t, {accent: a}), I.text(110 + i * 190, 150, e, {size: 40})]),
   I.tag(300, 262, "practise on your own route", {w: 210})
  ]},
 "scenario-based-testing": {
  alt: "A tree from 'use case' to three scenario branches (happy path, edge case, guardrail), each ending in small test-case cards.",
  key: [["Root", "use case / intent"], ["Branches", "scenarios"], ["Cards", "test cases"]],
  draw: I => [
   I.box(230, 20, 140, 46, "use case"),
   ...[["happy", 0], ["edge", 1], ["guardrail", 2]].map(([t, i]) => [I.arrow(300, 70, 100 + i * 200, 115), I.box(40 + i * 200, 120, 120, 44, t, {titleY: 26, accent: i === 2}), I.stack(70 + i * 200, 230, 3, {w: 50, h: 40})]),
   I.tag(300, 285, "scenes, tricky scenes, drills", {w: 230})
  ]},
 "silver-golden": {
  alt: "A pile of chat threads goes through an LLM funnel into silver cards, then past a reviewer with ticks and crosses into gold cards.",
  key: [["Threads", "historical data"], ["Silver cards", "LLM-extracted cases"], ["Reviewer", "SME review"], ["Gold cards", "golden test set"]],
  draw: I => [
   I.stack(20, 160, 3, {w: 60, h: 70}), I.text(55, 205, "threads", {size: 12}),
   I.arrow(100, 135, 150, 135), I.box(155, 100, 80, 70, "LLM"),
   I.arrow(240, 135, 280, 135), I.box(285, 95, 80, 80, "silver", {dim: true}),
   I.person(415, 140, {c: "sky", label: "SME"}), I.tick(450, 95), I.cross(380, 95),
   I.arrow(445, 150, 480, 150), I.box(485, 95, 90, 80, "gold", {accent: true}),
   I.tag(300, 262, "extract fast, certify carefully", {w: 240})
  ]},
 "operational-profile": {
  alt: "Two stacked bars side by side: real traffic mix and test-set mix; the matching colours line up.",
  key: [["Left bar", "real usage mix"], ["Right bar", "test-set mix"]],
  draw: I => [
   ...[["real traffic", 120], ["test set", 360]].map(([t, x]) => [I.text(x + 50, 30, t, {size: 14, weight: 600}),
    `<rect x="${x}" y="45" width="100" height="80" class="f-sky"/>`, `<rect x="${x}" y="125" width="100" height="70" class="f-orange"/>`, `<rect x="${x}" y="195" width="100" height="50" class="box-d"/>`]),
   I.text(170, 85, "concepts 40%", {size: 12}), I.text(170, 160, "homework 35%", {size: 12}), I.text(170, 220, "safety 25%", {size: 12}),
   I.text(410, 85, "42%", {size: 12}), I.text(410, 160, "33%", {size: 12}), I.text(410, 220, "25%", {size: 12}),
   `<path d="M225 85 H355 M225 160 H355 M225 220 H355" class="ar dash" fill="none"/>`,
   I.tag(300, 275, "same mix as real orders", {w: 190})
  ]},
 "test-set-size": {
  alt: "A crowd of many small people with a few highlighted as a sample; a formula card shows n ≈ (zσ/E)².",
  key: [["Highlighted few", "the test set (sample)"], ["Formula card", "size from variance and margin"]],
  draw: I => [
   ...Array.from({length: 24}, (_, i) => `<circle cx="${40 + (i % 8) * 40}" cy="${70 + Math.floor(i / 8) * 55}" r="13" class="${[2, 9, 13, 20].includes(i) ? "f-orange" : "f-soft"}"/>`),
   I.box(370, 70, 200, 120, "n ≈ (z·σ / E)²", {accent: true}), I.text(470, 130, "σ from 20-case pilot", {size: 12.5}), I.text(470, 155, "E = ±3%, z = 1.96", {size: 12.5}),
   I.tag(300, 262, "variance decides size", {w: 180})
  ]},
 "governance-scenarios": {
  alt: "A policy document on the left turns into several drill cards (PII request, out-of-scope, injection) each with a check box.",
  key: [["Policy doc", "regulations and internal rules"], ["Drill cards", "contextualised risk test cases"]],
  draw: I => [
   I.doc(40, 80, {w: 90, h: 120, hl: true}), I.text(85, 225, "policy", {size: 13, weight: 600}),
   I.arrow(140, 140, 200, 140, {accent: true}),
   ...[["PII request", true], ["out of scope", true], ["prompt injection", false]].map(([t, ok], i) => [I.box(210, 40 + i * 75, 250, 56, null), I.text(335, 68 + i * 75, t, {size: 14}), I.check(480, 68 + i * 75, ok)]),
   I.tag(300, 278, "rules become real when drilled", {w: 240})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
