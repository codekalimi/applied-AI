window.CONCEPTS = [
{
 id: "ingestion-pipeline", emoji: "🚚", name: "Production ingestion: retries, idempotency, DLQ, checkpoints",
 lead: "The pipeline that loads data into your RAG system should behave like real data engineering: parse consistently, retry failures, never create duplicates on reruns, park broken items in a dead-letter queue, and resume from a checkpoint after a crash.",
 analogy: {emoji: "🏪", title: "a ration shop's stock register", paras: [
  "Sacks arrive from many trucks. The clerk checks each one before shelving, never enters the same delivery twice, keeps torn sacks in a separate corner to inspect later, and notes the last truck processed so a power cut doesn't mean recounting everything."],
  punch: "Check, don't double-count, set aside the broken, remember where you stopped."},
 why: {paras: ["A RAG system is only as good as its knowledge base. Duplicates, junk and silently missing documents all lower retrieval quality, and crashes halfway through big loads are normal."]},
 steps: ["Parse every source into one format with metadata.", "Retry transient failures with exponential backoff.", "Use stable IDs or content hashes; upsert.", "Send items that still fail to a DLQ with the error.", "Save checkpoints of progress.", "Clean, chunk, embed, index; then re-run retrieval evals."],
 uses: [
  {t: "Nightly catalogue sync", rows: [["Pattern", "Batch job, hash-based upserts, DLQ report in Slack"]]},
  {t: "Price and stock updates", rows: [["Pattern", "Streaming (Kafka) updates to payloads"]]},
  {t: "Document portal", rows: [["Pattern", "PDF parsing with OCR fallback; failures to DLQ"]]}],
 tools: "Airflow, AWS Glue, Prefect (batch); Kafka, Kinesis (streaming); unstructured/OCR tools for PDFs.",
 helps: ["Large or frequently updated data", "Messy sources (HTML, PDFs)", "Reliable reruns"],
 hurts: ["Over-engineering a one-time load of 50 items", "Ignoring the DLQ once it exists"],
 oneliner: "I build ingestion like a data pipeline: consistent parsing, retries with backoff, idempotent upserts by content hash, a dead-letter queue and checkpoints, followed by a retrieval eval, because RAG quality is capped by the knowledge base.",
 hook: "Check, don't double-count, set aside, remember."
},
{
 id: "structured-outputs-instructor", emoji: "🧾", name: "Structured outputs with Pydantic and Instructor",
 lead: "Instead of hoping the LLM returns clean JSON, you define the shape with a Pydantic model and use the provider's structured-output mode or the Instructor library, which validates the response and retries with the error if it doesn't fit.",
 analogy: {emoji: "🏦", title: "a bank deposit slip", paras: [
  "A letter asking to 'put some money in my account ending 42' makes the clerk guess. A slip with boxes for account number, amount and date can be processed without guessing, and is rejected immediately if a box is empty."],
  punch: "Boxes, not letters."},
 why: {paras: ["Downstream code needs fields. Nine good JSON answers out of ten still means a broken pipeline one time in ten. A schema makes the output a contract you can test."]},
 steps: ["Define a Pydantic model with typed fields and clear descriptions.", "Call the model through structured-output mode or Instructor with response_model.", "Validate (types, required fields, custom validators).", "Retry with the validation error, a limited number of times.", "Validate business rules too (e.g. IDs exist)."],
 uses: [
  {t: "RAG with references", rows: [["Schema", "answer + references[{id, description}] → product cards"]]},
  {t: "Intent routing", rows: [["Schema", "{intent: enum, confidence: float}"]]},
  {t: "Extraction", rows: [["Schema", "{vendor, amount, currency, date}"]]}],
 tools: "Pydantic, Instructor, OpenAI structured outputs / function calling, LangChain output parsers.",
 helps: ["Anything a program consumes", "UI rendering from model output", "Agents choosing actions"],
 hurts: ["Over-complex schemas the model struggles with", "Assuming valid JSON means correct values"],
 oneliner: "I define outputs as Pydantic schemas and enforce them with provider structured-output modes or Instructor, which validates and retries on errors, then I validate business rules like referenced IDs existing.",
 hook: "Boxes, not letters."
},
{
 id: "chunking-strategies", emoji: "🍕", name: "Chunking strategies: fixed, structural, semantic",
 lead: "Splitting documents into pieces for embedding. Fixed-size chunks (with overlap) are simple; structural chunks follow headings and paragraphs; semantic chunks split where the meaning changes. Each chunk must fit the embedding model and make sense alone.",
 analogy: {emoji: "🍕", title: "cutting a pizza", paras: [
  "Two huge pieces and nobody can take just what they want; a hundred crumbs and no piece has enough topping. Cutting along where the toppings are gives slices that each make sense."],
  punch: "Slices, not halves or crumbs."},
 why: {compare: {head: ["Strategy", "How", "Watch out"], rows: [["Fixed + overlap", "Every N tokens", "Cuts mid-idea"], ["Structural / recursive", "Headings → paragraphs → sentences", "Needs clean structure"], ["Semantic", "Split where similarity drops", "Embeds every sentence"]]}},
 steps: ["Start with fixed-size chunks and overlap as a baseline.", "Measure recall on your eval set.", "Try structural splitting for well-formatted documents.", "Try semantic splitting for long, flowing text.", "Keep payload metadata (source, section) with each chunk.", "Pick the winner by metrics, not taste."],
 uses: [
  {t: "Product manuals", rows: [["Choice", "Structural by section headings"]]},
  {t: "Meeting transcripts", rows: [["Choice", "Semantic, by topic shifts"]]},
  {t: "Short product listings", rows: [["Choice", "One listing = one chunk"]]}],
 tools: "LangChain / LlamaIndex text splitters (recursive, semantic), custom Markdown/HTML parsers.",
 helps: ["Long documents", "Mixed-topic content"],
 hurts: ["Tiny chunks without context", "Huge chunks that average topics", "Tuning without evals"],
 oneliner: "I start with fixed-size chunks with overlap, then move to structural or semantic chunking if recall demands it, keeping chunks within the embedding limit and self-contained, and I choose by retrieval metrics.",
 hook: "Slices, not halves or crumbs."
},
{
 id: "contextual-retrieval", emoji: "🏷️", name: "Contextual embeddings (contextual retrieval) and late chunking",
 lead: "Chunks often lose meaning when cut out of their document. Contextual retrieval asks an LLM to write a short sentence situating each chunk in its document and prepends it before embedding. Late chunking embeds the whole document first and then splits the embeddings.",
 analogy: {emoji: "📄", title: "labelling photocopied pages", paras: [
  "A loose photocopy saying 'fee: ₹5,000' is useless. Stamp the top with 'Delhi Public School, Class 9, 2025 admission brochure' and anyone searching for it finds it."],
  punch: "Stamp every page with where it came from."},
 why: {paras: ["Questions mention context the chunk itself lacks (which product, which year, which policy). Adding that context makes isolated chunks retrievable by both vector and keyword search."]},
 steps: ["Chunk the document.", "For each chunk, prompt an LLM with the full document + chunk to write 1–2 situating sentences.", "Prepend that context to the chunk.", "Embed and also BM25-index the combined text.", "Use prompt caching for the document to cut cost.", "Measure recall on long-document questions."],
 uses: [
  {t: "Policy documents", rows: [["Context", "\"From the 2025 travel policy, section on international trips:\""]]},
  {t: "Financial reports", rows: [["Context", "\"From ACME's Q2 2025 report, revenue section:\""]]},
  {t: "Course syllabi", rows: [["Context", "\"From the SwirlAI bootcamp July cohort syllabus:\""]]}],
 tools: "Any LLM with prompt caching; long-context embedding models for late chunking.",
 helps: ["Long documents with many similar sections", "Questions that reference document-level facts"],
 hurts: ["Short self-contained items (no gain)", "Huge corpora without caching (costly)"],
 oneliner: "Contextual retrieval prepends an LLM-generated description of where each chunk sits in its document before embedding and BM25 indexing, which makes isolated chunks retrievable; late chunking gets a similar effect by embedding the full document before splitting.",
 hook: "Stamp every page."
},
{
 id: "hybrid-rrf", emoji: "🔀", name: "Hybrid search with Reciprocal Rank Fusion",
 lead: "Run keyword search (BM25) and vector search side by side, then merge the two ranked lists. RRF merges by rank: each list gives a document 1/(k + rank), and the scores are added.",
 analogy: {emoji: "🗳️", title: "two judges at a dance contest", paras: [
  "One judge watches technique (exact steps), the other watches expression (meaning). Instead of comparing their different scoring scales, you add up positions: a dancer both judges rank near the top wins, and a dancer one judge loves still gets noticed."],
  punch: "Add up the rankings, not the raw scores."},
 why: {compare: {head: ["Search", "Good at", "Misses"], rows: [["BM25 (keyword)", "Model numbers, names, rare terms", "Synonyms, paraphrases"], ["Dense (vector)", "Meaning, synonyms", "Exact rare tokens"], ["Hybrid + RRF", "Both", "Costs a second search"]]}},
 steps: ["Index text for both BM25 and dense vectors.", "Run both searches (e.g. top 20 each).", "Fuse with RRF: score = Σ 1/(60 + rank), optionally weighted.", "Take the top k (or pass to a re-ranker).", "Evaluate recall per query type."],
 uses: [
  {t: "E-commerce", rows: [["Query", "\"Sony WH-1000XM5 case\""]]},
  {t: "Legal or medical search", rows: [["Query", "Exact clause numbers + meaning"]]},
  {t: "Code search", rows: [["Query", "Function names + intent"]]}],
 tools: "Qdrant (prefetch + RrfQuery, as in the course), Elasticsearch/OpenSearch, Weaviate, Pinecone hybrid.",
 helps: ["Queries mixing concepts and identifiers", "Jargon-heavy domains"],
 hurts: ["Tight latency budgets without a single-engine hybrid", "Weights tuned on averages only"],
 oneliner: "Hybrid search runs BM25 and dense retrieval in parallel and fuses them with Reciprocal Rank Fusion, summing 1/(k+rank) per list, so exact identifiers and semantic matches both surface without normalising incompatible scores.",
 hook: "Add up the rankings."
},
{
 id: "cross-encoder-rerank", emoji: "🥇", name: "Re-ranking with cross-encoders",
 lead: "After fast retrieval returns a few dozen candidates, a slower but smarter model reads the query and each candidate together and scores relevance, so the best items move to the top before they reach the prompt.",
 analogy: {emoji: "👔", title: "shortlisting for a job", paras: [
  "HR screens 500 CVs quickly with keywords. Only the top 20 get a proper interview with the hiring manager, who reads each one carefully. Nobody interviews all 500."],
  punch: "Screen fast, interview the shortlist."},
 why: {compare: {head: ["Re-ranker", "Accuracy", "Speed"], rows: [["Bi-encoder", "Good", "Fast (precomputed)"], ["Cross-encoder", "Best", "Slower per candidate"], ["LLM scoring", "Flexible", "Slowest, priciest"]]}},
 steps: ["Retrieve N candidates (e.g. 20–50) with hybrid search.", "Send query + candidates to the re-ranker.", "Keep the top k by relevance score.", "Optionally apply business boosts.", "Measure MRR/precision gain vs added latency; tune N."],
 uses: [
  {t: "Shopping assistant", rows: [["Effect", "Best-matching product moves from #4 to #1"]]},
  {t: "Support search", rows: [["Effect", "Exact troubleshooting article ranked first"]]},
  {t: "Legal research", rows: [["Effect", "Relevant precedent above keyword-only matches"]]}],
 tools: "Cohere Rerank (course), open cross-encoders (BGE reranker, ms-marco MiniLM), LLM-as-reranker.",
 helps: ["Right items retrieved but ordered badly", "Small top-k prompts"],
 hurts: ["Tight latency budgets with large N", "Low recall (re-ranking can't add missing items)"],
 oneliner: "I retrieve wide with hybrid search, then re-rank the top 20–50 with a cross-encoder that reads query and document jointly, keeping the smallest candidate count that preserves the MRR gain within the latency budget.",
 hook: "Screen fast, interview the shortlist."
},
{
 id: "prompt-management", emoji: "🗂️", name: "Prompt management: templates, YAML and registries",
 lead: "Treat prompts like code: write them as templates with variables (Jinja2), keep them in files with metadata (YAML) or a central registry, version them, and tag traces with the prompt version so you can compare results.",
 analogy: {emoji: "📒", title: "a restaurant chain's recipe book", paras: [
  "Every outlet cooks from the same numbered recipe card, not from memory. When the head chef changes the masala ratio, the card gets a new version number, and complaints can be traced to the version that was served."],
  punch: "Numbered recipe cards, not memory."},
 why: {paras: ["Prompts change often and silently break quality. Keeping them outside code with versions makes changes reviewable, comparable in traces and reversible."]},
 steps: ["Move prompt text out of code into templates.", "Use variables, loops and conditions (Jinja2).", "Store with metadata: name, version, description, author.", "Load by name at runtime (file or registry).", "Tag every trace with the prompt version.", "Run evals before promoting a new version."],
 uses: [
  {t: "RAG generation prompt", rows: [["Where", "prompts/retrieval_generation.yaml (course)"]]},
  {t: "Multi-language assistant", rows: [["Template", "{% if user_language == 'German' %} … {% endif %}"]]},
  {t: "A/B testing prompts", rows: [["Method", "Two registry versions, compared in traces"]]}],
 tools: "Jinja2, YAML, LangSmith prompt hub (course), Langfuse prompts, PromptLayer.",
 helps: ["Teams editing prompts", "Comparing versions", "Rollbacks"],
 hurts: ["Registry without evals (fast bad changes)", "Over-templated prompts nobody can read"],
 oneliner: "I manage prompts as versioned templates (Jinja2 in YAML or a registry), load them by name, tag traces with the version and gate new versions on evals, so prompt changes are reviewable and reversible.",
 hook: "Numbered recipe cards."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "ingestion-pipeline": {
  alt: "Trucks unload sacks at a ration shop; the clerk checks each, skips a duplicate delivery, puts a torn sack in a separate corner, and writes the last truck number in a register.",
  key: [["Checking each sack", "parse + validate"], ["Skipping the duplicate", "idempotent upsert (content hash)"], ["Torn-sack corner", "dead-letter queue"], ["Last truck noted", "checkpoint"]],
  draw: I => [
   ...[0, 1, 2].map(i => [`<rect x="${20}" y="${40 + i * 70}" width="90" height="46" rx="6" class="box"/>`, I.text(65, 63 + i * 70, "truck " + (i + 1), {size: 13})]),
   I.arrow(114, 130, 176, 130, {accent: true}),
   I.person(220, 140, {c: "orange", label: "Clerk"}),
   I.box(290, 24, 150, 60, null), I.text(365, 54, "✓ shelved", {size: 14, weight: 600}),
   I.box(290, 100, 150, 60, null), I.text(365, 130, "duplicate: skip", {size: 14}),
   I.box(290, 176, 150, 60, null, {accent: true}), I.text(365, 206, "torn → DLQ", {size: 14, weight: 600}),
   I.arrow(254, 120, 286, 56), I.arrow(254, 136, 286, 130), I.arrow(254, 152, 286, 204, {accent: true}),
   I.box(470, 70, 112, 110, "Register"), I.text(526, 132, "last: truck 3", {size: 12.5}),
   I.tag(300, 278, "retry · idempotent · DLQ · checkpoint", {w: 290})
  ]},
 "structured-outputs-instructor": {
  alt: "Left: a vague handwritten letter (cross). Right: a deposit slip with boxes for answer and product IDs, checked by a clerk (tick).",
  key: [["Vague letter", "free-text LLM output"], ["Slip with boxes", "Pydantic schema"], ["Clerk rejecting empty boxes", "validation + retry (Instructor)"]],
  draw: I => [
   I.box(18, 30, 250, 200, "Free text"), I.text(143, 110, ["\"Sure! Here are some", "earbuds, maybe the", "Sony ones...\""], {size: 14, lh: 20}), I.cross(143, 196),
   I.box(300, 30, 282, 200, "Schema = slip", {accent: true}),
   ...[["answer", "\"Two options…\""], ["references[0].id", "B0C4NJPN4Q"], ["references[1].id", "B0BX7K9Z2L"]].map(([k, v], i) => [I.text(316, 80 + i * 44, k, {size: 12.5, anchor: "start", cls: "t soft"}), `<rect x="440" y="${66 + i * 44}" width="126" height="28" rx="6" class="box"/>`, I.text(503, 80 + i * 44, v, {size: 12, weight: 600})]),
   I.tick(441, 206),
   I.tag(143, 266, "code has to guess", {w: 150, soft: true}), I.tag(441, 266, "validated, typed, retried", {w: 200})
  ]},
 "chunking-strategies": {
  alt: "Three pizzas: cut in two halves (too big), cut into crumbs (too small), cut into sensible slices along the toppings (just right).",
  key: [["Two halves", "chunks too large: topics averaged"], ["Crumbs", "chunks too small: no context"], ["Sensible slices", "structural or semantic chunks"]],
  draw: I => [
   ...[100, 300, 500].map(x => `<circle cx="${x}" cy="120" r="62" class="f-orange"/><circle cx="${x}" cy="120" r="52" class="box-o"/>`),
   `<path d="M100 58 V182" class="thick"/>`,
   ...Array.from({length: 24}, (_, k) => `<circle cx="${262 + (k % 6) * 15}" cy="${92 + Math.floor(k / 6) * 18}" r="4" class="f-orange"/>`),
   ...[0, 60, 120].map(a => `<path d="M${500 - 62 * Math.cos(a * Math.PI / 180)} ${120 - 62 * Math.sin(a * Math.PI / 180)} L${500 + 62 * Math.cos(a * Math.PI / 180)} ${120 + 62 * Math.sin(a * Math.PI / 180)}" class="thick"/>`),
   I.text(100, 210, "too big", {size: 14, weight: 600}), I.cross(100, 240), I.text(300, 210, "too small", {size: 14, weight: 600}), I.cross(300, 240), I.text(500, 210, "sensible slices", {size: 14, weight: 600}), I.tick(500, 240),
   I.tag(300, 282, "chunk size decides what retrieval can find", {w: 300})
  ]},
 "contextual-retrieval": {
  alt: "A loose photocopy reading 'fee: ₹5,000' gets a stamp on top saying 'DPS Class 9, 2025 admission brochure', and a search magnifier now finds it.",
  key: [["Loose photocopy", "a chunk without document context"], ["Stamp on top", "LLM-generated context prepended"], ["Magnifier finds it", "better recall in vector + BM25 search"]],
  draw: I => [
   I.doc(60, 70, {w: 110, h: 140}), I.text(115, 180, "\"fee: ₹5,000\"", {size: 13, weight: 600}), I.text(115, 236, "lost alone", {size: 13, cls: "t soft"}),
   I.arrow(190, 140, 250, 140, {accent: true}), I.text(220, 118, "stamp", {size: 13, cls: "t soft"}),
   I.box(260, 40, 200, 200, null, {accent: true}),
   `<rect x="272" y="54" width="176" height="56" rx="6" class="f-orange"/>`, I.text(360, 74, "DPS · Class 9 ·", {size: 12.5, cls: "t on-o", weight: 700}), I.text(360, 94, "2025 admissions", {size: 12.5, cls: "t on-o", weight: 700}),
   I.text(360, 150, "\"fee: ₹5,000\"", {size: 13, weight: 600}),
   I.lens(530, 130), I.text(530, 200, "found", {size: 14, weight: 600}),
   I.tag(360, 274, "context + chunk, then embed", {w: 220})
  ]},
 "hybrid-rrf": {
  alt: "Two judges score dancers on different scales; their rankings are added together, and the dancer ranked high by both wins.",
  key: [["Technique judge", "BM25 keyword ranking"], ["Expression judge", "dense vector ranking"], ["Adding positions", "Reciprocal Rank Fusion"], ["Winner ranked high by both", "top fused result"]],
  draw: I => [
   I.person(80, 90, {c: "sky", label: "BM25 judge"}), I.person(520, 90, {c: "sky", label: "Vector judge"}),
   I.box(20, 160, 160, 100, null), ...["1. Sony XM5", "2. XM5 case", "3. Sony buds"].map((t, i) => I.text(36, 186 + i * 26, t, {size: 13, anchor: "start"})),
   I.box(420, 160, 160, 100, null), ...["1. Sony buds", "2. JBL", "3. Sony XM5"].map((t, i) => I.text(436, 186 + i * 26, t, {size: 13, anchor: "start"})),
   I.arrow(184, 210, 236, 190, {accent: true}), I.arrow(416, 210, 364, 190, {accent: true}),
   I.box(240, 140, 120, 90, "RRF", {accent: true}), I.text(300, 196, "1/(60+rank)", {size: 12.5}),
   I.trophy(300, 50), I.text(300, 112, "Sony XM5 / buds", {size: 13, weight: 600}),
   I.tag(300, 276, "add rankings, not raw scores", {w: 220})
  ]},
 "cross-encoder-rerank": {
  alt: "A funnel: 500 CVs screened quickly by keywords to 20, then a hiring manager interviews the 20 and picks the top 5.",
  key: [["Quick keyword screen", "fast retrieval (hybrid) over everything"], ["Shortlist of 20", "candidates sent to the re-ranker"], ["Manager's careful interview", "cross-encoder reading query + document together"], ["Top 5", "final context for the prompt"]],
  draw: I => [
   `<path d="M40 40 H560 L420 140 H180 Z" class="box"/>`, I.text(300, 72, "500 CVs → keyword screen (fast)", {size: 14, weight: 600}), I.text(300, 112, "shortlist: 20", {size: 13, cls: "t soft"}),
   `<path d="M180 150 H420 L360 230 H240 Z" class="box-o"/>`, I.text(300, 182, "careful interview", {size: 14, weight: 600}), I.text(300, 210, "top 5", {size: 13}),
   I.person(500, 200, {c: "orange", label: "Manager = re-ranker"}),
   I.tag(150, 270, "retrieve wide", {w: 120, soft: true}), I.tag(300, 270, "re-rank narrow", {w: 130})
  ]},
 "prompt-management": {
  alt: "A recipe book with numbered recipe cards v6 and v7; an outlet cooks from v7 and a complaint traces back to the version number.",
  key: [["Numbered recipe cards", "versioned prompt templates (YAML/registry)"], ["Outlet cooking from v7", "the app loading a prompt by name"], ["Complaint traced to v7", "traces tagged with prompt version"]],
  draw: I => [
   I.box(20, 40, 200, 200, "Recipe book"), `<rect x="40" y="86" width="160" height="56" rx="6" class="box-d"/>`, I.text(120, 114, "Biryani v6", {size: 14}), `<rect x="40" y="156" width="160" height="56" rx="6" class="box-o"/>`, I.text(120, 184, "Biryani v7", {size: 14, weight: 700}),
   I.arrow(224, 184, 300, 160, {accent: true}),
   I.box(304, 100, 140, 100, "Outlet"), I.text(374, 160, "cooks v7", {size: 13}),
   I.arrow(448, 150, 492, 150),
   I.box(496, 100, 90, 100, null), I.text(541, 140, "trace:", {size: 12.5, cls: "t soft"}), I.text(541, 164, "prompt v7", {size: 12.5, weight: 600}),
   I.tag(300, 270, "version · load by name · tag traces", {w: 260})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
