window.CONCEPTS = [
{
 id: "ai-product-lifecycle", emoji: "🔄", name: "The AI product lifecycle (evaluation-driven development)",
 lead: "Building an AI product is a loop, not a straight line: define the problem and metrics, prototype, ship a simple version to users, record everything, evaluate the recordings, fix what fails, and ship again.",
 analogy: {emoji: "🍛", title: "opening a new restaurant branch", paras: [
  "You first decide who it's for and what success means (repeat customers). You run a tasting stall before building the full restaurant. You write down what a bad plate looks like.",
  "Then you open a small counter fast, keep order logs and CCTV, read complaints every week and fix the dishes that fail."],
  punch: "Taste, record, read complaints, fix, repeat."},
 why: {paras: ["LLM apps are non-deterministic and fail in surprising ways. Without metrics and evals designed in from the start, teams can't tell whether a change helped, and projects get cancelled for not showing value."]},
 steps: ["Define the problem; check AI is the right tool.", "Prototype quickly on small data.", "Set a north-star metric and input metrics.", "Write evaluation rules and unacceptable outputs.", "Ship a PoC to real users fast.", "Instrument everything; send traces to an observability platform.", "Run evals on traces; study failures.", "Improve (prompts, data, then more complex topology); ship again."],
 uses: [
  {t: "Support assistant", rows: [["Loop", "Ship to 5% of tickets → read failing traces weekly → add failures to the eval set"]]},
  {t: "Shopping assistant", rows: [["Loop", "Naive RAG → measure recall → hybrid search → measure again"]]},
  {t: "Internal docs bot", rows: [["Loop", "Spreadsheet PoC with 30 Q&A pairs → feedback from 10 employees → app"]]}],
 tools: "Supporting tools: LangSmith, Langfuse or Arize for tracing and evals; a spreadsheet works at the very start.",
 helps: ["Proving business value early", "Knowing whether a change helped", "Avoiding over-engineering"],
 hurts: ["Teams that want a polished app before any user sees it", "Problems with no measurable outcome", "Skipping evals 'until later'"],
 oneliner: "I follow evaluation-driven development: define the problem and metrics, ship a simple version early, instrument everything, evaluate traces, and only add complexity like agents when failing evals demand it.",
 hook: "Taste, record, fix, repeat."
},
{
 id: "hierarchy-of-needs", emoji: "🏗️", name: "The agentic AI hierarchy of needs",
 lead: "A layered view of what production AI systems need: observability and evaluation at the bottom, then data, structured outputs and guardrails, then protocols, and orchestration and multi-agent systems at the top. Each layer depends on the ones below.",
 analogy: {emoji: "🏢", title: "floors of a building", paras: [
  "The rooftop terrace is the exciting part, but you can't build it on a building with no foundation. Foundations and pillars decide whether the building stands."],
  punch: "Tracing and evals are the foundation; multi-agent is the terrace."},
 why: {paras: ["LLM chains fail silently. If you add orchestration before you can see and measure the system, every added layer multiplies the confusion."]},
 steps: ["Set up tracing and prompt versioning first.", "Add an eval dataset and metrics.", "Solidify data and retrieval.", "Add structured outputs and guardrails.", "Adopt protocols (MCP, A2A) where they reduce custom glue.", "Only then add complex orchestration."],
 uses: [
  {t: "Roadmap planning", rows: [["Use", "Explain to leadership why month 1 is tracing and evals, not agents"]]},
  {t: "Architecture review", rows: [["Use", "Check which layer is missing before approving a multi-agent design"]]},
  {t: "Tool selection", rows: [["Use", "Map tools to layers: LangSmith, Qdrant, Instructor, LiteLLM, LangGraph"]]}],
 tools: "Course tools by layer: LangSmith; Qdrant; Instructor, LiteLLM, GuardrailsAI; MCP, A2A; LangGraph, ADK.",
 helps: ["Prioritising infrastructure work", "Explaining sequencing to stakeholders", "Spotting fragile designs"],
 hurts: ["Taken too rigidly: tiny prototypes don't need every layer", "Teams that equate 'more agents' with progress"],
 oneliner: "I sequence work by the hierarchy of needs: observability and evals first, then data, structured outputs and guardrails, then protocols, and orchestration last, because LLM chains fail silently without the lower layers.",
 hook: "Foundation before terrace."
},
{
 id: "naive-rag", emoji: "📚", name: "Naive RAG pipeline",
 lead: "The simplest retrieval-augmented generation: embed the question, find the most similar chunks in a vector database, paste them into a prompt with instructions, and let the LLM answer from them.",
 analogy: {emoji: "📖", title: "an open-book exam with a librarian", paras: [
  "Closed-book, the student answers from memory and sometimes bluffs. Carrying the whole library into the hall doesn't help: no time to find the page.",
  "A librarian who hands over the two or three right pages for each question makes the answer both quick and correct."],
  punch: "RAG is the librarian who brings the right pages."},
 why: {paras: ["LLMs don't know your private or recent data and can invent facts. Retrieval adds that knowledge at question time, with sources you can show, and without retraining the model."]},
 steps: ["Clean the data into chunks with useful payload (ID, price, rating).", "Embed each chunk; store vectors in a vector DB.", "At query time, embed the question with the same model.", "Retrieve the top-k most similar chunks.", "Format them into a prompt with grounding instructions.", "Generate the answer; return it with referenced IDs."],
 uses: [
  {t: "E-commerce assistant", rows: [["Data", "Product titles and features"], ["Ask", "\"What earphones under $30 do you have?\""]]},
  {t: "HR policy bot", rows: [["Data", "Leave and travel policies"], ["Ask", "\"How many casual leaves do I get?\""]]},
  {t: "Support copilot", rows: [["Data", "Past tickets and manuals"], ["Ask", "\"How do I reset the router?\""]]}],
 tools: "Common stack: OpenAI or open embedding models, Qdrant / pgvector / Pinecone, any chat LLM, LangSmith for tracing.",
 helps: ["Private or fast-changing knowledge", "Answers that need citations", "Knowledge bases larger than the context window"],
 hurts: ["Exact codes and names (needs hybrid search)", "Questions needing many hops (needs agentic RAG)", "Bad or stale source data: RAG repeats it faithfully"],
 oneliner: "Naive RAG embeds the query, retrieves the top-k similar chunks from a vector DB, injects them into a grounded prompt and generates an answer; it's the baseline I measure before adding hybrid search, reranking or agents.",
 hook: "Look it up, then answer."
},
{
 id: "vector-index", emoji: "🧭", name: "Embeddings, vector databases and HNSW",
 lead: "Embeddings turn text into vectors where similar meaning means nearby points. A vector database stores them and uses an index such as HNSW to find the nearest neighbours fast, without comparing the query with every vector.",
 analogy: {emoji: "🏘️", title: "finding a house in a new city", paras: [
  "Knocking on every door in the city (flat search) works but takes forever.",
  "Instead you follow the highway sign to the right area, then the colony board, then the lane: each level gets you closer. That's how HNSW's layered graph finds neighbours."],
  punch: "Highway, colony, lane, door."},
 why: {compare: {head: ["Index", "Speed", "Accuracy", "Memory"], rows: [["Flat", "Slow at scale", "Exact", "Low"], ["HNSW", "Very fast", "High", "High"], ["IVF", "Fast", "Good", "Medium"], ["IVF + PQ", "Fast", "Lower", "Very low"]]}},
 steps: ["Pick an embedding model (quality, dimensions, hosting, cost).", "Embed all chunks; store vectors with payload.", "Choose distance (cosine) and index (HNSW by default).", "Query with the same embedding model.", "Tune k and index parameters on recall measured by evals."],
 uses: [
  {t: "Semantic product search", rows: [["Match", "\"noise cancelling\" finds \"ANC headphones\""]]},
  {t: "Ticket deduplication", rows: [["Match", "\"can't log in\" ≈ \"login fails\""]]},
  {t: "Recommendations", rows: [["Match", "Items near the ones a user liked"]]}],
 tools: "Vector stores: Qdrant (course), pgvector, Pinecone, Weaviate, Milvus; libraries: FAISS. Embeddings: OpenAI text-embedding-3, Sentence Transformers.",
 helps: ["Meaning-based search across synonyms and languages", "Large collections with millisecond queries"],
 hurts: ["Exact identifiers (use keyword search too)", "Mixing embedding models between index and query", "RAM costs at hundreds of millions of vectors"],
 oneliner: "Embeddings map text to vectors where semantic similarity is distance; vector databases use ANN indexes like HNSW, a layered proximity graph, for fast high-recall nearest-neighbour search at the cost of memory.",
 hook: "Highway, colony, lane, door."
},
{
 id: "llm-tracing", emoji: "🔍", name: "LLM observability: logs, metrics and traces",
 lead: "Recording what your AI app does on every request: the prompt, retrieved data, model output, timings, tokens and cost, connected as a trace of steps, so you can explain any answer and spot slow or expensive parts.",
 analogy: {emoji: "📦", title: "a courier tracking page", paras: [
  "\"My parcel is late\" tells you nothing. The tracking page shows every hop with times: picked up, Delhi hub, stuck at Mumbai sorting for two days. Now you know where to complain."],
  punch: "A trace is the tracking page for one question."},
 why: {paras: ["A wrong answer might come from a bad prompt, a retrieval miss or a hallucination. Without traces you can only guess, and you can't measure latency or cost per step."]},
 steps: ["Wrap each step (embed, retrieve, prompt, generate) as a span.", "Log inputs, outputs, model, prompt version and tokens.", "Connect spans into one trace per request.", "Attach user feedback to the trace.", "Send to a platform; build dashboards and alerts; sample at scale.", "Restrict access: traces contain user data."],
 uses: [
  {t: "Debugging", rows: [["Find", "Retrieved items were wrong, so the prompt was fine"]]},
  {t: "Latency", rows: [["Find", "Generation takes 80% of time; stream it"]]},
  {t: "Cost", rows: [["Find", "One prompt version doubled tokens"]]}],
 tools: "LangSmith (@traceable), Langfuse, Arize Phoenix, OpenTelemetry-based tools.",
 helps: ["Explaining individual failures", "Tracking cost and latency", "Feeding evals with real data"],
 hurts: ["Logging sensitive data without access control", "Storing every trace forever at scale (sample)", "Traces nobody looks at"],
 oneliner: "I instrument every step as a span (embedding, retrieval, prompt, generation) with inputs, outputs, tokens, latency and prompt version, connected into traces with user feedback attached, so failures can be diagnosed and evals run on real traffic.",
 hook: "The tracking page for every question."
},
{
 id: "rag-evals", emoji: "🎯", name: "Evaluating RAG: retrieval and generation metrics",
 lead: "Scoring a RAG system in two halves: did retrieval find the right chunks (precision, recall, MRR), and did generation answer faithfully and relevantly from them (faithfulness, response relevancy), using a reference dataset.",
 analogy: {emoji: "📝", title: "a mock exam with an answer key", paras: [
  "You know which textbook pages hold each answer. You can check two things separately: did the student open the right pages, and did their written answer stay true to those pages?"],
  punch: "Right pages, then a true answer."},
 why: {compare: {head: ["Metric", "Half", "Catches"], rows: [["Precision@K", "Retrieval", "Noisy, irrelevant context"], ["Recall@K", "Retrieval", "Missing needed chunks"], ["MRR", "Retrieval", "Right chunk ranked too low"], ["Faithfulness", "Generation", "Hallucinated claims"], ["Response relevancy", "Generation", "Off-topic answers"]]}},
 steps: ["Generate questions with reference chunk IDs using an LLM (single, multi-chunk, impossible).", "Review a sample by hand; store as a dataset.", "Run the pipeline on every question.", "Compute ID-based context precision/recall.", "Use an LLM judge for faithfulness and relevancy.", "Store results per version; compare."],
 uses: [
  {t: "Before a release", rows: [["Check", "Recall@5 didn't drop after the prompt change"]]},
  {t: "Choosing a retriever", rows: [["Check", "Hybrid vs dense on the same dataset"]]},
  {t: "Hallucination watch", rows: [["Check", "Faithfulness per week on sampled traces"]]}],
 tools: "RAGAS (IDBasedContextPrecision/Recall, Faithfulness, ResponseRelevancy), LangSmith datasets and experiments, DeepEval, TruLens.",
 helps: ["Pinpointing which half failed", "Comparing versions objectively", "Gating releases"],
 hurts: ["Synthetic sets that don't match real questions", "Trusting an uncalibrated LLM judge", "Tiny datasets with noisy scores"],
 oneliner: "I evaluate RAG in two halves on a reference set: retrieval with ID-based precision, recall and MRR, generation with faithfulness and relevancy via a calibrated LLM judge, so a regression points straight to the component to fix.",
 hook: "Right pages, then a true answer."
},
{
 id: "north-star-metric", emoji: "⭐", name: "North-star metric, input metrics and OKRs",
 lead: "The north-star metric is the business outcome the AI product exists to move (e.g. 80% less support load). Input metrics are what the system can actually influence (resolution time, escalation rate, router accuracy). OKRs set targets for them.",
 analogy: {emoji: "🏏", title: "a cricket team's season plan", paras: [
  "The goal is winning the trophy, but you can't practise 'winning'. You practise strike rate in the death overs, catches and economy rate. This month's camp has targets for those."],
  punch: "Win the trophy by improving the stats you can practise."},
 why: {paras: ["Without a business metric, AI projects look like toys and get deprioritised. Without input metrics, engineers can't tell what to improve this sprint."]},
 steps: ["Agree the north-star metric with the business.", "List supporting metrics: technical, operational, user/business.", "Pick the input metrics with most influence.", "Write OKRs with numbers and dates.", "Dashboard and alert on them; review weekly.", "Revisit as the product changes."],
 uses: [
  {t: "Support chatbot", rows: [["North star", "Support team load −80%"], ["Inputs", "Escalation rate, intent accuracy ≥ 80%, perceived latency < 1.5 s"]]},
  {t: "Shopping assistant", rows: [["North star", "Conversion from chat sessions"], ["Inputs", "Recall@5, 'no result' rate"]]}],
 tools: "Product analytics, observability dashboards, the SwirlAI AI Project Canvas and STAR method (course).",
 helps: ["Showing value to leadership", "Prioritising engineering work", "Stopping projects that don't pay off"],
 hurts: ["Vanity metrics (number of chats)", "Too many metrics with no owner", "Optimising eval scores that don't move the business"],
 oneliner: "I tie AI work to one north-star business metric, break it into input metrics the system can move like escalation rate or retrieval recall, and set OKRs on those, so model improvements map to business value.",
 hook: "Practise the stats, win the trophy."
},
{
 id: "ttft-kv-cache", emoji: "⏱️", name: "Time to first token, prefill and prompt caching",
 lead: "Before an LLM writes its first word it must process the whole prompt (prefill), so long prompts mean a slow first token. Providers can cache the processed prefix (the KV cache) for repeated prompts, making later calls faster and cheaper.",
 analogy: {emoji: "🍲", title: "a dhaba's base gravy", paras: [
  "Making the gravy from scratch for every order takes ages before the first plate goes out. A dhaba cooks the base gravy once in the morning; each order only adds its own ingredients, so plates leave fast."],
  punch: "Cook the base once; serve every order quickly."},
 why: {paras: ["Users judge speed by when text starts appearing (time to first token) and how fast it flows (throughput). Long contexts raise both latency and cost, because attention work grows quickly with sequence length."]},
 steps: ["Measure TTFT and tokens/second per call.", "Keep stable content (system prompt, tool schemas, long docs) at the start of the prompt.", "Put changing content (user question) last.", "Enable provider prompt caching where available.", "Stream output so users see progress.", "Trim unnecessary context."],
 uses: [
  {t: "Chatbot with a long system prompt", rows: [["Effect", "Cached prefix: faster first token, lower input cost"]]},
  {t: "Agent with many tools", rows: [["Effect", "Tool definitions cached across steps"]]},
  {t: "Q&A over one long contract", rows: [["Effect", "Contract cached; each question is cheap"]]}],
 tools: "Provider prompt caching (OpenAI, Anthropic, Google), streaming APIs, latency metrics in traces.",
 helps: ["Repeated long prefixes", "Interactive chat UX", "Agents with big tool lists"],
 hurts: ["Prompts whose start changes every call (cache misses)", "Very short prompts (little to gain)"],
 oneliner: "Perceived latency is time to first token plus throughput; long prompts slow prefill, so I keep stable prefixes first for provider prompt caching, which reuses the KV cache to cut cost and first-token latency, and I stream outputs.",
 hook: "Base gravy once, orders fast."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "ai-product-lifecycle": {
  alt: "A restaurant loop: decide who it's for, tasting stall, small counter open, order logs and complaints, fix the recipes, then round again.",
  key: [["Decide who it's for", "problem + north-star metric"], ["Tasting stall", "quick prototype"], ["Small counter, logs, CCTV", "PoC to users + instrumentation"], ["Read complaints, fix recipes", "evaluate traces, improve, ship again"]],
  draw: I => [
   ...[["Plan + metric", 300, 30], ["Tasting stall", 500, 120], ["Small counter + logs", 300, 210], ["Fix failing recipes", 100, 120]].map(([t, x, y], i) => [I.box(x - 86, y - 6, 172, 52, null, {accent: i === 2}), I.text(x, y + 20, t, {size: 14, weight: 600})]),
   I.arrow(390, 50, 470, 108, {accent: true}), I.arrow(480, 172, 392, 222, {accent: true}), I.arrow(210, 222, 120, 172, {accent: true}), I.arrow(130, 108, 210, 50, {accent: true}),
   I.text(300, 132, "repeat", {size: 15, cls: "t soft"}),
   I.tag(300, 284, "evaluation-driven development", {w: 230})
  ]},
 "hierarchy-of-needs": {
  alt: "A building with floors: foundation labelled tracing and evals, then data, then guardrails and structured outputs, then protocols, and a rooftop terrace labelled multi-agent.",
  key: [["Foundation", "observability + evaluation"], ["Middle floors", "data/retrieval, structured outputs, guardrails, protocols"], ["Rooftop terrace", "orchestration and multi-agent systems"]],
  draw: I => [
   ...[["Tracing + evals (foundation)", 520, true], ["Data + retrieval", 460], ["Structured outputs + guardrails", 400], ["Protocols: MCP, A2A", 340], ["Multi-agent terrace", 280]].map(([t, w, on], i) => [`<rect x="${300 - w / 2}" y="${226 - i * 44}" width="${w}" height="40" rx="6" class="${on ? "box-o" : i === 4 ? "box-d" : "box"}"/>`, I.text(300, 246 - i * 44, t, {size: 14, weight: 600})]),
   I.tag(300, 284, "build from the bottom up", {w: 190})
  ]},
 "naive-rag": {
  alt: "A student at an exam desk; a librarian hands over two pages from a big shelf, and the student writes the answer from them.",
  key: [["Big shelf", "the knowledge base / vector DB"], ["Librarian picking pages", "retrieval: top-k similar chunks"], ["Student writing from the pages", "generation grounded in context"]],
  draw: I => [
   I.box(18, 30, 150, 220, "Library"), ...Array.from({length: 12}, (_, k) => `<rect x="${32 + (k % 4) * 32}" y="${66 + Math.floor(k / 4) * 56}" width="24" height="44" rx="3" class="${k === 5 || k === 10 ? "f-orange" : "box-d"}"/>`),
   I.person(240, 150, {c: "orange", label: "Librarian"}), I.arrow(172, 140, 206, 140, {accent: true}),
   I.doc(290, 100, {w: 46, h: 60, hl: true}), I.doc(312, 116, {w: 46, h: 60, hl: true}),
   I.arrow(366, 140, 420, 140, {accent: true}),
   I.person(470, 150, {c: "sky", label: "Student = LLM"}), I.bubble(420, 30, 160, 50, ["answers from", "these pages"], {size: 13}),
   I.tag(150, 286, "retrieve top-k", {w: 120}), I.tag(450, 286, "generate, grounded", {w: 150})
  ]},
 "vector-index": {
  alt: "Three levels narrowing down: a highway sign, a colony board, a lane, ending at the right house door.",
  key: [["Highway sign", "top HNSW layer: few long-distance links"], ["Colony board, lane", "lower layers: denser, shorter links"], ["The right door", "the nearest neighbour vector"], ["Knocking on every door", "flat (brute-force) search"]],
  draw: I => [
   ...[["Highway sign", 60], ["Colony board", 130], ["Lane", 200]].map(([t, y], i) => [`<path d="M40 ${y} H${560 - i * 120}" class="${i === 0 ? "thick" : "ln"}"/>`, I.text(40, y - 12, t, {size: 13.5, anchor: "start", weight: 600}), `<circle cx="${560 - i * 120}" cy="${y}" r="8" class="f-orange"/>`]),
   I.arrow(560, 70, 450, 122, {accent: true}), I.arrow(440, 140, 330, 192, {accent: true}),
   `<rect x="300" y="222" width="60" height="50" rx="4" class="box-o"/>`, I.text(330, 284, "right door", {size: 12.5, weight: 600}),
   I.tag(480, 250, "HNSW: coarse → fine", {w: 160})
  ]},
 "llm-tracing": {
  alt: "A courier tracking timeline for one question: received, embedded, retrieved, prompted, generated, with the generation hop highlighted as slow.",
  key: [["The whole timeline", "one trace (one user question)"], ["Each hop", "a span: embed, retrieve, prompt, generate"], ["Highlighted slow hop", "where latency or errors come from"]],
  draw: I => [
   `<path d="M50 150 H550" class="thick"/>`,
   ...[["Question", "0.0s", 50], ["Embed", "0.2s", 175], ["Retrieve", "0.1s", 300], ["Prompt", "0.0s", 425], ["Generate", "1.6s", 550]].map(([h, t, x], i) => [`<circle cx="${x}" cy="150" r="12" class="${i === 4 ? "f-orange" : "f-sky"}"/>`, I.text(x, 112, h, {size: 14, weight: 600}), I.text(x, 186, t, {size: 13, cls: "t soft"})]),
   I.tag(300, 40, "trace = whole journey; span = each hop", {w: 280}),
   I.tag(520, 240, "slow step found", {w: 130})
  ]},
 "rag-evals": {
  alt: "A mock exam answer key with two checks: did the student open the right pages (tick) and is the written answer true to those pages (cross on one invented claim).",
  key: [["Right pages opened?", "retrieval metrics: precision, recall, MRR"], ["Answer true to the pages?", "faithfulness"], ["Answers the question asked?", "response relevancy"]],
  draw: I => [
   I.box(18, 30, 260, 210, "Check 1: right pages?"), I.text(40, 84, "needed: p.12, p.40", {size: 14, anchor: "start"}), I.text(40, 116, "opened: p.12, p.40, p.7", {size: 14, anchor: "start"}), I.text(40, 160, "recall 2/2 ✓", {size: 14, anchor: "start", weight: 600}), I.text(40, 190, "precision 2/3", {size: 14, anchor: "start", weight: 600}),
   I.box(322, 30, 260, 210, "Check 2: true answer?", {accent: true}), I.text(342, 84, "\"40h battery\" (p.12)", {size: 14, anchor: "start"}), I.tick(548, 80), I.text(342, 122, "\"waterproof\" (nowhere)", {size: 14, anchor: "start"}), I.cross(548, 118), I.text(342, 170, "faithfulness 1/2", {size: 14, anchor: "start", weight: 600}),
   I.tag(148, 272, "retrieval", {w: 100, soft: true}), I.tag(452, 272, "generation", {w: 110})
  ]},
 "north-star-metric": {
  alt: "A trophy at the top labelled north-star metric, fed by three practice stats: strike rate, catches, economy rate, labelled input metrics.",
  key: [["Trophy", "north-star business metric"], ["Practice stats", "input metrics the system can move"], ["Camp targets", "OKRs"]],
  draw: I => [
   I.trophy(300, 70), I.text(300, 130, "North star: support load −80%", {size: 15, weight: 700}),
   ...[["Escalation rate ↓", 100], ["Intent accuracy ≥ 80%", 300], ["Latency < 1.5 s", 500]].map(([t, x]) => [I.box(x - 90, 190, 180, 50, null), I.text(x, 215, t, {size: 13.5, weight: 600}), I.arrow(x, 186, 300 + (x - 300) * 0.3, 146, {accent: true})]),
   I.tag(300, 278, "input metrics → OKRs", {w: 180})
  ]},
 "ttft-kv-cache": {
  alt: "A dhaba: a big pot of base gravy made once in the morning, and quick orders that only add paneer, dal or chicken.",
  key: [["Base gravy made once", "the cached prompt prefix (KV cache)"], ["Adding each order's ingredient", "the new part of the prompt"], ["Plates leave fast", "short time to first token, lower cost"]],
  draw: I => [
   I.pot(130, 160), I.text(130, 210, "base gravy, cooked once", {size: 13, cls: "t soft"}), I.tag(130, 248, "cached prefix", {w: 120}),
   ...[["+ paneer", 70], ["+ dal", 150], ["+ chicken", 230]].map(([t, y]) => [I.arrow(184, 150, 316, y, {accent: true}), I.box(320, y - 24, 130, 48, null), I.text(385, y, t, {size: 15, weight: 600})]),
   I.text(520, 120, ["first plate", "out fast"], {size: 14, weight: 600}),
   I.tag(520, 180, "low TTFT", {w: 100})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
