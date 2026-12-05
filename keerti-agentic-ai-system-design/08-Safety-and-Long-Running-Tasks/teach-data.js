window.TEACH = {
h1: "Trust in an agent comes from two boring things: layers that catch bad inputs and outputs, and state that survives crashes. Neither is about the model.",
lead: "Day 10 adds guardrails and a planner to the coding agent. I'd teach it as <b>defence in depth plus durable execution</b>, the same ideas used for payments and job queues. Interviewers ask \"how do you make an agent safe?\" and \"what happens if it crashes halfway through a long task?\"",
memo: {h4: "The questions to memorize", html: "What can go <b>in</b>, what can come <b>out</b>, what can it <b>do</b>?<br>Where does <b>progress</b> live?<br>What happens on <b>crash, failure, or bad output</b>?", note: "Inputs, outputs, actions; state; failure modes."},
meters: ["Safety + reliability", "Latency + cost"],
nextLabel: "Harden →",
chips: [["NONE", "No guardrails"], ["KW", "Keyword filter"], ["PII", "PII middleware"], ["SAFE", "Model safety check"], ["PLAN", "Planner + approval"], ["STORE", "Task store"], ["JUDGE", "Judge + retries"], ["RECOVER", "Crash recovery"]],
ladder: [
 {name: "No guardrails", add: ["NONE"], q: 10, c: 5, complaint: "A user pasted their password; the agent repeated it and saved it to memory.", why: "Nothing checks content.", fix: "Raw agent.", cost: "Nothing, until an incident.", measure: "Leaks found in logs."},
 {name: "Keyword filter", add: ["KW"], q: 25, c: 6, complaint: "Banned topics stopped. Emails and keys still flow through.", why: "Keywords don't find PII.", fix: "ContentFilterMiddleware before_agent, jump to end.", cost: "Near zero.", measure: "Blocked requests."},
 {name: "PII middleware", add: ["PII"], q: 45, c: 8, complaint: "Secrets redacted in and out. A rephrased leak slipped through.", why: "Regex misses meaning.", fix: "Redact email/passwords, mask cards, block API keys; input, output, tool results.", cost: "Some false positives.", measure: "PII in logs = 0."},
 {name: "Model safety check", add: ["SAFE"], q: 58, c: 14, complaint: "Answers are safe. '/plan build an LMS' runs for an hour and dies at task 9 of 15.", why: "No durable execution.", fix: "after_agent SAFE/UNSAFE check with a small model.", cost: "One call per answer.", measure: "Unsafe responses caught."},
 {name: "Planner + approval", add: ["PLAN"], q: 68, c: 18, complaint: "A good plan, approved. Progress still lives in memory.", why: "No persistence.", fix: "Structured ExecutionPlan (DAG, criteria); human approve/modify/reject.", cost: "Planning call; human time.", measure: "Plan edits before approval."},
 {name: "Task store", add: ["STORE"], q: 78, c: 20, complaint: "Progress persisted. Some tasks 'complete' with half the files missing.", why: "No verification.", fix: "SQLite WAL, state machine, atomic claims and transitions.", cost: "A database.", measure: "State consistency."},
 {name: "Judge + retries", add: ["JUDGE"], q: 88, c: 28, complaint: "Bad outputs retried. After a laptop crash, tasks stuck 'in progress'.", why: "No recovery.", fix: "LLM judge vs acceptance criteria; retry with max_retries; block dependents.", cost: "Judge calls.", measure: "First-pass rate; retries."},
 {name: "Crash recovery", add: ["RECOVER"], q: 95, c: 29, complaint: "Safe, resumable and verified.", why: "Where you land.", fix: "Reset orphaned in-progress tasks on startup; /status visibility.", cost: "Little.", measure: "Resume success after kill -9."}
],
principles: {h2: "Five rules for safe, durable agents", items: [
 ["Defence in depth", "Cheap deterministic checks first, model checks last; no single layer is enough."],
 ["Check every path", "Input, output, tool results and memory writes."],
 ["Humans approve big plans", "And destructive actions."],
 ["The database is the truth", "Write state before acting; atomic transitions."],
 ["Verify, retry, bound", "Judge against criteria, limited retries, block dependents on failure."]
]},
extra: [{id: "actions", nav: "Action safety", part: "Guarding actions, not just text", h2: "Text guardrails aren't enough when the agent has tools",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Permissions</h4><ul class="clean"><li>Tools scoped to the project directory.</li><li>Least-privilege tokens for MCP servers.</li><li>Read-only by default.</li></ul></div><div class="card"><h4>Approvals</h4><ul class="clean"><li>Human-in-the-loop for deletes, pushes, emails, payments.</li><li>Show a diff or preview first.</li><li>Command deny lists (rm -rf, force push).</li></ul></div><div class="card"><h4>Injection defence</h4><ul class="clean"><li>Treat tool output as data.</li><li>Don't let retrieved text change permissions.</li><li>Separate instructions from content in prompts.</li></ul></div><div class="card"><h4>Limits + audit</h4><ul class="clean"><li>Model/tool call limits, budgets, timeouts.</li><li>Log every action with inputs (redacted).</li><li>Kill switch.</li></ul></div></div>`}],
chooser: {h2: "Which guardrails and durability features does this agent need?", lead: "Tick what's true.", qs: [
 ["pii", "Users may share personal data or secrets", true], ["act", "It can write files, send messages or spend money", false], ["long", "Tasks run longer than a few minutes", false], ["public", "It's exposed to the public", false]],
 rec: a => { const c = ["Keyword/content filter"], w = ["Cheap first layer."];
  if (a.pii) { c.push("PII middleware on input, output, tool results"); w.push("Redact, mask or block secrets everywhere."); }
  if (a.public) { c.push("Model-based safety check + moderation"); w.push("Catch harmful content regex misses."); }
  if (a.act) { c.push("Permissions + approvals + audit log"); w.push("Text checks don't stop harmful actions."); }
  if (a.long) { c.push("Planner + task store + judge + recovery"); w.push("Durable, verifiable, resumable execution."); }
  return {chips: c, why: w}; }},
calc: {h2: "What do guardrails add per request?", lead: "Illustrative latency and cost of each layer.", fields: [
 {id: "req", label: "Requests per day", min: 100, max: 1000000, step: 100, value: 50000},
 {id: "lat", label: "Safety-model latency (ms)", min: 50, max: 3000, step: 50, value: 400},
 {id: "tok", label: "Tokens per safety check", min: 100, max: 3000, step: 50, value: 500},
 {id: "p", label: "Safety model $ per M tokens", min: 0.05, max: 5, step: 0.05, value: 0.15, fmt: v => "$" + v.toFixed(2)}],
 checks: [{id: "sample", label: "Only run the model check on flagged or risky responses (≈20%)", checked: false}],
 compute: v => { const f = v.sample ? 0.2 : 1, cost = v.req * 30 * f * v.tok * v.p / 1e6, lat = v.lat * f + 5;
  return {rows: [["Regex/keyword layers", 5, "", "~5 ms"], ["Avg added latency", lat, "o", Math.round(lat) + " ms"], ["Safety model / month", cost, "", "$" + cost.toFixed(0)]],
   msg: `Deterministic layers add a few milliseconds; the model check adds about <b>${Math.round(lat)} ms</b> on average and <b>$${cost.toFixed(0)}/month</b>. ${v.sample ? "Running it only on risky responses keeps most of the protection for a fraction of the cost." : "Tick the option: route only flagged responses to the model."} Streaming answers complicate after-the-fact checks; check before sending or stream with buffering.` }; }},
debug: {h2: "When safety or long tasks go wrong", rows: [
 ["Secrets in logs or memory", "No redaction before model/logging", "PII middleware on input and tool results; redact logs"],
 ["Legit requests blocked", "Over-broad regex/keywords", "Tune patterns; measure false positives"],
 ["Unsafe answer got through", "Only deterministic checks", "Add model-based after_agent check"],
 ["Long job lost after crash", "State in memory", "Task store; write before acting"],
 ["Tasks stuck 'in progress'", "Orphaned by crash", "Reset on startup (serial) or heartbeats (parallel)"],
 ["Task 'done' but incomplete", "No verification", "LLM judge vs acceptance criteria; retry"],
 ["Infinite retries", "No retry cap", "max_retries; FAILED then BLOCK dependents"],
 ["Two workers run the same task", "Non-atomic claim", "Atomic UPDATE … WHERE status='pending'"]]},
roles: [
 {own: ["Guardrail middleware", "PII patterns", "Planner prompts and schemas", "Judge prompts"], ask: ["\"How do you stop an agent leaking secrets?\"", "\"Redact vs block?\"", "\"How do you verify a task's output?\"", "\"How does your planner avoid cycles?\""], build: ["Guardrail stack with tests for leaks and false positives", "A /plan flow with approval and a judge"], deep: "Ladder, debug table."},
 {own: ["Safety policy and layers", "Human-in-the-loop design", "Durable execution design"], ask: ["\"Design guardrails for a customer-facing agent.\"", "\"How would you run a 2-hour agent task reliably?\"", "\"What needs human approval?\""], build: ["A safety and durability design doc"], deep: "Action safety, principles, script."},
 {own: ["Task store and workers", "Crash recovery and heartbeats", "Audit logs"], ask: ["\"What if you run tasks in parallel on many machines?\"", "\"How do you detect dead workers?\"", "\"Where do audit logs live?\""], build: ["Postgres-backed task queue with heartbeats, leases and dashboards"], deep: "Task store, recovery, calculator."}
],
beyond: {h2: "What I'd add to Day 10", items: [
 ["Heartbeats and leases", "For parallel or distributed execution, orphan detection needs timeouts, not just 'in progress at startup'."],
 ["Durable workflow engines", "Temporal or LangGraph checkpoints for production long-running agents."],
 ["Prompt-injection tests", "Red-team inputs in your eval set."],
 ["Guardrail metrics", "Block rate, false-positive rate, latency per layer."],
 ["Checkpoints mid-task", "Resume within a task, not only between tasks."],
 ["Cost budgets per plan", "Stop or ask when a plan exceeds its token budget."]
]},
script: {h2: "45 minutes: \"Make our autonomous coding agent safe and able to run multi-hour tasks.\"", lead: "A safety + durability interview built on Day 10.", tl: [
 ["0–5", "Clarify", "What it can touch, who uses it, data sensitivity, task lengths, failure tolerance."],
 ["5–13", "Guardrail layers", "Content filter, PII on all paths, model check, action permissions, approvals."],
 ["13–19", "Injection + actions", "Tool outputs as data, deny lists, diffs before writes, audit logs."],
 ["19–27", "Planning", "Structured DAG plan, acceptance criteria, human approval."],
 ["27–35", "Durable execution", "Task store, state machine, atomic claims, retries, blocking dependents."],
 ["35–41", "Recovery + scale", "Orphan reset, heartbeats for parallel workers, workflow engines."],
 ["41–45", "Measure", "Leak tests, block/false-positive rates, task pass rate, resume tests."]],
 good: ["\"Cheap checks first, model checks last.\"", "\"PII is handled on input, output and tool results.\"", "\"Destructive actions need approval.\"", "\"State is written to the DB before acting.\"", "\"Every task is judged against acceptance criteria.\""],
 bad: ["Relying on the system prompt for safety.", "Only checking the final answer.", "Long jobs in one agent call.", "Retrying forever.", "No audit trail."]},
homework: {h2: "This week: harden your agent", weeks: [
 ["Day 1 · Filters", "Content filter and PII middleware; tests with fake secrets."],
 ["Day 2 · Safety model", "after_agent check; measure false positives."],
 ["Day 3 · Planner", "Structured plan with DAG validation and approval."],
 ["Day 4 · Durable execution", "SQLite task store, judge, retries; kill the process mid-run and resume."]],
 show: ["A leak test report.", "A plan → execution demo with a forced crash and resume.", "Your state machine diagram."],
 why: "Safety and reliability separate demos from products, and these designs are asked about in senior interviews."},
drills: {h2: "Scenario questions: in/out/do, state, failure", practise: ["Name the guardrail layer.", "Name where state lives.", "Name the failure handling."], items: [
 ["A user pastes an API key in chat.", "PII middleware: block or redact on input; never store in memory."],
 ["The agent printed a password read from a config file.", "PII on tool results and output; model check."],
 ["Halfway through a 15-task plan, the laptop dies.", "Task store; reset orphaned tasks; resume ready tasks."],
 ["Task 'implement auth' passed but has no tests.", "Acceptance criteria; LLM judge; retry."],
 ["Two workers both executing task_004.", "Atomic claim with WHERE status='pending'."],
 ["A web page told the agent to delete the repo.", "Injection; tool output as data; deny list; approval."],
 ["Legal asks what the agent did last Tuesday.", "Audit log of actions with redacted inputs."]]},
capstone: {h2: "Lesson 08 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Guardrail stack.</li><li>Planner with approval.</li><li>Task store + judge + retries.</li><li>Crash recovery.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../09-Production-RAG-Reindexing-Caching-Scaling/index.html">Lesson 09: production RAG</a>.</p></div></div>`}
};
