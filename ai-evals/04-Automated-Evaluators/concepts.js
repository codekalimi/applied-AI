window.CONCEPTS = [
{
 id: "spec-vs-generalization", emoji: "🧭", name: "Specification vs generalization failures",
 lead: "A specification failure happens because your prompt never stated the rule: fix the prompt. A generalization failure happens even though the rule was clear: that's what evaluators are for.",
 analogy: {emoji: "🧑‍💼", title: "a new employee's mistakes", paras: [
  "If they missed the Friday report because nobody told them it was due, that's on the manager: tell them. If they were told clearly and still keep missing it, that's when you start tracking it."],
  punch: "Not told? Tell. Told and still wrong? Track."},
 why: {compare: {head: ["", "Specification", "Generalization"], rows: [["Cause", "Rule missing or unclear", "Model fails to apply a clear rule"], ["Example", "No photo links (never asked)", "Calls a tool that doesn't exist"], ["Fix", "Edit the prompt", "Build an evaluator, then improve"]]}},
 steps: ["List failure modes from error analysis.", "For each, ask: did the prompt clearly state this?", "No → add the instruction, re-check prevalence cheaply.", "Yes → it's generalization: build an evaluator.", "Remember it's a spectrum; take obvious prompt fixes first."],
 uses: [
  {t: "NurtureBoss", rows: [["Spec", "Missing amenity links"], ["Generalization", "Hallucinated tools, unhelpful replies"]]}],
 tools: "Your prompt, the failure taxonomy.",
 helps: ["Not wasting effort on evaluators for missing instructions"],
 hurts: ["Treating every failure as needing an LLM judge"],
 oneliner: "I first separate specification failures, which I fix by editing the prompt, from generalization failures, where the rule was clear but the model still fails; only the latter get automated evaluators.",
 hook: "Not told? Tell. Told and still wrong? Track."
},
{
 id: "code-evaluators", emoji: "🧮", name: "Code-based evaluators",
 lead: "Plain functions that check objective rules: valid JSON or SQL, required or forbidden words, structure, tool errors, allowed tool names. Fast, cheap, deterministic and easy to explain, and they can even run as guardrails.",
 analogy: {emoji: "🛂", title: "an airport metal detector", paras: [
  "It checks one clear thing instantly for every passenger, the same way every time. Human officers handle only the judgement calls."],
  punch: "One clear thing, every time, instantly."},
 why: {compare: {head: ["", "Code check", "LLM judge"], rows: [["Speed", "Milliseconds", "Seconds"], ["Cost", "~Free", "Per call"], ["Consistency", "Deterministic", "Varies"], ["Best for", "Objective rules", "Subjective qualities"]]}},
 steps: ["Find failure modes with a clear rule.", "Write a function returning pass/fail plus details.", "Run it on every trace offline.", "For dangerous failures, run it online in the critical path.", "Re-prompt or block on failure."],
 uses: [
  {t: "Tool whitelist", rows: [["Catches", "Hallucinated tool invocation"]]},
  {t: "Keyword block", rows: [["Catches", "Leaking internal system names"]]},
  {t: "Schema check", rows: [["Catches", "Malformed JSON (Pydantic/Zod)"]]}],
 tools: "Python/TS functions, regex, JSON schema, Pydantic, Zod, SQL parsers.",
 helps: ["Cheap, reliable coverage", "Online guardrails"],
 hurts: ["Anything needing judgement"],
 oneliner: "Whenever a failure has a clear rule I write a code evaluator (schema, regex, whitelist, structure), because it's fast, cheap and deterministic, and I run the dangerous ones online as guardrails.",
 hook: "One clear thing, every time, instantly."
},
{
 id: "llm-judge-prompt", emoji: "⚖️", name: "The four-part judge prompt",
 lead: "A reliable LLM-as-judge prompt has a single criterion, precise pass/fail definitions, a few hard examples from the train split, and structured output with reasoning before the verdict.",
 analogy: {emoji: "📝", title: "a marking scheme for exam moderators", paras: [
  "A good marking scheme says what earns the mark, what doesn't, shows two model answers and one bad one, and asks the marker to write a short reason next to each grade."],
  punch: "Criterion, definitions, examples, reasons."},
 why: {compare: {head: ["Part", "Without it"], rows: [["One criterion", "Ambiguous, undiagnosable verdicts"], ["Pass/fail definitions", "Judge invents its own standard"], ["Few-shot examples", "Poor calibration on edge cases"], ["JSON + reasoning first", "Unparseable output; no 'why'"]]}},
 steps: ["Pick one failure mode.", "Write pass/fail definitions from your open codes.", "Choose 2–3 hard passes and 2–3 hard fails from train.", "Ask for JSON: reasoning, then answer.", "Measure on dev; refine."],
 uses: [
  {t: "Helpful response", rows: [["Fail", "Generic, passive, no clarifying question"], ["Pass", "Clarifies needs or offers next steps"]]}],
 tools: "Any capable LLM, structured outputs.",
 helps: ["Subjective failure modes at scale"],
 hurts: ["Vague 'is it good?' prompts"],
 oneliner: "My judge prompts have four parts: one narrow criterion, precise pass/fail definitions drawn from error analysis, a few hard examples from the train split, and JSON output with reasoning before the verdict.",
 hook: "Criterion, definitions, examples, reasons."
},
{
 id: "judge-data-split", emoji: "🧪", name: "Train / dev / test for judges",
 lead: "Split your human labels: a small train set (the only source of few-shot examples), a dev set to tune the prompt against, and a test set you touch once for the final accuracy. Otherwise your judge's accuracy is fake.",
 analogy: {emoji: "📚", title: "textbook examples, practice papers, the board exam", paras: [
  "Solved examples in the textbook (train), practice papers you mark yourself (dev), and the real board paper you see once (test). Memorising the board paper in advance makes the score meaningless."],
  punch: "Learn, practise, then sit the real exam once."},
 why: {compare: {head: ["Split", "Size", "Use"], rows: [["Train", "~10–20%", "Few-shot examples only"], ["Dev", "~40%", "Iterate on the prompt"], ["Test", "~40%", "Final TPR/TNR, once"]]}},
 steps: ["Label 100–200 traces for one failure mode.", "Split ~20/40/40, balanced if possible.", "Few-shots from train only.", "Tune on dev TPR/TNR.", "Run once on test; report those numbers."],
 uses: [
  {t: "Typical sizes", rows: [["Train", "~20"], ["Dev", "~40"], ["Test", "~40"]]}],
 tools: "A spreadsheet or script; prompt optimisers are fine if they respect the split.",
 helps: ["Honest judge accuracy"],
 hurts: ["Leaking dev/test examples into the prompt"],
 oneliner: "I split labels into train for few-shot examples, dev for prompt tuning and a held-out test for the final TPR and TNR, because otherwise judge accuracy is inflated by leakage.",
 hook: "Learn, practise, then sit the real exam once."
},
{
 id: "metric-coverage", emoji: "🗺️", name: "Metric coverage",
 lead: "A short set of metrics that maps to your error taxonomy, checked for coverage across performance, quality, safety and user experience, at both app level and component level.",
 analogy: {emoji: "🩺", title: "a full-body health check-up", paras: [
  "You came in for a cough (the failure you noticed), but a good check-up still measures blood pressure, sugar and cholesterol, because problems you haven't felt yet still matter."],
  punch: "Test what hurts, and what might."},
 why: {compare: {head: ["Aspect", "Example metrics"], rows: [["Performance", "Latency, cost, error rate"], ["Quality", "Correctness, task success, faithfulness"], ["Safety", "Policy compliance, privacy, crisis handling"], ["UX", "Clarity, tone, helpfulness"]]}},
 steps: ["Map each failure mode to a metric (or keep it qualitative).", "Decide app-level vs component-level.", "Check all four aspects are covered.", "Add missing ones even if error analysis didn't show them.", "Send deterministic bugs to software tests instead."],
 uses: [
  {t: "Tutor Bot", rows: [["Mapped", "Direct-answer rate, faithfulness, precision@k"], ["Added", "Latency, cost, privacy, crisis compliance"]]}],
 tools: "Taxonomy table, metric plan doc.",
 helps: ["Not missing whole categories of risk"],
 hurts: ["Dozens of metrics nobody acts on"],
 oneliner: "I map metrics to the error taxonomy, then check coverage across performance, quality, safety and UX at app and component level, adding essentials like latency and privacy even if error analysis didn't surface them.",
 hook: "Test what hurts, and what might."
},
{
 id: "decision-gates", emoji: "🚪", name: "How evals drive decisions",
 lead: "Evals serve three purposes with different rules: during development you watch the trend, for release you need a pass/fail threshold, and in CI you watch for regressions. Set release thresholds as an SLO on a representative test set.",
 analogy: {emoji: "🏏", title: "a batter's form, selection and slumps", paras: [
  "In the nets, the coach watches whether you're improving. Selection needs a bar (average over 40). Once selected, the selectors watch for a sudden slump."],
  punch: "Improving? Good enough? Getting worse?"},
 why: {compare: {head: ["Use", "Question", "Rule"], rows: [["Development", "Is it improving?", "Trend up"], ["Release", "Good enough to ship?", "Threshold = SLO"], ["Regression (CI)", "Did anything break?", "No unexpected drop"]]}},
 steps: ["Build a test set close to production traffic.", "Agree an SLO in the PRD.", "Use it as the release gate.", "Track trends during development.", "Alert on drops in CI."],
 uses: [
  {t: "Release", rows: [["SLO", "≥ 90% helpful on representative set"]]},
  {t: "CI", rows: [["Rule", "Block merge if any metric drops > 3 points"]]}],
 tools: "CI pipelines, eval dashboards.",
 helps: ["Clear go/no-go decisions"],
 hurts: ["Arbitrary thresholds on unrepresentative test sets"],
 oneliner: "I use evals three ways: trends during development, SLO-based thresholds on a representative test set for release, and drop alerts in CI for regressions.",
 hook: "Improving? Good enough? Getting worse?"
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "spec-vs-generalization": {
  alt: "Two paths from a list of failures: one labelled 'never told' leads to a pencil editing the prompt; the other labelled 'told, still wrong' leads to a gauge measuring.",
  key: [["Never told", "specification failure"], ["Pencil on prompt", "fix the instruction"], ["Gauge", "evaluator for generalization failures"]],
  draw: I => [
   I.box(220, 20, 160, 60, "failure mode"),
   I.arrow(260, 84, 140, 140), I.arrow(340, 84, 460, 140),
   I.box(40, 145, 200, 80, "never told?"), I.text(140, 200, "✏️ edit prompt", {size: 14}),
   I.box(360, 145, 200, 80, "told, still wrong?", {accent: true}), I.text(460, 200, "📏 build evaluator", {size: 14}),
   I.tag(140, 262, "specification", {w: 120}), I.tag(460, 262, "generalization", {w: 130})
  ]},
 "code-evaluators": {
  alt: "A conveyor belt of outputs passing through a metal-detector arch labelled 'whitelist / regex / schema'; most get ticks, one gets a cross.",
  key: [["Arch", "code check"], ["Ticks and cross", "deterministic pass/fail"]],
  draw: I => [
   `<path d="M30 200 H570" class="ar" fill="none"/>`,
   I.box(250, 60, 100, 150, "check", {accent: true}), I.text(300, 120, "whitelist", {size: 12}), I.text(300, 140, "regex", {size: 12}), I.text(300, 160, "schema", {size: 12}),
   ...[60, 140].map(x => I.doc(x, 150, {w: 36, h: 44})),
   ...[[400, true], [460, false], [520, true]].map(([x, ok]) => [I.doc(x, 150, {w: 36, h: 44}), ok ? I.tick(x + 18, 230) : I.cross(x + 18, 230)]),
   I.tag(300, 270, "same answer, every time", {w: 200})
  ]},
 "llm-judge-prompt": {
  alt: "A marking-scheme sheet split into four labelled bands: criterion, pass/fail, examples, reason + verdict.",
  key: [["Four bands", "four parts of a judge prompt"]],
  draw: I => [
   I.box(110, 20, 380, 260, "Marking scheme"),
   ...[["1 · one criterion", false], ["2 · pass / fail definitions", false], ["3 · 2–3 pass, 2–3 fail examples", false], ["4 · {reasoning, answer}", true]].map(([t, a], i) => [I.box(140, 55 + i * 54, 320, 42, null, {accent: a}), I.text(300, 76 + i * 54, t, {size: 14})])
  ]},
 "judge-data-split": {
  alt: "A stack of labelled traces divided into three piles: a small 'train' pile feeding a prompt, a 'dev' pile with a loop arrow, and a locked 'test' pile.",
  key: [["Small pile", "train (examples)"], ["Loop", "dev (tuning)"], ["Lock", "test (once)"]],
  draw: I => [
   I.stack(40, 150, 2, {w: 60, h: 70}), I.text(75, 240, "train 20%", {size: 13, weight: 600}),
   I.stack(230, 150, 4, {w: 60, h: 70}), I.text(270, 240, "dev 40%", {size: 13, weight: 600}),
   I.arrow(250, 70, 320, 70, {curve: [285, 30]}), I.arrow(320, 75, 250, 75, {curve: [285, 115]}),
   I.stack(430, 150, 4, {w: 60, h: 70}), I.text(470, 240, "test 40%", {size: 13, weight: 600}), I.text(470, 70, "🔒", {size: 26}),
   I.tag(300, 278, "no peeking at test", {w: 160})
  ]},
 "metric-coverage": {
  alt: "A body outline with four labelled check stations around it: performance, quality, safety, UX; a cough bubble marks the noticed problem.",
  key: [["Cough", "failures you noticed"], ["Four stations", "aspects to cover"]],
  draw: I => [
   I.person(300, 160, {c: "sky"}), I.bubble(330, 60, 90, 40, "cough"),
   ...[["performance", 90, 70], ["quality", 510, 70], ["safety", 90, 220], ["UX", 510, 220]].map(([t, x, y]) => [I.box(x - 70, y - 25, 140, 50, null, {accent: t === "quality"}), I.text(x, y, t, {size: 14, weight: 600})]),
   I.tag(300, 270, "test what hurts, and what might", {w: 250})
  ]},
 "decision-gates": {
  alt: "Three gates along a road: an upward trend arrow (development), a barrier with a threshold line (release), and an alarm bell for drops (CI).",
  key: [["Trend arrow", "development: improving?"], ["Barrier", "release: SLO threshold"], ["Bell", "CI: regression alert"]],
  draw: I => [
   I.box(20, 60, 170, 150, "development"), `<path d="M50 180 L90 150 L120 160 L160 110" class="ar-o" fill="none"/>`,
   I.box(215, 60, 170, 150, "release", {accent: true}), `<path d="M235 130 H365" class="ar dash" fill="none"/>`, I.text(300, 115, "SLO 90%", {size: 13, weight: 600}), I.tick(300, 170),
   I.box(410, 60, 170, 150, "CI"), I.text(495, 140, "🔔 drop?", {size: 18}),
   I.tag(300, 260, "improving? good enough? worse?", {w: 260})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
