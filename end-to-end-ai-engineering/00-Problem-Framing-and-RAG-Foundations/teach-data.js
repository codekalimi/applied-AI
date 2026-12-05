window.TEACH = {
h1: "Anyone can make a RAG demo answer one question. The job is proving it answers the next thousand, and knowing why when it doesn't.",
lead: "Sprint 0 covers a lot of ground: lifecycle, tools, RAG, vector databases, tracing, evals. I'd teach it as one story: a notebook demo climbing a ladder until it's a <b>measured product</b>, with each rung fixing the complaint the previous one causes. Then the interview angle: how to talk about RAG like someone who has run it, not just read about it.",
memo: {h4: "The questions to memorize", html: "What is the <b>metric</b> this moves?<br>Which half failed: <b>retrieval or generation</b>?<br>Can I <b>see</b> the trace?", note: "Every RAG interview comes back to these. Tool names matter far less."},
meters: ["Trustworthiness", "Build effort"],
chips: [["NB", "Notebook RAG"], ["APP", "API + UI"], ["DOCKER", "Docker Compose"], ["TRACE", "Tracing"], ["DATA", "Reference dataset"], ["EVAL", "RAGAS metrics"], ["GATE", "Eval gate in CI"], ["FEED", "User feedback loop"]],
ladder: [
 {name: "Notebook RAG", add: ["NB"], q: 12, c: 8, complaint: "It answered my earphones question! Can the team try it?", why: "It only runs in your notebook.", fix: "Embed 50 products with text-embedding-3-small, store in Qdrant, retrieve top-5, prompt, generate.", cost: "An afternoon.", measure: "Does it answer five hand-picked questions sensibly?"},
 {name: "API + chat UI", add: ["APP"], q: 24, c: 18, complaint: "It works on my laptop, but nobody else can run it.", why: "Dependencies, Qdrant and keys live on one machine.", fix: "Move the pipeline into a FastAPI service; Streamlit UI calls it over HTTP.", cost: "Some plumbing; a request/response schema.", measure: "A colleague can chat with it."},
 {name: "Docker Compose", add: ["DOCKER"], q: 34, c: 26, complaint: "Everyone can run it. A user says an answer was wrong, and we can't tell why.", why: "No record of what was retrieved or prompted.", fix: "One compose file for API, UI and Qdrant; env file for keys; make run-docker-compose.", cost: "Learning Docker basics.", measure: "Fresh clone to running app in under 10 minutes."},
 {name: "Tracing", add: ["TRACE"], q: 48, c: 32, complaint: "We can see each bad answer now, but is the system good overall? Nobody knows.", why: "Traces explain single cases, not quality.", fix: "@traceable on every step (embedding, retriever, prompt, llm) with token usage metadata in LangSmith.", cost: "A decorator per function; a tracing account.", measure: "Any answer can be explained from its trace in one minute."},
 {name: "Reference dataset", add: ["DATA"], q: 60, c: 40, complaint: "We have test questions, but scoring them by eye takes all afternoon.", why: "No automatic metrics.", fix: "LLM-generated questions with reference chunk IDs (single, multi, impossible), human-reviewed, stored as a LangSmith dataset.", cost: "A few hours, plus review time.", measure: "50+ questions covering the main intents and some impossible ones."},
 {name: "RAGAS metrics", add: ["EVAL"], q: 74, c: 50, complaint: "Scores look good, until someone changes the prompt and recall quietly drops.", why: "Evals run only when someone remembers.", fix: "ID-based context precision/recall, faithfulness and response relevancy over the dataset, stored as experiments.", cost: "LLM-judge calls cost money; sample if needed.", measure: "One number per metric per version."},
 {name: "Eval gate in CI", add: ["GATE"], q: 86, c: 60, complaint: "Releases are safe now. But real users ask things our dataset never imagined.", why: "Synthetic data misses real behaviour.", fix: "Run the eval script on every pull request; fail the build if recall or faithfulness drops below the threshold.", cost: "Slower CI; occasional flaky judge scores.", measure: "No release lowers a key metric."},
 {name: "User feedback loop", add: ["FEED"], q: 95, c: 68, complaint: "Every week the dataset grows with real failures, and the scores keep us honest.", why: "Where you land: evaluation-driven development.", fix: "Thumbs up/down attached to traces; failing traces reviewed and added to the dataset.", cost: "A weekly review habit.", measure: "Trend of north-star and input metrics; size of the failing set."}
],
principles: {h2: "Five ideas that hold for every RAG system", items: [
 ["Retrieval sets the ceiling", "The LLM can't use what it never saw. If recall is low, no prompt will save you. Measure retrieval first."],
 ["Separate the halves", "Score retrieval (precision, recall, MRR) and generation (faithfulness, relevancy) separately, so a bad answer points to a fix."],
 ["Instrument before you optimise", "Without traces and token counts, every tuning change is a guess. The hierarchy of needs puts observability at the bottom for a reason."],
 ["Small data, fast loops", "50 items and 50 questions let you run the whole loop many times a day. Scale data after the loop works."],
 ["Complexity is earned", "Prompts → RAG → agentic RAG → agents → multi-agent, and only when a failing eval demands the next step."]
]},
extra: [{id: "story", nav: "RAG story", part: "How to talk about it", h2: "The two-minute RAG story interviewers want to hear",
 html: `<div class="two" style="margin-top:16px"><div class="card"><h4>Say it like this</h4><ol class="steps"><li><b>Problem + metric</b>: "Shoppers couldn't find suitable products; we aimed to cut 'no result' sessions by 30%."</li><li><b>Baseline</b>: "Naive RAG over 1,000 products: dense retrieval in Qdrant, a constrained prompt, traced in LangSmith."</li><li><b>Measurement</b>: "A 60-question reference set with chunk IDs. Recall@5 was 0.62; faithfulness 0.81."</li><li><b>Diagnosis</b>: "Traces showed misses on model numbers and brand names: semantic search ignores exact tokens."</li><li><b>Fix + result</b>: "Hybrid search plus a reranker (Sprint 1) took recall@5 to 0.84, with no latency regression."</li></ol></div>
 <div class="card good"><h4>Why it works</h4><p>It has a metric, a baseline, a number, a diagnosis from traces and a measured fix. That's the shape of every strong AI-engineering answer. Numbers here are an example; use your own.</p><h4>Common weak version</h4><p>"I used LangChain and Pinecone to build a chatbot." No problem, no metric, no evidence.</p></div></div>`}],
chooser: {h2: "Do you need RAG, or something else?", lead: "Tick what's true for your use case.", qs: [
 ["private", "Answers depend on private or company data", true], ["fresh", "The data changes weekly or faster", true], ["cite", "Users need sources or citations", false], ["fits", "All the needed data fits easily in the prompt", false], ["style", "The real gap is tone, format or a new skill, not facts", false], ["exact", "Queries include exact codes, model numbers or names", false]],
 rec: a => { const chips = [], why = [];
  if (a.style) { chips.push("Prompting / fine-tuning"); why.push("Behaviour and format gaps are a prompting problem first, fine-tuning second; retrieval won't teach style."); }
  if (a.fits && !a.fresh) { chips.push("Put it in the prompt"); why.push("If everything fits and rarely changes, skip retrieval: long-context prompting (with caching) is simpler."); }
  else if (a.private || a.fresh || a.cite) { chips.push("RAG"); why.push("Private or changing knowledge is exactly what retrieval at query time is for; citations come almost free."); }
  if (a.exact && chips.includes("RAG")) { chips.push("Hybrid search (BM25 + vectors)"); why.push("Embeddings blur exact tokens like 'WH-1000XM5'; keyword search catches them (Sprint 1)."); }
  if (!chips.length) { chips.push("Plain LLM call"); why.push("Nothing here needs external knowledge."); }
  chips.push("Evals from day one"); return {chips, why}; }},
calc: {h2: "What will this RAG app cost, and how much memory do the vectors need?", lead: "Rough planning numbers. Prices are illustrative (per million tokens); plug in current ones.", fields: [
 {id: "n", label: "Products indexed", min: 1000, max: 2000000, step: 1000, value: 100000},
 {id: "t", label: "Tokens per product description", min: 50, max: 2000, step: 10, value: 250},
 {id: "q", label: "Questions per day", min: 100, max: 200000, step: 100, value: 5000},
 {id: "k", label: "Chunks put in each prompt (top-k)", min: 1, max: 20, value: 5},
 {id: "o", label: "Answer tokens", min: 50, max: 1500, step: 10, value: 250}],
 checks: [{id: "big", label: "Use a large model instead of a small one", checked: false}],
 compute: v => { const E = 0.02, inP = v.big ? 2.5 : 0.1, outP = v.big ? 10 : 0.4;
  const index = v.n * v.t * E / 1e6;
  const promptTok = 400 + v.k * v.t, month = v.q * 30;
  const gen = month * (promptTok * inP + v.o * outP) / 1e6, qEmb = month * 20 * E / 1e6;
  const memGB = v.n * 1536 * 4 * 1.5 / 1e9;
  return {rows: [["Index once (embeddings)", index, "", "$" + index.toFixed(2)], ["Monthly: query embeddings", qEmb, "", "$" + qEmb.toFixed(2)], ["Monthly: LLM answers", gen, "o", "$" + gen.toFixed(0)]],
   msg: `Each prompt is about <b>${promptTok.toLocaleString()}</b> tokens (instructions + ${v.k} chunks). ${(v.q * 30).toLocaleString()} questions a month cost about <b>$${gen.toFixed(0)}</b> in generation; embeddings are almost free. Vectors need roughly <b>${memGB.toFixed(2)} GB</b> of RAM (1,536 float32 numbers each, plus ~50% HNSW overhead). The levers: smaller top-k (if recall holds), shorter chunks, a smaller model, and caching repeated questions.` }; }},
debug: {h2: "When the RAG prototype misbehaves", rows: [
 ["Answers ignore obviously relevant products", "Low recall: product not retrieved", "Check the trace's retrieved IDs; raise k, improve descriptions, try hybrid search"],
 ["Search returns nonsense for every query", "Query and index embedded with different models (or dimensions)", "Use the same model for both; recreate the collection if you change it"],
 ["Answer mentions features not in the listing", "Hallucination: weak grounding instructions", "Constrain to provided context; ask for referenced IDs; track faithfulness"],
 ["Exact model numbers aren't found", "Embeddings blur exact tokens", "Hybrid search with BM25 (Sprint 1)"],
 ["Eval scores jump around between runs", "Small dataset; LLM-judge variance", "Grow the set; fix judge model and temperature; compare averages over runs"],
 ["UI works locally, fails in Docker", "Service names vs localhost (e.g. qdrant:6333), missing env vars", "Use compose service names; pass .env; check container logs"],
 ["Token costs creep up", "Long prompts, large k, verbose answers", "Check token metadata in traces; trim context; cap output length"],
 ["Impossible questions get confident answers", "No 'I don't know' path", "Add impossible examples to the dataset; instruct to say when products aren't available"]]},
roles: [
 {own: ["Building the RAG pipeline end to end", "Prompt and context formatting", "Tracing and the eval dataset", "Fixing retrieval misses"], ask: ["\"Walk me through a RAG system you built.\"", "\"How did you evaluate it?\"", "\"What's faithfulness?\"", "\"An answer is wrong: how do you debug it?\""], build: ["The Sprint 0 capstone on your own dataset, with a LangSmith dataset and RAGAS scores", "A short write-up: metric, baseline, failure, fix"], deep: "The ladder, evals, debug table."},
 {own: ["RAG vs fine-tuning vs long context decisions", "Choosing vector DB and embedding model", "Metric design with the business", "The hierarchy of needs for the roadmap"], ask: ["\"Design a product-search assistant for an e-commerce site.\"", "\"Which vector DB and why?\"", "\"How do you prove business value?\"", "\"What would you build first?\""], build: ["A one-page AI Project Canvas for your capstone", "An architecture diagram: UI → API → retrieval → LLM → tracing"], deep: "Decision tool, north-star metrics, RAG story."},
 {own: ["Running Qdrant and the API in containers", "Index memory and scaling", "Secrets and environment config", "Cost monitoring"], ask: ["\"How much memory does a 10M-vector HNSW index need?\"", "\"How do you back up and re-index a vector DB?\"", "\"Where do API keys live?\"", "\"How do you control LLM spend?\""], build: ["Docker Compose stack with health checks and persistent Qdrant volume", "A cost dashboard from trace token metadata"], deep: "Calculator, Docker, HNSW trade-offs."}
],
beyond: {h2: "What I'd add to Sprint 0", items: [
 ["Metadata filters", "Real shopping questions include constraints (under $50, rating above 4). Store them in the payload and filter in Qdrant instead of hoping the model reads prices correctly."],
 ["Re-indexing strategy", "When descriptions or the embedding model change, build a new collection and switch an alias, so search never breaks mid-update."],
 ["Human-reviewed eval sets", "Synthetic questions skew towards how the generator writes. Review a sample and add real user queries as soon as you have them."],
 ["Cost per answer", "Log tokens per trace and convert to money. It turns 'is it expensive?' into a number you can manage."],
 ["Prompt-injection in retrieved text", "Product descriptions are untrusted input. Keep instructions in the system prompt and treat context as data."],
 ["Latency budget", "Measure p50/p95 per span. Users feel the slowest step, usually the LLM call; streaming helps perception."],
 ["Caching", "Cache embeddings of repeated questions and, carefully, whole answers for identical queries."],
 ["Data licences", "The Amazon dataset is for research use with attribution. In a real product, check data rights before you index anything."]
]},
script: {h2: "45 minutes: \"Design an AI shopping assistant that answers questions about our product catalogue.\"", lead: "The Sprint 0 capstone as a system-design interview.", tl: [
 ["0–5", "Clarify", "Catalogue size and update rate, languages, question types (search, comparison, specs), latency target, success metric (conversion, fewer 'no results')."],
 ["5–12", "Data + ingestion", "Product metadata → clean description text + payload (price, rating, category, ID) → embeddings → vector DB; scheduled re-indexing."],
 ["12–20", "Retrieval", "Dense search baseline; metadata filters for price/category; hybrid search for model numbers; top-k tuned on recall."],
 ["20–27", "Generation", "Grounded prompt, cite product IDs, 'not available' path, structured output for the UI, streaming."],
 ["27–35", "Evaluation", "Reference set with chunk IDs; precision/recall, faithfulness, relevancy; eval gate in CI; user feedback into the dataset."],
 ["35–41", "Ops", "Tracing, cost per answer, p95 latency per step, caching, secrets, containers; alerts on error rate."],
 ["41–45", "Wrap", "Metric first, retrieval quality is the ceiling, evaluation-driven iteration, complexity only when evals demand it."]],
 good: ["\"I'd measure retrieval and generation separately so failures point to a fix.\"", "\"Prices and ratings are filters, not something I trust the model to read.\"", "\"Every answer cites product IDs, and faithfulness is tracked per release.\"", "\"We start with 50 items and 50 questions and scale once the loop works.\"", "\"Success is the business metric; recall and faithfulness are input metrics.\""],
 bad: ["Jumping to agents or multi-agent before a baseline.", "No evaluation plan, or 'we'll test it manually'.", "Ignoring exact-match queries (model numbers).", "Trusting the LLM with prices and stock.", "No mention of cost or latency."]},
homework: {h2: "This week: build Sprint 0 on your own data", weeks: [
 ["Day 1 · Frame", "Pick a domain (your company's docs, a public catalogue). Write a one-page canvas: problem, north-star metric, input metrics, unacceptable answers."],
 ["Day 2 · Baseline", "Ingest 50–200 items into Qdrant with an embedding model; build the five-function pipeline in a notebook."],
 ["Day 3 · App + traces", "Move it behind FastAPI with a Streamlit UI in Docker Compose; add @traceable to every step."],
 ["Day 4 · Evals", "Generate and review a 50-question reference set (include impossible ones); compute precision/recall, faithfulness, relevancy; record the baseline."]],
 show: ["A repo that starts with one command.", "A trace screenshot explaining one bad answer.", "A baseline table: recall@5, faithfulness, relevancy, latency, cost per answer.", "Your canvas, with the north-star metric."],
 why: "This becomes portfolio project #1 and the opening of every interview story. Interviewers remember candidates who show a baseline number and a trace."},
drills: {h2: "Scenario questions: metric, halves, trace", practise: ["Name the metric that would catch it.", "Say which half failed: retrieval or generation.", "Say what you'd look for in the trace."], items: [
 ["Users say the bot 'makes up features'.", "Generation problem: check faithfulness. Constrain to context, require cited IDs, add those cases to the eval set."],
 ["Searching 'Sony WH-1000XM5' returns other headphones.", "Retrieval: dense embeddings blur exact model numbers. Add BM25/hybrid search; measure recall on model-number queries."],
 ["Recall@5 is 0.9 but users are unhappy.", "Check generation (faithfulness, relevancy) and whether the dataset reflects real questions; add real queries."],
 ["The team wants to jump to a multi-agent system.", "Ask which failing eval it fixes. Without a baseline and evidence, it adds cost and failure modes."],
 ["Costs doubled after a prompt change.", "Compare token metadata in traces before/after; likely bigger k or longer instructions; check whether metrics improved enough to justify it."],
 ["You switched embedding models and search broke.", "The index still holds old-model vectors. Re-embed into a new collection, then switch over."],
 ["Leadership asks: is it working?", "Report the north-star metric and its input metrics, not just eval scores; show the trend since launch."],
 ["An impossible question ('do you sell fridges?') gets a confident fake answer.", "Add impossible examples to the dataset and a clear 'not available' instruction; track it as its own metric."]]},
capstone: {h2: "Sprint 0 deliverable, done properly", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Domain + canvas with a north-star metric.</li><li>Ingestion to Qdrant with a clean payload.</li><li>Five-function RAG pipeline, traced.</li><li>FastAPI + Streamlit in Docker Compose.</li><li>Reference dataset and RAGAS scores in LangSmith.</li></ol></div><div class="card good"><h4>Portfolio checklist</h4><ul class="clean"><li>README with architecture diagram and one-command start.</li><li>Baseline metrics table.</li><li>One failure found through a trace, and what you'll try next.</li></ul><p style="margin:0">Next sprint improves the numbers: <a href="../01-Retrieval-Quality-and-Context-Engineering/index.html">retrieval quality and context engineering</a>.</p></div></div>`}
};
