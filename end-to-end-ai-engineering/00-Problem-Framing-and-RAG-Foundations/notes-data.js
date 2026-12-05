window.NOTES = {
brand: "Sprint 0 · RAG foundations",
footer: "A visual explanation of Sprint 0 of the End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI, cohort 4), written from the sprint's written lessons, the course repository and the sprint review recording. Model names follow the course code at the time; check current versions before you build.",
hero: {
 h1: "An AI product starts with a measured problem, not a model. Sprint 0 builds the first honest version: a small RAG app you can trace and score.",
 lead: "Sprint 0 of the bootcamp sets up the whole capstone: an <b>AI shopping assistant over Amazon electronics data</b>. You frame the problem and its metrics, learn the tools, build a <b>naive RAG pipeline</b> (OpenAI embeddings → <b>Qdrant</b> vector search → prompt → LLM), move it from a notebook into a <b>FastAPI backend + Streamlit UI</b> run with Docker Compose, trace every step in <b>LangSmith</b>, and score it with a synthetic eval set and <b>RAGAS</b>.",
 three: "Most AI projects fail because they solve the wrong problem or can't show value, so pin down the problem, a north-star metric and evaluation rules first. Then ship a simple RAG prototype to users fast and <b>instrument everything</b>. Improve only from <b>traces and failing evals</b>, adding complexity (RAG → agentic RAG → agents → multi-agent) only when the data demands it.",
 stations: [["lifecycle", "Product lifecycle", "10 stages, eval-driven"], ["tooling", "Tooling map", "Hierarchy of needs"], ["rag", "What RAG is", "Retrieve, then generate"], ["vectors", "Embeddings + vector DBs", "HNSW, IVF, PQ"], ["data", "The dataset", "Amazon electronics", 1], ["pipeline", "Naive RAG in code", "Qdrant + OpenAI", 1], ["observability", "Tracing", "LangSmith @traceable", 1], ["evals", "Evals", "Synthetic set + RAGAS", 1]]
},
sections: [
{id: "lifecycle", nav: "Lifecycle", part: "The AI product lifecycle", h2: "Ten stages, and the order matters: metrics and evals come before the polished app",
 lead: "The course frames everything as <b>Evaluation-Driven Development</b>: you can't improve what you don't measure, and LLM apps are non-deterministic, so measurement has to be designed in from day one.",
 html: `<div class="two"><div data-w="life"></div>
 <div><div class="analogy"><h4>Analogy: opening a new restaurant branch</h4><ul class="clean"><li>First decide <b>who it's for</b> and what success means (footfall, repeat customers): problem + north-star metric.</li><li>Run a <b>tasting stall</b> before building the full restaurant: the cheap prototype.</li><li>Write down what a <b>bad plate</b> looks like (cold, too salty): evaluation rules.</li><li>Open a small counter quickly, put <b>CCTV and order logs</b> everywhere, read complaints, fix the recipes that fail: PoC, instrumentation, evals on traces, iterate.</li></ul></div>
 <div class="card"><h4>"A successful LLM PoC may look like an Excel spreadsheet"</h4><p>The PoC's job is to reach users quickly and surface <b>unknown unknowns</b>, not to look finished. If you can't push it out fast, something is wrong with the process.</p></div>
 <div class="card bad"><h4>The failure the course warns about</h4><p>"Many AI projects fail not due to bad models, but due to solving the wrong problem", or by never showing business value and getting deprioritised.</p></div></div></div>`},
{id: "tooling", nav: "Tooling", part: "The tools, through the hierarchy of needs", h2: "Observability and evaluation come first; orchestration and multi-agent come last",
 lead: "The instructor's <b>Enterprise Agentic AI Hierarchy of Needs</b> (from his SwirlAI newsletter): like Maslow's pyramid, each layer needs the ones below it. Non-determinism breaks LLM chains silently, so you need instrumentation, prompt versioning and evals <b>before</b> scaling or adding complex orchestration.",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Layer</th><th>Tools used in the bootcamp</th><th>What it gives you</th></tr></thead><tbody>
 <tr><td data-l="Layer"><b>LLM APIs</b></td><td data-l="Tools">OpenAI, Google (Gemini), Groq</td><td data-l="Gives">The models; Groq for very fast open models</td></tr>
 <tr><td data-l="Layer"><b>Observability + evaluation</b></td><td data-l="Tools">LangSmith (+ RAGAS metrics)</td><td data-l="Gives">Traces of every step, datasets, experiments, prompt versions</td></tr>
 <tr><td data-l="Layer"><b>Data + retrieval</b></td><td data-l="Tools">Qdrant vector database</td><td data-l="Gives">Fast similarity (and later hybrid) search</td></tr>
 <tr><td data-l="Layer"><b>Structured output + guardrails</b></td><td data-l="Tools">Instructor, LiteLLM, GuardrailsAI</td><td data-l="Gives">Typed responses, routing/fallbacks across providers, input/output checks</td></tr>
 <tr><td data-l="Layer"><b>Protocols</b></td><td data-l="Tools">MCP (Anthropic), A2A (Google)</td><td data-l="Gives">Standard tool/context access; agent-to-agent communication</td></tr>
 <tr><td data-l="Layer"><b>Orchestration</b></td><td data-l="Tools">LangGraph; Google ADK for multi-agent</td><td data-l="Gives">Agentic workflows as graphs with state</td></tr>
 <tr><td data-l="Layer"><b>App + infra</b></td><td data-l="Tools">Streamlit, FastAPI, Docker / Compose, Kubernetes (EKS), ECR, GitHub Actions</td><td data-l="Gives">UI, API, containers, deployment, CI/CD</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: building floors of a house</h4><p>You can't put a fancy rooftop terrace (multi-agent orchestration) on a building with no foundation (tracing and evals). The upper floors are exciting; the lower floors decide whether the building stands.</p></div>
 <div class="card"><h4>Full-stack AI engineering</h4><p>The instructor's stance: an AI engineer should prototype, talk to stakeholders directly and carry the system to production (UI, API, infra, evals), not just write prompts in a notebook. The whole bootcamp is built that way.</p></div></div>`},
{id: "llm", nav: "LLM basics", part: "From the live sprint review", h2: "What an AI engineer must know about LLMs (without the maths)",
 lead: "In the sprint review the instructor walked through the LLM mechanics that affect engineering decisions: how tokens are sampled, why long prompts are slow and costly, and where caching helps. Plus a long Q&A on when not to build at all.",
 html: `<div data-w="sampling"></div>
 <div class="grid2" style="margin-top:14px">
 <div class="card"><h4>Why long prompts are slow: prefill, TTFT, throughput</h4><p>Attention compares every token with every other token, so compute and memory grow roughly with the <b>square of the sequence length</b>. Before the first output token can appear, the model must process the whole prompt (<b>prefill</b>), so long prompts mean a long <b>time to first token</b>. <b>Throughput</b> is tokens per second after that. Perceived speed = TTFT + throughput, which is why streaming matters.</p></div>
 <div class="card"><h4>Prompt caching = reusing the KV cache</h4><p>The prefill result (the <b>key-value cache</b>) can be stored for a repeated prompt prefix. Next time, the provider skips that computation: <b>lower cost and much faster first token</b>. Keep stable parts (system prompt, tool definitions) at the start so they can be cached.</p></div>
 <div class="card"><h4>When not to build an LLM solution (from the Q&amp;A)</h4><ul class="clean"><li>The gain doesn't justify the cost: work out cost-to-gain first.</li><li>The problem is too small: a "quick prototype" still needs evals, monitoring and maintenance.</li><li>A deterministic rule or fallback already works.</li><li>You don't have, or legally can't use, the data the solution needs.</li></ul></div>
 <div class="card"><h4>Other answers from the Q&amp;A</h4><ul class="clean"><li><b>Start with pgvector</b> if your company already runs Postgres; move to a dedicated vector DB when scale demands it.</li><li>RAG solves two problems: <b>internal context</b> and <b>recent facts</b> (web search is retrieval too).</li><li>Tools like <b>n8n</b> fit PM prototypes; complex products move to code.</li><li>Traces contain user and retrieved data, so <b>control access to your observability platform</b>.</li><li>A cluster of failures can often be fixed by <b>routing</b> those queries to a prompt with a correct few-shot example.</li><li>Evals are <b>exact</b> (unit-test-like, e.g. code runs) or <b>subjective</b> (LLM judges), and may or may not need reference data.</li></ul></div>
 </div>`},
{id: "rag", nav: "What RAG is", part: "Retrieval-augmented generation", h2: "LLMs know a lot but not your data, and not today's data; RAG looks it up first",
 html: `<div class="two"><div>
 <p>RAG answers a question by first <b>retrieving</b> relevant pieces from an external knowledge base and putting them into the prompt, then letting the LLM <b>generate</b> from that evidence. It fixes two LLM weaknesses: <b>static knowledge</b> (frozen at training time, unaware of your private data) and <b>hallucination</b> (inventing facts).</p>
 <div class="flowbox"><span class="n">Question</span><span class="a">→</span><span class="n">Embed query</span><span class="a">→</span><span class="n o">Vector search (top-k)</span><span class="a">→</span><span class="n">Format context</span><span class="a">→</span><span class="n">Prompt</span><span class="a">→</span><span class="n o">LLM answer</span></div>
 <h4>Four ideas the lesson stresses</h4><ul class="clean">
 <li><b>Retrieval abstraction</b>: choose the right granularity (document vs paragraph). Too fine = needle in a haystack; too coarse = noise.</li>
 <li><b>Factual grounding</b>: every non-trivial fact should trace back to retrieved text, which enables citations. But RAG shifts responsibility to the corpus: if it's wrong or stale, the answer will be too.</li>
 <li><b>Representation alignment</b>: the retriever must find what the generator actually needs (query rewriting, embedding fine-tuning help).</li>
 <li><b>Dynamic context injection</b>: context is chosen per query at run time, so the same model serves many domains and stays current without retraining.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: an open-book exam with a sharp librarian</h4><p>Closed-book, the student answers from memory and sometimes bluffs. Carrying the whole library into the hall doesn't help either: no time to find the page. RAG is the librarian who hands over the two or three right pages for each question.</p></div>
 <div class="card good"><h4>RAG fits when</h4><ul class="clean"><li>Answers depend on private or fast-changing data (catalogues, policies, tickets).</li><li>You need sources/citations.</li><li>The knowledge base is too big for the context window.</li></ul></div>
 <div class="card bad"><h4>RAG may not be needed when</h4><ul class="clean"><li>The task is general reasoning or style (no external facts).</li><li>All the data fits comfortably in the prompt.</li><li>You need a new behaviour or format, which is a prompting or fine-tuning problem.</li></ul></div>
 </div></div>
 <div data-w="ragparts"></div>`},
{id: "vectors", nav: "Vector DBs", part: "Embeddings and vector databases", h2: "Similar meaning → nearby vectors; an index finds neighbours without checking every one",
 html: `<div class="two"><div>
 <p>An <b>embedding model</b> turns text into a list of numbers (OpenAI <code>text-embedding-3-small</code> gives 1,536; the open <code>all-MiniLM-L6-v2</code> gives 384). Texts with similar meaning land close together, so "raise an issue" and "create a ticket" match although they share no words. A <b>vector database</b> stores these vectors with their payload (text, price, rating) and searches by similarity, usually <b>cosine</b>.</p>
 <div class="card bad"><h4>The rule people break</h4><p>Query with the <b>same embedding model</b> you indexed with. Vectors from different models live in different spaces; comparing them is meaningless.</p></div>
 <div class="card"><h4>Choosing an embedding model</h4><p>Data type (text vs images), dimensions (storage and speed), quality on <i>your</i> task, hosted API vs self-hosted (privacy, cost), and whether you may need to fine-tune it later.</p></div>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Index</th><th>How it works</th><th>Trade-off</th></tr></thead><tbody>
 <tr><td data-l="Index"><b>Flat</b></td><td data-l="How">Compare the query with every vector</td><td data-l="Trade-off">Exact, but slows linearly with size</td></tr>
 <tr><td data-l="Index"><b>LSH</b></td><td data-l="How">Hash similar vectors into the same buckets</td><td data-l="Trade-off">Fast; struggles with high dimensions</td></tr>
 <tr><td data-l="Index"><b>HNSW</b></td><td data-l="How">Multi-layer "small world" graph; hop towards the query</td><td data-l="Trade-off">Excellent recall and speed; memory-hungry (parameter M). Default in most vector DBs, including Qdrant</td></tr>
 <tr><td data-l="Index"><b>IVF</b></td><td data-l="How">Cluster the space; search only the nearest clusters (nprobe)</td><td data-l="Trade-off">Less memory; can miss neighbours in other clusters</td></tr>
 <tr><td data-l="Index"><b>PQ</b></td><td data-l="How">Compress vectors into short codes</td><td data-l="Trade-off">Huge memory savings, some accuracy loss; often with IVF</td></tr>
 </tbody></table></div>
 <div class="analogy"><h4>Analogy: finding a house in a new city</h4><p>Flat search knocks on every door. HNSW asks a highway signboard for the right area, then the colony board, then the lane, getting closer at each level, which is why it's fast.</p></div>
 </div></div>`},
{id: "data", nav: "Dataset", part: "The capstone data", h2: "Amazon electronics: 1.6 million products, cut down to something you can iterate on",
 html: `<div class="two"><div>
 <p>The capstone uses the open <b>Amazon Reviews 2023</b> research dataset (Electronics category): <b>product metadata</b> (~1.6M items, ~1.2 GB compressed: title, features, price, rating, images, categories) and <b>reviews</b> (~43.9M, ~6 GB; used later). It's free for non-commercial use with attribution, in JSON Lines format.</p>
 <h4>The notebook's filtering, step by step</h4><ol class="steps">
 <li>Keep items first available in <b>2022 or later</b>.</li><li>Keep items that have a <b>main category</b>.</li><li>Keep items with <b>at least 100 ratings</b> (drops the long tail).</li><li>Sample <b>1,000</b> items (random_state=42); embed a first <b>50</b> while developing.</li><li>Build a <code>description</code> = title + features, and keep the first large image, price, rating and <code>parent_asin</code> (the product ID).</li></ol>
 </div><div>
 <div class="card good"><h4>Why start tiny</h4><p>"Start with a smaller subset to ensure your pipeline works end to end, then scale up." Fifty items embed in seconds and cost almost nothing, so you can rerun the whole pipeline many times a day.</p></div>
 <div class="term"><span class="d"># one record written to Qdrant (payload)</span>
{
  <span class="a">"description"</span>: <span class="y">"Wireless Earbuds, Bluetooth 5.3 ... 40H playtime"</span>,
  <span class="a">"image"</span>: <span class="y">"https://m.media-amazon.com/...jpg"</span>,
  <span class="a">"rating_number"</span>: 2381,
  <span class="a">"price"</span>: 25.99,
  <span class="a">"average_rating"</span>: 4.3,
  <span class="a">"parent_asin"</span>: <span class="y">"B0C4NJPN4Q"</span>
}</div>
 <p class="note">Example values are illustrative.</p></div></div>`},
{id: "pipeline", nav: "RAG in code", part: "Hands-on: the naive RAG pipeline", h2: "Five small functions, each one traceable: embed, retrieve, format, prompt, generate",
 html: `<div data-w="code"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Prompt rules in the course template</h4><ul class="clean"><li>"You are a shopping assistant that can answer questions about the products in stock."</li><li>Answer from the provided context only.</li><li>Never say the word "context"; refer to items as "available products".</li><li>Prompt templates later move out of code into YAML files (prompt management, Sprint 1).</li></ul></div>
 <div class="card"><h4>From notebook to app</h4><p>Once it works in a notebook, the pipeline moves into an <b>API service</b> (FastAPI, <code>apps/api</code>) and the chat UI (<b>Streamlit</b>, <code>apps/chatbot_ui</code>) calls it over HTTP. Docker Compose runs the API, UI and Qdrant together (<code>make run-docker-compose</code>; UI on port 8501, API docs on 8000). The repo is a <b>uv workspace</b> with one package per app.</p></div></div>`},
{id: "observability", nav: "Tracing", part: "Observability foundations", h2: "Logs, metrics, traces: so a wrong answer can be explained, not guessed",
 html: `<div class="two"><div>
 <p>LLMs are non-deterministic, so "it gave a weird answer" can come from a bad prompt, a retrieval miss or a hallucination. Observability makes the difference visible.</p>
 <ul class="clean"><li><b>Logs</b>: prompts (with version), raw outputs, parsed outputs, errors (rate limits, timeouts), metadata (request/session ID, model).</li><li><b>Metrics</b>: latency (end-to-end and per step), throughput, <b>token usage</b> and cost, error rates.</li><li><b>Traces</b>: the tree of steps for one request (embed → retrieve → prompt → generate) with timings, so you can see which step broke.</li></ul>
 <p>The course instruments the pipeline with LangSmith's <code>@traceable</code> decorator: each function becomes a <b>span</b> with a <code>run_type</code> (embedding, retriever, prompt, llm), and token usage is attached as metadata so cost shows up per trace. User feedback (thumbs up/down) is later attached to the same trace.</p>
 </div><div>
 <div class="term"><span class="t">@traceable</span>(name=<span class="y">"retrieve_data"</span>, run_type=<span class="y">"retriever"</span>)
<span class="a">def</span> retrieve_data(query, qdrant_client, k=5):
    query_embedding = get_embedding(query)   <span class="d"># child span: embed_query</span>
    results = qdrant_client.query_points(
        collection_name=<span class="y">"Amazon-items-collection-01"</span>,
        query=query_embedding, limit=k)
    ...

<span class="d">trace: rag_pipeline  1.9s · 1,240 tokens</span>
<span class="d"> ├─ embed_query        0.2s</span>
<span class="d"> ├─ retrieve_data      0.1s  (5 items)</span>
<span class="d"> ├─ build_prompt       0.0s</span>
<span class="d"> └─ generate_answer    1.6s  ← the slow step</span></div>
 <div class="analogy"><h4>Analogy: a courier tracking page</h4><p>Instead of "my parcel is late", you see every hop with times: picked up, hub, stuck at sorting for two days. A trace does that for each user question.</p></div>
 <div class="card"><h4>Platforms do more than store traces</h4><p>Search and dashboards, <b>prompt registries</b>, evaluation rules applied to incoming traces, and <b>sampling</b> when storing every trace gets too expensive at scale.</p></div>
 </div></div>`},
{id: "evals", nav: "Evals", part: "Evaluating retrieval and generation", h2: "Score retrieval and generation separately, so you know which half failed",
 html: `<div class="two"><div>
 <h4>1. Build a reference set, synthetically</h4><p>An LLM reads the stored items and writes questions with the <b>IDs of the chunks that answer them</b>: single-chunk questions, multi-chunk questions and deliberately <b>impossible</b> questions (the right answer is "we don't have that"). The set is stored as a <b>LangSmith dataset</b> (<code>rag-evaluation-dataset</code>).</p>
 <h4>2. Retrieval metrics</h4><ul class="clean"><li><b>Precision@K</b>: of the top K results, how many were relevant (noise).</li><li><b>Recall@K</b>: of all relevant items, how many made the top K (coverage).</li><li><b>MRR</b>: how high the first relevant result ranks.</li><li><b>Context precision / recall (ID-based)</b>: compare retrieved IDs with reference IDs; cheap and deterministic.</li></ul>
 <h4>3. Generation metrics</h4><ul class="clean"><li><b>Faithfulness</b>: is every claim supported by the retrieved context? (catches hallucination)</li><li><b>Response relevancy</b>: does the answer address the question?</li></ul>
 <p>The course computes these with <b>RAGAS</b> (<code>IDBasedContextPrecision</code>, <code>IDBasedContextRecall</code>, <code>Faithfulness</code>, <code>ResponseRelevancy</code>), first on one example, then as a script that evaluates the whole dataset and stores results in LangSmith as an experiment.</p>
 </div><div>
 <div data-w="evalquiz"></div>
 <div class="card"><h4>Development evals vs production evals</h4><p><b>Development</b>: a labelled set, offline metrics, fast repeatable feedback before release. <b>Production</b>: real users, feedback, click-through, A/B tests and business KPIs. You need both.</p></div>
 <div class="analogy"><h4>Analogy: a mock exam with an answer key</h4><p>The synthetic dataset is a question paper where you already know which textbook pages hold each answer. You can check whether the student found the right pages (retrieval) and whether the written answer stays true to them (faithfulness).</p></div>
 </div></div>`},
{id: "metrics", nav: "Business metrics", part: "Success metrics and the project canvas", h2: "One north-star metric, input metrics you can move, and OKRs to get there",
 html: `<div class="two"><div>
 <p>"You are never just building a cool application." The <b>north-star (output) metric</b> is what the business cares about, e.g. <i>reduce support team load by 80%</i>. You can't move it directly, so you split it into <b>input metrics</b> the system can influence: time to resolution, escalation rate to humans, intent-classification accuracy, perceived latency.</p>
 <h4>The course's STAR method</h4><ol class="steps"><li><b>Strategic</b>: one north-star metric.</li><li><b>Supporting</b> metrics: technical (latency, uptime), operational (escalation rate, ticket volume), user/business (NPS, retention, cost).</li><li><b>Actionable</b> OKRs, e.g. "intent router ≥ 80% accurate", "perceived latency from 3 s to under 1.5 s with token streaming".</li><li><b>Responsive</b> monitoring: dashboards, alerts, weekly reviews.</li><li>Iterate: revisit metrics as the product changes.</li></ol>
 </div><div>
 <div class="card"><h4>The SwirlAI AI Project Canvas (optional lesson)</h4><p>A one-page plan with eight boxes: problem statement · data &amp; knowledge · AI approach · metrics &amp; evaluation rules · resources &amp; stakeholders · risks &amp; mitigation · deployment &amp; integration · timeline &amp; milestones.</p></div>
 <div class="analogy"><h4>Analogy: a cricket team's season plan</h4><p>The north star is "win the trophy". You can't practise "winning"; you practise input metrics: strike rate in the death overs, catches taken, economy rate. OKRs are the targets for this month's camp.</p></div>
 <div class="card good"><h4>Capstone deliverable for Sprint 0</h4><p>"Set up your project and integrate a RAG prototype": repo scaffolded, environment running, data in Qdrant, a working RAG answer in the UI, traces in LangSmith and a first eval run.</p></div>
 </div></div>`}
],
widgets: {
 life: {type: "steps", title: "Click through the lifecycle", items: [
  ["Define the problem", "<p><b>Is AI even the right tool?</b> Who is the user, what are the edge cases, what behaviour is unacceptable? Involve product managers, domain experts and engineers. Many projects fail here.</p>"],
  ["Prototype", "<p>Notebooks or no-code tools, small data, off-the-shelf models. The goal is <b>learning and de-risking</b>, not performance. Document what you tried.</p>"],
  ["Performance metrics", "<p>Pick the <b>north-star output metric</b> (e.g. less support load) and the <b>input metrics</b> that drive it. Align with the business before building.</p>"],
  ["Evaluation rules", "<p>For <b>every node</b> in your system, prepare inputs → expected outputs, and define unacceptable responses (toxicity, hallucination, unsafe advice).</p>"],
  ["PoC to users", "<p>Use LLM APIs and push something to real users fast, even a spreadsheet of input/output pairs. User feedback reveals unknown unknowns.</p>"],
  ["Instrument", "<p>Log prompts, completions, embeddings, latency, tokens, prompt and model versions, and attach <b>user feedback</b> to the trace it belongs to.</p>"],
  ["Observability platform", "<p>Store traces, prompt versions and evaluation rules in one platform (LangSmith in the course). Use sampling when traces get expensive.</p>"],
  ["Evaluate traces", "<p>Run evals automatically on incoming traces; filter failing evals and negative feedback. Sample if LLM-as-judge gets costly.</p>"],
  ["Evolve", "<p>Fix what fails. Add complexity only when needed: <b>prompts → RAG → agentic RAG → agents → multi-agent</b>. Keep growing a failing-eval set you never fully solve.</p>"],
  ["Ship a new version", "<p>Release, then loop back to instrumentation and evaluation. The lifecycle is a cycle, not a line.</p>"]]},
 sampling: {type: "tabs", title: "How the next token is picked: temperature, top-p, top-k", items: [
  ["The basic step", "<h4>A list of probabilities, then a dice roll</h4><p>For the text so far, the model returns a probability for <b>every token in its vocabulary</b>, then samples one, appends it and repeats. The settings below change that distribution before the dice roll.</p>", '"The best budget earphones are" →\n  " the"    0.31\n  " Sony"   0.18\n  " under"  0.12\n  " JBL"    0.10\n  ... thousands more, tiny\n<span class="d">sample one token → append → repeat</span>'],
  ["Temperature", "<h4>Temperature: sharpen or flatten</h4><p>Logits are divided by T before softmax. <b>T &lt; 1</b> pulls probability towards the top token (more predictable); <b>T &gt; 1</b> flattens it (more random; far above 1 becomes gibberish). Use <b>0 for extraction and classification</b>, higher for creative writing. Even at 0, outputs aren't guaranteed identical.</p>", 'T = 1.0 :  " the" 0.31  " Sony" 0.18  " under" 0.12\nT = 0.5 :  " the" 0.52  " Sony" 0.17  " under" 0.08\nT = 0   :  always the top token (in practice)'],
  ["Top-p", "<h4>Top-p (nucleus sampling)</h4><p>Keep the smallest set of top tokens whose probabilities add up to <b>p</b>, then sample among them. With p = 0.4 and tokens 0.31, 0.18…, only the first one or two survive. It narrows choice adaptively.</p>", 'top_p = 0.4\n  " the"  0.31   ✓ (sum 0.31)\n  " Sony" 0.18   ✗ (would make 0.49 > 0.4)\n<span class="d">sample only from the kept set</span>'],
  ["Top-k", "<h4>Top-k</h4><p>Always keep exactly the <b>k most likely tokens</b>. Simple, but not adaptive. Usually you tune temperature <i>or</i> top-p, not everything at once. The instructor admitted rarely touching top-k/top-p in production.</p>", 'top_k = 3 → keep " the", " Sony", " under"\n<span class="d">renormalise, then sample</span>']]},
 ragparts: {type: "tabs", title: "Design choices in a RAG system (from the lesson's best practices)", items: [
  ["Chunking", "<h4>Chunking</h4><p>Split documents into meaningful pieces. Too small loses context; too large adds noise. Product listings here are naturally one chunk each.</p>", ""],
  ["Embedding model", "<h4>Embedding model</h4><p>Match the model to your data and language; consider <b>contextual embeddings</b> (adding document context to each chunk, Sprint 1).</p>", ""],
  ["Vector DB", "<h4>Vector database</h4><p>Pick one that scales to your size and supports <b>metadata filtering</b> (price, category, rating), which you'll need for real questions.</p>", ""],
  ["Search + heuristics", "<h4>Vector search and retrieval heuristics</h4><p>Top-k by similarity, plus heuristics: filter stale or low-quality items, add diversity so the context isn't five copies of the same thing.</p>", ""],
  ["LLM + prompt", "<h4>Generation</h4><p>Choose a model with enough context length; specify the answer format; tell it to use only the provided context and to say when it doesn't know; mind prompt-injection risks from retrieved text.</p>", ""],
  ["Feedback loop", "<h4>Feedback loops</h4><p>Capture thumbs up/down and corrections, attach them to traces and turn failures into new eval examples.</p>", ""]]},
 code: {type: "tabs", title: "The pipeline, function by function (simplified from the course notebook)", items: [
  ["1 · Embed", "<h4>get_embedding</h4><p>Calls OpenAI <code>text-embedding-3-small</code> and returns a 1,536-number vector. The same function embeds products (at indexing) and questions (at query time).</p>", '<span class="a">def</span> get_embedding(text, model=<span class="y">"text-embedding-3-small"</span>):\n    response = openai.embeddings.create(input=text, model=model)\n    <span class="a">return</span> response.data[0].embedding'],
  ["2 · Retrieve", "<h4>retrieve_data</h4><p>Embeds the question and asks Qdrant for the <b>k nearest</b> products by cosine similarity, returning IDs, descriptions, scores and ratings.</p>", 'results = qdrant_client.query_points(\n    collection_name=<span class="y">"Amazon-items-collection-01"</span>,\n    query=get_embedding(query),\n    limit=k)\n<span class="d"># collection created with VectorParams(size=1536, distance=COSINE)</span>'],
  ["3 · Format", "<h4>process_context</h4><p>Turns results into lines the model can cite: ID, rating and description.</p>", '- ID: B0C4NJPN4Q, rating: 4.3, description: Wireless Earbuds ...\n- ID: B0BX7K9Z2L, rating: 4.1, description: Over-ear headphones ...'],
  ["4 · Prompt", "<h4>build_prompt</h4><p>Fills the template with the formatted context and the question.</p>", 'You are a shopping assistant that can answer questions\nabout the products in stock.\nInstructions:\n- Answer the question based on the provided context only.\n- Never use word context; refer to it as available products.\n\nContext:\n{preprocessed_context}\nQuestion: {question}'],
  ["5 · Generate", "<h4>generate_answer</h4><p>Sends the prompt to a small, fast chat model (the course code uses OpenAI's nano/mini tier with low reasoning effort) and returns the answer.</p>", 'response = openai.chat.completions.create(\n    model=<span class="y">"gpt-5.4-nano"</span>,          <span class="d"># as in the course code</span>\n    messages=[{<span class="y">"role"</span>: <span class="y">"system"</span>, <span class="y">"content"</span>: prompt}])\n<span class="a">return</span> response.choices[0].message.content']]},
 evalquiz: {type: "quiz", title: "Quick check: which metric catches it?", items: [
  ["The right product was retrieved, but the answer invents a battery life that isn't in the listing.", ["Recall@K", "Faithfulness", "MRR"], 1, "Faithfulness checks whether claims are supported by the retrieved context."],
  ["Only 2 of the 5 retrieved products are relevant; the other 3 distract the model.", ["Precision@K", "Response relevancy", "Recall@K"], 0, "Precision@K measures how much of the top K is relevant."],
  ["The question needs 3 products, but only 1 of them was retrieved.", ["Precision@K", "Context recall", "Faithfulness"], 1, "Recall (context recall) measures coverage of everything needed."],
  ["The answer is accurate but talks about chargers when the user asked about earphones.", ["Response relevancy", "Context precision", "MRR"], 0, "Response relevancy checks the answer addresses the question."],
  ["The relevant product is always retrieved, but usually at rank 4 or 5.", ["Recall@5", "MRR", "Faithfulness"], 1, "MRR rewards relevant results appearing near the top."]]}
},
oneline: "Frame the problem with a north-star metric and evaluation rules, build a naive RAG pipeline (embed → vector search in Qdrant → prompt → LLM) behind a FastAPI + Streamlit app, trace every step in LangSmith, and score retrieval (precision/recall) and generation (faithfulness/relevancy) on a synthetic reference set before improving anything.",
qa: [
 ["What is an AI product, and how is it different from traditional software?", "Software that uses LLMs, RAG or agents to solve real problems. It's non-deterministic, depends on retrieval and prompts, and needs continuous evaluation loops.", "So observability and evals are part of the product, not afterthoughts."],
 ["Walk me through the AI product lifecycle.", "Problem → prototype → metrics → evaluation rules → PoC to users → instrument → observability platform → evaluate traces → evolve → ship new version, then repeat.", "This is evaluation-driven development."],
 ["What is RAG and why use it?", "Retrieve relevant external knowledge at query time and give it to the LLM as context. It adds private and fresh knowledge and reduces hallucination, with sources you can cite.", ""],
 ["When is RAG not the right approach?", "When the task needs no external facts, when all data fits in the prompt, or when you need new behaviour/format (prompting or fine-tuning).", ""],
 ["What is an embedding?", "A vector of numbers representing meaning; similar texts have nearby vectors, so search works on meaning instead of exact words.", ""],
 ["Why must indexing and querying use the same embedding model?", "Different models produce vectors in different spaces; similarity between them is meaningless.", ""],
 ["Explain HNSW in one breath.", "A layered proximity graph: start at a sparse top layer and hop greedily towards the query, descending layers. Fast with high recall, but memory-heavy.", "Alternatives: flat, IVF, PQ, LSH."],
 ["What are the three pillars of observability for LLM apps?", "Logs (prompts, outputs, errors, metadata), metrics (latency, tokens, cost, throughput), traces (the step tree for each request).", ""],
 ["How do you build an eval set before you have users?", "Generate a synthetic reference set: an LLM writes questions with the IDs of the chunks that answer them, including multi-chunk and impossible questions; review a sample by hand.", ""],
 ["Precision@K vs recall@K?", "Precision: share of the top K that is relevant (noise). Recall: share of all relevant items found in the top K (coverage).", ""],
 ["What does faithfulness measure?", "Whether every claim in the answer is supported by the retrieved context; low faithfulness = hallucination.", ""],
 ["North-star metric vs input metrics?", "The north star is the business outcome (e.g. support load −80%); input metrics are what the system can move (resolution time, escalation rate, router accuracy).", ""],
 ["Why should observability come before multi-agent orchestration?", "LLM chains fail silently; without traces, prompt versions and evals you can't tell whether added complexity helps or hurts.", "The hierarchy of needs."]
],
gloss: [
 ["AI product lifecycle", "The iterative stages from problem definition to shipping and improving an AI app."],
 ["Evaluation-driven development", "Building and improving an AI system by measuring it with evals at every step."],
 ["PoC", "Proof of concept: the first version shown to real users."],
 ["North-star metric", "The single business outcome the product exists to move."],
 ["RAG", "Retrieval-augmented generation: look up relevant data, then generate an answer from it."],
 ["Embedding", "A vector of numbers representing the meaning of text or images."],
 ["Vector database", "A database that stores embeddings and finds the most similar ones fast."],
 ["Qdrant", "Open-source vector database used in the course."],
 ["Cosine similarity", "A measure of how closely two vectors point in the same direction."],
 ["ANN", "Approximate nearest neighbour search: fast, slightly inexact similarity search."],
 ["HNSW", "Hierarchical Navigable Small World: graph-based ANN index used by most vector DBs."],
 ["IVF", "Inverted file index: clusters vectors and searches only nearby clusters."],
 ["Product quantization", "Compressing vectors into short codes to save memory."],
 ["Top-k", "The k most similar results returned by a search."],
 ["Payload", "Extra data stored with a vector (description, price, rating, ID)."],
 ["LangSmith", "LangChain's platform for tracing, datasets and evaluation of LLM apps."],
 ["Trace / span", "A trace is one request's full step tree; each step is a span."],
 ["@traceable", "LangSmith decorator that records a function call as a span."],
 ["RAGAS", "Open-source library of RAG evaluation metrics."],
 ["Faithfulness", "Share of answer claims supported by the retrieved context."],
 ["Precision@K / Recall@K", "Retrieval noise vs coverage within the top K results."],
 ["MRR", "Mean reciprocal rank: how high the first relevant result appears."],
 ["Synthetic eval set", "Test questions and reference answers generated by an LLM from your data."],
 ["FastAPI", "Python web framework used for the backend API."],
 ["Streamlit", "Python library for quick web UIs, used for the chatbot UI."],
 ["Docker Compose", "Runs several containers (API, UI, Qdrant) together from one file."],
 ["uv workspace", "A Python project layout with several packages managed by the uv tool."]
]
};
