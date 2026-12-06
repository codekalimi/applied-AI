window.TEACH = {
h1: "\"Our LLM bill is ₹40 lakh a month and the CFO wants it halved without hurting quality.\" This lesson is how an architect answers that with a plan, not a guess.",
lead: "I'd teach architecture decisions as <b>a ladder from 'we picked the model everyone uses' to a decision process with evals, cost models and records</b>. Each rung adds evidence the next decision can stand on.",
memo: {h4: "The questions to memorize", html: "What are the <b>options</b> and <b>criteria</b>?<br>What does the <b>evidence</b> say? (evals, cost per successful task)<br>How <b>reversible</b> is it, and when do we <b>revisit</b>?", note: "Options, evidence, reversibility."},
meters: ["Decision quality", "Process overhead"],
nextLabel: "Add evidence →",
chips: [["DEF", "Default choice"], ["EVAL", "Eval set"], ["SHORT", "Model shortlist"], ["UNIT", "Unit economics"], ["ROUTE", "Routing"], ["BE", "Break-even model"], ["NFR", "NFRs"], ["ADR", "Decision records"]],
ladder: [
 {name: "Default choice", add: ["DEF"], q: 10, c: 5, complaint: "Everyone uses the biggest model for everything. Bill keeps growing.", why: "No criteria or evidence.", fix: "Nothing yet.", cost: "High tokens.", measure: "Monthly bill only."},
 {name: "Eval set", add: ["EVAL"], q: 25, c: 12, complaint: "You can finally tell if a cheaper option is good enough.", why: "No way to compare quality.", fix: "500 labelled real requests per feature.", cost: "A week of labelling.", measure: "Accuracy per feature."},
 {name: "Model shortlist", add: ["SHORT"], q: 40, c: 20, complaint: "Smaller models match quality on 60% of features.", why: "One model for all tasks.", fix: "Run 3–5 models per feature on evals.", cost: "Eval compute.", measure: "Quality, p95, cost per request."},
 {name: "Unit economics", add: ["UNIT"], q: 52, c: 26, complaint: "The agent feature costs 12× what you thought.", why: "Cost per call hid steps and failures.", fix: "Cost per successful task per feature.", cost: "Instrumentation.", measure: "₹ per resolved task."},
 {name: "Routing + caching", add: ["ROUTE"], q: 66, c: 34, complaint: "Bill down 50% with quality held.", why: "Easy traffic hit expensive models.", fix: "Router to small models; prefix caching; output limits.", cost: "Router maintenance.", measure: "Cost and quality before and after."},
 {name: "Break-even model", add: ["BE"], q: 76, c: 40, complaint: "You know at what volume self-hosting pays.", why: "Self-host debates were opinions.", fix: "Break-even with utilisation and ops costs.", cost: "A spreadsheet and a benchmark.", measure: "Break-even volume."},
 {name: "NFRs written", add: ["NFR"], q: 86, c: 46, complaint: "Latency, uptime and residency needs are explicit.", why: "Choices broke unstated requirements.", fix: "NFR doc per feature.", cost: "Meetings.", measure: "NFRs met per release."},
 {name: "Decision records", add: ["ADR"], q: 95, c: 52, complaint: "New models get evaluated against recorded evidence in a day.", why: "Where you land.", fix: "ADR per significant choice with revisit triggers.", cost: "An hour per decision.", measure: "Time to re-decide when a new model ships."}
],
principles: {h2: "Five rules for AI architecture decisions", items: [
 ["Evals before opinions", "No eval set, no model decision."],
 ["Climb the ladder only as needed", "Prompt, then RAG, then fine-tune."],
 ["Cost per successful task", "Include steps, retries and failures."],
 ["Buy commodity, build differentiators", "And keep an exit from every vendor."],
 ["Write it down", "ADRs with evidence and revisit triggers."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: halving a ₹40 lakh monthly bill", h2: "A four-step plan with numbers",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>1 · Measure</h4><p>Break the bill down by feature: 55% support agent, 25% document summaries, 20% everything else. Cost per resolved ticket ₹11.</p></div><div class="card"><h4>2 · Quick wins</h4><p>Prefix caching on the agent's long system prompt and tools; max-token limits; summaries moved to a batch API. About −25%.</p></div><div class="card"><h4>3 · Routing</h4><p>A small model handles the 60% of tickets that are simple, verified on 500 labelled tickets (−1 point accuracy). About −30% more.</p></div><div class="card good"><h4>4 · Record + revisit</h4><p>ADR with evidence; revisit self-hosting a fine-tuned model if volume triples. Result: roughly ₹20 lakh with quality held.</p></div></div>`}],
chooser: {h2: "Prompt, RAG, fine-tune or self-host?", lead: "Tick what's true.", qs: [
 ["knowledge", "Answers need private or frequently changing knowledge", true], ["format", "Output format or style must be very consistent", false], ["volume", "Very high, steady volume on a narrow task", false], ["data", "Data must stay inside our network", false], ["small", "Documents are few and fit in the context window", false]],
 rec: a => { const c = [], w = [];
  c.push("Start with prompting + evals"); w.push("Measure before climbing the ladder.");
  if (a.knowledge && !a.small) { c.push("RAG"); w.push("Large or changing knowledge, citations and permissions."); }
  if (a.small) { c.push("Long context"); w.push("Simpler than RAG while documents fit; watch cost per call."); }
  if (a.format) { c.push("Fine-tune (LoRA)"); w.push("Consistent format and behaviour; keep RAG for facts."); }
  if (a.volume) { c.push("Distil to a small model"); w.push("At high steady volume a fine-tuned small model is much cheaper."); }
  if (a.data) { c.push("Self-host open weights"); w.push("Data residency; check break-even and ops capacity."); }
  return {chips: c, why: w}; }},
calc: {h2: "Cost per successful task", lead: "Why agents cost more than their per-call price suggests. Example numbers.", fields: [
 {id: "c", label: "Cost per LLM call (₹)", min: 0.05, max: 5, step: 0.05, value: 0.6},
 {id: "s", label: "LLM calls per task (agent steps)", min: 1, max: 30, step: 1, value: 8},
 {id: "x", label: "Other costs per task: retrieval, tools (₹)", min: 0, max: 5, step: 0.1, value: 0.4},
 {id: "r", label: "Task success rate (%)", min: 20, max: 100, step: 1, value: 75},
 {id: "h", label: "Cost of a human doing it (₹)", min: 5, max: 500, step: 5, value: 80}],
 compute: v => { const per = v.c * v.s + v.x, succ = per / (v.r / 100);
  return {rows: [["Cost per attempt", per / Math.max(succ, v.h), "", "₹" + per.toFixed(2)], ["Cost per successful task", succ / Math.max(succ, v.h), "o", "₹" + succ.toFixed(2)], ["Human cost", v.h / Math.max(succ, v.h), "", "₹" + v.h]],
   msg: `Each success costs <b>₹${succ.toFixed(2)}</b>, ${succ < v.h ? `${(v.h / succ).toFixed(1)}× cheaper than a human, before counting failed tasks that still reach a human.` : "more than a human. Cut steps, raise success rate or use smaller models."}`}; }},
debug: {h2: "When architecture decisions go wrong", rows: [
 ["Bill grows faster than usage", "Long prompts, no caching, biggest model everywhere", "Unit economics per feature; caching; routing"],
 ["Cheaper model 'felt worse'", "No eval set; anecdotes", "Labelled eval set; compare per segment"],
 ["Self-hosted GPUs mostly idle", "Sized for peak; low utilisation", "Autoscaling, shared serving, or back to APIs"],
 ["Fine-tuned model still hallucinates facts", "Fine-tuning used to add knowledge", "RAG for facts; fine-tune for format"],
 ["Same debate every quarter", "No decision record", "ADR with evidence and revisit triggers"],
 ["Vendor price rise hurts", "Lock-in", "Internal interface; exportable data, prompts and evals"],
 ["Outage takes product down", "Single provider, no NFR for availability", "Fallback provider or model; graceful degradation"]]},
roles: [
 {own: ["Eval sets and model comparisons for features", "Feature-level cost"], ask: ["\"RAG or fine-tuning for this?\"", "\"How would you cut cost 50%?\""], build: ["A model comparison with cost per successful task"], deep: "Solution ladder, calculator."},
 {own: ["Company-wide model and vendor strategy", "ADRs, NFRs, build vs buy"], ask: ["\"Build or buy our AI platform?\"", "\"When would you self-host?\""], build: ["Two ADRs and a break-even model"], deep: "Matrix, break-even, ADR template."},
 {own: ["Self-hosting economics", "Utilisation and capacity"], ask: ["\"What utilisation makes self-hosting worth it?\""], build: ["A throughput benchmark feeding the break-even model"], deep: "Break-even widget; Lessons 08–10."}
],
beyond: {h2: "What I'd add", items: [
 ["FinOps for AI", "Tag spend by feature and team; show it on dashboards; teams change behaviour when they see their own cost."],
 ["Model refresh cadence", "New models arrive monthly; schedule quarterly re-evaluations against your ADRs."],
 ["Contract terms", "Data retention, training use, regions, rate limits and price-change clauses matter as much as list price."],
 ["Exit tests", "Once a year, prove you can switch provider for one feature within a week."],
 ["Value metrics", "Pair every cost metric with a value metric: tickets resolved, time saved, revenue influenced."]
]},
script: {h2: "45 minutes: \"Our CEO wants AI in every product. You're the architect. What's your plan?\"", lead: "An Architect-round question about decisions, not diagrams.", tl: [
 ["0–5", "Clarify", "Products, users, data sensitivity, budget, timelines, current skills."],
 ["5–12", "Principles", "Evals first, solution ladder, buy commodity, build differentiators, ADRs."],
 ["12–22", "Portfolio", "Rank use cases by value and feasibility; pick two pilots with clear metrics."],
 ["22–30", "Models + vendors", "Shortlist, evals, routing, interface for portability, contracts."],
 ["30–38", "Cost", "Unit economics per feature; budget guardrails; break-even for self-hosting."],
 ["38–45", "Governance", "NFRs, security, compliance (Lesson 07), decision records, quarterly review."]],
 good: ["\"No eval set, no model decision.\"", "\"Cost per successful task.\"", "\"Fine-tune for behaviour, RAG for knowledge.\"", "\"Is this a one-way or two-way door?\"", "\"Here's the ADR template we'd use.\""],
 bad: ["Picking a vendor in the first minute.", "\"We'll train our own model.\"", "No cost model.", "No way to measure quality.", "Ignoring data residency and contracts."]},
homework: {h2: "This week: make two decisions properly", weeks: [
 ["Day 1 · Evals", "Build a 200-example eval set for one feature in your project."],
 ["Day 2 · Models", "Compare three models: quality, p95, cost per successful task."],
 ["Day 3 · Break-even", "Benchmark one open model's throughput; fill the break-even model."],
 ["Day 4 · ADRs", "Write two ADRs: model choice and build vs buy for one component."]],
 show: ["Comparison table.", "Break-even chart.", "Two ADRs."],
 why: "Architect interviews are won with decisions you can defend; two real ADRs are stronger than any certificate."},
drills: {h2: "Scenario questions", practise: ["List options.", "Name the evidence.", "Say what would change your mind."], items: [
 ["Product wants fine-tuning so the bot 'knows our policies'.", "RAG for policies (changing facts); fine-tune only if format or tone needs it."],
 ["Bill doubled in a month.", "Break down by feature; caching; routing; output limits; batch."],
 ["Should we self-host Llama?", "Break-even with real throughput, utilisation, ops; data needs; evals for quality."],
 ["A new model is 30% cheaper.", "Run it on the eval set; compare cost per successful task; update the ADR."],
 ["Vendor offers a full agent platform.", "Weighted matrix: time to market vs control, cost, exit; keep evals and data yours."],
 ["Documents fit in the context window.", "Long context may be simpler than RAG; check cost per call and quality."],
 ["How do you price an agent feature?", "Cost per successful task vs human cost and value created."]]},
capstone: {h2: "Lesson 06 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Eval set.</li><li>Model comparison with cost per successful task.</li><li>Break-even model.</li><li>Two ADRs.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../07-Enterprise-AI-Platform-and-Governance/index.html">Lesson 07: enterprise AI platform and governance</a> turns these decisions into a platform many teams share.</p></div></div>`}
};
