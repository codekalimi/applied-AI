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
