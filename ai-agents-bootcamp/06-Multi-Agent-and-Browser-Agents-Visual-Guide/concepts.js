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

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "custom-tool": {
  alt: "A toolbox of standard spanners doesn't fit the cycle's odd nut, so you get a custom key made, label it clearly, and add it to the box.",
  key: [["Standard spanners", "built-in tools (search, calculator)"], ["Odd-sized nut", "a job no built-in tool does: your API or database"], ["Custom key with a clear label", "a custom tool: a function with a clear name, description and typed inputs"]],
  draw: I => [
   I.box(18, 30, 360, 170, "Toolbox"),
   ...["search", "calculator", "web visit"].map((t, i) => [`<rect x="${36 + i * 110}" y="74" width="98" height="46" rx="8" class="box"/>`, I.text(85 + i * 110, 97, t, {size: 13})]),
   `<rect x="36" y="136" width="208" height="46" rx="8" class="box-o"/>`, I.text(140, 159, "get_cycle_part(size)", {size: 13.5, weight: 700}),
   I.person(470, 140, {c: "sky", label: "You"}), I.bubble(410, 30, 172, 56, ["\"Odd nut? Make a", "key and label it\""], {size: 13}),
   I.arrow(440, 160, 248, 160, {accent: true}),
   I.tag(140, 236, "custom tool + clear description", {w: 240}), I.tag(470, 236, "your API, your data", {w: 150, soft: true})
  ]},
 "planning-interval": {
  alt: "A trekking group walks a trail and stops every hour to check the map: where are we, where is camp, which trail next.",
  key: [["Walking", "normal action steps"], ["Stopping every hour to check the map", "planning_interval: a planning step every N steps"], ["\"Where are we, where's camp\"", "the plan update: facts so far and what's next"], ["Wandering without stops", "drifting off-goal on long tasks"]],
  draw: I => [
   `<path d="M30 220 C120 120 180 260 280 170 S430 80 560 70" class="ln dash nofill thick"/>`,
   ...[[150, 176], [330, 140]].map(([x, y]) => [I.box(x - 60, y - 120, 120, 54, null, {accent: true}), I.text(x, y - 102, "map check", {size: 13, weight: 600}), I.text(x, y - 82, "where next?", {size: 12, cls: "t soft"}), `<path d="M${x} ${y - 66} V${y - 10}" class="ln dash"/>`, `<circle cx="${x}" cy="${y}" r="9" class="f-orange"/>`]),
   `<path d="M556 70 l16 -26 l16 26 z" class="f-sky"/>`, I.text(572, 94, "camp", {size: 12.5, weight: 600}),
   I.person(60, 236, {c: "sky"}),
   I.tag(320, 276, "every N steps, stop and re-plan", {w: 240})
  ]},
 "manager-worker": {
  alt: "A researcher works with 40 browser tabs on their own desk and hands the manager one clean page of locations; the manager uses it to make the map.",
  key: [["Researcher's 40 tabs", "the worker agent's messy browsing context"], ["One clean page", "the short summary returned to the manager"], ["Manager making the map", "the manager agent keeps a clean context and does the final work"]],
  draw: I => [
   I.box(18, 24, 240, 200, "Researcher's desk"), I.stack(60, 150, 7, {w: 70, h: 54, dim: true}), I.text(160, 110, "40 tabs", {size: 14, weight: 600}), I.text(160, 132, "stay here", {size: 12.5, cls: "t soft"}),
   I.person(200, 196, {c: "sky"}),
   I.arrow(262, 124, 324, 124, {accent: true}), I.doc(332, 84, {w: 60, h: 80, hl: true}), I.text(362, 186, "one clean page", {size: 13, weight: 600}),
   I.arrow(400, 124, 450, 124, {accent: true}),
   I.person(510, 110, {c: "orange", label: "Manager"}), I.text(510, 196, "→ makes the map", {size: 13}),
   I.tag(138, 266, "worker agent", {w: 120, soft: true}), I.tag(470, 266, "manager keeps a clean context", {w: 220})
  ]},
 "answer-checks": {
  alt: "You hand in homework; the teacher glances and says question 3 is missing; you sit back down, finish it, and then leave.",
  key: [["Handing in homework", "the agent's final answer"], ["Teacher's quick glance", "final_answer_checks: functions that validate the answer"], ["\"Question 3 is missing\"", "a failed check, sent back as feedback"], ["Finishing it", "the agent keeps working until the checks pass"]],
  draw: I => [
   I.person(60, 140, {c: "sky", label: "You = agent"}),
   I.doc(130, 80, {w: 56, h: 72}), I.arrow(194, 116, 260, 116, {accent: true}),
   I.person(320, 140, {c: "orange", label: "Teacher = check"}), I.bubble(360, 30, 200, 50, "\"Q3 is missing!\"", {accent: true}),
   I.arrow(300, 196, 100, 196, {dash: true, curve: [200, 250], label: "sit back, finish it", lx: 200, ly: 250}),
   I.box(450, 130, 132, 80, null), I.text(516, 156, "all checks pass", {size: 13, weight: 600}), I.tick(516, 188),
   I.arrow(360, 150, 446, 166)
  ]},
 "browser-agent": {
  alt: "A helper uses a website on your laptop like a person would: typing in the search box, scrolling, clicking 'next page', and reporting what they found.",
  key: [["Using the website directly", "a browser agent driving a real browser (Selenium, Playwright, Helium)"], ["Search box, scroll, next page", "browser actions as tools: type, click, scroll, go back"], ["Screenshot after each step", "the observation: what's on the screen now"], ["No API needed", "works on sites without an API, but slower and more fragile"]],
  draw: I => [
   I.box(18, 20, 400, 250, null),
   `<rect x="18" y="20" width="400" height="30" rx="10" class="f-panel"/>`, ...[0, 1, 2].map(i => `<circle cx="${38 + i * 16}" cy="35" r="5" class="f-soft"/>`),
   `<rect x="48" y="70" width="250" height="34" rx="8" class="box-o"/>`, I.text(60, 87, "best biryani Hyderabad", {size: 13.5, anchor: "start"}),
   `<rect x="310" y="70" width="80" height="34" rx="8" class="f-orange"/>`, I.text(350, 87, "Search", {size: 13, cls: "t on-o", weight: 600}),
   ...[0, 1, 2].map(i => `<rect x="48" y="${122 + i * 32}" width="${290 - i * 40}" height="20" rx="4" class="f-panel"/>`),
   `<rect x="290" y="228" width="100" height="30" rx="8" class="box"/>`, I.text(340, 243, "Next page →", {size: 12.5, weight: 600}),
   `<rect x="398" y="60" width="10" height="200" rx="5" class="f-panel"/><rect x="398" y="90" width="10" height="50" rx="5" class="f-sky"/>`,
   I.person(500, 140, {c: "sky", label: "Helper = agent"}),
   I.tag(500, 236, "types, scrolls, clicks", {w: 160})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
