window.CONCEPTS = [
{
 id: "agent-loop", emoji: "🔁", name: "The agent loop (observe, think, act)",
 lead: "An agent is an LLM in a loop: it looks at the current situation, decides what to do, does it with a tool, looks at the real result, and repeats until the goal is met.",
 plain: ["A chatbot answers once. An agent keeps going: run the tests, see they fail, read the error, fix the code, run again, until they pass or it gives up."],
 analogy: {emoji: "🍳", title: "cooking a new dish from YouTube", paras: [
  "You don't just read the recipe once and serve. You taste (observe), think \"needs salt\" (think), add salt (act), and taste again.",
  "You stop when it tastes right, or when you've tried enough and order Swiggy instead."],
  punch: "The agent loop is cook, taste, adjust, repeat."},
 why: {paras: ["Many real tasks can't be done in one shot because you only learn what's wrong by trying. The loop lets the model react to real feedback instead of guessing."], bullets: ["Self-correction from real results (test failures, errors)", "Multi-step tasks broken into small actions", "Clear stopping conditions you control"]},
 steps: ["**Observe**: gather the current state (task, previous results, files, errors).", "**Think**: the LLM decides the next action.", "**Act**: run a tool (shell command, API call, file edit).", "Feed the result back as the next observation.", "Stop when the goal check passes, or a step/time/cost limit is hit."],
 uses: [
  {t: "Coding agent fixing a failing build", rows: [["Loop", "Run tests → read error → edit code → run tests"], ["Stops when", "All tests pass or 20 iterations"]]},
  {t: "Data cleaning", rows: [["Loop", "Load CSV → find bad rows → fix → validate"], ["Stops when", "Validation report is clean"]]},
  {t: "Travel booking assistant", rows: [["Loop", "Search trains → full → search alternate dates"], ["Stops when", "A ticket fits the budget, or asks the user"]]},
  {t: "Ops investigation", rows: [["Loop", "Check dashboards → query logs → narrow down"], ["Stops when", "Root cause hypothesis with evidence"]]}],
 helps: ["The task needs trial and feedback", "Success can be checked automatically (tests, validators)", "Steps can't be fully known in advance"],
 hurts: ["Simple one-shot tasks: a loop just adds cost", "No clear stop condition: runaway cost", "No real feedback signal: the agent just talks to itself"],
 oneliner: "An agent is an LLM in an observe-think-act loop: it reads the current state, picks an action, executes it with a tool, and feeds the real result back until a goal check passes or a budget runs out. The power comes from grounding each step in real feedback, so I always define the success check and hard limits on steps, time and cost.",
 hook: "Cook, taste, adjust, repeat, and stop when it tastes right or you order Swiggy."
},
{
 id: "react", emoji: "💭", name: "ReAct",
 full: "Reason + Act: write the thought down before every action",
 lead: "ReAct makes the agent write a short Thought before each Action, then read the Observation. Writing the reasoning out helps the model plan, and helps you debug.",
 analogy: {emoji: "🗒️", title: "a detective's notebook", paras: [
  "A good detective writes: \"Thought: the shoes are muddy, so he came from the garden. Action: check the garden. Observation: footprints near the window.\"",
  "Later, anyone can read the notebook and see why each step was taken."],
  punch: "ReAct is the detective's notebook: thought, action, observation, again and again."},
 why: {paras: ["Pure reasoning (chain-of-thought) can't look anything up; pure acting has no plan. ReAct interleaves them, so each action is justified and each observation updates the plan."], bullets: ["Better decisions on multi-step tasks", "A readable trace for debugging", "Fewer pointless or repeated actions"]},
 steps: ["The system prompt explains the format: Thought → Action → Observation, then Final Answer.", "The model writes a Thought and picks an Action with inputs.", "Your code runs the action and appends the Observation.", "Repeat until the model writes a Final Answer.", "Log the whole trace."],
 uses: [
  {t: "Research question", rows: [["Thought", "\"I need the current repo rate\""], ["Action → Observation", "search(\"RBI repo rate\") → \"6.5%…\""]]},
  {t: "Customer refund", rows: [["Thought", "\"Check if the order was delivered\""], ["Action → Observation", "get_order(A1042) → \"delivered 2 days ago\""]]},
  {t: "Debugging", rows: [["Thought", "\"The error mentions a null user\""], ["Action → Observation", "grep for user lookup → finds missing check"]]},
  {t: "Interview explanation", rows: [["Use", "ReAct traces are easy to show and explain"]]}],
 helps: ["Tasks needing both reasoning and tools", "You need explainable steps", "Debugging agent behaviour"],
 hurts: ["Long traces cost tokens every step", "Thoughts can sound convincing while being wrong", "Rigid text formats break with some models (native tool calling is more robust)"],
 oneliner: "ReAct interleaves reasoning and acting: before each tool call the model writes a brief thought, then reads the observation and updates its plan. It improves multi-step decisions and gives an auditable trace; in modern stacks it's usually implemented with native tool calling plus optional reasoning, with step limits.",
 hook: "The detective's notebook: thought, action, observation."
},
{
 id: "plan-execute", emoji: "🗺️", name: "Plan-and-execute",
 lead: "Plan-and-execute writes the whole plan first, then works through it step by step, re-planning when reality disagrees. ReAct decides one step at a time; plan-and-execute decides the route up front.",
 analogy: {emoji: "💒", title: "a wedding planner", paras: [
  "A wedding planner makes a checklist months ahead: venue, caterer, decorator, mehendi artist, cards.",
  "Then teams execute item by item. If the venue cancels, the planner revises the plan, not the whole wedding."],
  punch: "Plan-and-execute: make the checklist, work through it, revise when something breaks."},
 why: {compare: {head: ["", "ReAct", "Plan-and-execute"], rows: [["Decides", "One step at a time", "Whole plan first"], ["Good for", "Exploratory, unknown tasks", "Long tasks with clear sub-steps"], ["Risk", "Wanders, forgets the goal", "Plan goes stale"], ["Cost", "Big model every step", "Big model plans, cheaper model executes"]]}, paras: ["They aren't rivals: a common design is a planner on top with ReAct executors for each step."]},
 steps: ["Planner LLM writes a numbered plan for the goal.", "Executor takes step 1 (often a ReAct loop with tools).", "Record the result; check it against the step's success criteria.", "If something unexpected happens, ask the planner to re-plan from here.", "Finish when all steps are done; summarise."],
 uses: [
  {t: "Market research report", rows: [["Plan", "1. Find competitors 2. Collect pricing 3. Compare 4. Write report"], ["Re-plan when", "A competitor has no public pricing"]]},
  {t: "Migrating a codebase", rows: [["Plan", "Per module: update imports, run tests, fix"], ["Re-plan when", "A module has circular dependencies"]]},
  {t: "Trip itinerary", rows: [["Plan", "Flights → hotels → day plans → budget"], ["Re-plan when", "Flights are too expensive on that date"]]},
  {t: "Data pipeline setup", rows: [["Plan", "Schema → load → validate → dashboard"], ["Re-plan when", "Source data has unexpected columns"]]}],
 helps: ["Long tasks with clear sub-goals", "You want a cheap model for execution", "Users or reviewers need to see the plan first"],
 hurts: ["Very uncertain tasks where the plan is wrong immediately", "Rigid plans never revised", "Extra planner calls for short tasks"],
 oneliner: "Plan-and-execute separates a planner that writes an explicit multi-step plan from executors that carry out each step, with re-planning when results diverge. It keeps long tasks on track and lets cheaper models execute, while ReAct suits exploratory tasks; in practice I often nest ReAct executors under a planner.",
 hook: "The wedding planner's checklist, revised when the venue cancels."
},
{
 id: "ralph", emoji: "🔂", name: "The Ralph loop",
 full: "A dumb outer loop around a coding agent, with memory on disk",
 lead: "Ralph runs a coding agent again and again with the same instruction, in a simple outer loop. Progress lives in files (code, notes, a to-do list), not in the model's context, so every fresh run picks up where the last one left off.",
 analogy: {emoji: "🧱", title: "a mason working in daily shifts", paras: [
  "A mason building a wall doesn't remember yesterday in detail. He looks at the wall and the site notebook each morning: \"rows 1–12 done, cement for row 13 mixed\".",
  "He does a day's work, updates the notebook, goes home. Tomorrow, same routine."],
  punch: "Ralph: the wall and the notebook remember; the worker just starts fresh each shift."},
 why: {paras: ["Long agent sessions fill up the context and degrade. Restarting with a fresh context and reading state from disk keeps each run sharp, and the files are an audit trail."], bullets: ["No context overflow on long projects", "Crash-proof: state is on disk", "Simple to build: a bash loop around an agent CLI"]},
 steps: ["Write the goal and rules in a prompt file (e.g. `PROMPT.md`).", "Keep progress files: a to-do list, notes, the code itself, test results.", "Outer loop: start the agent with the prompt; it reads the files, does one chunk of work, updates the files, exits.", "Loop again, until a done condition (all tests pass, to-do list empty) or a budget is hit."],
 uses: [
  {t: "Porting a library to another language", rows: [["Disk memory", "To-do list of modules, ported code, test results"]]},
  {t: "Writing a large test suite", rows: [["Disk memory", "Coverage report and list of untested functions"]]},
  {t: "Documentation clean-up", rows: [["Disk memory", "Checklist of pages reviewed"]]},
  {t: "Paper-to-code implementation", rows: [["Disk memory", "Spec notes, implemented components, failing checks"]]}],
 helps: ["Long-running coding tasks", "Work that can be broken into resumable chunks", "You want state you can inspect and edit"],
 hurts: ["Costs can run away without a budget", "Poorly kept notes mean repeated work", "Tasks needing deep, continuous reasoning across steps"],
 oneliner: "The Ralph pattern wraps a coding agent in a simple outer loop that restarts it with the same prompt each iteration, keeping all durable state on disk: code, notes, to-do lists. Fresh contexts avoid degradation on long tasks and make progress inspectable and crash-proof; it needs a clear done condition and a budget.",
 hook: "A mason in daily shifts: the wall and the site notebook remember, not the worker."
},
{
 id: "file-context", emoji: "📁", name: "File system as context",
 lead: "Instead of stuffing everything into the prompt, the agent reads and writes files as its long-term memory, and keeps track of which files it has read so it never overwrites something it hasn't seen.",
 analogy: {emoji: "🗄️", title: "a CA's client files", paras: [
  "A chartered accountant doesn't memorise every client's papers. They keep files and pull out the right one when needed.",
  "And they never sign a return without opening the latest file first; that's how mistakes happen."],
  punch: "File system as context: pull the file you need, and read before you write."},
 why: {paras: ["Context windows are limited and expensive. Files are unlimited, persistent and inspectable. Tracking reads prevents the classic bug: editing a file based on an outdated memory of it."]},
 steps: ["Give the agent tools: list files, read file, write/edit file, search.", "Keep a record of files read (and their version) during the session.", "Before an edit, require that the file was read recently; if it changed, re-read.", "Write notes and plans to files instead of keeping them in context.", "Summarise large files rather than loading them whole."],
 uses: [
  {t: "Coding agents (Claude Code, Cursor)", rows: [["Practice", "Read before edit; refuse blind overwrites"]]},
  {t: "Research agent", rows: [["Practice", "Save sources and notes to files; final report reads the notes"]]},
  {t: "Data analysis agent", rows: [["Practice", "Write intermediate CSVs and charts; reference them by path"]]},
  {t: "Long-running projects", rows: [["Practice", "A progress file tells the next session where to start"]]}],
 helps: ["Large codebases or document sets", "Long tasks across sessions", "You want humans to inspect the agent's memory"],
 hurts: ["Agents writing files without limits (security, disk)", "Stale reads if other processes change files", "Too many notes files: the agent can't find anything"],
 oneliner: "I use the file system as the agent's external memory: it reads only what it needs, writes plans and notes to disk, and tracks which files and versions it has read so it never edits based on stale content. That keeps the context small, makes state inspectable, and survives restarts.",
 hook: "The CA's client files: pull the right one, and always read before you sign."
},
{
 id: "checkpoint", emoji: "💾", name: "Checkpoint and resume",
 lead: "Save the agent's state after every successful step. If it crashes at step 8, it resumes from step 8 instead of starting over.",
 analogy: {emoji: "🎮", title: "save points in a video game", paras: [
  "Old games without save points made you restart the whole level when you died. Painful.",
  "Games with checkpoints let you continue from the last flag you touched."],
  punch: "Checkpoint and resume: touch the flag after every step."},
 why: {paras: ["Agent runs are long, use flaky APIs and cost money. Without checkpoints, one network error late in a run throws away everything before it."], bullets: ["A crash costs one step, not the whole run", "Humans can pause a run and approve before continuing", "You can inspect or replay past states"]},
 steps: ["Define the run's state: inputs, completed steps, outputs, next step.", "After each step succeeds, persist the state (database row, file, workflow engine).", "On start, check for an existing checkpoint for this run ID and resume from it.", "Make steps **idempotent** so re-running one doesn't double side effects (e.g. no double payment).", "Clean up old checkpoints by policy."],
 uses: [
  {t: "Bulk document processing", rows: [["Without", "Crash at file 900 of 1,000 → start over"], ["With", "Resume at file 900"]]},
  {t: "Approval workflows", rows: [["Use", "Pause for manager approval for 2 days, then resume"]]},
  {t: "Paper-to-code agent", rows: [["Use", "Each implemented component checkpointed with test results"]]},
  {t: "Payment or booking flows", rows: [["Use", "Checkpoint + idempotency key prevents double charges on retry"]]}],
 tools: "Common tools: LangGraph checkpointers, Temporal, AWS Step Functions, a simple Postgres table keyed by run ID.",
 helps: ["Long or expensive runs", "Flaky external APIs", "Human-in-the-loop pauses"],
 hurts: ["Steps with side effects that aren't idempotent: resume can repeat them", "State schema changes break old checkpoints", "Overhead for tiny, fast tasks"],
 oneliner: "I checkpoint agent state after every successful step, keyed by run ID, so failures resume from the last good step and runs can pause for human approval. The critical companion is idempotent side effects, so a resumed or retried step can't double-charge or double-send.",
 hook: "Video-game save points: a crash sends you back one flag, not to the start."
},
{
 id: "hitl", emoji: "🙋", name: "Human in the loop",
 lead: "Let the agent work on its own by default, but pause for a human at high-stakes moments: spending money, sending messages, deleting data, or when it's unsure.",
 analogy: {emoji: "🚗", title: "a driving instructor's second brake", paras: [
  "In a driving-school car, the learner drives. The instructor doesn't grab the wheel every second.",
  "But the instructor has a brake pedal on their side, and uses it at the risky moments."],
  punch: "Human in the loop: let it drive, keep a brake for the risky moments."},
 why: {paras: ["Full autonomy is fast but risky; asking about everything is safe but useless. Placing approvals only where mistakes are costly or irreversible gives most of the speed with little of the risk."]},
 steps: ["List the agent's actions and rate each: reversible? costly? visible to customers?", "Auto-run low-risk actions; require approval for high-risk ones.", "Also pause when confidence is low or inputs are unusual.", "Show the human a clear summary: what, why, impact, and an approve/edit/reject choice.", "Log decisions; use them to tune thresholds and improve the agent."],
 uses: [
  {t: "Refund agent", rows: [["Auto", "Refunds under ₹500"], ["Human approves", "Above ₹500 or repeat claimants"]]},
  {t: "Email assistant", rows: [["Auto", "Drafts replies"], ["Human approves", "Sending anything"]]},
  {t: "DevOps agent", rows: [["Auto", "Read logs, restart a stateless pod"], ["Human approves", "Database migrations, deletes"]]},
  {t: "Hiring screener", rows: [["Auto", "Summarise CVs"], ["Human decides", "Every rejection"]]}],
 helps: ["Irreversible, expensive or regulated actions", "New agents still earning trust", "Low-confidence or out-of-distribution cases"],
 hurts: ["Approval fatigue: humans rubber-stamp everything", "Asking for approval on trivial steps", "No timeout policy: runs wait forever"],
 oneliner: "I default to autonomy and add human checkpoints only where actions are irreversible, costly, customer-visible or low-confidence, with a clear summary and approve, edit or reject options. Approvals are logged and used to tune thresholds, and long waits rely on checkpointing so runs can resume later.",
 hook: "The driving instructor's brake: let the learner drive, brake only at risky moments."
}
];
