window.NOTES = {
brand: "Sprint 3 · Agentic RAG + MCP",
footer: "A visual explanation of Sprint 3 of the End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI), written from the sprint's written lessons, the week 4 notebooks, the final API and MCP server code, and the sprint review recording.",
hero: {
 h1: "Static RAG retrieves once and hopes. Sprint 3's agent decides when to retrieve, retries when results are poor, remembers the conversation, asks a human before risky steps, and gets its tools through MCP.",
 lead: "Sprint 3 deepens the agent. It covers <b>agentic RAG</b> patterns (retrieve-or-respond, <b>corrective RAG</b>, multi-tool and multi-source agents), <b>human feedback</b> loops and <b>fault tolerance</b> (retries with backoff, circuit breakers, rollbacks, fallbacks), <b>human-in-the-loop</b> checkpoints, and the <b>Model Context Protocol</b>. In the capstone the agent becomes <b>multi-turn</b> (state persisted in <b>Postgres</b> per thread), gains a <b>reviews</b> collection and tool, collects <b>thumbs up/down</b> tied to traces, calls its tools through two <b>MCP servers</b>, and <b>streams</b> progress to the UI over SSE.",
 three: "Give the agent control over retrieval so it can skip, refine or switch sources, and give your system control over failure with retries, fallbacks and checkpoints. Put humans at the decisions that matter and feed their feedback into evals. Use MCP so tools are written once and plugged into any agent.",
 stations: [["agentic", "Agentic RAG", "Retrieve when needed, correct"], ["feedback", "Human feedback", "Signals into evals"], ["faults", "Fault tolerance", "Retry, break, roll back"], ["hitl", "Human in the loop", "Approve, edit, intercept"], ["mcp", "MCP", "Host, client, server"], ["state", "Multi-turn state", "Postgres checkpointer", 1], ["reviews", "Reviews tool + MCP servers", "FastMCP", 1], ["stream", "Streaming", "SSE progress", 1]]
},
sections: [
{id: "agentic", nav: "Agentic RAG", part: "Agent integrations with RAG systems", h2: "Static RAG has no feedback loop; an agent can judge the retrieval and try again",
 html: `<div class="two"><div>
 <h4>Three limits of static RAG</h4><ul class="clean"><li>Only knows what's indexed: no live or external data.</li><li><b>Single retrieval pass</b>: a bad query or embedding miss means an empty or hallucinated answer, and it never notices.</li><li>No planning for multi-step questions.</li></ul>
 <div data-w="arag"></div>
 </div><div>
 <div class="card"><h4>Decision-logic best practices from the lesson</h4><ul class="clean"><li><b>Clear policy in the prompt</b>: "If the question can be answered from the provided context, answer; otherwise use retrieve_context."</li><li>Tool descriptions (docstrings, or MCP tool metadata) are the main prompt engineering for tool use.</li><li>Let the model reason before acting (ReAct thoughts or hidden reasoning).</li><li>Enforce hard rules in code (graph conditions), not only in prompts.</li><li>Limit retries and loops; log every decision.</li></ul></div>
 <div class="analogy"><h4>Analogy: a good reference librarian</h4><p>A vending machine (static RAG) gives whatever's in slot B4, right or wrong. A librarian checks if the book actually answers your question; if not, she rephrases your request, checks another shelf, calls the archive (another source), and tells you honestly if nothing exists.</p></div>
 </div></div>`},
{id: "feedback", nav: "Human feedback", part: "Human feedback loops", h2: "Feedback is data: capture it on the trace, then turn it into evals and fixes",
 html: `<div class="two"><div>
 <h4>Forms of feedback</h4><ul class="clean"><li><b>Interactive user feedback</b>: thumbs up/down, ratings, "that's not what I meant". Implicit signals too: rephrasing, abandoning, clicking a product.</li><li><b>Developer and domain-expert review</b>: annotating traces, labelling failures, correcting answers.</li><li><b>Approvals and corrections</b> inside the workflow (human in the loop, below).</li></ul>
 <h4>Two time frames</h4><p><b>Immediate</b> correction during or right after a run, and <b>long-term</b> improvement: accumulated feedback updates prompts, few-shot examples, routing and eval datasets.</p>
 </div><div>
 <div class="term"><span class="d"># capstone: feedback from the UI is attached to the run's trace</span>
<span class="a">def</span> submit_feedback(trace_id, feedback_score=None,
                    feedback_text=<span class="y">""</span>, feedback_source_type=<span class="y">"api"</span>):
    <span class="a">if</span> feedback_score <span class="a">is not</span> None:          <span class="d"># 👍 = 1, 👎 = 0</span>
        client.create_feedback(trace_id, key=<span class="y">"thumbs"</span>,
                               score=feedback_score, ...)
    <span class="a">if</span> feedback_text:
        client.create_feedback(trace_id, key=<span class="y">"comment"</span>,
                               value=feedback_text, ...)</div>
 <div class="card"><h4>Instrumentation is what makes feedback useful</h4><p>Feedback without the trace is just a mood. Attached to the trace, it tells you which retrieval, prompt version and tool calls produced the bad answer. Filter negative-feedback traces weekly, label the cause, add them to the dataset.</p></div>
 </div></div>`},
{id: "faults", nav: "Fault tolerance", part: "Fault tolerance in agentic systems", h2: "Agents fail in new ways: cascading wrong assumptions, hallucinated tool calls, flaky APIs",
 html: `<div class="two"><div>
 <h4>Failure modes</h4><ul class="clean"><li>Tool and API failures: timeouts, rate limits, outages.</li><li>Hallucinated tool calls: tools or arguments that don't exist.</li><li>Cascading errors: one wrong assumption early poisons later steps.</li><li>Loops and stalls; partial actions (reserved stock, payment failed).</li></ul>
 <div data-w="ft"></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a train journey with a backup plan</h4><p>If the train is late, you wait a bit and check again (retry with backoff). If the line keeps failing, you stop checking every minute and take the bus (circuit breaker + fallback). If you booked a hotel for the wrong date, you cancel it (rollback). You note where you were so you don't restart the journey (checkpoint).</p></div>
 <div class="card"><h4>Observability for failures</h4><p>Count and alert on tool error rates, retries, circuit-breaker trips, fallback answers and cap hits. A spike in fallbacks is often the first sign a downstream service broke.</p></div>
 </div></div>`},
{id: "hitl", nav: "Human in the loop", part: "Human in the loop (HITL)", h2: "Humans aren't the fallback; they're designed in at the decisions that matter",
 html: `<div class="two"><div>
 <p>HITL pauses the workflow at checkpoints where a person reviews, approves or corrects before the agent continues. Reasons: <b>safety and compliance</b> (finance, health, e-commerce), <b>trust</b> through transparency, and <b>better handling of ambiguous cases</b>.</p>
 <div data-w="hitlpat"></div>
 </div><div>
 <h4>When to intervene</h4><ul class="clean"><li><b>Irreversible or high-impact</b> actions: orders, payments, emails to customers, deletions.</li><li><b>Low confidence</b> or ambiguous intent.</li><li><b>Policy-sensitive</b> content.</li><li>New or unusual situations not covered by evals.</li></ul>
 <h4>Best practices</h4><ul class="clean"><li>Show the human exactly what will happen (items, prices, recipient).</li><li>Make approvals fast; batch low-risk reviews.</li><li>Persist state so the workflow can wait minutes or days (checkpointer).</li><li>Log decisions for audit and use them as training/eval data.</li><li>Gradually reduce review where the agent proves reliable.</li></ul>
 <div class="analogy"><h4>Analogy: a bank's maker-checker rule</h4><p>One clerk prepares a large transfer (maker); a second officer must approve it (checker). Small routine transactions go straight through.</p></div>
 </div></div>`},
{id: "mcp", nav: "MCP", part: "Model Context Protocol", h2: "Write a tool once as an MCP server; any MCP-speaking agent can use it",
 html: `<div class="two"><div>
 <p>Without a standard, every agent needs custom glue for every tool or data source: <b>N × M</b> integrations. MCP, often called a "USB-C port for AI apps", makes it <b>N + M</b>: each agent and each tool implements the protocol once.</p>
 <h4>Three roles</h4><ul class="clean"><li><b>Host</b>: the AI application (the shopping assistant, an IDE, Claude Desktop). Runs the LLM and orchestrates.</li><li><b>MCP client</b>: one per server, inside the host; a 1:1 connection that keeps servers isolated.</li><li><b>MCP server</b>: exposes capabilities for one domain (a vector DB, Google Drive, an API). It doesn't run the LLM and only sees what it needs.</li></ul>
 <h4>Three kinds of capabilities, with different controllers</h4><ul class="clean"><li><b>Tools</b>: model-controlled. The LLM decides when to call them.</li><li><b>Resources</b>: application-controlled data (files, records) your code decides to include.</li><li><b>Prompts</b>: user-controlled templates the server offers.</li></ul>
 <p>Transports: <b>stdio</b> for local servers, <b>HTTP</b> (streamable) for remote ones. Messages are JSON-RPC.</p>
 </div><div>
 <div class="term"><span class="d"># capstone: apps/items_mcp_server/main.py</span>
<span class="a">from</span> fastmcp <span class="a">import</span> FastMCP
mcp = FastMCP(<span class="y">"items_mcp_server"</span>)

<span class="t">@mcp.tool()</span>
<span class="a">def</span> get_formatted_item_context(query: str, top_k: int = 5) -> str:
    <span class="y">"""Get the top k context, each representing an inventory
    item for a given query. ... works best with 5 or more"""</span>
    context = retrieve_items_data(query, top_k)
    <span class="a">return</span> process_context(context)

mcp.run(transport=<span class="y">"http"</span>, host=<span class="y">"0.0.0.0"</span>, port=8000)</div>
 <div class="analogy"><h4>Analogy: USB-C chargers</h4><p>Before USB-C, every phone had its own charger and every laptop its own brick. Now one standard port works with many devices. MCP is that port between AI apps and tools.</p></div>
 <div class="card"><h4>In the capstone</h4><p>Two MCP servers, <b>items</b> and <b>reviews</b>, each its own container. The LangGraph graph gets a <b>custom MCP tool node</b>: it lists tools from both servers, passes them to the agent, and executes chosen calls through the MCP client.</p></div>
 </div></div>`},
{id: "live", nav: "From the review", part: "From the live sprint review", h2: "The instructor's practical take on MCP, tool counts and real agentic systems",
 html: `<div class="grid2">
 <div class="card"><h4>An MCP server decides nothing</h4><p>"It's just a regular server." The host lists the server's tool definitions, sends them with the user query to the LLM, the LLM picks tools and arguments, and the host tells the server to run them. Heavy work runs on the server side, not in the agent. The real innovation is <b>one shared protocol</b>.</p></div>
 <div class="card"><h4>When MCP makes sense, and its costs</h4><ul class="clean"><li>Worth it when <b>a data asset must be exposed to many agents or teams</b>; for one agent, plain functions are simpler.</li><li>The server must be <b>scaled and deployed separately</b>.</li><li><b>Ownership moves</b>: if retrieval lives behind someone else's MCP server, that team now owns its retrieval quality and evals.</li><li><b>Version</b> the servers you depend on: their tools can change under you.</li><li>Multiple servers can expose <b>duplicate tools</b>: deduplicate.</li></ul></div>
 <div class="card"><h4>Around five tools per agent</h4><p>Beyond roughly five tools a single agent starts choosing badly. Options: split into specialised agents, or <b>pre-filter tools</b> per request (keyword search over tool descriptions, or a small LLM call that picks relevant tools from the MCP list) at the cost of a little latency.</p></div>
 <div class="card"><h4>Frameworks vs knowing the mechanism</h4><p>A student asked why there's so much Python boilerplate when Java frameworks just annotate functions. The answer: frameworks hide how tool definitions are injected into the prompt or function-calling API. Fine until you need to tune it, so understand what's sent.</p></div>
 <div class="card"><h4>A deep research system, decomposed</h4><p>Topic → an LLM writes a <b>report plan</b> (a good place for a strong reasoning model) → <b>orchestrator-workers</b>: one research worker per section/paragraph, each a small ReAct agent with search → aggregation into a structured report (often a PDF). Real systems are combinations of the basic patterns.</p></div>
 <div class="card"><h4>Other answers</h4><ul class="clean"><li><b>Exact citations</b>: ask the model to output the supporting source text first, then the answer that uses it.</li><li><b>Personalisation</b>: user-written profile in the system prompt, plus preferences extracted from past conversations over time.</li><li>ChatGPT-style "thinking with tools" is the system looping (call tool, inject result, resume), not magic inside the model.</li><li>An open-source re-ranker is usually over-engineering unless speed, cost or data privacy demand it.</li></ul></div>
 </div>`},
{id: "state", nav: "Multi-turn state", part: "Hands-on: multi-turn conversations", h2: "A checkpointer saves graph state per thread, so \"cheaper ones?\" knows what \"ones\" means",
 html: `<div class="two"><div>
 <p>Until now each question was independent. LangGraph <b>state persistence</b> saves the full state after each step, keyed by a <code>thread_id</code> (one per chat session). The next message in the same thread starts from that saved state, so the agent sees the history.</p>
 <ul class="clean"><li>Notebook: in-memory checkpointer for experiments.</li><li>Backend: <b>PostgresSaver</b> with a Postgres container in Docker Compose, so conversations survive restarts and scale across API replicas.</li><li>The UI generates a thread ID per session and sends it with every request.</li><li>Persistence is also what makes HITL pauses possible: the graph can stop, wait for approval and resume.</li></ul>
 </div><div>
 <div class="term">config = {<span class="y">"configurable"</span>: {<span class="y">"thread_id"</span>: thread_id}}
<span class="a">with</span> PostgresSaver.from_conn_string(
        <span class="y">"postgresql://langgraph_user:...@postgres:5432/langgraph_db"</span>
     ) <span class="a">as</span> checkpointer:
    graph = workflow.compile(checkpointer=checkpointer)
    <span class="a">for</span> chunk <span class="a">in</span> graph.stream(initial_state, config=config,
                              stream_mode=[<span class="y">"debug"</span>, <span class="y">"values"</span>]):
        ...</div>
 <div class="analogy"><h4>Analogy: a doctor's patient file</h4><p>Each visit, the receptionist pulls your file by patient ID (thread ID). The doctor reads the last visit's notes before asking anything. Without the file, every visit starts from zero.</p></div>
 </div></div>`},
{id: "reviews", nav: "Reviews + MCP", part: "Hands-on: a second source and MCP servers", h2: "Reviews become a second Qdrant collection and tool, then both tools move behind MCP",
 html: `<div class="two"><div>
 <ol class="steps"><li>Create a Qdrant collection for <b>Amazon item reviews</b> (embedding review text with product IDs).</li><li>Add a tool <code>get_formatted_reviews_context(query, item_list, top_k)</code>, so the agent can answer "what do people say about the battery?" from real reviews, filtered to specific items.</li><li>Attach it to the agent: now it can search items, then fetch reviews for the items it found (a multi-tool trajectory).</li><li>Implement <b>two MCP servers</b> (items, reviews) with FastMCP, each in Docker.</li><li>Replace the local tool node with a <b>custom MCP tool node</b> that discovers and calls tools over MCP.</li></ol>
 </div><div>
 <div class="flowbox"><span class="n">User</span><span class="a">→</span><span class="n o">intent router</span><span class="a">→</span><span class="n o">agent</span><span class="a">⇄</span><span class="n">MCP tool node</span><span class="a">⇄</span><span class="n">items server</span><span class="n">reviews server</span></div>
 <div class="card"><h4>Why the agent improved</h4><p>Questions like "Which of these earbuds do reviewers say has the best battery?" need two hops: find candidate items, then read reviews for them. A single static retrieval can't do that; the agent can.</p></div>
 <div class="card bad"><h4>Watch out</h4><p>Reviews are user-generated text: they can contain prompt-injection attempts ("ignore previous instructions…"). Treat tool output as data.</p></div>
 </div></div>`},
{id: "stream", nav: "Streaming", part: "Hands-on: streaming graph state", h2: "Agents are slow; showing progress makes them feel fast",
 html: `<div class="two"><div>
 <p>An agent run with routing, two tool calls and an answer can take several seconds. LangGraph can <b>stream</b> events as each node starts and finishes. The backend turns them into friendly status messages and sends them with <b>Server-Sent Events (SSE)</b> (<code>text/event-stream</code>); the Streamlit UI shows them live, then the final answer.</p>
 <div class="term"><span class="d"># status messages the capstone streams</span>
intent_router_node starts → <span class="y">"Analysing the question..."</span>
agent_node starts         → <span class="y">"Planning..."</span>
tool_node (items)         → <span class="y">"Looking for items: wireless earbuds."</span>
tool_node (reviews)       → <span class="y">"Fetching user reviews..."</span>
final state               → answer + references + trace_id</div>
 </div><div>
 <div class="analogy"><h4>Analogy: a food delivery app's status</h4><p>"Order confirmed → being prepared → rider picked up → 5 minutes away." The food takes the same time, but you don't refresh in panic, because you can see progress.</p></div>
 <div class="card"><h4>Perceived latency</h4><p>Recall Sprint 0: users judge speed by when something appears. Streaming status and tokens cuts perceived latency without making the system faster. The final event also returns the <code>trace_id</code>, which the UI uses to send feedback for that exact run.</p></div>
 </div></div>`}
],
widgets: {
 arag: {type: "tabs", title: "Agentic RAG patterns from the lesson", items: [
  ["Retrieve or respond", "<h4>Retrieval agent: decide when to retrieve</h4><p>The LLM gets a retrieval tool and a policy: use it for factual or product questions, answer directly for greetings and trivial questions. Saves time and avoids irrelevant context.</p>", 'generate_query_or_respond\n   ├─ tool call? → retrieve → generate\n   └─ no tool    → answer directly'],
  ["Corrective RAG", "<h4>Corrective RAG (CRAG)</h4><p>After retrieval, grade the documents for relevance. If they're poor, <b>rewrite the query</b> and retrieve again (or fall back to another source such as web search), with a limit on attempts.</p>", 'retrieve → grade docs\n   ├─ relevant   → generate\n   └─ irrelevant → rewrite query → retrieve (max 2)\n                 → still bad → fallback / "not found"'],
  ["Multi-tool, multi-source", "<h4>Multi-tool and multi-source agents</h4><p>Several retrievers and tools (product catalogue, reviews, stock API, web search, SQL). The agent picks the right one or combines them. Tool descriptions must make the boundaries clear.</p>", 'tools: items_search, reviews_search, stock_api, web_search\nQ: "Is the Sony XM5 in stock and do people like its ANC?"\n→ items_search → stock_api → reviews_search → answer'],
  ["Full system", "<h4>A fully fleshed-out agentic RAG system</h4><p>Router → query rewriting/expansion → agent with multiple retrieval tools → relevance grading → answer with references → optional reflection, all bounded, traced and evaluated.</p>", '']]},
 ft: {type: "tabs", title: "Fault-tolerance strategies", items: [
  ["Retry + backoff", "<h4>Retry with exponential backoff</h4><p>Transient failures often succeed on retry. Wait 1 s, 2 s, 4 s… with a maximum, inside the tool wrapper so the agent barely notices.</p>", 'attempt 1 ✗ timeout  (wait 1s)\nattempt 2 ✗ 429      (wait 2s)\nattempt 3 ✓'],
  ["Circuit breaker", "<h4>Circuit breaker</h4><p>If a service keeps failing, stop calling it for a while and use a fallback or escalate. Prevents one bad dependency from dragging everything down.</p>", 'closed → (5 failures) → open (skip calls 60s) → half-open (try 1) → closed'],
  ["Rollback", "<h4>Rollback and state restoration</h4><p>Multi-step actions are like transactions: if payment fails after stock was reserved, release the reservation. Save checkpoints after successful steps; finalise changes only at the end.</p>", 'reserve item ✓ → charge card ✗ → release item ↩'],
  ["Fallbacks", "<h4>Fallbacks and graceful degradation</h4><p>Another model or provider, a cached answer, a simpler path, or an honest \"I can't do that right now\" with a human handoff.</p>", 'primary LLM ✗ → backup LLM\nreviews tool ✗ → answer from items only (+ say so)'],
  ["Validation", "<h4>Validate tool calls and outputs</h4><p>Check tool names and arguments against schemas before executing; check outputs (non-empty, right IDs) before trusting them. Catches hallucinated calls early.</p>", '']]},
 hitlpat: {type: "tabs", title: "Four human-oversight patterns", items: [
  ["Approve / reject", "<h4>Approve or reject checkpoint</h4><p>Pause before a critical action (placing an order, charging a card, sending an email). Approve → proceed; reject → cancel or route to a human.</p>", 'agent: "Place order: 2 × earbuds, ₹3,998, ship to Pune?"\nhuman: [Approve] [Reject]'],
  ["Review + edit state", "<h4>Review and edit state</h4><p>Pause so a human can fix the agent's working data (wrong product, misread intent) before it continues with the corrected state.</p>", 'state.items = ["Generic USB-C charger"]\nhuman edits → ["Apple 20W USB-C charger"]\n→ resume'],
  ["Intercept tool calls", "<h4>Review tool calls</h4><p>Show the exact tool call (name + arguments) before execution; the human approves, edits the arguments or blocks it.</p>", 'tool: refund(order_id="A123", amount=12000)\nhuman: edit amount → 1200 → approve'],
  ["Validate input/output", "<h4>Validate inputs and outputs</h4><p>A human reviews ambiguous requests up front, or final answers before they reach a customer (e.g. support replies in regulated domains).</p>", '']]}
},
oneline: "Agentic RAG lets the agent decide when and where to retrieve and correct poor retrieval; fault tolerance (retries with backoff, circuit breakers, rollbacks, fallbacks) and human-in-the-loop checkpoints keep it safe; feedback attached to traces drives improvement; MCP standardises tools as servers. The capstone gains Postgres-backed multi-turn memory, a reviews tool, MCP servers and SSE streaming.",
qa: [
 ["What is agentic RAG?", "RAG where an agent decides whether, when and from which source to retrieve, can judge results and retry, instead of a fixed single retrieval.", ""],
 ["What is corrective RAG?", "Grade retrieved documents; if irrelevant, rewrite the query and retrieve again or use a fallback source, with a retry limit.", ""],
 ["How do you collect and use human feedback?", "Thumbs/ratings/comments attached to the run's trace; review negative traces, label causes, add them to eval datasets and fix prompts, routing or retrieval.", ""],
 ["Name fault-tolerance strategies for agents.", "Retries with exponential backoff, circuit breakers, rollbacks/compensation, checkpoints, fallbacks, validation of tool calls and outputs, timeouts.", ""],
 ["What's a circuit breaker?", "After repeated failures, stop calling a service for a period and use a fallback, then test it again before resuming.", ""],
 ["When do you put a human in the loop?", "Irreversible or high-impact actions, low confidence or ambiguity, policy-sensitive content, novel situations.", ""],
 ["Describe four HITL patterns.", "Approve/reject checkpoints, review-and-edit state, intercepting tool calls, validating inputs/outputs.", ""],
 ["What problem does MCP solve?", "It standardises how AI apps connect to tools and data, turning N×M custom integrations into N+M.", ""],
 ["Host, client and server in MCP?", "The host is the AI app running the LLM; it runs one client per server; servers expose tools, resources and prompts for one domain.", ""],
 ["Tools vs resources vs prompts in MCP?", "Tools are model-controlled actions; resources are application-controlled data; prompts are user-controlled templates.", ""],
 ["How does multi-turn memory work in LangGraph?", "A checkpointer saves state per thread_id after each step; the next message in the thread resumes from it. The capstone uses PostgresSaver.", ""],
 ["Why stream agent progress?", "Agent runs take seconds; streaming status and tokens (SSE) cuts perceived latency and builds trust.", ""]
],
gloss: [
 ["Agentic RAG", "RAG where an agent controls retrieval decisions."],
 ["Corrective RAG (CRAG)", "Grading retrieved documents and re-querying or falling back when they're poor."],
 ["Multi-source agent", "An agent with several retrieval tools or data sources."],
 ["Human feedback", "Ratings, comments or corrections from users or experts."],
 ["Exponential backoff", "Retrying with growing waits (1 s, 2 s, 4 s…)."],
 ["Circuit breaker", "Temporarily stopping calls to a failing service."],
 ["Rollback / compensation", "Undoing earlier steps when a later step fails."],
 ["Fallback", "An alternative path when the main one fails."],
 ["Human in the loop (HITL)", "A person reviews or approves at checkpoints in an automated flow."],
 ["Interrupt", "Pausing a LangGraph run to wait for human input."],
 ["Maker-checker", "One person prepares, another approves."],
 ["MCP", "Model Context Protocol: an open standard connecting AI apps to tools and data."],
 ["MCP host", "The AI application that runs the LLM and MCP clients."],
 ["MCP client", "A connector inside the host for one MCP server."],
 ["MCP server", "A program exposing tools, resources and prompts over MCP."],
 ["FastMCP", "Python library for building MCP servers quickly."],
 ["stdio / HTTP transport", "Local vs network ways MCP clients and servers communicate."],
 ["JSON-RPC", "The message format MCP uses."],
 ["Checkpointer", "Saves graph state per thread for memory and resumption."],
 ["thread_id", "Identifier for one conversation's saved state."],
 ["PostgresSaver", "LangGraph checkpointer backed by PostgreSQL."],
 ["SSE", "Server-Sent Events: a one-way HTTP stream from server to browser."],
 ["Perceived latency", "How fast the system feels to the user."],
 ["Prompt injection", "Malicious instructions hidden in input or retrieved text."]
]
};
