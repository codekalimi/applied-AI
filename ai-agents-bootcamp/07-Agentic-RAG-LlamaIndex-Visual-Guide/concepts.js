window.CONCEPTS = [
{
 id: "embeddings", emoji: "🧭", name: "Embeddings",
 lead: "An embedding turns text into a list of numbers that captures its meaning. Texts with similar meaning get similar numbers, so a computer can find \"related\" text even when the words differ.",
 analogy: {emoji: "🗺️", title: "pins on a map of meanings", paras: [
  "Imagine a huge map where every sentence is a pin. \"Refund my money\" and \"I want my cash back\" are pinned next to each other; \"cricket score\" is far away.",
  "Finding similar text = finding nearby pins."],
  punch: "An embedding is a sentence's location on the map of meaning."},
 why: {paras: ["It's how search understands meaning instead of exact words, the foundation of RAG and semantic caching."], bullets: ["\"money back\" finds \"refund policy\"", "Works across phrasing and even languages", "Similarity measured with cosine similarity or dot product"]},
 steps: ["Pick an embedding model (e.g. OpenAI `text-embedding-ada-002`: 1,536 numbers per text).", "Embed every document chunk once and store the vectors.", "Embed the user's question with the same model.", "Find the stored vectors closest to the question vector.", "Use those chunks."],
 uses: [
  {t: "Document search", rows: [["Use", "Find report pages about \"AI risks\""]]},
  {t: "Duplicate detection", rows: [["Use", "Spot the same complaint written differently"]]},
  {t: "Recommendations", rows: [["Use", "\"Customers who read this also liked…\""]]}],
 tools: "Choose models via the MTEB leaderboard; bigger dimensions aren't automatically better.",
 helps: ["Meaning-based search", "Paraphrases and casual language", "Clustering and recommendations"],
 hurts: ["Exact codes, IDs and names (use keyword search too)", "Mixing vectors from different embedding models", "Assuming similar = correct"],
 oneliner: "Embeddings map text to dense vectors where semantic similarity becomes geometric closeness, measured with cosine similarity. They power semantic search, RAG and caching; I pick models from benchmarks like MTEB, keep one model per index, and pair them with keyword search for exact terms.",
 hook: "A pin on the map of meaning: similar sentences sit close together."
},
{
 id: "rag", emoji: "📚", name: "RAG (Retrieval-Augmented Generation)",
 lead: "RAG finds the most relevant pieces of your documents for a question and pastes them into the prompt, so the LLM answers from your data instead of from memory.",
 analogy: {emoji: "📖", title: "an open-book exam with a helpful librarian", paras: [
  "Closed-book exam: you answer from memory and sometimes make things up.",
  "Bringing the whole library into the exam hall: you can't find the right page in time.",
  "RAG: a librarian hands you the 2–3 most relevant pages for each question."],
  punch: "RAG is the librarian who hands you the right pages."},
 why: {paras: ["You can't fit 50 documents into the prompt, and the model doesn't know your private data. RAG grounds answers in real text, reducing hallucination; that's why it's called grounded generation."]},
 steps: ["Load documents.", "Split into chunks.", "Embed chunks and build a vector index.", "Embed the question; retrieve the top-k similar chunks.", "Add the chunks' text to the prompt; the LLM answers from them."],
 stepsNote: "The LLM reads the chunks' text; embeddings are only used to find them.",
 uses: [
  {t: "Company policy bot", rows: [["Docs", "HR and IT policies"], ["Question", "\"How many casual leaves do I get?\""]]},
  {t: "Report Q&A", rows: [["Docs", "McKinsey State of AI report"], ["Question", "\"Who is Lareina Yee?\""]]},
  {t: "Product support", rows: [["Docs", "Manuals and FAQs"], ["Question", "\"How do I reset the router?\""]]}],
 helps: ["Private or changing knowledge", "Answers that need citations", "Too much content for one prompt"],
 hurts: ["Bad chunking or parsing → wrong chunks → wrong answers", "Questions needing several retrievals or tools (use agentic RAG)", "Structured data in databases (use text-to-SQL)"],
 oneliner: "RAG embeds document chunks into a vector index, retrieves the chunks most similar to a question and adds their text to the prompt so the LLM answers grounded in that context. It handles private and changing knowledge with citations; quality depends mostly on parsing, chunking and retrieval.",
 hook: "The librarian who hands you the right 3 pages in an open-book exam."
},
{
 id: "chunking", emoji: "✂️", name: "Chunking",
 lead: "Chunking is splitting documents into smaller pieces before embedding them. Each chunk becomes one searchable unit, so chunk size decides what can be found.",
 analogy: {emoji: "🍕", title: "cutting a pizza", paras: [
  "Cut it into 2 huge pieces and nobody can take just the slice they want. Cut it into 100 crumbs and no piece has enough topping to taste.",
  "Cut it into sensible slices."],
  punch: "Chunking: slices, not halves and not crumbs."},
 why: {compare: {head: ["Chunk size", "Good", "Bad"], rows: [["Large (a page)", "Lots of context", "Key fact diluted; noisy retrieval"], ["Small (a sentence)", "Precise matches", "Missing surrounding context"], ["Medium (paragraphs, ~256–1,024 tokens)", "Usually a good balance", "Still needs testing"]]}},
 steps: ["Parse documents cleanly (tables, headings).", "Split by structure: headings, paragraphs, sentences (e.g. `SentenceSplitter(chunk_size=1024)`).", "Add small overlaps so facts aren't cut in half.", "Attach metadata: source, page, section.", "Test retrieval on real questions; adjust."],
 uses: [
  {t: "Legal contracts", rows: [["Chunk by", "Clause"]]},
  {t: "Code docs", rows: [["Chunk by", "Function or section"]]},
  {t: "Research reports", rows: [["Chunk by", "Paragraph with section heading"]]}],
 helps: ["Improving retrieval precision", "Long documents", "Mixed content types"],
 hurts: ["One size for all document types", "Cutting tables or lists in the middle", "Never measuring retrieval quality"],
 oneliner: "Chunking splits documents into retrievable units; the size and boundaries trade precision against context. I chunk along document structure with small overlaps and metadata, and tune size by measuring retrieval recall on real questions.",
 hook: "Cut the pizza into slices, not halves and not crumbs."
},
{
 id: "agentic-rag", emoji: "🔁", name: "Agentic RAG",
 lead: "Agentic RAG makes the document search one tool inside an agent loop. The agent can search again, pick between sources (your docs, the web, arXiv), and check whether its answer is good enough before replying.",
 analogy: {emoji: "🕵️", title: "a researcher vs a vending machine", paras: [
  "Plain RAG is a vending machine: one question in, one answer out. If the snack is wrong, tough luck.",
  "Agentic RAG is a researcher: checks the library, goes online if needed, double-checks, and comes back when satisfied."],
  punch: "Plain RAG retrieves once; agentic RAG keeps researching until it's satisfied."},
 why: {compare: {head: ["", "Plain RAG", "Agentic RAG"], rows: [["Retrieval", "Once", "As many times as needed"], ["Sources", "One index", "Index + web + APIs"], ["Self-check", "No", "Yes (loop)"], ["Cost", "Low", "Higher"]]}},
 steps: ["Wrap the query engine as a tool with a clear description.", "Add other tools (web search, arXiv, APIs).", "Give the agent a detailed system prompt: which tool when.", "The agent loops: retrieve, read, decide if more is needed.", "Answers when satisfied, citing sources."],
 uses: [
  {t: "Research assistant", rows: [["Tools", "Report + Brave search + arXiv"]]},
  {t: "Support bot", rows: [["Tools", "Help docs + order API"]]},
  {t: "Travel guide", rows: [["Tools", "Old guidebook + web search for what's open now"]]}],
 helps: ["Multi-part or complex questions", "Several knowledge sources", "Need for up-to-date checks"],
 hurts: ["Simple FAQs (plain RAG is cheaper and faster)", "No step limits", "Weak prompts leading to wrong tool choices"],
 oneliner: "Agentic RAG turns retrieval into one tool within an agent's reasoning loop, so the agent decides when and what to retrieve, can query multiple sources including the web or APIs, and iterates until the answer is sufficient. It handles complex questions better than single-pass RAG, at higher cost and latency.",
 hook: "A vending machine vs a researcher who keeps digging."
},
{
 id: "router", emoji: "🚦", name: "Router query engine",
 lead: "A router reads the question and decides which engine should answer it: for example a summary engine for \"summarise the report\" and a vector engine for \"what percentage of companies…\".",
 analogy: {emoji: "🏥", title: "a hospital reception desk", paras: [
  "Reception asks what's wrong and sends you to the right department: general check-up, orthopaedics, or emergency."],
  punch: "The router is the reception desk for questions."},
 why: {paras: ["Different questions need different retrieval: broad summaries need the whole document, specific facts need precise chunks. Routing gives each the right path."]},
 steps: ["Build engines: `SummaryIndex` (reads everything) and `VectorStoreIndex` (finds specific chunks).", "Wrap each as a tool with a clear description.", "`RouterQueryEngine` with an LLM selector picks one per question.", "Optionally wrap the router as a tool for an agent."],
 uses: [
  {t: "\"Summarise the key findings\"", rows: [["Route", "Summary engine"]]},
  {t: "\"What % track AI KPIs?\"", rows: [["Route", "Vector engine"]]},
  {t: "Support", rows: [["Route", "Billing docs vs technical docs index"]]}],
 helps: ["Mixed question types", "Several indexes or data sources", "Cost control (cheap path for simple questions)"],
 hurts: ["Misroutes from vague tool descriptions", "Extra LLM call for routing", "Too many routes"],
 oneliner: "A router query engine uses an LLM selector to send each query to the most suitable engine, such as a summary index for broad questions or a vector index for specific facts, based on the engines' descriptions. Good descriptions are essential to avoid misroutes.",
 hook: "The hospital reception desk: sends each question to the right department."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const pin = (x, y, on) => `<circle cx="${x}" cy="${y}" r="8" class="${on ? "f-orange" : "f-sky"}"/>`;
const pizza = (x, y) => `<circle cx="${x}" cy="${y}" r="62" class="f-orange"/><circle cx="${x}" cy="${y}" r="52" class="box-o"/>`;
const P = {
 "embeddings": {
  alt: "A map of meanings where every sentence is a pin: 'Refund my money' and 'I want my cash back' sit close together; 'cricket score' is far away.",
  key: [["Each pin", "an embedding: a list of numbers for one piece of text"], ["Pins close together", "similar meaning, even with different words"], ["Finding nearby pins", "similarity search (cosine similarity) in a vector database"]],
  draw: I => [
   I.box(18, 18, 564, 236, "Map of meanings"),
   `<ellipse cx="180" cy="140" rx="140" ry="70" class="box-o dash"/>`,
   pin(110, 120, true), I.text(124, 124, "\"Refund my money\"", {size: 13.5, anchor: "start"}),
   pin(120, 172, true), I.text(134, 176, "\"I want my cash back\"", {size: 13.5, anchor: "start"}),
   pin(470, 90), I.text(470, 70, "\"cricket score\"", {size: 13.5}),
   pin(460, 200), I.text(460, 228, "\"biryani recipe\"", {size: 13.5}),
   I.tag(180, 278, "close pins = similar meaning", {w: 220}), I.tag(450, 278, "far pins = unrelated", {w: 160, soft: true})
  ]},
 "rag": {
  alt: "Three ways to take an exam: closed-book (you make things up), bringing the whole library (can't find the page), or a librarian who hands you the two or three most relevant pages.",
  key: [["Closed-book exam", "the LLM answering from memory: can hallucinate"], ["Whole library in the exam hall", "stuffing every document into the prompt"], ["Librarian handing 2–3 pages", "retrieval: only the most relevant chunks go into the prompt"], ["Answering with those pages open", "generation grounded in sources"]],
  draw: I => [
   ...[["Closed book", "makes things up", false], ["Whole library", "can't find the page", false], ["Librarian", "hands 2–3 pages", true]].map(([h, sub, ok], i) => [
     I.box(18 + i * 196, 30, 172, 190, h, {accent: ok}), I.text(104 + i * 196, 200, sub, {size: 13}),
     ok ? I.tick(104 + i * 196, 240) : I.cross(104 + i * 196, 240)
   ]),
   I.person(104, 130, {c: "sky"}),
   I.stack(266, 88, 8, {w: 60, h: 62, dim: true}),
   I.person(470, 130, {c: "orange"}), I.doc(512, 90, {w: 40, h: 54, hl: true}),
   I.tag(496, 280, "RAG = retrieve, then answer", {w: 210})
  ]},
 "chunking": {
  alt: "Three pizzas: cut into two huge pieces (too big), into crumbs (too small), and into sensible slices (just right).",
  key: [["Two huge pieces", "chunks too big: retrieval pulls in lots of irrelevant text"], ["Crumbs", "chunks too small: each piece lacks context"], ["Sensible slices", "right-sized chunks (often a few hundred tokens) with a little overlap"]],
  draw: I => [
   pizza(100, 120), `<path d="M100 58 V182" class="thick"/>`,
   pizza(300, 120), ...Array.from({length: 24}, (_, k) => `<circle cx="${262 + (k % 6) * 15}" cy="${92 + Math.floor(k / 6) * 18}" r="4" class="f-orange"/>`),
   pizza(500, 120), ...[0, 45, 90, 135].map(a => `<path d="M${500 - 62 * Math.cos(a * Math.PI / 180)} ${120 - 62 * Math.sin(a * Math.PI / 180)} L${500 + 62 * Math.cos(a * Math.PI / 180)} ${120 + 62 * Math.sin(a * Math.PI / 180)}" class="thick"/>`),
   I.text(100, 210, "2 huge pieces", {size: 14, weight: 600}), I.cross(100, 240),
   I.text(300, 210, "crumbs", {size: 14, weight: 600}), I.cross(300, 240),
   I.text(500, 210, "sensible slices", {size: 14, weight: 600}), I.tick(500, 240),
   I.tag(300, 280, "chunk size decides what retrieval can find", {w: 300})
  ]},
 "agentic-rag": {
  alt: "Left: a vending machine, one question in and one answer out, even if it's wrong. Right: a researcher checks the library, goes online if needed, double-checks, and returns when satisfied.",
  key: [["Vending machine", "plain RAG: one retrieval, one answer"], ["Wrong snack, tough luck", "no way to recover from bad retrieval"], ["Researcher", "agentic RAG: an agent decides when and where to search"], ["Double-checks before returning", "rewrites the query, retries and checks the answer"]],
  draw: I => [
   I.box(18, 24, 220, 220, "Vending machine"), `<rect x="48" y="64" width="160" height="100" rx="8" class="f-panel"/>`, I.text(128, 114, "question → answer", {size: 13}),
   I.text(128, 196, "wrong? tough luck", {size: 13, cls: "t soft"}), I.cross(128, 226),
   I.box(262, 24, 320, 220, "Researcher", {accent: true}),
   I.person(320, 150, {c: "orange"}),
   ...["check library", "go online if needed", "double-check", "answer when sure"].map((t, i) => I.text(372, 74 + i * 38, (i + 1) + ". " + t, {size: 14, anchor: "start", weight: i === 3 ? 700 : null})),
   I.tick(540, 188),
   I.tag(128, 276, "plain RAG", {w: 100, soft: true}), I.tag(422, 276, "agentic RAG", {w: 110})
  ]},
 "router": {
  alt: "A hospital reception asks what's wrong and sends each patient to the right department: general check-up, orthopaedics or emergency.",
  key: [["Receptionist", "the router: an LLM that classifies the question"], ["Departments", "different query engines or tools: summary, vector search, SQL"], ["Asking what's wrong first", "reading the question before choosing where to send it"]],
  draw: I => [
   I.person(90, 150, {c: "orange", label: "Reception = router"}), I.bubble(20, 30, 160, 50, "\"What's wrong?\"", {accent: true}),
   ...[["General check-up", "summary tool", 40], ["Orthopaedics", "vector search", 130], ["Emergency", "SQL / live data", 220]].map(([h, sub, y]) => [
     I.arrow(130, 150, 336, y + 22, {accent: true}),
     I.box(340, y, 242, 52, null), I.text(461, y + 18, h, {size: 14, weight: 600}), I.text(461, y + 38, sub, {size: 12.5, cls: "t soft"})
   ])
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
