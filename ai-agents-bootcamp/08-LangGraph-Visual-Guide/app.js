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

/* ---------- chain vs graph ---------- */
const money = n => "$" + n.toLocaleString();
const renderTrip = () => {
  const f = +$("#fp").value, h = +$("#hp").value; $("#fpV").textContent = money(f); $("#hpV").textContent = money(h);
  const fOk = f < 1500, hOk = h < 1500;
  $("#chainV").innerHTML = `<div class="tstep ${fOk ? "ok" : "bad"}"><b>Flight</b><br>${money(f)} booked</div><div class="tstep ${hOk ? "ok" : "bad"}"><b>Hotel</b><br>${money(h)} booked</div><div class="tstep ${fOk && hOk ? "ok" : "bad"}"><b>Plan</b><br>itinerary written</div>`;
  $("#chainT").innerHTML = fOk && hOk ? "Fine this time, but only by luck: nothing checked the budget." : `The chain ran every step anyway: it booked a <b>${!fOk ? "flight" : "hotel"}</b> over budget, because nothing in a straight line says "stop" or "try again". Adding that means if/else around each tool.`;
  const fTries = fOk ? 1 : 3, hTries = hOk ? 1 : 3;
  const g = [];
  g.push(`<div class="tstep ${fOk ? "ok" : "bad"}"><b>Flight node</b><br>${fTries} search loop${fTries > 1 ? "s" : ""}: ${fOk ? money(f) + " &lt; $1,500 ✓" : "nothing under $1,500 → END"}</div>`);
  g.push(`<div class="tstep ${!fOk ? "skip" : hOk ? "ok" : "bad"}"><b>Hotel node</b><br>${!fOk ? "skipped" : hTries + " search loop" + (hTries > 1 ? "s" : "") + ": " + (hOk ? money(h) + " ✓" : "nothing under $1,500 → END")}</div>`);
  g.push(`<div class="tstep ${fOk && hOk ? "ok" : "skip"}"><b>Plan node</b><br>${fOk && hOk ? "query engine over the tour guide ✓" : "skipped"}</div>`);
  $("#graphV").innerHTML = g.join("");
  $("#graphT").innerHTML = fOk && hOk ? "Every conditional edge passed; the plan uses the tour guide (agentic RAG inside a node)." : "Conditional edges stopped the run <b>before</b> spending money, after looping the search a few times. That's the if/else as arrows.";
};
$("#fp").addEventListener("input", renderTrip); $("#hp").addEventListener("input", renderTrip); renderTrip();

/* ---------- email graph ---------- */
const EM = [
  {sender: "Cognizant AI", subject: "Potential partnership !", body: "We would like to explore a potential partnership/collaboration with Vizuara. Do let us know a good time to reach you!", spam: false,
   draft: "Dear Cognizant AI team,\nThank you for reaching out to us at Vizuara. We are excited about the possibility of collaborating… Could you please suggest a few convenient times?"},
  {sender: "Crypto bro", subject: "The best investment of 2025", body: "Mr Wayne, I just launched an ALT coin and want you to buy some !", spam: true}
];
const NODES = ["START", "read_email", "classify_email", "handle_spam", "drafting_response", "notify_mr_wayne", "END"];
let em = 0, eI = 0;
const pathFor = e => e.spam ? ["START", "read_email", "classify_email", "handle_spam", "END"] : ["START", "read_email", "classify_email", "drafting_response", "notify_mr_wayne", "END"];
const stateAt = (e, upto) => {
  const s = {email: `{sender: "${e.sender}", subject: "${e.subject}", …}`, is_spam: "None", spam_reason: "None", email_category: "None", email_draft: "None", messages: "[]"}, ch = new Set();
  const p = pathFor(e).slice(0, upto + 1);
  if (p.includes("classify_email")) { s.is_spam = e.spam ? "True" : "False"; s.messages = e.spam ? "[]" : "[user: classify prompt, assistant: \"ham\"]"; if (p[p.length - 1] === "classify_email") { ch.add("is_spam"); ch.add("messages"); } }
  if (p.includes("drafting_response")) { s.email_draft = `"${e.draft.split("\n")[1].slice(0, 50)}…"`; s.messages = "[…classify…, user: draft prompt, assistant: draft]"; if (p[p.length - 1] === "drafting_response") { ch.add("email_draft"); ch.add("messages"); } }
  return [s, ch];
};
const OUT = {
  START: "invoke({email: …, is_spam: None, …}): only the email is filled in at the start.",
  read_email: e => `<code>read_email</code> prints "An AI Agent is processing an email from ${esc(e.sender)}…" and returns {}: no state change.`,
  classify_email: e => `<code>classify_email</code> asks GPT-4o "answer with SPAM or HAM" → "${e.spam ? "spam" : "ham"}". Returns <b>is_spam=${e.spam ? "True" : "False"}</b>${e.spam ? "" : " and appends the exchange to messages"}. Then the <b>conditional edge</b> calls <code>route_email(state)</code> → "${e.spam ? "spam" : "legitimate"}".`,
  handle_spam: () => "<code>handle_spam</code> prints \"The email has been moved to the spam folder.\" (A Gmail tool could actually move it.)",
  drafting_response: () => "<code>drafting_response</code> asks the LLM for a polite preliminary reply and stores it in <b>email_draft</b>.",
  notify_mr_wayne: e => `<code>notify_mr_wayne</code> prints: "Hello, I am your AI Agent. You have received an email from ${esc(e.sender)}… I've prepared a draft response for your review:" + the draft.`,
  END: e => e.spam ? "Done: the spam was filtered, nothing else happened." : "Done: the manager gets a ready-to-edit reply. Time saved."
};
const renderEm = () => {
  const e = EM[em], p = pathFor(e), cur = p[eI], done = new Set(p.slice(0, eI)), onPath = new Set(p);
  const cls = n => `gnode ${n === "START" || n === "END" ? "term2" : ""} ${n === cur ? "on" : done.has(n) ? "done" : ""} ${eI === p.length - 1 && !onPath.has(n) ? "skip" : ""}`;
  $("#emGraph").innerHTML = `<div class="${cls("START")}">START</div><div class="arrow">↓</div><div class="${cls("read_email")}">read_email</div><div class="arrow">↓</div><div class="${cls("classify_email")}">classify_email</div><div class="cedge">conditional edge: route_email(state)</div>
   <div class="split"><div class="col"><span class="cedge">"spam"</span><div class="${cls("handle_spam")}">handle_spam</div><div class="arrow">↓</div></div><div class="col"><span class="cedge">"legitimate"</span><div class="${cls("drafting_response")}">drafting_response</div><div class="arrow">↓</div><div class="${cls("notify_mr_wayne")}">notify_mr_wayne</div><div class="arrow">↓</div></div></div><div class="${cls("END")}">END</div>`;
  const [s, ch] = stateAt(e, eI);
  $("#emState").innerHTML = "{\n" + Object.entries(s).map(([k, v]) => `  ${ch.has(k) ? '<span class="ch">' : ""}${k}: ${esc(v)}${ch.has(k) ? "</span>" : ""}`).join(",\n") + "\n}";
  const o = OUT[cur]; $("#emOut").innerHTML = typeof o === "function" ? o(e) : o;
  $("#emStep").textContent = `Node ${eI + 1} of ${p.length}`; $("#emNext").disabled = eI >= p.length - 1;
};
$$("#emSeg button").forEach(b => b.addEventListener("click", () => { $$("#emSeg button").forEach(x => x.classList.toggle("on", x === b)); em = +b.dataset.e; eI = 0; renderEm(); }));
$("#emNext").addEventListener("click", () => { eI++; renderEm(); }); $("#emReset").addEventListener("click", () => { eI = 0; renderEm(); }); renderEm();

/* ---------- code steps ---------- */
const CODE = [
  ['<span class="o">from</span> typing <span class="o">import</span> TypedDict, List, Dict, Any, Optional\n<span class="o">from</span> langgraph.graph <span class="o">import</span> StateGraph, START, END\n<span class="o">from</span> langchain_openai <span class="o">import</span> ChatOpenAI\n\nmodel = ChatOpenAI(model=<span class="a">"gpt-4o"</span>, temperature=0)\n\n<span class="o">class</span> <span class="y">EmailState</span>(TypedDict):\n    email: Dict[str, Any]          <span class="d"># sender, subject, body</span>\n    is_spam: Optional[bool]\n    spam_reason: Optional[str]\n    email_category: Optional[str]\n    email_draft: Optional[str]\n    messages: List[Dict[str, Any]] <span class="d"># conversation history</span>', "<h4>Step 1: define the state</h4><p>\"Always define your state first; nothing works without it.\" A <code>TypedDict</code>: every node receives this dictionary. <code>messages</code> keeps history, like memory; the instructor calls it caching.</p>"],
  ['<span class="o">def</span> <span class="y">classify_email</span>(state: EmailState):\n    email = state[<span class="a">"email"</span>]\n    prompt = f<span class="a">"""As a professional email reader, analyze this email and\ndetermine if it is spam or legitimate…\nFrom: {email[\'sender\']}  Subject: {email[\'subject\']}  Body: {email[\'body\']}\nanswer with SPAM or HAM if it\'s legitimate. Only return the answer"""</span>\n    response = model.invoke([HumanMessage(content=prompt)])\n    text = response.content.lower()\n    is_spam = <span class="a">"spam"</span> <span class="o">in</span> text <span class="o">and</span> <span class="a">"ham"</span> <span class="o">not in</span> text\n    …\n    <span class="o">return</span> {<span class="a">"is_spam"</span>: is_spam, <span class="a">"messages"</span>: new_messages}  <span class="d"># partial update</span>\n\n<span class="o">def</span> <span class="y">route_email</span>(state: EmailState) -> str:\n    <span class="o">return</span> <span class="a">"spam"</span> <span class="o">if</span> state[<span class="a">"is_spam"</span>] <span class="o">else</span> <span class="a">"legitimate"</span>', "<h4>Step 2: nodes are just functions</h4><p>Each node takes the state and <b>returns only the keys it changes</b>; LangGraph merges them in. Some nodes are trivial (<code>read_email</code> just prints); others call the LLM and update several keys. <code>route_email</code> isn't a node: it's the routing function for the conditional edge.</p>"],
  ['email_graph = StateGraph(EmailState)\nemail_graph.add_node(<span class="a">"read_email"</span>, read_email)\nemail_graph.add_node(<span class="a">"classify_email"</span>, classify_email)\nemail_graph.add_node(<span class="a">"handle_spam"</span>, handle_spam)\nemail_graph.add_node(<span class="a">"drafting_response"</span>, drafting_response)\nemail_graph.add_node(<span class="a">"notify_mr_wayne"</span>, notify_mr_wayne)\n\nemail_graph.add_edge(START, <span class="a">"read_email"</span>)\nemail_graph.add_edge(<span class="a">"read_email"</span>, <span class="a">"classify_email"</span>)\nemail_graph.<span class="y">add_conditional_edges</span>(\n    <span class="a">"classify_email"</span>, route_email,\n    {<span class="a">"spam"</span>: <span class="a">"handle_spam"</span>, <span class="a">"legitimate"</span>: <span class="a">"drafting_response"</span>})\nemail_graph.add_edge(<span class="a">"handle_spam"</span>, END)\nemail_graph.add_edge(<span class="a">"drafting_response"</span>, <span class="a">"notify_mr_wayne"</span>)\nemail_graph.add_edge(<span class="a">"notify_mr_wayne"</span>, END)', "<h4>Step 3: wire the edges</h4><p>\"Once you've drawn the graph, adding edges reads like English.\" <code>add_edge</code> for direct edges; <code>add_conditional_edges(source, router, mapping)</code> for branches. The router's return value picks the next node from the mapping.</p>"],
  ['compiled_graph = email_graph.compile()\n\n<span class="o">from</span> IPython.display <span class="o">import</span> Image, display\ndisplay(Image(compiled_graph.get_graph().draw_mermaid_png()))  <span class="d"># draw it!</span>\n\nresult = compiled_graph.invoke({\n    <span class="a">"email"</span>: legitimate_email,\n    <span class="a">"is_spam"</span>: <span class="o">None</span>, <span class="a">"spam_reason"</span>: <span class="o">None</span>,\n    <span class="a">"email_category"</span>: <span class="o">None</span>, <span class="a">"email_draft"</span>: <span class="o">None</span>,\n    <span class="a">"messages"</span>: []})\n\nresult[<span class="a">"email_draft"</span>]   <span class="d"># the final state is returned</span>', "<h4>Step 4: compile, draw, invoke</h4><p><code>compile()</code> checks and freezes the graph; <code>draw_mermaid_png()</code> renders the same diagram as the whiteboard. <code>invoke</code> takes the initial state (only the email filled in) and returns the final state.</p>"]
];
let cI = 0;
const renderCode = () => { $$("#codeSeg button").forEach(b => b.classList.toggle("on", +b.dataset.c === cI)); $("#codeV").innerHTML = CODE[cI][0]; $("#codeNote").innerHTML = CODE[cI][1]; };
$$("#codeSeg button").forEach(b => b.addEventListener("click", () => { cI = +b.dataset.c; renderCode(); })); renderCode();

$("#lfCode").innerHTML = '!pip install langfuse[langchain]\n<span class="o">from</span> langfuse.langchain <span class="o">import</span> CallbackHandler\nlangfuse_handler = CallbackHandler()   <span class="d"># reads LANGFUSE_* env vars</span>\n\ncompiled_graph.invoke(\n    input={<span class="a">"email"</span>: legitimate_email, …},\n    config={<span class="a">"callbacks"</span>: [langfuse_handler]})  <span class="d"># the only change</span>';

/* ---------- assistant/tools loop ---------- */
const LR = [
  [["assistant", 'AIMessage(tool_calls=[divide(a=6790, b=5)])', "tool call → tools_condition routes to <b>tools</b>"], ["tools", 'ToolMessage("1358.0")', "tools node runs divide, returns to assistant"], ["assistant", 'AIMessage("6790 / 5 = 1358")', "no tool call → tools_condition routes to <b>END</b>"]],
  [["assistant", 'AIMessage(tool_calls=[extract_text(img_path="batman_training_and_meals.png")])', "tool call → <b>tools</b>"], ["tools", 'ToolMessage("TRAINING SCHEDULE … DINNER MENU: grilled chicken, broccoli, sweet potato, …")', "vision LLM extracted the note's text"], ["assistant", 'AIMessage("For dinner, buy: chicken breast, broccoli, sweet potatoes, …")', "no tool call → <b>END</b>"]],
  [["assistant", 'AIMessage(tool_calls=[extract_text(img_path=…)])', "loop 1 → <b>tools</b>"], ["tools", 'ToolMessage("…DINNER MENU: 5 items…")', "back to assistant"], ["assistant", 'AIMessage(tool_calls=[divide(a=5, b=50)])', "loop 2 → <b>tools</b>"], ["tools", 'ToolMessage("0.1")', "back to assistant"], ["assistant", 'AIMessage("5 items / 50 = 0.1; not an integer…")', "no tool call → <b>END</b> (two loops, as seen in Langfuse)"]]
];
const LQ = ["Divide 6790 by 5", "According to the note provided in the image, what's the list of items I should buy for the dinner menu?", "…count the number of items and divide them by 50. Give me the resulting answer. Don't stop till you have an integer answer."];
let lr = 0, lI = -1;
const renderLp = () => {
  const steps = LR[lr], cur = lI >= 0 ? steps[lI][0] : "START", ended = lI === steps.length - 1;
  const c = n => `gnode ${n === "START" || n === "END" ? "term2" : ""} ${(n === cur && !ended) || (ended && n === "END") ? "on" : ""}`;
  $("#lpGraph").innerHTML = `<div class="${c("START")}">START</div><div class="arrow">↓</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center"><div class="${c("assistant")}">assistant<br><span class="small muted" style="font:12px Inter,sans-serif">LLM + bound tools</span></div><span class="cedge">⇄ tools_condition ⇄</span><div class="${c("tools")}">tools<br><span class="small muted" style="font:12px Inter,sans-serif">ToolNode</span></div></div><div class="arrow">↓ no tool call</div><div class="${c("END")}">END</div>`;
  $("#lpMsgs").innerHTML = `<span class="d">HumanMessage:</span> ${esc(LQ[lr])}\n` + steps.slice(0, lI + 1).map(([n, m, note]) => `<span class="${n === "tools" ? "a" : "t"}">[${n}]</span> ${esc(m)}\n<span class="d">   ↳ </span>${note}`).join("\n");
  $("#lpStep").textContent = `Step ${lI + 1} of ${steps.length}`; $("#lpNext").disabled = lI >= steps.length - 1;
};
$$("#lpSeg button").forEach(b => b.addEventListener("click", () => { $$("#lpSeg button").forEach(x => x.classList.toggle("on", x === b)); lr = +b.dataset.r; lI = -1; renderLp(); }));
$("#lpNext").addEventListener("click", () => { lI++; renderLp(); }); $("#lpReset").addEventListener("click", () => { lI = -1; renderLp(); }); renderLp();

$("#loopCode").innerHTML = '<span class="o">from</span> langgraph.prebuilt <span class="o">import</span> ToolNode, tools_condition\n<span class="o">from</span> langgraph.graph.message <span class="o">import</span> add_messages\n\n<span class="o">class</span> <span class="y">AgentState</span>(TypedDict):\n    input_file: Optional[str]\n    messages: Annotated[list[AnyMessage], add_messages]\n\ntools = [divide, extract_text]\nllm_with_tools = llm.bind_tools(tools, parallel_tool_calls=<span class="o">False</span>)\n\n<span class="o">def</span> <span class="y">assistant</span>(state: AgentState):\n    sys_msg = SystemMessage(content=<span class="a">"You are a helpful agent that can analyse\n      some images and run some computations with provided tools: …"</span>)\n    <span class="o">return</span> {<span class="a">"messages"</span>: [llm_with_tools.invoke([sys_msg] + state[<span class="a">"messages"</span>])],\n            <span class="a">"input_file"</span>: state[<span class="a">"input_file"</span>]}\n\nbuilder = StateGraph(AgentState)\nbuilder.add_node(<span class="a">"assistant"</span>, assistant)\nbuilder.add_node(<span class="a">"tools"</span>, ToolNode(tools))\nbuilder.add_edge(START, <span class="a">"assistant"</span>)\nbuilder.add_conditional_edges(<span class="a">"assistant"</span>, <span class="y">tools_condition</span>)  <span class="d"># → "tools" or END</span>\nbuilder.add_edge(<span class="a">"tools"</span>, <span class="a">"assistant"</span>)                   <span class="d"># the loop back</span>\nreact_graph = builder.compile()';

$("#visCode").innerHTML = 'vision_llm = ChatOpenAI(model=<span class="a">"gpt-4o"</span>)\n\n<span class="o">def</span> <span class="y">extract_text</span>(img_path: str) -> str:\n    <span class="a">"""Extract text from an image file using a multimodal model.\n    Args: img_path: A local image file path (strings).\n    Returns: A single string containing the extracted text."""</span>\n    image_base64 = base64.b64encode(open(img_path, <span class="a">"rb"</span>).read()).decode()\n    message = [HumanMessage(content=[\n        {<span class="a">"type"</span>: <span class="a">"text"</span>, <span class="a">"text"</span>: <span class="a">"Extract all the text from this image. "\n                 "Return only the extracted text, no explanations."</span>},\n        {<span class="a">"type"</span>: <span class="a">"image_url"</span>,\n         <span class="a">"image_url"</span>: {<span class="a">"url"</span>: f<span class="a">"data:image/png;base64,{image_base64}"</span>}}])]\n    <span class="o">return</span> vision_llm.invoke(message).content\n\n<span class="o">def</span> <span class="y">divide</span>(a: int, b: int) -> float:\n    <span class="a">"""Divide a and b."""</span>\n    <span class="o">return</span> a / b\n\nmessages = [HumanMessage(content=<span class="a">"According to the note provided in the image, what\'s the\n  list of items I should buy for the dinner menu?"</span>)]\nreact_graph.invoke({<span class="a">"messages"</span>: messages,\n                    <span class="a">"input_file"</span>: <span class="a">"batman_training_and_meals.png"</span>},\n                   config={<span class="a">"callbacks"</span>: [langfuse_handler]})';

$("#sgCode").innerHTML = '<span class="o">from</span> sendgrid <span class="o">import</span> SendGridAPIClient\n<span class="o">from</span> sendgrid.helpers.mail <span class="o">import</span> Mail\n\n<span class="o">def</span> <span class="y">send_html_email</span>(html_body: str, sender: str = <span class="a">"verified@yourdomain.com"</span>,\n                    receiver: str = <span class="a">"you@example.com"</span>,\n                    subject: str = <span class="a">"Dinner shopping list"</span>) -> str:\n    <span class="a">"""Send an HTML e-mail via SendGrid.\n    Args:\n        html_body: Valid HTML to be used as the message body.\n        sender: Verified \'from\' address in your SendGrid account.\n        receiver: Destination address.\n        subject: Subject line.\n    Returns: Status string for the agent to read back."""</span>\n    message = Mail(from_email=sender, to_emails=receiver,\n                   subject=subject, html_content=html_body)\n    <span class="o">try</span>:\n        resp = SendGridAPIClient(os.environ[<span class="a">"SENDGRID_API_KEY"</span>]).send(message)\n        <span class="o">return</span> f<span class="a">"SendGrid response {resp.status_code}"</span>\n    <span class="o">except</span> Exception <span class="o">as</span> e:\n        <span class="o">return</span> f<span class="a">"SendGrid error: {e}"</span>   <span class="d"># errors go back to the agent</span>\n\n<span class="y">tools = [divide, extract_text, send_html_email]</span>   <span class="d"># change 1</span>\nllm_with_tools = llm.bind_tools(tools, parallel_tool_calls=<span class="o">False</span>)\n<span class="d"># change 2: mention send_html_email in the assistant\'s system message</span>';

/* ---------- interview ---------- */
const QA = [
  ["LangChain vs LangGraph?", "LangChain chains steps linearly (good for retrieve → summarize → answer). LangGraph models workflows as graphs with explicit state, conditional edges and cycles, better for agents with decisions, loops, retries and human-in-the-loop.", "LangChain's legacy agents are not recommended for production; LangGraph's are."],
  ["What are nodes, edges and state?", "State: the shared typed data. Nodes: functions that read state and return updates. Edges: connections, direct or conditional (a router function picks the next node).", ""],
  ["How does a node update the state?", "It returns a dict of only the keys it changes; LangGraph merges them. Reducers (e.g. add_messages) define how updates combine, e.g. append instead of overwrite.", ""],
  ["How do you implement the ReAct loop in LangGraph?", "An assistant node (LLM with bound tools) and a ToolNode, with a conditional edge using tools_condition: tool call → tools → back to assistant; no tool call → END.", "Prebuilt: create_react_agent does exactly this."],
  ["What does tools_condition do?", "Checks the last message: if it contains tool calls, route to the tools node; otherwise route to END.", ""],
  ["How do you add a new tool?", "Write the function with a docstring, add it to the tools list used by bind_tools and ToolNode, and update the assistant's instructions if they list tools. The graph is unchanged.", ""],
  ["What's a conditional edge?", "add_conditional_edges(source, router_fn, mapping): after the source node, router_fn(state) returns a key that selects the next node.", ""],
  ["What does compile() and invoke() do?", "compile() validates and builds a runnable graph; invoke(initial_state) runs it from START to END and returns the final state.", "Also stream() for step-by-step output."],
  ["What is state persistence / checkpointing?", "A checkpointer saves state after each step (keyed by thread), so runs can resume, be inspected, or pause for human approval and continue.", ""],
  ["How do you trace a LangGraph run?", "Pass a callback handler (e.g. Langfuse's CallbackHandler) in config={'callbacks': [...]}; or use LangSmith or Phoenix.", ""]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p>${l ? `<p class="muted" style="margin:0">${esc(l)}</p>` : ""}</div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["LangChain", "Framework for chaining LLM calls, prompts and tools."],
  ["LangGraph", "LangChain-ecosystem library for graph-based agents."],
  ["State", "Typed dictionary shared by all nodes."],
  ["TypedDict", "Python type for a dict with known keys."],
  ["Node", "A function that reads state and returns updates."],
  ["Edge", "A connection from one node to the next."],
  ["Conditional edge", "Edge whose target is chosen by a routing function."],
  ["Router function", "Function returning which branch to take."],
  ["StateGraph", "The graph container for state, nodes and edges."],
  ["START / END", "Special entry and exit points of the graph."],
  ["compile()", "Builds a runnable graph."],
  ["invoke()", "Runs the graph with an initial state."],
  ["Reducer", "Rule for combining updates to a state key."],
  ["add_messages", "Reducer that appends messages."],
  ["bind_tools", "Attaches tool schemas to a chat model."],
  ["ToolNode", "Prebuilt node that executes requested tool calls."],
  ["tools_condition", "Prebuilt router: tools if a tool was called, else END."],
  ["Checkpointer", "Saves state per step for resume / human-in-the-loop."],
  ["Mermaid", "Text-to-diagram format used to draw the graph."],
  ["SendGrid", "Email-sending API used as a tool."],
  ["LangSmith", "LangChain's tracing/evaluation product."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
