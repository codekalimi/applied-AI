window.CONCEPTS = [
{
 id: "custom-review-app", emoji: "🖥️", name: "Custom review apps",
 lead: "A small internal web app built for reading your traces: one trace at a time, rendered the way users see it, with buttons for known failure modes. It can multiply review speed (Hamel went from about 20 to over 200 traces an hour).",
 analogy: {emoji: "🩺", title: "a hospital patient chart", paras: [
  "A good chart shows vitals as a graph, allergies in red at the top, and history folded below. Nobody makes a doctor read a CSV of every measurement."],
  punch: "Show what matters, the way it's used."},
 why: {compare: {head: ["Tool", "Traces/hour (rough)", "Problem"], rows: [["Spreadsheet", "~20", "Unreadable rows, no flow"], ["Vendor viewer", "Better", "Generic, not tailored"], ["Custom app", "200+", "Needs an afternoon to build"]]}},
 steps: ["Look at traces in your observability tool first.", "Decide what to show, hide and highlight.", "Vibe-code a single-trace view.", "Read/write labels through the vendor API.", "Iterate on the UI as you review."],
 uses: [
  {t: "Product descriptions", rows: [["Result", "400 traces in 2 hours"]]},
  {t: "Leasing agent", rows: [["UI choice", "Collapse the long system prompt"]]}],
 tools: "Streamlit, FastAPI + HTML, notebooks with widgets, tracing APIs.",
 helps: ["Review speed", "Label quality"],
 hurts: ["Over-engineering before you know your failure modes"],
 oneliner: "I build a small custom review app for each product (native rendering, failure-mode buttons, hotkeys) because how fast we can look at data sets how fast we can improve the AI.",
 hook: "Show what matters, the way it's used."
},
{
 id: "recognition-over-recall", emoji: "🔘", name: "Recognition over recall",
 lead: "A usability principle: show options instead of making people remember them. In review apps, display your failure modes as labelled buttons so reviewers recognise the right one rather than recall a long list.",
 analogy: {emoji: "🍽️", title: "a menu card vs a waiter reciting dishes", paras: [
  "A waiter reciting 40 dishes makes you forget the first by the tenth. A menu card lets you just point. Same choices, far less effort, fewer mistakes."],
  punch: "Point at it, don't remember it."},
 why: {paras: ["Error analysis produces many failure modes with a long tail. Remembering them causes inconsistent labels and slow reviews."]},
 steps: ["List current failure modes with one-line definitions.", "Show them as buttons or checkboxes.", "Map hotkeys to the common ones.", "Allow adding a new tag on the fly.", "Show definitions on hover."],
 uses: [
  {t: "Hotkey 2", rows: [["Tag", "Made-up policy"]]}],
 tools: "Your review app.",
 helps: ["Consistency", "Speed"],
 hurts: ["Too many buttons: group and use progressive disclosure"],
 oneliner: "In review tools I apply recognition over recall, failure modes shown as labelled buttons with hotkeys, so reviewers label consistently without memorising a long taxonomy.",
 hook: "Point at it, don't remember it."
},
{
 id: "trace-sampling", emoji: "🎣", name: "Sampling traces for review",
 lead: "You can't read every production trace. Start with random samples; once you know your failure modes, add uncertainty sampling (where automated judges disagree or waver) and failure-driven sampling (guardrail failures, timeouts, thumbs-down).",
 analogy: {emoji: "🥭", title: "a mango inspector at the market", paras: [
  "First pick crates at random to get a feel. Then check crates where two inspectors disagreed, and crates customers returned."],
  punch: "Random first, then the doubtful and the returned."},
 why: {compare: {head: ["Strategy", "Good at", "Misses"], rows: [["Random", "Unbiased overall picture", "Rare failures"], ["Uncertainty", "Improving judges", "Confident mistakes"], ["Failure-driven", "Known problems fast", "Subtle new issues"]]}},
 steps: ["Begin with random batches.", "Do error analysis; learn the failure modes.", "Add judge-disagreement batches.", "Add failure-signal batches.", "Keep some random for coverage."],
 uses: [
  {t: "Daily batch", rows: [["Mix", "20 random + 10 disagreements + 10 failures"]]}],
 tools: "Sampling job over traces; judge outputs; guardrail logs.",
 helps: ["Using scarce human attention well"],
 hurts: ["Sampling cleverly before any error analysis"],
 oneliner: "I sample traces randomly first, then add uncertainty sampling where judges disagree and failure-driven sampling from guardrails and feedback, always keeping some random coverage.",
 hook: "Random first, then the doubtful and the returned."
},
{
 id: "trace-clustering", emoji: "🧲", name: "Clustering and searching traces",
 lead: "Group similar traces by metadata (persona, feature) or by meaning (embeddings + k-means), and search by keyword, metadata or semantics, to turn one-off observations into systematic findings.",
 analogy: {emoji: "🚗", title: "from a repair to a recall", paras: [
  "One car with a squeaky brake is a repair. Five cars of the same model from one batch with the same squeak is a recall. You only see it when you group them."],
  punch: "Group them to see the pattern."},
 why: {paras: ["Some failures only appear in groups: the 'investor' persona always getting casual emails, or 'affordable condos' queries ignoring HOA fees."]},
 steps: ["Spot an interesting trace.", "Search for similar ones (keyword, semantic).", "Cluster by persona, feature or embeddings.", "Review a few per cluster.", "Name systematic issues; count them."],
 uses: [
  {t: "Real-estate assistant", rows: [["Cluster", "Investors → emails lack numbers"], ["Semantic", "Condo queries ignore HOA fees"]]}],
 tools: "Embeddings, k-means, metadata filters, full-text search.",
 helps: ["Finding systematic failures"],
 hurts: ["Bulk-labelling clusters without expertise"],
 oneliner: "When I spot an odd failure I search and cluster traces, by metadata and by embeddings, to find every similar case and turn a one-off into a measured, systematic issue.",
 hook: "Group them to see the pattern."
},
{
 id: "criteria-drift", emoji: "🌱", name: "Criteria drift",
 lead: "As people review more outputs, their idea of what counts as good changes: they refine definitions, relabel old items and invent new categories. Shreya's EvalGen study found this in human reviewers, not just in models.",
 analogy: {emoji: "📝", title: "grading the fiftieth exam paper", paras: [
  "By paper 50, a teacher's idea of a full-marks answer is sharper than at paper 1. Good teachers go back and re-mark the first ten."],
  punch: "Standards sharpen; re-mark the early ones."},
 why: {paras: ["If tools lock labels and categories, they force outdated criteria. Treat evaluation as evolving sensemaking: let reviewers add tags on the fly and edit past labels."]},
 steps: ["Expect definitions to change early on.", "Allow new tags during review.", "Make relabelling easy.", "Version the rubric.", "Re-align judges after criteria change."],
 uses: [
  {t: "Entity extraction", rows: [["Rule", "No hashtags as entities"], ["Drift", "Some hashtags now count"]]}],
 tools: "Editable labels, rubric versions.",
 helps: ["Labels that reflect current standards"],
 hurts: ["Locked-in early labels"],
 oneliner: "I plan for criteria drift (reviewers' standards evolve as they see outputs) by letting tags be created on the fly, making relabelling easy, versioning rubrics and re-aligning judges afterwards.",
 hook: "Standards sharpen; re-mark the early ones."
},
{
 id: "review-feedback-loop", emoji: "🔄", name: "Wiring review into engineering",
 lead: "Human review only matters if it changes the system: scheduled review batches, urgent routing, and one-click actions that add traces to the golden set, monitor judge accuracy and file bugs.",
 analogy: {emoji: "📮", title: "a complaints box that's actually opened", paras: [
  "A suggestion box nobody empties is decoration. One that's opened every Friday, with each slip routed to the right team, changes the shop."],
  punch: "Open the box, route every slip."},
 why: {paras: ["Without a path to action, labels pile up and reviewers stop. Hamel: if people aren't using your review tool regularly, you haven't reduced friction enough."]},
 steps: ["Schedule batches with notifications.", "Route safety and regressions to on-call reviewers.", "One click: add trace to golden set.", "Compare human labels with judges; revise judges.", "Dashboards for top failures and disagreements."],
 uses: [
  {t: "Weekly ritual", rows: [["Output", "New CI cases, judge fixes, bugs"]]}],
 tools: "Slack/email bots, CI datasets, ticketing integration.",
 helps: ["Continuous improvement"],
 hurts: ["Labels that go nowhere"],
 oneliner: "I wire human review into engineering with scheduled batches, urgent routing and one-click actions so failed traces become CI cases, labels keep judges honest and patterns become tickets.",
 hook: "Open the box, route every slip."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "custom-review-app": {
  alt: "A review screen: an email rendered on the left, context panel, and buttons pass, fail, defer with hotkey numbers; a counter shows 200/hour.",
  key: [["Email view", "native rendering"], ["Buttons 1–3", "hotkey labels"], ["Counter", "review throughput"]],
  draw: I => [
   I.box(20, 20, 560, 260, null),
   I.box(40, 40, 120, 220, "context"), I.text(100, 120, "investor", {size: 12}), I.text(100, 145, "v2.3", {size: 12}),
   I.box(175, 40, 250, 220, "✉️ email", {accent: true}), ...[0, 1, 2, 3].map(i => `<path d="M195 ${95 + i * 28} h210" class="ln"/>`),
   ...[["1 pass", 0], ["2 fail", 1], ["3 defer", 2]].map(([t, i]) => [I.box(440, 50 + i * 55, 120, 42, null), I.text(500, 71 + i * 55, t, {size: 14, weight: 600})]),
   I.tag(500, 235, "200 / hour", {w: 110})
  ]},
 "recognition-over-recall": {
  alt: "Left: a waiter with a long speech bubble of dishes and a confused diner. Right: a menu card with buttons the diner points to.",
  key: [["Speech bubble", "remembering a long list"], ["Menu card", "visible failure-mode buttons"]],
  draw: I => [
   I.person(70, 170, {c: "soft"}), I.bubble(20, 40, 220, 60, "dal, paneer, rajma, chole, ... #40"),
   I.person(200, 190, {c: "sky"}), I.text(200, 130, "?", {size: 20, weight: 700}),
   I.box(320, 40, 250, 220, "tags"),
   ...["made-up policy", "missed handoff", "wrong date", "tone"].map((t, i) => [I.box(345, 70 + i * 45, 200, 34, null, {accent: i === 0}), I.text(445, 87 + i * 45, (i + 1) + " · " + t, {size: 13})]),
   I.tag(445, 280, "point, don't remember", {w: 180})
  ]},
 "trace-sampling": {
  alt: "Mango crates in a market: random crates picked, crates with two disagreeing inspectors, and returned crates, each with a magnifier.",
  key: [["Random crates", "random sampling"], ["Disagreeing inspectors", "uncertainty sampling"], ["Returned crates", "failure-driven sampling"]],
  draw: I => [
   ...[["random", "🎲"], ["disagree", "🤔"], ["returned", "↩️"]].map(([t, e], i) => [I.box(30 + i * 190, 60, 160, 150, t, {accent: i === 1}), I.text(110 + i * 190, 130, "🥭🥭", {size: 24}), I.text(110 + i * 190, 180, e, {size: 22})]),
   I.tag(300, 255, "random first, then doubtful and returned", {w: 300})
  ]},
 "trace-clustering": {
  alt: "Scattered dots on the left; on the right the same dots grouped into three labelled clusters, one highlighted as a systematic issue.",
  key: [["Scattered dots", "individual traces"], ["Groups", "clusters by persona or meaning"], ["Highlighted group", "systematic failure"]],
  draw: I => [
   ...[[60, 80], [120, 150], [80, 200], [160, 90], [200, 180], [140, 230], [40, 140], [190, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" class="f-soft"/>`),
   I.arrow(240, 145, 300, 145, {accent: true}),
   ...[[380, 80, "investor", true], [518, 100, "first-time", false], [440, 210, "renter", false]].map(([x, y, t, a]) => [`<ellipse cx="${x}" cy="${y}" rx="58" ry="40" class="${a ? "box-o" : "box"}"/>`, ...[-20, 0, 20].map(d => `<circle cx="${x + d}" cy="${y + 8}" r="7" class="${a ? "f-orange" : "f-soft"}"/>`), I.text(x, y - 18, t, {size: 12.5, weight: 600})]),
   I.tag(420, 278, "group them to see it", {w: 170})
  ]},
 "criteria-drift": {
  alt: "A stack of graded papers labelled 1 and 50; the rubric beside paper 50 has extra handwritten lines, and an arrow loops back to re-mark paper 1.",
  key: [["Paper 1 vs 50", "early vs later labels"], ["Extra rubric lines", "refined criteria"], ["Loop arrow", "relabel earlier items"]],
  draw: I => [
   I.box(40, 70, 140, 160, "paper 1"), I.text(110, 160, "7/10", {size: 18}),
   I.box(420, 70, 140, 160, "paper 50", {accent: true}), I.text(490, 140, "rubric +2", {size: 13}), I.text(490, 170, "lines", {size: 13}),
   I.arrow(200, 150, 400, 150), I.arrow(400, 110, 200, 110, {curve: [300, 40], accent: true, label: "re-mark", lx: 300, ly: 60}),
   I.tag(300, 262, "standards sharpen", {w: 160})
  ]},
 "review-feedback-loop": {
  alt: "A review box in the centre with arrows to three destinations: golden set, judge check, bug ticket.",
  key: [["Centre box", "human review"], ["Arrows", "one-click actions to CI, judges, backlog"]],
  draw: I => [
   I.box(220, 100, 160, 80, "review", {accent: true}),
   I.box(20, 30, 150, 56, "golden set"), I.box(430, 30, 150, 56, "judge check"), I.box(225, 220, 150, 56, "bug ticket"),
   I.arrow(220, 120, 172, 70), I.arrow(380, 120, 428, 70), I.arrow(300, 182, 300, 216),
   I.tag(100, 140, "CI", {w: 50}), I.tag(500, 140, "TPR/TNR", {w: 90})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
