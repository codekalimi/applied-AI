window.NOTES = {
brand: "Lesson 07 · AI platform",
footer: "Lesson 7 of the AI Skills Gap course, written for this site. It covers what changes when AI goes from one team to a whole company: the reference architecture, the LLM gateway, multi-tenancy, shared platform services, AI governance, regulations (EU AI Act, India's DPDP Act) at a high level, and a framework for AI system design interviews. Regulation summaries are simplified and change over time; they aren't legal advice.",
hero: {
 h1: "One team can call a model API directly. Twenty teams doing that means leaked keys, surprise bills, inconsistent safety and no audit trail. That's when you need a platform.",
 lead: "Architect and staff interviews often ask you to <b>design the company's AI platform</b>. This lesson gives you the parts: a <b>reference architecture</b> in layers, the <b>LLM gateway</b> at its centre, <b>multi-tenancy</b> and cost attribution, shared <b>platform services</b> (prompt registry, evals, tracing, tool registry), <b>governance</b> with risk tiers, the regulatory picture (<b>EU AI Act</b>, <b>DPDP Act</b>), and an <b>eight-step framework</b> for any AI system design question.",
 three: "An enterprise AI platform puts every model call behind one gateway that handles keys, routing, fallbacks, quotas, caching, logging and guardrails, so product teams build features instead of plumbing. Around it sit shared services (retrieval, prompt registry, eval platform, tracing, tool registry) and a governance process that sorts use cases by risk and applies matching controls. Regulations like the EU AI Act and India's DPDP Act shape what's allowed, and the same layered thinking gives you a repeatable framework for AI system design interviews.",
 stations: [["why", "Why a platform", "From 1 team to 20"], ["ref", "Reference architecture", "Six layers"], ["gateway", "LLM gateway", "The front door", 1], ["tenancy", "Multi-tenancy", "Isolation + cost"], ["services", "Platform services", "Shared building blocks"], ["gov", "Governance", "Risk tiers", 1], ["law", "Regulation", "EU AI Act, DPDP"], ["framework", "Design framework", "Eight steps for interviews"]]
},
sections: [
{id: "why", nav: "Why", part: "Why a platform", h2: "Every team re-solving keys, retries, logging and safety is slow, costly and risky",
 html: `<div class="two"><div>
 <div class="card bad"><h4>Without a platform</h4><ul class="clean"><li>API keys copied into many repos; one leaks.</li><li>No one knows which team spent ₹15 lakh last month.</li><li>Each team writes its own retries, caching and PII handling, differently.</li><li>A provider outage takes down every feature at once.</li><li>Security asks "which features send customer data to which vendor?" and nobody can answer.</li></ul></div>
 </div><div>
 <div class="card good"><h4>With a platform</h4><ul class="clean"><li>One front door for models, with per-team keys and budgets.</li><li>Shared retrieval, evals, tracing and guardrails.</li><li>Central switch to change provider or model.</li><li>An inventory of every AI use case and its risk.</li></ul></div>
 <div class="analogy"><h4>Analogy: a housing society's water tank</h4><p>Every flat drilling its own borewell is chaos: different water quality, no idea who uses how much, dry wells in summer. A society tank with meters per flat, a filter, and a backup supply is the platform.</p></div>
 </div></div>`},
{id: "ref", nav: "Reference", part: "Reference architecture", h2: "Six layers, from user-facing apps down to models, with cross-cutting services on the side",
 html: `<div class="two"><div data-w="layers"></div>
 <div><div class="card"><h4>How to use it</h4><p>In a design round, sketch these layers first, then go deep on the two that matter most for the question. It shows you see the whole system before you zoom in.</p></div>
 <div class="say"><h4>Platform vs product</h4><p>The platform team owns the gateway, shared services and guardrails; product teams own prompts, workflows and their own evals. Draw that line explicitly; it's a common source of conflict.</p></div></div></div>`},
{id: "gateway", nav: "Gateway", part: "The LLM gateway", h2: "One API in front of every model: keys, routing, fallbacks, quotas, caching, logs and guardrails",
 html: `<div data-w="gwtabs"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Build or buy</h4><p>Open-source proxies (LiteLLM and similar), commercial gateways (Portkey and others), API-gateway vendors' AI plugins and cloud providers' gateways all exist. Most companies buy or adopt one and customise policies, rather than writing from scratch.</p></div>
 <div class="card"><h4>Design concerns</h4><ul class="clean"><li>Adds a network hop: keep overhead to a few milliseconds and deploy it close to apps.</li><li>Must pass streaming through without buffering.</li><li>Is now critical infrastructure: run it highly available, across zones.</li></ul></div></div>`},
{id: "tenancy", nav: "Tenancy", part: "Multi-tenancy", h2: "Isolate data, contain noisy neighbours, attribute cost and allow per-tenant settings",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Concern</th><th>Problem</th><th>Pattern</th></tr></thead><tbody>
 <tr><td data-l="Concern"><b>Data isolation</b></td><td data-l="Problem">Tenant A's documents appear in tenant B's answers</td><td data-l="Pattern">Per-tenant indexes or server-enforced filters; tenant ID from auth, never from the prompt</td></tr>
 <tr><td data-l="Concern"><b>Noisy neighbours</b></td><td data-l="Problem">One tenant's batch job eats the shared rate limit</td><td data-l="Pattern">Per-tenant quotas, priority queues, separate provider keys for big tenants</td></tr>
 <tr><td data-l="Concern"><b>Cost attribution</b></td><td data-l="Problem">Can't bill or budget per customer or team</td><td data-l="Pattern">Tag every call with tenant, team and feature at the gateway</td></tr>
 <tr><td data-l="Concern"><b>Configuration</b></td><td data-l="Problem">Tenants need different models, prompts, languages, regions</td><td data-l="Pattern">Per-tenant config in a registry, resolved at request time</td></tr>
 <tr><td data-l="Concern"><b>Residency</b></td><td data-l="Problem">Some customers require data to stay in India or the EU</td><td data-l="Pattern">Region-pinned deployments and model endpoints per tenant</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: a co-working space</h4><p>Shared building and Wi-Fi, but each company has its own locked cabin (data isolation), a booking limit on meeting rooms (quotas), and its own monthly bill (cost attribution).</p></div>
 <div class="card"><h4>Silo, pool or bridge</h4><p><b>Silo</b>: dedicated stack per tenant (strong isolation, costly). <b>Pool</b>: everything shared with tenant filters (cheap, needs care). <b>Bridge</b>: pooled by default, silos for large or regulated tenants. Bridge is the usual answer.</p></div></div>`},
{id: "services", nav: "Services", part: "Shared platform services", h2: "Build each once, centrally, so every team gets it for free",
 html: `<div class="grid2"><div class="card"><h4>Prompt registry</h4><p>Versioned prompts with owners, changelogs and rollbacks; the version is logged with every call.</p></div>
 <div class="card"><h4>Eval platform</h4><p>Teams register datasets and judges; CI runs evals on prompt and model changes; dashboards per feature (Course 5).</p></div>
 <div class="card"><h4>Tracing and observability</h4><p>End-to-end traces across gateway, retrieval, tools and agents; OpenTelemetry has emerging conventions for generative AI spans. Tokens, latency and cost per span.</p></div>
 <div class="card"><h4>Retrieval service</h4><p>Ingestion connectors, chunking, embeddings and permission-aware search as a service, so teams don't each build a RAG stack.</p></div>
 <div class="card"><h4>Tool and MCP registry</h4><p>Approved tools and MCP servers with owners, scopes and versions; agents can use only registered tools.</p></div>
 <div class="card"><h4>Experimentation</h4><p>Feature flags and A/B tests for prompts and models, with online metrics tied to eval results.</p></div></div>`},
{id: "gov", nav: "Governance", part: "AI governance", h2: "Know every AI use case, rate its risk, and apply controls in proportion",
 html: `<div class="two"><div>
 <ol class="steps"><li><b>Intake</b>: every new AI use case is registered (purpose, users, data, model, vendor, owner).</li><li><b>Risk tier</b>: based on impact on people, autonomy, data sensitivity and exposure.</li><li><b>Controls by tier</b>: evals, red-teaming, human oversight, legal review, monitoring.</li><li><b>Inventory</b>: a living list of use cases and models, with model cards.</li><li><b>Incidents</b>: a process to report, investigate and fix AI failures.</li><li><b>Review</b>: periodic re-assessment as models and usage change.</li></ol>
 <div class="card"><h4>Frameworks to name</h4><p><b>NIST AI Risk Management Framework</b> (govern, map, measure, manage) and <b>ISO/IEC 42001</b> (a certifiable AI management system standard). Large enterprises increasingly ask vendors about both.</p></div>
 </div><div data-w="risk"></div></div>`},
{id: "law", nav: "Regulation", part: "Regulation, briefly", h2: "Know the shape of the rules; leave the details to legal teams",
 html: `<div class="two"><div>
 <div class="card"><h4>EU AI Act</h4><p>Risk-based. <b>Unacceptable</b> uses are banned (for example social scoring). <b>High-risk</b> uses (such as hiring, credit, critical infrastructure, education) need risk management, data governance, documentation, human oversight and accuracy controls. <b>Limited-risk</b> systems such as chatbots have transparency duties (tell people they're talking to AI; label generated content). Providers of general-purpose AI models have their own obligations. Duties phase in over several years from 2025. It applies to companies outside the EU serving EU users.</p></div>
 </div><div>
 <div class="card"><h4>India: DPDP Act, 2023</h4><p>Personal data needs a lawful purpose and, usually, consent; collect only what's needed; keep it secure; notify breaches; honour rights to access and erasure. Rules to operationalise it are being phased in. Sector regulators (for example in banking and insurance) are also issuing AI guidance; check the current position for your domain.</p></div>
 <div class="say"><h4>Interview line</h4><p>"I'd classify the use case by risk early. A hiring screener is high-risk in the EU and needs human oversight and documentation; an internal search tool mostly needs data protection and access control."</p></div>
 </div></div>`},
{id: "framework", nav: "Framework", part: "A framework for AI system design interviews", h2: "Eight steps that work for a support bot, a coding agent or a whole platform",
 html: `<div class="two"><div data-w="frame"></div>
 <div><div class="card"><h4>Timing for 45 minutes</h4><p>Requirements 5 · Scale and NFRs 3 · Architecture 7 · Data and retrieval 7 · Models 5 · Evals 6 · Safety and governance 5 · Operations and cost 7.</p></div>
 <div class="card"><h4>The habits that signal seniority</h4><ul class="clean"><li>Numbers at every step (QPS, tokens, latency, ₹).</li><li>Evals and failure modes, not just the happy path.</li><li>Trade-offs stated out loud, with what you'd measure to decide.</li></ul></div></div></div>`}
],
widgets: {
 layers: {type: "steps", title: "Reference architecture, top to bottom", items: [
  ["Experience", "<p>Apps, chat UIs, IDE plugins, voice, APIs for customers. Owned by product teams.</p>"],
  ["Orchestration", "<p>Agents, workflows, prompt templates, tool calling, memory. Mostly product teams, on shared frameworks.</p>"],
  ["Knowledge", "<p>Retrieval service, vector and keyword indexes, connectors, permission-aware search, feature stores.</p>"],
  ["Model access (gateway)", "<p>One API: auth, routing, fallbacks, quotas, caching, logging, guardrails. Owned by the platform team.</p>"],
  ["Models", "<p>Provider APIs, self-hosted open models on GPUs (Lessons 08–10), fine-tuned small models.</p>"],
  ["Cross-cutting", "<p>Evals, tracing, security, governance inventory, cost dashboards, prompt and tool registries.</p>"]]},
 gwtabs: {type: "tabs", title: "What the gateway does", items: [
  ["Keys + auth", "<h4>Virtual keys</h4><p>Teams get their own gateway keys; provider keys stay in one vault. Revoke a team's access without touching anyone else.</p>", ''],
  ["Routing", "<h4>Pick the model per request</h4><p>Route by feature, tenant, cost tier or a classifier; send a share of traffic to a new model for A/B tests.</p>", ''],
  ["Fallbacks", "<h4>Survive outages</h4><p>Retries with backoff, then another region or provider, then a smaller model; circuit breakers per provider.</p>", ''],
  ["Quotas + budgets", "<h4>Control spend</h4><p>Requests and tokens per minute per team or tenant; monthly ₹ budgets with alerts and hard stops.</p>", ''],
  ["Caching", "<h4>Save money</h4><p>Exact response caching; help teams lay out prompts for provider prefix caching; optional semantic cache with care.</p>", ''],
  ["Logs + guardrails", "<h4>See and protect</h4><p>Trace every call with tokens and cost; PII redaction; input and output safety checks; audit logs for governance.</p>", '']]},
 risk: {type: "custom", render: el => {
  el.classList.add("demo");
  const Q = [["people", "Affects decisions about people (hiring, credit, health, education)", 3], ["auto", "Acts without a human reviewing each output", 2], ["ext", "Used by customers or the public", 1], ["pii", "Processes sensitive personal data", 2], ["reg", "In a regulated sector (finance, health, insurance)", 1]];
  el.innerHTML = `<h4>Use-case risk tier (a simplified internal rubric)</h4>${Q.map(([k, t]) => `<label class="field" style="flex-direction:row;gap:10px;align-items:center"><input type="checkbox" data-k="${k}"><span>${t}</span></label>`).join("")}<div class="answer" id="rout" style="margin-top:10px"></div>`;
  const draw = () => { let s = 0; el.querySelectorAll("input").forEach((i, n) => { if (i.checked) s += Q[n][2]; });
   const tier = s >= 5 ? ["High", "Legal review, documented risk assessment, human oversight on decisions, bias and accuracy evals per group, red-teaming, monitoring and incident process, regular re-review."] : s >= 2 ? ["Medium", "Eval suite with release thresholds, PII controls, red-team cases, user disclosure that AI is used, owner and monitoring."] : ["Low", "Register in the inventory, basic evals, standard gateway controls."];
   el.querySelector("#rout").innerHTML = `Score ${s} → <b>${tier[0]} risk.</b> Controls: ${tier[1]}`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("change", draw)); draw(); }},
 frame: {type: "steps", title: "Eight-step AI system design framework", items: [
  ["1 · Requirements", "<p>Users, tasks, success metric, quality bar, what 'wrong' costs. Ask before drawing.</p>"],
  ["2 · Scale + NFRs", "<p>Requests per second, tokens per request, latency (TTFT, p95), availability, budget, residency.</p>"],
  ["3 · Architecture", "<p>Sketch the layers: client → backend → orchestration → retrieval → gateway → models.</p>"],
  ["4 · Data + retrieval", "<p>Sources, ingestion, chunking, indexes, hybrid search, reranking, permissions, freshness.</p>"],
  ["5 · Model strategy", "<p>Which models, routing, prompting vs fine-tuning, structured outputs, caching.</p>"],
  ["6 · Evals", "<p>Offline eval sets, LLM judges aligned to humans, online metrics, release gates.</p>"],
  ["7 · Safety + governance", "<p>Prompt injection, least privilege, PII, approvals, risk tier, audit logs.</p>"],
  ["8 · Operations + cost", "<p>Tracing, alerts, fallbacks, capacity, cost per successful task, how it scales 10×.</p>"]]}
},
oneline: "An enterprise AI platform layers experience, orchestration, knowledge, a central LLM gateway (keys, routing, fallbacks, quotas, caching, logs, guardrails), models and cross-cutting services; handles multi-tenancy with data isolation, quotas, cost attribution and per-tenant config (usually a bridge model); centralises prompt registry, evals, tracing, retrieval and tool registries; governs use cases by risk tier with proportional controls (NIST AI RMF, ISO/IEC 42001) under regulations like the EU AI Act and India's DPDP Act; and the same layers give an eight-step AI system design framework.",
qa: [
 ["Why does a company need an AI platform?", "To stop each team re-solving keys, retries, logging, cost tracking and safety, and to give one switch for providers and one inventory for governance.", ""],
 ["What does an LLM gateway do?", "Single API with virtual keys, routing, fallbacks, quotas and budgets, caching, logging and guardrails.", ""],
 ["Gateway design concerns?", "Low added latency, streaming pass-through, high availability, regional deployment.", ""],
 ["Key multi-tenancy concerns?", "Data isolation, noisy neighbours, cost attribution, per-tenant config, residency.", ""],
 ["Silo vs pool vs bridge?", "Dedicated per tenant, fully shared, or shared by default with silos for big or regulated tenants.", ""],
 ["Name four shared platform services.", "Prompt registry, eval platform, tracing, retrieval service (also tool registry, experimentation).", ""],
 ["What's in an AI governance process?", "Intake, risk tiering, controls by tier, inventory with model cards, incident process, periodic review.", ""],
 ["What are the EU AI Act's risk categories?", "Unacceptable (banned), high-risk (strict obligations), limited (transparency), minimal.", ""],
 ["What does India's DPDP Act require?", "Lawful purpose and consent, minimisation, security safeguards, breach notification, data principal rights.", ""],
 ["Name two AI governance frameworks.", "NIST AI RMF and ISO/IEC 42001.", ""],
 ["What are the eight steps of the design framework?", "Requirements, scale and NFRs, architecture, data and retrieval, model strategy, evals, safety and governance, operations and cost.", ""],
 ["Who owns what between platform and product teams?", "Platform: gateway, shared services, guardrails. Product: prompts, workflows, feature evals.", ""]
],
gloss: [
 ["LLM gateway", "A proxy in front of all model calls that adds keys, routing, quotas and logs."],
 ["Virtual key", "A per-team gateway key that maps to hidden provider keys."],
 ["Fallback", "Switching to another model or provider when one fails."],
 ["Multi-tenancy", "Serving many customers or teams from shared infrastructure."],
 ["Noisy neighbour", "One tenant's load hurting others."],
 ["Cost attribution", "Assigning spend to teams, tenants or features."],
 ["Prompt registry", "Versioned storage for prompts with owners and rollbacks."],
 ["Model card", "A document describing a model's purpose, data, limits and evals."],
 ["Risk tier", "A rating of how much harm a use case could cause."],
 ["NIST AI RMF", "US framework for managing AI risks: govern, map, measure, manage."],
 ["ISO/IEC 42001", "International standard for AI management systems."],
 ["EU AI Act", "EU law regulating AI by risk level."],
 ["Data residency", "Keeping data stored and processed in a specific country or region."]
]
};
