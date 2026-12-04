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

/* ---------- keys ---------- */
const KEYS = [
  ["Hugging Face access token", "Profile → Access Tokens → write token. Optional; needed for HF inference and pushing to the Hub."],
  ["Langfuse public key", "Project → Settings → API keys (reuse last lecture's)."],
  ["Langfuse secret key", "Shown once when you create the key pair."],
  ["SerpAPI key", "serpapi.com (Google search API; ~100 free searches/month)."],
  ["Serper key", "serper.dev, a different Google search API. Create key under API keys."],
  ["OpenAI API key", "For the GPT-4o manager, the map check, and the Langfuse judge."]
];
const kOn = new Set();
const renderKeys = () => {
  $("#keys").innerHTML = KEYS.map(([k, d], i) => `<label><input type="checkbox" data-i="${i}" ${kOn.has(i) ? "checked" : ""}><span><b>${esc(k)}</b><br><span class="small muted">${esc(d)}</span></span></label>`).join("");
  $$("#keys input").forEach(c => c.addEventListener("change", () => { c.checked ? kOn.add(+c.dataset.i) : kOn.delete(+c.dataset.i); $("#keyN").textContent = `${kOn.size} of ${KEYS.length}`; }));
  $("#keyN").textContent = `${kOn.size} of ${KEYS.length}`;
};
renderKeys();

/* ---------- custom tool ---------- */
$("#toolCode").innerHTML = '<span class="o">from</span> smolagents <span class="o">import</span> tool\n\n<span class="y">@tool</span>\n<span class="o">def</span> calculate_cargo_travel_time(\n    origin_coords: Tuple[float, float],\n    destination_coords: Tuple[float, float],\n    cruising_speed_kmh: Optional[float] = 750.0,\n) -> float:\n    <span class="a">"""\n    Calculate the travel time for a cargo plane between two points\n    on Earth using great-circle distance.\n\n    Args:\n        origin_coords: Tuple of (latitude, longitude) for the start\n        destination_coords: Tuple of (latitude, longitude) for the destination\n        cruising_speed_kmh: Optional cruising speed in km/h\n\n    Returns:\n        float: The estimated travel time in hours\n    """</span>\n    lat1, lon1 = map(to_radians, origin_coords)\n    lat2, lon2 = map(to_radians, destination_coords)\n    a = sin(dlat/2)**2 + cos(lat1)*cos(lat2)*sin(dlon/2)**2\n    distance = 6371.0 * 2 * asin(sqrt(a))      <span class="d"># haversine, km</span>\n    actual_distance = distance * 1.1          <span class="d"># +10% indirect routes</span>\n    <span class="o">return</span> round(actual_distance / cruising_speed_kmh + 1.0, 2)  <span class="d"># +1 h</span>';
const PL = [["Alnwick Castle, England (Hogwarts exterior)", 55.4155, -1.7059], ["Warner Bros. Studio, Leavesden", 51.6904, -0.4181], ["Glenfinnan Viaduct, Scotland", 56.8762, -5.4318], ["Christ Church, Oxford", 51.75, -1.2559], ["Lord's Cricket Ground, London", 51.5299, -0.1729], ["Edgbaston Stadium, Birmingham", 52.4559, -1.9025], ["Chicago → Sydney (docstring example)", -33.8688, 151.2093]];
const PUNE = [18.5204, 73.8567];
$("#dest").innerHTML = PL.map((p, i) => `<option value="${i}">${esc(p[0])}</option>`).join("");
const rad = d => d * Math.PI / 180;
const hav = (o, d) => { const [a1, b1] = o.map(rad), [a2, b2] = d.map(rad); const a = Math.sin((a2 - a1) / 2) ** 2 + Math.cos(a1) * Math.cos(a2) * Math.sin((b2 - b1) / 2) ** 2; return 6371 * 2 * Math.asin(Math.sqrt(a)); };
const renderTool = () => {
  const i = +$("#dest").value, sp = +$("#spd").value; $("#spdV").textContent = sp;
  const o = i === PL.length - 1 ? [41.8781, -87.6298] : PUNE, p = PL[i];
  const d = hav(o, [p[1], p[2]]), t = d * 1.1 / sp + 1;
  $("#toolOut").innerHTML = `From <b>${i === PL.length - 1 ? "Chicago" : "Pune"}</b>: great-circle distance <b>${Math.round(d).toLocaleString()} km</b> → ×1.1 = ${Math.round(d * 1.1).toLocaleString()} km → ÷ ${sp} km/h + 1 h = <b>${t.toFixed(2)} hours</b>.`;
};
$("#dest").addEventListener("change", renderTool); $("#spd").addEventListener("input", renderTool); renderTool();

/* ---------- single agent ---------- */
$("#singleCode").innerHTML = '<span class="o">from</span> smolagents <span class="o">import</span> CodeAgent, GoogleSearchTool, InferenceClientModel, VisitWebpageTool\n\nmodel = InferenceClientModel(model_id=<span class="a">"Qwen/Qwen2.5-Coder-32B-Instruct"</span>)\n\ntask = <span class="a">"""Find all Harry Potter filming locations in the world, calculate the\ntime to transfer via passenger plane to here (we\'re in Pune, 18.5204° N,\n73.8567° E), and return them to me as a pandas dataframe.\nAlso give me some cricket stadiums if there are any nearby to the\nfilming locations"""</span>\n\nagent = CodeAgent(\n    model=model,\n    tools=[GoogleSearchTool(), VisitWebpageTool(), calculate_cargo_travel_time],\n    additional_authorized_imports=[<span class="a">"pandas"</span>],\n    max_steps=20,\n)\nresult = agent.run(task)';

$("#planView").innerHTML = '<span class="d">agent.planning_interval = 4\ndetailed_report = agent.run(f"""\nYou\'re an expert analyst. You make comprehensive reports after visiting many websites.\nDon\'t hesitate to search for many queries at once in a for loop.\nFor each data point that you find, visit the source url to confirm numbers.\n{task}""")</span>\n\n<span class="y">━━ Planning step ━━</span>\n<span class="t">## 1. Facts survey</span>\n### 1.1 Facts given in the task\n- We are in Pune (18.5204, 73.8567); output: pandas DataFrame\n### 1.2 Facts to look up\n- Harry Potter filming locations and their coordinates\n- Cricket stadiums near each location\n### 1.3 Facts to derive\n- Flight time from Pune to each location\n<span class="t">## 2. Plan</span>\n1. Search for lists of filming locations; visit sources to confirm.\n2. Get coordinates for each location.\n3. Call calculate_cargo_travel_time for each.\n4. Search for cricket grounds near each; mark "not available" if none.\n5. Build the DataFrame and return it with final_answer.\n<span class="y">━━ Steps 1–4 … then re-plan at step 5 ━━</span>\n<span class="a">Result:</span> … | Lord\'s Cricket Ground | Edgbaston Stadium | Not available | …';

/* ---------- why: context stacks ---------- */
const renderCtx = () => {
  const n = +$("#st").value; $("#stV").textContent = n;
  const per = 4, sys = 3;
  const single = sys + n * per, mgr = sys + n, spec = sys + per;
  const blk = (cls, k) => Array.from({length: k}, () => `<div class="tk ${cls}"></div>`).join("");
  $("#ctxSingle").innerHTML = blk("s", sys) + blk("", n * per);
  $("#ctxMulti").innerHTML = blk("s", sys) + blk("o", n);
  $("#ctxSingleT").innerHTML = `One context: <b>${single}k tokens</b>, and every step re-sends it. All ${n} sub-tasks' search results compete for attention.`;
  $("#ctxMultiT").innerHTML = `Manager: <b>${mgr}k tokens</b> (only ${n} final answers). Each specialist: <b>${spec}k</b>, separate and discarded when done.`;
};
$("#st").addEventListener("input", renderCtx); renderCtx();

/* ---------- team code ---------- */
$("#teamCode").innerHTML = 'web_agent = CodeAgent(\n    model=InferenceClientModel(<span class="a">"Qwen/Qwen2.5-Coder-32B-Instruct"</span>,\n                               provider=<span class="a">"together"</span>, max_tokens=8096),\n    tools=[GoogleSearchTool(provider=<span class="a">"serper"</span>), VisitWebpageTool(),\n           calculate_cargo_travel_time],\n    name=<span class="a">"web_agent"</span>,\n    description=<span class="a">"Browses the web to find information"</span>,\n    verbosity_level=0, max_steps=10)\n\nmanager_agent = CodeAgent(\n    model=OpenAIServerModel(<span class="a">"gpt-4o"</span>, max_tokens=8096),\n    tools=[calculate_cargo_travel_time],\n    <span class="y">managed_agents=[web_agent]</span>,\n    additional_authorized_imports=[<span class="a">"geopandas"</span>, <span class="a">"plotly"</span>, <span class="a">"plotly.express"</span>,\n        <span class="a">"shapely"</span>, <span class="a">"json"</span>, <span class="a">"pandas"</span>, <span class="a">"numpy"</span>, <span class="a">"kaleido"</span>],\n    planning_interval=5, verbosity_level=2,\n    <span class="y">final_answer_checks=[check_reasoning_and_plot]</span>,\n    max_steps=15)\n\nmanager_agent.visualize()\nmanager_agent.run(<span class="a">"""…You need at least 6 points in total. Represent this as a\nspatial map of the world, with the locations represented as scatter points\nwith a color that depends on the travel time, and save it to saved_map.png!\nHere\'s an example of how to plot and return a map: …px.scatter_map(…)"""</span>)';

/* ---------- eval ---------- */
const EV = [
  ['<span class="y">Judge prompt (Helpfulness)</span>\nEvaluate the helpfulness of the generation on a continuous scale from 0 to 1. A generation can be considered helpful (score 1) if it not only effectively addresses the user\'s query but also does so in a friendly and engaging manner…\nThink step by step.\n\n<span class="d">Input:</span> {{input}} = "Find all Harry Potter filming locations…"\n<span class="d">Generation:</span> {{output}} = "Map saved; 6 locations: Alnwick Castle (11.9 h)…"\n\n<span class="a">Score: 0.7</span>\n<span class="d">Reasoning:</span> Addresses the task with locations and travel times; the map is produced; the tone is neutral rather than engaging.', "Helpfulness rewards answering well and pleasantly; weak for a data task."],
  ['<span class="y">Judge prompt (Hallucination)</span>\nEvaluate whether the generation contains claims not supported by the input or known facts. Score 0 (no hallucination) to 1 (severe)…\n\n<span class="d">Generation:</span> "Nearby cricket stadium for Glenfinnan Viaduct: Old Trafford."\n\n<span class="e">Score: 0.8</span>\n<span class="d">Reasoning:</span> Old Trafford is in Manchester, roughly 450 km away, so it is not "nearby". The claim is unsupported.', "This is the metric that would have caught attempt 1's made-up stadiums."],
  ['<span class="y">Judge prompt (Relevance)</span>\nEvaluate whether the generation is relevant to the input query…\n\n<span class="d">Generation:</span> "Here is a history of the Harry Potter books…"\n\n<span class="e">Score: 0.2</span>\n<span class="d">Reasoning:</span> Does not provide locations, travel times or stadiums.', "Relevance catches answers that drift off the task."]
];
let evM = 0;
const renderEv = () => { $$("#evSeg button").forEach(b => b.classList.toggle("on", +b.dataset.m === evM)); $("#evView").innerHTML = EV[evM][0] + '\n\n<span class="d">— ' + esc(EV[evM][1]) + "</span>"; };
$$("#evSeg button").forEach(b => b.addEventListener("click", () => { evM = +b.dataset.m; renderEv(); })); renderEv();

/* ---------- browser ---------- */
const BR = [
  ["about:blank", "Chrome opens (helium.start_chrome). Nobody touches the mouse from here.", 'Task: "Please search for images of Harry Potter and generate a detailed visual description based on those images. Additionally, navigate to Wikipedia to gather key details about his appearance."'],
  ["pixabay.com/images/search/harry potter", "Image results grid: wizard costumes, glasses, scarves… <span class=\"pill\">screenshot attached to memory</span>", 'Thought: I will look at images first.\nCode: go_to("pixabay.com/images/search/harry potter")'],
  ["pixabay.com/…", "A cookie banner covers the page.", 'Thought: A pop-up blocks the page.\nCode: close_popups()'],
  ["en.wikipedia.org/wiki/Harry_Potter_(character)", "Wikipedia article loads.", 'Code: go_to("en.wikipedia.org/wiki/Harry_Potter_(character)")'],
  ["en.wikipedia.org/wiki/Harry_Potter_(character)", "Page scrolls to the 'Appearance' paragraph. <span class=\"pill\">screenshot + current URL appended</span>", 'Code: search_item_ctrl_f(text="scar", nth_result=1)\nscroll_down(num_pixels=1200)'],
  ["en.wikipedia.org/wiki/Harry_Potter_(character)", "Done.", 'Code: final_answer("Harry Potter is depicted as a young wizard with round glasses, unkempt black hair, bright green eyes and a distinctive lightning-bolt scar on his forehead…")']
];
let brI = 0;
const renderBr = () => { const b = BR[brI]; $("#brUrl").textContent = "🔒 " + b[0]; $("#brPg").innerHTML = b[1]; $("#brCode").textContent = b[2]; $("#brStep").textContent = `Step ${brI} of ${BR.length - 1}`; $("#brNext").disabled = brI >= BR.length - 1; };
$("#brNext").addEventListener("click", () => { brI++; renderBr(); });
$("#brReset").addEventListener("click", () => { brI = 0; renderBr(); }); renderBr();

/* ---------- interview ---------- */
const QA = [
  ["Why use multiple agents instead of one agent with many tools?", "Separate memories keep each context small (lower cost and latency, less hallucination from overloaded context), and each agent focuses on fewer tools and one job. The manager only sees specialists' final answers.", "Trade-offs: more LLM calls overall, hand-off errors, harder debugging."],
  ["How does a manager agent call a sub-agent in smolagents?", "Pass it in managed_agents=[web_agent]. The sub-agent's name and description make it look like a tool; the manager calls it with a task and gets its final answer back.", ""],
  ["How do you create a custom tool in smolagents?", "Decorate a typed Python function with @tool and write a docstring with an Args section. The name, types and docstring become the tool description the LLM reads.", "Good descriptions = correct tool use."],
  ["What does planning_interval do?", "Every N steps (and at the start) the agent writes or updates a plan: facts known, facts to find, next steps. It helps long tasks converge.", ""],
  ["What is final_answer_checks?", "Functions run on the proposed final answer (and agent memory) before accepting it. If a check fails, the agent continues. In class, GPT-4o inspected the saved map image and returned PASS/FAIL.", ""],
  ["What is LLM-as-a-judge?", "Using an LLM with a scoring prompt to evaluate outputs (helpfulness, hallucination, relevance…). Langfuse can run judges automatically on new and past traces.", "Calibrate judges against human labels; pick task-appropriate metrics."],
  ["Observability vs evaluation?", "Observability: traces showing what happened (spans, errors, tokens, cost). Evaluation: scoring how good the outcome was. Evaluation is built on traces.", ""],
  ["How does a browser agent work?", "An agent whose tools drive a real browser (Selenium/helium: go_to, click, scroll, find text, close pop-ups) and which sees screenshots after each step via a vision model.", "Limits: bot detection, prompt injection, slowness."],
  ["How would you keep client data private in such a system?", "Call privately hosted models in the client's cloud (Azure/AWS/GCP) or a private endpoint; keep the same agent code; control tracing data retention.", ""],
  ["Why can results differ between runs?", "LLM sampling, different search results, provider errors and recovery paths: the agent takes a different trajectory each time.", "Hence evaluation over many runs, not one demo."]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["Multi-agent system", "Several agents, each with its own role, tools and memory, working on one task."],
  ["Manager agent", "Agent that plans and delegates to sub-agents."],
  ["Managed agent", "A sub-agent the manager can call like a tool."],
  ["@tool", "smolagents decorator turning a function into a tool."],
  ["GoogleSearchTool", "Web search via SerpAPI or Serper."],
  ["VisitWebpageTool", "Fetches a page and converts it to text."],
  ["SerpAPI / Serper", "Two different Google-search APIs."],
  ["LiteLLM", "Library giving one interface to many LLM providers."],
  ["Haversine formula", "Distance between two points on a sphere."],
  ["planning_interval", "How often the agent writes or updates a plan."],
  ["final_answer_checks", "Validators run before accepting the final answer."],
  ["Context window", "Maximum tokens an LLM can consider at once."],
  ["Observation level", "Langfuse's nesting of spans in a trace."],
  ["LLM-as-a-judge", "An LLM scoring outputs with an evaluation prompt."],
  ["Evaluator", "A configured judge + metric in Langfuse."],
  ["Ragas", "Open-source library of LLM/RAG evaluation metrics."],
  ["422 error", "HTTP 'unprocessable' error, here from the inference provider."],
  ["Browser agent", "Agent that operates a web browser."],
  ["Selenium / helium", "Browser automation library / simpler wrapper over it."],
  ["Step callback", "Function run after each agent step (e.g. take a screenshot)."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
