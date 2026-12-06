window.CONCEPTS = [
{
 id: "ai-reference-architecture", emoji: "🏗️", name: "AI reference architecture",
 lead: "A layered map of an AI system: experience, orchestration, knowledge, model access (gateway), models, plus cross-cutting evals, tracing, security and governance.",
 analogy: {emoji: "🏢", title: "a building's floor plan", paras: [
  "Shops on the ground floor, offices above, plumbing and wiring running through every floor, and a power room in the basement. Anyone joining knows where things go."],
  punch: "Everyone knows which floor they're on."},
 why: {paras: ["A shared map stops teams from rebuilding the same parts and gives design interviews a structure: sketch all layers, then go deep on the two that matter."]},
 steps: ["Name the six layers.", "Assign owners (platform vs product).", "Place shared services.", "Draw data flows.", "Go deep where the question needs it."],
 uses: [{t: "Ownership", rows: [["Platform team", "Gateway, shared services"], ["Product teams", "Experience, orchestration"]]}],
 tools: "Architecture diagrams, internal developer portals.",
 helps: ["Consistent systems across teams"],
 hurts: ["Drawing boxes without owners"],
 oneliner: "I sketch AI systems in layers (experience, orchestration, knowledge, gateway, models, cross-cutting services) with clear platform vs product ownership.",
 hook: "Everyone knows which floor they're on."
},
{
 id: "llm-gateway", emoji: "🚪", name: "LLM gateway",
 lead: "A proxy in front of every model call that provides one API with virtual keys, routing, fallbacks, quotas and budgets, caching, logging and guardrails.",
 analogy: {emoji: "🏘️", title: "a housing society's main gate", paras: [
  "Every visitor and delivery goes through one gate with a register, a guard and rules, instead of a hundred side doors nobody watches."],
  punch: "One gate, one register."},
 why: {compare: {head: ["Without", "With gateway"], rows: [["Keys in many repos", "Virtual keys, vaulted provider keys"], ["Unknown spend", "Cost per team and feature"], ["Outage = downtime", "Fallbacks"], ["Inconsistent safety", "Central guardrails"]]}},
 steps: ["Route all calls through it.", "Issue virtual keys per team.", "Tag cost; set budgets.", "Configure fallbacks.", "Add logging, PII redaction, guardrails."],
 uses: [{t: "Must handle", rows: [["Streaming", "Pass-through, no buffering"], ["Availability", "Multi-zone"]]}],
 tools: "LiteLLM, Portkey, API-gateway AI plugins, cloud AI gateways.",
 helps: ["Control, cost visibility, resilience"],
 hurts: ["Single point of failure if not HA"],
 oneliner: "I put every model call behind an LLM gateway for virtual keys, routing, fallbacks, budgets, caching, logging and guardrails, run highly available with streaming pass-through.",
 hook: "One gate, one register."
},
{
 id: "multi-tenant-ai", emoji: "🏬", name: "Multi-tenant AI",
 lead: "Serving many customers or teams on shared AI infrastructure while isolating their data, containing noisy neighbours, attributing cost and allowing per-tenant settings and regions.",
 analogy: {emoji: "💼", title: "a co-working space", paras: [
  "Shared building and Wi-Fi, but locked cabins, booking limits on meeting rooms and a separate bill for each company."],
  punch: "Shared building, locked cabins, separate bills."},
 why: {compare: {head: ["Model", "Isolation", "Cost"], rows: [["Silo", "Strong", "High"], ["Pool", "Needs care", "Low"], ["Bridge", "Silos for big tenants", "Balanced"]]}},
 steps: ["Take tenant ID from auth.", "Isolate indexes or enforce filters.", "Set per-tenant quotas.", "Tag cost per tenant.", "Offer region pinning."],
 uses: [{t: "SaaS AI product", rows: [["Default", "Pool"], ["Large or regulated", "Silo"]]}],
 tools: "Gateway quotas, namespaces, per-tenant config registries.",
 helps: ["Enterprise sales, fair performance"],
 hurts: ["Tenant ID taken from the prompt"],
 oneliner: "I run AI multi-tenancy as a bridge model: pooled by default with enforced isolation, quotas and cost tags, and dedicated stacks for large or regulated tenants.",
 hook: "Shared building, locked cabins, separate bills."
},
{
 id: "ai-governance-risk-tiers", emoji: "🚦", name: "AI governance and risk tiers",
 lead: "Register every AI use case, rate its risk (impact on people, autonomy, data sensitivity, exposure), apply controls in proportion, keep an inventory and handle incidents.",
 analogy: {emoji: "🚗", title: "vehicle licences", paras: [
  "A bicycle needs no licence, a car needs a test, a bus or truck needs a heavy-vehicle licence and regular fitness checks. Rules grow with the harm a mistake can cause."],
  punch: "Rules grow with the harm."},
 why: {paras: ["One heavy process for everything stalls harmless uses; no process lets risky ones slip through. Tiers keep both speed and safety."]},
 steps: ["Intake form per use case.", "Score risk.", "Apply tier controls.", "Record in inventory with model cards.", "Review periodically; handle incidents."],
 uses: [{t: "Examples", rows: [["Low", "Internal doc search"], ["High", "Credit or hiring decisions"]]}],
 tools: "NIST AI RMF, ISO/IEC 42001, internal intake forms.",
 helps: ["Fast low-risk approvals, safe high-risk ones"],
 hurts: ["Box-ticking without evals"],
 oneliner: "I govern AI with an intake, risk tiers and proportional controls, an inventory with model cards and an incident process, aligned to frameworks like NIST AI RMF.",
 hook: "Rules grow with the harm."
},
{
 id: "ai-regulation", emoji: "⚖️", name: "AI regulation: EU AI Act and DPDP",
 lead: "The EU AI Act regulates AI by risk (banned, high-risk, transparency duties, minimal) and reaches non-EU companies serving EU users; India's DPDP Act governs personal data with consent, minimisation, security and breach duties.",
 analogy: {emoji: "🍲", title: "food safety rules", paras: [
  "A street stall, a restaurant and a baby-food factory all sell food, but inspections and labelling get stricter as the risk to people grows. Selling abroad means following their rules too."],
  punch: "Stricter rules for riskier food, and for exports."},
 why: {compare: {head: ["Law", "Focus"], rows: [["EU AI Act", "Risk of the AI use"], ["DPDP Act", "Personal data handling"], ["Sector rules", "Banking, insurance, health guidance"]]}},
 steps: ["Classify the use case's risk.", "Map personal data flows.", "Check where users are.", "Involve legal for high-risk uses.", "Document controls."],
 uses: [{t: "Examples", rows: [["Hiring screener", "High-risk under EU AI Act"], ["Chatbot", "Disclose that it's AI"]]}],
 tools: "Legal teams, governance inventory, data maps.",
 helps: ["Avoiding fines and launch delays"],
 hurts: ["Treating summaries as legal advice"],
 oneliner: "I classify use cases by EU AI Act risk and map personal data under India's DPDP Act early, then bring in legal for high-risk uses and document the controls.",
 hook: "Stricter rules for riskier food, and for exports."
},
{
 id: "ai-design-framework", emoji: "🧭", name: "Eight-step AI system design framework",
 lead: "Requirements, scale and NFRs, architecture, data and retrieval, model strategy, evals, safety and governance, operations and cost: a repeatable path through any AI design question.",
 analogy: {emoji: "🍳", title: "a recipe card", paras: [
  "Even great cooks follow the same order: prep, heat, cook, taste, plate. The order keeps you from forgetting the salt under pressure."],
  punch: "Same order, every dish."},
 why: {paras: ["Under interview pressure people skip evals, safety and cost. A fixed sequence makes sure every senior topic gets airtime, with numbers."]},
 steps: ["Clarify requirements.", "Size scale and NFRs.", "Sketch architecture.", "Go deep on data, models, evals.", "Cover safety, operations and cost."],
 uses: [{t: "45-minute split", rows: [["Requirements + NFRs", "8 min"], ["Architecture + data", "14 min"], ["Models + evals", "11 min"], ["Safety + ops + cost", "12 min"]]}],
 tools: "This lesson's framework widget; scripts in each lesson.",
 helps: ["Complete, senior answers"],
 hurts: ["Reciting steps without numbers"],
 oneliner: "For AI design questions I go requirements, scale, architecture, data, models, evals, safety and operations with cost, putting numbers on every step.",
 hook: "Same order, every dish."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "ai-reference-architecture": {
  alt: "Five stacked layers labelled experience, orchestration, knowledge, gateway (highlighted) and models, with a tall side bar labelled evals, tracing, security.",
  key: [["Stacked layers", "the main AI layers"], ["Side bar", "cross-cutting services"]],
  draw: I => [
   ...["experience", "orchestration", "knowledge", "gateway", "models"].map((t, i) => I.box(60, 15 + i * 54, 340, 46, t, {accent: i === 3, titleY: 29})),
   I.box(430, 15, 120, 262, null, {dim: true}), I.text(490, 120, "evals", {size: 13}), I.text(490, 150, "tracing", {size: 13}), I.text(490, 180, "security", {size: 13})
  ]},
 "llm-gateway": {
  alt: "Several team boxes on the left send arrows into one gate in the middle, which sends arrows to three provider boxes on the right.",
  key: [["Left", "product teams"], ["Gate", "LLM gateway"], ["Right", "model providers"]],
  draw: I => [
   ...["team A", "team B", "team C"].map((t, i) => [I.box(20, 30 + i * 85, 110, 60, t, {titleY: 36}), I.arrow(132, 60 + i * 85, 228, 150)]),
   I.box(230, 70, 140, 160, "gateway", {accent: true}), I.text(300, 140, "keys · quotas", {size: 12}), I.text(300, 165, "fallback · logs", {size: 12}),
   ...["provider 1", "provider 2", "self-hosted"].map((t, i) => [I.arrow(372, 150, 448, 60 + i * 85), I.box(450, 30 + i * 85, 130, 60, t, {titleY: 36})])
  ]},
 "multi-tenant-ai": {
  alt: "A building with three locked cabins labelled A, B and C on a shared floor; a bill icon next to each cabin.",
  key: [["Cabins", "isolated tenant data"], ["Bills", "cost attribution"]],
  draw: I => [
   I.box(40, 40, 520, 200, "shared platform"),
   ...["A", "B", "C"].map((t, i) => [I.box(70 + i * 165, 90, 130, 110, "tenant " + t, {accent: i === 1}), I.text(135 + i * 165, 160, "🔒", {size: 24}), I.text(135 + i * 165, 225, "🧾", {size: 18})])
  ]},
 "ai-governance-risk-tiers": {
  alt: "A traffic light: green labelled low risk with internal search, amber labelled medium with customer chatbot, red labelled high with credit decisions.",
  key: [["Green", "low risk, light controls"], ["Amber", "medium"], ["Red", "high risk, strict controls"]],
  draw: I => [
   I.box(80, 20, 110, 260, null),
   `<circle cx="135" cy="70" r="30" class="f-bad"/>`, `<circle cx="135" cy="150" r="30" class="f-orange"/>`, `<circle cx="135" cy="230" r="30" class="f-good"/>`,
   I.text(370, 75, "high: credit, hiring", {size: 14}), I.text(370, 155, "medium: customer chatbot", {size: 14}), I.text(370, 235, "low: internal search", {size: 14})
  ]},
 "ai-regulation": {
  alt: "Two documents side by side labelled EU AI Act (risk of the use) and DPDP Act (personal data), with a scale of justice above.",
  key: [["Left doc", "EU AI Act"], ["Right doc", "India's DPDP Act"]],
  draw: I => [
   I.text(300, 50, "⚖️", {size: 34}),
   I.box(70, 90, 200, 150, "EU AI Act", {accent: true}), I.text(170, 175, "risk of the use", {size: 13}),
   I.box(330, 90, 200, 150, "DPDP Act"), I.text(430, 175, "personal data", {size: 13})
  ]},
 "ai-design-framework": {
  alt: "Eight numbered circles in a path from requirements to operations and cost.",
  key: [["Circles", "the eight steps in order"]],
  draw: I => [
   ...["reqs", "scale", "arch", "data", "models", "evals", "safety", "ops+₹"].map((t, i) => { const x = i < 4 ? 75 + i * 150 : 75 + (7 - i) * 150, y = i < 4 ? 90 : 210; return [`<circle cx="${x}" cy="${y}" r="34" class="${i === 5 ? "f-orange" : "f-sky"}"/>`, I.text(x, y + 5, t, {size: 13, weight: 600})]; }),
   I.arrow(525, 128, 525, 172, {curve: 0})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
