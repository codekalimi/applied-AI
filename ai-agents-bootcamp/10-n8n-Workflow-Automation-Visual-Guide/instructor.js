{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["DEMO","Manual demo flow"],["PROMPT","Precise prompts + schema"],["DEDUPE","Idempotency (message ID)"],["ATTACH","Read attachments"],["ERR","Error workflow + retries"],["PRIV","Privacy controls"],["EVAL","Accuracy + review queue"],["MON","Monitoring + cost"]];
const L = [
 {name: "The lecture's demo", add: ["DEMO"], q: 20, c: 10, complaint: "4 invoices one run, 7 the next; empty cells everywhere.",
  why: "Vague classification prompt and free-form extraction.", fix: "Manual trigger → Gmail get many → Text Classifier (gpt-4o) → Message a model (JSON) → Filter → Sheets append.", cost: "An afternoon.", measure: "Does the sheet fill at all?"},
 {name: "Precise prompts + schema", add: ["PROMPT"], q: 34, c: 16, complaint: "Clean rows, but running it twice doubles every invoice.",
  why: "Nothing remembers what was already processed.", fix: "Clear criteria with examples, temperature 0; Structured Output Parser with a schema (provider, amount number, currency, date YYYY-MM-DD, invoice_no).", cost: "Prompt and schema work.", measure: "Classification precision/recall on 40 labelled emails."},
 {name: "Idempotency", add: ["DEDUPE"], q: 46, c: 22, complaint: "No duplicates, but Canva and Zoom rows have no price: the price is in the PDF.",
  why: "Only the email snippet is read.", fix: "Add a Gmail label \"invoice-processed\" after writing; skip labelled emails; sheet column for message ID and invoice number with a lookup before append.", cost: "A couple of nodes.", measure: "Zero duplicate rows across reruns."},
 {name: "Read attachments", add: ["ATTACH"], q: 60, c: 34, complaint: "More complete, but one night the OpenAI node failed and 30 invoices silently vanished.",
  why: "No error handling or alerts.", fix: "Download attachments; Extract From File (PDF) or send to a vision model; prefer attachment data over snippet.", cost: "More tokens; parsing edge cases.", measure: "% rows with all fields filled."},
 {name: "Error workflow + retries", add: ["ERR"], q: 70, c: 42, complaint: "Reliable now. Then finance asks: are vendor bank details being sent to OpenAI?",
  why: "No data-handling policy.", fix: "Retry on fail with backoff; continue-on-fail routes failures to a \"needs attention\" sheet; an Error Workflow posts to Slack with the execution link.", cost: "Alert fatigue if noisy.", measure: "Silent failures = 0."},
 {name: "Privacy controls", add: ["PRIV"], q: 80, c: 54, complaint: "Compliant, but nobody knows how accurate extraction is week to week.",
  why: "No ongoing evaluation.", fix: "Self-host n8n or use a private LLM endpoint; send only needed fields; redact account numbers; restrict credentials; set execution-data retention.", cost: "Infra ownership.", measure: "Data-flow diagram approved by security."},
 {name: "Accuracy + review queue", add: ["EVAL"], q: 90, c: 62, complaint: "Accurate and reviewed. Last gap: is it still running, and what does it cost?",
  why: "No monitoring.", fix: "Low-confidence or invalid items go to a human review sheet/Slack approval; monthly sample audit vs ground truth.", cost: "Reviewer minutes.", measure: "Straight-through rate; field accuracy."},
 {name: "Monitoring + cost", add: ["MON"], q: 96, c: 68, complaint: "It runs daily, alerts on failure, and costs a known amount per invoice.",
  why: "Where you land.", fix: "Execution dashboards, daily heartbeat check, token/cost logging per run, cheaper model for classification.", cost: "Small.", measure: "Uptime; cost per invoice; time saved per month."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">R${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Rung ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". The next problem:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we did</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it's not enough</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Rung ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we did</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you'd measure it</h4><p>${esc(l.measure)}</p><h4>The next problem</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["apps", "The job is mostly moving data between SaaS apps (Gmail, Sheets, Slack, CRM)", true],
 ["fixed", "The steps are known in advance", true],
 ["selfhost", "Data must stay on your own infrastructure", false],
 ["complex", "Needs complex logic, tests, versioning, or custom libraries", false],
 ["open", "The path depends on open-ended reasoning (research, multi-step tool use)", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.apps && a.fixed && !a.complex) { chips.push(a.selfhost ? "Self-hosted n8n" : "n8n (or Zapier)"); why.push("App-to-app with known steps is exactly what visual automation tools are for; LLM nodes only where judgement is needed."); }
  if (a.complex) { chips.push("Code (Python service)"); why.push("Complex logic, tests and versioning are easier in code; n8n can still trigger it via webhook."); }
  if (a.open) { chips.push(a.complex ? "LangGraph agent" : "n8n AI Agent node"); why.push("Open-ended paths need an agent loop with tools; keep it bounded and traced."); }
  if (a.selfhost && !chips.some(c => c.includes("Self-hosted"))) why.push("Self-host the orchestrator and use a private LLM endpoint.");
  if (!chips.length) { chips.push("Start with a script or n8n"); why.push("Nothing here demands an agent: keep it simple."); }
  chips.push("Idempotent writes");
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- cost calculator ---------- */
const ids = ["e", "f", "i", "c", "x"];
const BIG = 5, SMALL = 0.3;
const renderCalc = () => {
  const v = Object.fromEntries(ids.map(k => [k, +$("#" + k).value])); ids.forEach(k => $("#" + k + "V").textContent = v[k]);
  const sm = $("#small").checked, cp = sm ? SMALL : BIG;
  const day = (classified, extract) => (classified * v.c * cp + extract * v.x * BIG) / 1e6;
  const passed = v.e * v.f / 100, inv = passed * v.i / 100;
  const noFilter = day(v.e, v.e * v.i / 100 * v.f / 100) * 30, withFilter = day(passed, inv) * 30;
  const mx = Math.max(noFilter, withFilter, 0.01);
  const row = (n, val, cl) => `<div class="ctxrow"><span>${n}</span><div class="t"><i class="${cl}" style="width:${val / mx * 100}%"></i></div><span class="v">$${val.toFixed(2)}/mo</span></div>`;
  $("#cOut").innerHTML = row("LLM on every email", noFilter, "o") + row("Keyword filter first", withFilter, "");
  $("#cMsg").innerHTML = `${v.e.toLocaleString()} emails/day → ${Math.round(passed)} pass the cheap filter → ~${Math.round(inv)} invoices extracted. Classifying every email costs <b>$${noFilter.toFixed(2)}</b>/month; filtering first costs <b>$${withFilter.toFixed(2)}</b>${noFilter > 0 ? ` (${Math.round((1 - withFilter / noFilter) * 100)}% less)` : ""}. ${sm ? "A small model handles the yes/no classification well; keep the larger model for extraction." : "Tick the small-model option: classification rarely needs a large model."} Usually the bigger saving is in <b>time</b>: hours of manual data entry per month.`;
};
ids.forEach(k => $("#" + k).addEventListener("input", renderCalc)); $("#small").addEventListener("change", renderCalc); renderCalc();

/* ---------- pitfalls ---------- */
const DBG = [
 ["Same invoice appears twice in the sheet", "Rerun or restart re-reads old emails", "Processed label; message-ID column + lookup before append"],
 ["Filter kept the junk, dropped the good rows", "Condition inverted (Filter keeps matches)", "Express what to keep: \"is not empty\" with AND; test with known items"],
 ["\"Wrong type: object, expecting string\"", "LLM returned a nested object or number", "Structured Output Parser / schema; ask for string values; convert types in a Set node"],
 ["Price missing for many vendors", "Price is only in the PDF attachment", "Download attachment → Extract From File / vision model"],
 ["Workflow works when executed, never runs on its own", "Not activated (execute ≠ activate)", "Toggle Active; check the trigger's polling interval"],
 ["Gmail search returns odd results", "Lowercase \"or\" treated as a word", "Use OR in caps or {a b}; test the query in Gmail first"],
 ["Silent gaps after an API outage", "No error handling", "Retry on fail, continue-on-fail branch, Error Workflow with alerts"],
 ["Monthly bill surprise", "LLM called on every email; workflows left active", "Pre-filter, small model for classification, deactivate experiments, log tokens"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Building workflows with LLM steps", "Prompt + schema design for extraction", "Dedupe and error handling", "Accuracy measurement"],
  ask: ["\"Walk me through an LLM workflow you built.\"", "\"How do you stop duplicates?\"", "\"How do you get reliable JSON from an LLM?\"", "\"How accurate is it, and how do you know?\""],
  build: ["The invoice workflow with attachments, dedupe, review queue and a labelled eval", "A small MCP server used by an AI client"],
  deep: "The ladder, pitfalls, calculator."},
 {own: ["Workflow vs agent vs code decisions", "Data flows and privacy", "Human approval points", "MCP/tool strategy across teams"],
  ask: ["\"Automate accounts payable.\"", "\"When would you not use n8n?\"", "\"How would you standardise tools across agent apps?\"", "\"What data leaves the company?\""],
  build: ["A design doc for AP automation with a data-flow diagram", "A tool-standardisation proposal using MCP"],
  deep: "Decision tool, MCP primer, interview script."},
 {own: ["Self-hosting n8n (queue mode, workers, Postgres)", "Secrets and credentials", "Private LLM endpoints", "Monitoring and backups"],
  ask: ["\"Self-host n8n for 50 workflows with HA.\"", "\"Where do credentials live?\"", "\"Host an MCP server securely.\"", "\"How do you monitor scheduled automations?\""],
  build: ["n8n in Docker with Postgres and queue mode", "An MCP server behind auth with audit logs"],
  deep: "Self-hosting, secrets, monitoring."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Idempotency", "Design every write so running it twice has the same effect as once: unique keys, upserts, processed flags."],
 ["Structured output parsers", "n8n's AI nodes can enforce a JSON schema on the model's output, which beats asking nicely in the prompt."],
 ["Error workflows", "A separate workflow that runs when any workflow fails: alert with the execution link, never fail silently."],
 ["Webhook security", "Verify signatures (e.g. Razorpay/Stripe signing secrets), use secret paths, and reject replays."],
 ["Queue mode and scaling", "Self-hosted n8n can run with Redis-backed queue mode and multiple workers for heavy loads; Postgres for persistence."],
 ["AI Agent node", "n8n's agent node (model + tools + memory) is lecture 4's demo: use it for open-ended steps inside a fixed workflow."],
 ["MCP in n8n", "n8n can act as an MCP client (call MCP tools) and expose workflows as MCP servers, so agents elsewhere can trigger them."],
 ["Execution data and retention", "n8n stores inputs/outputs of runs: useful for debugging, risky for PII. Set retention and pruning."],
 ["Version control", "Export workflows as JSON into git; use environments (dev/prod) and credentials per environment."],
 ["Measuring ROI", "Hours saved × cost of time, minus run costs: the number that gets automation projects approved."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "Invoice volume, formats (PDF, scanned), vendors, finance system (API?), approval rules, payment process, data sensitivity, current error rate."],
 ["5–12", "Ingestion", "Dedicated AP inbox; Gmail/IMAP trigger; dedupe by message ID; download attachments; store originals in a document store."],
 ["12–20", "Extraction", "PDF text extraction or a vision model → schema (vendor, invoice no, amount, currency, dates, line items, bank details) with validation and confidence."],
 ["20–27", "Matching + rules", "Match vendor to master data; check PO/amount rules in code; duplicate-invoice check (vendor + invoice no)."],
 ["27–34", "Approvals", "Under threshold + high confidence → queue for payment run; otherwise Slack/email approval to budget owner; bank-detail changes always need human verification (fraud risk)."],
 ["34–41", "Ops", "Error workflow and alerts; audit log; private LLM endpoint or redaction; dashboards: straight-through rate, accuracy, cycle time, cost per invoice."],
 ["41–45", "Wrap", "Rules and money stay in code; LLMs read documents; humans approve exceptions; every step is idempotent and audited."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Rebuild", "Build the lecture workflow in n8n (cloud trial or npx n8n). Label 40 emails yourself as invoice / not invoice."],
 ["Day 2 · Measure + fix", "Compute classification precision/recall; improve the prompt with criteria and examples; add a structured output parser."],
 ["Day 3 · Production habits", "Add the processed label + message-ID dedupe, attachment extraction, retry on fail and an error workflow to Slack/email."],
 ["Day 4 · MCP", "Write a tiny MCP server (e.g. add_invoice) with the Python SDK and call it from an MCP client; write up what you learned."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["After a server restart, last week's invoices were added again.", "No idempotency: add processed labels or a message-ID uniqueness check before append."],
 ["The workflow stopped for 3 days and nobody noticed.", "Error workflow + alerting, plus a daily heartbeat check that expects at least one run."],
 ["Finance wants vendor bank details extracted automatically.", "Possible, but bank-detail changes are a fraud vector: always human-verify, redact in logs, consider a private model."],
 ["Classification accuracy is 85%. Is that good enough?", "Depends on cost of errors: route low-confidence items to review; measure precision vs recall for what matters (missing invoices vs junk rows)."],
 ["A teammate wants an AI Agent node to \"handle all email\".", "Too open-ended: start with a fixed workflow for known cases, add an agent only for a well-scoped step, with tools limited and actions approved."],
 ["The same tool (CRM lookup) is implemented in three agent apps.", "Expose it once as an MCP server (or internal API) and reuse it; one place for auth and audit."],
 ["Monthly OpenAI bill doubled after adding a Gmail trigger.", "Every new email hits the LLM: pre-filter by sender/keywords, small model for classification, check active workflows."],
 ["Legal asks what data the automation stores.", "Execution data in n8n (set retention/pruning), the sheet, LLM provider logs: document and minimise each."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
