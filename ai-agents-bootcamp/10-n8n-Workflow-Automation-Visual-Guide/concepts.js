window.CONCEPTS = [
{
 id: "workflow-automation", emoji: "⚙️", name: "Workflow automation",
 lead: "Workflow automation connects apps (Gmail, Sheets, Slack, payment gateways) so repetitive tasks run by themselves. Tools like n8n let you build these as boxes and arrows, with AI steps where judgement is needed.",
 analogy: {emoji: "🍱", title: "Mumbai's dabbawalas", paras: [
  "Thousands of lunch boxes move from homes to offices every day through a fixed, reliable system of hand-offs, with no confusion and no manager approving each box."],
  punch: "Workflow automation is a dabbawala system for your data."},
 why: {paras: ["Many hours go into copying data between apps: invoices into sheets, payments into CRMs, alerts into Slack. Automation saves that time and reduces errors."]},
 steps: ["Pick a repetitive task that uses apps with APIs.", "Choose a trigger (manual, schedule, event).", "Add nodes: fetch data → transform → (AI step) → write somewhere.", "Test with real data.", "Activate it and monitor."],
 uses: [
  {t: "Invoice tracking", rows: [["Flow", "Gmail → classify invoices → extract → Google Sheets"]]},
  {t: "Payments", rows: [["Flow", "Razorpay payment → update CRM → send invoice on WhatsApp"]]},
  {t: "Meeting rooms", rows: [["Flow", "Slack request → email manager → approval → calendar"]]}],
 tools: "Common tools: n8n (self-hostable), Zapier, Make.",
 helps: ["Repetitive tasks across apps", "Clear, stable steps", "Saving hours every week"],
 hurts: ["Processes that change every week", "Complex logic better written as code", "Sensitive data sent to external services without care"],
 oneliner: "Workflow automation tools like n8n connect apps through their APIs in trigger-and-node pipelines, with LLM nodes for classification or extraction where rules aren't enough. They're ideal for repetitive app-to-app processes, with idempotency, error handling and privacy built in for production.",
 hook: "A dabbawala system for your data."
},
{
 id: "triggers", emoji: "⏰", name: "Triggers: manual, cron, webhook, polling",
 lead: "Every workflow starts with a trigger: you click a button (manual), a clock fires (cron/schedule), an app calls your URL when something happens (webhook), or your tool checks for changes every few minutes (polling).",
 analogy: {emoji: "🔔", title: "ways to know someone's at the door", paras: [
  "**Manual**: you open the door when you decide to.", "**Cron**: you check the door every day at 9 am.", "**Webhook**: the visitor rings the doorbell.", "**Polling**: you peek through the window every minute."],
  punch: "Open it yourself, check on schedule, wait for the bell, or keep peeking."},
 why: {compare: {head: ["Trigger", "When", "Good for"], rows: [["Manual", "You click", "Testing, one-off jobs"], ["Schedule (cron)", "Fixed times", "Daily reports, month-end"], ["Webhook", "Instantly on an event", "Payments, form submissions"], ["Polling", "Every N minutes", "Apps without webhooks (e.g. new Gmail)"]]}},
 steps: ["Ask: what event should start this?", "Use webhooks when the source app supports them.", "Use polling when it doesn't (accept small delays).", "Use schedules for time-based work.", "Use manual for testing and backfills."],
 uses: [
  {t: "Razorpay payment", rows: [["Trigger", "Webhook: `payment.captured`"]]},
  {t: "Weekly sales report", rows: [["Trigger", "Cron: Monday 9:00"]]},
  {t: "New invoice emails", rows: [["Trigger", "Gmail trigger polling every minute"]]}],
 helps: ["Choosing the right start for automations", "Explaining real-time vs batch", "Designing integrations"],
 hurts: ["Polling too often (cost, rate limits)", "Unsecured webhooks (verify signatures)", "Every job scheduled at the same minute"],
 oneliner: "Workflows start from manual, scheduled (cron), webhook or polling triggers: webhooks push events instantly, polling checks periodically when no webhook exists, and schedules handle time-based work. Webhooks need signature verification and polling needs sensible intervals.",
 hook: "Open the door yourself, check at 9 am, wait for the bell, or keep peeking."
},
{
 id: "llm-extraction", emoji: "🧾", name: "LLM classification and JSON extraction",
 lead: "Inside a workflow, an LLM can do two judgement jobs: classify items (invoice or not?) and extract fields as JSON (provider, price, date) so the next node can store them.",
 analogy: {emoji: "📬", title: "a smart mailroom clerk", paras: [
  "The clerk sorts envelopes into \"bills\" and \"junk\" (classification), then copies the amount and due date from each bill into a register (extraction)."],
  punch: "Sort the envelopes, then copy the key fields into the register."},
 why: {paras: ["Keyword filters catch junk too (customer invoices, reminders). An LLM judges meaning. JSON output lets the next node map fields to columns."]},
 steps: ["Pre-filter cheaply (Gmail search, sender rules).", "Text Classifier node with clear category descriptions.", "Message-a-model node: \"Extract service_provider_name, pricing, date as JSON; all values strings\".", "Validate: drop or flag items with missing fields.", "Write to the sheet."],
 uses: [
  {t: "Invoice aggregator", rows: [["Classify", "Software subscription invoice vs not"], ["Extract", "Provider, price, date"]]},
  {t: "Support inbox", rows: [["Classify", "Bug / billing / feature request"], ["Extract", "Customer ID, product"]]},
  {t: "Job applications", rows: [["Classify", "Relevant role or not"], ["Extract", "Name, skills, experience"]]}],
 helps: ["Unstructured text to structured data", "Judgement beyond keywords", "Feeding sheets, CRMs, databases"],
 hurts: ["Vague prompts (results change run to run)", "Only reading snippets when data is in attachments", "Sending private data to public APIs carelessly"],
 oneliner: "In LLM workflows I use cheap filters first, then an LLM classifier with explicit criteria and examples at temperature 0, then schema-based JSON extraction with validation before writing downstream. I measure classification and extraction accuracy on a labelled set.",
 hook: "The mailroom clerk: sort the envelopes, then copy fields into the register."
},
{
 id: "idempotency", emoji: "🔂", name: "Idempotency",
 lead: "An action is idempotent if doing it twice has the same effect as doing it once. In automations, that means a re-run never creates duplicate rows, emails or payments.",
 analogy: {emoji: "🛗", title: "pressing the lift button", paras: [
  "Pressing the lift button five times doesn't call five lifts. The first press counts; the rest change nothing."],
  punch: "Idempotent actions are like the lift button."},
 why: {paras: ["Triggers and retries deliver the same event more than once: polling after a restart, webhook retries, resumed runs. Without idempotency, invoices get added twice and customers get two emails or two charges."]},
 steps: ["Pick a unique key per item (email message ID, invoice number, payment ID).", "Before writing, check if that key was already processed.", "Or mark items as processed (e.g. a Gmail label).", "Use upserts instead of inserts where possible.", "Pass idempotency keys to payment APIs."],
 uses: [
  {t: "Invoice sheet", rows: [["Key", "Gmail message ID column"]]},
  {t: "Payments", rows: [["Key", "Idempotency key per order"]]},
  {t: "Welcome emails", rows: [["Key", "`welcome_sent` flag per user"]]}],
 helps: ["Any automation with retries or re-runs", "Payments and emails", "Webhook handlers"],
 hurts: ["Choosing keys that aren't truly unique", "Forgetting idempotency on resume after a crash", "Dedupe stores that grow forever without cleanup"],
 oneliner: "Idempotency means repeated execution has the same effect as a single one. Because triggers, retries and resumes deliver duplicates, I key every write by a stable unique ID, check or upsert before acting, mark items processed and use provider idempotency keys for payments.",
 hook: "The lift button: pressing it five times still calls one lift."
},
{
 id: "mcp", emoji: "🔌", name: "MCP (Model Context Protocol)",
 lead: "MCP is a standard way to connect AI apps to tools and data. You write a tool once as an MCP server, and any MCP-compatible AI app can use it.",
 analogy: {emoji: "🔌", title: "USB-C for AI tools", paras: [
  "Before USB-C, every phone had its own charger. Now one cable works with many devices.",
  "Before MCP, every agent framework defined tools its own way. MCP is the common plug."],
  punch: "MCP is USB-C for connecting AI to tools."},
 why: {paras: ["With N apps and M tools, custom integrations multiply (N×M). A standard protocol makes it N+M: build each tool once, use it everywhere."], bullets: ["Servers expose tools (actions), resources (data) and prompts", "Clients: desktop assistants, IDE agents, n8n, agent frameworks", "Local or remote transports"]},
 steps: ["Write an MCP server exposing tools (e.g. `add_invoice`).", "Run it locally or host it.", "Connect an MCP client (AI app) to the server.", "The model sees the tools and calls them; the server executes.", "Secure it: auth, least privilege, approvals for writes."],
 uses: [
  {t: "Company CRM", rows: [["MCP server", "`find_customer`, `create_note`"], ["Used by", "Support agent, sales assistant, IDE"]]},
  {t: "Databases", rows: [["MCP server", "Read-only query tools"]]},
  {t: "n8n", rows: [["Role", "Can call MCP tools and expose workflows as MCP servers"]]}],
 helps: ["Same tools used by several AI apps", "Standardising tool access across teams", "Avoiding framework lock-in"],
 hurts: ["Installing untrusted MCP servers (they're code with access)", "Over-broad permissions", "Prompt injection via tool descriptions or outputs"],
 oneliner: "MCP, the Model Context Protocol, is an open standard for exposing tools, resources and prompts to AI applications through servers that any compatible client can use, turning N×M custom integrations into N+M. Since servers are code with access to systems, I run trusted ones with least-privilege credentials and approvals for write actions.",
 hook: "USB-C for AI tools: one plug, many devices."
},
{
 id: "workflow-vs-agent", emoji: "🎚️", name: "Workflow vs agent",
 lead: "A workflow follows a fixed path you designed, with LLM steps inside. An agent decides its own path. The invoice automation is a workflow; a research assistant that picks its own searches is an agent.",
 analogy: {emoji: "🚆", title: "a train vs a taxi", paras: [
  "A train follows fixed tracks and timetables: predictable, efficient, can't take detours.",
  "A taxi driver chooses the route based on traffic: flexible, but you trust the driver's judgement."],
  punch: "Workflows are trains; agents are taxis."},
 why: {compare: {head: ["", "Workflow", "Agent"], rows: [["Path", "Designed in advance", "Chosen by the LLM"], ["Predictability", "High", "Lower"], ["Cost", "Lower", "Higher"], ["Best for", "Known processes", "Open-ended tasks"]]}},
 steps: ["Can you write the steps down in advance? → workflow.", "Does the path depend on what's discovered? → agent.", "Mix them: a fixed workflow with an agent step inside where needed.", "Add human approval for risky actions either way."],
 uses: [
  {t: "Invoice processing", rows: [["Choice", "Workflow"]]},
  {t: "Market research", rows: [["Choice", "Agent"]]},
  {t: "Support", rows: [["Choice", "Workflow routing, agent for complex cases"]]}],
 helps: ["Choosing the simplest reliable design", "Explaining trade-offs to stakeholders", "Controlling cost and risk"],
 hurts: ["Using an agent where a workflow would do", "Forcing a rigid workflow on open-ended tasks", "Thinking it's either-or"],
 oneliner: "Workflows execute predefined paths with LLM calls inside specific steps, while agents let the model choose the path dynamically. I default to workflows for known processes because they're cheaper, testable and predictable, and add agentic steps only where the path can't be known in advance.",
 hook: "Trains follow tracks; taxis choose the route."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "workflow-automation": {
  alt: "Mumbai's dabbawalas move lunch boxes from homes to a station, onto a train, and to offices through fixed hand-offs, with no manager approving each box.",
  key: [["Fixed hand-offs", "workflow nodes connected in a set order"], ["Each lunch box", "one item of data flowing through"], ["No manager approving each box", "runs automatically once triggered"]],
  draw: I => [
   ...[["Home", "pick up"], ["Station", "sort by code"], ["Train", "carry"], ["Office", "deliver"]].map(([h, sub], i) => [
     I.box(14 + i * 148, 70, 128, 100, h, {accent: i === 1}), I.text(78 + i * 148, 120, sub, {size: 13, cls: "t soft"}),
     `<circle cx="${78 + i * 148}" cy="148" r="11" class="f-orange"/>`,
     i < 3 ? I.arrow(144 + i * 148, 120, 160 + i * 148, 120, {accent: true}) : ""
   ]),
   I.tag(300, 36, "each stop = a node", {w: 150}),
   I.text(300, 220, "Same steps every day, no approvals needed", {size: 14, weight: 600}),
   I.tag(300, 260, "workflow = fixed, reliable hand-offs", {w: 270})
  ]},
 "triggers": {
  alt: "Four ways to know someone is at the door: open it when you decide (manual), check every day at 9 am (cron), the visitor rings the bell (webhook), or peek through the window every minute (polling).",
  key: [["You open the door when you decide", "manual trigger"], ["Check the door at 9 am daily", "schedule (cron) trigger"], ["Visitor rings the bell", "webhook: the other system calls you"], ["Peek through the window every minute", "polling: you keep asking for changes"]],
  draw: I => [
   ...[["Manual", "you decide", "✋"], ["Cron", "every day 9 am", "⏰"], ["Webhook", "doorbell rings", "🔔"], ["Polling", "peek every minute", "👀"]].map(([h, sub, em], i) => [
     I.box(14 + i * 148, 40, 128, 180, h, {accent: i === 2}),
     `<rect x="${48 + i * 148}" y="84" width="60" height="90" rx="6" class="f-panel"/>`, I.text(78 + i * 148, 128, em, {size: 26}),
     I.text(78 + i * 148, 200, sub, {size: 12.5})
   ]),
   I.tag(300, 262, "trigger = how the workflow starts", {w: 250})
  ]},
 "llm-extraction": {
  alt: "A mailroom clerk sorts envelopes into bills and junk, then copies the amount and due date from each bill into a register.",
  key: [["Sorting into bills and junk", "classification with an LLM node"], ["Copying amount and due date", "extraction into fixed fields (JSON)"], ["Register", "a spreadsheet or database row"]],
  draw: I => [
   I.stack(20, 150, 4, {w: 60, h: 44}), I.text(56, 226, "mail", {size: 13, cls: "t soft"}),
   I.arrow(100, 130, 140, 130),
   I.person(180, 140, {c: "orange", label: "Clerk = LLM"}),
   I.box(240, 40, 110, 60, "Bills", {accent: true}), I.box(240, 170, 110, 60, "Junk"),
   I.arrow(212, 118, 236, 80, {accent: true}), I.arrow(212, 160, 236, 196),
   I.arrow(354, 70, 386, 70, {accent: true}),
   I.box(390, 30, 192, 120, "Register"),
   I.text(406, 78, "Amount", {size: 13, anchor: "start", weight: 600}), I.text(500, 78, "Due date", {size: 13, anchor: "start", weight: 600}),
   I.text(406, 108, "₹2,340", {size: 13, anchor: "start"}), I.text(500, 108, "10 Jun", {size: 13, anchor: "start"}),
   I.tag(295, 268, "classify", {w: 90}), I.tag(486, 190, "extract fields", {w: 120})
  ]},
 "idempotency": {
  alt: "Pressing the lift button five times doesn't call five lifts: the first press counts, the rest change nothing.",
  key: [["Pressing five times", "the same request sent again (retries, double clicks, duplicate webhooks)"], ["Only one lift comes", "idempotent: repeating has no extra effect"], ["How", "an idempotency key: check 'already done?' before acting"]],
  draw: I => [
   `<rect x="70" y="60" width="90" height="150" rx="10" class="box"/>`, `<circle cx="115" cy="135" r="24" class="f-orange"/>`, I.text(115, 135, "▲", {size: 18, cls: "t on-o"}),
   ...[0, 1, 2, 3, 4].map(i => I.text(190, 70 + i * 32, "press " + (i + 1), {size: 13.5, anchor: "start", weight: i === 0 ? 700 : null, cls: i === 0 ? "t" : "t soft"})),
   I.arrow(270, 135, 340, 135, {accent: true}),
   `<rect x="350" y="40" width="130" height="190" rx="8" class="box-o"/><path d="M415 40 V230" class="ln"/>`, I.text(415, 254, "1 lift arrives", {size: 14, weight: 700}),
   I.tick(520, 135),
   I.tag(300, 284, "same request twice = same result", {w: 250})
  ]},
 "mcp": {
  alt: "Before USB-C every phone had its own charger; now one cable works with many devices. MCP is the common plug between AI apps and tools.",
  key: [["Different chargers", "each framework defining tools its own way"], ["One USB-C cable", "MCP: one standard protocol for tools and data"], ["Any device, any cable", "any MCP client (Claude, n8n, IDEs) can use any MCP server"]],
  draw: I => [
   I.box(18, 24, 260, 210, "Before"),
   ...[["▲", 0], ["●", 1], ["■", 2]].map(([s, i]) => [`<rect x="40" y="${60 + i * 52}" width="70" height="38" rx="6" class="box"/>`, I.text(75, 79 + i * 52, "app " + (i + 1), {size: 12.5}), I.text(150, 79 + i * 52, s, {size: 18}), `<rect x="190" y="${60 + i * 52}" width="70" height="38" rx="6" class="box"/>`, I.text(225, 79 + i * 52, "tool " + (i + 1), {size: 12.5})]),
   I.box(302, 24, 280, 210, "With MCP", {accent: true}),
   ...[0, 1, 2].map(i => [`<rect x="320" y="${60 + i * 52}" width="70" height="38" rx="6" class="box"/>`, I.text(355, 79 + i * 52, "app " + (i + 1), {size: 12.5}), `<path d="M390 ${79 + i * 52} L430 130" class="thick"/>`, `<rect x="494" y="${60 + i * 52}" width="70" height="38" rx="6" class="box"/>`, I.text(529, 79 + i * 52, "tool " + (i + 1), {size: 12.5}), `<path d="M466 130 L494 ${79 + i * 52}" class="thick"/>`]),
   `<rect x="426" y="112" width="44" height="36" rx="8" class="f-orange"/>`, I.text(448, 130, "MCP", {size: 12, cls: "t on-o", weight: 700}),
   I.tag(148, 270, "every pair custom-wired", {w: 190, soft: true}), I.tag(442, 270, "one common plug", {w: 150})
  ]},
 "workflow-vs-agent": {
  alt: "A train follows fixed tracks and timetables: predictable but no detours. A taxi chooses its route based on traffic: flexible, but you trust the driver.",
  key: [["Train on fixed tracks", "a workflow: predefined steps, predictable, cheap, easy to debug"], ["Taxi choosing the route", "an agent: the LLM decides the steps"], ["Trusting the driver", "agents need evals, guardrails and limits"], ["Often both", "a workflow with an agent inside one step"]],
  draw: I => [
   I.box(18, 24, 270, 210, "Train = workflow"),
   `<path d="M40 150 H266 M40 166 H266" class="thick"/>`, ...[0, 1, 2, 3, 4, 5, 6].map(k => `<rect x="${46 + k * 32}" y="146" width="6" height="24" class="f-soft"/>`),
   `<rect x="80" y="112" width="110" height="34" rx="8" class="f-sky"/>`,
   I.text(153, 206, "fixed tracks, predictable", {size: 13, cls: "t soft"}),
   I.box(312, 24, 270, 210, "Taxi = agent", {accent: true}),
   `<path d="M336 200 C380 80 430 220 470 130 S540 90 556 70" class="ar-o nofill thick dash"/>`,
   `<rect x="440" y="116" width="52" height="28" rx="8" class="f-orange"/>`,
   I.text(447, 222, "picks the route, needs trust", {size: 13, cls: "t soft"}),
   I.tag(153, 270, "predictable", {w: 110, soft: true}), I.tag(447, 270, "flexible", {w: 100})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
