{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* hero ticker */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* ---------- papers ---------- */
const PAPERS = [
  ["Jan 2022", "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", "Wei et al., Google", "Showing the model step-by-step worked examples makes it reason far better on multi-step problems. The \"think\" part of agents."],
  ["Oct 2022", "ReAct: Synergizing Reasoning and Acting in Language Models", "Yao et al., Princeton & Google", "Interleave reasoning (thoughts) with actions (tool calls) and observations. The loop inside almost every agent framework."],
  ["Feb 2023", "Toolformer: Language Models Can Teach Themselves to Use Tools", "Schick et al., Meta", "A model can learn when and how to call APIs (calculator, search, calendar) by itself. The \"body\" part of agents."],
  ["Apr 2023", "Generative Agents: Interactive Simulacra of Human Behavior", "Park et al., Stanford & Google", "25 LLM-powered characters in a simulated town, with memory, reflection and planning. Showed believable, long-running agent behaviour."]
];
$("#papers").innerHTML = PAPERS.map(([d, t, a, w]) => `<div class="tlrow"><b>${d}</b><div><h4 style="margin:0 0 2px">${esc(t)}</h4><p class="small muted" style="margin:0 0 4px">${esc(a)}</p><p class="small" style="margin:0">${esc(w)}</p></div></div>`).join("");

/* ---------- ReAct demo ---------- */
const RE = [
  ['<span class="d">user ›</span> Plan our 7-day Spain trip for 3 people, 14–21 Dec 2025, from Pune.'],
  ['<span class="o">Thought:</span> First I need flight options from Pune to Madrid on 14 Dec for 3 people.', '<span class="t">Action:</span> search_flights(from="PNQ", to="MAD", date="2025-12-14", passengers=3)', '<span class="a">Observation:</span> 3 options; cheapest ₹62,400 per person, 1 stop via Dubai.'],
  ['<span class="o">Thought:</span> Hotels in Madrid for 14–17 Dec with good reviews, under budget.', '<span class="t">Action:</span> search_hotels(city="Madrid", checkin="2025-12-14", checkout="2025-12-17", min_rating=4.2)', '<span class="a">Observation:</span> 5 hotels; best value ₹7,800/night, 4.5★, central.'],
  ['<span class="o">Thought:</span> Before booking anything, everyone\'s leave must be approved.', '<span class="t">Action:</span> send_email(to="manager@…", subject="Leave request 14–21 Dec")', '<span class="a">Observation:</span> Reply received: "Approved."'],
  ['<span class="o">Thought:</span> Day plan: Madrid (3 days) → Seville (2) → Barcelona (2), so no day is lost to long transfers.', '<span class="t">Action:</span> book_flight(option_id=1) · book_hotel(hotel_id=3)', '<span class="a">Observation:</span> Booked. PNR K7Q2XA, hotel confirmation #88213.'],
  ['<span class="o">Thought:</span> Point B reached: flights, hotels, leave, itinerary.', '<span class="a">Final answer:</span> Here is your itinerary and the bookings…']
];
let reI = 0;
const renderRe = () => { $("#reactDemo").innerHTML = RE.slice(0, reI + 1).flat().join("\n"); $("#reactNext").disabled = reI >= RE.length - 1; };
$("#reactNext").addEventListener("click", () => { reI = Math.min(RE.length - 1, reI + 1); renderRe(); });
$("#reactReset").addEventListener("click", () => { reI = 0; renderRe(); });
renderRe();

/* ---------- build the definition ---------- */
const DEF = [
  {add: ["Takes you from point A to point B", "…and adds value: saves time or money"], counter: "<b>Counter-example:</b> a car, or a flight, also takes you from A to B and saves time. Too generic: dig deeper."},
  {add: ["Makes decisions on its own and plans"], counter: "<b>Counter-example:</b> a self-driving car decides and plans too. Still something missing."},
  {add: ["Has access to tools: search, scrape websites, draft emails, book (even 2FA)"], counter: "With tools, it no longer just thinks: it acts. Where does it act?"},
  {add: ["Interacts with the external environment on your behalf (websites, inboxes, calendars)"], counter: "The sales example adds a problem: what if it marks a lead wrongly and a manager corrects it?"},
  {add: ["Has memory of what happened before", "Takes human-in-the-loop feedback and improves"], counter: "Good. But why is this bootcamp happening in 2025 and not 2015?"},
  {add: ["Does all of this using a large language model (its brain)"], counter: '<span class="pill g">complete</span> The definition the class built: <b>A→B · value · tools · decide · plan · environment · memory · human in the loop · LLM</b>. One nuance left: <a href="#agency">how much control it has</a>.'}
];
let dfI = 0;
const renderDf = () => {
  const all = DEF.flatMap((d, i) => d.add.map(a => [a, i]));
  $("#dfList").innerHTML = all.map(([a, i]) => `<div class="${i > dfI ? "off" : i === dfI ? "new" : ""}">${esc(a)}</div>`).join("");
  $("#dfCounter").innerHTML = DEF[dfI].counter;
  $("#dfStep").textContent = `Attempt ${dfI + 1} of ${DEF.length}`;
  $("#dfPrev").disabled = dfI === 0; $("#dfNext").disabled = dfI === DEF.length - 1;
};
$("#dfNext").addEventListener("click", () => { dfI++; renderDf(); });
$("#dfPrev").addEventListener("click", () => { dfI--; renderDf(); });
renderDf();

/* ---------- sales workflow ---------- */
const SALES = [
  ["Find prospects on LinkedIn", "LinkedIn access / search", false],
  ["Send cold emails", "Email drafting + sending", false],
  ["Book a Zoom discovery call (if they reply)", "Calendar booking", false],
  ["Have the discovery call", "A human, for now", true],
  ["Send a follow-up email", "Email", false],
  ["Transcribe the call; read the sentiment of emails and transcript", "Speech-to-text + LLM", false],
  ["Record in the sheet and classify hot / cold lead", "CRM access + decision", false]
];
let slOn = SALES.map(() => false);
const renderSl = () => {
  $("#salesSteps").innerHTML = SALES.map(([n, tool, human], i) => `<button class="doc ghost" data-i="${i}" style="text-align:left;grid-template-columns:minmax(0,1fr) auto;min-height:44px;cursor:${human ? "default" : "pointer"};background:var(--bg);color:var(--ink);font:15px Inter,sans-serif;margin-bottom:6px;width:100%" ${human ? "disabled" : ""}><span><b>${i + 1}.</b> ${esc(n)}<br><span class="small muted">tool: ${esc(tool)}</span></span><span class="pill ${human ? "b" : slOn[i] ? "g" : "o"}">${human ? "human" : slOn[i] ? "agent" : "manual"}</span></button>`).join("");
  $$("#salesSteps button:not([disabled])").forEach(b => b.addEventListener("click", () => { slOn[+b.dataset.i] = !slOn[+b.dataset.i]; renderSl(); }));
  const manual = SALES.filter((s, i) => !s[2] && !slOn[i]).length, auto = slOn.filter(Boolean).length;
  const mail = slOn[0] && slOn[1] ? "5,000" : slOn[1] ? "500" : "50";
  $("#slMail").textContent = mail; $("#slPpl").textContent = Math.max(1, Math.round(1 + manual * 1.3));
  let msg;
  if (!auto) msg = "Everything is manual: one salesperson manages about 50 emails a day. Click steps to hand them to the agent.";
  else if (!slOn[6]) msg = '<span class="pill o">automation</span> The agent does the busywork, but a human still makes the key <b>decision</b> (hot or cold). That\'s useful automation with low agency.';
  else msg = '<span class="pill g">agent</span> The agent now makes the <b>decision</b> (hot or cold) from transcripts and emails, so it has high agency. Add a manager reviewing its labels (human in the loop) and remembering corrections (memory).';
  $("#slOut").innerHTML = msg;
};
renderSl();

/* ---------- pyramid ---------- */
const PYR = [["Actions (tools)", 40, "#ff9a4d", "Booking, emailing, clicking: the body acting on the decisions."], ["Decision-making", 58, "#ffc08a", "Which flight? Hot or cold lead? Hire or not? Decisions come from reading and understanding the options."], ["Planning", 76, "#8fd0f5", "Day 1 Madrid, day 2 nearby, not across the country. Planning is reasoning expressed in language."], ["Language", 96, "#4fb3e8", "The foundation. Transformers (2017) made models understand form and meaning of language, so everything above became possible."]];
$("#pyr").innerHTML = PYR.map(([n, w, c], i) => `<div role="button" tabindex="0" data-i="${i}" style="width:${w}%;background:${c};cursor:pointer">${esc(n)}</div>`).join("");
$$("#pyr div").forEach(d => { const f = () => { $("#pyrOut").textContent = PYR[+d.dataset.i][3]; }; d.addEventListener("click", f); d.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });

/* ---------- agency levels ---------- */
const LV = [
  ["☆☆☆", "Simple processor", "The LLM's output has no impact on program flow.", "process_llm_output(llm_response)", "Summarize this text; translate this email.", "Not an agent: just an LLM call."],
  ["★☆☆", "Router", "The LLM's output decides an if/else branch.", "if llm_decision(): path_a()\nelse: path_b()", "Route a support ticket to billing or tech.", "Minimal agency."],
  ["★★☆", "Tool caller", "The LLM decides which function runs, with which arguments.", "run_function(llm_chosen_tool, llm_chosen_args)", "ChatGPT deciding to search the web for \"What is Vizuara AI Labs?\" (the class example).", "An agent, but low agency: it used one tool and made no further decisions."],
  ["★★★", "Multi-step agent", "The LLM controls iteration: what to do next, and when to stop.", "while llm_should_continue():\n    execute_next_step()", "The Spain trip planner, the sales pipeline, the hiring screener.", "High agency: plans, decides and acts over many steps. This is where enterprises see value."],
  ["★★★", "Multi-agent", "One agentic workflow can start another.", "if llm_trigger():\n    execute_agent()", "A travel agent that calls a booking agent and an email agent.", "Highest agency: built later in the bootcamp with CrewAI."]
];
let lvI = 2;
const renderLv = () => {
  $("#lvList").innerHTML = LV.map(([s, n], i) => `<button class="lvl ${i === lvI ? "on" : ""}" data-i="${i}"><b>${s}</b><span>${esc(n)}</span></button>`).join("");
  $$("#lvList .lvl").forEach(b => b.addEventListener("click", () => { lvI = +b.dataset.i; renderLv(); }));
  const [s, n, what, code, ex, verdict] = LV[lvI];
  $("#lvCard").innerHTML = `<h4>${s} ${esc(n)}</h4><p>${esc(what)}</p><div class="term" style="min-height:0">${esc(code)}</div><p style="margin-top:10px"><b>Example:</b> ${esc(ex)}</p><p style="margin:0"><b>Verdict:</b> ${esc(verdict)}</p>`;
};
renderLv();

/* ---------- is it an agent ---------- */
const CK = ["A→B + value", "LLM", "Tools", "Decides", "Plans", "External world", "Memory", "Human feedback"];
const TS = [
  ["A car", [1, 0, 0, 0, 0, 0, 0, 0], "Not an agent", "It takes you from A to B and saves time, but makes no decisions and uses no LLM. This was the first counter-example in class."],
  ["A self-driving car", [1, 0, 0, 1, 1, 1, 0, 0], "Not an LLM agent", "It decides and plans in the real world: an autonomous system, but not the LLM-based agent this bootcamp means. The second counter-example."],
  ["ChatGPT answering from its own knowledge (no tools)", [1, 1, 0, 0, 0, 0, 0, 0], "Not an agent: an LLM", "A brain without a body. It can write and explain, but can't act or check anything outside itself."],
  ["ChatGPT searching the web for \"What is Vizuara AI Labs?\"", [1, 1, 1, 0, 0, 1, 0, 0], "Agent, low agency (★★☆)", "LLM + tool is the minimum. It used one tool and took no further decisions, which is why the class split yes/no."],
  ["An Excel macro that emails a weekly report", [1, 0, 1, 0, 0, 1, 0, 0], "Automation, not an agent", "It acts with tools on a fixed schedule, but nothing is decided by a language model: the code decides everything."],
  ["The Spain trip planner", [1, 1, 1, 1, 1, 1, 1, 1], "Agent, high agency (★★★)", "Searches, compares, decides, plans an itinerary, emails managers, books, and remembers preferences."],
  ["The sales lead pipeline", [1, 1, 1, 1, 1, 1, 1, 1], "Agent, high agency (★★★)", "It classifies hot or cold leads from transcripts, learns from manager corrections, and sends far more emails than a person."],
  ["A travel agent that calls a booking agent and an email agent", [1, 1, 1, 1, 1, 1, 1, 1], "Multi-agent (★★★)", "One agentic workflow starting others: the top of the agency scale."]
];
const qBtn = (i, t) => `<button class="doc ghost" data-i="${i}" style="text-align:left;grid-template-columns:minmax(0,1fr);min-height:44px;cursor:pointer;background:var(--bg);color:var(--ink);font:15px Inter,sans-serif">${esc(t)}</button>`;
$("#tsQs").innerHTML = TS.map((t, i) => qBtn(i, t[0])).join("");
$("#tsChecks").innerHTML = CK.map(c => `<span>${esc(c)}</span>`).join("");
$$("#tsQs button").forEach(b => b.addEventListener("click", () => {
  $$("#tsQs button").forEach(x => x.classList.toggle("win", x === b));
  const t = TS[+b.dataset.i];
  $("#tsChecks").innerHTML = CK.map((c, i) => `<span class="${t[1][i] ? "y" : "n"}">${esc(c)}</span>`).join("");
  $("#tsOut").innerHTML = `<b>${esc(t[2])}.</b> ${esc(t[3])}`;
}));

/* ---------- hiring agent ---------- */
const HT = [["Search", false], ["Visit HireFlix", false], ["Download videos", false], ["Speech-to-text", true], ["LLM analyses transcripts", true], ["Rank candidates", true], ["Manager review → memory", true]];
let hrN = 0;
const renderHr = () => {
  $("#hrTools").innerHTML = HT.map(([n], i) => `<button data-i="${i}" class="${i < hrN ? "on" : ""}">${i + 1}. ${esc(n)}</button>`).join("");
  $$("#hrTools button").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i; hrN = i < hrN ? i : i + 1; renderHr(); }));
  const L = ['<span class="d">point A ›</span> 500 video interviews stored on HireFlix'];
  HT.slice(0, hrN).forEach(([n, llm], i) => L.push(`<span class="${llm ? "t" : "o"}">${i + 1}. ${esc(n)}</span>${llm ? '  <span class="d">← needs a language model</span>' : ""}`));
  if (hrN >= 6) L.push('<span class="a">point B ›</span> a ranked shortlist of good candidates');
  $("#hrPipe").innerHTML = L.join("\n");
  let msg;
  if (hrN === 0) msg = "Click the tools in order to build the agent.";
  else if (hrN < 4) msg = "These steps were possible long before LLMs: scraping and downloading are ordinary automation.";
  else if (hrN < 6) msg = "Now the LLM does work that used to need a person: understanding speech and judging an answer.";
  else if (hrN === 6) msg = '<span class="pill g">point B</span> The agent decides (quality judgement, ranking), so it has <b>high agency</b>. What\'s missing? Something to catch its mistakes.';
  else msg = '<span class="pill g">complete</span> A manager spot-checks 10–15 videos, flags poor rankings, and the feedback is stored in <b>memory</b> so it doesn\'t repeat the mistake. Every ingredient of the definition is present.';
  $("#hrOut").innerHTML = msg;
};
renderHr();

/* ---------- interview ---------- */
const QA = [
  ["What is an AI agent?", "A system that takes you from a start state to a goal and adds value, using an LLM to decide and plan, tools to act in the external world, memory, and human feedback.", "Anchor it in an example: point A, point B, the tools, the decision points, where a human checks."],
  ["How is an agent different from an LLM?", "An LLM is the brain: it understands and generates text. An agent adds a body (tools), plus a loop that lets the LLM decide actions, observe results and continue.", "LLM + tools = a minimal agent; add planning and reasoning for higher agency."],
  ["What does \"level of agency\" mean?", "How much of the program's control flow the LLM decides, from none (simple processor) to routing, tool calling, multi-step loops and multi-agent.", "More agency means more value, but also more risk and harder evaluation."],
  ["Is ChatGPT with web search an agent?", "Yes, with low agency: an LLM using one tool, making no further decisions or plans.", "That's why the class split. The definition needs the agency nuance."],
  ["Why did agents become practical only recently?", "Transformers (2017) made language models understand language well, and planning and decision-making rest on language. Then papers on CoT, ReAct, Toolformer and Generative Agents showed reasoning plus acting.", "ChatGPT (2022) made it mainstream; frameworks built on these papers followed."],
  ["What is ReAct?", "A pattern where the model alternates Thought → Action (tool call) → Observation, repeating until it can answer.", "Most agent frameworks implement a ReAct-style loop."],
  ["Why do agents need memory and human-in-the-loop feedback?", "So corrections stick (e.g. a wrongly classified lead) and so humans can catch errors before they reach customers.", "Today, agents shouldn't run unsupervised on decisions that matter."],
  ["Give an enterprise use case and its value.", "A sales pipeline: LinkedIn prospecting → emails → calls → transcripts → hot/cold classification in the CRM. Value: far more outreach, fewer people, faster qualification.", "Name the tools and the decision point."],
  ["Design an agent to screen 500 video interviews.", "Download videos from the platform → speech-to-text → LLM evaluates the answers → rank → a manager reviews a sample and feeds corrections back into memory.", "High agency because it decides; the human spot-check is essential."],
  ["Which parts of that pipeline need an LLM, and which don't?", "Scraping and downloading don't; transcription, understanding and judging do.", "Good design keeps plain automation in code and uses the LLM only where language understanding is required."]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p><p class="muted" style="margin:0">${esc(l)}</p></div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const G = [
  ["Agent", "An LLM-powered system that plans, decides and acts with tools to reach a goal."],
  ["Point A → point B", "The start state and the goal state an agent moves you between."],
  ["Value", "Time saved, revenue gained or costs reduced."],
  ["Tool", "A function the agent can call: search, scrape, email, book, transcribe."],
  ["External environment", "The world outside the model: websites, inboxes, calendars, files."],
  ["Memory", "What the agent keeps from past steps or past feedback."],
  ["Human in the loop", "A person reviewing or correcting the agent's work."],
  ["LLM (large language model)", "The model that understands and generates language: the agent's brain."],
  ["Transformer", "The 2017 architecture (\"Attention Is All You Need\") behind modern LLMs."],
  ["Attention", "The mechanism that lets a model weigh which words matter to each other."],
  ["Level of agency", "How much of the control flow the LLM decides."],
  ["Router", "An LLM choosing between fixed branches."],
  ["Tool calling", "The LLM choosing a function and its arguments."],
  ["Multi-step agent", "An LLM deciding what to do next, repeatedly, until done."],
  ["Multi-agent", "Agents that start or call other agents."],
  ["Chain of thought", "Prompting the model to reason step by step."],
  ["ReAct", "Thought → Action → Observation loop combining reasoning and tool use."],
  ["Toolformer", "Research showing models can learn to call tools themselves."],
  ["Generative agents", "Research on LLM characters with memory, reflection and planning."],
  ["CRM", "Customer relationship management system: the sales team's \"sheet\"."],
  ["Hot / cold lead", "A prospect likely / unlikely to convert into a sale."],
  ["n8n", "A no-code workflow automation tool used later in the bootcamp."],
  ["Langfuse / Arize", "Tools for tracing and evaluating agents."]
];
$("#gloss tbody").innerHTML = G.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
