window.CONCEPTS = [
{
 id: "tool-calling", emoji: "🧰", name: "Tool calling",
 lead: "Tool calling lets an LLM ask your code to do something it can't do itself: check a database, call an API, do exact maths. The model only writes the request; your code runs it and hands back the result.",
 plain: ["An LLM is like a brilliant person locked in a room with no phone or internet. It can think and write, but it can't look things up or press buttons. Tool calling slides a menu of \"services\" under the door. The model writes a note saying which service to use and with what details; someone outside does it and slides the answer back."],
 analogy: {emoji: "🍽️", title: "ordering at a restaurant", paras: [
  "You don't walk into the kitchen. You read the menu, tell the waiter \"one paneer tikka, less spicy\", and the kitchen makes it.",
  "The customer (the LLM) only **chooses and describes**. The waiter (your code) carries the order. The kitchen (the API or database) does the actual work.",
  "If the item isn't on the menu, the customer can't order it, however hungry they are."],
  punch: "That's tool calling: the model orders from a menu of tools; your code does the cooking."},
 why: {paras: ["LLMs can't see live data (today's order status, your account balance) and they're unreliable at exact work (maths, dates, IDs). Tools fill both gaps."], bullets: ["Fresh, real data instead of guesses from training", "Exact results (calculations, database lookups)", "Actions in the world (book, send, refund), under your control"]},
 steps: ["You send the model the user's message plus a list of tools: name, description, parameters (a JSON schema).", "The model decides a tool is needed and returns a **tool call**: `get_order_status(order_id=\"A1042\")`.", "**Your code** validates the arguments and runs the real function or API.", "You send the result back to the model as a tool message.", "The model writes the final answer, or asks for another tool."],
 stepsNote: "The model never executes anything. If a tool call goes wrong, it's your code's job to validate, refuse or retry.",
 uses: [
  {t: "Food delivery support", rows: [["User says", "\"Where is my biryani?\""], ["Tool called", "`track_order(order_id)` → \"Rider 2 km away, ETA 8 min\""]]},
  {t: "Banking assistant", rows: [["User says", "\"How much did I spend on Swiggy last month?\""], ["Tool called", "`sum_transactions(merchant=\"Swiggy\", month=\"2025-05\")`: exact maths, not a guess"]]},
  {t: "Travel booking", rows: [["User says", "\"Book the cheapest train to Pune tomorrow morning\""], ["Tools called", "`search_trains` → pick → `book_ticket` (after the user confirms)"]]},
  {t: "Internal dev tools", rows: [["Developer says", "\"Why is checkout failing?\""], ["Tools called", "`query_logs(service=\"checkout\", since=\"1h\")` → summarise errors"]]}],
 pattern: "Notice the pattern: the model decides what to do; real systems do it and report back.",
 helps: ["The answer depends on live or private data", "You need exact results (money, dates, IDs)", "The assistant must take actions in other systems"],
 hurts: ["Each tool call adds a round trip: more latency and tokens", "Too many similar tools confuse the model", "Risky actions (payments, deletes) without validation or human approval", "Tool outputs can carry prompt injection from untrusted data"],
 oneliner: "Tool calling gives the model a typed menu of functions; the model returns a structured call with arguments, my code validates and executes it, and the result goes back into the context. The model never executes anything itself, so validation, permissions and retries live in my code.",
 hook: "Like ordering at a restaurant: the customer picks from the menu, the kitchen does the cooking."
},
{
 id: "tool-descriptions", emoji: "📝", name: "Tool descriptions and schemas",
 lead: "A tool's name, description and parameter schema are a prompt. The model picks tools and fills arguments only from what you wrote, so vague descriptions are the number-one hidden cause of tool failures.",
 plain: ["When a model has to choose between `search` and `lookup`, it can't read your code. It reads your one-line description. If two tools sound alike, or a parameter isn't explained, it guesses."],
 analogy: {emoji: "🏪", title: "labels in a kirana store", paras: [
  "Imagine a shop where every jar just says \"masala\". The helper will hand you garam masala when you wanted chaat masala.",
  "Label them properly (\"Chaat masala: tangy, for fruit and snacks, 100 g\") and even a new helper picks the right jar every time."],
  punch: "Tool descriptions are the jar labels the model reads."},
 why: {paras: ["Most \"the model is dumb\" tool bugs are really \"the label was vague\" bugs. Fixing descriptions is cheap and often fixes accuracy more than switching models."], compare: {head: ["Vague", "Clear"], rows: [["`search(q)`: \"Searches stuff\"", "`search_help_articles(query)`: \"Search customer help articles. Use for policy and how-to questions, not for a specific order.\""], ["`date: string`", "`date: string`, ISO format YYYY-MM-DD, e.g. 2025-06-03"], ["`status`", "`status`: one of `pending`, `shipped`, `delivered`"]]}},
 steps: ["Give each tool a **specific name** (verb + object): `get_order_status`, not `orders`.", "Write a description that says **when to use it and when not to**.", "Type every parameter, with formats, enums and an example.", "Keep the tool list short; merge or remove near-duplicates.", "Return **helpful errors** (\"order_id must look like A1234\") so the model can fix its own call.", "Test with real user questions and read the tool calls in your traces."],
 uses: [
  {t: "Support bot with orders and articles", rows: [["Problem", "Model searched help articles for \"where is order A1042\""], ["Fix", "Description: \"Use get_order_status for any question about a specific order ID\""]]},
  {t: "Calendar assistant", rows: [["Problem", "Model passed \"tomorrow\" as the date"], ["Fix", "Schema: date in YYYY-MM-DD; system prompt gives today's date"]]},
  {t: "E-commerce search", rows: [["Problem", "Model sent price as \"under 500 rupees\""], ["Fix", "Separate `max_price: integer (INR)` parameter"]]},
  {t: "Internal ops", rows: [["Problem", "Two tools: `restart_service` and `reload_service`, often confused"], ["Fix", "One tool with `mode: restart | reload` and when to use each"]]}],
 helps: ["Accuracy of tool choice and arguments drops", "You have several similar tools", "Arguments have formats (dates, IDs, enums)"],
 hurts: ["Descriptions grow so long they eat the context budget", "You describe tools in the prompt by hand and it drifts from the real schema", "Too many tools: no description can fix a 60-tool menu; group or route instead"],
 oneliner: "Tool names, descriptions and JSON schemas are effectively prompts. I write verb-object names, say when to use and not use each tool, type every parameter with formats and enums, keep the tool set small, and return actionable errors. Then I check tool-selection accuracy in traces before blaming the model.",
 hook: "Label the masala jars: the model can only pick the jar it can read."
},
{
 id: "hybrid-search", emoji: "🔀", name: "Hybrid search",
 lead: "Hybrid search runs two searches together: keyword search (finds exact words) and vector search (finds meaning), then combines the results.",
 plain: ["Vector search understands that \"money back\" means \"refund\", but it can miss exact things like an error code `E-4471` or a product name. Keyword search (BM25) is great at exact matches but doesn't understand synonyms. Using both covers each one's blind spot."],
 analogy: {emoji: "🔎", title: "finding a friend at a railway station", paras: [
  "You can ask the announcer to call out the exact name (\"Rahul Sharma from Pune, please come to gate 3\"). That's keyword search: perfect if you know the exact name.",
  "Or you look around for someone who **looks like** your friend: tall, red jacket, backpack. That's vector search: works even if you don't know the exact name.",
  "Smart people do both at once."],
  punch: "Hybrid search: shout the exact name and look for the likeness, then combine what you find."},
 why: {compare: {head: ["Query", "Keyword (BM25)", "Vector (embeddings)"], rows: [["\"how do I get my money back\"", "❌ misses \"refund policy\"", "✅ finds it by meaning"], ["\"error E-4471 on checkout\"", "✅ exact code match", "❌ may return generic checkout pages"], ["\"iPhone 15 Pro case\"", "✅ exact model name", "⚠️ may mix iPhone 14 cases"]]}, paras: ["Real users ask both kinds of questions, often in the same app. Hybrid search is the default for production RAG."]},
 steps: ["Index each chunk twice: a keyword index (BM25) and a vector index (embeddings).", "For a query, run both searches, getting e.g. the top 50 from each.", "Merge the two ranked lists, usually with **Reciprocal Rank Fusion** (RRF).", "Optionally rerank the merged top results with a cross-encoder.", "Send the best few chunks to the LLM."],
 uses: [
  {t: "Developer docs", rows: [["Query", "\"`ECONNRESET` in node fetch\""], ["Why hybrid", "Keyword finds the exact error; vectors find related \"connection reset\" pages"]]},
  {t: "E-commerce", rows: [["Query", "\"Boat Airdopes 141 alternative under 1500\""], ["Why hybrid", "Exact model name + meaning of \"alternative\""]]},
  {t: "Legal or policy search", rows: [["Query", "\"Section 80C deduction limit\""], ["Why hybrid", "Exact section number + semantically related explanations"]]},
  {t: "Support tickets", rows: [["Query", "\"order A1042 not delivered\""], ["Why hybrid", "Exact order ID in logs + similar past complaints"]]}],
 pattern: "Notice the pattern: queries mix exact tokens (codes, names, numbers) with fuzzy meaning.",
 tools: "Common tools: Elasticsearch/OpenSearch (BM25 + kNN), Weaviate, Qdrant, Pinecone hybrid, pgvector + Postgres full-text search.",
 helps: ["Queries contain codes, IDs, names or numbers", "Users also ask in casual, paraphrased language", "You can't predict which kind of query comes next"],
 hurts: ["Two indexes to build, update and keep in sync", "Merging needs tuning (RRF k, weights)", "Tiny corpora where either method alone is already perfect"],
 oneliner: "Hybrid search runs BM25 keyword retrieval and dense vector retrieval in parallel and fuses the ranked lists, usually with Reciprocal Rank Fusion. Keywords catch exact tokens like error codes and SKUs, vectors catch paraphrases, and together they give much better recall than either alone. I'd usually add a reranker on top.",
 hook: "At the railway station, shout the exact name and look for the likeness."
},
{
 id: "rrf", emoji: "🏅", name: "Reciprocal Rank Fusion (RRF)",
 full: "Score = Σ 1 / (k + rank), with k usually 60",
 lead: "RRF merges several ranked lists into one using only each item's position in each list, not its raw score.",
 plain: ["Keyword search scores might be 12.4 and vector scores 0.83: different scales you can't add. RRF ignores the scores and asks only \"what rank did this document get in each list?\" Documents that rank well in several lists rise to the top."],
 analogy: {emoji: "🏏", title: "picking the player of the tournament", paras: [
  "Three commentators each rank their top batsmen. One uses strike rate, one uses runs, one uses \"impact\". Their numbers can't be compared.",
  "So you just give points by position: 1st place gets the most, 2nd a bit less, and so on. Add each player's points from all three lists.",
  "A player who is 2nd, 3rd and 2nd beats someone who is 1st in one list and missing from the others."],
  punch: "That's RRF: agree on positions, not on scores."},
 why: {paras: ["It needs no tuning of score scales, works with any number of retrievers, and rewards documents that several methods agree on, which is usually what you want."], bullets: ["No normalisation of incompatible scores", "Robust: one retriever's weird scores can't dominate", "One parameter (k) that rarely needs changing"]},
 steps: ["Get a ranked list from each retriever (e.g. BM25 and vector).", "For each document, for each list it appears in, add `1 / (k + rank)` (rank starts at 1, k ≈ 60).", "Sort documents by their total score.", "Take the top results (then optionally rerank)."],
 stepsNote: "Example with k = 60: a document ranked 1st in BM25 and 3rd in vectors scores 1/61 + 1/63 ≈ 0.0323; one ranked 1st in only one list scores 1/61 ≈ 0.0164.",
 uses: [
  {t: "Hybrid RAG", rows: [["Lists merged", "BM25 + dense vectors"], ["Why RRF", "Scores are on different scales"]]},
  {t: "Multi-query retrieval", rows: [["Lists merged", "Results for 3 rephrasings of the user's question"], ["Why RRF", "Documents found by several phrasings win"]]},
  {t: "Search across sources", rows: [["Lists merged", "Help centre + community forum + release notes"], ["Why RRF", "Each source ranks differently"]]},
  {t: "Meta-search", rows: [["Lists merged", "Results from several search engines"], ["Why RRF", "The classic use RRF was designed for"]]}],
 helps: ["Combining retrievers whose scores aren't comparable", "You want a simple, strong default without tuning", "Several query variants or sources"],
 hurts: ["One retriever is clearly better and should dominate (use weighted fusion)", "Throws away score magnitude: a near-perfect match and a barely-OK one at rank 1 count the same", "Still not as precise as a reranker on the final top-k"],
 oneliner: "Reciprocal Rank Fusion merges ranked lists by summing 1/(k + rank) for each document across lists, with k around 60. Because it uses only positions, it avoids normalising incompatible scores like BM25 and cosine similarity, and it rewards documents several retrievers agree on. It's my default fusion for hybrid search before a reranker.",
 hook: "Player of the tournament: add up places from every commentator's list, not their incompatible numbers."
},
{
 id: "metadata-filtering", emoji: "🏷️", name: "Metadata filtering",
 lead: "Metadata filtering applies hard rules (date, language, department, user permissions) before searching for similar text, so the search only looks where answers are allowed to come from.",
 plain: ["Similarity search will happily return a 2019 policy, a document in the wrong language, or a file the user isn't allowed to see, because it \"sounds similar\". Filters stop that before it happens."],
 analogy: {emoji: "👗", title: "filters on a shopping app", paras: [
  "On Myntra you first tick: Women · Size M · Under ₹1,000 · In stock. Only then do you scroll for something you like.",
  "Without filters you'd fall in love with a dress that's out of stock in your size."],
  punch: "Metadata filtering: tick the hard filters first, then browse by taste."},
 why: {paras: ["Some rules are not about meaning; they're facts that must be true. Filtering first improves accuracy, speed and, most importantly, security."], bullets: ["Correctness: only the latest policy version", "Security: only documents this user may see", "Speed: search a smaller set"]},
 steps: ["When indexing, store metadata with each chunk: source, date, version, language, product, tenant, access groups.", "At query time, build filters from the request: user's groups, product, date range.", "Run the vector/keyword search **inside** the filtered set (pre-filtering).", "Never rely on the LLM to hide content it shouldn't have seen."],
 uses: [
  {t: "Company knowledge assistant", rows: [["Filter", "`access_groups` contains one of the user's groups"], ["Prevents", "Interns seeing HR salary documents"]]},
  {t: "Policy chatbot", rows: [["Filter", "`version = latest`, `effective_date ≤ today`"], ["Prevents", "Answering from an outdated refund policy"]]},
  {t: "Multi-tenant SaaS", rows: [["Filter", "`tenant_id = current customer`"], ["Prevents", "Company A's data in Company B's answer"]]},
  {t: "Multilingual support", rows: [["Filter", "`language = hi` or user's language"], ["Prevents", "Mixed-language answers"]]}],
 helps: ["Permissions, tenants or confidentiality", "Versioned or time-sensitive documents", "Large corpora where the right subset is obvious from context"],
 hurts: ["Metadata is missing or wrong at ingestion: filters then hide good answers", "Over-filtering returns nothing", "Post-filtering after top-k can leave too few results; prefer pre-filtering"],
 oneliner: "Metadata filtering constrains retrieval with hard predicates like tenant, permissions, version or date before similarity search. It's essential for correctness and security in RAG: access control must be enforced at retrieval time, never by asking the model to hide things. I store metadata at ingestion and pre-filter so top-k comes from the allowed set.",
 hook: "Tick size and price on Myntra before you browse: hard rules first, taste second."
},
{
 id: "reranker", emoji: "🥇", name: "Rerankers",
 full: "Bi-encoder to fetch broadly, cross-encoder to order precisely",
 lead: "A reranker takes the top 30–100 chunks from a fast search and re-scores each one carefully against the question, so the best few go to the LLM.",
 plain: ["Vector search compares a question vector and a chunk vector that were made **separately**: fast but rough. A reranker (cross-encoder) reads the question and the chunk **together**, like a person would: slow but much more accurate. So you use fast search to shortlist, then the reranker to choose."],
 analogy: {emoji: "📋", title: "hiring for a job", paras: [
  "HR screens 500 CVs in an hour by keywords and experience. That's the fast first search.",
  "Then the hiring manager properly interviews the top 20, one by one. That's the reranker.",
  "Nobody interviews all 500, and nobody hires from keyword screening alone."],
  punch: "That's reranking: shortlist fast, then interview carefully."},
 why: {compare: {head: ["", "Bi-encoder (vector search)", "Cross-encoder (reranker)"], rows: [["How it reads", "Question and chunk separately", "Question and chunk together"], ["Speed", "Milliseconds over millions", "Slow: one model pass per pair"], ["Accuracy", "Good for recall", "Much better for precision"], ["Use for", "Fetch top 50–100", "Order top 50 → keep 3–5"]]}},
 steps: ["Retrieve broadly: top 50 from hybrid search.", "Send each (question, chunk) pair to the reranker model.", "Sort by the reranker's relevance score.", "Keep the top 3–5 for the LLM prompt."],
 uses: [
  {t: "Customer support RAG", rows: [["Before", "Right article at position 9; LLM saw only top 3"], ["After", "Reranker moves it to position 1"]]},
  {t: "Legal research", rows: [["Before", "Similar-sounding clauses from wrong contract types"], ["After", "Reranker prefers the clause that actually answers"]]},
  {t: "E-commerce search", rows: [["Before", "\"running shoes for flat feet\" returns any running shoe"], ["After", "Products mentioning arch support rank higher"]]},
  {t: "Code search", rows: [["Before", "Functions with similar names"], ["After", "The function that does what was asked"]]}],
 tools: "Common tools: Cohere Rerank, bge-reranker / Jina reranker (open models), Voyage rerank, cross-encoders from sentence-transformers.",
 helps: ["The right chunk is usually retrieved but not ranked high enough", "You want a small k to save tokens", "Queries are nuanced (negations, conditions)"],
 hurts: ["Adds 50–300 ms latency and per-query cost", "Can't fix recall: if the right chunk isn't in the top 50, reranking won't find it", "Overkill for tiny corpora or simple FAQ lookups"],
 oneliner: "I use a two-stage retrieval: a fast bi-encoder or hybrid search to fetch the top 50–100 for recall, then a cross-encoder reranker that scores each query-chunk pair jointly for precision, keeping the top 3–5. It typically gives the biggest quality jump per line of code in RAG, at the cost of some latency, and it can't fix poor recall.",
 hook: "HR screens 500 CVs fast; the manager interviews the top 20 properly."
},
{
 id: "hyde", emoji: "🔮", name: "HyDE",
 full: "Hypothetical Document Embeddings",
 lead: "Before searching, the AI writes a fake answer to your question. Then it searches for real documents that look like that fake answer.",
 analogy: {emoji: "🍲", title: "ordering food on Swiggy or Zomato", paras: [
  "You type in the search bar:",
  "> \"something light for dinner\"",
  "No restaurant has a dish called \"something light for dinner.\" The menus say things like \"Tomato Soup,\" \"Idli Sambar,\" \"Grilled Paneer Salad,\" \"Khichdi.\"",
  "A smart app doesn't search using your exact words. It first imagines: \"A light dinner is probably soup, salad, idli, khichdi…\" Then it searches the menus for dishes that match that imagined list.",
  "The guess doesn't have to be perfect. Maybe you didn't want khichdi. It only has to point the search in the right direction."],
  punch: "That's HyDE: guess the answer first, then search for real things that look like the guess."},
 why: {paras: ["Questions and answers are written very differently:"], bullets: ["**Your question**: short, casual (\"something light for dinner\")", "**The real documents**: specific, detailed, with proper names and terms (\"Tomato Soup, 120 kcal\")", "In a normal RAG system, the question is turned into an embedding (a list of numbers that captures meaning) and compared with the document embeddings. Because questions and answers look so different, the match is often weak.", "With HyDE you compare **answer to answer**, which gives a much better match."]},
 steps: ["User asks: \"My money got deducted but the order didn't go through\"", "The LLM writes a fake answer: \"If payment is debited but the order failed, the amount is usually auto-refunded within 5–7 working days…\"", "Embed the **fake answer**, not the question.", "Search the vector database with that embedding.", "Get the real help articles back and let the LLM write the final, correct answer from them."],
 stepsNote: "The fake answer is never shown to the user. It's only used for the search, then thrown away.",
 uses: [
  {t: "Customer support chatbots (banking, UPI, food delivery)", rows: [["User", "\"paise kat gaye par order nahi hua\" (\"money got cut but no order\")"], ["Help article title", "\"Payment debited but order failed – refund timeline\""]], note: "HyDE guesses an answer using words like \"debited,\" \"refund,\" and \"failed transaction,\" so it finds the right article."},
  {t: "Shopping search (Amazon, Flipkart)", rows: [["User", "\"something to keep my tea hot in office\""], ["Product listing", "\"Stainless steel vacuum insulated flask, 500 ml\""]], note: "The guessed answer mentions \"insulated flask, thermos,\" which matches the product."},
  {t: "Company internal docs (your backend work!)", rows: [["Developer", "\"app becomes slow when many users log in\""], ["Internal runbook", "\"DB connection pool exhaustion – increase max pool size\""]], note: "The guessed answer uses technical terms the developer didn't type, so the right runbook comes up."},
  {t: "Health or legal info for normal people", rows: [["User", "\"my landlord is not returning my deposit\""], ["Legal document", "\"Security deposit refund obligations under the rental agreement\""]], note: "HyDE connects everyday words to formal language."}],
 pattern: "Notice the pattern: people ask in everyday words, documents are written in expert words. HyDE connects the two.",
 helps: ["Questions are short, vague, or in casual language", "Documents use expert or formal vocabulary", "You don't have training data to fine-tune your search (\"zero-shot\")"],
 hurts: ["It needs an extra LLM call, so it's slower and costs more", "The LLM knows nothing about your private topic. For example, if you ask \"What's the status of Project Falcon?\", the guess will be random and may pull the wrong docs.", "You're searching exact things (order IDs, error codes, names), where plain keyword search works better"],
 oneliner: "HyDE improves retrieval by having an LLM generate a hypothetical answer to the query, embedding that instead of the raw query, and searching with it. That closes the gap between how users write queries and how documents are written. It's useful for zero-shot retrieval and casual or vague queries, like in support chatbots. But it adds latency and cost, and it can drift when the LLM lacks domain knowledge. In production, I'd A/B test it against plain query embedding and often combine it with hybrid search plus a reranker.",
 hook: "Like Swiggy guessing \"soup, idli, salad\" when you type \"light dinner\": search with a guessed answer, not the question."
},
{
 id: "semantic-caching", emoji: "☕", name: "Semantic caching",
 lead: "Semantic caching means saving AI answers and reusing them when someone asks the same question in different words. It matches questions by meaning, not by exact words.",
 analogy: {emoji: "☕", title: "the chai stall", paras: [
  "At a tea stall, different customers say:",
  "> \"Ek chai dena bhaiya\"",
  "> \"One tea please\"",
  "> \"Bhaiya, chai\"",
  "The words are different, but the meaning is the same. The chaiwala doesn't start a fresh pot each time. He sees they all want the same thing and pours from the tea that's already boiling. It's quick, cheap and easy.",
  "If someone says \"one coffee\", that's a different order, so he makes it fresh."],
  punch: "That's semantic caching: if a new question means the same as an old one, give the saved answer. If not, ask the AI."},
 why: {paras: ["As a backend engineer, you know normal caching (Redis key-value). People rarely type the exact same sentence twice, so a normal cache barely helps with LLM questions. Semantic caching fixes that."],
  compare: {head: ["", "Normal cache", "Semantic cache"], rows: [["Matches on", "Exact same text", "Same meaning"], ["\"What is your refund policy?\" vs \"How do I get my money back?\"", "❌ Miss (different words)", "✅ Hit (same meaning)"], ["How", "Key lookup", "Embedding + similarity search"]]},
  bullets: ["Every LLM call 💰 costs money (tokens) and 🐢 is slow (often 1–5 seconds)", "A cache hit 💸 costs almost nothing and ⚡ is fast (milliseconds)", "If 30% of questions in a support bot are repeats in different words, that's roughly 30% fewer LLM calls"]},
 steps: ["User asks: \"How do I get my money back?\"", "Convert the question to an embedding (numbers that capture meaning).", "Search the cache for a stored question with a similar embedding.", "Check the similarity score: ✅ above the threshold (say 0.92) → return the saved answer, no LLM call. ❌ Below → call the LLM, get the answer, and save (question embedding + answer) in the cache for next time."],
 uses: [
  {t: "Customer support bots (Swiggy, banking, telecom)", rows: [["Questions", "\"Where is my refund?\" / \"refund kab aayega?\" / \"money not returned yet\""]], note: "Thousands of people ask this daily in different ways, so the bot answers once and reuses it."},
  {t: "Company HR or IT helpdesk bots", rows: [["Questions", "\"How many leaves do I get?\" / \"What's the leave policy?\" / \"annual leave count?\""]], note: "The policy rarely changes, so it's a good fit for caching."},
  {t: "E-commerce product Q&A", rows: [["Questions", "\"Is this phone waterproof?\" / \"Can I use it in rain?\" / \"water resistant hai kya?\""]], note: "The same product questions repeat across thousands of buyers."},
  {t: "Developer docs assistants", rows: [["Questions", "\"How to install the SDK?\" / \"SDK setup steps\" / \"getting started with SDK\""]]}],
 pattern: "Notice the pattern: many people, same question, different words, and an answer that doesn't change often.",
 tools: "Common tools: GPTCache, Redis with vector search, and the built-in cache options in LangChain.",
 helps: ["Lots of repeated questions (FAQs, support, policies)", "Answers are the same for everyone", "Answers don't change often"],
 hurts: ["**Similar words, different meaning.** \"Flight from Delhi to Mumbai\" and \"flight from Mumbai to Delhi\" look very similar, but the answers are different. A wrong hit gives a wrong answer.", "**Personal questions.** \"What's my order status?\" must never return someone else's cached answer. Cache per user, or don't cache these.", "**Time-sensitive questions.** \"Today's weather\" or \"current stock price\" go stale, so use a short expiry (TTL).", "**Threshold tuning.** Set it too low and you get wrong answers; too high and you barely get any hits."],
 oneliner: "Semantic caching stores LLM responses keyed by query embeddings. A new query is embedded and compared against cached ones, and if similarity is above a threshold, the cached response is returned instead of calling the LLM. It cuts cost and latency for repetitive workloads like support bots. The key challenges are threshold tuning to avoid false hits, cache invalidation with TTLs, and never sharing user-specific or time-sensitive answers. In production, I'd monitor hit rate and false-hit rate, and scope the cache per tenant or user where needed.",
 hook: "Like the chaiwala: \"ek chai\" or \"one tea\", same order, so pour from the pot that's already boiling."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). Kept in this file so the course-level page gets them too. */
{
const P = {
 "tool-calling": {
  alt: "A customer orders from a menu, a waiter carries the order to the kitchen, the kitchen cooks, and the dish comes back to the customer.",
  key: [["Customer", "the LLM: only chooses and describes the order"], ["Menu", "the list of tools and descriptions sent with the prompt"], ["Order", "the tool call: tool name and arguments"], ["Waiter", "your code: validates and runs the call"], ["Kitchen", "the real API or database"], ["Dish", "the tool result sent back to the model"]],
  draw: I => [
   I.bubble(20, 28, 180, 52, ["One paneer tikka,", "less spicy"]),
   I.person(80, 170, {c: "sky", label: "Customer"}), I.tag(80, 262, "LLM"),
   I.box(128, 190, 70, 56, "Menu", {titleY: 18}), I.text(163, 228, ["tools +", "descriptions"], {size: 10.5, cls: "t soft", lh: 12}),
   I.arrow(112, 158, 262, 158, {accent: true, label: "order (tool call)"}),
   I.person(300, 170, {c: "orange", label: "Waiter"}), I.tag(300, 262, "your code"),
   I.arrow(336, 158, 426, 158, {label: "runs it"}),
   I.box(430, 92, 150, 150, "Kitchen"), I.person(505, 182, {c: "ink"}), I.tag(505, 262, "API / database", {w: 130}),
   I.arrow(470, 88, 212, 58, {curve: [340, 8], dash: true, label: "dish = result", lx: 340, ly: 34})
  ]},
 "tool-descriptions": {
  alt: "Left shelf: three jars all labelled masala, and the helper is confused. Right shelf: jars with clear labels, and the helper picks the right one.",
  key: [["Jar", "a tool"], ["Label on the jar", "the tool's name, description and parameters, which is all the model reads"], ["Helper picking a jar", "the model choosing which tool to call"], ["Identical vague labels", "similar tools with unclear descriptions lead to wrong picks"]],
  draw: I => [
   I.box(20, 20, 270, 260, "Before: vague labels"),
   I.jar(80, 150, "masala"), I.jar(155, 150, "masala"), I.jar(230, 150, "masala"),
   I.text(155, 212, "Which one?", {size: 15, cls: "t soft"}), I.cross(155, 246),
   I.box(310, 20, 270, 260, "After: clear labels", {accent: true}),
   I.jar(370, 150, ["Chaat", "masala", "tangy"], {hl: true}), I.jar(445, 150, ["Garam", "masala", "curries"]), I.jar(520, 150, ["Haldi", "for colour"]),
   I.tick(370, 196), I.tag(445, 246, "label = tool description", {w: 190})
  ]},
 "hybrid-search": {
  alt: "Left: an announcement calls the friend's exact name. Right: someone scans the crowd for a tall man in a red jacket. Both lead to finding the friend.",
  key: [["Announcing the exact name", "keyword search (BM25): perfect for exact words, codes and IDs"], ["Looking for the red jacket", "vector search: finds things by meaning or likeness"], ["Doing both, then meeting in the middle", "hybrid search: both result lists are merged (for example with RRF)"]],
  draw: I => [
   I.speaker(38, 78), I.bubble(84, 42, 196, 56, ["\"Rahul Sharma, please", "come to gate 3\""]),
   I.tag(150, 138, "exact name = BM25", {w: 160}),
   I.bubble(318, 22, 250, 44, "\"tall, red jacket, backpack\""),
   I.person(390, 140, {c: "soft"}), I.person(450, 140, {c: "orange"}), I.person(510, 140, {c: "soft"}), I.lens(540, 100),
   I.tag(450, 200, "looks like = vectors", {w: 160}),
   I.arrow(150, 152, 262, 236, {accent: true}), I.arrow(450, 214, 340, 236, {accent: true}),
   I.box(205, 238, 190, 48, null, {accent: true}), I.text(300, 262, "Found him = hybrid", {size: 16, weight: 600})
  ]},
 "rrf": {
  alt: "Three commentators rank players differently. Points are given only by position. Player A, near the top of every list, wins over player D, who is first in only one list.",
  key: [["Each commentator's list", "a ranked result list from one retriever (BM25, vectors or a query variant)"], ["Points by position only", "RRF: add 1/(k + rank) from every list; raw scores are ignored"], ["Trophy for A", "the document several lists agree on rises to the top"], ["D, first in only one list", "one retriever's favourite doesn't win on its own"]],
  draw: I => [
   ...[["Commentator 1", ["1. Player D", "2. Player A", "3. Player B"]], ["Commentator 2", ["1. Player A", "2. Player B", "3. Player C"]], ["Commentator 3", ["1. Player C", "2. Player A", "3. Player B"]]].map(([h, items], i) => [
     I.box(20 + i * 135, 30, 120, 150, h, {size: 13}),
     ...items.map((it, j) => I.text(36 + i * 135, 72 + j * 34, it, {size: 14, anchor: "start", weight: it.includes("Player A") ? 700 : null})),
     I.arrow(80 + i * 135, 184, 470, 232, {accent: i === 1})
   ]),
   I.box(430, 30, 150, 160, "Points by place", {accent: true, size: 13}),
   I.text(446, 72, "A  2nd+1st+2nd", {size: 13, anchor: "start", weight: 700}), I.text(446, 100, "B  3rd+2nd+3rd", {size: 13, anchor: "start"}), I.text(446, 128, "C  1st+3rd", {size: 13, anchor: "start"}), I.text(446, 156, "D  1st only", {size: 13, anchor: "start"}),
   I.trophy(505, 255), I.tag(300, 262, "points = 1 / (k + rank)", {w: 190})
  ]},
 "metadata-filtering": {
  alt: "A shopping filter panel with Women, Size M, Under 1,000 rupees and In stock ticked; a big grid of grey products shrinks to three matching items.",
  key: [["Ticked filters", "metadata filters: tenant, user permissions, version, language, date"], ["Big grey grid", "every chunk in the index"], ["Three bright items", "the only chunks similarity search is allowed to return"], ["Browsing what's left", "the similarity search itself"]],
  draw: I => [
   I.box(20, 30, 190, 240, "Filters", {accent: true}),
   ...["Women", "Size M", "Under ₹1,000", "In stock"].map((l, i) => [I.check(40, 80 + i * 40, true), I.text(68, 80 + i * 40, l, {size: 15, anchor: "start"})]),
   I.tag(115, 248, "hard rules first", {w: 140}),
   ...Array.from({length: 16}, (_, k) => `<rect x="${236 + (k % 4) * 38}" y="${52 + Math.floor(k / 4) * 46}" width="28" height="36" rx="5" class="box-d"/>`),
   I.text(310, 252, "all products", {size: 13, cls: "t soft"}),
   I.arrow(398, 150, 438, 150, {accent: true}),
   ...[0, 1, 2].map(i => `<rect x="${448 + i * 46}" y="128" width="36" height="46" rx="6" class="box-o"/>`), I.tick(540, 120),
   I.text(500, 200, "only matches", {size: 13, cls: "t soft"}), I.tag(500, 248, "then browse = similarity", {w: 176})
  ]},
 "reranker": {
  alt: "A pile of 500 CVs is quickly screened by HR to a shortlist of 20; the hiring manager interviews each carefully and picks the top 3.",
  key: [["Pile of 500 CVs", "every chunk that could match"], ["HR's quick screen", "fast first search (bi-encoder / hybrid): good recall, rough order"], ["Shortlist of 20", "the top-k candidates passed to the reranker"], ["Manager's interview", "the reranker (cross-encoder) reading question and chunk together"], ["Top 3", "the chunks finally sent to the LLM"]],
  draw: I => [
   I.text(300, 36, "Shortlist fast, then interview carefully", {size: 17, weight: 600}),
   I.stack(26, 120, 5), I.text(62, 192, "500 CVs", {size: 14, weight: 600}),
   I.arrow(96, 130, 148, 130),
   I.person(180, 140, {c: "sky", label: "HR: quick scan"}), I.tag(180, 240, "fast search", {w: 110}),
   I.arrow(208, 130, 256, 130, {label: "20"}),
   I.stack(264, 120, 3), I.text(290, 192, "shortlist", {size: 14, weight: 600}),
   I.arrow(322, 130, 380, 130),
   I.person(412, 140, {c: "orange", label: "Manager: interviews"}), I.tag(412, 240, "reranker", {w: 100}),
   I.arrow(442, 130, 488, 130, {accent: true}),
   I.doc(496, 106, {hl: true}), I.doc(530, 106, {hl: true}), I.doc(562, 106, {hl: true}),
   I.text(546, 180, ["Top 3", "→ LLM"], {size: 14, weight: 600})
  ]},
 "hyde": {
  alt: "Someone types 'something light for dinner' on a phone. The app first imagines soup, idli and khichdi, then finds dishes like those on real menus.",
  key: [["Typing 'something light for dinner'", "the user's short, casual question"], ["The imagined list", "the LLM's fake (hypothetical) answer, which gets embedded instead of the question"], ["Highlighted dishes on the menu", "real documents found by searching with the guess; the guess is then thrown away"]],
  draw: I => [
   I.box(18, 96, 116, 92, "Search", {size: 12.5, titleY: 16}), I.text(76, 146, ["\"something", "light for", "dinner\""], {size: 13.5, lh: 16}),
   I.arrow(136, 120, 150, 100), I.text(98, 76, "1. guess first", {size: 13, cls: "t soft"}),
   I.cloud(250, 82, 210, 78, ["Imagined answer:", "soup · idli · khichdi"]),
   I.tag(250, 178, "guess = hypothetical answer", {w: 210}),
   I.arrow(358, 92, 396, 112, {accent: true}),
   I.text(250, 214, "2. search menus with the guess", {size: 13, cls: "t soft"}),
   I.box(400, 26, 180, 250, "Menu"),
   ...[["Tomato Soup", true], ["Butter Chicken", false], ["Idli Sambar", true], ["Chole Bhature", false], ["Khichdi", true]].map(([d, hl], i) => [hl ? `<rect x="414" y="${58 + i * 40}" width="152" height="30" rx="8" class="box-o"/>` : "", I.text(426, 73 + i * 40, d, {size: 14, anchor: "start", weight: hl ? 600 : null})]),
   I.tag(250, 262, "real dishes = real documents", {w: 210, soft: true})
  ]},
 "semantic-caching": {
  alt: "Three customers ask for tea in different words and are all served from the pot already boiling; a fourth customer asks for coffee, which has to be made fresh.",
  key: [["Different words for the same order", "different phrasings of the same question"], ["Pot already boiling", "the semantic cache: saved answers matched by meaning (embeddings)"], ["Pouring instantly", "cache hit: similarity above the threshold, no LLM call"], ["'One coffee'", "different meaning: cache miss, so call the LLM and save the new answer"]],
  draw: I => [
   ...[["Ek chai dena", 62], ["One tea please", 142], ["Bhaiya, chai", 222]].map(([t, y]) => [I.person(36, y + 10, {c: "sky"}), I.bubble(66, y - 24, 132, 40, t), I.arrow(204, y - 4, 262, 140 + (y - 142) / 4, {accent: true})]),
   I.pot(304, 168), I.text(304, 202, "already boiling", {size: 13, cls: "t soft"}), I.tag(304, 232, "cache = saved answers", {w: 170}),
   I.arrow(350, 140, 440, 108), I.text(380, 100, "same meaning", {size: 13, cls: "t soft"}),
   I.cup(466, 104), I.cup(500, 104), I.cup(534, 104), I.tick(572, 96),
   I.text(512, 140, "served in a second", {size: 13, cls: "t soft"}),
   I.box(404, 176, 176, 92, null, {dim: true}), I.text(492, 198, "\"One coffee\"", {size: 15, weight: 600}), I.text(492, 230, ["different order:", "make fresh = call LLM"], {size: 12.5, cls: "t soft", lh: 15})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
