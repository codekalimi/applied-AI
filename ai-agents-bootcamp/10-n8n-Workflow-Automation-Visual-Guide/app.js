{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* hero ticker + nav */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* ---------- triggers ---------- */
const TR = [
  ["Manual trigger", "Runs only when you click <b>Execute workflow</b>. Most control. Used in class because we were processing <i>past</i> emails.", "Best for: one-off jobs, testing.", '<span class="d">[ Click "Execute workflow" ]</span>\n   ↓\nWhen clicking "Execute workflow" → Gmail → …'],
  ["Schedule trigger (cron job)", "Runs at set times: \"every day at 8:30\", \"last day of the month\". A <b>cron job</b> is the classic Unix name for a time-scheduled task.", "Best for: daily digests, month-end invoice collection.", '<span class="d"># cron expression: minute hour day month weekday</span>\n<span class="y">30 8 * * 1-5</span>   → 08:30, Monday to Friday\n<span class="y">0 18 28-31 * *</span> → 18:00 on the last days of the month\n\n<span class="d">Example: by 8:30 the inbox is triaged; at 9:00 you only read the priority label.</span>'],
  ["Webhook (event, pushed)", "An app <b>calls a URL you give it</b> when something happens. E.g. Razorpay posts to <code>https://your-n8n/webhook/razorpay</code> when a payment succeeds, fails or is abandoned, with the details (UPI or card, amount…).", "Best for: payments, form submissions, GitHub events: instant reactions.", '<span class="t">POST</span> /webhook/razorpay\n{\n  <span class="a">"event"</span>: <span class="y">"payment.captured"</span>,\n  <span class="a">"amount"</span>: 49900,\n  <span class="a">"method"</span>: <span class="y">"upi"</span>,\n  <span class="a">"email"</span>: <span class="y">"customer@example.com"</span>\n}\n<span class="d">→ upgrade the user in your backend, send an invoice</span>'],
  ["Polling (event, checked)", "n8n <b>asks</b> the app every N minutes \"anything new?\". The Gmail Trigger used at the end polls <b>every minute</b> for new messages.", "Best for: apps without webhooks; near-real-time is fine.", '<span class="d">every 1 minute:</span>\n  Gmail: any messages since last check?\n    no  → wait\n    yes → pass each new email to the classifier\n<span class="d">(up to ~1 minute delay; each new email may cost an LLM call)</span>']
];
let tr = 0;
const renderTr = () => { $$("#trSeg button").forEach(b => b.classList.toggle("on", +b.dataset.t === tr)); const t = TR[tr]; $("#trCard").innerHTML = `<h4>${t[0]}</h4><p>${t[1]}</p><p class="small" style="margin:0"><b>${t[2]}</b></p>`; $("#trDemo").innerHTML = t[3]; };
$$("#trSeg button").forEach(b => b.addEventListener("click", () => { tr = +b.dataset.t; renderTr(); })); renderTr();

/* ---------- build: node panes ---------- */
const ND = [
  ["When clicking 'Execute workflow'", "Manual Trigger", 1, "—", "<b>Trigger manually</b>. No parameters. Executing it does nothing yet except start the flow.", "1 empty item → starts the next node"],
  ["Gmail", "Get many messages", 0, "1 item from the trigger", "<b>Credential</b>: Sign in with Google<br><b>Resource</b>: Message · <b>Operation</b>: Get Many<br><b>Limit</b>: 25 (later: Return All)<br><b>Simplify</b>: on<br><b>Filters</b>: Search <code>invoice OR receipt OR bill</code> · Received after 2025-05-01 · Received before 2025-07-01<br><b>Settings</b>: Always output data, Retry on fail", "25 items: id, threadId, snippet, subject, from, to, labels…"],
  ["Text Classifier", "+ OpenAI Chat Model (gpt-4o)", 0, "25 emails", "<b>Text to classify</b> (Expression): <code>{{ $json.subject }} {{ $json.snippet }}</code><br><b>Categories</b>:<br>• <i>invoice</i>: \"Classify the text into invoice if it corresponds to a software subscription I made and includes pricing, date and payment confirmation.\"<br>• <i>not invoice</i>: \"…if the text has nothing to do with software subscription.\"<br><b>Model</b> sub-node: OpenAI Chat Model → gpt-4o", "Two output branches: invoice (4–7 items) · not invoice (the rest)"],
  ["OpenAI", "Message a model", 0, "invoice branch only", "<b>Model</b>: gpt-4o (reliable JSON)<br><b>Prompt</b> (Expression): <code>{{ $json.subject }} {{ $json.snippet }}</code><br>\"Extract the following data from this email content in JSON format. Your only output should be the JSON objects and nothing else: service_provider_name, pricing, date. The values of all objects should be strings.\"<br><b>Output content as JSON</b>: on", "{service_provider_name, pricing, date} per email"],
  ["Filter", "Remove items matching a condition", 0, "extracted JSON items", "<b>Conditions</b> (String):<br><code>pricing</code> is not empty<br><b>AND</b> <code>service_provider_name</code> is not empty<br>Items that match are <b>kept</b>.", "Kept: 70 · Discarded: 6 (in class, on 76 items)"],
  ["Google Sheets", "Append row in sheet", 0, "kept items", "<b>Credential</b>: Sign in with Google<br><b>Document</b>: Invoice data · <b>Sheet</b>: Sheet1<br><b>Mapping</b>: Map each column manually<br>Date ← <code>{{ $json.date }}</code> · Service provider ← <code>{{ $json.service_provider_name }}</code> · Price ← <code>{{ $json.pricing }}</code>", "One new row per kept invoice"]
];
let nd = 1;
const renderNodes = () => {
  $("#flow").innerHTML = ND.map((n, i) => `${i ? '<span class="ar">→</span>' : ""}<button class="nnode ${n[2] ? "trig" : ""} ${i === nd ? "on" : ""}" data-i="${i}">${esc(n[0])}<small>${esc(n[1])}</small></button>`).join("");
  $$("#flow .nnode").forEach(b => b.addEventListener("click", () => { nd = +b.dataset.i; renderNodes(); }));
  const n = ND[nd];
  $("#pIn").innerHTML = `<h5>Input</h5>${esc(n[3])}`; $("#pMid").innerHTML = `<h5>Parameters · ${esc(n[0])}</h5>${n[4]}`; $("#pOut").innerHTML = `<h5>Output</h5>${esc(n[5])}`;
};
renderNodes();

/* ---------- run simulation ---------- */
const EM = [
  ["Your Notion receipt", "Payment of $10.00 for Notion Plus, June 3", 1, {p: "Notion Labs", c: "$10.00", d: "2025-06-03"}, 1],
  ["Invoice #4471 from Figma", "Figma Professional, ₹1,200 charged on 12 June", 1, {p: "Figma", c: "₹1,200", d: "2025-06-12"}, 1],
  ["Reminder: unpaid invoice from your client", "Client X has not paid invoice 223", 0, null, 0],
  ["Receipt from Zoom", "Thank you for your payment. Zoom Pro monthly", 1, {p: "Zoom", c: "", d: "2025-06-20"}, 1],
  ["Your bill is ready to view", "Electricity bill for May (home)", 0, null, 1],
  ["Canva Pro renewal invoice", "Invoice attached (PDF). Canva Pro annual", 1, {p: "Canva", c: "", d: ""}, 1],
  ["You sent an invoice to a customer", "Invoice 0098 sent via Stripe to ACME", 0, null, 1],
  ["Payment confirmation: GitHub Copilot", "We charged $10.00 for Copilot Individual on June 25", 1, {p: "GitHub", c: "$10.00", d: "2025-06-25"}, 1]
];
const renderRun = () => {
  const good = $("#fxPrompt").checked, str = $("#fxString").checked, filt = $("#fxFilter").checked;
  const classified = EM.map(e => good ? e[2] === 1 : (e[2] === 1 || e[4] === 1));
  $("#mails").innerHTML = EM.map((e, i) => `<div class="mail ${classified[i] ? "in" : "out"}"><span><b>${esc(e[0])}</b><br><span class="small muted">${esc(e[1])}</span></span><span class="pill ${classified[i] ? "g" : ""}">${classified[i] ? "invoice" : "not invoice"}</span></div>`).join("");
  const rows = EM.map((e, i) => [e, classified[i]]).filter(x => x[1]).map(([e]) => e[3] || {p: "", c: "", d: ""});
  let err = "", out = rows;
  if (filt && !str) err = "Filter error: <b>Wrong type</b>: 'pricing' is an object, but was expecting a string. Ask the model for string values.";
  else if (filt) out = rows.filter(r => r.p && r.c);
  $("#sheet").innerHTML = "<tr><th>Date</th><th>Service provider</th><th>Price</th></tr>" + (err ? "" : out.map(r => `<tr><td>${esc(r.d)}</td><td>${esc(r.p)}</td><td>${esc(r.c)}</td></tr>`).join(""));
  const junk = classified.filter((c, i) => c && EM[i][2] === 0).length;
  $("#runMsg").innerHTML = err || `${classified.filter(Boolean).length} of 8 classified as invoices${junk ? ` (<b>${junk} are junk</b>: weak prompt)` : ""}; <b>${out.length}</b> row(s) written${out.some(r => !r.p || !r.c) ? ", some with empty cells (no filter yet)" : ""}. ${good && str && filt ? "Clean sheet. Remaining fixes: uniform date format, one currency, read PDF attachments (Canva, Zoom)." : ""}`;
};
["#fxPrompt", "#fxString", "#fxFilter"].forEach(id => $(id).addEventListener("change", renderRun)); renderRun();

/* ---------- recap ---------- */
const RC = [
  ["01", "What are AI agents?", "01-What-Are-AI-Agents-Visual-Guide"], ["02", "Large language models", "02-Large-Language-Models-Visual-Guide"], ["03", "Tools and ReAct", "03-How-Agents-Work-ReAct-Visual-Guide"], ["04", "Framework landscape", "04-Agentic-Frameworks-Visual-Guide"], ["05", "smolagents + Langfuse", "05-Smolagents-Code-Agents-Visual-Guide"],
  ["06", "Multi-agent + browser", "06-Multi-Agent-and-Browser-Agents-Visual-Guide"], ["07", "Agentic RAG", "07-Agentic-RAG-LlamaIndex-Visual-Guide"], ["08", "LangGraph", "08-LangGraph-Visual-Guide"], ["09", "CrewAI", "09-CrewAI-Visual-Guide"], ["10", "n8n automation", "10-n8n-Workflow-Automation-Visual-Guide"]
];
$("#recapGrid").innerHTML = RC.map(([n, t, d]) => `<a href="../${d}/index.html"><b>${n}</b>${esc(t)}</a>`).join("");

/* ---------- interview ---------- */
const QA = [
  ["What is a workflow automation tool like n8n?", "A visual tool that connects apps via their APIs: a trigger starts a flow of nodes that fetch, transform and write data; LLM nodes add classification or extraction.", "Alternatives: Zapier, Make."],
  ["What kinds of triggers exist?", "Manual; schedule (cron); event-based: webhooks (app pushes to your URL) or polling (tool checks every N minutes).", ""],
  ["Webhook vs polling?", "Webhook: the source app calls you instantly when something happens. Polling: you repeatedly ask for changes, with delay and wasted calls; used when no webhook exists.", ""],
  ["Why ask the LLM for JSON?", "Downstream nodes (sheets, databases) need structured fields; JSON key-value output can be mapped to columns and validated.", "Ask for consistent types (e.g. strings)."],
  ["Why classify with an LLM after a keyword search?", "Keywords are cheap but imprecise (customer invoices, reminders match too); the LLM judges meaning on the narrowed set.", "Pre-filter cheaply, then use the LLM."],
  ["Why did classification results change between runs?", "LLM non-determinism plus a vague prompt. Use clear criteria, examples, temperature 0 and evaluation on labelled emails.", ""],
  ["What does the Filter node do?", "Keeps items that match its conditions and discards the rest; here: keep items whose price and provider are not empty.", ""],
  ["Execute vs activate?", "Execute runs the workflow once for testing; activating keeps it running on its trigger in production.", ""],
  ["Is this workflow an agent?", "Not really: the path is fixed and the LLM makes bounded decisions inside steps. It's an LLM-powered workflow; n8n also has an AI Agent node for tool-using agents.", ""],
  ["What are the privacy concerns?", "Email content is sent to an external LLM API. Self-host n8n, use a private LLM endpoint, send minimal fields, and control logs.", ""],
  ["When do you keep a human in the loop?", "For irreversible or sensitive actions (sending emails from your account, payments); approve via Slack/email before the action runs.", ""]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["n8n", "Visual, self-hostable workflow automation tool (\"node automation\")."],
  ["Workflow", "A chain of steps that moves and transforms data between apps."],
  ["Node", "One step in an n8n workflow."],
  ["Trigger node", "The node that starts a workflow."],
  ["Integration", "A built-in connection to an app's API."],
  ["API", "A way for programs to talk to an app."],
  ["Cron job", "A task scheduled by time."],
  ["Webhook", "A URL an app calls when an event happens."],
  ["Polling", "Checking for new data on a fixed interval."],
  ["Credential", "Stored login/API key n8n uses for an app."],
  ["Expression", "A parameter value computed per item, e.g. {{ $json.subject }}."],
  ["Item", "One record flowing through nodes (e.g. one email)."],
  ["Text Classifier", "n8n AI node that sorts text into categories with an LLM."],
  ["Message a model", "OpenAI node action: send a prompt, get a reply."],
  ["JSON", "Key-value text format for structured data."],
  ["Filter node", "Keeps items matching conditions."],
  ["Activate", "Turn a workflow on so its trigger runs continuously."],
  ["Human in the loop", "A person approves before an action proceeds."],
  ["Zapier", "Commercial workflow automation service."],
  ["Docker", "Tool to run apps (like n8n) in containers."],
  ["MCP", "Model Context Protocol: a standard for connecting tools/data to AI apps (not covered in this session)."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
