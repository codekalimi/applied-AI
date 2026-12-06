window.TEACH = {
h1: "\"Twenty teams want to use LLMs next quarter. Design how they'll do it safely and cheaply.\" That's the AI Architect interview in one sentence.",
lead: "I'd teach the enterprise platform as <b>a ladder from shadow API keys to a governed platform</b>. Each rung solves a problem that appears only once many teams share AI, which is exactly what Architect interviews probe.",
memo: {h4: "The questions to memorize", html: "What goes through the <b>gateway</b>?<br>How are <b>tenants</b> isolated and billed?<br>Which <b>risk tier</b>, which controls?", note: "Front door, separate rooms, rules by risk."},
meters: ["Platform maturity", "Central team size"],
nextLabel: "Mature the platform →",
chips: [["SHADOW", "Shadow keys"], ["GW", "Gateway"], ["Q", "Quotas + cost tags"], ["FB", "Fallbacks"], ["SVC", "Shared services"], ["TEN", "Tenancy"], ["GOV", "Risk tiers"], ["AUDIT", "Inventory + audit"]],
ladder: [
 {name: "Shadow keys", add: ["SHADOW"], q: 8, c: 2, complaint: "Keys in ten repos; nobody knows total spend.", why: "No front door.", fix: "Nothing yet.", cost: "Risk and waste.", measure: "Unknown."},
 {name: "Gateway", add: ["GW"], q: 25, c: 10, complaint: "All calls through one API with virtual keys.", why: "Scattered keys and code.", fix: "Adopt a gateway; rotate and vault provider keys.", cost: "One more hop.", measure: "Share of calls via gateway."},
 {name: "Quotas + cost tags", add: ["Q"], q: 38, c: 15, complaint: "Each team sees its spend; budgets stop runaway jobs.", why: "No attribution.", fix: "Tag team, feature, tenant; budgets and alerts.", cost: "Small.", measure: "Spend per team; budget breaches."},
 {name: "Fallbacks", add: ["FB"], q: 50, c: 20, complaint: "A provider outage no longer takes everything down.", why: "Single provider.", fix: "Retries, second provider or region, smaller-model fallback.", cost: "Second contract; evals per fallback.", measure: "Availability during outages."},
 {name: "Shared services", add: ["SVC"], q: 64, c: 30, complaint: "Teams ship in days using shared retrieval, evals, tracing.", why: "Every team rebuilt RAG and evals.", fix: "Retrieval service, eval platform, prompt registry, tracing.", cost: "Platform team.", measure: "Time to first feature for a new team."},
 {name: "Tenancy", add: ["TEN"], q: 75, c: 36, complaint: "Enterprise customers get isolation and residency.", why: "Pooled data and limits.", fix: "Bridge model; per-tenant quotas, indexes, regions.", cost: "Complexity.", measure: "Leak tests; noisy-neighbour incidents."},
 {name: "Risk tiers", add: ["GOV"], q: 86, c: 42, complaint: "High-risk uses get oversight; low-risk ones move fast.", why: "Same process for everything.", fix: "Intake, tiering, proportional controls.", cost: "Review effort.", measure: "Time to approve by tier."},
 {name: "Inventory + audit", add: ["AUDIT"], q: 95, c: 48, complaint: "You can answer any regulator or customer question in a day.", why: "Where you land.", fix: "Use-case inventory, model cards, audit logs, incident process.", cost: "Ongoing upkeep.", measure: "Audit questions answered on time."}
],
principles: {h2: "Five rules for an enterprise AI platform", items: [
 ["One front door", "Every model call through the gateway; no direct provider keys."],
 ["Pave the road", "Make the safe way the easy way: shared services teams want to use."],
 ["Attribute every rupee", "Tag team, feature and tenant on every call."],
 ["Controls in proportion to risk", "Light for internal search, heavy for hiring or credit."],
 ["Isolation is enforced, not hoped for", "Tenant ID from auth; tested for leaks."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: rolling out AI to 20 teams in a fintech", h2: "A 90-day plan",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Days 1–30</h4><p>Gateway live with virtual keys, cost tags and budgets; provider keys rotated into a vault; use-case intake form.</p></div><div class="card"><h4>Days 31–60</h4><p>Tracing and eval platform; a shared retrieval service with permission-aware search; PII redaction at the gateway.</p></div><div class="card"><h4>Days 61–90</h4><p>Risk tiering in place (credit-related uses are high-risk with human review); fallback provider; tool registry for agents.</p></div><div class="card good"><h4>Measure</h4><p>Share of calls via gateway (target 100%), time to first feature for a new team, spend per team, audit questions answered within a day.</p></div></div>`}],
chooser: {h2: "Which platform pieces first?", lead: "Tick what's true today.", qs: [
 ["many", "More than three teams call models directly", true], ["bill", "Nobody can explain the AI bill by team", true], ["cust", "We serve enterprise customers with separate data", false], ["regulated", "We're in a regulated sector or serve EU users", false], ["rag", "Several teams are building their own RAG stacks", false]],
 rec: a => { const c = [], w = [];
  if (a.many) { c.push("LLM gateway"); w.push("One front door with virtual keys before anything else."); }
  if (a.bill) { c.push("Cost tags + budgets"); w.push("Attribution changes behaviour quickly."); }
  if (a.cust) { c.push("Tenancy model (bridge)"); w.push("Per-tenant isolation, quotas and residency options."); }
  if (a.regulated) { c.push("Governance + risk tiers"); w.push("Inventory, risk assessments, human oversight for high-risk uses."); }
  if (a.rag) { c.push("Shared retrieval service"); w.push("Permission-aware search as a service saves months per team."); }
  if (!c.length) { c.push("Not yet"); w.push("One team can call APIs directly with good hygiene; revisit as adoption grows."); }
  return {chips: c, why: w}; }},
calc: {h2: "Gateway capacity check", lead: "Rough sizing for the gateway tier itself (not the models).", fields: [
 {id: "r", label: "Peak requests per second (all teams)", min: 10, max: 5000, step: 10, value: 400},
 {id: "s", label: "Average request duration incl. streaming (s)", min: 0.5, max: 60, step: 0.5, value: 8},
 {id: "c", label: "Concurrent streams one gateway instance handles", min: 200, max: 10000, step: 100, value: 2000},
 {id: "h", label: "Headroom (%)", min: 0, max: 100, step: 10, value: 50}],
 compute: v => { const conc = v.r * v.s, inst = Math.max(3, Math.ceil(conc * (1 + v.h / 100) / v.c));
  return {rows: [["Concurrent open requests", Math.min(1, conc / (inst * v.c)), "", conc.toFixed(0)], ["Instance capacity", 1, "o", (inst * v.c).toFixed(0)]],
   msg: `Little's law: concurrency = rate × duration = <b>${conc.toFixed(0)}</b> open requests. With headroom you need about <b>${inst} instances</b> (minimum 3 across zones). Long streams, not request rate, usually size an LLM gateway.`}; }},
debug: {h2: "When the platform goes wrong", rows: [
 ["Teams bypass the gateway", "It's slower or missing features", "Make it the easy path; block direct egress to providers"],
 ["Gateway adds 200 ms", "Buffering or far-away deployment", "Stream pass-through; deploy near apps"],
 ["One tenant slows everyone", "Shared limits", "Per-tenant quotas and priority queues"],
 ["Can't explain a spend spike", "Missing tags", "Reject untagged calls at the gateway"],
 ["Every AI use case stuck in review", "One heavy process for all risks", "Risk tiers with light controls for low risk"],
 ["Customer asks where their data goes; no answer", "No inventory", "Use-case and vendor inventory with data flows"],
 ["Outage everywhere", "Gateway single point of failure", "Multi-zone, health checks, fail-open policy decided in advance"]]},
roles: [
 {own: ["Using the platform well", "Feature evals and prompts"], ask: ["\"How would you onboard a new feature onto the platform?\""], build: ["A feature that uses gateway, retrieval service and eval platform"], deep: "Framework, services."},
 {own: ["Reference architecture", "Gateway and tenancy design", "Governance and risk tiers"], ask: ["\"Design our company's AI platform.\"", "\"How do you govern 50 AI use cases?\""], build: ["A reference architecture diagram and governance policy"], deep: "All of it, especially gateway, tenancy, governance."},
 {own: ["Running the gateway", "Quotas, multi-region, observability"], ask: ["\"Make the gateway highly available.\""], build: ["A self-hosted gateway with budgets and tracing"], deep: "Calculator, gateway tabs, debug."}
],
beyond: {h2: "What I'd add", items: [
 ["Internal developer portal", "Docs, templates and starter repos so teams start on the paved road."],
 ["Chargeback", "Bill teams for AI use; it focuses minds on cost."],
 ["Model lifecycle", "Deprecation dates and migration plans when providers retire models."],
 ["Data contracts", "Agreements on what data each AI feature may use, with owners."],
 ["Responsible AI reviews", "Fairness and accessibility checks for user-facing features."]
]},
script: {h2: "45 minutes: \"Design an AI platform for a bank with 30 product teams.\"", lead: "The classic Architect round.", tl: [
 ["0–5", "Clarify", "Teams, use cases, regulators, residency, existing infrastructure, budget."],
 ["5–12", "Layers", "Reference architecture; platform vs product ownership."],
 ["12–22", "Gateway", "Keys, routing, fallbacks, quotas, logging, PII redaction, HA."],
 ["22–30", "Shared services", "Retrieval with permissions, eval platform, tracing, tool registry."],
 ["30–38", "Governance", "Intake, risk tiers (credit decisions high), human oversight, audit."],
 ["38–45", "Rollout", "90-day plan, adoption metrics, cost attribution, residency."]],
 good: ["\"Every call goes through the gateway.\"", "\"Tenant ID comes from auth.\"", "\"Controls in proportion to risk.\"", "\"Pave the road so teams want to use it.\"", "\"Little's law sizes the gateway.\""],
 bad: ["Designing one chatbot instead of a platform.", "No cost attribution.", "Same heavy review for all use cases.", "Ignoring residency and regulators.", "Gateway as a single point of failure."]},
homework: {h2: "This week: a mini platform", weeks: [
 ["Day 1 · Gateway", "Run an open-source LLM gateway; two virtual keys; budgets."],
 ["Day 2 · Fallback", "Configure a fallback model; simulate a provider failure."],
 ["Day 3 · Tracing", "Trace a RAG request end to end with tokens and cost per span."],
 ["Day 4 · Governance", "Write a one-page risk-tier policy and classify five use cases."]],
 show: ["Gateway config with budgets and fallback.", "A trace screenshot.", "Risk-tier policy."],
 why: "Architect interviews reward people who've actually run the pieces, not just drawn them."},
drills: {h2: "Scenario questions", practise: ["Name the layer.", "Name the control.", "Name the metric."], items: [
 ["A team leaked a provider key on GitHub.", "Gateway with virtual keys; vault provider keys; rotate; block direct egress."],
 ["Finance asks for AI spend per product.", "Cost tags at the gateway; reject untagged calls."],
 ["An enterprise customer requires India-only processing.", "Region-pinned deployment and model endpoints for that tenant."],
 ["Legal worries about an AI hiring screener.", "High-risk tier: human oversight, bias evals, documentation, legal review."],
 ["Three teams each built a RAG stack.", "Shared retrieval service with permission-aware search."],
 ["Provider outage for an hour.", "Gateway fallbacks to another provider or model; circuit breakers."],
 ["Size the gateway for 400 RPS of 8-second streams.", "3,200 concurrent; with 50% headroom and 2,000 per instance, about 3 instances."]]},
capstone: {h2: "Lesson 07 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Gateway with budgets and fallback.</li><li>End-to-end trace.</li><li>Reference architecture diagram.</li><li>Risk-tier policy.</li></ol></div><div class="card good"><h4>Next</h4><p>The Architect track is done. Now the Infra track: <a href="../08-GPU-Fundamentals/index.html">Lesson 08: GPU fundamentals</a>.</p></div></div>`}
};
