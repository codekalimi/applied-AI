window.NOTES = {
brand: "Sprint 2 · Agents",
footer: "A visual explanation of Sprint 2 of the End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI), written from the sprint's written lessons, the week 3 notebooks and API code, and the sprint review recording. Model names follow the course code at the time.",
hero: {
 h1: "An agent is an LLM that decides the control flow. Sprint 2 turns the RAG pipeline into a LangGraph graph: rewrite the query, filter irrelevant questions, and let a ReAct agent call retrieval as a tool.",
 lead: "Sprint 2 introduces <b>agents</b>: what they are (the <b>think → act → observe</b> loop), their parts (LLM, tools, memory, planning), how <b>tools</b> are described and called, the <b>single-agent workflow patterns</b> (prompt chaining, routing, parallelisation, orchestrator-workers, evaluator-optimizer), <b>termination and safeguards</b>, <b>short- and long-term memory</b>, <b>reflection</b> loops, hallucination debugging and <b>agent evaluation</b>. In the capstone the shopping assistant becomes a <b>LangGraph</b> graph with query expansion, a relevance <b>router</b> and a <b>ReAct agent</b> whose retrieval is a tool.",
 three: "Start with the simplest thing that works (often RAG with a good prompt) and add autonomy only when the task needs it. Workflows give predictability; agents give flexibility at the cost of latency, money and new failure modes. Whatever you build, bound it (iteration and cost limits), trace it and evaluate its trajectory, not just its answer.",
 stations: [["what", "What an agent is", "LLM decides control flow"], ["tools", "Tools", "Schemas the LLM can call"], ["patterns", "Workflow patterns", "Chain, route, parallel…"], ["stop", "Termination", "Limits and safeguards"], ["memory", "Memory", "Short-term, long-term"], ["reflection", "Reflection + evals", "Critique, trajectories"], ["graph", "LangGraph basics", "State, nodes, edges", 1], ["capstone", "The capstone agent", "Rewrite, route, ReAct", 1]]
},
sections: [
{id: "what", nav: "What an agent is", part: "Agent architecture and decision loops", h2: "A RAG pipeline follows a fixed path; an agent chooses its next step",
 html: `<div class="two"><div>
 <p>"An AI agent is a system that uses an LLM to <b>decide the control flow</b> of an application." The Sprint 0 RAG pipeline always does retrieve → answer. An agent analyses the situation, decides whether to call a tool or answer, observes the result and loops until the goal is met.</p>
 <div data-w="loop"></div>
 </div><div>
 <div class="term"><span class="d"># the agent loop, in plain Python (from the lesson)</span>
state = {<span class="y">"messages"</span>: [{<span class="y">"role"</span>: <span class="y">"user"</span>, <span class="y">"content"</span>: question}]}
<span class="a">while</span> True:
    output = LLM(state)                       <span class="d"># 1. think</span>
    <span class="a">if</span> output.indicates_tool_use:
        name, args = parse_tool_call(output)
        result = call_tool(name, args)          <span class="d"># 2. act</span>
        state[<span class="y">"messages"</span>].append(
            {<span class="y">"role"</span>: <span class="y">"tool"</span>, <span class="y">"content"</span>: result})  <span class="d"># 3. observe</span>
    <span class="a">else</span>:
        answer = output.final_answer
        <span class="a">break</span></div>
 <div class="card"><h4>The four components</h4><ul class="clean"><li><b>LLM</b>: the reasoning engine; produces thoughts and actions.</li><li><b>Tools</b>: functions/APIs it can call (search, DB, calculator, your services). Prefer tools over the model's memory to avoid hallucination.</li><li><b>Memory</b>: conversation state now, and facts that persist across sessions.</li><li><b>Planning</b>: often just the LLM's chain-of-thought plus limits such as the number of iterations.</li></ul></div>
 <div class="analogy"><h4>Analogy: a home cook vs a recipe card</h4><p>A recipe card (workflow) says the same steps every time. A cook tastes the dish, decides it needs salt, adds salt, tastes again, and stops when it's right or when guests are waiting.</p></div>
 </div></div>`},
{id: "tools", nav: "Tools", part: "Tool use in agents", h2: "The model never runs a tool; it asks your code to, using the tool's name, description and schema",
 html: `<div class="two"><div>
 <p>LLMs have a knowledge cut-off, are unreliable at precise maths and can't touch your systems. Tools fix that: fetch live data (stock, prices), compute exactly, call services. In the capstone the <b>vector database is hidden behind a tool</b>, so the agent decides when to search.</p>
 <h4>How it works</h4><ol class="steps"><li>Define a function with a clear name, typed parameters and a docstring.</li><li><b>Bind</b> the tools to the model: their schemas go into the request.</li><li>The model returns either text or a <b>tool call</b> (name + JSON arguments). "Hello world!" gets text; "What's 15 + 27?" gets a call to <code>calculate_sum</code>.</li><li>Your code executes the call and returns the result as a <b>tool message</b>.</li><li>The model continues with the new information.</li></ol>
 <div class="card"><h4>Descriptions are prompts</h4><p>The docstring and argument descriptions are what the model reads to decide when and how to call a tool. Vague descriptions cause wrong or missing calls; overlapping tools confuse it.</p></div>
 </div><div>
 <div class="term"><span class="d"># from the lesson</span>
<span class="t">@tool</span>
<span class="a">def</span> retrieve_context(query: str, top_k: int = 5) -> str:
    <span class="y">"""Query a vector database for context relevant to the query.
    Args:
        query: a query to be used in similarity search
        top_k: number of text chunks to retrieve
    Returns: Context retrieved from the vector database."""</span>
    <span class="a">return</span> query_db(query, top_k)

llm_with_tools = llm.bind_tools([calculate_sum, retrieve_context])
result = llm_with_tools.invoke(<span class="y">"Do you have wireless earbuds?"</span>)
result.tool_calls
<span class="d"># [{'name': 'retrieve_context', 'args': {'query': 'wireless earbuds', 'top_k': 5}}]</span></div>
 <div class="analogy"><h4>Analogy: hotel room service</h4><p>The guest (LLM) can't enter the kitchen. The menu card (tool descriptions) lists what's available and how to order. The guest phones an order (tool call); the kitchen (your code) cooks and sends it up (tool result).</p></div>
 </div></div>`},
{id: "patterns", nav: "Patterns", part: "Patterns for building agentic systems", h2: "Simple, composable patterns beat complex frameworks: start with the simplest that works",
 lead: "<b>Agentic workflows</b> are LLM-driven processes constrained by code paths you define; <b>agents</b> let the LLM choose its own steps. Following Anthropic's guidance (which the lesson cites), first ask: can a single retrieval-augmented call solve this? Only then reach for these patterns, and only then for a free-roaming agent.",
 html: `<div data-w="pat"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Workflow or agent?</h4><p><b>Workflows</b>: predictable, cheaper, easier to test; for well-understood tasks. <b>Agents</b>: flexible for open-ended tasks where steps can't be predetermined, at the price of latency, cost and unpredictability. Most production systems are mostly workflow with an agent inside one step.</p></div>
 <div class="card bad"><h4>Framework warning</h4><p>Frameworks make prototyping fast but can hide the prompts and responses underneath. Know what your framework sends to the model; start with direct API calls if in doubt. The instructor uses LangGraph only for orchestration and writes the LLM calls himself.</p></div></div>`},
{id: "stop", nav: "Termination", part: "Termination criteria and safeguards", h2: "Every agent must be told when to stop, and what it may never do",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Goal completion</b>: the model signals a final answer (with function calling, by replying normally instead of calling a tool; in the capstone, a <code>final_answer</code> flag).</li><li><b>Maximum iterations</b>: a hard cap (the capstone ends after 3 tool rounds: <code>iteration &gt; 2</code>). Hitting it usually means the agent is stuck, so return a graceful "I couldn't find that" instead of rambling.</li><li><b>Time and cost limits</b>: wall-clock timeouts and token budgets.</li><li><b>Safeguards</b>: allow-lists of tools, argument validation, approval for risky actions, output checks.</li><li><b>Scratchpad</b>: keep intermediate notes in state so the agent doesn't repeat work.</li></ul>
 </div><div>
 <div class="term"><span class="d"># capstone graph.py: the edge after the agent node</span>
<span class="a">def</span> tool_router(state: State) -> str:
    <span class="a">if</span> state.final_answer:           <span class="d"># goal reached</span>
        <span class="a">return</span> <span class="y">"end"</span>
    <span class="a">elif</span> state.iteration > 2:         <span class="d"># hard cap</span>
        <span class="a">return</span> <span class="y">"end"</span>
    <span class="a">elif</span> len(state.messages[-1].tool_calls) > 0:
        <span class="a">return</span> <span class="y">"tools"</span>               <span class="d"># act, then loop back</span>
    <span class="a">else</span>:
        <span class="a">return</span> <span class="y">"end"</span></div>
 <div class="analogy"><h4>Analogy: a taxi meter and a fixed route limit</h4><p>You tell the driver the destination (goal), set a maximum fare (budget) and say "if we're still circling after three tries, drop me at the metro" (iteration cap with a fallback).</p></div>
 </div></div>`},
{id: "memory", nav: "Memory", part: "Memory in agent systems", h2: "Short-term memory keeps the conversation; long-term memory keeps facts across conversations",
 html: `<div class="two"><div>
 <p>LLMs are stateless: each call sees only what you send. Memory provides <b>continuity</b>, <b>learning from corrections</b>, <b>multi-step reasoning</b> and <b>personalisation</b>.</p>
 <div class="scroll"><table class="stack"><thead><tr><th></th><th>Short-term</th><th>Long-term</th></tr></thead><tbody>
 <tr><td data-l=""><b>Scope</b></td><td data-l="Short-term">One thread / session</td><td data-l="Long-term">Across sessions, per user or global</td></tr>
 <tr><td data-l=""><b>Content</b></td><td data-l="Short-term">Recent messages, tool results, state</td><td data-l="Long-term">Preferences, facts, past events, documents</td></tr>
 <tr><td data-l=""><b>Implementation</b></td><td data-l="Short-term">LangGraph checkpointer per <code>thread_id</code> (InMemorySaver in dev, Postgres later)</td><td data-l="Long-term">A store or vector DB: put / get / search</td></tr>
 <tr><td data-l=""><b>Risk</b></td><td data-l="Short-term">Context grows: trim or summarise</td><td data-l="Long-term">Stale or wrong memories; privacy</td></tr>
 </tbody></table></div>
 </div><div>
 <h4>Three ways to use long-term memory</h4><ul class="clean"><li><b>Pre-prompt retrieval</b>: search memory on every turn and add matches to the prompt ("User name is Aurimas").</li><li><b>On-demand tool</b>: give the agent a <code>search_memory</code> tool and let it decide.</li><li><b>Post-response writing</b>: after answering, extract facts worth keeping and save them.</li></ul>
 <div class="card"><h4>Memory as a service: Mem0</h4><p>Memory layers like <b>Mem0</b> extract, de-duplicate, update and retrieve memories for you across sessions and agents, instead of you hand-building the store.</p></div>
 <div class="analogy"><h4>Analogy: a kirana shopkeeper</h4><p>During your visit he remembers what you just asked for (short-term). Over the years he remembers you buy Amul butter and pay monthly (long-term), and greets you with it.</p></div>
 </div></div>`},
{id: "reflection", nav: "Reflection + evals", part: "Reflection, hallucination debugging and agent evaluation", h2: "Let the agent check its work; then check the agent's work yourself, including the path it took",
 html: `<div class="two"><div>
 <h4>Reflection loops (internal)</h4><ul class="clean"><li><b>Self-critique</b>: a second call asks "is the above answer correct and does it follow the instructions?"</li><li><b>Critique and retry</b>: generate → reflect → generate again, with a stop condition (e.g. after 3 rounds).</li><li><b>Critique-then-revise</b>: a structured critique (list of issues) followed by a targeted revision.</li></ul><p>Reflection trades extra latency and tokens for quality; worth it where accuracy matters more than seconds.</p>
 <h4>Debugging hallucinations</h4><p>Causes: missing context, misleading retrieval, vague prompts, the model filling gaps. Detect with faithfulness checks and source verification; find the root cause by <b>inspecting state at each node</b> in the trace; reduce with grounding instructions, tools instead of memory, and "say you don't know".</p>
 </div><div>
 <h4>Agent evaluation (external)</h4><ul class="clean"><li><b>Test datasets</b> of tasks with expected outputs (LangSmith datasets).</li><li><b>Metrics</b>: correctness, relevance, hallucination rate, <b>tool-use correctness (trajectory)</b>, robustness to rephrasing, policy adherence, efficiency (steps, time).</li><li><b>Automated evaluators</b>: LLM-as-judge or code (e.g. exact match on the expected tool sequence).</li><li><b>Human review</b> of a weekly sample.</li><li><b>Reporting</b> by category over time, run on every change.</li></ul>
 <div class="analogy"><h4>Analogy: a student and an examiner</h4><p>Reflection is the student rereading the answer before handing it in. Evaluation is the examiner marking every paper with a scheme, including the working, not just the final number.</p></div>
 </div></div>`},
{id: "live", nav: "From the review", part: "From the live sprint review", h2: "What the instructor added on the call",
 html: `<div class="grid2">
 <div class="card"><h4>Is RAG agentic AI? "No"</h4><p>RAG is an <b>augmented LLM</b>: it has retrieval (and maybe tools and memory) but doesn't act on an environment in a loop and feed results back. It becomes agentic when it loops ReAct-style.</p></div>
 <div class="card"><h4>Rewrite questions as statements</h4><p>Product descriptions are statements, so searching with statements ("wireless earbuds for running") matches better than questions ("can I find…?"). That's one reason query rewriting helps.</p></div>
 <div class="card"><h4>A real system built from the patterns</h4><p>An <b>email order agent</b> the instructor built: read the email and PDF attachments (<b>chaining</b>) → extract every ordered item, each processed in <b>parallel</b> against company data → review and enrich → draft the reply. Because customer emails don't need instant replies, an <b>evaluator-optimizer</b> loop can afford extra rounds.</p></div>
 <div class="card"><h4>Routing by complexity and sensitivity</h4><p>Classify not only the topic but how complex or sensitive a query is, and route to different subsystems or models. Deep research is the classic case where the plan can't be known upfront, so an orchestrator/agent is justified.</p></div>
 <div class="card"><h4>Why evaluators work</h4><p>While generating, an LLM only "sees" the tokens produced so far. An evaluator sees the whole answer at once, so it can judge it better. It can return a score, feedback and reasoning, with thresholds deciding whether to retry.</p></div>
 <div class="card"><h4>Memory engineering</h4><ul class="clean"><li>Compress history on the <b>hot path</b> (right after an answer) or the <b>cold path</b> (a background job).</li><li>Or keep everything in an external DB and pull only relevant history when needed.</li><li>The real context window is smaller than advertised: the provider's system prompt takes part of it.</li><li><b>Procedural memory</b> = how to do things: system prompts, the graph topology, the tool registry.</li><li>Data access by role: e.g. a SQL tool that only shows each department what it's allowed to see.</li></ul></div>
 <div class="card"><h4>Reasoning models</h4><p>Trained mostly in <b>verifiable domains</b> (code, maths) where answers can be checked, so many reasoning chains are sampled and the ones reaching correct answers are reinforced. Chain-of-thought prompting still helps non-reasoning models.</p></div>
 </div>`},
{id: "graph", nav: "LangGraph", part: "Hands-on: LangGraph building blocks", h2: "State, nodes and edges: a graph you can draw, trace and stop",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>State</b>: a Pydantic model (or TypedDict) shared by all nodes. Fields can have <b>reducers</b>, e.g. <code>Annotated[List, add]</code> appends instead of overwriting.</li><li><b>Nodes</b>: Python functions that take the state and return updates.</li><li><b>Edges</b>: fixed (A → B) or <b>conditional</b> (a function decides the next node).</li><li><b>ToolNode</b>: a prebuilt node that executes tool calls from the last message.</li><li><b>Send</b>: fan out the same node over several inputs in parallel (used for query expansion).</li><li><b>Checkpointer</b>: saves state per thread (short-term memory), added in Sprint 3 for multi-turn and human-in-the-loop.</li></ul>
 <div class="card"><h4>Why LangGraph here</h4><p>The instructor uses LangGraph for <b>orchestration</b> (state, routing, loops, checkpoints) but writes the LLM calls directly with OpenAI + Instructor, not LangChain wrappers, so prompts stay visible. Notebook 05 shows the LangChain-integrated alternative.</p></div>
 </div><div>
 <div class="term"><span class="a">class</span> State(BaseModel):
    messages: Annotated[List[Any], add] = []
    question_relevant: bool = False
    iteration: int = 0
    answer: str = <span class="y">""</span>
    final_answer: bool = False
    references: Annotated[List[RAGUsedContext], add] = []

workflow = StateGraph(State)
workflow.add_node(<span class="y">"intent_router_node"</span>, intent_router_node)
workflow.add_node(<span class="y">"agent_node"</span>, agent_node)
workflow.add_node(<span class="y">"tool_node"</span>, ToolNode(tools))
workflow.add_edge(START, <span class="y">"intent_router_node"</span>)
workflow.add_conditional_edges(<span class="y">"intent_router_node"</span>, ...)
workflow.add_conditional_edges(<span class="y">"agent_node"</span>, tool_router, ...)
workflow.add_edge(<span class="y">"tool_node"</span>, <span class="y">"agent_node"</span>)   <span class="d"># the loop</span>
graph = workflow.compile()</div>
 </div></div>`},
{id: "capstone", nav: "Capstone agent", part: "The capstone agent, step by step", h2: "Query expansion, a relevance router, then a ReAct agent with retrieval as a tool",
 html: `<div data-w="cap"></div>
 <div class="flowbox" style="margin-top:12px"><span class="n">START</span><span class="a">→</span><span class="n o">intent_router_node</span><span class="a">→ relevant? →</span><span class="n o">agent_node</span><span class="a">⇄</span><span class="n">tool_node (retrieval)</span><span class="a">→</span><span class="n">END</span></div>
 <p class="note">The final code also includes a reviews tool and a Postgres checkpointer, which arrive in Sprint 3.</p>`}
],
widgets: {
 loop: {type: "steps", title: "One turn of the loop: \"Do you have wireless earbuds under $50?\"", items: [
  ["Think", "<p>The LLM reads the question and the tool list and decides it needs product data: it emits a <b>tool call</b> <code>get_formatted_item_context(query=\"wireless earbuds under $50\")</code>.</p>"],
  ["Act", "<p>Your code executes the tool: hybrid search in Qdrant returns 5 products with IDs, prices and ratings.</p>"],
  ["Observe", "<p>The result is appended to the messages as a tool message. The iteration counter goes up by one.</p>"],
  ["Think again", "<p>The LLM now has enough information. Instead of another tool call it returns the final answer with <b>references</b> (product IDs) and sets <code>final_answer</code>.</p>"],
  ["Stop", "<p>The router sees <code>final_answer</code> and ends the graph. If the agent had kept calling tools, the cap (<code>iteration &gt; 2</code>) would end it.</p>"]]},
 pat: {type: "tabs", title: "The five single-agent workflow patterns", items: [
  ["Prompt chaining", "<h4>Prompt chaining</h4><p>A fixed sequence of LLM calls, each using the previous output, with optional checks (gates) in between. Trades latency for accuracy by making each step easier.</p><p><b>Example</b>: extract requirements → search products → write the answer.</p>", 'extract → [gate: valid?] → search → write'],
  ["Routing", "<h4>Routing</h4><p>Classify the input, then send it to a specialised path, prompt or model. Lets you optimise each path separately and send easy queries to cheaper models.</p><p><b>Capstone</b>: the intent router drops questions unrelated to products (weather, essays, return policy).</p>", 'question → router ─ product → agent\n                 └ other   → polite refusal'],
  ["Parallelisation", "<h4>Parallelisation</h4><p><b>Sectioning</b>: split a task into independent parts run at the same time. <b>Voting</b>: run the same task several times and combine. Faster, or more confident.</p><p><b>Capstone</b>: query expansion splits \"a tablet for my kid, a watch for me and a laptop for my wife\" into three searches run in parallel with <code>Send</code>, then an aggregator answers.</p>", 'query → expand → [search tablet | search watch | search laptop] → aggregate'],
  ["Orchestrator-workers", "<h4>Orchestrator-workers</h4><p>A central LLM breaks a task into subtasks it decides at run time, delegates them to workers and synthesises the results. For tasks where you can't predict the subtasks (e.g. code changes across unknown files).</p>", 'orchestrator → plan → workers (dynamic) → synthesis'],
  ["Evaluator-optimizer", "<h4>Evaluator-optimizer</h4><p>One LLM generates, another evaluates against criteria and gives feedback, in a loop until it passes or hits a limit. Good when clear criteria exist and iteration measurably helps (translations, writing).</p>", 'generate → evaluate → (fail: feedback) → generate ...\n                    → (pass) → done']]},
 cap: {type: "tabs", title: "What each notebook adds (week 3)", items: [
  ["1 · LangGraph intro", "<h4>Building blocks</h4><p>State, nodes, edges, conditional edges and compiling a graph; visualising it.</p>", ''],
  ["2 · Query expansion", "<h4>Query rewriting / expansion</h4><p>Multi-intent questions retrieve badly as one vector. An LLM node rewrites the query into distinct statements (structured output <code>QueryExpandResponse(statements: list[str])</code>), each retrieved separately.</p>", 'in : "a tablet for my kid, a watch for me and a laptop for my wife"\nout: ["tablet for a child",\n      "watch for an adult",\n      "laptop for a woman"]'],
  ["3 · Router", "<h4>Router + parallel retrieval</h4><p>A relevance router first; then <code>Send</code> fans out one retriever node per expanded statement; an aggregator node writes one answer from all contexts.</p>", 'Send("retriever_node", {"query": q, "k": 10}) for q in expanded'],
  ["4 · ReAct agent", "<h4>Single-turn ReAct agent</h4><p>An agent node that returns either tool calls or a final answer (structured output with <code>tool_calls</code>, <code>answer</code>, <code>references</code>, <code>final_answer</code>), a tool node, and the loop-back edge with the iteration cap.</p>", 'agent_node → tool_router → tool_node → agent_node → ... → END'],
  ["5–6 · Integrations + backend", "<h4>LangChain variant and backend</h4><p>The same graph using LangChain's tool binding, then moved into the FastAPI backend so the Streamlit app talks to the agent.</p>", '']]}
},
oneline: "An agent is an LLM deciding control flow through a think → act → observe loop with tools, memory and limits; start with simple workflow patterns (chaining, routing, parallelisation, orchestrator-workers, evaluator-optimizer), bound every loop, and evaluate both answers and tool trajectories. The capstone becomes a LangGraph graph: relevance router → ReAct agent ⇄ retrieval tool.",
qa: [
 ["What is an AI agent?", "A system where an LLM decides the control flow: it chooses actions such as tool calls, observes results and repeats until the goal is met.", "A fixed RAG chain is not an agent."],
 ["Describe the agent loop.", "Think (LLM reasons over state), act (call a tool or answer), observe (append the result to state), repeat until a final answer or a limit.", ""],
 ["How does tool calling work?", "Tool schemas (name, description, typed args) are sent with the request; the model returns a structured call; your code executes it and returns the result as a tool message.", "The model never executes anything itself."],
 ["Workflow vs agent?", "Workflows follow code paths you define (predictable, cheaper); agents let the LLM choose steps (flexible, costlier, less predictable).", "Start with the simplest that works."],
 ["Name the single-agent patterns.", "Prompt chaining, routing, parallelisation (sectioning/voting), orchestrator-workers, evaluator-optimizer.", ""],
 ["How do you stop an agent from looping forever?", "Goal-completion signal, a max-iteration cap with a graceful fallback, time and token budgets, and loop detection.", ""],
 ["Short-term vs long-term memory?", "Short-term is thread-scoped conversation state (checkpointer); long-term persists across sessions in a store or vector DB, used via pre-prompt retrieval, a memory tool or post-response writing.", ""],
 ["What is reflection?", "The model critiques its own output and revises it, possibly in a loop with a stop condition; better quality for more latency and cost.", ""],
 ["How do you evaluate an agent?", "Datasets of tasks; metrics for correctness, hallucination, trajectory (right tools in the right order), robustness, efficiency; LLM-judge and code evaluators; human samples; run on every change.", ""],
 ["What is query expansion?", "Rewriting one question into several focused queries (e.g. per intent), retrieving for each and combining results.", ""],
 ["Why a relevance router in front of the agent?", "To refuse out-of-scope questions cheaply and safely before spending agent calls and tools.", ""],
 ["What are LangGraph state reducers?", "Functions that define how node updates merge into state, e.g. Annotated[List, add] appends messages instead of replacing them.", ""]
],
gloss: [
 ["Agent", "A system where an LLM decides which steps to take, using tools, until a goal is met."],
 ["Agentic workflow", "An LLM-driven process that follows code paths you define."],
 ["Think-act-observe", "The agent loop: reason, take an action, read its result."],
 ["ReAct", "Reason + Act: interleaving reasoning with tool calls and observations."],
 ["Tool / function calling", "The model returns a structured request to run a function with arguments."],
 ["bind_tools", "LangChain method that attaches tool schemas to a model."],
 ["ToolNode", "LangGraph prebuilt node that executes tool calls."],
 ["Prompt chaining", "A fixed sequence of LLM calls."],
 ["Routing", "Classifying input and sending it down a specialised path."],
 ["Parallelisation", "Running independent LLM calls at the same time (sectioning or voting)."],
 ["Orchestrator-workers", "A central LLM delegates dynamic subtasks to workers."],
 ["Evaluator-optimizer", "Generate, evaluate, give feedback, repeat."],
 ["Termination criteria", "Conditions that stop an agent: goal reached, max iterations, budgets."],
 ["Short-term memory", "Thread-scoped conversation state."],
 ["Long-term memory", "Information kept across sessions in a store."],
 ["Checkpointer", "LangGraph component that saves state per thread."],
 ["Mem0", "A memory layer service for agents."],
 ["Reflection", "An agent critiquing and revising its own output."],
 ["Trajectory evaluation", "Checking that the agent used the right tools in the right order."],
 ["LangGraph", "Framework for building agents and workflows as stateful graphs."],
 ["State", "The shared data passed between graph nodes."],
 ["Reducer", "Rule for merging a node's update into state (e.g. append)."],
 ["Conditional edge", "An edge whose target is chosen by a function at run time."],
 ["Send", "LangGraph API to run a node on several inputs in parallel."],
 ["Query expansion", "Rewriting a query into several focused queries."]
]
};
