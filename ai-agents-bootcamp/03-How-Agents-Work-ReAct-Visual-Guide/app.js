{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let seed = Date.now() % 233280;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

/* hero ticker */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

/* ---------- replay the run ---------- */
const RUN = [
  ["", '<span class="d">&gt; Entering new AgentExecutor chain...</span>'],
  ["T", '<span class="o">Thought:</span> I should use a web search engine to find the current price of a MacBook Pro in USD, then use a calculator to convert it to euros.'],
  ["A", '<span class="t">Action:</span> duckduckgo_search\n<span class="t">Action Input:</span> current price of MacBook Pro in USD'],
  ["O", '<span class="a">Observation:</span> …the new MacBook Pro starts at $1,999…'],
  ["T", '<span class="o">Thought:</span> The price is $1,999. Now I need to convert it to euros at an exchange rate of 0.85.'],
  ["A", '<span class="t">Action:</span> Calculator\n<span class="t">Action Input:</span> 1999 * 0.85'],
  ["O", '<span class="a">Observation:</span> Answer: 1699.15'],
  ["T", '<span class="o">Thought:</span> I now know the final answer.'],
  ["", '<span class="y">Final Answer:</span> The MacBook Pro starts at $1,999, which is about €1,699 at an exchange rate of 0.85.\n<span class="d">&gt; Finished chain.</span>']
];
let runI = 0;
const renderRun = () => {
  $("#runTerm").innerHTML = RUN.slice(0, runI + 1).map(r => r[1]).join("\n");
  const k = RUN[runI][0];
  $$("#tao1 div").forEach(d => d.classList.toggle("on", d.dataset.k === k));
  $("#runNext").disabled = runI >= RUN.length - 1;
};
$("#runNext").addEventListener("click", () => { runI++; renderRun(); });
$("#runReset").addEventListener("click", () => { runI = 0; renderRun(); });
renderRun();

/* ---------- one tool call ---------- */
const TC = [
  ["Prompt is built", '<span class="d">[system]</span> You are an AI assistant designed to help users efficiently and accurately.\nYou have access to the following tools:\n<span class="y">get_weather(city: str)</span>: returns the current weather for a city.\n\n<span class="d">[user]</span> What is the weather in Paris?'],
  ["LLM writes a tool call", '<span class="t">LLM output (just text!):</span>\nAction: get_weather\nAction Input: Paris\n\n<span class="d">The model has not called anything. It only wrote which tool it wants.</span>'],
  ["Framework runs the tool", '<span class="o">your code / the framework:</span>\nparse → tool = "get_weather", input = "Paris"\ncall weather API …\nresult = {"temp_c": 14, "condition": "light rain"}'],
  ["Result goes back", '<span class="d">appended to the prompt:</span>\n<span class="a">Observation:</span> {"temp_c": 14, "condition": "light rain"}\n\n<span class="d">…and the LLM is called again with everything so far.</span>'],
  ["LLM answers", '<span class="y">Final Answer:</span> It\'s 14°C with light rain in Paris right now.']
];
let tcI = 0;
const renderTc = () => {
  $("#tcSteps").innerHTML = TC.map(([n], i) => `<span class="${i === tcI ? "on" : i < tcI ? "done" : ""}">${i + 1}. ${esc(n)}</span>`).join("");
  $("#tcView").innerHTML = TC[tcI][1];
  $("#tcPrev").disabled = tcI === 0; $("#tcNext").disabled = tcI === TC.length - 1;
};
$("#tcNext").addEventListener("click", () => { tcI++; renderTc(); });
$("#tcPrev").addEventListener("click", () => { tcI--; renderTc(); });
renderTc();

/* ---------- tool quiz ---------- */
const TOOLS = ["Web search", "Calculator", "Weather API", "Code execution", "Document retrieval", "Image generation"];
const TQ = [
  ["Convert today's MacBook Pro price into euros at 0.85.", [0, 1], "Fresh price → web search; exact multiplication → calculator. The class demo."],
  ["Will it rain in Pune tomorrow?", [2], "A weather API gives real, current data; the LLM alone would guess."],
  ["What does our HR policy say about carrying over unused leave?", [4], "Private company documents → retrieval over your own files (RAG). Web search won't find them."],
  ["Load this sales CSV, plot it and tell me the trend.", [3], "Running code (e.g. Python) handles data loading, plotting and statistics reliably."],
  ["Design a poster for our product launch.", [5], "An image-generation tool; the LLM can write the brief for it."],
  ["What is 17% of 2,340?", [1], "Pure arithmetic: a calculator. LLMs can slip on maths (lecture 2's tokenization point)."]
];
let tqI = 0, tqSel = new Set();
const renderTq = () => {
  $("#tqList").innerHTML = TQ.map((q, i) => `<button class="doc ghost ${i === tqI ? "win" : ""}" data-i="${i}" style="text-align:left;grid-template-columns:minmax(0,1fr);min-height:44px;cursor:pointer;background:var(--bg);color:var(--ink);font:15px Inter,sans-serif">${esc(q[0])}</button>`).join("");
  $$("#tqList button").forEach(b => b.addEventListener("click", () => { tqI = +b.dataset.i; tqSel = new Set(); renderTq(); $("#tqOut").textContent = "Choose the tools, then check."; }));
  $("#tqTools").innerHTML = TOOLS.map((t, i) => `<button data-i="${i}" class="${tqSel.has(i) ? "on" : ""}">${esc(t)}</button>`).join("");
  $$("#tqTools button").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i; tqSel.has(i) ? tqSel.delete(i) : tqSel.add(i); renderTq(); }));
};
$("#tqCheck").addEventListener("click", () => {
  const want = new Set(TQ[tqI][1]), ok = want.size === tqSel.size && [...want].every(x => tqSel.has(x));
  $("#tqOut").innerHTML = `${ok ? '<span class="pill g">right</span>' : '<span class="pill o">not quite</span>'} Needed: <b>${[...want].map(i => TOOLS[i]).join(" + ")}</b>. ${esc(TQ[tqI][2])}`;
});
renderTq();

/* ---------- CoT ---------- */
let cotM = "std";
const renderCot = () => {
  $$("#cotSeg button").forEach(b => b.classList.toggle("on", b.dataset.m === cotM));
  const ex = cotM === "std"
    ? '<span class="d">example in the prompt ›</span>\nQ: Roger has 5 tennis balls. He buys 2 more cans of tennis balls. Each can has 3 tennis balls. How many tennis balls does he have now?\nA: The answer is 11.\n\n<span class="d">new question ›</span>\nQ: The cafeteria had 23 apples. If they used 20 to make lunch and bought 6 more, how many apples do they have?\n<span class="e">A: The answer is 27.</span>'
    : '<span class="d">example in the prompt ›</span>\nQ: Roger has 5 tennis balls. He buys 2 more cans of tennis balls. Each can has 3 tennis balls. How many tennis balls does he have now?\nA: <span class="y">Roger started with 5 balls. 2 cans of 3 tennis balls each is 6 tennis balls. 5 + 6 = 11.</span> The answer is 11.\n\n<span class="d">new question ›</span>\nQ: The cafeteria had 23 apples. If they used 20 to make lunch and bought 6 more, how many apples do they have?\n<span class="a">A: The cafeteria had 23 apples originally. They used 20 to make lunch, so they had 23 − 20 = 3. They bought 6 more, so they have 3 + 6 = 9. The answer is 9.</span>';
  $("#cotView").innerHTML = ex;
  $("#cotOut").innerHTML = cotM === "std" ? '<span class="pill r">wrong</span> The example only showed an answer, so the model jumps straight to one, and gets it wrong.' : '<span class="pill g">right</span> One worked example and the model copies the <b>reasoning</b>, not just the format: a reasoning trace. It looks like planning.';
};
$$("#cotSeg button").forEach(b => b.addEventListener("click", () => { cotM = b.dataset.m; renderCot(); }));
renderCot();

/* ---------- chairs ---------- */
let candy, checked, steps, log, found;
const newGame = () => { candy = Math.floor(rnd() * 5); checked = []; steps = 0; log = []; found = false; renderCh(); };
const renderCh = () => {
  $("#chairs").innerHTML = [0, 1, 2, 3, 4].map(i => { const seen = checked.includes(i), here = checked[checked.length - 1] === i; return `<div class="${here ? "here" : seen ? "seen" : ""}">${found && i === candy ? "🍬" : seen ? "✗" : "🪑"}<small>chair ${i + 1}</small></div>`; }).join("");
  $("#chLog").innerHTML = log.join("\n") || '<span class="d">Press the button to start the loop.</span>';
  $("#chLog").scrollTop = 1e6;
  $("#chStep").disabled = found;
  const repeats = checked.length - new Set(checked).size;
  $("#chOut").innerHTML = found ? `<span class="pill g">found</span> Candy under chair ${candy + 1} after <b>${steps}</b> loop${steps > 1 ? "s" : ""}${repeats ? `, including <b>${repeats}</b> wasted re-check${repeats > 1 ? "s" : ""} because it forgot` : ""}.` : "Each loop: a thought, an action (look under a chair), an observation.";
};
$("#chStep").addEventListener("click", () => {
  if (found) return;
  const mem = $("#chMem").checked;
  let next;
  if (mem) next = [0, 1, 2, 3, 4].find(i => !checked.includes(i));
  else next = Math.floor(rnd() * 5);
  steps++;
  const prev = mem && checked.length ? `Chair${checked.length > 1 ? "s" : ""} ${checked.map(c => c + 1).join(", ")} ${checked.length > 1 ? "were" : "was"} empty, so` : "Hmm, where haven't I looked? Maybe";
  log.push(`<span class="o">Thought ${steps}:</span> ${prev} let me try chair ${next + 1}.`);
  log.push(`<span class="t">Action:</span> look_under(chair=${next + 1})`);
  checked.push(next);
  if (next === candy) { found = true; log.push('<span class="a">Observation:</span> Candy! 🍬'); log.push('<span class="y">Final Answer:</span> The candy is under chair ' + (next + 1) + "."); }
  else log.push(`<span class="a">Observation:</span> Nothing under chair ${next + 1}.${!mem && checked.filter(c => c === next).length > 1 ? ' <span class="e">(already checked: forgot!)</span>' : ""}`);
  renderCh();
});
$("#chReset").addEventListener("click", newGame);
$("#chMem").addEventListener("change", newGame);
newGame();

/* ---------- template ---------- */
const TPL_EXPL = {
  tools: ["{tools}", "Filled with each tool's <b>name and description</b>, e.g. \"duckduckgo_search: a wrapper around DuckDuckGo Search. Input should be a search query.\" This is how the LLM learns what tools exist and what input they expect."],
  tool_names: ["{tool_names}", "The exact list of allowed tool names, e.g. [duckduckgo_search, Calculator]. The model must write one of these after \"Action:\" so the framework can find and run it."],
  thought: ["Thought:", "Where the model reasons about what to do next: the chain-of-thought part (the \"Re\" of ReAct)."],
  action: ["Action / Action Input", "Which tool to call and with what input: the \"Act\" of ReAct. The framework parses these two lines and runs the tool."],
  obs: ["Observation:", "Written by the <b>framework</b>, not the model: the tool's result is pasted here. Then the LLM is called again."],
  repeat: ["…can repeat N times", "The loop instruction: keep cycling Thought → Action → Observation until done. You cap N with max iterations."],
  final: ["Final Answer:", "The stop signal. When the model writes \"I now know the final answer\" and a Final Answer, the framework ends the loop and returns it."],
  input: ["{input}", "The user's question, e.g. the MacBook Pro question."],
  scratch: ["{agent_scratchpad}", "The agent's <b>short-term memory</b>: all previous Thought/Action/Observation steps of this run, re-inserted on every call so the model knows what it already did."]
};
const H = (k, t) => `<span data-k="${k}" class="y">${esc(t)}</span>`;
$("#tplView").innerHTML = `Answer the following questions as best you can. You have access to the following tools:

${H("tools", "{tools}")}

Use the following format:

Question: the input question you must answer
${H("thought", "Thought:")} you should always think about what to do
${H("action", "Action:")} the action to take, should be one of [${H("tool_names", "{tool_names}")}]
${H("action", "Action Input:")} the input to the action
${H("obs", "Observation:")} the result of the action
${H("repeat", "... (this Thought/Action/Action Input/Observation can repeat N times)")}
Thought: I now know the final answer
${H("final", "Final Answer:")} the final answer to the original input question

Begin!

Question: ${H("input", "{input}")}
Thought:${H("scratch", "{agent_scratchpad}")}`;
$$("#tplView span[data-k]").forEach(s => s.addEventListener("click", () => {
  $$("#tplView span[data-k]").forEach(x => x.classList.toggle("on", x.dataset.k === s.dataset.k));
  const [t, d] = TPL_EXPL[s.dataset.k];
  $("#tplCard").innerHTML = `<h4>${esc(t)}</h4><p>${d}</p>`;
}));

/* ---------- code ---------- */
const CODE = {
  "1": [`# 1. Install (slowest cell)
!pip install langchain langchain-openai langchain-community duckduckgo-search numexpr

# 2. API key (better: Colab Secrets)
import os
os.environ["OPENAI_API_KEY"] = "sk-..."

from langchain.agents import AgentExecutor, create_react_agent, load_tools
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI

# 3. The prompt: the ReAct template (shown above)
prompt = PromptTemplate.from_template(react_template)

# 4. The brain
llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0)

# 5. The tools: web search + calculator
tools = load_tools(["ddg-search", "llm-math"], llm=llm)

# 6. LLM + prompt + tools = agent
agent = create_react_agent(llm, tools, prompt)
executor = AgentExecutor(agent=agent, tools=tools,
                         verbose=True, max_iterations=5)

executor.invoke({"input": "What is the current price of a MacBook Pro "
                 "in USD? How much would it cost in EUR at 0.85?"})`,
  "<h4>Read it bottom-up</h4><ul class=\"clean\"><li><b>Question</b> → <code>executor.invoke</code>.</li><li><b>Agent</b> = <code>create_react_agent(llm, tools, prompt)</code>: the three ingredients.</li><li><b>Tools</b>: DuckDuckGo search + llm-math (a calculator).</li><li><b>LLM</b>: GPT-3.5 Turbo.</li><li><b>Prompt</b>: the ReAct template, which carries the tool list and the loop.</li><li><code>verbose=True</code> prints the Thought/Action/Observation trace you saw; <code>max_iterations</code> stops endless loops.</li></ul>"],
  "2": [`!pip install langchain langchain-openai langchain-community

import os
os.environ["OPENAI_API_KEY"] = "sk-..."
os.environ["SERPER_API_KEY"] = "..."   # free tier at serper.dev

from langchain.agents import initialize_agent, load_tools, AgentType
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0)
tools = load_tools(["google-serper", "llm-math"], llm=llm)

agent = initialize_agent(
    tools, llm,
    agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,  # ReAct, no examples
    verbose=True)

agent.invoke("Who are Dr. Raj Dandekar's co-founders, and what is "
             "their current age raised to the power of one?")`,
  "<h4>What's different</h4><ul class=\"clean\"><li><b>Serper</b> replaces DuckDuckGo: a Google Search API, fast and cheap (free tier).</li><li><code>ZERO_SHOT_REACT_DESCRIPTION</code>: \"ReAct\" = the TAO loop; \"zero-shot\" = no examples in the prompt; \"description\" = it picks tools by their descriptions.</li><li>Same trace: Thought → Action (google_serper) → Observation → Calculator → Final Answer.</li><li>The answers were partly hallucinated: little information online. Agents inherit LLM hallucination.</li></ul>"]
};
let cdC = "1";
const renderCd = () => { $$("#cdSeg button").forEach(b => b.classList.toggle("on", b.dataset.c === cdC)); $("#cdView").textContent = CODE[cdC][0]; $("#cdNotes").innerHTML = CODE[cdC][1]; };
$$("#cdSeg button").forEach(b => b.addEventListener("click", () => { cdC = b.dataset.c; renderCd(); }));
renderCd();

/* ---------- interview ---------- */
const QA = [
  ["How does an LLM become an agent?", "Give it tools (described in the prompt), a format to reason and act (ReAct), and a loop that runs the tools and feeds results back until a final answer.", "LLM + prompt + tools, plus the executor loop and stop conditions."],
  ["How does an LLM \"use\" a tool?", "It writes text naming the tool and its input (e.g. Action: get_weather / Action Input: Paris). The framework parses that, runs the real function or API, and appends the result as an Observation.", "The model never executes anything itself."],
  ["What is ReAct?", "Reasoning + Acting: a prompting framework where the model alternates Thought → Action → Observation in a loop, combining chain-of-thought reasoning with tool use.", "Yao et al., 2022. The basis of most agent frameworks."],
  ["How does ReAct differ from chain-of-thought?", "Chain of thought reasons but can't act or see the outside world; ReAct adds actions through tools and observations from the environment.", "CoT = thinking only; ReAct = thinking + doing + checking."],
  ["How does an agent know when to stop?", "The prompt tells it to output \"Final Answer\" when it knows the answer; the framework stops there. A max-iterations limit is the safety net.", "You rely on the model's judgement, so cap it."],
  ["What's in a ReAct prompt template?", "Tool descriptions ({tools}), allowed tool names ({tool_names}), the Thought/Action/Action Input/Observation format, the repeat instruction, the Final Answer rule, the question ({input}) and the scratchpad.", "The scratchpad carries previous steps: short-term memory."],
  ["Why does the TAO loop need memory?", "Each step depends on what earlier steps found (e.g. the USD price before converting). Without carrying earlier observations forward, the agent repeats itself.", "The kid-and-candy analogy."],
  ["Why give an LLM a calculator or search tool?", "Tools cover LLM weaknesses: arithmetic, fresh information, private data, real actions.", "Pick tools that complement the model's gaps."],
  ["Can agents hallucinate?", "Yes: the brain is still an LLM. The Serper demo produced partly made-up answers when little information existed online.", "Ground answers in tool results and verify."],
  ["What are the three things create_react_agent needs?", "A language model, a prompt (the ReAct template) and the tools.", "The executor adds the loop, verbosity and limits."],
  ["Zero-shot ReAct description: what does each word mean?", "Zero-shot: no examples in the prompt. ReAct: the TAO loop. Description: tools are chosen from their descriptions.", "A classic LangChain agent type."],
  ["What is agentic RAG?", "Retrieval used inside the agent's loop (retrieve, reflect, retrieve again) rather than a single retrieval step before answering.", "Covered later with LlamaIndex."]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p><p class="muted" style="margin:0">${esc(l)}</p></div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["Tool", "A function or API the agent can call: search, calculator, weather, retrieval, code."],
  ["Tool call", "The model's text saying which tool to run with which input."],
  ["Tool description", "The text in the prompt explaining what a tool does and what input it needs."],
  ["Custom tool", "A tool you write yourself, usually a function."],
  ["Prompt template", "A prompt with placeholders filled in at run time."],
  ["Chain of thought (CoT)", "Getting the model to write out intermediate reasoning steps."],
  ["Reasoning trace", "The step-by-step text a model produces while reasoning."],
  ["ReAct", "Reasoning + Acting: the Thought → Action → Observation loop."],
  ["TAO loop", "Thought, Action, Observation, repeated until a final answer."],
  ["Observation", "The tool's result, pasted back into the prompt by the framework."],
  ["Agent scratchpad", "The record of this run's previous steps, re-sent each call."],
  ["Final Answer", "The marker that ends the loop."],
  ["Max iterations", "A cap on loop count to prevent endless loops."],
  ["AgentExecutor", "LangChain's runner that loops: call LLM, parse, run tool, append."],
  ["create_react_agent", "LangChain function combining an LLM, a prompt and tools."],
  ["Zero-shot", "No examples given in the prompt."],
  ["DuckDuckGo search", "A privacy-focused web search, used as a tool."],
  ["Serper", "A fast, low-cost Google Search API with a free tier."],
  ["llm-math", "LangChain's calculator tool."],
  ["LangChain", "A popular framework for building LLM applications and agents."],
  ["Hallucination", "Confident output that isn't true."],
  ["Guardrails", "Checks that filter or block unsafe or disallowed outputs."],
  ["Agentic RAG", "Retrieval performed inside the agent's reasoning loop."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
