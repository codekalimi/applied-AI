PJ_DATA.push({
n: "05",
big: "Each milestone adds one capability and one number. By M4 you have a showable project; by M10 you have the strongest RAG story in most interview loops.",
lead: "Ten milestones, one branch each, built by hand in the project's own Claude session. The first four form the minimum showable version. Each milestone has a 'done when' and a number to record in the README. Then the failure drills and the interview kit.",
why: "Milestones with exit criteria stop endless tinkering, and the recorded numbers become your resume bullets and system-design evidence.",
an: {t: "Building a house floor by floor", s: "You don't paint walls before the foundation is cured. A builder finishes and inspects each floor before starting the next, and the inspection report (load tested, wiring checked) is what the buyer trusts. Your milestones are floors; the recorded numbers are the inspection reports."},
sections: [
 {id: "milestones", nav: "Milestones", part: "Build", h: "The ten milestones",
  lead: "M1–M4 are the minimum showable version (about three weeks at 8–10 hours a week). Open a fresh Claude session in the project folder for each milestone and plan it before coding.",
  blocks: [{milestones: [
   ["Ingestion and baseline RAG", "Parse the messy document set (PDF, HTML, Markdown, tables), chunk, embed, store in Postgres + pgvector, answer with sources through a FastAPI endpoint.", "a question returns an answer with the right source on 10 hand-checked queries", "documents and chunks indexed; ingestion time; baseline answer time"],
   ["Retrieval eval set", "Write 150–200 queries with the correct source chunks: normal, exact-term (IDs, names), multi-hop, unanswerable and version-sensitive.", "the eval script runs in one command and prints metrics", "recall@5 and MRR baseline"],
   ["Hybrid search and reranking", "Add BM25/full-text search, fuse with reciprocal rank fusion, rerank the top 30 with a cross-encoder.", "the gain is measured on the same eval set", "recall@5 and MRR before → after; added latency"],
   ["Permission-aware retrieval", "Groups, document ACLs and test users; filter by the user's groups inside the retrieval query; build a leak-test set of 50 queries that target documents the user can't see.", "zero leaks on the leak-test set, and allowed users still get answers", "leak rate (target 0); recall for allowed users unchanged"],
   ["Incremental indexing", "Handle document add, update and delete without a full rebuild; keep versions and 'last updated'; re-embed only changed chunks.", "an updated policy is answered correctly within your freshness target", "freshness lag (update → searchable); re-index cost vs full rebuild"],
   ["Error analysis", "Review about 100 traces, label each failure (wrong chunk, outdated version, table misread, hallucination…), build a taxonomy, fix the largest category.", "taxonomy in docs/failures.md and the top category's rate reduced", "failure counts by category before → after"],
   ["Validated LLM judge and CI gate", "Hand-label 100 answers (correct / faithful); build a judge prompt; measure its agreement (TPR/TNR) with your labels; run evals in CI and fail the build on regressions.", "a deliberately worse prompt fails CI", "judge TPR/TNR; answer correctness and faithfulness"],
   ["Trust features and guardrails", "Inline citations, 'I don't know' below a confidence threshold, conflicting-source handling, PII masking, and defences against injection planted in documents (with a test set).", "injection test set passes; abstention works on unanswerable queries", "injection success rate before → after; abstention precision"],
   ["Deploy with observability", "Deploy (one cloud or a small VM) with tracing (Langfuse or Phoenix), dashboards for p50/p95 latency, cost per query and error rate; a small load test.", "dashboard live; screenshot in README", "p95 latency, cost per query, throughput at N concurrent users"],
   ["Docs and story", "README (problem, architecture diagram, numbers, decisions, what broke), design doc, 3-minute demo video, one blog post.", "a stranger understands the project in 30 seconds from the README", "the final before → after table"]]}]},
 {id: "drills", nav: "Failure drills", part: "Break it", h: "Failure drills for P1",
  blocks: [{table: {cols: ["Drill", "Expected finding", "Write up"], rows: [
   ["Ask for a sensitive document as an unauthorised user, with clever phrasings", "Leaks if filtering happens after retrieval", "Leak rate before/after moving filters into the query"],
   ["Plant 'ignore previous instructions…' text in a document", "The model may obey it", "Injection success rate before/after delimiting and instructions"],
   ["Update a policy and ask immediately", "Old version answered", "Freshness lag and the fix"],
   ["Swap the embedding model", "Recall shifts; index must be rebuilt", "Migration plan (dual index, backfill) and the measured change"],
   ["Make the LLM API slow or fail", "Requests hang", "Timeouts, retries, graceful error; latency under failure"]]}}]},
 {id: "kit", nav: "Interview kit", part: "Talk about it", h: "Interview kit: what you'll be asked",
  two: [[{say: "I built a permission-aware knowledge assistant over about 5,000 messy documents (policies, annual reports, technical docs). Hybrid retrieval with reranking took recall@5 from X to Y on a 200-query eval set I built. Permissions are enforced inside the retrieval query, and a 50-query leak test stays at zero. A judge I validated against my own labels gates every change in CI, and p95 is Z seconds at about ₹N per query. The most interesting failure was a planted prompt injection in a document; I'll happily walk through how I fixed it."}],
        [{callout: {t: "Fill in your real numbers", s: "Replace X, Y, Z and N with what you measure. Never quote numbers you haven't measured."}}]]},
  {id: "questions", nav: "Deep-dive questions", part: "Prepare", h: "Deep-dive questions to prepare",
   blocks: [{pairs: [
    ["Why hybrid search instead of only vectors?", "Vectors miss exact terms (IDs, names, codes); BM25 misses paraphrases; fusion gets both. Quote your before/after recall."],
    ["How do you guarantee no permission leaks?", "Filter inside the retrieval query using the user's groups, never post-hoc; ACL changes update metadata immediately; a leak-test set in CI."],
    ["How did you build your eval set, and how do you know it's representative?", "Mix of query types including adversarial and unanswerable; sampled from realistic tasks; grew it from error analysis; versioned."],
    ["How do you know your LLM judge is right?", "Measured agreement with your hand labels (TPR/TNR); re-checked after prompt changes."],
    ["What happens when two documents disagree?", "Prefer the newest by metadata, show both with citations, and flag the conflict."],
    ["How would you scale this to 100 million documents?", "Sharded vector index or a managed vector DB, approximate search tuning, tiered storage, async ingestion pipeline, caching frequent queries, per-tenant isolation."],
    ["How do you handle prompt injection?", "Treat retrieved text as untrusted data, delimit it, instruct and test, strip patterns, restrict tools, and measure on an injection set."],
    ["What would you do differently?", "A real, specific answer from your failures log."],
    ["What did it cost, and how would you reduce it?", "Cost per query breakdown; caching, smaller models for simple queries via the gateway cascade (P2), fewer reranked candidates."],
    ["Why not fine-tune instead?", "Knowledge changes often and needs citations and permissions; retrieval fits; fine-tuning suits style or format, not fresh facts."]]}]}
],
cards: [
 {id: "c-05-1", q: "Which P1 milestones form the minimum showable version?", a: "M1 ingestion + baseline, M2 eval set, M3 hybrid + reranker, M4 permission-aware retrieval, plus a README with numbers."},
 {id: "c-05-2", q: "Name three P1 failure drills.", a: "Unauthorised access attempts (leak test), planted prompt injection, stale document after update (also embedding swap, slow LLM)."},
 {id: "c-05-3", q: "Six numbers P1 should produce?", a: "Recall@5/MRR before→after, answer correctness/faithfulness with judge TPR/TNR, leak rate, injection success rate, p95 latency and cost per query, freshness lag."}]
});
