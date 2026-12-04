{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* hero ticker + nav */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* ---------- RGB builder ---------- */
const pyStr = s => '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
const renderRGB = () => {
  const r = $("#fRole").value, g = $("#fGoal").value, b = $("#fBack").value, t = $("#fTopic").value;
  $("#rgbCode").innerHTML = `planner = <span class="y">Agent</span>(\n    role=<span class="a">${esc(pyStr(r))}</span>,\n    goal=<span class="a">${esc(pyStr(g))}</span>,\n    backstory=<span class="a">${esc(pyStr(b))}</span>,\n    allow_delegation=<span class="o">False</span>,\n    verbose=<span class="o">True</span>)\n\ncrew.kickoff(inputs={<span class="a">"topic"</span>: <span class="a">${esc(pyStr(t))}</span>})`;
  const fill = s => esc(s).replace(/\{topic\}/g, `<span class="t">${esc(t)}</span>`);
  $("#rgbPrompt").innerHTML = `<span class="d">≈ system prompt the LLM receives</span>\nYou are ${fill(r)}. ${fill(b)}\nYour personal goal is: ${fill(g)}\n\n<span class="d">+ tool list and descriptions (if any)\n+ format instructions: Thought: … / Action: … / Action Input: … / Observation: …\n  … Final Answer: …</span>\n\n<span class="d">user message ≈</span>\nCurrent Task: <span class="d">{the task description}</span>\nThis is the expected criteria for your final answer: <span class="d">{expected_output}</span>\n<span class="d">+ context: outputs of previous tasks</span>`;
};
["#fRole", "#fGoal", "#fBack", "#fTopic"].forEach(id => $(id).addEventListener("input", renderRGB)); renderRGB();

/* ---------- process lanes ---------- */
const PR = [
  {lanes: [["Planner", [[0, 30, "plan"]]], ["Writer", [[30, 40, "write"]]], ["Editor", [[70, 25, "edit"]]]], out: "<b>Sequential</b> (default): a relay race. Each task waits for the previous one and receives its output as context. Simple and predictable; total time = sum of tasks.", how: "Process.sequential"},
  {lanes: [["Manager", [[0, 8, "assign", 1], [38, 6, "review", 1], [84, 10, "review", 1]]], ["Researcher", [[8, 30, "research"]]], ["Writer", [[44, 40, "write"]]]], out: "<b>Hierarchical</b>: a manager (manager_llm or manager_agent) receives the goal, decides who does what, reviews results and can re-assign. No pre-planned order; more flexible, more LLM calls.", how: "Process.hierarchical + manager_llm=…"},
  {lanes: [["Researcher A", [[0, 35, "docs 1–200"]]], ["Researcher B", [[0, 30, "docs 201–400"]]], ["Researcher C", [[0, 38, "docs 401–600"]]], ["Merger", [[38, 20, "merge"]]]], out: "<b>Parallel</b>: independent tasks run at the same time (e.g. 5 agents × 200 documents each), then a task merges results. Saves time, not tokens.", how: "Task(async_execution=True) + a later task with context=[…]"},
  {lanes: [["Lead", [[0, 8, "split", 1]]], ["Team 1: research", [[8, 25, "research"]]], ["Team 1: write", [[33, 30, "write"]]], ["Team 2: design", [[8, 30, "visuals"]]], ["Team 2: review", [[38, 20, "review"]]]], out: "<b>Hybrid</b>: a leader splits work, and each branch runs its own sequence. Mixes hierarchical and sequential.", how: "Usually CrewAI Flows (several crews/steps orchestrated in code)"},
  {lanes: [["Monitor A", [[0, 10, "update"], [30, 10, "update"], [60, 10, "update"]]], ["Monitor B", [[12, 10, "update"], [45, 10, "update"], [80, 10, "update"]]]], out: "<b>Async</b>: agents work independently and post updates periodically, regardless of others. No waiting for completion.", how: "async_execution / Flows with independent steps"}
];
let pr = 0;
const renderPr = () => {
  $$("#prSeg button").forEach(b => b.classList.toggle("on", +b.dataset.p === pr));
  const p = PR[pr];
  $("#lanes").innerHTML = p.lanes.map(([n, bars]) => `<div class="lane"><span>${esc(n)}</span><div class="tr">${bars.map(([s, w, l, m]) => `<i class="${m ? "m" : ""}" style="left:${s}%;width:${w}%">${esc(l)}</i>`).join("")}</div></div>`).join("") + '<div class="lane"><span></span><span class="small muted">time →</span></div>';
  const end = Math.max(...p.lanes.flatMap(([, bars]) => bars.map(([s, w]) => s + w)));
  $("#prOut").innerHTML = `${p.out}<br><span class="small"><b>In CrewAI:</b> <code>${esc(p.how)}</code> · finishes at ~${end}% of the time scale.</span>`;
};
$$("#prSeg button").forEach(b => b.addEventListener("click", () => { pr = +b.dataset.p; renderPr(); })); renderPr();

/* ---------- blog crew ---------- */
const BL = [
  ["Content Planner", "plan", "Trends, key players, audience, outline, SEO keywords.", '<span class="y"># Agent: Content Planner</span>\n<span class="d">## Task: 1. Prioritize the latest trends, key players, and noteworthy news on Artificial Intelligence…</span>\n<span class="a">## Final Answer:</span>\n**Latest trends:** generative AI in business, AI regulation, AI in healthcare…\n**Key players:** OpenAI, Google DeepMind, Anthropic, Meta, NVIDIA…\n**Target audience:** business leaders and tech enthusiasts; pain points: hype vs value, skills gap\n**Outline:** Intro · How AI is changing work · Risks and regulation · Getting started · Call to action\n**SEO keywords:** artificial intelligence, generative AI, AI in business…'],
  ["Content Writer", "write", "Markdown blog post from the plan; 2–3 paragraphs per section.", '<span class="y"># Agent: Content Writer</span>\n<span class="d">## Task: 1. Use the content plan to craft a compelling blog post on Artificial Intelligence…</span>\n<span class="d">(context: the planner\'s final answer)</span>\n<span class="a">## Final Answer:</span>\n```markdown\n# Artificial Intelligence: From Hype to Everyday Value\n## How AI Is Changing the Way We Work\nGenerative AI has moved from labs into everyday tools…\n## Navigating Risks and Regulation\n…\n```'],
  ["Editor", "edit", "Proofread for grammar and brand voice; balanced viewpoints.", '<span class="y"># Agent: Editor</span>\n<span class="d">## Task: Proofread the given blog post for grammatical errors and alignment with the brand\'s voice.</span>\n<span class="a">## Final Answer:</span>\n```markdown\n# Artificial Intelligence: From Hype to Everyday Value\n…(tightened wording, consistent tone, opinions marked as opinions)…\n```\n\n<span class="d">result.raw → split out the markdown → Markdown(markdown_content)</span>']
];
let bI = 0;
const renderBlog = () => {
  $("#blogAgents").innerHTML = BL.map(([n, t, d], i) => `<div class="ag ${i < bI ? "done" : i === bI ? "on" : ""}"><h4>${i + 1}. ${esc(n)}</h4><span class="small">task: <b>${t}</b></span><br><span class="small muted">${esc(d)}</span></div>`).join("");
  $("#blogOut").innerHTML = bI ? BL.slice(0, bI).map(x => x[3]).join("\n\n") : '<span class="d">crew.kickoff(inputs={"topic": "Artificial Intelligence"})</span>';
  $("#blogRun").disabled = bI >= BL.length; $("#blogRun").textContent = bI >= BL.length ? "Article ready" : `Run task ${bI + 1}: ${BL[bI][1]}`;
};
$("#blogRun").addEventListener("click", () => { bI++; renderBlog(); }); $("#blogReset").addEventListener("click", () => { bI = 0; renderBlog(); }); renderBlog();

$("#blogCode").innerHTML = '<span class="o">from</span> crewai <span class="o">import</span> Agent, Task, Crew\n\nplanner = Agent(role=<span class="a">"Content Planner"</span>, goal=<span class="a">"Plan engaging and factually accurate content on {topic}"</span>, backstory=<span class="a">"…"</span>, allow_delegation=<span class="o">False</span>, verbose=<span class="o">True</span>)\nwriter  = Agent(role=<span class="a">"Content Writer"</span>, goal=<span class="a">"Write insightful and factually accurate opinion piece about the topic: {topic}"</span>, backstory=<span class="a">"…"</span>)\neditor  = Agent(role=<span class="a">"Editor"</span>, goal=<span class="a">"Edit a given blog post to align with the writing style of the organization."</span>, backstory=<span class="a">"…"</span>)\n\nplan = Task(description=<span class="a">"1. Prioritize the latest trends… 4. Include SEO keywords…"</span>,\n            expected_output=<span class="a">"A comprehensive content plan document…"</span>, agent=planner)\nwrite = Task(description=<span class="a">"1. Use the content plan to craft a compelling blog post on {topic}…"</span>,\n             expected_output=<span class="a">"A well-written blog post in markdown format… each section should have 2 or 3 paragraphs."</span>, agent=writer)\nedit = Task(description=<span class="a">"Proofread the given blog post for grammatical errors and alignment with the brand\'s voice."</span>,\n            expected_output=<span class="a">"A well-written blog post in markdown format…"</span>, agent=editor)\n\ncrew = Crew(agents=[planner, writer, editor], tasks=[plan, write, edit], verbose=<span class="o">False</span>)\nresult = crew.kickoff(inputs={<span class="a">"topic"</span>: <span class="a">"Artificial Intelligence"</span>})';

/* ---------- outreach ---------- */
const renderOut = () => {
  const v = {lead_name: $("#iLead").value, industry: $("#iInd").value, key_decision_maker: $("#iKdm").value, position: $("#iPos").value, milestone: $("#iMil").value};
  const f = s => esc(s).replace(/\{(\w+)\}/g, (m, k) => `<b>${esc(v[k] ?? m)}</b>`);
  $("#taskFill").innerHTML = `<h4>lead_profiling (sales_rep_agent)</h4><p class="small">${f("Conduct an in-depth analysis of {lead_name}, a company in the {industry} sector that recently showed interest in our solutions. Utilize all available data sources to compile a detailed profile, focusing on key decision-makers, recent business developments, and potential needs…")}</p><h4>personalized_outreach_task (lead_sales_rep_agent)</h4><p class="small" style="margin:0">${f("Using the insights gathered from the lead profiling report on {lead_name}, craft a personalized outreach campaign aimed at {key_decision_maker}, the {position} of {lead_name}. The campaign should address their recent {milestone} and how our solutions can support their goals…")}</p>`;
  $("#outTrace").innerHTML = `<span class="y"># Agent: Sales Representative</span>\n<span class="t">Thought:</span> To gather information about ${esc(v.lead_name)}, it would be best to start by searching the internet.\n<span class="o">Using tool:</span> Search the internet with Serper\n<span class="o">Tool input:</span> {"search_query": "${esc(v.lead_name)} company profile"}\n<span class="a">Tool output:</span> …official website, LinkedIn page, Crunchbase…\n<span class="t">Thought:</span> These sources will help; let me read our instructions for companies of this size.\n<span class="o">Using tool:</span> List files in directory → Read a file's content\n<span class="a">Final Answer:</span> Profile: background, key personnel (${esc(v.key_decision_maker)}, ${esc(v.position)}), recent milestones, needs, engagement strategy\n\n<span class="y"># Agent: Lead Sales Representative</span>\n<span class="d">(context: the profile above)</span>\n<span class="t">Thought:</span> Make sure the drafts reflect accurate, up-to-date information.\n<span class="o">Using tool:</span> Search the internet with Serper · Sentiment Analysis Tool → "positive"\n<span class="a">Final Answer:</span>\nDraft 1, Subject: New dimensions in ${esc(v.industry.toLowerCase())}\nDear ${esc(v.key_decision_maker.split(" ")[0])}, I hope this message finds you well. Congratulations on the recent ${esc(v.milestone)}…\nDraft 2, Subject: Enhancing ${esc(v.lead_name)} with collaborative tools…\nDraft 3, Subject: Data-informed decisions at ${esc(v.lead_name)}…`;
};
["#iLead", "#iInd", "#iKdm", "#iPos", "#iMil"].forEach(id => $(id).addEventListener("input", renderOut)); renderOut();

$("#toolCode").innerHTML = '<span class="o">from</span> crewai_tools <span class="o">import</span> SerperDevTool, DirectoryReadTool, FileReadTool\n<span class="o">from</span> crewai.tools <span class="o">import</span> BaseTool\n\ndirectory_read_tool = DirectoryReadTool(directory=<span class="a">"./instructions"</span>)\nfile_read_tool = FileReadTool()\nserper_dev_tool = SerperDevTool()          <span class="d"># needs SERPER_API_KEY</span>\n\n<span class="o">class</span> <span class="y">SentimentAnalysisTool</span>(BaseTool):\n    name: str = <span class="a">"Sentiment Analysis Tool"</span>\n    description: str = (<span class="a">"Analyzes the sentiment of text "\n        "to ensure positive and engaging communication."</span>)\n    <span class="o">def</span> _run(self, argument: str) -> str:\n        <span class="o">return</span> <span class="e">"positive"</span>          <span class="d"># placeholder: always positive!</span>\n\nlead_profiling = Task(\n    description=<span class="a">"Conduct an in-depth analysis of {lead_name}…"</span>,\n    expected_output=<span class="a">"A comprehensive report on {lead_name}…"</span>,\n    <span class="y">tools=[serper_dev_tool, directory_read_tool, file_read_tool]</span>,\n    agent=sales_rep_agent)\n\npersonalized_outreach_task = Task(\n    description=<span class="a">"Using the insights gathered from the lead profiling report on {lead_name}…"</span>,\n    expected_output=<span class="a">"A series of personalized email drafts…"</span>,\n    <span class="y">tools=[serper_dev_tool, SentimentAnalysisTool()]</span>,\n    agent=lead_sales_rep_agent)\n\ncrew = Crew(agents=[sales_rep_agent, lead_sales_rep_agent],\n            tasks=[lead_profiling, personalized_outreach_task],\n            memory=<span class="o">True</span>, verbose=<span class="o">False</span>)\nresult = crew.kickoff(inputs={<span class="a">"lead_name"</span>: <span class="a">"DeepLearningAI"</span>, <span class="a">"industry"</span>: <span class="a">"Online Learning Platform"</span>,\n    <span class="a">"key_decision_maker"</span>: <span class="a">"Andrew Ng"</span>, <span class="a">"position"</span>: <span class="a">"CEO"</span>, <span class="a">"milestone"</span>: <span class="a">"product launch"</span>})';

/* ---------- interview ---------- */
const QA = [
  ["What are CrewAI's core building blocks?", "Agents (role, goal, backstory, optional llm/tools), Tasks (description, expected_output, agent, tools, context), and a Crew (agents, tasks, process) run with kickoff(inputs).", ""],
  ["Why is CrewAI called low-code?", "Definitions read almost like English job descriptions and work orders; the framework builds the prompts, ReAct loop and hand-offs for you.", "It's still Python."],
  ["Sequential vs hierarchical process?", "Sequential runs tasks in list order, passing outputs as context. Hierarchical adds a manager LLM/agent that delegates tasks and reviews results dynamically.", ""],
  ["How do you run CrewAI tasks in parallel?", "Mark independent tasks with async_execution=True and give a later task context=[those tasks] to merge; for complex pipelines use Flows.", ""],
  ["Where do you attach tools?", "On agents (available for all their tasks) or on tasks (for that task). The course attached them to tasks.", ""],
  ["How do you write a custom tool?", "Subclass BaseTool with name, description and _run(), or use the @tool decorator; make _run actually do the work and return useful text.", ""],
  ["Why might outputs vary between runs?", "LLM sampling, different search results, and vague expected_output (\"a series of drafts\"). Tight output specs and structured outputs reduce variance.", ""],
  ["CrewAI vs LangGraph?", "CrewAI: fastest way to prototype role-based multi-agent teams. LangGraph: explicit state, edges, checkpoints and human-in-the-loop for production control. Prototype in one, productionize in the other.", ""],
  ["What's the argument of 'SLMs are the future of agentic AI'?", "Most agent invocations are narrow, repetitive tasks; small models (≲10B params) are sufficient, cheaper and faster, so systems should default to SLMs and use large models selectively.", ""],
  ["How would you make the outreach crew production-ready?", "Real sentiment/compliance checks, a human approving every email, rate limits, unsubscribe/consent handling, logging and evaluation of draft quality.", ""]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["CrewAI", "Python framework for role-based multi-agent crews."],
  ["Agent", "A role with a goal, backstory, model and tools."],
  ["Task", "A work order: description, expected output, assigned agent."],
  ["Crew", "Agents + tasks + process."],
  ["kickoff()", "Starts the crew with input values."],
  ["Role / Goal / Backstory", "The three fields defining an agent's persona."],
  ["expected_output", "What the task must hand in; controls format and length."],
  ["context", "Other tasks whose outputs a task receives."],
  ["Process.sequential", "Tasks run in order, passing outputs along."],
  ["Process.hierarchical", "A manager delegates and reviews."],
  ["async_execution", "Task flag to run without waiting."],
  ["Flows", "CrewAI feature for orchestrating crews and steps in code."],
  ["allow_delegation", "Whether an agent may hand work to coworkers."],
  ["memory=True", "Crew keeps short/long-term memory across tasks."],
  ["SerperDevTool", "Google search tool via serper.dev."],
  ["BaseTool", "Base class for custom CrewAI tools."],
  ["Orchestration", "Deciding which agent works when."],
  ["Outbound marketing", "Reaching out to potential customers proactively."],
  ["SLM", "Small language model (roughly < 10B parameters)."],
  ["Portkey", "LLM gateway with routing and observability."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
