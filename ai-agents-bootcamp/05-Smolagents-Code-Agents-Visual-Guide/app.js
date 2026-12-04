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

/* ---------- code vs tool ---------- */
const CN = ["USA", "Japan", "Germany", "India", "France", "UK", "Brazil", "Canada", "Korea", "Mexico"];
const renderTwo = () => {
  const n = +$("#nCountries").value; $("#nC").textContent = n;
  const names = Array.from({length: n}, (_, i) => i < CN.length ? CN[i] : "Country" + (i + 1));
  const toolSteps = 2 * n + 1, codeSteps = 2;
  $("#toolN").textContent = toolSteps + " steps";
  $("#codeN").textContent = codeSteps + " steps";
  const show = names.slice(0, 2);
  $("#toolV").innerHTML = show.map((c, i) => `<span class="d">Step ${2 * i + 1}</span>\n<span class="t">Action:</span> {"tool": "lookup_phone_price", "args": {"country": "${c}"}}\n<span class="a">Observation:</span> ${[999, 145000, 899, 79999][i % 4]} local\n<span class="d">Step ${2 * i + 2}</span>\n<span class="t">Action:</span> {"tool": "convert_price", "args": {"amount": …, "from": "${c}"}}\n<span class="a">Observation:</span> $…`).join("\n") + `\n<span class="d">… ${Math.max(0, n - 2)} more countries, 2 steps each …\nStep ${toolSteps}</span>\n<span class="t">Action:</span> {"tool": "final_answer", "args": {"answer": "…"}}`;
  $("#codeV").innerHTML = `<span class="d">Step 1 · Thought: get USD price for each country, take the min.</span>\n<span class="o">countries</span> = ${esc(JSON.stringify(names.length > 5 ? names.slice(0, 4).concat(["…"]) : names))}\nprices = {}\n<span class="o">for</span> c <span class="o">in</span> countries:\n    local = lookup_phone_price(c)\n    prices[c] = convert_price(local, c)\nbest = <span class="o">min</span>(prices, key=prices.get)\nprint(best, prices[best])\n<span class="a">Observation:</span> printed result\n<span class="d">Step 2</span>\nfinal_answer(f"Cheapest: {best}")`;
  $("#twoOut").innerHTML = `With <b>${n}</b> countries the tool agent needs about <b>${toolSteps}</b> LLM calls (each one re-reads the growing history); the code agent needs about <b>${codeSteps}</b>, because a loop and <code>min()</code> do the repetition inside one action. Same tools, same answer. <span class="muted">Simplified: real tool-calling APIs can also issue several calls in parallel in one step.</span>`;
};
$("#nCountries").addEventListener("input", renderTwo); renderTwo();

/* ---------- colab ---------- */
const AG = {
  code: ['<span class="o">from</span> smolagents <span class="o">import</span> CodeAgent, DuckDuckGoSearchTool, InferenceClientModel\n\nagent = CodeAgent(\n    tools=[DuckDuckGoSearchTool()],\n    model=InferenceClientModel(provider=<span class="a">"together"</span>))\n\nagent.run(<span class="a">"Search for the best book recommendations for implementing AI in the workplace."</span>)',
    '<span class="y">━━ Step 1 ━━</span>\n<span class="d">Thought:</span> I will use web_search to find books…\n<span class="t">Executing parsed code:</span>\n  book_recommendations = web_search(query="best books implementing AI in the workplace")\n  print(book_recommendations)\n<span class="a">Execution logs:</span> ## Search Results  6 books on AI in the workplace…\n<span class="y">━━ Step 2 ━━</span>\n<span class="t">Executing parsed code:</span>  titles = [...]; print(titles)\n<span class="y">━━ Step 3 ━━</span>\n<span class="t">Executing parsed code:</span>  final_answer(titles)\n<span class="a">Final answer:</span> The Business Case for AI · AI Superpowers · Life 3.0 · …'],
  tool: ['<span class="o">from</span> smolagents <span class="o">import</span> ToolCallingAgent, DuckDuckGoSearchTool, InferenceClientModel\n\nagent = ToolCallingAgent(\n    tools=[DuckDuckGoSearchTool()],\n    model=InferenceClientModel(provider=<span class="a">"together"</span>))\n\nagent.run(<span class="a">"Search for the best book recommendations for implementing AI in the workplace."</span>)',
    '<span class="y">━━ Step 1 ━━</span>\n<span class="t">Calling tool:</span> \'web_search\' with arguments: {\'query\': "best books for implementing AI in the workplace"}\n<span class="a">Observations:</span> ## Search Results …\n<span class="y">━━ Step 2 ━━</span>\n<span class="e">Invalid call to tool \'final_answer\'</span> → retried\n<span class="y">━━ Step 3 ━━</span>\n<span class="t">Calling tool:</span> \'final_answer\' with arguments: {\'answer\': "Top recommendations: …"}\n<span class="a">Final answer:</span> 10 recommended books…\n\n<span class="d">No "Executing parsed code" here: actions are structured tool calls.</span>']
};
let agA = "code";
const renderAg = () => { $$("#agSeg button").forEach(b => b.classList.toggle("on", b.dataset.a === agA)); $("#agCode").innerHTML = AG[agA][0]; $("#agLog").innerHTML = AG[agA][1]; };
$$("#agSeg button").forEach(b => b.addEventListener("click", () => { agA = b.dataset.a; renderAg(); })); renderAg();

/* ---------- loop ---------- */
const LP = [
  [null, "The LLM receives the system prompt and the task. Memory is empty."],
  ["Thought: I should use the calculator.\nCode: result = calculator(\"2**0.27\"); print(result)", "The LLM writes a thought and an action (code calling the tool)."],
  ["Observation: 1.2058", "The code runs; its output is the observation, appended to memory."],
  ["Thought: I have the result.\nCode: final_answer(1.2058)", "Next LLM call sees system prompt + everything above, and decides it's done."],
  ["Final answer: 1.2058", "final_answer was called, so the loop stops."]
];
let lpI = 0;
const renderLp = () => {
  let h = '<div class="blk sys"><b>System prompt</b>: "Solve the task iteratively with Thought / Code / Observation. Tools: calculator, final_answer…"</div><div class="blk sys"><b>Task</b>: How much is 2^0.27?</div>';
  h += LP.slice(1, lpI + 1).map((s, i) => `<div class="blk mem ${i + 1 === lpI ? "new" : ""}"><b>Memory ${i + 1}</b>: ${esc(s[0]).replace(/\n/g, "<br>")}</div>`).join("");
  if (!lpI) h += '<div class="blk"><span class="muted">Memory: (empty)</span></div>';
  $("#ctx").innerHTML = h; $("#lpOut").textContent = LP[lpI][1]; $("#lpStep").textContent = `Step ${lpI} of ${LP.length - 1}`;
  $("#lpNext").disabled = lpI >= LP.length - 1;
};
$("#lpNext").addEventListener("click", () => { lpI++; renderLp(); });
$("#lpReset").addEventListener("click", () => { lpI = 0; renderLp(); }); renderLp();

/* ---------- memory ---------- */
const renderMem = () => {
  const n = +$("#memN").value; $("#mN").textContent = n;
  const sys = 3000, per = 800, full = sys + per * n, win = sys + per * Math.min(n, 5), sum = sys + 600 + per * Math.min(n, 2);
  const mx = Math.max(full, 20000);
  $("#memBars").innerHTML = [["Full history", full], ["Window (last 5)", win], ["Summary + last 2", sum]].map(([l, v], i) => `<div class="bar"><span>${l}</span><div class="t"><i class="${i ? "" : "o"}" style="width:${v / mx * 100}%"></i></div><span class="v">${(v / 1000).toFixed(1)}k tok</span></div>`).join("");
};
$("#memN").addEventListener("input", renderMem); renderMem();

/* ---------- langfuse ---------- */
$("#lfCode").innerHTML = '<span class="o">import</span> base64, os\nos.environ[<span class="a">"LANGFUSE_PUBLIC_KEY"</span>] = <span class="a">"pk-lf-…"</span>\nos.environ[<span class="a">"LANGFUSE_SECRET_KEY"</span>] = <span class="a">"sk-lf-…"</span>\nauth = base64.b64encode(f<span class="a">"{pk}:{sk}"</span>.encode()).decode()\nos.environ[<span class="a">"OTEL_EXPORTER_OTLP_ENDPOINT"</span>] = <span class="a">"https://us.cloud.langfuse.com/api/public/otel"</span>\nos.environ[<span class="a">"OTEL_EXPORTER_OTLP_HEADERS"</span>] = f<span class="a">"Authorization=Basic {auth}"</span>\n\n<span class="o">from</span> opentelemetry.sdk.trace <span class="o">import</span> TracerProvider\n<span class="o">from</span> opentelemetry.sdk.trace.export <span class="o">import</span> SimpleSpanProcessor\n<span class="o">from</span> opentelemetry.exporter.otlp.proto.http.trace_exporter <span class="o">import</span> OTLPSpanExporter\n<span class="o">from</span> openinference.instrumentation.smolagents <span class="o">import</span> SmolagentsInstrumentor\n\ntp = TracerProvider()\ntp.add_span_processor(SimpleSpanProcessor(OTLPSpanExporter()))\nSmolagentsInstrumentor().instrument(tracer_provider=tp)\n<span class="d"># never paste real keys into a shared notebook: use Colab secrets</span>';
const SP = [
  ["CodeAgent.run", "14.2 s · 9,870 tok", '<span class="d">input</span>\n"Search for the best book recommendations for implementing AI in the workplace."\n<span class="d">output</span>\nThe Business Case for AI · AI Superpowers · Life 3.0 · …\n<span class="d">steps: 3 · model: Qwen/Qwen2.5-Coder-32B-Instruct</span>'],
  ["  Step 1 → InferenceClientModel.generate", "3.1 s · 2,950 → 120 tok", '<span class="y">SYSTEM</span>\nYou are an expert assistant who can solve any task using code blobs. You will be given a task to solve as best you can. To do so, you have been given access to a list of tools: these tools are basically Python functions which you can call with code.\nTo solve the task, you must plan forward to proceed in a series of steps, in a cycle of \'Thought:\', \'Code:\', and \'Observation:\' sequences.\n…\nHere are a few examples using notional tools:\n---\nTask: "Generate an image of the oldest person in this document."\nThought: I will proceed step by step and use the following tools: `document_qa` to find the oldest person…\n<span class="d">(about a dozen examples follow: few-shot prompting)</span>\n<span class="y">USER</span>\nNew task: Search for the best book recommendations…\n<span class="y">ASSISTANT</span>\nThought: I will use the web_search tool…\nCode: book_recommendations = web_search(query="best books for implementing AI in the workplace")'],
  ["  Step 1 → web_search (tool)", "1.4 s", '<span class="d">input</span>\n{"query": "best books for implementing AI in the workplace"}\n<span class="d">output</span>\n## Search Results\n[Top AI books for business leaders]…'],
  ["  Step 2 → InferenceClientModel.generate", "2.8 s · 3,610 → 160 tok", '<span class="d">The prompt now contains step 1\'s code and observation (memory), so input tokens grew from 2,950 to 3,610.</span>\nThought: I have results; let me list titles clearly.\nCode: titles = [...]; print(titles)'],
  ["  Step 3 → final_answer", "0.1 s", '<span class="d">Code:</span> final_answer(titles)\n<span class="d">The loop ends. Total tokens and latency roll up into the trace header, which is how you track cost.</span>']
];
let spI = 1;
const renderSp = () => {
  $("#trace").innerHTML = SP.map(([n, m], i) => `<button class="${i === spI ? "on" : ""}" data-i="${i}"><span>${esc(n.trim())}</span><span class="m">${esc(m)}</span></button>`).join("");
  $$("#trace button").forEach((b, i) => { b.style.marginLeft = SP[i][0].startsWith(" ") ? "18px" : "0"; b.style.width = SP[i][0].startsWith(" ") ? "calc(100% - 18px)" : "100%"; b.addEventListener("click", () => { spI = +b.dataset.i; renderSp(); }); });
  $("#spanView").innerHTML = SP[spI][2];
};
renderSp();

$("#visCode").innerHTML = '<span class="o">from</span> smolagents <span class="o">import</span> CodeAgent, OpenAIServerModel\n\nmodel = OpenAIServerModel(model_id=<span class="a">"gpt-4o"</span>)\n\nagent = CodeAgent(\n    tools=[],            <span class="d"># no tools: the model can see</span>\n    model=model,\n    max_steps=20,\n    verbosity_level=2)\n\nresponse = agent.run(\n    <span class="a">"""Describe the costume and makeup that the comic character\n    in these photos is wearing and return the description.\n    Tell me if the guest is The Joker or Wonder Woman."""</span>,\n    images=images)      <span class="d"># two downloaded PIL images</span>\n\n<span class="a">→ Final answer:</span> white face paint, exaggerated red smile,\n  green hair, purple suit… The guest is The Joker.';

/* ---------- interview ---------- */
const QA = [
  ["What is the difference between a code agent and a tool-calling agent?", "Both run Thought → Action → Observation. A tool-calling agent writes each action as a structured JSON tool call; a code agent writes the action as Python that can call tools, loop, and use libraries.", "Code agents: flexible, fewer steps, need sandboxing. Tool agents: simple, predictable, safer."],
  ["Why can a code agent take fewer steps?", "One code action can loop over many items and call several tools, so work that needs N tool-call steps fits in one or two.", "Fewer LLM calls = less latency and fewer tokens."],
  ["What are the risks of code agents?", "The LLM's code is executed: it could do something harmful (or be prompt-injected into it), and runtime errors are more likely.", "Restrict imports, use a sandbox (E2B/Docker), limit steps, avoid secrets in the environment."],
  ["How does an agent know when to stop?", "It calls a special final_answer tool; or it hits max_steps.", ""],
  ["How does an agent remember earlier steps?", "Each step's thought, action and observation is appended to the prompt for the next LLM call (short-term memory).", "Control growth with window buffers or summaries; use a database for long-term memory."],
  ["What is an inference provider?", "A company that hosts models on its GPUs and serves them via API (e.g. Together AI behind Hugging Face's InferenceClientModel).", ""],
  ["What is OpenTelemetry and why use it for agents?", "An open standard for traces and metrics. Instrumenting agents with it lets any compatible backend (Langfuse, Arize Phoenix…) show each step, prompt, tool call, tokens and latency.", "Vendor-neutral: switch backends without changing code."],
  ["Observability vs evaluation?", "Observability = seeing what happened (traces, tokens, latency, errors). Evaluation = judging quality (human annotation, LLM-as-judge, metrics). You need the first to do the second.", ""],
  ["Which evaluation metrics are common?", "Hallucination, relevance, faithfulness, context recall; plus toxicity for guardrails.", "Tools: Langfuse evaluators, Ragas, Arize."],
  ["How did tracing help in this lecture?", "It revealed smolagents' hidden system prompt (code blobs, Thought/Code/Observation, few-shot examples), token counts per call, and the step structure.", ""],
  ["How would you build a vision agent in smolagents?", "Use a multimodal model (e.g. GPT-4o via OpenAIServerModel) and pass images with agent.run(task, images=[...]); tools optional.", ""]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["smolagents", "Hugging Face's small, open-source agent library."],
  ["CodeAgent", "Agent whose actions are Python code snippets."],
  ["ToolCallingAgent", "Agent whose actions are JSON tool calls."],
  ["DuckDuckGoSearchTool", "Built-in web search tool (no API key)."],
  ["InferenceClientModel", "smolagents model class that calls models via Hugging Face inference providers."],
  ["OpenAIServerModel", "smolagents model class for OpenAI-compatible APIs."],
  ["Inference provider", "A company hosting models for you (e.g. Together AI)."],
  ["Qwen", "Alibaba's open model family; Qwen2.5-Coder-32B was the default here."],
  ["final_answer", "The built-in tool an agent calls to finish."],
  ["Step", "One pass through Thought → Action → Observation."],
  ["max_steps", "Limit on loop steps before the agent gives up."],
  ["additional_authorized_imports", "Extra Python modules a CodeAgent may import."],
  ["Few-shot prompting", "Including worked examples in the prompt."],
  ["Conversation window buffer", "Memory that keeps only the last k messages."],
  ["Summary memory", "Memory that keeps an LLM-written summary of history."],
  ["OpenTelemetry", "Open standard for traces and metrics."],
  ["Trace / span", "A record of one run / of one operation inside it."],
  ["Langfuse", "Open-source LLM observability and evaluation platform."],
  ["Observability", "Being able to see what a system did and why."],
  ["LLM-as-a-judge", "Using an LLM to score outputs against criteria."],
  ["Ragas", "Open-source library for LLM/RAG evaluation metrics."],
  ["Multimodal model", "A model that accepts images (and/or audio) as well as text."],
  ["Sandbox", "An isolated environment for running untrusted code."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
