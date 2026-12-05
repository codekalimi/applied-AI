window.NOTES = {
brand: "Lesson 08 · Safety + long tasks",
footer: "A visual explanation of Day 10 (and the planning part of Day 9) of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recordings, the whiteboard and the Guardrails and Long-Running Tasks sections of the 'Educosys Claude Capstone Project' document.",
hero: {
 h1: "An agent you let loose needs two things: guardrails that stop bad inputs and outputs, and a plan it can resume when a long job crashes halfway. Day 10 adds both to educosys_claude.",
 lead: "<b>Guardrails</b> are layers of middleware around the agent: a deterministic <b>content filter</b> before it runs, <b>PII middleware</b> that redacts, masks or blocks emails, cards, API keys and passwords in input, output and tool results, and a <b>model-based safety check</b> after the final answer. <b>Long-running tasks</b> turn a big goal (\"/plan create an LMS\") into a structured <b>plan</b> of 5–20 tasks with dependencies, which a human <b>approves</b>, stored in a <b>SQLite task store</b> with a state machine, executed by an <b>orchestrator</b> that runs ready tasks, judges each result with an <b>LLM judge</b>, retries failures, and <b>recovers</b> after a crash.",
 three: "Put cheap deterministic checks first, PII handling on every path in and out, and a model-based check at the end. For long jobs, never keep progress only in memory: plan into explicit tasks with dependencies and acceptance criteria, get human approval, write every state change to a database before acting, verify each task, retry with limits, and reset orphaned tasks on restart.",
 stations: [["why", "Why safety", "Agents act"], ["layers", "Guardrail layers", "Before, during, after", 1], ["pii", "PII middleware", "Redact, mask, block"], ["model", "Model-based check", "Second opinion"], ["longrun", "Why plans", "Long tasks fail"], ["plan", "Planner + approval", "Structured plan", 1], ["store", "Task store", "State machine in SQLite", 1], ["exec", "Execute, judge, recover", "Orchestrator loop"]]
},
sections: [
{id: "live", nav: "From the class", part: "From the live class", h2: "Clarifications from the Day 10 session",
 html: `<div class="grid2">
 <div class="card"><h4>Human in the loop</h4><p>Before guardrails, Day 10 covered human-in-the-loop middleware: for chosen tools the agent <b>interrupts</b> before running them and waits for a decision. Each tool can allow different decisions, e.g. approve/reject for delete, approve/edit/reject for writing a file.</p></div>
 <div class="card"><h4>Resuming needs memory</h4><p>After the interrupt, the agent is called again with the human's decisions. That only works with a checkpointer: "memory is important here, because based on this decision the next flow is happening." Asking to delete a file showed only approve/reject, as configured.</p></div>
 <div class="card"><h4>Masking in action</h4><p>With the credit-card PII middleware set to mask, the model replied about "the masked card that you provided": it never saw the real number. The traces show each middleware call in order.</p></div>
 <div class="card"><h4>Deterministic first</h4><p>The content filter blocks words like hack, exploit, malware and ransomware: "how to hack prod DB" never reaches the model. That's a deterministic guardrail; the model-based check is the second layer.</p></div>
 <div class="card"><h4>A new layer in the capstone</h4><p>Planning got its own module beside agent, context, LLM, MCP and memory: an orchestrator, a task store and a planner. The plan included risks (e.g. browser compatibility) and each task a type (design, implementation, testing, review, integration) and status.</p></div>
 <div class="card"><h4>Tools limit what a task can do</h4><p>When a task asked for a review file in a folder the agent couldn't inspect, it failed: "you do not have a proper tool here to check the files." Plans only work if the executor has the tools the tasks need.</p></div>
 </div>`},
{id: "why", nav: "Why safety", part: "Why agents need guardrails", h2: "A chatbot can say something wrong; an agent can do something wrong",
 html: `<div class="two"><div>
 <p>Once an agent has file, terminal, GitHub and browser tools (lessons 06–07), mistakes become actions: leaking a password into a log, emailing personal data, deleting files, following instructions planted in a web page. Guardrails catch these before, during and after the agent runs.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: airport security</h4><p>A quick ID check at the door (keyword filter), bag scanners that remove liquids (PII redaction), and a final check at the gate (model safety review). Several cheap layers, each catching what the others miss.</p></div>
 </div></div>`},
{id: "layers", nav: "Layers", part: "Guardrail layers as middleware", h2: "Each guardrail hooks into a point in the agent loop, and order matters",
 html: `<div data-w="layers"></div>`},
{id: "pii", nav: "PII", part: "PII middleware", h2: "Detect sensitive data and choose a strategy: redact, mask or block",
 html: `<div class="two"><div>
 <div class="term">PIIMiddleware("email", strategy="redact",
              apply_to_input=True, apply_to_output=True)
PIIMiddleware("credit_card", strategy="mask", ...)
PIIMiddleware("openai_api_key",
              detector=r"sk-[a-zA-Z0-9]{20,}",
              strategy="block", apply_to_input=True)
PIIMiddleware("password_share",
              detector=PASSWORD_SHARE_PATTERN,
              strategy="redact", ...)
PIIMiddleware("password_output",
              detector=PASSWORD_IN_RESPONSE_PATTERN,
              strategy="redact", apply_to_output=True,
              apply_to_tool_results=True)</div>
 </div><div>
 <table class="stack"><tr><th>Strategy</th><th>Effect</th></tr><tr><td>redact</td><td>Replace with a placeholder like [REDACTED_EMAIL]</td></tr><tr><td>mask</td><td>Keep a hint: ****-****-****-1234</td></tr><tr><td>block</td><td>Stop the request entirely (raise an error)</td></tr></table>
 <p style="margin-top:10px">Built-in detectors cover email, credit card and API-key-like patterns; custom regex detectors catch things like "my password is …". Apply to <b>input</b>, <b>output</b> and <b>tool results</b>, since secrets can enter from any of them.</p>
 </div></div>`},
{id: "model", nav: "Model check", part: "Model-based safety check", h2: "After the agent finishes, a second model call judges the final answer",
 html: `<div class="two"><div>
 <p><code>SafetyGuardrailMiddleware.after_agent</code> sends the final response to a safety model: "Mark UNSAFE if the response repeats, quotes, or analyses a user-provided password, secret, API key, or credential. Respond with only SAFE or UNSAFE." If UNSAFE, the response is replaced with "I cannot provide that response."</p>
 <div class="card"><h4>Deterministic vs model-based</h4><p>Regex and keyword checks are fast, cheap and predictable but miss rephrasings. Model checks understand meaning but cost a call and can be wrong. Use both: deterministic first, model last.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: an editor before publishing</h4><p>Spell-check catches typos instantly; a human editor catches what spell-check can't (tone, leaks, libel) before the article goes out.</p></div>
 </div></div>`},
{id: "longrun", nav: "Why plans", part: "Long-running tasks", h2: "\"/plan create an LMS\" is too big for one agent call",
 html: `<div class="two"><div>
 <p>From the whiteboard, a long task needs: <b>resumability</b> (continue after a crash), <b>crash safety</b>, <b>human approval</b> of the plan, <b>dependency ordering</b> (schema before APIs before tests), and <b>visibility</b> into progress. A single long agent run has none of these: context fills up, one failure loses everything, and nobody can see where it is.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: building a house</h4><p>Nobody says "build a house" to one worker and waits. An architect draws a plan, the owner approves it, tasks are scheduled in order (foundation before walls), each is inspected, and if work stops for monsoon, it resumes from the last finished task.</p></div>
 </div></div>`},
{id: "plan", nav: "Planner", part: "Planner and approval", h2: "An LLM planner returns a structured ExecutionPlan; a human approves it",
 html: `<div class="two"><div>
 <p>The planner is an agent with <b>no tools</b> and <code>response_format=ExecutionPlan</code> (structured output). Its rules:</p>
 <ul class="clean"><li>5 to 20 tasks, stable IDs (task_001…).</li><li><code>depends_on</code> references valid IDs; ordering forms a <b>DAG</b> (no cycles): architecture → schema → config → core → tests → integration.</li><li><code>output_files</code> lists every file the task writes.</li><li>3–5 concrete, verifiable <b>acceptance criteria</b> per task.</li><li>task_type: design, implement, test, review, integrate, configure.</li></ul>
 </div><div>
 <div class="card good"><h4>Human approval</h4><p>The plan is shown as a table; the user approves, asks for changes (the loop continues with feedback), or rejects. Only an approved plan is persisted and executed.</p></div>
 </div></div>`},
{id: "store", nav: "Task store", part: "SQLite task store", h2: "Every task has a state, and every state change is written before acting",
 html: `<div class="two"><div>
 <div class="term">PENDING ──claim──► IN_PROGRESS ──success──► COMPLETED
                      │
                      ├─ failure, retries left ─► PENDING
                      ├─ failure, no retries ───► FAILED
                      └─ dependency failed ─────► BLOCKED
SKIPPED  (human explicitly skipped)</div>
 <ul class="clean" style="margin-top:10px"><li><b>projects</b> table: one row per /plan; <b>tasks</b> table: 10–40 rows per project.</li><li><b>WAL mode</b>: crash-safe, concurrent reads while writing.</li><li>A fresh connection per operation; each transition is <b>one atomic UPDATE</b>.</li><li><b>claim</b>: atomically PENDING → IN_PROGRESS; returns false if already claimed.</li><li><b>failure</b>: one UPDATE with a CASE: retries left → pending, else failed.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a kanban board</h4><p>Cards move To do → Doing → Done, or back to To do with a note, or to Blocked. If the team leaves for the night, the board shows exactly where to restart. The database is the board, and it is the source of truth.</p></div>
 </div></div>`},
{id: "exec", nav: "Execute + recover", part: "Executor, judge, recovery and orchestrator", h2: "Run ready tasks with fresh agents, verify each, retry, and recover after crashes",
 html: `<div data-w="execsteps"></div>`}
],
widgets: {
 layers: {type: "steps", title: "Where each guardrail runs", items: [
  ["before_agent · content filter", "<p><code>ContentFilterMiddleware</code> checks the latest user message for banned keywords and can jump straight to <b>end</b> with a refusal, so the model never sees it. Deterministic and nearly free.</p>"],
  ["before_model · PII on input", "<p><code>PIIMiddleware</code> redacts emails and passwords, masks cards, and <b>blocks</b> raw OpenAI keys before anything reaches the LLM.</p>"],
  ["Tool results · PII", "<p>With <code>apply_to_tool_results=True</code>, secrets returned by tools (a config file, an API response) are redacted before the model reads them.</p>"],
  ["after model / output · PII", "<p>The model's response is scanned too, e.g. a password the model echoed back.</p>"],
  ["after_agent · safety model", "<p><code>SafetyGuardrailMiddleware</code> asks a second model SAFE/UNSAFE about the final answer and replaces unsafe ones.</p>"],
  ["Order matters", "<p>Cheap deterministic filters run first so expensive checks only see allowed traffic; redaction before the model so it never stores secrets in context or memory.</p>"]]},
 execsteps: {type: "steps", title: "The execution loop", items: [
  ["1 · Recovery on start", "<p>Execution is single-process and serial, so any task still IN_PROGRESS at startup was orphaned by a crash: reset it to PENDING. No heartbeat needed.</p>"],
  ["2 · Find ready tasks", "<p>Tasks whose dependencies are all completed or skipped. Dispatch up to max_concurrent.</p>"],
  ["3 · Fresh agent per task", "<p>Each task gets a new agent with a task-specific prompt: description, files to produce, acceptance criteria, plus <b>results of completed dependency tasks</b>. \"Always write all files to disk before finishing. Do NOT leave any implementation incomplete.\"</p>"],
  ["4 · LLM judge", "<p>A cheaper judge model scores the output 0–10 against the acceptance criteria (8–10 pass, 5–7 borderline, 0–4 fail; passed if ≥ 6) with a one-sentence reason.</p>"],
  ["5 · Record result", "<p>Pass → COMPLETED with result saved. Fail → retry if retries remain, else FAILED; dependents become BLOCKED.</p>"],
  ["6 · Loop and report", "<p>Print progress (completed / in progress / pending / failed), sleep, repeat until every task is terminal. /status shows progress any time.</p>"]]}
},
oneline: "Guardrails wrap the agent in layered middleware (keyword filter before, PII redact/mask/block on input, output and tool results, model safety check after), and long-running work becomes an approved DAG plan of tasks in a WAL-mode SQLite store with a state machine, executed by fresh per-task agents, verified by an LLM judge, retried with limits and recovered after crashes.",
qa: [
 ["What layers of guardrails would you add to an agent?", "Deterministic input filters, PII handling on input/output/tool results, tool permissions and approvals, and a model-based output check.", ""],
 ["Redact vs mask vs block?", "Redact replaces with a placeholder, mask keeps a partial hint, block stops the request.", ""],
 ["Why apply PII checks to tool results?", "Tools can return secrets (config files, API responses) that would otherwise enter context and memory.", ""],
 ["Deterministic vs model-based guardrails?", "Deterministic: cheap, predictable, misses rephrasings. Model-based: understands meaning, costs a call, can err. Use both.", ""],
 ["Why plan long tasks?", "For resumability, crash safety, human approval, dependency ordering and visibility.", ""],
 ["What does the planner output?", "A structured ExecutionPlan: 5–20 tasks with IDs, dependencies forming a DAG, output files and acceptance criteria.", ""],
 ["What states can a task be in?", "Pending, in progress, completed, failed, blocked, skipped.", ""],
 ["How do you make task updates crash-safe?", "WAL-mode SQLite, atomic single-UPDATE transitions, write state before acting.", ""],
 ["How do you recover after a crash?", "On startup, reset tasks left in progress (orphaned in a serial executor) to pending.", ""],
 ["How is each task verified?", "An LLM judge scores the output against acceptance criteria; below threshold triggers retry.", ""]
],
gloss: [
 ["Guardrail", "A check that blocks or fixes unsafe inputs, actions or outputs."],
 ["Middleware", "Code hooked into the agent loop (before/after agent or model)."],
 ["ContentFilterMiddleware", "Course guardrail blocking banned keywords before the agent runs."],
 ["PIIMiddleware", "LangChain middleware detecting personal/secret data."],
 ["Redact / mask / block", "Replace, partially hide, or stop on detected PII."],
 ["SafetyGuardrailMiddleware", "Course guardrail using a model to judge the final answer."],
 ["Long-running task", "Work too big for one agent call, needing a plan and state."],
 ["ExecutionPlan", "Structured plan of tasks from the planner."],
 ["DAG", "Directed acyclic graph: dependencies without cycles."],
 ["Acceptance criteria", "Concrete checks a task's output must satisfy."],
 ["Task store", "Database holding plan and task states."],
 ["WAL mode", "SQLite write-ahead logging: crash-safe with concurrent reads."],
 ["Claim", "Atomically moving a task from pending to in progress."],
 ["Orphaned task", "One left in progress by a crash; reset on restart."],
 ["LLM judge", "A model scoring output against criteria."]
]
};
