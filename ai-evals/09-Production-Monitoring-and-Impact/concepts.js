window.CONCEPTS = [
{
 id: "ci-golden-set", emoji: "🧷", name: "CI golden set",
 lead: "A hand-curated set of 100+ inputs with references (core features, past critical failures, edge cases, every pipeline path) run with code checks and pinned judges on every change, to stop known failures from coming back.",
 analogy: {emoji: "🧾", title: "a pilot's pre-flight checklist", paras: [
  "Every item on the checklist is there because something once went wrong. Pilots run it before every flight, not just the first. It doesn't predict the weather, but it stops old mistakes."],
  punch: "Every past mistake becomes a checklist item."},
 why: {compare: {head: ["", "CI golden set", "Production sample"], rows: [["Chosen how", "Hand-curated", "Random/stratified"], ["Answers", "Did we regress on known issues?", "How good is it really?"], ["Predicts production accuracy?", "No", "Yes (with correction)"]]}},
 steps: ["Collect core features, past failures, edge cases, path coverage.", "Write references or pass criteria.", "Run code checks + pinned judges on every PR.", "Fail the build on regressions.", "Add new failures from monitoring."],
 uses: [
  {t: "Real-estate assistant", rows: [["Checks", "Factual consistency, schema validation, email existence"]]}],
 tools: "CI runners (GitHub Actions), eval frameworks, pinned model versions.",
 helps: ["Safe prompt and model changes"],
 hurts: ["Treating its pass rate as production accuracy; leakage"],
 oneliner: "I keep a curated golden set of core features, past failures and edge cases that runs with code checks and pinned judges on every change; it guards known failures but I never treat its pass rate as production accuracy.",
 hook: "Every past mistake becomes a checklist item."
},
{
 id: "async-evals-guardrails", emoji: "🚦", name: "Async evals vs guardrails",
 lead: "Two ways to use evaluators in production: async evals run judges on a small sample after the fact to estimate quality; guardrails run fast code checks on every response to block critical failures (reject, retry or fall back).",
 analogy: {emoji: "🏭", title: "factory quality control", paras: [
  "A metal detector checks every item on the belt instantly (guardrail). A lab tests a few items each hour for subtle defects and reports a defect rate (async evals)."],
  punch: "Block the dangerous; sample the subtle."},
 why: {compare: {head: ["", "Async evals", "Guardrails"], rows: [["When", "After the response", "Before the user sees it"], ["Coverage", "1–5% sample", "100%"], ["Typical method", "LLM judges + code", "Regex, schema, blocklists"], ["Output", "θ̂ ± CI, alerts", "Reject / retry / fallback"]]}},
 steps: ["Pick 5–7 key evaluators.", "Run them async on a stratified sample; correct rates.", "Choose a few critical failure types for guardrails.", "Implement fast, low-false-block checks.", "Define reject/retry/fallback behaviour."],
 uses: [
  {t: "Email assistant", rows: [["Guardrail", "SSN regex → reject"], ["Async", "Helpfulness judge on 2%"]]}],
 tools: "Judges, judgy, regex, Pydantic, blocklists.",
 helps: ["Safety plus honest quality numbers"],
 hurts: ["Slow LLM guardrails; judging 100% of traffic"],
 oneliner: "In production I separate async evals (judges on a 1–5% stratified sample with corrected rates and alerts) from guardrails (fast code checks on every response that reject, retry or fall back).",
 hook: "Block the dangerous; sample the subtle."
},
{
 id: "pilots-experiments", emoji: "🧪", name: "Experiments and pilots",
 lead: "A limited real-world launch that checks business metrics and guardrails against a baseline, with clean data, before a major release. Offline evals ask if it works; pilots ask if people use it as intended and if it drives impact.",
 analogy: {emoji: "🍜", title: "a restaurant's soft opening", paras: [
  "Before the grand opening, a restaurant serves friends and a few locals for a week. The kitchen already passed every tasting; the soft opening shows whether people actually order, enjoy and return."],
  punch: "Tasting says it's good; soft opening says it sells."},
 why: {paras: ["Many products pass offline evals and still fail with users. Pilots catch missing guardrails and unexpected usage. They're expensive, so low-risk launches (internal tools) may skip them."]},
 steps: ["Pass offline eval gates first.", "Pick business metrics and guardrails.", "Define the baseline.", "Run with clean, analysable data.", "Decide: launch, iterate or stop."],
 uses: [
  {t: "Support bot pilot", rows: [["Metric", "Escalation rate vs human-only baseline"]]}],
 tools: "A/B testing, feature flags, analytics.",
 helps: ["Proving impact before a big launch"],
 hurts: ["Low-risk features (overkill)"],
 oneliner: "For major launches I run a pilot after offline evals pass, measuring business metrics and guardrails against a clear baseline with clean data, because passing evals doesn't prove users get value.",
 hook: "Tasting says it's good; soft opening says it sells."
},
{
 id: "three-metric-layers", emoji: "🧱", name: "Three layers of production metrics",
 lead: "Monitor system health (latency, cost, errors), product behaviour (escalation, sentiment, topics, resolution) and business impact (retention, CSAT, hours saved), mixing leading and lagging indicators, and give each metric an action.",
 analogy: {emoji: "🚆", title: "running a railway", paras: [
  "Engine temperature and signals (health), passengers boarding and complaining (behaviour), ticket revenue and repeat travellers (business). You need all three to run the railway well."],
  punch: "Engine, passengers, revenue."},
 why: {compare: {head: ["Layer", "Examples", "Level", "Timing"], rows: [["Health", "Latency, cost, errors", "Turn", "Leading"], ["Behaviour", "Escalation, sentiment", "Turn/session", "Leading"], ["Business", "Retention, hours saved", "User/system", "Lagging"]]}},
 steps: ["List metrics per layer.", "Decide turn, session or user level.", "Mark leading vs lagging.", "Assign an action: alert, optimise or insight.", "Sample when judges are involved."],
 uses: [
  {t: "Tutor Bot", rows: [["Business", "TA hours saved per week"], ["Behaviour", "Escalation rate"]]}],
 tools: "Dashboards, analytics, tracing tools.",
 helps: ["Catching problems early and proving value"],
 hurts: ["Metrics with no owner or action"],
 oneliner: "I monitor three layers (system health, product behaviour and business impact) with leading and lagging indicators, and every metric has a defined action: alert, optimise or insight.",
 hook: "Engine, passengers, revenue."
},
{
 id: "evals-vs-analytics", emoji: "🎓", name: "Evals vs analytics",
 lead: "Offline evals check you built the product right (capability in a controlled setting). Analytics check you built the right product (real behaviour and impact). The same metric can mean opposite things for different products.",
 analogy: {emoji: "📋", title: "board exams vs job performance reviews", paras: [
  "Exams measure ability under controlled conditions. Performance reviews measure what actually happens at work. A topper can still struggle on the job, and you only find out from reviews."],
  punch: "Exams vs the actual job."},
 why: {compare: {head: ["", "ChatGPT", "Support bot"], rows: [["More turns per chat", "Good (engagement)", "Bad (slow resolution)"], ["Key outcome", "Subscriptions, time spent", "Hours saved, resolution"]]}},
 steps: ["Use evals during development and as a release gate.", "Use analytics on real usage after launch.", "Interpret metrics against the product goal.", "Feed analytics back into test sets.", "Repeat the loop."],
 uses: [
  {t: "Lifecycle", rows: [["Dev", "Evals: fast feedback"], ["Release", "Evals: gate"], ["Prod", "Monitoring + analytics"]]}],
 tools: "Eval suites, product analytics.",
 helps: ["Interpreting metrics correctly"],
 hurts: ["Copying another product's metric goals"],
 oneliner: "Offline evals tell me we built it right and analytics tell me we built the right thing; I interpret every metric against the product's goal, since more turns is good for ChatGPT and bad for a support bot.",
 hook: "Exams vs the actual job."
},
{
 id: "eval-impact-stack", emoji: "🏗️", name: "Eval → product → business stack",
 lead: "Connect three layers: eval metrics (how the AI behaves), product metrics (how users interact), business metrics (what leadership cares about). Pick the business north star first and report all three at every release.",
 analogy: {emoji: "🏏", title: "net practice → match stats → trophies", paras: [
  "A coach can show better technique in the nets (evals), which leads to a better strike rate in matches (product), which wins tournaments (business). The board only asks about trophies, so show the chain."],
  punch: "Show the chain to the trophy."},
 why: {paras: ["Teams master eval metrics and stop there. Leadership speaks revenue, cost, risk and retention. Without the chain, the ROI question goes unanswered."]},
 steps: ["Pick 1–2 business north-star metrics (90-day success).", "Work back to product behaviours that move them.", "Work back to evals that predict those behaviours.", "Track all three together.", "Tell the three-layer story at release."],
 uses: [
  {t: "Tutor Bot", rows: [["Eval", "Faithfulness, escalation correctness"], ["Product", "Resolution rate"], ["Business", "TA hours saved"]]}],
 tools: "Unified dashboards, release notes.",
 helps: ["Leadership trust", "Funding for eval work"],
 hurts: ["Separate dashboards owned by separate teams"],
 oneliner: "I connect eval metrics to product metrics to a business north star chosen up front, track them together, and report all three layers at every release so the ROI question has an answer.",
 hook: "Show the chain to the trophy."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "ci-golden-set": {
  alt: "A pre-flight checklist on a clipboard next to a plane; each line has a tick, and a new line in orange reads 'past bug #42'.",
  key: [["Checklist lines", "golden-set cases"], ["Orange line", "new case from a production failure"]],
  draw: I => [
   I.box(60, 30, 260, 240, "pre-flight (CI)"),
   ...["core: refunds", "edge: two pets", "tool: schedule", "past bug #42"].map((t, i) => [I.check(85, 85 + i * 45, true), I.text(115, 85 + i * 45, t, {size: 14, anchor: "start", weight: i === 3 ? 700 : 400})]),
   I.text(460, 140, "✈️", {size: 60}), I.tag(460, 230, "every change", {w: 120})
  ]},
 "async-evals-guardrails": {
  alt: "A conveyor belt: every item passes a metal detector (guardrail) that rejects one; a few items are taken to a lab with a microscope (async evals) showing a defect rate.",
  key: [["Detector on belt", "guardrail on every response"], ["Lab", "async evals on a sample"]],
  draw: I => [
   `<path d="M20 180 H580" class="ar" fill="none"/>`,
   I.box(150, 110, 90, 100, "guard", {accent: true}), I.cross(195, 240),
   ...[60, 290, 360, 430].map(x => I.doc(x, 140, {w: 34, h: 40})),
   I.arrow(380, 135, 470, 70, {curve: [410, 70]}),
   I.box(470, 30, 110, 80, "lab 2%"), I.text(525, 85, "θ̂ ± CI", {size: 13, weight: 600}),
   I.tag(195, 275, "block", {w: 70}), I.tag(525, 140, "sample", {w: 80})
  ]},
 "pilots-experiments": {
  alt: "A small restaurant with a 'soft opening' sign and a few diners, next to a chart comparing the pilot bar with a baseline bar.",
  key: [["Soft opening", "pilot with real users"], ["Two bars", "business metric vs baseline"]],
  draw: I => [
   I.box(30, 50, 260, 190, "soft opening"), ...[0, 1, 2].map(i => I.person(90 + i * 70, 170, {c: "sky"})),
   `<path d="M340 230 H560" class="ar" fill="none"/>`,
   `<rect x="370" y="110" width="60" height="120" rx="6" class="f-soft"/>`, `<rect x="470" y="80" width="60" height="150" rx="6" class="f-orange"/>`,
   I.text(400, 250, "baseline", {size: 13}), I.text(500, 250, "pilot", {size: 13, weight: 600}),
   I.tag(450, 50, "does it drive impact?", {w: 180})
  ]},
 "three-metric-layers": {
  alt: "A train with three labelled parts: engine (health: latency, cost), carriages with passengers (behaviour), and a ticket counter (business).",
  key: [["Engine", "system health"], ["Passengers", "product behaviour"], ["Ticket counter", "business impact"]],
  draw: I => [
   I.box(20, 90, 150, 100, "engine", {accent: true}), I.text(95, 160, "latency · cost", {size: 12}),
   I.box(190, 90, 200, 100, "carriages"), ...[0, 1, 2].map(i => I.person(240 + i * 50, 152, {c: "sky"})),
   I.box(410, 90, 170, 100, "tickets"), I.text(495, 160, "retention · ₹", {size: 12}),
   `<path d="M20 205 H580" class="ar" fill="none"/>`,
   I.tag(95, 245, "health", {w: 80}), I.tag(290, 245, "behaviour", {w: 100}), I.tag(495, 245, "business", {w: 100})
  ]},
 "evals-vs-analytics": {
  alt: "Left: an exam hall with a marksheet (evals). Right: an office with a performance-review clipboard (analytics).",
  key: [["Exam hall", "offline evals: built it right?"], ["Office review", "analytics: right product?"]],
  draw: I => [
   I.box(30, 50, 240, 180, "exam (evals)"), I.doc(120, 100, {w: 60, h: 80}), I.text(150, 205, "built it right?", {size: 13}),
   I.box(330, 50, 240, 180, "job (analytics)", {accent: true}), I.person(410, 160, {c: "sky"}), I.doc(470, 105, {w: 50, h: 66, hl: true}), I.text(450, 205, "right product?", {size: 13}),
   I.tag(300, 265, "exams vs the actual job", {w: 190})
  ]},
 "eval-impact-stack": {
  alt: "Three stacked blocks labelled evals, product, business, with arrows upward and a trophy on top.",
  key: [["Bottom block", "eval metrics"], ["Middle block", "product metrics"], ["Top block", "business metrics"], ["Trophy", "what leadership asks about"]],
  draw: I => [
   I.box(180, 210, 240, 56, "evals: faithfulness"), I.box(180, 140, 240, 56, "product: resolution"), I.box(180, 70, 240, 56, "business: TA hours", {accent: true}),
   I.arrow(450, 238, 450, 168), I.arrow(450, 168, 450, 98), I.trophy(300, 36),
   I.tag(100, 140, "show the chain", {w: 130})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
