window.NOTES = {
brand: "Lesson 05 · Memory",
footer: "A visual explanation of Day 6 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recording, the whiteboard notes and the course's 'Memory in Agentic Apps' code document.",
hero: {
 h1: "LLMs forget everything between calls. Day 6 builds memory step by step: chat history in RAM, persisted threads in SQLite, sliding windows and summaries when history grows, then long-term facts and behaviour rules that survive across sessions.",
 lead: "The course builds memory as a ladder of small demos: a <b>stateless</b> LLM; <b>short-term memory</b> (STM) as a Python list; STM <b>persisted in SQLite</b> with <b>thread IDs</b>; what to do when STM gets too big (<b>sliding window</b>, <b>summarisation</b>, semantic retrieval of past messages, hierarchical grouping); then <b>long-term memory</b> (LTM) across sessions with LangGraph's <b>SqliteStore</b>, a second LLM call that <b>extracts facts</b>, and finally <b>STM + LTM together</b>, including <b>procedural memory</b>: rules like \"always answer in bullet points\" saved by a tool.",
 three: "Short-term memory is the conversation in this session (thread); long-term memory is what persists across sessions (user). Every message you keep costs context, money and latency, so trim, summarise or retrieve only the relevant history. Long-term memory stores durable facts, experiences, skills and behaviour rules, keyed by user, and is loaded only when relevant.",
 stations: [["stateless", "Stateless LLMs", "Every call is fresh"], ["stm", "Short-term memory", "List → SQLite threads", 1], ["toobig", "When STM gets too big", "Context, cost, latency"], ["strategies", "STM strategies", "Window, summary, retrieve", 1], ["ltm", "Long-term memory", "Across sessions"], ["types", "Memory types", "Preference, episode, skill, fact"], ["store", "SqliteStore + extraction", "Namespaces, put/get", 1], ["both", "STM + LTM + rules", "thread_id vs user_id", 1]]
},
sections: [
{id: "stateless", nav: "Stateless", part: "LLMs are stateless", h2: "Each call starts from zero; memory is something your app sends every time",
 html: `<div class="two"><div>
 <p>The first demo sends only the current message with a system prompt. Tell it your name, then ask "what's my name?", and it has no idea: <b>every call is a fresh context</b>. ChatGPT seems to remember only because the app resends history.</p>
 <div class="term">messages = [
  {<span class="y">"role"</span>: <span class="y">"system"</span>, <span class="y">"content"</span>: <span class="y">"You are a helpful assistant."</span>},
  {<span class="y">"role"</span>: <span class="y">"user"</span>, <span class="y">"content"</span>: user_input},   <span class="d"># only this turn</span>
]
reply = llm.invoke(messages)</div>
 </div><div>
 <div class="analogy"><h4>Analogy: a call-centre agent with no notes</h4><p>Every time you call, a different agent picks up with no record of your last call. You have to explain everything again, unless the company keeps notes and reads them out to whoever answers.</p></div>
 <div class="card"><h4>Two kinds of memory (both persisted)</h4><p><b>Short-term</b>: within one session/chat/thread. <b>Long-term</b>: across sessions, about the user.</p></div>
 </div></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Clarifications from the Day 6 session",
 html: `<div class="grid2">
 <div class="card"><h4>Why not just send 2 million tokens?</h4><p>Context windows have limits, providers must process every token you send (cost and latency), and long contexts degrade quality. Memory management is context engineering applied to conversation history.</p></div>
 <div class="card"><h4>Message roles</h4><p>History is a list of messages with roles: system, user (human), AI and tool output. "Who is Modi?" then "when was he born?" only works because the earlier messages are resent.</p></div>
 <div class="card"><h4>Watch the tokens</h4><p>With full history each call got slower because "the entire history is being sent". With a sliding window the demo's token counts went 314 → 376 → 407 → 279: they stop growing once old messages drop off.</p></div>
 <div class="card"><h4>Middleware and checkpointers</h4><p>Keerti first built memory by hand (lists, then SQLite inserts after each response), then showed LangChain doing it: the <b>checkpointer</b> handles short-term memory per thread, <b>middleware</b> trims or summarises ("Summarize this conversation in two, three sentences"), and the <b>store</b> holds long-term memory.</p></div>
 <div class="card"><h4>When does summarisation trigger?</h4><p>A student asked about a summary window of 6 and a sliding window of 4. The summary covers older messages once the threshold is crossed, and the recent ones stay verbatim; overlapping summaries can repeat information, so the middleware's own rules handle it.</p></div>
 <div class="card"><h4>The hard part</h4><p>"Moving information from short-term to long-term memory: which information to put there and which not, that is the major problem." Extraction quality decides whether long-term memory helps or pollutes.</p></div>
 </div>`},
{id: "stm", nav: "Short-term", part: "Short-term memory", h2: "From a Python list to persisted threads",
 html: `<div data-w="stmsteps"></div>`},
{id: "toobig", nav: "Too big", part: "When short-term memory grows", h2: "Every turn you resend makes the call longer, costlier and slower",
 html: `<div class="two"><div>
 <p>Sending the whole history works until it doesn't: after many turns the history hits the <b>context window</b>, every call costs more (<b>input tokens</b>), and the first token takes longer (<b>latency</b>). Old messages are often <b>stale</b> anyway.</p>
 <p class="note">Goal from the whiteboard: "store messages in conversation history and send the most relevant with the user query to the LLM in an optimised way".</p>
 </div><div>
 <div class="analogy"><h4>Analogy: forwarding the whole email thread</h4><p>Replying to a 60-email thread with everything quoted makes each reply huge. Good colleagues trim to the last few emails and add a one-line summary of the rest.</p></div>
 </div></div>`},
{id: "strategies", nav: "Strategies", part: "Managing short-term memory", h2: "Trim, summarise, retrieve or group: each loses something different",
 html: `<div data-w="strat"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>How the course implements trimming</h4><p>LangChain <code>@before_model</code> middleware runs before every model call: it removes all messages (<code>RemoveMessage(id=REMOVE_ALL_MESSAGES)</code>) and re-adds the system message plus the last N (sliding window), or a summary of older messages plus the recent ones (summarisation).</p></div>
 <div class="card"><h4>Combining them</h4><p>A common hybrid from the whiteboard: <b>summary of messages 1–4 + messages 5–9 verbatim</b>. The summary keeps the gist; the window keeps exact recent detail; both stay within the window limit.</p></div></div>`},
{id: "ltm", nav: "Long-term", part: "Long-term memory", h2: "Facts about the user that should survive across sessions",
 html: `<div class="two"><div>
 <p>Long-term memory persists <b>across sessions</b>: the user's projects ("a Python project using SQL DB", "a C++ project"), their resume, health habits ("fitness: Apple Watch, sleep tracking"), preferences and rules. It's loaded into new conversations so the assistant doesn't start from zero.</p>
 <div class="card"><h4>Write when, read when?</h4><p><b>Write</b>: after a turn, extract durable facts (a second LLM call or a tool the agent calls). <b>Read</b>: at the start of a conversation, or when relevant (retrieval over memories). Not everything said deserves to be remembered.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a family doctor's patient file</h4><p>Today's conversation is short-term. The file (allergies, past surgeries, that you prefer morning appointments) is long-term: it's read at every visit and updated when something new and lasting comes up.</p></div>
 </div></div>`},
{id: "types", nav: "Memory types", part: "Types of long-term memory", h2: "Preferences, experiences, skills and facts",
 html: `<div data-w="types"></div>`},
{id: "store", nav: "Store + extraction", part: "Hands-on: SqliteStore and fact extraction", h2: "A durable key-value store with namespaces, filled by a second LLM call",
 html: `<div class="two"><div>
 <p>LangGraph's <b>SqliteStore</b> is a durable key-value store for long-term memory, with three primitives: <code>store.put(namespace, key, value)</code> (upsert), <code>store.get(namespace, key)</code> and <code>store.search(namespace)</code>.</p>
 <div class="term"><span class="d"># storage layout from the course</span>
namespace (<span class="y">"users"</span>,)          key &lt;user_id&gt;  → profile dict
namespace (&lt;user_id&gt;, <span class="y">"facts"</span>) key &lt;slug&gt;     → one fact

<span class="d"># after each turn: a plain second LLM call (not a tool)</span>
<span class="y">"Extract any durable facts about the user from this turn.
 Existing facts: {facts}
 User said: {user_input}   Assistant: {reply}
 Return a single JSON object that MERGES existing facts with
 any NEW facts. Return ONLY valid JSON."</span>
store.put((<span class="y">"users"</span>,), user_id, merged_profile)   <span class="d"># upsert</span></div>
 </div><div>
 <div class="card"><h4>Why "merge"</h4><p>The extractor receives existing facts and returns the merged set, so facts are updated (moved city) rather than duplicated, and putting the same key again overwrites it.</p></div>
 <div class="card bad"><h4>Trade-offs</h4><p>An extra LLM call per turn (cost, latency); extraction mistakes become persistent; personal data needs consent, deletion and access control.</p></div>
 </div></div>`},
{id: "both", nav: "STM + LTM", part: "Hands-on: both memory layers and procedural rules", h2: "thread_id restores the conversation; user_id loads the user's rules and facts",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Two layers, two databases</b>: a <b>checkpointer</b> saves the full message history per <code>thread_id</code> (STM); a <b>store</b> keeps per-user data by <code>user_id</code> (LTM).</li><li><b>Procedural memory</b> = "how to behave" rules. When the user says "always respond in bullet points" or "be very concise", the agent calls a <code>save_rule</code> tool; <code>list_rules</code> shows them.</li><li>Rules are loaded into the system prompt at startup: "Active rules from long-term memory: …", and the agent applies them silently.</li><li>Tools receive the store and the user via <code>ToolRuntime[Context]</code>, so they know whose memory to touch.</li></ul>
 </div><div>
 <div class="term">agent = create_agent(model, tools=[save_rule, list_rules],
    system_prompt=base + active_rules,
    store=store,              <span class="d"># LTM, reached from tools</span>
    checkpointer=checkpointer,<span class="d"># STM per thread_id</span>
    context_schema=Context)   <span class="d"># carries user_id</span>
agent.invoke({...}, config={<span class="y">"configurable"</span>: {<span class="y">"thread_id"</span>: tid}},
             context=Context(user_id=uid))</div>
 <div class="analogy"><h4>Analogy: a tailor's order book and measurement card</h4><p>Each order (thread) has its own notes. Your measurement card and "no pleats, ever" preference (user memory and rules) apply to every future order.</p></div>
 </div></div>`}
],
widgets: {
 stmsteps: {type: "steps", title: "The short-term memory ladder from the course code", items: [
  ["1 · Stateless", "<p>Only the current message is sent. No memory at all.</p>"],
  ["2 · In RAM", "<p>A Python list <code>history</code>: append the user message, send the whole list, append the reply. Works within one run; <b>resets on restart</b>.</p><div class='term'>history.append({\"role\": \"user\", \"content\": user_input})\nreply = llm.invoke(history).content\nhistory.append({\"role\": \"assistant\", \"content\": reply})</div>"],
  ["3 · SQLite + threads", "<p>History stored in a SQLite table <code>threads(thread_id, role, content)</code>: it <b>survives restarts</b>, and each <code>thread_id</code> is an independent conversation (commands: /history, /threads, /switch).</p>"],
  ["4 · Too big?", "<p>Long threads exceed the context window, raise cost and latency. Next: trimming and summarising.</p>"]]},
 strat: {type: "tabs", title: "Short-term memory strategies", items: [
  ["Sliding window", "<h4>Keep the last N messages</h4><p>System message + last N; older ones dropped. <b>Simple and cheap</b>, but early context is lost once the window fills (e.g. the user's name said in turn 1).</p>", '[sys] [m6] [m7] [m8] [m9]    ← m1–m5 dropped'],
  ["Summarisation", "<h4>Compress older messages</h4><p>When history passes a threshold, an LLM call summarises older messages; keep the summary + recent messages. <b>Keeps the gist</b>, but fine details can be lost, and it costs an extra call.</p>", '[sys] [summary of m1–m5] [m6] [m7] [m8] [m9]'],
  ["Semantic retrieval", "<h4>Store messages in a vector DB, retrieve relevant ones</h4><p>Embed every message; for a new query, retrieve past messages similar to it. <b>Max relevant context</b>, but costs time (search), money and latency.</p>", 'query → search past messages → top 3 relevant + recent window'],
  ["Hierarchical", "<h4>Group by topic</h4><p>Organise history by topic (e.g. neural networks → CNNs → transformers; or Dhoni / personal / IPL news) and pull from the relevant branch, like an LLM-built tree.</p>", '']]},
 types: {type: "tabs", title: "Long-term memory types (from the whiteboard)", items: [
  ["Preferences / behaviour", "<h4>User preferences and behaviour</h4><p>\"Prefers short answers\", \"vegetarian\", \"uses Python\". Often stored as profile fields or rules.</p>", ''],
  ["Episodic", "<h4>Events and experiences</h4><p>\"Last week we debugged the payment service together\". Past interactions that give continuity.</p>", ''],
  ["Procedural", "<h4>Skills and procedures</h4><p>How to do things or behave: \"always answer in bullet points\", a learned workflow. The course stores these as rules via a tool.</p>", ''],
  ["Semantic", "<h4>Facts</h4><p>Stable facts about the user or world: \"works at a fintech in Pune\", \"project uses SQL DB\".</p>", '']]}
},
oneline: "LLMs are stateless, so apps add short-term memory (per-thread conversation history, persisted e.g. in SQLite) trimmed by sliding windows, summaries, retrieval or topic grouping, and long-term memory (per-user preferences, episodes, procedures and facts) in a store like SqliteStore, filled by an extraction LLM call or tools; thread_id routes STM, user_id routes LTM.",
qa: [
 ["Why are LLMs called stateless?", "They keep nothing between calls; the app must resend any history or memory each time.", ""],
 ["Short-term vs long-term memory?", "Short-term: the current session/thread's conversation. Long-term: durable information across sessions, per user.", ""],
 ["How do you persist conversations?", "Store messages per thread_id in a database (SQLite in the course, or a LangGraph checkpointer).", ""],
 ["What happens when history grows too big?", "It hits context limits and raises cost and latency; trim (sliding window), summarise, retrieve relevant messages, or group by topic.", ""],
 ["Sliding window vs summarisation?", "Window is simple and cheap but loses early context; summarisation keeps the gist but can drop details and costs an LLM call.", "Often combined: summary + recent window."],
 ["What are the types of long-term memory?", "Preferences/behaviour, episodic (events), procedural (skills/rules) and semantic (facts).", ""],
 ["How does the course write long-term memory?", "A second LLM call extracts durable facts and merges them with existing ones, stored via SqliteStore.put (upsert).", ""],
 ["What is procedural memory here?", "Behaviour rules like 'answer in bullet points', saved by a save_rule tool and injected into the system prompt.", ""],
 ["thread_id vs user_id?", "thread_id restores a conversation's history (STM); user_id selects the user's long-term memory.", ""],
 ["What are the risks of long-term memory?", "Wrong facts persisting, stale data, privacy (consent, deletion), and extra cost per turn.", ""]
],
gloss: [
 ["Stateless", "Keeping no memory between calls."],
 ["Short-term memory (STM)", "Conversation history within a session or thread."],
 ["Long-term memory (LTM)", "Information kept across sessions, per user."],
 ["Thread ID", "Identifier for one conversation."],
 ["Sliding window", "Keeping only the last N messages."],
 ["Summarisation memory", "Replacing older messages with a summary."],
 ["@before_model", "LangChain middleware hook that runs before each model call."],
 ["RemoveMessage", "LangGraph message type used to delete messages from state."],
 ["SqliteStore", "LangGraph's durable key-value store for long-term memory."],
 ["Namespace", "A grouping key in the store, e.g. (user_id, 'facts')."],
 ["Upsert", "Insert or overwrite if the key exists."],
 ["Fact extraction", "An LLM call that pulls durable facts from a conversation."],
 ["Episodic memory", "Memory of past events and interactions."],
 ["Procedural memory", "Memory of how to do things or behave (rules)."],
 ["Semantic memory", "Memory of facts."],
 ["Checkpointer", "Saves graph state per thread (STM)."],
 ["ToolRuntime", "Gives tools access to the store and context (user_id)."]
]
};
