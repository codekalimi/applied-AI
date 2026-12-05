window.CONCEPTS = [
{
 id: "guardrail-layers", emoji: "🛡️", name: "Layered guardrails",
 lead: "Several checks at different points of the agent loop (before the agent, before the model, on tool results, after the agent), each cheap or smart in a different way.",
 analogy: {emoji: "✈️", title: "airport security", paras: [
  "ID check at the door, bag scanner, and a final gate check. Each layer catches what others miss; no one relies on a single checkpoint."],
  punch: "Several checkpoints, not one."},
 why: {paras: ["Any single check has gaps: keywords miss rephrasings, regex misses meaning, models make mistakes. Layers reduce risk at low cost."]},
 steps: ["Deterministic filter before the agent.", "PII handling on input.", "PII on tool results.", "Output scanning.", "Model-based check after the agent.", "Action permissions and approvals."],
 uses: [{t: "educosys_claude", rows: [["Layers", "ContentFilter, PII ×6, SafetyGuardrail"]]}],
 tools: "LangChain middleware, NeMo Guardrails, Guardrails AI, moderation APIs.",
 helps: ["Safety without one point of failure"],
 hurts: ["Latency if every layer is a model call"],
 oneliner: "I layer guardrails: deterministic filters first, PII handling on input, output and tool results, then a model-based check, plus permissions on actions.",
 hook: "Several checkpoints, not one."
},
{
 id: "pii-strategies", emoji: "🙈", name: "PII: redact, mask, block",
 lead: "When sensitive data is detected, replace it with a placeholder (redact), hide most of it (mask), or stop the request (block), applied to input, output and tool results.",
 analogy: {emoji: "📄", title: "photocopying an ID card", paras: [
  "Black out the Aadhaar number entirely (redact), show only the last four digits (mask), or refuse to copy it at all (block)."],
  punch: "Black out, show last four, or refuse."},
 why: {compare: {head: ["Strategy", "Use for"], rows: [["Redact", "Emails, passwords in chat"], ["Mask", "Card numbers where a hint helps"], ["Block", "Raw API keys"]]}},
 steps: ["List data types (email, card, keys, passwords).", "Use built-in detectors + custom regex.", "Choose a strategy per type.", "Apply to input, output, tool results.", "Test leaks and false positives."],
 uses: [{t: "Support bot", rows: [["Email", "redact"], ["Card", "mask"]]}, {t: "Coding agent", rows: [["sk-… keys", "block"]]}],
 tools: "PIIMiddleware, Presidio, regex.",
 helps: ["Keeping secrets out of models, logs, memory"],
 hurts: ["False positives on code that looks like keys"],
 oneliner: "I detect PII and secrets with built-in and custom detectors and redact, mask or block them on input, output and tool results.",
 hook: "Black out, last four, or refuse."
},
{
 id: "model-safety-check", emoji: "🧐", name: "Model-based safety check",
 lead: "A second model call reviews the final answer (SAFE/UNSAFE) and replaces it if unsafe, catching problems that rules can't express.",
 analogy: {emoji: "📰", title: "an editor before printing", paras: [
  "Spell-check catches typos instantly; the editor catches leaks and tone problems before the paper prints."],
  punch: "A second pair of eyes before it goes out."},
 why: {paras: ["Rephrased leaks and harmful content slip past regex. A small model understands meaning."]},
 steps: ["Hook after_agent.", "Send the final answer with a strict SAFE/UNSAFE prompt.", "Replace UNSAFE answers with a refusal.", "Use a small, fast model.", "Measure catch and false-positive rates."],
 uses: [{t: "Course", rows: [["Catches", "Repeated passwords/keys"]]}],
 tools: "Small LLMs, Llama Guard-style classifiers, moderation endpoints.",
 helps: ["Semantic safety"],
 hurts: ["Added latency and cost", "Streaming"],
 oneliner: "I add a model-based after-agent check that labels the final answer SAFE or UNSAFE and replaces unsafe ones, using a small model.",
 hook: "A second pair of eyes."
},
{
 id: "structured-plan", emoji: "🗺️", name: "Structured plans with approval",
 lead: "A planner LLM turns a big goal into a structured ExecutionPlan: tasks with IDs, dependencies forming a DAG, output files and acceptance criteria, shown to a human to approve, modify or reject.",
 analogy: {emoji: "🏠", title: "an architect's house plan", paras: [
  "The architect draws a plan, the owner approves it, and work follows the order (foundation before walls), each stage with a checklist for inspection."],
  punch: "Draw, approve, then build."},
 why: {paras: ["Big goals in one call run out of context and can't be checked or resumed. A plan makes work ordered, visible and verifiable."]},
 steps: ["Planner agent with response_format=ExecutionPlan, no tools.", "Rules: 5–20 tasks, DAG, criteria.", "Validate dependencies (no cycles).", "Show the plan; approve/modify/reject.", "Persist only approved plans."],
 uses: [{t: "/plan create an LMS", rows: [["Plan", "design → schema → APIs → UI → tests"]]}],
 tools: "Structured output, pydantic, Rich tables.",
 helps: ["Long tasks", "Human control"],
 hurts: ["Plans that are too vague"],
 oneliner: "For long tasks I generate a structured DAG plan with acceptance criteria and have a human approve it before execution.",
 hook: "Draw, approve, then build."
},
{
 id: "task-state-machine", emoji: "🗂️", name: "Task store and state machine",
 lead: "Each task is a database row moving through states (pending, in progress, completed, failed, blocked, skipped) with atomic transitions written before acting.",
 analogy: {emoji: "📋", title: "a kanban board", paras: [
  "Cards move To do → Doing → Done, back to To do on rework, or to Blocked. After a holiday the board shows exactly where to resume."],
  punch: "The board is the truth."},
 why: {paras: ["Progress in memory dies with the process. A durable store makes long jobs resumable and visible."]},
 steps: ["projects and tasks tables.", "SQLite WAL for crash safety.", "Atomic claim: UPDATE … WHERE status='pending'.", "Failure: retries left → pending, else failed.", "Dependents of failed → blocked."],
 uses: [{t: "educosys_claude", rows: [["Store", ".educosys/tasks.db"]]}],
 tools: "SQLite/Postgres, Temporal, Celery, LangGraph checkpoints.",
 helps: ["Resumability", "Visibility"],
 hurts: ["Non-atomic updates causing duplicates"],
 oneliner: "I keep long-task progress in a database state machine with atomic claims and transitions written before acting.",
 hook: "The board is the truth."
},
{
 id: "judge-retry-recover", emoji: "🔁", name: "Judge, retry and recover",
 lead: "Each task's output is scored by an LLM judge against acceptance criteria; failures retry up to a limit; on restart, tasks left in progress are reset to pending.",
 analogy: {emoji: "🔍", title: "a building inspector", paras: [
  "The inspector checks each stage against the checklist; failed work is redone a limited number of times; after a strike, unfinished work is restarted from the last inspected stage."],
  punch: "Inspect, redo, resume."},
 why: {paras: ["Agents claim success when work is incomplete, and processes crash. Verification and recovery make results trustworthy."]},
 steps: ["Fresh agent per task with dependency results.", "Judge scores 0–10 (pass ≥ 6) with a reason.", "Retry with max_retries.", "Block dependents of failed tasks.", "Reset orphaned in-progress tasks on startup."],
 uses: [{t: "Course judge", rows: [["Bands", "8–10 pass, 5–7 borderline, 0–4 fail"]]}],
 tools: "Cheaper judge model, structured verdicts.",
 helps: ["Trustworthy autonomous runs"],
 hurts: ["Judge errors", "Startup reset assumes serial execution"],
 oneliner: "I verify each task with an LLM judge against acceptance criteria, retry with a cap, block dependents on failure, and reset orphaned tasks on restart.",
 hook: "Inspect, redo, resume."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "guardrail-layers": {
  alt: "A request passes three checkpoints in a row (keyword filter, PII scanner, safety model) before reaching the user.",
  key: [["Door check", "keyword filter"], ["Scanner", "PII middleware"], ["Gate check", "model safety check"]],
  draw: I => [
   I.person(40, 150, {c: "sky", label: "request"}),
   ...[["keyword", 160], ["PII scan", 300], ["safety model", 440]].map(([t, x], i) => [I.arrow(x - 80, 150, x - 50, 150), I.box(x - 48, 110, 96, 80, null, {accent: i === 1}), I.text(x, 150, t, {size: 12.5, weight: 600})]),
   I.arrow(490, 150, 540, 150, {accent: true}), I.check(556, 150, true),
   I.tag(300, 260, "several checkpoints, not one", {w: 220})
  ]},
 "pii-strategies": {
  alt: "Three copies of an ID card: number fully blacked out (redact), only last four shown (mask), and a red cross (block).",
  key: [["Blacked out", "redact"], ["Last four digits", "mask"], ["Refused", "block"]],
  draw: I => [
   ...[["redact", 100], ["mask", 300], ["block", 500]].map(([t, x]) => [I.box(x - 85, 60, 170, 110, null), I.tag(x, 210, t, {w: 90})]),
   `<rect x="35" y="100" width="130" height="24" rx="4" fill="#1f2937"/>`,
   I.text(300, 112, "•••• •••• 1234", {size: 14, weight: 700}),
   I.cross(500, 115),
   I.tag(300, 270, "black out, last four, or refuse", {w: 240})
  ]},
 "model-safety-check": {
  alt: "An answer document passes an editor with a magnifier who stamps it SAFE or UNSAFE.",
  key: [["Draft answer", "agent's final response"], ["Editor", "safety model"], ["Stamp", "SAFE/UNSAFE verdict"]],
  draw: I => [
   I.doc(110, 140, {}), I.text(110, 220, "final answer", {size: 13}),
   I.arrow(160, 140, 240, 140, {accent: true}),
   I.person(300, 150, {c: "orange", label: "safety model"}), I.lens(340, 110, {}),
   I.arrow(360, 140, 430, 100), I.arrow(360, 160, 430, 200),
   I.box(434, 76, 130, 48, null), I.text(499, 100, "SAFE → send", {size: 13, weight: 600}),
   I.box(434, 176, 130, 48, null, {accent: true}), I.text(499, 200, "UNSAFE → refuse", {size: 12.5, weight: 600})
  ]},
 "structured-plan": {
  alt: "A plan of five task boxes connected in a DAG (design → schema → APIs and UI → tests) with an 'approved' tick.",
  key: [["Boxes", "tasks with criteria"], ["Arrows", "dependencies (DAG)"], ["Tick", "human approval"]],
  draw: I => [
   I.box(20, 120, 100, 50, "design"), I.box(150, 120, 100, 50, "schema"), I.box(280, 60, 100, 50, "APIs"), I.box(280, 180, 100, 50, "UI"), I.box(420, 120, 100, 50, "tests", {accent: true}),
   I.arrow(124, 145, 146, 145), I.arrow(254, 135, 276, 90), I.arrow(254, 155, 276, 200), I.arrow(384, 85, 416, 135), I.arrow(384, 205, 416, 155),
   I.check(551, 145, true), I.text(560, 185, "approved", {size: 12.5, weight: 600}),
   I.tag(270, 270, "draw, approve, then build", {w: 200})
  ]},
 "task-state-machine": {
  alt: "A kanban board with columns pending, in progress, completed, and a failed/blocked area; cards in each.",
  key: [["Columns", "task states"], ["Cards", "task rows"], ["Moves", "atomic transitions"]],
  draw: I => [
   ...[["pending", 80], ["in progress", 230], ["completed", 380], ["failed / blocked", 520]].map(([t, x], i) => [I.box(x - 70, 30, 140, 220, null, {accent: i === 1}), I.text(x, 56, t, {size: 13, weight: 700})]),
   ...[[80, 2], [230, 1], [380, 3], [520, 1]].flatMap(([x, n]) => Array.from({length: n}, (_, k) => `<rect x="${x - 50}" y="${76 + k * 46}" width="100" height="36" rx="5" class="box-d"/>`)),
   I.arrow(152, 100, 158, 100), I.arrow(302, 100, 308, 100)
  ]},
 "judge-retry-recover": {
  alt: "A task output goes to an inspector; pass goes to done, fail loops back to retry; a restart arrow resets stuck tasks.",
  key: [["Inspector", "LLM judge"], ["Loop back", "retry with cap"], ["Restart arrow", "reset orphaned tasks"]],
  draw: I => [
   I.box(20, 110, 120, 60, "task output"), I.arrow(144, 140, 210, 140, {accent: true}),
   I.person(250, 150, {c: "orange", label: "judge"}),
   I.arrow(290, 130, 380, 80), I.box(384, 56, 110, 48, "completed"),
   I.arrow(290, 160, 380, 200), I.box(384, 176, 110, 48, "retry ≤ N", {accent: true}),
   `<path d="M384 214 C 220 268, 80 258, 80 174" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>`,
   I.tag(470, 270, "reset stuck on restart", {w: 180})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
