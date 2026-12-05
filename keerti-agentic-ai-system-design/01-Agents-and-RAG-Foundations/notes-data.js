window.NOTES = {
brand: "Lesson 01 · Agents + RAG",
footer: "A visual explanation of Day 1 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recording, the whiteboard notes and the course's RAG code document. Model names follow the course code at the time.",
hero: {
 h1: "An agent is an LLM plus tools, context and a harness. Day 1 explains why LLMs need all three, then builds the first RAG agent over a real codebase, and shows how a chunk size of 256 quietly breaks it.",
 lead: "The course is about <b>thinking like a system designer</b>: start from the problem statement and requirements, discuss trade-offs and the how and why, then write code. Day 1 lists the <b>limits of LLMs</b> (dated, stateless, fixed context window, probabilistic, can't act), shows how <b>tool calling</b> lets an agent act, and builds a <b>semantic RAG agent</b> over a sample Python project: chunk → embed → store in <b>Chroma</b> → retrieve with a tool. Then it experiments with <b>chunk size</b>, traces runs in <b>LangSmith</b>, and caps model and tool calls with middleware.",
 three: "LLMs can only produce text from what they were trained on and what you put in the context, so agents add tools (to act and fetch), context (to ground answers) and a harness (to control the loop). RAG is the most common tool: chunk your data, embed it, store vectors, and retrieve relevant chunks at question time. How you chunk decides what can be found: tiny chunks cut classes and functions in half.",
 stations: [["design", "System design mindset", "Requirements → trade-offs → code"], ["limits", "Why LLMs need help", "Dated, stateless, can't act"], ["tools", "Tool calling", "The request-response dance"], ["rag", "RAG basics", "Retrieve, augment, generate"], ["vectors", "Embeddings + vector DBs", "Meaning as numbers", 1], ["build", "Semantic RAG agent", "Codebase → Chroma → tool", 1], ["chunks", "Chunk size", "256 vs 1500", 1], ["guard", "Tracing + limits", "LangSmith, call caps", 1]]
},
sections: [
{id: "design", nav: "Mindset", part: "How this course approaches agentic AI", h2: "Problem statement first, trade-offs always, code at the end",
 html: `<div class="two"><div>
 <p>The instructor frames every topic the way a system design interview would: <b>problem statement → requirements → use case → how and why → trade-offs → code</b>. The course works on two tracks: understanding how a coding agent like <b>Claude Code</b> is designed, and a group <b>project</b>.</p>
 <h4>Where this course sits in AI engineering</h4><ul class="clean"><li><b>Model creation</b> (training LLMs): not covered.</li><li><b>Inference engineering</b> (serving models efficiently): not covered.</li><li><b>Agentic apps in production</b>: the focus of this course.</li></ul>
 <h4>The RAG roadmap for week 1</h4><p>Basic RAG → advanced RAG (agentic RAG, GraphRAG, HyDE, with whitepapers) → interview questions → RAG evaluation with RAGAS. All of it is coded.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: an architect, not a mason</h4><p>A mason lays bricks well. An architect first asks who will live there, the budget and the plot size, compares designs, and only then draws the plan. This course trains the architect's habits, with enough brick-laying (code) to prove the design works.</p></div>
 <div class="card"><h4>Agent = LLM + tools + context + harness</h4><ul class="clean"><li><b>LLM</b>: the reasoning engine.</li><li><b>Tools</b>: functions it can ask your code to run.</li><li><b>Context</b>: the information you put in the prompt.</li><li><b>Harness</b>: the code around it that runs the loop, enforces limits and handles errors.</li></ul></div>
 </div></div>`},
{id: "limits", nav: "LLM limits", part: "Why LLMs alone aren't enough", h2: "Five problems every agent design has to work around",
 html: `<div data-w="limits"></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: a brilliant professor locked in a library</h4><p>The professor read everything up to last year (dated), forgets you the moment you leave (stateless), can only hold a few books on the desk at once (context window), sometimes answers differently when asked twice (probabilistic), and can't leave the room to check anything (no actions). Agents give the professor a phone, a notebook and an assistant.</p></div>
 <div class="card"><h4>What LLMs are good at</h4><p>Taking a question in <b>natural language</b> and producing a fluent answer. Everything else (fresh data, memory, actions, reliability) comes from the system you build around them.</p></div></div>`},
{id: "tools", nav: "Tool calling", part: "Agentic applications and tool calling", h2: "The LLM can't act, but it can ask your app to act for it",
 html: `<div class="two"><div>
 <p>An <b>agentic application</b> gives the LLM <b>tools</b>: functions or methods in your code for web search, database queries, sending mail, CRUD on files, scraping, calendars, GitHub. The model decides <i>which</i> tool to call and with what arguments; your app does the calling.</p>
 <div data-w="toolflow"></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a manager and an assistant on the phone</h4><p>The manager (LLM) sits in a closed room. You ask "who won the IPL in 2025?". The manager can't check, so they tell the assistant (your app) "search the web for this". The assistant searches, reads the answer back, and the manager replies to you.</p></div>
 <div class="card"><h4>Key insight</h4><p>"Who won IPL 2025?" fails on a bare LLM (it doesn't know). With a web-search tool, the same model answers correctly. The model didn't get smarter; the <b>system</b> did.</p></div>
 </div></div>`},
{id: "rag", nav: "RAG", part: "Retrieval-augmented generation", h2: "Retrieve the right information, add it to the question, then generate",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Retrieval</b>: fetch relevant information, usually through a tool.</li><li><b>Augmented</b>: add it to the user's query in the prompt.</li><li><b>Generation</b>: the LLM answers from that context.</li></ul>
 <p>Sources can be <b>PDFs, databases, web search, scraped pages</b> or, in this course, a <b>codebase</b>. A RAG agent = LLM + a retrieval tool. RAG is a concept, not a single library.</p>
 <div class="flowbox"><span class="n">User question</span><span class="a">→</span><span class="n o">retrieve (tool)</span><span class="a">→</span><span class="n">question + context</span><span class="a">→</span><span class="n o">LLM</span><span class="a">→</span><span class="n">answer</span></div>
 </div><div>
 <div class="analogy"><h4>Analogy: an open-book exam</h4><p>Instead of answering from memory, the student first finds the right pages in the textbook, then writes the answer using them.</p></div>
 <div class="card"><h4>The course's sample project</h4><p>A small Python app (auth, tasks, billing, notifications, audit logging). Questions like "What is AuthService for?" or "Where is BillingError raised?" must be answered from the code, a realistic and hard RAG problem because answers live in identifiers and structure.</p></div>
 </div></div>`},
{id: "vectors", nav: "Embeddings", part: "Embeddings and vector databases", h2: "Natural language is fuzzy; embeddings turn meaning into numbers you can compare",
 html: `<div class="two"><div>
 <p>Agentic apps work with <b>natural language</b>, which is non-deterministic and probabilistic: "payment failure", "checkout exception" and "couldn't pay" mean the same thing with different words. Searching by exact words misses that; searching by <b>semantic meaning</b> doesn't.</p>
 <p>An <b>embedding model</b> turns words, sentences or paragraphs into a <b>vector</b> (a long list of numbers) so similar meanings sit close together. A <b>vector database</b> stores them and finds the nearest ones.</p>
 <div class="card"><h4>Vector database options mentioned</h4><p><b>ChromaDB</b> (used in class), Milvus, FAISS, Pinecone and more. They can run <b>in memory</b>, <b>persisted locally</b>, or as an <b>online/managed</b> service.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a library arranged by topic, not by title</h4><p>Books on similar subjects sit on the same shelf even if their titles share no words. Ask the librarian for "payment problems" and she walks to the shelf where "checkout exceptions" also lives.</p></div>
 <div class="flowbox"><span class="n">Codebase</span><span class="a">→</span><span class="n o">chunk</span><span class="a">→</span><span class="n">embed</span><span class="a">→</span><span class="n o">vector DB</span></div>
 </div></div>`},
{id: "build", nav: "RAG agent", part: "Hands-on: a semantic RAG agent over the codebase", h2: "Load files, split them, embed them into Chroma, and give the agent a search tool",
 html: `<div data-w="code"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>The system prompt (from the course code)</h4><p>"You are a senior engineer. Always use <code>search_codebase</code> before answering. Reference specific file and function names. If not found say 'I could not find that in the codebase'."</p></div>
 <div class="card"><h4>Setup notes</h4><ul class="clean"><li>Use a <b>virtual environment</b>: isolation, a clean global Python, reproducibility via requirements.txt, less security risk, per-project Python versions.</li><li>Libraries: LangChain, LangGraph, langchain-openai, Chroma, sentence-transformers, python-dotenv.</li><li>API keys in <code>.env</code>; <b>Groq</b> as a fast, cheap alternative provider.</li><li>All code is in the instructor's GitHub repo <code>AgenticAISystemDesign</code>.</li></ul></div></div>`},
{id: "chunks", nav: "Chunk size", part: "Experiment: chunk size", h2: "With 256-token chunks, a class gets cut in the middle of a function, and questions fail",
 html: `<div class="two"><div>
 <p>The first version used <code>CHUNK_SIZE = 256</code>. Many questions failed: a class larger than 256 tokens was split mid-function, sometimes mid-argument list (<code>init( …, | … )</code>), so no single chunk contained the full logic. Raising it to <b>1,500</b> made many of those questions answerable.</p>
 <h4>How RecursiveCharacterTextSplitter (Python mode) splits</h4><div class="flowbox"><span class="n">split by "class"</span><span class="a">→ too big? →</span><span class="n">by "def"</span><span class="a">→</span><span class="n">blank lines</span><span class="a">→</span><span class="n">newlines</span><span class="a">→</span><span class="n">characters</span></div>
 <p>It uses Python-like patterns to find better boundaries, trying large units first, but it <b>treats code as text</b>: it doesn't understand classes and their relationships. That's why lesson 02 moves to AST-based chunking.</p>
 </div><div>
 <div data-w="chunkdemo"></div>
 <div class="analogy"><h4>Analogy: tearing a recipe book into strips</h4><p>Tear every 256 letters and one strip says "add the masala and" while the next starts "cook for 10 minutes". Neither strip is a usable recipe. Tear at chapter and recipe boundaries and every piece makes sense.</p></div>
 <p class="note">Measured in lesson 03: going from chunk 256 to 1,500 raised precision from 0.33 to 0.78 and recall from 0.36 to 0.65 on the course's question set.</p>
 </div></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Clarifications and answers from the Day 1 session",
 html: `<div class="grid2">
 <div class="card"><h4>Get the terms right</h4><p>ChatGPT is an <b>application</b>, OpenAI is a <b>model provider</b>, GPT-4o is the <b>LLM</b>. Interviewers notice when these get mixed up.</p></div>
 <div class="card"><h4>Why not send all 100 files?</h4><p>Even a small repo is too much for one prompt (cost, limits, noise). The tool's job is to find <b>the part where auth is written</b> and send only that.</p></div>
 <div class="card"><h4>What the trace revealed</h4><ul class="clean"><li>The tool returned exactly <b>k = 4</b> chunks: that's the retriever setting, visible in the trace.</li><li>For "what are the functions in AuthService?", the chunk stopped at <code>login</code>, so later methods never reached the model. After raising chunk size, all five methods (init, register, login, get_user, logout) came back.</li><li>On another question the model kept saying "call it again": the reason for call-limit middleware.</li></ul></div>
 <div class="card"><h4>Chroma without a persist directory</h4><p>Without <code>persist_directory</code>, Chroma lives in RAM: every run re-reads the codebase and <b>re-generates all embeddings</b>. Persisting the index (and later caching and incremental indexing) fixes that; a real coding agent starts indexing in the background when you open a repo.</p></div>
 <div class="card"><h4>Other answers</h4><ul class="clean"><li><b>Chunks ≠ tokens</b>: tokens are the small units models read; chunks are pieces of documents you index (256 here was roughly characters, including spaces).</li><li>The <b>embedding model</b> and the <b>agent's LLM</b> can be different models.</li><li>Many databases now support vectors (MongoDB, Postgres with pgvector) besides dedicated ones.</li><li>The concepts are framework-independent; LangChain/LangGraph are just the tools used here.</li></ul></div>
 <div class="card"><h4>Privacy with external LLMs</h4><p>Whatever you send to OpenAI and similar providers leaves your control. Strict organisations use <b>open-source models served on their own inference systems</b>, or private endpoints such as Azure AI Foundry; the code stays the same, only the model endpoint changes.</p></div>
 </div>`},
{id: "guard", nav: "Tracing + limits", part: "Hands-on: tracing and call limits", h2: "See every step in LangSmith, and stop the agent from looping",
 html: `<div class="two"><div>
 <p>Set <code>LANGSMITH_TRACING="true"</code> and an API key, and every run appears as a trace: the model calls, the tool calls with their queries, retrieved chunks and the final answer. That's how you see <i>why</i> a question failed (wrong chunks? no tool call?).</p>
 <div class="term"><span class="d"># from the course code: cap the loop with LangChain middleware</span>
agent = create_agent(model, tools=[search_codebase],
    system_prompt=SYSTEM_PROMPT,
    middleware=[
        ModelCallLimitMiddleware(run_limit=5, exit_behavior=<span class="y">"end"</span>),
        ToolCallLimitMiddleware(tool_name=<span class="y">"search_codebase"</span>,
                                run_limit=2, exit_behavior=<span class="y">"end"</span>),
    ])</div>
 </div><div>
 <div class="card"><h4>Why limits are part of the harness</h4><p>An agent that keeps searching can burn tokens and time. A cap on model calls (5) and on tool calls (2 searches) per run makes cost and latency predictable; <code>exit_behavior="end"</code> stops gracefully instead of crashing.</p></div>
 <div class="analogy"><h4>Analogy: a prepaid phone recharge</h4><p>You can talk as much as you like within the plan; when the balance runs out, the call ends. No surprise bill.</p></div>
 </div></div>`}
],
widgets: {
 limits: {type: "tabs", title: "The five LLM problems from the whiteboard", items: [
  ["Dated", "<h4>Dated knowledge</h4><p>Training stops at a cut-off date. Ask about last week and it doesn't know, or guesses. Fix: tools (web search, databases) and RAG.</p>", ''],
  ["Stateless", "<h4>Stateless</h4><p>No memory between requests: every request is fresh. Chat apps resend the history each time. Fix: memory (lesson 05).</p>", ''],
  ["Fixed context window", "<h4>Fixed context window</h4><p>Only so many tokens fit, and input size drives cost. You can't paste a whole codebase. Fix: retrieve only what's relevant; context engineering (lesson 04).</p>", ''],
  ["Probabilistic", "<h4>Probabilistic, non-deterministic</h4><p>The same question can give different answers, which raises reliability questions. Fix: evals, guardrails, structured outputs, temperature control.</p>", ''],
  ["Can't act", "<h4>Can't perform actions</h4><p>An LLM can't search the web, query a DB or send email. It only produces text in natural language. Fix: tools, which make it an agent.</p>", '']]},
 toolflow: {type: "steps", title: "The tool-calling sequence (from the whiteboard)", items: [
  ["User asks", "<p>The user asks the app: \"Who won IPL 2025?\"</p>"],
  ["App → LLM", "<p>The app sends the <b>user query + the list of tools</b> (names, descriptions, parameters) to the LLM.</p>"],
  ["LLM → tool call", "<p>The LLM replies with a <b>tool call</b>: \"call web_search with query 'IPL 2025 winner'\". It doesn't run anything.</p>"],
  ["App runs the tool", "<p>The app's code calls the search API and gets the result.</p>"],
  ["App → LLM again", "<p>The app sends the <b>tool response</b> (plus the conversation) back to the LLM.</p>"],
  ["Final answer", "<p>The LLM writes the answer from the tool result; the app returns it to the user.</p>"]]},
 code: {type: "tabs", title: "1_semanticrag.py, step by step (simplified)", items: [
  ["1 · Load", "<h4>Load the codebase</h4><p>Walk the sample project and wrap every source file as a LangChain <code>Document</code> with its path as metadata.</p>", 'for path in Path(repo).rglob("*.py"):\n    docs.append(Document(page_content=path.read_text(),\n                         metadata={"source": str(path)}))'],
  ["2 · Chunk", "<h4>Split into chunks</h4><p>RecursiveCharacterTextSplitter with Python separators; chunk size is the key setting.</p>", 'splitter = RecursiveCharacterTextSplitter.from_language(\n    Language.PYTHON, chunk_size=CHUNK_SIZE, chunk_overlap=...)\nchunks = splitter.split_documents(docs)'],
  ["3 · Embed + store", "<h4>Embed into Chroma</h4><p>Each chunk becomes a vector (OpenAI or a local sentence-transformers model) stored in Chroma.</p>", 'vectorstore = Chroma.from_documents(chunks, embeddings)\nretriever = vectorstore.as_retriever(search_kwargs={"k": 4})'],
  ["4 · Tool", "<h4>Wrap retrieval as a tool</h4><p>The agent calls <code>search_codebase(query)</code>; the tool returns the top chunks with their file paths.</p>", '@tool\ndef search_codebase(query: str) -> str:\n    """Search the codebase for code relevant to the query."""\n    docs = retriever.invoke(query)\n    return "\\n\\n".join(f"# {d.metadata[\'source\']}\\n{d.page_content}" for d in docs)'],
  ["5 · Agent", "<h4>Create the agent and chat</h4><p>An agent with the tool and the senior-engineer system prompt, in a simple loop that reads questions from the terminal.</p>", 'agent = create_agent("openai:gpt-4o-mini", tools=[search_codebase],\n                     system_prompt=SYSTEM_PROMPT)\nagent.invoke({"messages": [{"role": "user", "content": q}]})']]},
 chunkdemo: {type: "custom", render: el => {
  el.classList.add("demo");
  const code = ["class AuthService:", "    def __init__(self, store, audit):", "        self.store = store", "        self.audit = audit", "    def login(self, email, password):", "        user = self.store.get(email)", "        if not user or not user.is_active:", "            raise AuthError('inactive')", "        self.audit.record(LOGIN, user.id)", "        return Session(user.id)", "    def logout(self, token):", "        self.store.revoke(token)"];
  el.innerHTML = `<h4>Try it: where do chunk boundaries fall?</h4><label class="field"><span>Chunk size (lines, standing in for tokens): <b id="csz">4</b></span><input type="range" id="csi" min="2" max="12" value="4"></label><div class="term" id="cout" style="max-height:none"></div><p class="small muted" id="cmsg" style="margin:6px 0 0"></p>`;
  const draw = () => { const n = +el.querySelector("#csi").value; el.querySelector("#csz").textContent = n;
   el.querySelector("#cout").innerHTML = code.map((l, i) => (i % n === 0 ? `<span class="t">── chunk ${i / n + 1} ──</span>\n` : "") + l.replace(/&/g, "&amp;").replace(/</g, "&lt;")).join("\n");
   const cutLogin = Math.floor(4 / n) !== Math.floor(9 / n);
   el.querySelector("#cmsg").textContent = n >= 12 ? "One chunk holds the whole class: every question about AuthService can be answered from it." : cutLogin ? "login() is split across chunks: a question about why inactive users can't log in may retrieve only half the logic." : "login() fits in one chunk, but the class is still split; questions about 'all methods of AuthService' need several chunks."; };
  el.querySelector("#csi").addEventListener("input", draw); draw(); }}
},
oneline: "Agents are LLMs plus tools, context and a harness, needed because LLMs are dated, stateless, context-limited, probabilistic and can't act; RAG adds retrieval as a tool (chunk → embed → vector DB → retrieve), and chunk size decides whether retrieved pieces are usable, as the 256 vs 1,500 experiment over the codebase shows, with LangSmith tracing and call-limit middleware in the harness.",
qa: [
 ["What is an agent?", "An LLM combined with tools, context and a harness (the control loop), so it can act and ground its answers instead of only generating text.", ""],
 ["What are the main limitations of LLMs?", "Dated knowledge, statelessness, a fixed context window (and input cost), probabilistic outputs, and no ability to take actions.", ""],
 ["Walk through a tool call.", "App sends query + tool list to the LLM → LLM returns a tool call → app executes it → app sends the result back → LLM answers.", ""],
 ["What is RAG?", "Retrieve relevant information (usually via a tool), augment the prompt with it, and let the LLM generate from that context.", ""],
 ["Why embeddings instead of keyword search?", "Natural language varies; embeddings capture meaning, so 'payment failure' matches 'checkout exception'.", "Keyword search (BM25) still wins on exact identifiers (lesson 02)."],
 ["Name some vector databases.", "Chroma, Milvus, FAISS, Pinecone; they can run in memory, persisted locally or managed online.", ""],
 ["Why did chunk size 256 fail on code?", "Classes and functions were split mid-way, so no chunk held complete logic; 1,500 kept whole units together.", ""],
 ["How does RecursiveCharacterTextSplitter work for Python?", "Tries to split by class, then def, blank lines, newlines and finally characters until chunks fit; it treats code as text.", ""],
 ["Why trace an agent?", "To see model and tool calls, retrieved chunks and answers per run, so failures can be diagnosed.", ""],
 ["Why limit model and tool calls?", "To bound cost and latency and avoid loops; middleware ends the run gracefully at the cap.", ""],
 ["What's the 'harness' of an agent?", "The surrounding code that runs the loop, executes tools, enforces limits, handles errors and manages context.", ""]
],
gloss: [
 ["Agent", "An LLM plus tools, context and a harness that can act toward a goal."],
 ["Harness", "The code around the LLM that runs the loop, tools, limits and errors."],
 ["Tool calling", "The model returns a structured request for your code to run a function."],
 ["Stateless", "Keeping no memory between requests."],
 ["Context window", "The maximum tokens an LLM can read at once."],
 ["Non-deterministic", "Possibly giving different outputs for the same input."],
 ["RAG", "Retrieval-augmented generation: retrieve, add to the prompt, generate."],
 ["Embedding", "A vector of numbers representing meaning."],
 ["Vector database", "Stores embeddings and finds similar ones."],
 ["ChromaDB", "Open-source vector database used in class."],
 ["Chunk", "A piece of a document stored and retrieved separately."],
 ["Chunk size", "How large each piece is (in tokens or characters)."],
 ["RecursiveCharacterTextSplitter", "LangChain splitter that tries large separators first, then smaller ones."],
 ["LangSmith", "Platform for tracing and evaluating LLM apps."],
 ["Middleware (LangChain)", "Hooks around agent calls, e.g. to cap model or tool calls."],
 ["Groq", "A fast inference provider for open models."],
 ["Virtual environment", "An isolated Python setup per project."]
]
};
