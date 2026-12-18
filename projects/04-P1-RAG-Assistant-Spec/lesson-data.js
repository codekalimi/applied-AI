PJ_DATA.push({
n: "04",
big: "Not 'chat with PDFs': an enterprise assistant that only shows people what they're allowed to see, cites its sources, says 'I don't know', and proves its quality with numbers.",
lead: "P1 is an internal knowledge assistant for a company's documents: policies, engineering docs, reports. The twist that makes it senior is the enterprise reality: messy documents, permissions per user, documents that change, conflicting versions, and attacks hidden inside documents. Every claim is backed by an eval set.",
why: "Enterprise AI search and assistants are core products at Atlassian (Rovo), Microsoft (Copilot), Google, Databricks and Snowflake. Permission-aware retrieval and measured quality are exactly what their senior interviews probe.",
an: {t: "The office librarian who knows who may read what", s: "A good office librarian finds the right file fast, tells you which page the answer is on, says 'we don't have that' instead of guessing, and never hands the HR salary file to someone from marketing, even if they ask nicely. That librarian is P1."},
project: {id: "P1", name: "Production RAG assistant", repo: "~/Desktop/Projects/production-rag-assistant",
 pitch: "A permission-aware enterprise knowledge assistant: hybrid retrieval with reranking, citations, 'I don't know' handling, prompt-injection defences, an LLM judge validated against human labels, and a CI gate that blocks quality regressions.",
 numbers: ["Retrieval recall@5 and MRR before/after hybrid + reranker", "Answer correctness and faithfulness (judge agreement with your labels: TPR/TNR)", "Permission leak rate on a leak-test set (target: 0)", "Prompt-injection success rate before/after defences", "p95 latency and cost per query", "Index freshness: time from document update to searchable"],
 companies: [["Atlassian", "Permission-aware search across team docs (Rovo-like)"], ["Microsoft", "Enterprise copilot grounded in tenant data with security"], ["Google", "Search quality, evals, reliability at scale"], ["Databricks", "RAG on governed data, vector search, evals"], ["Snowflake", "AI over governed enterprise data (Cortex-like)"]]},
sections: [
 {id: "problem", nav: "Problem and users", part: "Spec", h: "The problem and the users",
  two: [[{p: "Employees waste time hunting through wikis, PDFs and old policies, and often find outdated versions. Your assistant answers questions from the company's documents with citations, respects each user's access rights, and stays current as documents change."},
         {table: {cols: ["User", "Needs"], rows: [["Employee", "Fast, correct answers with sources; nothing they're not allowed to see"], ["Team admin", "Documents update quickly; access changes take effect immediately"], ["Security / compliance", "No leaks, no PII exposure, audit of what was retrieved"], ["You (operator)", "Quality, latency and cost visible; regressions caught before release"]]}}],
        [{h3: "Scope"}, {grid: [["In scope", "Ingestion of messy docs (PDF, HTML, Markdown, tables), hybrid retrieval, reranking, ACL filtering, citations, abstention, injection defences, evals, CI gate, tracing, deployment.", "good"], ["Out of scope", "Fancy UI, multi-modal images, fine-tuning the LLM, real company SSO (simulate users and groups).", "bad"]], cols: 1}]]},
 {id: "data", nav: "Data", part: "Spec", h: "Data: realistic and messy on purpose",
  blocks: [{table: {cols: ["Source (public)", "Why it's useful"], rows: [
   ["A public company handbook (e.g. GitLab's public handbook)", "Thousands of real policy pages in Markdown, with cross-links and changing versions"],
   ["SEC EDGAR annual reports (10-K filings)", "Long HTML/PDF documents with tables and numbers: hard parsing, precise questions"],
   ["Open-source project docs (e.g. Kubernetes docs)", "Technical content with versions: good for 'which version is current?' tests"],
   ["Your synthetic additions", "Duplicate and conflicting versions, a few scanned PDFs, documents containing hidden injection text"]]}},
   {callout: {t: "Simulated permissions", s: "Create groups (engineering, finance, hr, all-staff), assign each document an access list, and create test users in different groups. Mark a few 'sensitive' documents (salary bands, incident reports) that must never leak to the wrong user."}}]},
 {id: "arch", nav: "Architecture", part: "Design", h: "Architecture",
  blocks: [{flow: ["Docs + ACLs", "Parse + chunk", "Embed + BM25 index (with ACL metadata)", "*Query → ACL filter → hybrid retrieve → rerank", "LLM answer with citations / abstain", "Guardrails + trace"]},
   {table: {cols: ["Component", "Suggested choice", "Alternatives", "Why"], rows: [
    ["API", "FastAPI", "Flask, Node", "Typed, async, easy OpenAPI docs"],
    ["Store", "Postgres + pgvector (one database for text, vectors, ACLs)", "Qdrant, Elasticsearch/OpenSearch", "Filtering by ACL in the same query; fewer moving parts"],
    ["Lexical search", "Postgres full-text or BM25 library", "OpenSearch", "Hybrid search beats either alone on exact terms (IDs, names)"],
    ["Fusion", "Reciprocal rank fusion (RRF)", "Weighted scores", "Simple, robust, no score calibration"],
    ["Reranker", "A cross-encoder reranker model or API", "LLM rerank", "Big precision gain on the top results"],
    ["LLM", "Any strong API model", "Self-hosted via P2 gateway", "Route through your gateway later (P2) to show the projects connect"],
    ["Evals and tracing", "Your eval harness + Langfuse or Phoenix", "Promptfoo, Ragas", "Traces for error analysis; eval runs in CI"]]}}]},
 {id: "decisions", nav: "Key decisions", part: "Design", h: "Key design decisions to make (and record)",
  blocks: [{pairs: [
   ["Where do permissions get enforced?", "At retrieval time, as a filter in the search query (pre-filtering), never only after generation. Post-filtering the answer is too late: the model has already seen the text. Record why and test it with a leak-test set."],
   ["Chunking strategy", "Structure-aware chunks (by heading/section, tables kept whole) with overlap; compare against fixed-size on your eval set and record the numbers."],
   ["How to handle updated and conflicting documents", "Version metadata and 'last updated'; prefer the newest; when sources conflict, say so and cite both."],
   ["When to say 'I don't know'", "If the best reranked passage scores below a threshold or the judge finds the answer unsupported; tune the threshold on the eval set."],
   ["Prompt injection from documents", "Treat retrieved text as data: delimit it, instruct the model to ignore instructions inside it, strip suspicious patterns, and test with planted injections."]]}]}
],
cards: [
 {id: "c-04-1", q: "Why must permission filtering happen at retrieval time?", a: "If unauthorised text reaches the model, it can leak into the answer; filtering after generation is too late. Filter in the search query and test with a leak-test set."},
 {id: "c-04-2", q: "What makes P1 enterprise-grade rather than a demo?", a: "Messy real documents, ACL-aware retrieval, versions and conflicts, citations and abstention, injection defences, a validated eval set and a CI gate."},
 {id: "c-04-3", q: "Why Postgres + pgvector as the default store?", a: "Text, vectors and ACL metadata in one place, so permission filters and hybrid search happen in one query with fewer moving parts."}]
});
