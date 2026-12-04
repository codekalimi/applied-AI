window.CONCEPTS = [
{
 id: "custom-tool", emoji: "🔧", name: "Custom tools",
 lead: "When the tool you need doesn't exist, you write a normal Python function and turn it into a tool (with `@tool` in smolagents). Its name, type hints and docstring become the description the model reads.",
 analogy: {emoji: "🪛", title: "making a special key", paras: [
  "Your toolbox has standard spanners, but your cycle needs an odd-sized nut. You get a custom key made, label it clearly, and add it to the box."],
  punch: "A custom tool is a key made for your specific nut, clearly labelled."},
 why: {paras: ["Real projects always need something specific: a travel-time calculator, a CRM lookup, an internal API. Custom tools connect agents to your world."]},
 steps: ["Write a function with typed parameters.", "Write a docstring explaining what it does and each argument.", "Decorate with `@tool` (or the framework's equivalent).", "Add it to the agent's tools list.", "Test that the model calls it correctly."],
 uses: [
  {t: "Travel time", rows: [["Tool", "`calculate_cargo_travel_time(origin, destination)` (haversine distance)"]]},
  {t: "Company data", rows: [["Tool", "`get_customer(customer_id)`"]]},
  {t: "Internal actions", rows: [["Tool", "`create_ticket(title, priority)`"]]}],
 helps: ["Domain-specific needs", "Exact calculations", "Connecting to private systems"],
 hurts: ["Vague docstrings", "Tools that throw unhelpful errors", "Too many custom tools in one agent"],
 oneliner: "A custom tool is a typed Python function, registered with a decorator like smolagents' @tool, whose name, type hints and docstring form the description the model uses to call it. Clear docs and helpful error messages matter as much as the code.",
 hook: "A custom key made for your odd-sized nut, clearly labelled."
},
{
 id: "planning-interval", emoji: "🗓️", name: "Planning steps",
 lead: "With `planning_interval`, the agent stops every few steps to write or update a plan: facts known, facts to find, next steps. It helps long tasks stay on track.",
 analogy: {emoji: "🧗", title: "a trekking group checking the map", paras: [
  "Every hour, the group stops, checks the map: where are we, where's camp, which trail next. Without stops they'd wander."],
  punch: "Planning steps are map checks on a long trek."},
 why: {paras: ["Long tasks drift: agents repeat searches or forget the goal. Regular re-planning keeps them focused; in class it removed hallucinated stadiums."]},
 steps: ["Set `planning_interval=4` (plan at start and every 4 steps).", "Agent writes facts given, facts to look up, and a plan.", "Executes steps.", "Updates the plan with what it learned.", "Continues until done."],
 uses: [
  {t: "Research tasks", rows: [["Effect", "Fewer repeated searches"]]},
  {t: "Multi-part questions", rows: [["Effect", "Each part tracked"]]},
  {t: "Data gathering", rows: [["Effect", "Clear list of what's still missing"]]}],
 helps: ["Long, multi-part tasks", "Agents that drift", "Debugging intentions"],
 hurts: ["Extra LLM calls", "Short tasks", "Plans that are never followed"],
 oneliner: "Planning steps make the agent periodically write and update an explicit plan of known facts, facts to find and next steps; in smolagents via planning_interval. It improves focus on long tasks at the cost of extra calls.",
 hook: "Map checks on a long trek."
},
{
 id: "manager-worker", emoji: "👔", name: "Manager agent and managed agents",
 lead: "A manager agent receives the big task and delegates parts to specialist agents (like a web agent), which each have their own tools and memory. The manager only sees their final answers.",
 analogy: {emoji: "🏢", title: "a manager and a researcher", paras: [
  "The manager asks the researcher: \"Bring me a clean list of locations with coordinates.\" The researcher's 40 browser tabs stay on their desk.",
  "The manager receives one neat page and makes the map."],
  punch: "Delegate the messy work; receive the clean summary."},
 why: {paras: ["A single agent doing everything piles all tool outputs into one context: costly, slow, and prone to hallucination. Splitting keeps each memory small and focused."]},
 steps: ["Define a worker agent with a name and description (\"Browses the web to find information\").", "Give the manager `managed_agents=[web_agent]` plus its own tools.", "The manager calls the worker like a tool with a sub-task.", "The worker runs its own loop and returns a final answer.", "The manager combines results."],
 uses: [
  {t: "Harry Potter locations map", rows: [["Worker", "Web agent: search + visit pages"], ["Manager", "Computes, plots the map"]]},
  {t: "Competitor research", rows: [["Workers", "One per competitor"], ["Manager", "Writes comparison"]]},
  {t: "Support", rows: [["Workers", "Billing agent, technical agent"], ["Manager", "Routes and replies"]]}],
 helps: ["Tasks with messy sub-tasks", "Different tools per part", "Keeping contexts small"],
 hurts: ["More LLM calls overall", "Details lost in hand-offs", "Delegation loops"],
 oneliner: "In a manager-worker setup, the manager delegates sub-tasks to specialised managed agents that run their own loops with separate memories and return only final answers, keeping each context small and focused. It trades extra calls for better focus and lower hallucination risk.",
 hook: "Delegate the 40 browser tabs; receive one neat page."
},
{
 id: "answer-checks", emoji: "✅", name: "Final answer checks",
 lead: "Before accepting the agent's final answer, run a check (code, or another model) that can reject it and make the agent keep working.",
 analogy: {emoji: "🧑‍🏫", title: "a teacher checking homework before you leave", paras: [
  "You hand in your homework; the teacher glances and says \"question 3 is missing\". You sit back down and finish it."],
  punch: "Don't let the agent leave until the homework passes the check."},
 why: {paras: ["Agents often stop too early or produce the wrong format. A check catches it automatically, without a human."]},
 steps: ["Write a check function: input = final answer (+ memory).", "Check format, content or quality (e.g. a vision model inspects the saved map).", "Return pass, or raise an error with the reason.", "On fail, the agent continues and fixes it."],
 uses: [
  {t: "Map generation", rows: [["Check", "GPT-4o looks at the saved image: PASS/FAIL"]]},
  {t: "JSON reports", rows: [["Check", "Validate against a schema"]]},
  {t: "Code answers", rows: [["Check", "Run tests"]]}],
 helps: ["Clear acceptance criteria", "Outputs that can be verified", "Unattended agents"],
 hurts: ["Endless loops if the check can never pass", "Weak checks giving false confidence", "Extra cost per attempt"],
 oneliner: "Final-answer checks validate an agent's proposed answer before it's accepted, with schema checks, tests or a judge model, and send it back to work on failure. They catch premature or malformed answers automatically, with a limit on attempts.",
 hook: "The teacher who won't let you leave until question 3 is done."
},
{
 id: "browser-agent", emoji: "🌐", name: "Browser agents",
 lead: "A browser agent controls a real web browser: it opens pages, clicks, scrolls, closes pop-ups and reads screenshots, like a person using a website.",
 analogy: {emoji: "🧑‍💻", title: "a helper using your laptop", paras: [
  "Instead of an API, the helper literally uses the website: types in the search box, scrolls, clicks \"next page\", and tells you what they found."],
  punch: "A browser agent uses websites the way you do."},
 why: {paras: ["Many sites have no API. Browser agents can work with them anyway, like OpenAI's Operator."]},
 steps: ["Start a browser (Selenium / helium / Playwright).", "Give the agent browser tools: go to, click, scroll, find text, close pop-ups.", "After each step, take a screenshot and add it to memory.", "A vision model reads the screenshot and decides the next action.", "Stop with a final answer."],
 uses: [
  {t: "Research on sites without APIs", rows: [["Task", "Collect details from Wikipedia and image sites"]]},
  {t: "Form filling (with approval)", rows: [["Task", "Fill a vendor portal form"]]},
  {t: "Testing websites", rows: [["Task", "Check a user flow works"]]}],
 helps: ["No API available", "Visual or interactive pages", "Repetitive web tasks"],
 hurts: ["Slow and brittle", "Bot detection (CAPTCHA, Cloudflare)", "Prompt injection from web pages; never give it logged-in accounts casually"],
 oneliner: "Browser agents drive a real browser through tools like navigate, click and scroll, using screenshots and a vision model to decide each next action. They work where no API exists, but they're slow, brittle and exposed to prompt injection, so I prefer APIs when available and isolate browser sessions.",
 hook: "A helper using your laptop: typing, scrolling, clicking like you."
}
];
