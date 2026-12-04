window.CONCEPTS = [
{
 id: "rgb-agent", emoji: "🎭", name: "Role, goal and backstory",
 lead: "In CrewAI, an agent is defined in near-English: a role (job title), a goal (what success looks like) and a backstory (context and experience). CrewAI turns these into the agent's system prompt.",
 analogy: {emoji: "📄", title: "a job description", paras: [
  "\"Role: Content Writer. Goal: write accurate, engaging posts. Background: you work with a planner who gives you outlines.\"",
  "A new hire reads this and knows how to behave."],
  punch: "Role, goal, backstory: a job description for an AI teammate."},
 why: {paras: ["It's an easy, readable way to write prompts, which is why CrewAI feels low-code. But it's still prompt engineering: clear beats long."]},
 steps: ["`Agent(role=..., goal=..., backstory=...)`.", "Use placeholders like `{topic}` filled at kickoff.", "Optionally set `llm`, `tools`, `allow_delegation`.", "Keep backstories concise and specific."],
 uses: [
  {t: "Blog crew", rows: [["Agents", "Content Planner, Content Writer, Editor"]]},
  {t: "Sales crew", rows: [["Agents", "Sales Representative, Lead Sales Representative"]]},
  {t: "Support crew", rows: [["Agents", "Triage agent, resolution agent"]]}],
 helps: ["Readable agent definitions", "Fast prototypes", "Non-experts understanding the crew"],
 hurts: ["Long flowery backstories that waste tokens", "Vague goals", "Forgetting it's all one prompt underneath"],
 oneliner: "A CrewAI agent is defined by role, goal and backstory, which the framework assembles into a system prompt along with tools and the ReAct format. It's prompt engineering in a friendly shape, so concise, specific wording matters.",
 hook: "A job description for an AI teammate."
},
{
 id: "task-output", emoji: "📋", name: "Tasks and expected output",
 lead: "A CrewAI task is a work order: a description of what to do, an expected output (what to hand in), the agent who does it, and optionally tools and context from other tasks.",
 analogy: {emoji: "🧾", title: "a work order with acceptance criteria", paras: [
  "\"Paint the bedroom\" is vague. \"Paint the bedroom walls light blue, two coats, ceiling white, done by Friday\" gets exactly what you want."],
  punch: "Expected output is the acceptance criteria on the work order."},
 why: {paras: ["Vague expected outputs (\"a series of email drafts\") give inconsistent results: students got 1 to 3 drafts. Precise ones (\"exactly 3 drafts, under 150 words each\") give predictable results."]},
 steps: ["`Task(description=..., expected_output=..., agent=..., tools=[...])`.", "Be specific: count, length, format, required fields.", "Use `context=[other_task]` to pass outputs.", "Optionally `output_pydantic` for structured results."],
 uses: [
  {t: "Plan task", rows: [["Expected output", "Outline, audience analysis, SEO keywords"]]},
  {t: "Write task", rows: [["Expected output", "Markdown post, 2–3 paragraphs per section"]]},
  {t: "Outreach task", rows: [["Expected output", "Exactly 3 email drafts with subject lines"]]}],
 helps: ["Consistent outputs", "Downstream code that parses results", "Easy evaluation"],
 hurts: ["Vague descriptions", "Huge tasks that should be split", "Not validating outputs"],
 oneliner: "A CrewAI task specifies the description, expected output, assigned agent, tools and context. Precise expected outputs, ideally structured with Pydantic, are the biggest lever for consistent, parseable results.",
 hook: "A painting work order with clear acceptance criteria."
},
{
 id: "process", emoji: "🎼", name: "Sequential vs hierarchical process",
 lead: "A crew's process decides how agents work together. Sequential: tasks run in order, each passing its output on. Hierarchical: a manager decides who does what and reviews results.",
 analogy: {emoji: "🏃", title: "a relay race vs a cricket captain", paras: [
  "Relay race: each runner hands the baton to the next in fixed order (sequential).",
  "Cricket captain: decides which bowler bowls next based on the situation (hierarchical)."],
  punch: "Relay baton or captain's call."},
 why: {compare: {head: ["", "Sequential", "Hierarchical"], rows: [["Order", "Fixed by task list", "Decided by a manager LLM"], ["Predictability", "High", "Lower"], ["Cost", "Lower", "Higher"], ["Best for", "Known pipelines", "Open-ended work"]]}, paras: ["Parallel work comes from `async_execution=True` on tasks; complex branching pipelines use CrewAI Flows."]},
 steps: ["Choose `Process.sequential` (default) or `Process.hierarchical` with a manager LLM.", "Order tasks in the list for sequential.", "For parallel parts, mark independent tasks async and merge later.", "Use Flows for branching and multi-crew pipelines."],
 uses: [
  {t: "Plan → write → edit", rows: [["Process", "Sequential"]]},
  {t: "Research project with unknown sub-tasks", rows: [["Process", "Hierarchical"]]},
  {t: "Research 5 competitors at once", rows: [["Process", "Async tasks + merge task"]]}],
 helps: ["Matching orchestration to the task", "Predictable pipelines (sequential)", "Flexible delegation (hierarchical)"],
 hurts: ["Hierarchical for simple pipelines: extra cost, loops", "Expecting \"parallel\" just by naming it", "No limits on delegation"],
 oneliner: "CrewAI's built-in processes are sequential, where tasks run in order and pass outputs as context, and hierarchical, where a manager LLM delegates and reviews. Parallelism comes from async tasks, and complex branching from Flows. I default to sequential when the order is known.",
 hook: "A relay race baton or a cricket captain's call."
},
{
 id: "crew-tools", emoji: "🧰", name: "Crew tools and custom tools",
 lead: "CrewAI agents get tools like web search (SerperDevTool) or file readers, and you can write your own by subclassing `BaseTool` with a name, description and `_run` method.",
 analogy: {emoji: "🎒", title: "packing bags for a team trip", paras: [
  "The navigator gets the map, the cook gets the stove, the photographer gets the camera. And if you need a special gadget, you build it."],
  punch: "Give each crew member the tools for their job."},
 why: {paras: ["Tools give agents real information. Custom tools connect your systems, but a tool must actually work: the notebook's sentiment tool always returned \"positive\"."]},
 steps: ["Import built-in tools (`SerperDevTool`, `DirectoryReadTool`, `FileReadTool`).", "Write custom tools: `class MyTool(BaseTool)` with name, description, `_run`.", "Attach tools to agents or tasks.", "Test tools with good and bad inputs."],
 uses: [
  {t: "Lead profiling", rows: [["Tools", "Serper search + read instruction files"]]},
  {t: "Outreach", rows: [["Tools", "Search + tone check"]]},
  {t: "Blog with images", rows: [["Tools", "Custom image-generation tool"]]}],
 helps: ["Grounding agents in real data", "Connecting internal systems", "Reusable capabilities"],
 hurts: ["Stub tools that always pass", "Too many tools per agent", "Rate limits on search tools in batch runs"],
 oneliner: "CrewAI tools, both built-in like SerperDevTool and file readers, and custom BaseTool subclasses, can be attached to agents or tasks. A tool is only as good as its implementation and description, so I test custom tools with failing inputs, never shipping stubs.",
 hook: "Pack each crew member's bag for their job, and check the gadgets work."
},
{
 id: "slm", emoji: "🐜", name: "Small language models for agents",
 lead: "Most agent steps are narrow, repetitive tasks (classify, extract, summarise). Small language models (roughly under 10 billion parameters) can do them well, faster and much cheaper, keeping big models for hard reasoning.",
 analogy: {emoji: "🧑‍🔧", title: "hiring for a restaurant", paras: [
  "You don't hire a Michelin-star chef to chop onions. A trained prep cook does it faster and cheaper; the head chef handles the signature dishes."],
  punch: "Small models chop the onions; the big model cooks the signature dish."},
 why: {paras: ["NVIDIA's 2025 paper argues SLMs are \"sufficiently powerful, more suitable and necessarily more economical\" for many agent calls, so the future is mixed systems: small by default, large when needed."]},
 steps: ["List each agent or step and what it really does.", "Try a small model on narrow steps (classification, extraction, routing).", "Evaluate quality against the large model.", "Keep the large model for planning and nuanced writing.", "Monitor cost per task."],
 uses: [
  {t: "Ticket classification", rows: [["Model", "Small (fine-tuned)"]]},
  {t: "Research summarisation", rows: [["Model", "Small"]]},
  {t: "Final customer email", rows: [["Model", "Large"]]}],
 helps: ["High-volume narrow tasks", "Cost and latency pressure", "On-device or private deployment"],
 hurts: ["Complex reasoning and planning", "Switching without evaluation", "Tasks needing broad world knowledge"],
 oneliner: "Small language models, roughly under 10 billion parameters, are often sufficient for the narrow, repetitive calls that make up most agent workloads, and they're cheaper, faster and deployable privately. I route each step to the smallest model that passes evaluation, keeping large models for planning and nuanced generation.",
 hook: "Don't hire a Michelin chef to chop onions."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "rgb-agent": {
  alt: "A job description card with Role, Goal and Background lines; a new hire reads it and knows how to behave.",
  key: [["Role: Content Writer", "the agent's role: who it is"], ["Goal: accurate, engaging posts", "what it is trying to achieve"], ["Background: works with a planner", "the backstory that shapes how it works"], ["New hire reading it", "the LLM getting this as its system prompt"]],
  draw: I => [
   I.box(18, 24, 380, 220, "Job description", {accent: true}),
   ...[["Role:", "Content Writer"], ["Goal:", "accurate, engaging posts"], ["Background:", "works with a planner"]].map(([k, v], i) => [I.text(40, 84 + i * 50, k, {size: 14.5, anchor: "start", weight: 700}), I.text(140, 84 + i * 50, v, {size: 14.5, anchor: "start"})]),
   I.person(490, 130, {c: "sky", label: "New hire = agent"}),
   I.arrow(456, 120, 402, 120),
   I.tag(208, 274, "role + goal + backstory", {w: 190})
  ]},
 "task-output": {
  alt: "A vague work order 'Paint the bedroom' versus a precise one: walls light blue, two coats, ceiling white, done by Friday.",
  key: [["\"Paint the bedroom\"", "a vague task description"], ["Light blue, two coats, by Friday", "a clear description plus expected_output"], ["Getting exactly what you want", "predictable output you can check"]],
  draw: I => [
   I.box(18, 30, 250, 180, "Vague order"), I.text(143, 110, "\"Paint the bedroom\"", {size: 15}), I.cross(143, 170),
   I.box(292, 30, 290, 180, "Clear order", {accent: true}),
   ...["walls: light blue", "two coats", "ceiling: white", "done by Friday"].map((t, i) => I.text(314, 76 + i * 30, "✓ " + t, {size: 14, anchor: "start"})),
   I.tag(143, 250, "description only", {w: 140, soft: true}), I.tag(437, 250, "description + expected_output", {w: 230})
  ]},
 "process": {
  alt: "Left: a relay race where each runner hands the baton to the next in fixed order. Right: a cricket captain choosing which bowler bowls next.",
  key: [["Relay race", "sequential process: tasks run in a fixed order"], ["Baton", "each task's output passed to the next"], ["Cricket captain", "hierarchical process: a manager agent decides who does what next"]],
  draw: I => [
   I.box(18, 24, 270, 210, "Relay = sequential"),
   ...[0, 1, 2].map(i => [I.person(70 + i * 84, 140, {c: "sky"}), i < 2 ? I.arrow(92 + i * 84, 130, 132 + i * 84, 130, {accent: true}) : ""]),
   I.text(153, 210, "fixed order, pass the baton", {size: 13, cls: "t soft"}),
   I.box(312, 24, 270, 210, "Captain = hierarchical", {accent: true}),
   I.person(447, 96, {c: "orange"}),
   ...[0, 1, 2].map(i => [I.arrow(447, 132, 367 + i * 80, 146, {dash: i !== 1}), I.person(367 + i * 80, 186, {c: "sky"})]),
   I.tag(153, 270, "Process.sequential", {w: 150, soft: true}), I.tag(447, 270, "Process.hierarchical", {w: 160})
  ]},
 "crew-tools": {
  alt: "Packing for a team trip: the navigator gets the map, the cook gets the stove, the photographer gets the camera, and you build a special gadget if needed.",
  key: [["Each person's own bag", "tools given to each agent, only what its job needs"], ["Map, stove, camera", "built-in tools such as search, file read, scraping"], ["Special gadget you build", "a custom tool (a @tool function or BaseTool class)"]],
  draw: I => [
   ...[["Navigator", "map"], ["Cook", "stove"], ["Photographer", "camera"], ["You build", "special gadget"]].map(([n, item], i) => [
     I.person(84 + i * 144, 80, {c: i === 3 ? "orange" : "sky", label: n}),
     I.box(24 + i * 144, 156, 120, 60, null, {accent: i === 3}), I.text(84 + i * 144, 186, item, {size: 14, weight: 600})
   ]),
   I.tag(300, 262, "each agent gets only the tools it needs", {w: 290})
  ]},
 "slm": {
  alt: "A head chef cooks the signature dish while a trained prep cook chops onions faster and cheaper.",
  key: [["Head chef", "a large model: best for hard reasoning, costly"], ["Prep cook", "a small language model: fast and cheap for simple, repetitive work"], ["Who does what", "route easy tasks to the SLM, hard ones to the big model"]],
  draw: I => [
   I.box(18, 24, 270, 210, "Head chef = big LLM"), I.person(153, 120, {c: "sky"}), I.text(153, 190, "signature dishes", {size: 14, weight: 600}), I.text(153, 214, "₹₹₹ per plate", {size: 13, cls: "t soft"}),
   I.box(312, 24, 270, 210, "Prep cook = SLM", {accent: true}), I.person(447, 120, {c: "orange"}), I.text(447, 190, "chops onions fast", {size: 14, weight: 600}), I.text(447, 214, "₹ per plate", {size: 13, cls: "t soft"}),
   I.tag(300, 270, "right-size the model for each job", {w: 250})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
