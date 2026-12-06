window.CONCEPTS = [
{
 id: "solution-ladder", emoji: "🪜", name: "The solution ladder",
 lead: "Climb from prompting to long context, RAG, fine-tuning and (rarely) pretraining only as far as your evals force you; each rung costs more time and money than the last.",
 analogy: {emoji: "🩹", title: "treating an illness", paras: [
  "A doctor tries rest and fluids, then tablets, then injections, and only operates if nothing else works. Nobody starts with surgery for a cold."],
  punch: "Don't operate on a cold."},
 why: {compare: {head: ["Rung", "Fixes"], rows: [["Prompting", "Behaviour, format"], ["RAG", "Private, changing knowledge"], ["Fine-tuning", "Consistent style, cheaper small models"], ["Pretraining", "Rarely justified"]]}},
 steps: ["Build an eval set.", "Try prompting.", "Add RAG for knowledge gaps.", "Fine-tune for format or cost gaps.", "Re-evaluate at each step."],
 uses: [{t: "Common combo", rows: [["Knowledge", "RAG"], ["Format", "Small LoRA fine-tune"]]}],
 tools: "Eval harnesses, RAG stack, LoRA tooling (Course 6).",
 helps: ["Avoiding over-engineering"],
 hurts: ["Fine-tuning to add facts"],
 oneliner: "I climb the solution ladder only as evals demand: prompting first, RAG for knowledge, fine-tuning for format or cost, and pretraining almost never.",
 hook: "Don't operate on a cold."
},
{
 id: "model-selection", emoji: "🧪", name: "Model selection on your own evals",
 lead: "Choose models by running a shortlist on your own labelled examples and comparing quality, p95 latency and cost per successful task, then keep the model behind an interface so you can switch.",
 analogy: {emoji: "👔", title: "hiring with a work sample", paras: [
  "Degrees and famous previous employers (leaderboards) get people shortlisted; a work sample on your real tasks decides who you hire."],
  punch: "Shortlist by reputation, hire by work sample."},
 why: {paras: ["Public benchmarks rarely match your task, language or format. A smaller, cheaper model often matches a frontier model on narrow tasks, which you only learn by testing."]},
 steps: ["Build an eval set from real traffic.", "Shortlist 3–5 models.", "Measure quality, latency, cost.", "Compute cost per successful task.", "Re-run when new models ship."],
 uses: [{t: "Typical outcome", rows: [["Simple features", "Small model"], ["Hard reasoning", "Frontier model"], ["Mixed", "Router"]]}],
 tools: "Eval harnesses, LLM gateways, public leaderboards for shortlisting.",
 helps: ["Right-sized cost and quality"],
 hurts: ["Choosing by hype"],
 oneliner: "I select models by running a shortlist on our own eval set and comparing quality, p95 latency and cost per successful task, with the model behind an interface.",
 hook: "Shortlist by reputation, hire by work sample."
},
{
 id: "build-vs-buy", emoji: "🛒", name: "Build vs buy",
 lead: "Buy commodity components (model APIs, OCR, observability) and build what differentiates you (domain retrieval, evals, workflows, integrations), scoring options on weighted criteria and keeping an exit.",
 analogy: {emoji: "🍛", title: "a restaurant's kitchen", paras: [
  "A restaurant buys rice, gas and plates, but makes its own signature masala. That masala is why customers come back."],
  punch: "Buy the rice, make the masala."},
 why: {compare: {head: ["Usually buy", "Usually build"], rows: [["Model APIs", "Domain retrieval"], ["OCR, ASR", "Eval sets"], ["Observability", "Workflow logic"], ["Guard models", "Integrations"]]}},
 steps: ["List criteria and weights.", "Score buy, build, hybrid.", "Check reversibility.", "Negotiate exit terms.", "Record in an ADR."],
 uses: [{t: "Exit plan", rows: [["Keep", "Prompts, evals, data, thin interfaces"]]}],
 tools: "Weighted decision matrix, vendor trials.",
 helps: ["Speed without lock-in"],
 hurts: ["Building commodity infrastructure"],
 oneliner: "I buy commodity AI components and build what differentiates us, score options with a weighted matrix, and keep prompts, evals and data portable.",
 hook: "Buy the rice, make the masala."
},
{
 id: "cost-per-successful-task", emoji: "🍽️", name: "Cost per successful task",
 lead: "Cost per request × requests per task ÷ success rate: the real price of an AI feature, which should be compared with the value created or the cost of a human doing it.",
 analogy: {emoji: "🍲", title: "cost of one plate of biryani", paras: [
  "A restaurant owner knows the cost of one plate, including wasted plates that went back to the kitchen, not just the monthly grocery bill."],
  punch: "Count the plates sent back too."},
 why: {paras: ["Agents make many calls and sometimes fail; per-token prices hide that. Cost per success shows which lever (fewer steps, smaller models, higher success) matters most."]},
 steps: ["Log tokens and calls per task.", "Measure success rate.", "Compute cost per success.", "Compare with human cost or value.", "Pull the biggest lever."],
 uses: [{t: "Support agent", rows: [["Per attempt", "₹5.20"], ["At 75% success", "₹6.93 per success"]]}],
 tools: "Tracing with token counts, dashboards per feature.",
 helps: ["Honest ROI"],
 hurts: ["Cost per token comparisons"],
 oneliner: "I price AI features as cost per successful task, including steps, retries and failures, and compare it with the value created or a human's cost.",
 hook: "Count the plates sent back too."
},
{
 id: "api-vs-self-host", emoji: "⚖️", name: "API vs self-hosting break-even",
 lead: "Self-hosting open models beats APIs only at high, steady volume with good GPU utilisation once ops costs are included, or when data residency, latency or customisation demand it.",
 analogy: {emoji: "🚕", title: "taxi vs buying a car", paras: [
  "Taxis cost more per kilometre but nothing when parked. A car pays off only if you drive a lot, and you still pay for insurance, parking and a driver."],
  punch: "Buy the car only if you drive a lot."},
 why: {compare: {head: ["Factor", "API", "Self-host"], rows: [["Low volume", "Cheaper", "Idle GPUs"], ["High steady volume", "Expensive", "Cheaper"], ["Ops effort", "None", "High"], ["Data control", "Contract", "Full"]]}},
 steps: ["Estimate tokens per month.", "Benchmark throughput per GPU.", "Assume realistic utilisation.", "Add ops and redundancy.", "Compare; include non-cost needs."],
 uses: [{t: "Typical", rows: [["Most startups", "APIs"], ["Huge steady narrow workloads", "Self-host small models"]]}],
 tools: "vLLM benchmarks, cloud GPU pricing, the break-even widget.",
 helps: ["Avoiding expensive idle GPUs"],
 hurts: ["Ignoring peak capacity and people costs"],
 oneliner: "I self-host only when break-even maths with real throughput, utilisation and ops costs says so, or when residency, latency or customisation require it.",
 hook: "Buy the car only if you drive a lot."
},
{
 id: "architecture-decision-record", emoji: "📜", name: "Architecture decision record (ADR)",
 lead: "A one-page record of a significant decision: context, options, evidence, decision, consequences and the trigger for revisiting it.",
 analogy: {emoji: "🏘️", title: "minutes of a society meeting", paras: [
  "Without minutes, the same parking argument repeats every month. With them: 'we decided this in March for these reasons; has anything changed?'."],
  punch: "Write the minutes."},
 why: {paras: ["AI choices go stale fast as models change. Recorded evidence lets you re-decide in a day instead of re-arguing for a month, and ADRs are strong proof in Architect interviews."]},
 steps: ["State context and requirements.", "List options.", "Attach evidence.", "Record decision and consequences.", "Set revisit triggers."],
 uses: [{t: "Examples", rows: [["ADR", "Model for triage"], ["ADR", "Vector store choice"], ["ADR", "Self-host or API"]]}],
 tools: "Markdown files in the repo, wiki templates.",
 helps: ["Faster, consistent decisions"],
 hurts: ["Records with no evidence"],
 oneliner: "I record significant AI choices as ADRs with context, options, evidence, consequences and revisit triggers, so new models can be judged quickly.",
 hook: "Write the minutes."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "solution-ladder": {
  alt: "A ladder with five rungs labelled prompt, long context, RAG, fine-tune and pretrain from bottom to top; the top rung is greyed out.",
  key: [["Rungs", "solutions from cheapest to most expensive"], ["Grey top rung", "rarely needed"]],
  draw: I => [
   `<path d="M200 270 V30 M330 270 V30" class="thick" fill="none"/>`,
   ...["prompt", "long context", "RAG", "fine-tune", "pretrain"].map((t, i) => [`<path d="M200 ${245 - i * 50} H330" class="thick" fill="none"/>`, I.text(430, 250 - i * 50, t, {size: 14, weight: i === 2 ? 600 : 400})]),
   I.tag(100, 150, "climb only as needed", {w: 160}), I.cross(520, 45)
  ]},
 "model-selection": {
  alt: "Three candidate boxes take the same test sheet; a scoreboard shows quality, latency and cost; one candidate is highlighted.",
  key: [["Candidates", "shortlisted models"], ["Sheet", "your eval set"], ["Highlight", "best cost per successful task"]],
  draw: I => [
   I.doc(60, 80, {w: 90, h: 120}), I.text(105, 230, "your evals", {size: 12}),
   ...["frontier", "small", "open 8B"].map((t, i) => [I.arrow(160, 140, 230, 60 + i * 80), I.box(235, 30 + i * 80, 140, 60, t, {accent: i === 1, titleY: 36})]),
   I.box(420, 60, 160, 160, "scores"), I.text(500, 120, "quality", {size: 12}), I.text(500, 150, "p95", {size: 12}), I.text(500, 180, "₹ / success", {size: 12})
  ]},
 "build-vs-buy": {
  alt: "A shopping cart holding rice, gas and plates labelled buy, and a pot of masala labelled build, highlighted.",
  key: [["Cart", "commodity: buy"], ["Pot", "differentiator: build"]],
  draw: I => [
   I.box(60, 70, 220, 150, "buy"), I.text(170, 140, "🍚 🔥 🍽️", {size: 26}), I.text(170, 190, "APIs · OCR · obs", {size: 12}),
   I.box(320, 70, 220, 150, "build", {accent: true}), I.text(430, 140, "🍲", {size: 34}), I.text(430, 190, "retrieval · evals", {size: 12}),
   I.tag(300, 260, "buy the rice, make the masala", {w: 230})
  ]},
 "cost-per-successful-task": {
  alt: "Four plates; three have a tick and one has a cross; the cost of all four is divided among the three successful plates.",
  key: [["Ticks", "successful tasks"], ["Cross", "failed task still costs"]],
  draw: I => [
   ...[true, true, false, true].map((ok, i) => [`<ellipse cx="${110 + i * 125}" cy="130" rx="48" ry="26" class="${ok ? "f-sky" : "f-soft"}"/>`, ok ? I.tick(110 + i * 125, 190) : I.cross(110 + i * 125, 190)]),
   I.tag(300, 250, "total cost ÷ successes", {w: 200})
  ]},
 "api-vs-self-host": {
  alt: "A balance scale: on the left a taxi labelled API, on the right a car with a GPU and a person labelled self-host plus ops.",
  key: [["Left pan", "API: pay per use"], ["Right pan", "self-host: GPUs + people"]],
  draw: I => [
   `<path d="M300 60 V230 M180 100 H420 M240 260 H360" class="thick" fill="none"/>`,
   `<path d="M130 100 L180 100 L230 100 M140 100 L120 170 H240 L220 100" class="thin" fill="none"/>`,
   `<path d="M370 100 L420 100 L470 100 M380 100 L360 170 H480 L460 100" class="thin" fill="none"/>`,
   I.text(180, 155, "🚕", {size: 28}), I.text(180, 195, "API", {size: 13}),
   I.text(420, 155, "🚗 👷", {size: 24}), I.text(420, 195, "self-host + ops", {size: 13})
  ]},
 "architecture-decision-record": {
  alt: "A single page with headings context, options, evidence, decision, consequences and revisit, with a pin at the top.",
  key: [["Headings", "the ADR sections"]],
  draw: I => [
   I.box(190, 30, 220, 255, "ADR-014"),
   ...["context", "options", "evidence", "decision", "consequences", "revisit when…"].map((t, i) => I.text(300, 92 + i * 31, t, {size: 13, weight: i === 3 ? 600 : 400})),
   I.text(400, 46, "📌", {size: 18})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
