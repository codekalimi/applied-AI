window.TEACH = {
h1: "Case studies are interview gold. A story with a metric, a failure, a fix and a number beats any amount of theory.",
lead: "I'd teach this session as <b>how to read, and tell, a real system story</b>. We replay the order-filling assistant as a ladder of decisions, extract the reusable patterns, and practise turning your own capstone into the same shape of story. That's what \"tell me about a system you built\" is really asking for.",
memo: {h4: "The questions to memorize", html: "What was the <b>business metric</b>?<br>What was the <b>biggest failure cluster</b>, and the fix?<br>Where does the <b>human</b> stay in control?", note: "Every strong case-study answer covers these three."},
meters: ["Business value delivered", "System complexity"],
nextLabel: "Next decision →",
chips: [["PROTO", "Local prototype"], ["METRIC", "Metric + evals"], ["BIGGEST", "Biggest customer first"], ["FIXDATA", "Fix malformed data"], ["TRIBAL", "Tribal rules in prompts"], ["CACHE", "Cache + extension"], ["QUEUE", "Queue precompute"], ["CONF", "Confidence + review"]],
ladder: [
 {name: "Local prototype", add: ["PROTO"], q: 15, c: 8, complaint: "It extracts items, but is it worth building?", why: "No metric, no baseline.", fix: "Tickets dumped to disk; Python script; code tables as LLM-readable dictionaries; simple UI.", cost: "Days.", measure: "Does it look possible to stakeholders?"},
 {name: "Metric + evals", add: ["METRIC"], q: 28, c: 14, complaint: "We can measure it now. Which tickets should we start with?", why: "Too many customers with different habits.", fix: "Metric: time per ticket, target −50%; eval set from historical tickets and filled orders.", cost: "Collecting history.", measure: "Accuracy vs human orders."},
 {name: "Biggest customer first", add: ["BIGGEST"], q: 40, c: 18, complaint: "Accuracy stuck: many errors on PDF tables.", why: "Malformed documents.", fix: "Work with the support agent for the largest client: the biggest cluster of orders.", cost: "Narrow scope at first.", measure: "Accuracy on that client's tickets."},
 {name: "Fix malformed data", add: ["FIXDATA"], q: 58, c: 24, complaint: "~80% accuracy. Remaining errors are company quirks.", why: "Unwritten rules.", fix: "Error analysis: ~40% from borderless PDF tables; few-shot examples for those layouts.", cost: "Prompt work.", measure: "Error share by cause."},
 {name: "Tribal rules in prompts", add: ["TRIBAL"], q: 70, c: 30, complaint: "Accurate, but agents wait for results each time.", why: "Computed on demand.", fix: "Support agents describe company-specific patterns; embedded into prompts per company.", cost: "Maintaining rules per company.", measure: "Accuracy per company."},
 {name: "Cache + extension", add: ["CACHE"], q: 80, c: 40, complaint: "Instant on repeat, but first opens are still slow.", why: "No precompute.", fix: "DynamoDB cache by ticket ID; browser extension inside Freshdesk.", cost: "Cache invalidation and versioning.", measure: "Adoption; time per ticket."},
 {name: "Queue precompute", add: ["QUEUE"], q: 88, c: 50, complaint: "Results ready on open. Agents still double-check everything.", why: "No signal of what to trust.", fix: "New tickets → SQS → pipeline → cache within ~2 minutes.", cost: "Queue infrastructure; compute on tickets nobody opens.", measure: "% tickets ready before opened."},
 {name: "Confidence + review", add: ["CONF"], q: 95, c: 58, complaint: "Agents check only low-confidence items; ~80% of companies covered.", why: "Where they landed after ~18 months.", fix: "Per-item confidence and reasons, suggested reply emails from templates; humans place the order.", cost: "Calibration work.", measure: "Time per ticket; coverage of companies."}
],
principles: {h2: "Five patterns that repeat in real systems", items: [
 ["Boring problems pay", "Support, ordering, extraction: high volume, clear cost, measurable time saved."],
 ["Metric and evals before users", "Time per ticket and a historical reference set made every later decision measurable."],
 ["Data beats architecture", "The biggest gain was handling malformed PDFs; the second was domain rules. No vector search, no multi-agent needed."],
 ["Meet users where they work", "A browser extension inside Freshdesk beat asking agents to open a new tool."],
 ["Humans review what's uncertain", "Confidence scores focus human attention; full automation was never the goal."]
]},
extra: [{id: "story", nav: "Your story", part: "Turn your capstone into a case study", h2: "A template for 'Tell me about a system you built'",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Fill in these six lines</h4><ol class="steps"><li><b>Problem + metric</b>: who suffers, what you measure (time, cost, conversion).</li><li><b>Baseline</b>: the first simple version and its number.</li><li><b>Biggest failure cluster</b>: found by error analysis, with its share.</li><li><b>Fix + new number</b>: the change and its measured effect.</li><li><b>Production shape</b>: how it runs (queue, cache, streaming, guardrails).</li><li><b>Human control</b>: where people review and why.</li></ol></div>
 <div class="card good"><h4>Example from this course's capstone</h4><p>"A shopping assistant over 1,000 products. Baseline dense RAG: recall@5 0.62. Traces showed misses on model numbers, so hybrid search plus re-ranking took it to 0.84. Cart actions go through a coordinator with a human confirmation step. Evals run on every PR and block merges below 0.9." Use your own real numbers.</p></div></div>`}],
chooser: {h2: "Which real-world shape fits your problem?", lead: "Tick what's true.", qs: [
 ["scoped", "Each task is scoped to one document, ticket or case", true], ["slow", "Answers can be ready in minutes, not seconds", true], ["experts", "Domain experts know unwritten rules", true], ["many", "You serve millions of different end users (B2C)", false], ["actions", "The output triggers money or orders", true], ["corpus", "Answers need a large shared knowledge base", false]],
 rec: a => { const c = [], w = [];
  if (a.scoped && !a.corpus) { c.push("Extraction pipeline, no vector search"); w.push("Small per-task context: put it all in the prompt."); }
  if (a.corpus) { c.push("RAG / agentic RAG"); w.push("A large shared corpus needs retrieval."); }
  if (a.slow) { c.push("Queue precompute + cache"); w.push("Process in the background; serve instantly."); }
  if (a.experts && !a.many) { c.push("Tribal rules in prompts per customer"); w.push("Collect experts' rules and inject them per segment."); }
  if (a.many) { c.push("Population-level patterns"); w.push("For B2C, mine historical patterns (e.g. similarity over past orders) instead of per-customer rules."); }
  if (a.actions) { c.push("Confidence + human review"); w.push("Show per-item confidence; humans submit."); }
  return {chips: c, why: w}; }},
calc: {h2: "What is halving time per ticket worth?", lead: "The business case behind Case 1. Illustrative numbers.", fields: [
 {id: "t", label: "Tickets per day", min: 10, max: 5000, step: 10, value: 400},
 {id: "m", label: "Minutes per ticket today", min: 2, max: 60, value: 15},
 {id: "s", label: "% of time saved", min: 5, max: 90, value: 50},
 {id: "c", label: "Cost per support hour (₹)", min: 200, max: 3000, step: 50, value: 600},
 {id: "ai", label: "AI cost per ticket (₹)", min: 0.5, max: 50, step: 0.5, value: 4, fmt: v => "₹" + v.toFixed(1)}],
 compute: v => { const hours = v.t * v.m * v.s / 100 / 60 * 22, saved = hours * v.c, aiCost = v.t * 22 * v.ai;
  return {rows: [["Hours saved / month", hours, "", Math.round(hours).toLocaleString() + " h"], ["Value saved / month (₹)", saved, "o", "₹" + Math.round(saved).toLocaleString()], ["AI cost / month (₹)", aiCost, "", "₹" + Math.round(aiCost).toLocaleString()]],
   msg: `Saving ${v.s}% of ${v.m} minutes on ${v.t} tickets a day frees about <b>${Math.round(hours).toLocaleString()} hours a month</b> (≈ ${(hours / 160).toFixed(1)} full-time people), worth ₹${Math.round(saved).toLocaleString()}, against ₹${Math.round(aiCost).toLocaleString()} of AI cost. That ratio, not model quality, is what gets projects funded.` }; }},
debug: {h2: "Problems real systems hit, and what fixed them", rows: [
 ["Accuracy plateaus around 60%", "Malformed inputs (borderless PDF tables)", "Error analysis by cause; few-shot examples or better parsing for the top cluster"],
 ["Errors specific to one customer", "Unwritten company rules", "Interview experts; add rules per customer to prompts; track accuracy per customer"],
 ["Users don't adopt the tool", "Separate app outside their workflow", "Embed where they work (browser extension, existing UI)"],
 ["Slow results when a ticket is opened", "On-demand computation", "Queue-based precompute and caching by ID"],
 ["Stale results after a ticket changes", "Cache not invalidated", "Invalidate on update events; version cache entries"],
 ["Humans re-check everything", "No trust signal", "Per-item confidence and reasons; calibrate on reference data"],
 ["Agent rewrites its own instructions badly", "Self-editing memory exposed to untrusted input", "Restrict who can write memory; review changes; never load untrusted skills"],
 ["Booking logic duplicated in the agent", "Transactions implemented inside the graph", "Tool calls a microservice that owns the transaction"]]},
roles: [
 {own: ["Extraction pipelines and prompts", "Error analysis and few-shot design", "Confidence scoring and calibration", "Integrations (ticketing APIs)"], ask: ["\"Tell me about a system you built.\"", "\"How did you improve accuracy?\"", "\"How do you know when the model is unsure?\"", "\"How did users interact with it?\""], build: ["A case-study write-up of your capstone using the six-line template", "An error-analysis table with causes and fixes"], deep: "Story template, ladder, debug table."},
 {own: ["Choosing problems with ROI", "Rollout strategy (largest customer first)", "Architecture: queue, cache, extension", "Security of autonomous agents"], ask: ["\"How do you pick an AI use case?\"", "\"Design an AI assistant for order entry.\"", "\"What are the risks of self-improving agents?\"", "\"How do you prove value?\""], build: ["A business case using the calculator", "An architecture diagram of the order-filling system"], deep: "Principles, calculator, chooser."},
 {own: ["Queues, caches and invalidation", "Versioning of cached AI results", "Securing exposed agent instances", "Durable workflow engines (Temporal)"], ask: ["\"How would you precompute AI results at scale?\"", "\"How do you handle cache invalidation and app versions?\"", "\"Temporal vs LangGraph?\"", "\"How would you secure a self-hosted assistant?\""], build: ["SQS + worker + DynamoDB precompute prototype", "A hardening checklist for a self-hosted agent"], deep: "Architecture section, debug table."}
],
beyond: {h2: "What I'd add to the case studies", items: [
 ["Measure adoption", "Track how often agents use the extension and accept suggestions; adoption is a leading indicator of value."],
 ["Shadow mode first", "Run the pipeline silently on live tickets and compare with human orders before showing anything."],
 ["Calibrated confidence", "Check that '0.9 confident' means right 90% of the time; recalibrate as data changes."],
 ["Rule management", "Store tribal rules as versioned data per customer, not hand-edited prompt text."],
 ["Cost per ticket", "Log AI cost per ticket next to time saved, so the ROI is always visible."],
 ["Change management", "Expect internal pushback; involve support agents early and credit their rules."],
 ["Red-team your own agents", "Use attack suites (or platforms like the one in Case 2) before launch and in CI."],
 ["Skill and memory hygiene", "Never let untrusted content write to an agent's persistent instructions."]
]},
script: {h2: "45 minutes: \"Design an AI system that turns customer order emails and PDFs into ERP orders.\"", lead: "Case 1 as a system-design interview.", tl: [
 ["0–5", "Clarify", "Volume, formats (PDF, scans, Excel), ERP and code structure, customer count (B2B), accuracy needs, who submits orders."],
 ["5–10", "Metric + evals", "Time per ticket and accuracy vs historical orders; reference set from past tickets; target and baseline."],
 ["10–18", "Pipeline", "Ingest ticket → parse documents (layout-aware) → extract items with structured output → map to base codes and subcodes → validate against tables → confidence per item."],
 ["18–25", "Accuracy plan", "Start with the largest customer; error analysis; few-shot for messy layouts; per-customer rules from experts."],
 ["25–33", "Production", "Queue precompute on ticket creation, cache by ticket ID with invalidation, UI inside the ticketing tool, suggested reply email."],
 ["33–40", "Control + safety", "Humans review low-confidence items and submit; audit log; injection-safe handling of email text; no auto-submission at first."],
 ["40–45", "Wrap", "Measured ROI, data fixes before fancy agents, AI in the existing workflow, humans on the uncertain parts."]],
 good: ["\"I'd set time per ticket as the metric and build a reference set from past orders first.\"", "\"Start with the biggest customer to cover the largest cluster.\"", "\"Error analysis decides the next fix.\"", "\"Results are precomputed via a queue and shown inside the ticketing tool.\"", "\"Every item has a confidence score; humans submit the order.\""],
 bad: ["Starting with a multi-agent design.", "No metric or reference data.", "Vector search for a single-ticket task.", "Fully automatic order submission on day one.", "Ignoring messy document formats."]},
homework: {h2: "This week: write your capstone as a case study", weeks: [
 ["Day 1 · Numbers", "Collect your baseline and current metrics: retrieval, faithfulness, latency, cost, routing accuracy."],
 ["Day 2 · Error analysis", "Label 30 failures by cause; find the biggest cluster and its share."],
 ["Day 3 · Story", "Write the six-line case study; practise telling it in two minutes."],
 ["Day 4 · Demo", "Record a 3-minute demo: problem, live run with trace, one failure and its fix, metrics table."]],
 show: ["A one-page case study.", "An error-analysis table.", "A 3-minute demo video.", "Your architecture diagram."],
 why: "This is your interview centrepiece. The course's demo day exists for the same reason: a working product, honestly measured, explained clearly."},
drills: {h2: "Scenario questions: metric, failure, control", practise: ["Name the metric.", "Name the biggest failure cluster and the fix.", "Name where the human stays in control."], items: [
 ["Your extraction accuracy is stuck at 65%.", "Error analysis by cause; fix the top cluster (often input quality or layout) with parsing or few-shot examples; re-measure."],
 ["A customer's orders fail in odd ways nobody can explain.", "Interview the support agent who handles them; capture rules; add to that customer's prompt; track per-customer accuracy."],
 ["Support agents ignore the new tool.", "Move it into their existing workflow (extension in the ticketing app); precompute so it's instant."],
 ["Results go stale after customers reply.", "Invalidate cache on ticket updates; recompute via the queue."],
 ["Leadership asks for full automation.", "Show confidence calibration and error rates; automate only high-confidence, low-risk cases first; keep humans on the rest."],
 ["Someone wants to deploy OpenClaw with access to company email.", "Firewall it, block public skills, protect memory files from untrusted writes, least-privilege access, strong model; or use a controlled alternative."],
 ["Your agent needs to book appointments.", "Tool calls the booking microservice; the service owns transactions; add confirmation for side effects."],
 ["Interviewer: 'tell me about a system you built'.", "Problem + metric, baseline, biggest failure cluster, fix + number, production shape, human control."]]},
capstone: {h2: "Finishing the course: your demo day", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Present</h4><ol class="steps"><li>The problem and metric.</li><li>The architecture across all sprints: RAG → hybrid → agents → MCP → multi-agent → production.</li><li>A live run with its trace.</li><li>Your metrics table and one failure you fixed.</li><li>Where humans stay in control.</li></ol></div><div class="card good"><h4>Then</h4><ul class="clean"><li>Publish the repo and case study.</li><li>Add it to your CV with the numbers.</li><li>Practise the two-minute story.</li></ul><p style="margin:0">Back to <a href="../index.html">the course index</a> or the <a href="../concepts.html">all-concepts page</a>.</p></div></div>`}
};
