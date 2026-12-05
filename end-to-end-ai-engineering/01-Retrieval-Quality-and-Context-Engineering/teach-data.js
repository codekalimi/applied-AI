window.TEACH = {
h1: "Every retrieval trick has a price in latency, cost or complexity. The skill is adding one, measuring it, and keeping only what pays.",
lead: "Sprint 1 throws many techniques at you at once: ingestion hygiene, structured outputs, chunking, contextual embeddings, hybrid search, re-ranking, prompt management. I'd teach them as an <b>experiment log</b>: one change at a time, with recall, faithfulness, latency and cost recorded after each. That habit is what interviewers probe.",
memo: {h4: "The questions to memorize", html: "What did <b>recall</b> do?<br>What did <b>latency</b> and <b>cost</b> do?<br>Is the output a <b>contract</b>?", note: "Any retrieval change without these three numbers is a guess."},
meters: ["Retrieval quality", "Latency + cost added"],
nextLabel: "Next experiment →",
chips: [["BASE", "Dense baseline"], ["CLEAN", "Clean, idempotent ingestion"], ["SCHEMA", "Structured output + IDs"], ["HYB", "Hybrid BM25 + dense"], ["RRK", "Cross-encoder re-rank"], ["CTX", "Contextual chunks"], ["PROMPT", "Versioned prompts"], ["BOOST", "Business boosting"]],
ladder: [
 {name: "Dense baseline", add: ["BASE"], q: 40, c: 10, complaint: "Recall@5 is 0.62. Searching 'WH-1000XM5' returns random headphones.", why: "Embeddings blur exact tokens; data has duplicates and junk.", fix: "Sprint 0 pipeline: text-embedding-3-small, cosine, top-5.", cost: "Baseline.", measure: "Recall@5, MRR, faithfulness on the reference set."},
 {name: "Clean ingestion", add: ["CLEAN"], q: 48, c: 14, complaint: "Duplicates are gone, but the UI can't show which products the answer used.", why: "Answers are free text.", fix: "Strip boilerplate, dedupe by content hash, upsert idempotently, DLQ for failures, metadata in payload.", cost: "Pipeline engineering time.", measure: "Duplicate rate = 0; DLQ size; recall change."},
 {name: "Structured output", add: ["SCHEMA"], q: 54, c: 18, complaint: "Product cards appear. But model numbers still miss.", why: "Retrieval is still dense-only.", fix: "Pydantic RAGGenerationResponse with references; Instructor validation; UI renders cards from IDs.", cost: "A few extra output tokens.", measure: "Parse failure rate; % answers with valid IDs."},
 {name: "Hybrid search", add: ["HYB"], q: 70, c: 26, complaint: "Exact matches work. But the best product is often 4th or 5th.", why: "Fusion improves the candidate set, not fine ordering.", fix: "Qdrant prefetch: dense + BM25 (limit 20 each), RRF fusion.", cost: "Second index; slightly slower queries.", measure: "Recall@5 on model-number queries vs semantic queries."},
 {name: "Re-ranking", add: ["RRK"], q: 82, c: 46, complaint: "Ordering is great. Long manuals and FAQs still retrieve poorly.", why: "Long-document chunks lose their context.", fix: "Retrieve 20–50, Cohere rerank to top 5.", cost: "+100–400 ms and a per-query fee.", measure: "MRR and precision@5 vs latency p95."},
 {name: "Contextual chunks", add: ["CTX"], q: 88, c: 58, complaint: "Retrieval is strong; someone edited the prompt and faithfulness dropped.", why: "Prompts change without versioning or review.", fix: "LLM-generated context prepended to each chunk of long docs (with prompt caching).", cost: "One LLM call per chunk at indexing.", measure: "Recall on long-document questions."},
 {name: "Versioned prompts", add: ["PROMPT"], q: 92, c: 62, complaint: "Changes are traceable. Business asks to push in-stock, high-rated items.", why: "Relevance alone ignores business goals.", fix: "YAML/registry prompts with versions; traces tagged with prompt version; eval before merge.", cost: "Some process.", measure: "Metrics per prompt version."},
 {name: "Business boosting", add: ["BOOST"], q: 95, c: 66, complaint: "Relevant, available, well-rated products, measured on every change.", why: "Where you land.", fix: "Score adjustments after re-ranking: in-stock, rating, freshness; filters for hard constraints.", cost: "Rules to maintain; risk of over-boosting.", measure: "Conversion from chat; recall unchanged."}
],
principles: {h2: "Five rules for improving retrieval", items: [
 ["One change at a time", "Hybrid + rerank + new chunks in one go tells you nothing about which helped. Change one thing, rerun the eval, log it."],
 ["Recall first, then precision", "If the right item isn't in the candidate set, re-ranking can't save you. Widen and fuse first, then order."],
 ["Exact and semantic are different needs", "Model numbers, SKUs, names need lexical search; descriptions and intents need vectors. Look at your query mix."],
 ["Cheap wide, expensive narrow", "Fast retrieval over everything, costly models over the top few dozen only."],
 ["Outputs and prompts are contracts", "Typed outputs make the system testable; versioned prompts make changes reviewable and comparable."]
]},
extra: [{id: "explog", nav: "Experiment log", part: "The habit to show", h2: "Keep an experiment table, and bring it to interviews",
 html: `<div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Version</th><th>Change</th><th>Recall@5</th><th>MRR</th><th>Faithfulness</th><th>p95 latency</th><th>Cost / 1k q</th></tr></thead><tbody>
 <tr><td data-l="Version">v0</td><td data-l="Change">Dense baseline</td><td data-l="Recall@5">0.62</td><td data-l="MRR">0.48</td><td data-l="Faithfulness">0.81</td><td data-l="p95">1.9 s</td><td data-l="Cost">$0.40</td></tr>
 <tr><td data-l="Version">v1</td><td data-l="Change">+ hybrid (RRF)</td><td data-l="Recall@5">0.78</td><td data-l="MRR">0.55</td><td data-l="Faithfulness">0.83</td><td data-l="p95">2.0 s</td><td data-l="Cost">$0.40</td></tr>
 <tr><td data-l="Version">v2</td><td data-l="Change">+ rerank top-30 → 5</td><td data-l="Recall@5">0.84</td><td data-l="MRR">0.71</td><td data-l="Faithfulness">0.86</td><td data-l="p95">2.3 s</td><td data-l="Cost">$2.40</td></tr>
 <tr><td data-l="Version">v3</td><td data-l="Change">rerank top-15 → 5</td><td data-l="Recall@5">0.83</td><td data-l="MRR">0.70</td><td data-l="Faithfulness">0.86</td><td data-l="p95">2.1 s</td><td data-l="Cost">$1.40</td></tr>
 </tbody></table></div><p class="note">Illustrative numbers. The point is the shape: each row is one change, with quality and cost side by side, and v3 shows you also try removing cost.</p>`}],
chooser: {h2: "Which retrieval upgrade should you try next?", lead: "Tick what your traces and evals show.", qs: [
 ["exact", "Queries with codes, model numbers or names are missed", true], ["order", "The right item is retrieved but ranked low", false], ["long", "Documents are long (manuals, PDFs) and chunks lose context", false], ["noise", "Retrieved items include duplicates or junk", false], ["latency", "Latency budget is tight (under ~1 s end to end)", false], ["parse", "The UI/code struggles to parse the answer", false]],
 rec: a => { const c = [], w = [];
  if (a.noise) { c.push("Clean + dedupe ingestion"); w.push("Fix the data first: content hashing, boilerplate removal, idempotent upserts."); }
  if (a.exact) { c.push("Hybrid search (BM25 + dense, RRF)"); w.push("Lexical search catches exact tokens embeddings blur."); }
  if (a.order) { c.push(a.latency ? "Light re-ranker (bi-encoder) on top-20" : "Cross-encoder re-rank top-30"); w.push(a.latency ? "Tight budget: a fast re-ranker on a short list, or tune fusion weights." : "A cross-encoder reorders a short list accurately; measure MRR vs latency."); }
  if (a.long) { c.push("Structural chunks + contextual embeddings"); w.push("Keep chunks coherent and give each one its document context."); }
  if (a.parse) { c.push("Pydantic schema + Instructor"); w.push("Make the answer a typed contract with references."); }
  if (!c.length) { c.push("Keep the baseline, grow the eval set"); w.push("No evidence of a retrieval problem yet: add real queries to the dataset."); }
  return {chips: c, why: w}; }},
calc: {h2: "Re-ranking: how many candidates can you afford?", lead: "Re-ranking cost and latency grow with the number of candidates. Illustrative numbers; plug in your provider's.", fields: [
 {id: "q", label: "Queries per day", min: 100, max: 500000, step: 100, value: 20000},
 {id: "n", label: "Candidates re-ranked per query", min: 5, max: 200, step: 5, value: 30},
 {id: "ms", label: "Re-rank latency per 10 candidates (ms)", min: 5, max: 200, step: 5, value: 40},
 {id: "base", label: "Latency without re-ranking (ms)", min: 300, max: 5000, step: 50, value: 1800},
 {id: "price", label: "Price per 1,000 re-rank searches ($)", min: 0.5, max: 5, step: 0.1, value: 2, fmt: v => "$" + v.toFixed(1)}],
 compute: v => { const searches = Math.ceil(v.n / 100); const month = v.q * 30 * searches * v.price / 1000; const added = v.n / 10 * v.ms;
  return {rows: [["Base latency", v.base, "", v.base + " ms"], ["Re-rank added", added, "o", Math.round(added) + " ms"], ["Monthly re-rank cost ($)", month, "", "$" + month.toFixed(0)]],
   msg: `Re-ranking ${v.n} candidates adds about <b>${Math.round(added)} ms</b> (${Math.round(added / (v.base + added) * 100)}% of the total) and roughly <b>$${month.toFixed(0)}/month</b> at ${v.q.toLocaleString()} queries a day (pricing per search of up to 100 documents). Find the smallest N where MRR stops improving on your eval set; that's usually far below 100.` }; }},
debug: {h2: "When retrieval upgrades misbehave", rows: [
 ["Hybrid made semantic queries worse", "BM25 weight too high, or noisy keyword matches", "Tune RRF weights per query type; evaluate semantic and exact queries separately"],
 ["Re-ranker adds a second of latency", "Too many candidates or long documents", "Re-rank fewer (15–30), truncate documents, cache frequent queries"],
 ["Instructor keeps retrying and fails", "Schema too strict or confusing field descriptions", "Simplify the schema, improve descriptions, cap retries, log validation errors"],
 ["References contain IDs that don't exist", "Model invents IDs", "Validate IDs against retrieved IDs; drop or re-ask on mismatch"],
 ["Re-ingestion doubled the collection", "No idempotency", "Stable IDs or content hashes; upsert, don't insert"],
 ["Contextual chunks cost a fortune to build", "One LLM call per chunk without caching", "Prompt-cache the document, use a small model, only for long documents"],
 ["Prompt edit silently hurt quality", "No versioning or eval before deploy", "Prompts in YAML/registry, version tags in traces, eval gate in CI"],
 ["Results ignore 'under $50'", "Constraint left to the LLM", "Extract filters with structured output; apply as Qdrant payload filters"]]},
roles: [
 {own: ["Hybrid search and re-ranking in the pipeline", "Structured outputs and validation", "Chunking choices", "Prompt templates and versions"], ask: ["\"How would you improve retrieval quality?\"", "\"Explain RRF.\"", "\"Bi-encoder vs cross-encoder?\"", "\"How do you get valid JSON every time?\""], build: ["Your capstone with an experiment log across 4 versions", "A typed answer with references rendered as cards"], deep: "Experiment log, debug table, calculator."},
 {own: ["Retrieval architecture choices", "Latency and cost budgets", "Ingestion design (batch vs streaming)", "Prompt governance"], ask: ["\"Design search for a 10M-product catalogue.\"", "\"When is re-ranking worth it?\"", "\"How do you keep the index fresh?\"", "\"Who can change prompts in production?\""], build: ["A design doc comparing dense, hybrid and hybrid+rerank with numbers", "An ingestion architecture with DLQ and checkpoints"], deep: "Decision tool, principles, ingestion."},
 {own: ["Ingestion jobs and their reliability", "Index sizing for dense + sparse vectors", "Re-ranker hosting or API quotas", "Caching layers"], ask: ["\"Ingestion crashed halfway: what happens?\"", "\"Self-host a cross-encoder: GPU sizing?\"", "\"How do you re-index without downtime?\"", "\"Where would you cache?\""], build: ["An idempotent ingestion job with retries, DLQ and checkpoint", "Blue-green collection swap with aliases"], deep: "Ingestion checklist, calculator."}
],
beyond: {h2: "What I'd add to Sprint 1", items: [
 ["Query understanding", "Extract filters (price, brand, category) with structured output and apply them in the vector DB; rewrite vague queries before search."],
 ["Separate eval slices", "Report recall for exact-match queries, semantic queries and impossible queries separately; averages hide regressions."],
 ["Embedding model choice", "Benchmark two or three embedding models on your own dataset; leaderboards don't know your products."],
 ["Index aliases", "Build new collections when chunking or embeddings change and switch an alias; roll back instantly."],
 ["Caching", "Cache query embeddings and re-rank results for frequent queries; invalidate when the catalogue changes."],
 ["Hallucinated references", "Always check returned IDs against the retrieved set before showing product cards."],
 ["Multilingual users", "Many Indian users mix Hindi and English; test queries in Hinglish and pick embeddings that handle them."],
 ["Cost of contextual retrieval", "Use it selectively for long documents; product listings rarely need it."]
]},
script: {h2: "45 minutes: \"Our product search assistant misses obvious items and ranks poorly. Fix it.\"", lead: "A debugging-style design interview built on Sprint 1.", tl: [
 ["0–5", "Clarify", "Which queries fail (examples), catalogue size, update rate, latency budget, current metrics, how success is measured."],
 ["5–12", "Measure", "Build or extend the eval set with failing queries; slice by query type; inspect traces of failures."],
 ["12–20", "Data", "Check ingestion: duplicates, boilerplate, missing fields; fix with idempotent cleaning; add filterable metadata."],
 ["20–28", "Retrieval", "Hybrid BM25 + dense with RRF; metadata filters for constraints; measure recall per slice."],
 ["28–35", "Ordering", "Cross-encoder re-rank of top 20–30; business boosting (in stock, rating); measure MRR vs latency."],
 ["35–41", "Generation", "Structured output with references validated against retrieved IDs; versioned prompts; eval gate."],
 ["41–45", "Wrap", "One change at a time, quality and cost side by side, keep only what pays."]],
 good: ["\"First I'd slice the failures: exact-match vs semantic vs constraint queries.\"", "\"Hybrid fixes recall on model numbers; the re-ranker fixes ordering.\"", "\"I re-rank only the top 20–30 to keep latency in budget.\"", "\"Price limits are filters, not prompt instructions.\"", "\"Every prompt change is versioned and evaluated before it ships.\""],
 bad: ["Proposing a bigger LLM to fix retrieval.", "Adding every technique at once.", "No mention of latency or cost.", "Trusting model-generated IDs.", "Evaluating only on averages."]},
homework: {h2: "This week: run four experiments on your capstone", weeks: [
 ["Day 1 · Clean + structure", "Make ingestion idempotent with content hashes and a DLQ; return a Pydantic answer with references; render product cards."],
 ["Day 2 · Hybrid", "Add BM25 alongside dense vectors in Qdrant with RRF; compare recall on exact vs semantic queries."],
 ["Day 3 · Re-rank", "Add a re-ranker on top-N; find the smallest N that keeps MRR; record latency."],
 ["Day 4 · Prompts", "Move prompts to YAML with metadata (or a registry); tag traces with prompt version; write the experiment table."]],
 show: ["An experiment table with at least four versions.", "Recall by query slice.", "A screenshot of answers with product cards from references.", "Your prompt file with version metadata."],
 why: "\"How did you improve retrieval?\" is one of the most common AI-engineering interview questions. A table of measured experiments is the strongest possible answer."},
drills: {h2: "Scenario questions: recall, cost, contract", practise: ["Say what metric moved.", "Say what it cost.", "Say how you'd keep it from regressing."], items: [
 ["Recall improved with hybrid, but users say answers got worse.", "Check precision and faithfulness: more candidates may add noise; add a re-ranker or reduce k; evaluate generation too."],
 ["A re-ranker improved MRR from 0.55 to 0.71 but p95 went from 1.8 s to 3.2 s.", "Re-rank fewer candidates, truncate docs, try a faster model, or cache; decide with the latency budget."],
 ["The model returns product IDs that aren't in the catalogue.", "Validate references against retrieved IDs; re-ask or drop invalid ones; track the rate."],
 ["Weekly ingestion sometimes doubles items.", "Missing idempotency: stable IDs or content hashes and upserts."],
 ["Someone wants semantic chunking for product listings.", "Listings are short and self-contained; measure first; chunking tweaks matter for long documents."],
 ["Queries like 'under ₹2,000' return expensive items.", "Extract the price constraint with structured output and filter in Qdrant."],
 ["A prompt tweak improved one example but you're unsure overall.", "Run the full eval set and compare by prompt version before merging."],
 ["Business wants to boost sponsored products.", "Apply boosting after relevance, label sponsored items clearly, and monitor relevance metrics so boosting doesn't bury good results."]]},
capstone: {h2: "Sprint 1 deliverable: apply hybrid retrieval and re-ranking", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Idempotent, cleaned ingestion with metadata.</li><li>Structured answers with validated references and product cards.</li><li>Hybrid dense + BM25 retrieval with RRF.</li><li>Re-ranking on a tuned candidate count.</li><li>Prompts in versioned YAML or a registry.</li></ol></div><div class="card good"><h4>Portfolio checklist</h4><ul class="clean"><li>Experiment table (quality + latency + cost).</li><li>Before/after examples for an exact-match query.</li><li>A note on what you tried and removed.</li></ul><p style="margin:0">Next: <a href="../02-Agents-and-Agentic-Systems/index.html">agents and agentic systems</a>.</p></div></div>`}
};
