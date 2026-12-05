window.CONCEPTS = [
{
 id: "coding-agent-architecture", emoji: "🏗️", name: "Coding-agent architecture",
 lead: "A Claude-Code-style agent is a set of modules: an entry point, config with factories, a context layer (indexer, retriever, memory), an agent orchestrator with tools, safety rails and observability.",
 analogy: {emoji: "🏥", title: "a hospital's departments", paras: [
  "Reception (entry point), the admin office that decides policies (config), records (context and memory), doctors with instruments (agent and tools), safety protocols, and CCTV and logs (observability). Each department can be upgraded without rebuilding the hospital."],
  punch: "Departments, not one doctor doing everything."},
 why: {paras: ["Modular design lets you swap providers, stores and tools, test parts separately, and add MCP, skills and guardrails cleanly."]},
 steps: ["Entry point loads config and logging.", "Factories build LLM, embedder, indexer, retriever.", "Index the repo (skip if fresh).", "Agent orchestrator runs the tool loop.", "Safety checks every tool call.", "Log and trace everything."],
 uses: [{t: "educosys_claude", rows: [["Modules", "main_run, agent, context, llm, observability"]]}, {t: "IDE assistants", rows: [["Similar", "Index + tools + chat"]]}],
 tools: "LangChain/LangGraph, Chroma/Qdrant, Poetry, pipx.",
 helps: ["Maintainability", "Interview whiteboarding"],
 hurts: ["Over-abstraction for tiny scripts"],
 oneliner: "I design coding agents as modules (entry point, config and factories, context with indexer/retriever/memory, an orchestrator with tools, safety and observability) so each part is swappable and testable.",
 hook: "Departments, not one doctor."
},
{
 id: "config-factories", emoji: "🎛️", name: "Config-driven factories",
 lead: "Settings live in a config file; factory functions read it and return the right LLM client, embedder, vector store or retriever, so you change providers by editing config, not code.",
 analogy: {emoji: "🍳", title: "a restaurant's menu card vs the kitchen", paras: [
  "Change the menu card (config) and the kitchen (factories) prepares a different dish with the same stations; nobody rebuilds the kitchen."],
  punch: "Change the menu, not the kitchen."},
 why: {paras: ["Teams switch models for cost, privacy or quality reasons. Hard-coded clients turn that into a refactor."]},
 steps: ["Define config.yaml (provider, model, store, retrieval mode, k).", "Write get_llm(), get_embedder().", "Write indexer/retriever factories (chroma, qdrant).", "Inject them into the agent.", "Test each config combination."],
 uses: [{t: "Provider switch", rows: [["Change", "openai → self-hosted model"]]}, {t: "Store switch", rows: [["Change", "chroma → qdrant hybrid"]]}],
 tools: "YAML, pydantic settings, LiteLLM.",
 helps: ["Experimentation", "Vendor flexibility"],
 hurts: ["Untested config combinations"],
 oneliner: "I keep providers, stores and retrieval settings in config and build components through factories, so switching models or vector stores needs no code changes.",
 hook: "Change the menu, not the kitchen."
},
{
 id: "skip-if-indexed", emoji: "📚", name: "Persistent, skip-if-indexed repo indexing",
 lead: "Parse and embed the repository once, store the index in a project folder, and on later runs skip indexing if the collection already has data, updating only what changed.",
 analogy: {emoji: "🗃️", title: "a library catalogue", paras: [
  "Books are catalogued once; the librarian adds entries for new arrivals instead of re-cataloguing the whole library every morning."],
  punch: "Catalogue once, update new arrivals."},
 why: {paras: ["Re-embedding a large repo on every start wastes minutes and money. Persisted indexes make the agent instant."]},
 steps: ["AST-chunk code; overlap-chunk text files.", "Embed and store with file, name, line metadata.", "Persist in .educosys/.", "On startup, skip if the collection has data.", "Re-index changed files (lesson 09)."],
 uses: [{t: "Coding agent", rows: [["Store", ".educosys/.chromadb or Qdrant"]]}, {t: "Docs assistant", rows: [["Store", "Persisted vector DB"]]}],
 tools: "Chroma persist_directory, Qdrant collections.",
 helps: ["Fast startup", "Low cost"],
 hurts: ["Stale index without change detection"],
 oneliner: "I persist the code index and skip re-indexing when the collection exists, then update only changed files, keeping startup fast and embeddings cheap.",
 hook: "Catalogue once."
},
{
 id: "dense-sparse-hybrid", emoji: "🔀", name: "Dense + sparse vectors in one store",
 lead: "Store each chunk with a dense embedding (meaning) and a sparse keyword vector, and query either or both; Qdrant does this in one collection, with the mode chosen in config.",
 analogy: {emoji: "🏪", title: "one shop with two counters", paras: [
  "A 'describe what you need' counter and a 'give me the part number' counter in the same shop, merging both answers, instead of two separate shops."],
  punch: "Two counters, one shop."},
 why: {paras: ["Lesson 03 showed hybrid wins overall; doing it in one engine avoids running two systems and merging results yourself."]},
 steps: ["Embed chunks densely.", "Compute sparse (BM25-style) vectors.", "Store both in a Qdrant collection.", "Query dense, sparse or hybrid per config.", "Evaluate per question type."],
 uses: [{t: "Code search", rows: [["Mode", "hybrid for names + concepts"]]}],
 tools: "Qdrant, FastEmbed sparse models.",
 helps: ["Mixed question types"],
 hurts: ["Slightly larger index"],
 oneliner: "I store dense and sparse vectors together in Qdrant and switch dense, sparse or hybrid retrieval by config, getting lesson 03's hybrid gains in one engine.",
 hook: "Two counters, one shop."
},
{
 id: "file-terminal-tools", emoji: "🛠️", name: "File and terminal tools",
 lead: "Tools that let the agent list, read, write and edit files and run shell commands, which make it able to actually change code and verify it with tests.",
 analogy: {emoji: "🧑‍🔧", title: "a mechanic's toolbox", paras: [
  "Diagnosing the car (reading code) is half the job; the mechanic also needs spanners (edit files) and a test drive (run tests), but not permission to take your car on the highway at 2 a.m."],
  punch: "Tools to fix, limits on use."},
 why: {paras: ["Without them, a coding agent can only explain. With them, it can fix bugs end to end, which also makes it dangerous without limits."]},
 steps: ["Provide list/read/write/edit tools.", "Provide run_command for tests and linters.", "Restrict paths to the project root.", "Deny dangerous commands; approve destructive ones.", "Log every call; run tests after edits."],
 uses: [{t: "Fix a failing test", rows: [["Flow", "search → read → edit → pytest → verify"]]}, {t: "Scaffold a feature", rows: [["Flow", "write files → run linter"]]}],
 tools: "LangChain tools, MCP filesystem server, sandboxes.",
 helps: ["End-to-end coding tasks"],
 hurts: ["Unrestricted access", "Untrusted repos without sandboxing"],
 oneliner: "I give coding agents file and terminal tools for real changes, restricted to the project, with command deny lists, approvals for destructive actions, logging, and tests after every edit.",
 hook: "Tools to fix, limits on use."
},
{
 id: "cli-packaging", emoji: "📦", name: "Packaging the agent as a CLI",
 lead: "Use Poetry to manage dependencies (pyproject.toml, poetry.lock) and pipx to install the agent as a global command that works inside any repository.",
 analogy: {emoji: "📱", title: "installing an app on your phone", paras: [
  "You install it once and open it from anywhere; its data stays in its own folder; to update, you install the new version."],
  punch: "Install once, use anywhere."},
 why: {paras: ["A tool people can install and run in their own repos is far more useful, and more impressive in a portfolio, than a script in one folder."]},
 steps: ["poetry new; add dependencies.", "Define the CLI entry point.", "pipx install . for a global command.", "Keep per-project state in a hidden folder.", "Reinstall after changes."],
 uses: [{t: "educosys_claude", rows: [["Run", "cd any_repo && educosys_claude"]]}],
 tools: "Poetry, pipx, Typer/argparse.",
 helps: ["Distribution", "Reproducibility"],
 hurts: ["Forgetting to reinstall after changes"],
 oneliner: "I package agents with Poetry and install them via pipx as global CLIs that run in any repo, keeping per-project state in a hidden folder.",
 hook: "Install once, use anywhere."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "coding-agent-architecture": {
  alt: "Six labelled boxes: entry point, config + factories, context, agent + tools, safety, observability, with arrows showing the flow.",
  key: [["Entry point", "CLI main_run"], ["Config + factories", "build LLM, embedder, stores"], ["Context", "indexer, retriever, memory"], ["Agent + tools", "orchestrator loop"], ["Safety + observability", "guardrails, logs"]],
  draw: I => [
   I.box(20, 120, 110, 60, "Entry"), I.box(170, 20, 150, 60, "Config + factories"), I.box(170, 220, 150, 60, "Context"),
   I.box(360, 120, 130, 60, "Agent + tools", {accent: true}), I.box(510, 40, 80, 60, "Safety"), I.box(510, 200, 80, 60, "Logs"),
   I.arrow(134, 140, 166, 60), I.arrow(134, 160, 166, 240), I.arrow(324, 50, 356, 130), I.arrow(324, 250, 356, 170), I.arrow(494, 140, 506, 80), I.arrow(494, 160, 506, 220)
  ]},
 "config-factories": {
  alt: "A menu card labelled config.yaml points to a kitchen with two stations; changing the card switches from OpenAI to a self-hosted model.",
  key: [["Menu card", "config.yaml"], ["Kitchen stations", "factories"], ["Dish served", "the chosen LLM/store"]],
  draw: I => [
   I.box(18, 50, 180, 180, "config.yaml", {accent: true}), I.text(36, 100, "llm: openai", {size: 13, anchor: "start"}), I.text(36, 128, "store: qdrant", {size: 13, anchor: "start"}), I.text(36, 156, "mode: hybrid", {size: 13, anchor: "start"}),
   I.arrow(202, 140, 262, 140, {accent: true}),
   I.box(266, 60, 150, 160, "Factories"), I.text(341, 110, "get_llm()", {size: 13}), I.text(341, 140, "get_embedder()", {size: 13}), I.text(341, 170, "get_retriever()", {size: 13}),
   I.arrow(420, 140, 470, 140), I.box(474, 100, 108, 80, null), I.text(528, 140, "configured", {size: 12.5}),
   I.tag(300, 266, "change config, not code", {w: 190})
  ]},
 "skip-if-indexed": {
  alt: "A catalogue drawer marked 'already indexed', with only two new book cards being added.",
  key: [["Existing drawer", "persisted index"], ["New cards only", "incremental update"], ["Skip sign", "skip-if-indexed on startup"]],
  draw: I => [
   I.box(150, 30, 300, 200, "Catalogue (.educosys)"), ...Array.from({length: 12}, (_, k) => `<rect x="${170 + (k % 6) * 46}" y="${80 + Math.floor(k / 6) * 50}" width="36" height="40" rx="3" class="box-d"/>`),
   `<rect x="${170 + 2 * 46}" y="180" width="36" height="40" rx="3" class="f-orange"/><rect x="${170 + 3 * 46}" y="180" width="36" height="40" rx="3" class="f-orange"/>`,
   I.tag(300, 260, "skip if indexed; add only new files", {w: 260})
  ]},
 "dense-sparse-hybrid": {
  alt: "One shop with two counters labelled 'describe it' (dense) and 'part number' (sparse), merging into one answer.",
  key: [["'Describe it' counter", "dense vectors"], ["'Part number' counter", "sparse vectors"], ["Merged answer", "hybrid retrieval"]],
  draw: I => [
   I.box(100, 30, 400, 160, "Qdrant collection"),
   I.box(130, 80, 150, 80, null), I.text(205, 110, "describe it", {size: 13.5, weight: 600}), I.text(205, 134, "dense", {size: 12, cls: "t soft"}),
   I.box(320, 80, 150, 80, null), I.text(395, 110, "part number", {size: 13.5, weight: 600}), I.text(395, 134, "sparse", {size: 12, cls: "t soft"}),
   I.arrow(205, 194, 290, 230, {accent: true}), I.arrow(395, 194, 310, 230, {accent: true}),
   I.tag(300, 260, "hybrid answer", {w: 130})
  ]},
 "file-terminal-tools": {
  alt: "A mechanic's toolbox with spanner (edit file), magnifier (read file) and a test-drive flag (run tests), inside a fenced area labelled 'project only'.",
  key: [["Magnifier", "read/search files"], ["Spanner", "write/edit files"], ["Test drive", "run tests"], ["Fence", "path limits and approvals"]],
  draw: I => [
   `<rect x="60" y="30" width="480" height="220" rx="14" class="box dash"/>`, I.text(300, 52, "project folder only", {size: 13, cls: "t soft"}),
   ...[["read_file", 150], ["write_file", 300], ["run_tests", 450]].map(([t, x], i) => [I.box(x - 65, 100, 130, 80, null, {accent: i === 1}), I.text(x, 140, t, {size: 14, weight: 600})]),
   I.tag(300, 220, "approve destructive actions", {w: 220})
  ]},
 "cli-packaging": {
  alt: "A package box labelled pipx install, then the command running inside three different repos.",
  key: [["Package", "Poetry-built project"], ["pipx install", "global command"], ["Three repos", "works anywhere"]],
  draw: I => [
   I.box(20, 90, 140, 100, "Poetry project"), I.arrow(164, 140, 220, 140, {accent: true}), I.text(192, 122, "pipx", {size: 12.5, cls: "t soft"}),
   I.box(224, 100, 130, 80, "educosys_claude", {accent: true}),
   ...["repo A", "repo B", "repo C"].map((t, i) => [I.arrow(358, 140, 440, 60 + i * 80), I.box(444, 36 + i * 80, 130, 48, null), I.text(509, 60 + i * 80, t, {size: 13.5})]),
   I.tag(300, 278, "install once, use anywhere", {w: 210})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
