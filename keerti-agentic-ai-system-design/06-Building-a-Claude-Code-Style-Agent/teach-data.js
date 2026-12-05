window.TEACH = {
h1: "A coding agent is not one clever prompt. It's a small software product with modules, config, state, tools and safety rails, and you should be able to draw it.",
lead: "Days 7 and 11 turn everything learned into one tool. I'd teach it as <b>an architecture you can defend</b>: why each module exists, what it depends on, and what breaks if it's missing. \"Design Claude Code\" or \"design a coding assistant\" is now a common system design question.",
memo: {h4: "The questions to memorize", html: "What does each <b>module</b> own?<br>What's <b>configurable</b> without code changes?<br>What can the agent <b>damage</b>, and what stops it?", note: "Modularity, configurability and safety define a good coding-agent design."},
meters: ["Capability", "Engineering effort"],
nextLabel: "Add a module →",
chips: [["CLI", "CLI + packaging"], ["CFG", "Config + factories"], ["IDX", "AST indexer"], ["RET", "Hybrid retriever"], ["MEM", "Session memory"], ["TOOLS", "File + terminal tools"], ["LOG", "Logging + tracing"], ["SAFE", "Safety rails"]],
ladder: [
 {name: "CLI + packaging", add: ["CLI"], q: 15, c: 10, complaint: "It runs anywhere, but answers are generic.", why: "No access to the repo.", fix: "Poetry project, pipx global install, runs from any repo.", cost: "Setup.", measure: "Works in a fresh repo."},
 {name: "Config + factories", add: ["CFG"], q: 22, c: 16, complaint: "Swapping providers is easy now. Still no repo knowledge.", why: "No index.", fix: "config.yaml; get_llm/get_embedder; indexer/retriever factories.", cost: "Abstraction work.", measure: "Switch provider by config only."},
 {name: "AST indexer", add: ["IDX"], q: 45, c: 28, complaint: "It finds classes. Exact names still miss sometimes.", why: "Dense-only retrieval.", fix: "AST chunks + overlapping text chunks; embed into Chroma; skip if indexed.", cost: "Indexing time.", measure: "Retrieval precision/recall."},
 {name: "Hybrid retriever", add: ["RET"], q: 60, c: 36, complaint: "Good retrieval. It forgets what we discussed a minute ago.", why: "No session memory.", fix: "Qdrant dense + sparse, mode in config.", cost: "Migration to Qdrant.", measure: "Lesson 03 metrics."},
 {name: "Session memory", add: ["MEM"], q: 70, c: 42, complaint: "Conversational now. It can explain code but can't change any.", why: "Read-only.", fix: "STM with summarisation in .educosys/.memory.", cost: "Tokens.", measure: "Follow-up success."},
 {name: "File + terminal tools", add: ["TOOLS"], q: 82, c: 52, complaint: "It fixed a test, and once deleted a folder by mistake.", why: "No visibility or safety.", fix: "read/write/list/edit files, run commands.", cost: "Real risk.", measure: "Tasks completed end to end."},
 {name: "Logging + tracing", add: ["LOG"], q: 86, c: 56, complaint: "We can see what happened. We still need to prevent it.", why: "No guardrails.", fix: "Central logging of retrieval and every tool call; traces.", cost: "Log storage; secrets in logs.", measure: "Time to explain an action."},
 {name: "Safety rails", add: ["SAFE"], q: 94, c: 64, complaint: "Capable, observable and fenced in.", why: "Where you land (more in lesson 08).", fix: "Project-only paths, command allow/deny lists, approval for destructive actions, PII middleware.", cost: "Some friction.", measure: "Blocked dangerous actions; zero incidents."}
],
principles: {h2: "Five rules for building coding agents", items: [
 ["Modules with one job", "Config, LLM layer, indexer, retriever, memory, tools, observability: each replaceable."],
 ["Config over code", "Providers, stores, retrieval mode and limits change without edits."],
 ["Index once, update incrementally", "Re-embedding the whole repo on every start is slow and costly."],
 ["Read before write", "Agents should search and read before editing, and run tests after."],
 ["Power needs fences", "File and terminal tools need path limits, deny lists, approvals and logs."]
]},
extra: [{id: "draw", nav: "Draw it", part: "The diagram to draw in an interview", h2: "Six boxes and the arrows between them",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Boxes</h4><ol class="steps"><li>CLI / entry point.</li><li>Config + factories (LLM, embedder, stores).</li><li>Context: indexer, retriever, memory.</li><li>Agent: orchestrator + tools (search, files, terminal, MCP, skills).</li><li>Safety: guardrails, approvals.</li><li>Observability: logs, traces, cost.</li></ol></div><div class="card good"><h4>Arrows to explain</h4><ul class="clean"><li>Startup: config → factories → index (skip if fresh).</li><li>Per request: query → retrieve + memory → agent loop → tools → answer.</li><li>Every tool call passes through safety and is logged.</li><li>File changes trigger re-indexing of changed files.</li></ul></div></div>`}],
chooser: {h2: "What should this coding assistant include first?", lead: "Tick your requirements.", qs: [
 ["qa", "Answer questions about the codebase", true], ["edit", "Edit files and run tests", false], ["ext", "Use GitHub/Jira and other external tools", false], ["team", "Follow team-specific procedures (debugging, release)", false], ["big", "Repo has millions of lines", false]],
 rec: a => { const c = [], w = [];
  if (a.qa) { c.push("AST indexer + hybrid retriever"); w.push("Repo knowledge is the foundation."); }
  if (a.big) { c.push("Incremental indexing + metadata filters"); w.push("Re-index only changed files; filter by module."); }
  if (a.edit) { c.push("File + terminal tools with approvals"); w.push("Read, edit, run tests; approve destructive actions."); }
  if (a.ext) { c.push("MCP servers (lesson 07)"); w.push("Standard connectors instead of custom integrations."); }
  if (a.team) { c.push("Skills (lesson 07)"); w.push("Package team procedures as SKILL.md instructions."); }
  c.push("Logging + config"); return {chips: c, why: w}; }},
calc: {h2: "How long and how much to index a repo, and to re-index changes?", lead: "Illustrative throughput and prices.", fields: [
 {id: "files", label: "Source files", min: 100, max: 100000, step: 100, value: 5000},
 {id: "chunks", label: "Chunks per file", min: 1, max: 50, value: 8},
 {id: "tok", label: "Tokens per chunk", min: 100, max: 2000, step: 50, value: 600},
 {id: "chg", label: "% of files changed per day", min: 0, max: 50, value: 3}],
 compute: v => { const n = v.files * v.chunks, tokens = n * v.tok, cost = tokens * 0.02 / 1e6, mins = n / 2000; const daily = cost * v.chg / 100;
  return {rows: [["Chunks", n, "", n.toLocaleString()], ["Full index time (min)", mins, "o", mins.toFixed(1) + " min"], ["Daily re-index cost ($)", daily, "", "$" + daily.toFixed(3)]],
   msg: `Full indexing embeds ~${(tokens / 1e6).toFixed(1)}M tokens (≈ $${cost.toFixed(2)}, ~${mins.toFixed(0)} min at 2,000 chunks/min). Re-indexing only the ${v.chg}% changed files each day costs about $${daily.toFixed(3)}, which is why "skip if indexed" plus incremental updates matter more than the embedding price.` }; }},
debug: {h2: "When the coding agent misbehaves", rows: [
 ["Startup takes minutes every time", "Re-indexing the whole repo", "Persist the index; skip if indexed; incremental updates"],
 ["Answers reference code that no longer exists", "Stale index", "Re-index changed files on save/commit"],
 ["Lists 'random functions' for a class", "Bad chunking or retrieval", "AST chunks; hybrid retrieval; check traces"],
 ["Edited files outside the project", "No path restriction", "Restrict file tools to the project root"],
 ["Ran a destructive command", "No deny list or approval", "Command allow/deny lists; approval for risky commands"],
 ["Provider switch broke the app", "Hard-coded client", "Factories driven by config"],
 ["Logs contain API keys", "Logging raw tool input/output", "Redact secrets; PII middleware"]]},
roles: [
 {own: ["Agent modules and tools", "Indexing and retrieval", "Memory integration", "Logging"], ask: ["\"Build a coding assistant for our repo.\"", "\"How does your agent index code?\"", "\"How do you stop it damaging files?\"", "\"How do you swap model providers?\""], build: ["The capstone on your own repo with hybrid retrieval and file tools", "A demo: 'fix this failing test' end to end"], deep: "Ladder, debug table, diagram."},
 {own: ["Coding-agent architecture", "Safety model for tools", "Extensibility (MCP, skills)"], ask: ["\"Design Claude Code.\"", "\"How would you make it extensible?\"", "\"What runs locally vs in the cloud?\""], build: ["A design doc with the six-box diagram and safety model"], deep: "Diagram, chooser, principles."},
 {own: ["Packaging and distribution", "Local vs remote indexes", "Performance of indexing"], ask: ["\"How do you distribute a CLI agent?\"", "\"Index on the laptop or a server?\"", "\"How fast can you index a monorepo?\""], build: ["pipx-installable CLI with incremental indexing and timing"], deep: "Calculator, packaging."}
],
beyond: {h2: "What I'd add to Days 7 and 11", items: [
 ["Incremental indexing via file watchers", "Re-index only changed files on save or commit."],
 ["Diff-based edits", "Have the agent propose diffs you approve, not full file rewrites."],
 ["Test-driven loop", "Run tests after every edit; stop when they pass."],
 ["Project instruction file", "A repo-level file with conventions the agent must follow."],
 ["Cost display", "Show tokens and cost per session in the CLI."],
 ["Sandboxed execution", "Run commands in a container for untrusted repos."]
]},
script: {h2: "45 minutes: \"Design a coding assistant like Claude Code for our engineers.\"", lead: "A coding-agent system design interview built on Days 7 and 11.", tl: [
 ["0–5", "Clarify", "Languages, repo sizes, local vs cloud, what it may change, security/compliance rules, team conventions."],
 ["5–12", "Architecture", "CLI entry, config + factories, context (indexer, retriever, memory), agent orchestrator + tools, observability."],
 ["12–20", "Repo knowledge", "AST chunking, hybrid retrieval, metadata, incremental indexing, local index storage."],
 ["20–28", "Actions", "File and terminal tools; read-before-write; test after edit; diffs and approvals."],
 ["28–35", "Extensibility", "MCP for GitHub/Jira; skills for team procedures; config for providers."],
 ["35–41", "Safety + ops", "Path limits, command deny lists, PII redaction, approvals, logs, cost tracking."],
 ["41–45", "Evaluate", "Task benchmarks (fix test, explain module), retrieval metrics, incident review."]],
 good: ["\"Each module has one job and is built from config.\"", "\"The index persists and updates incrementally.\"", "\"The agent reads and runs tests before and after editing.\"", "\"Destructive actions need approval and every call is logged.\"", "\"MCP and skills make it extensible without code changes.\""],
 bad: ["One giant prompt with everything.", "Re-indexing on every start.", "Unrestricted terminal access.", "Hard-coded provider.", "No evaluation of task success."]},
homework: {h2: "This week: build your own mini coding agent", weeks: [
 ["Day 1 · Skeleton", "Poetry project, config.yaml, logging, LLM factory; pipx install."],
 ["Day 2 · Index", "AST indexer with skip-if-indexed; search_codebase tool."],
 ["Day 3 · Hybrid + memory", "Qdrant hybrid mode; STM with summarisation."],
 ["Day 4 · Tools", "File and terminal tools restricted to the project; a 'fix failing test' demo."]],
 show: ["Architecture diagram.", "A demo video of an end-to-end task.", "Config showing provider/store switches."],
 why: "A working coding agent you built yourself is one of the strongest portfolio pieces for Applied AI roles right now."},
drills: {h2: "Scenario questions: module, config, damage", practise: ["Name the module responsible.", "Name the config switch.", "Name what stops damage."], items: [
 ["Answers mention a function deleted yesterday.", "Indexer: stale index; incremental re-indexing on change."],
 ["Leadership wants to switch from OpenAI to a self-hosted model.", "Config + LLM factory; no code changes if abstracted."],
 ["The agent ran 'rm -rf build/' in the wrong folder.", "Terminal tool needs path checks, deny lists and approval."],
 ["Exact class names aren't found.", "Retriever: hybrid mode with sparse vectors."],
 ["Startup is slow on big repos.", "Skip if indexed; persist; parallel embedding; incremental updates."],
 ["Engineers want it to follow the release checklist.", "Package it as a skill (lesson 07)."],
 ["Secrets appear in logs.", "Redact in logging; PII middleware; don't log raw tool outputs."]]},
capstone: {h2: "Lesson 06 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Packaged CLI with config and factories.</li><li>AST indexer + hybrid retriever.</li><li>Session memory.</li><li>File and terminal tools with limits.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../07-MCP-and-Skills/index.html">Lesson 07: MCP and skills</a>.</p></div></div>`}
};
