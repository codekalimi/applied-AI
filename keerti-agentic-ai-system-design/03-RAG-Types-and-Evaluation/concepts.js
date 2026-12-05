window.CONCEPTS = [
{
 id: "golden-dataset", emoji: "🏅", name: "Golden dataset",
 lead: "A set of verified examples (question, the documents that answer it, and a reference answer) used to score every version of a RAG system the same way.",
 analogy: {emoji: "📝", title: "a board exam answer key", paras: [
  "Every year's papers are marked against a checked answer key, so this year's students can be compared fairly with last year's."],
  punch: "Same key, fair comparison."},
 why: {paras: ["Without a fixed, verified set you can't tell whether a change helped. It also forces you to define what 'correct' means for your product."]},
 steps: ["List real question types (fact, procedure, comparison, summary, ambiguous; for code: behaviour, identifiers, structure).", "Collect questions: experts, production logs, synthetic generation.", "Write references and relevant documents; verify against sources.", "Tag each question by type.", "Version the set; grow it from production failures."],
 uses: [
  {t: "Codebase Q&A", rows: [["Example", "\"What happens on incorrect password?\" → AuthError('Invalid password')"]]},
  {t: "Support bot", rows: [["Example", "\"Refund window?\" → 30 days, doc_1"]]}],
 tools: "Spreadsheets, LangSmith datasets, RAGAS, synthetic generators.",
 helps: ["Comparing configs", "Gating releases"],
 hurts: ["Synthetic-only sets unlike real traffic", "Stale references"],
 oneliner: "I build a verified golden dataset of questions, relevant documents and reference answers, tagged by type and grown from production failures, and score every RAG version against it.",
 hook: "Same key, fair comparison."
},
{
 id: "precision-recall-k", emoji: "🎯", name: "Precision@k and recall@k",
 lead: "Of the top k chunks retrieved, precision is the share that are relevant (noise check); recall is the share of all relevant chunks that made it into the top k (completeness check).",
 analogy: {emoji: "🎣", title: "fishing with a net", paras: [
  "A huge net catches every fish you wanted (high recall) plus loads of junk (low precision). A tiny net catches only good fish (high precision) but misses most (low recall)."],
  punch: "Big net, small net: you need the right size."},
 why: {compare: {head: ["Case", "Precision", "Recall"], rows: [["Fetch all 1,000 docs (100 relevant)", "10%", "100%"], ["Fetch 1 relevant doc", "100%", "1%"], ["Fetch 20, 5 relevant (of 100)", "25%", "5%"]]}},
 steps: ["Label relevant documents per question.", "Retrieve top k.", "Precision@k = relevant in top k ÷ k.", "Recall@k = relevant in top k ÷ total relevant.", "Tune k and retrieval to balance them."],
 uses: [
  {t: "Code RAG", rows: [["Effect", "k 4 → 1 dropped precision 0.78 → 0.37 on cross-file questions"]]},
  {t: "Support docs", rows: [["Effect", "Too many chunks → noise in the prompt"]]}],
 tools: "Simple Python, RAGAS ID-based metrics, LangSmith.",
 helps: ["Tuning k and retrievers cheaply (no LLM needed)"],
 hurts: ["Questions with unclear relevant sets"],
 oneliner: "Precision@k measures how much of the top k is relevant and recall@k how much of what's needed was found; I tune k and retrieval to balance noise against missing information.",
 hook: "Big net, small net."
},
{
 id: "mrr-ndcg", emoji: "🥇", name: "Hit rate, MRR and nDCG",
 lead: "Hit rate asks whether any relevant chunk appeared. MRR rewards a relevant chunk appearing early (1/rank of the first). nDCG grades the whole ranking, giving more credit to relevant items near the top.",
 analogy: {emoji: "🔍", title: "searching for a shop on a map app", paras: [
  "Hit rate: is the shop anywhere in the results? MRR: is it first, or do you have to scroll? nDCG: are all the good shops near the top, not just one?"],
  punch: "Found? How high? Is the whole top good?"},
 why: {paras: ["Only the top few chunks reach the LLM, and users read the top result first. Position matters as much as presence."]},
 steps: ["Hit rate: 1 if any relevant chunk in top k, else 0.", "MRR: average of 1/rank of the first relevant result.", "nDCG: sum of relevance ÷ log2(rank+1), normalised by the ideal ordering.", "Use them alongside precision and recall."],
 uses: [
  {t: "First relevant at rank 4", rows: [["MRR", "0.25"]]},
  {t: "Re-ranker evaluation", rows: [["Metric", "nDCG gain"]]}],
 tools: "Python, ranx, RAGAS, course metrics script.",
 helps: ["Evaluating re-rankers and fusion"],
 hurts: ["Graded labels are effort for nDCG"],
 oneliner: "Hit rate checks whether anything relevant was retrieved, MRR rewards an early first hit, and nDCG grades the whole ranking with position discounting, which is key for re-rankers.",
 hook: "Found? How high? Is the whole top good?"
},
{
 id: "faithful-vs-correct", emoji: "⚖️", name: "Faithfulness vs factual correctness",
 lead: "Faithfulness checks the answer against the retrieved context; factual correctness checks it against the ground truth. An answer can faithfully repeat an outdated document and still be wrong.",
 analogy: {emoji: "📰", title: "a reporter quoting an old press release", paras: [
  "The reporter quotes the press release word for word (faithful), but the company changed its policy last week, so the story is wrong (not correct)."],
  punch: "Faithful to the source, wrong about the world."},
 why: {compare: {head: ["Metric", "Compared with", "Catches"], rows: [["Faithfulness", "Retrieved context", "Hallucination"], ["Factual correctness", "Ground truth", "Wrong or stale sources"], ["Answer relevancy", "The question", "Off-topic answers"]]}},
 steps: ["Run faithfulness (claims vs context).", "Run correctness (answer vs reference).", "Run relevancy (answer vs question).", "Investigate faithful-but-wrong cases: fix the corpus.", "Investigate correct-but-unfaithful: lucky hallucinations."],
 uses: [
  {t: "Refund policy changed", rows: [["Result", "Faithful (old doc) but incorrect"]]},
  {t: "BM25 wrong chunks", rows: [["Result", "Faithfulness 0.28: model filled gaps"]]}],
 tools: "RAGAS Faithfulness, FactualCorrectness, ResponseRelevancy.",
 helps: ["Diagnosing whether the model or the data is wrong"],
 hurts: ["Uncalibrated LLM judges"],
 oneliner: "Faithfulness checks claims against retrieved context and correctness against the ground truth; an answer can be faithful to stale data and still wrong, so I measure both plus relevancy.",
 hook: "Faithful to the source, wrong about the world."
},
{
 id: "eval-driven-loop", emoji: "🔁", name: "Eval-driven development loop",
 lead: "Production logs reveal failed queries; humans review them and write the right answer; they join the golden set; every future RAG version must pass them. Tests grow from real mistakes.",
 analogy: {emoji: "🏥", title: "a hospital's mistake register", paras: [
  "Every error is reviewed, turned into a checklist item, and every future procedure must pass that checklist."],
  punch: "Every mistake becomes a permanent check."},
 why: {paras: ["Synthetic tests miss what real users ask. Turning real failures into tests stops the same mistake from coming back."]},
 steps: ["Run eval metrics in production and CI.", "Collect failed or poor queries from logs and feedback.", "Human review: correct documents and answers.", "Add to the golden set.", "Block releases that fail any must-pass case."],
 uses: [
  {t: "Codebase assistant", rows: [["Loop", "New failing question about ownership checks → added → tracked"]]},
  {t: "Support bot", rows: [["Loop", "Weekly review of thumbs-down traces"]]}],
 tools: "LangSmith/Langfuse datasets, annotation queues, CI.",
 helps: ["Systems that must keep improving"],
 hurts: ["Teams without time for weekly review"],
 oneliner: "I run eval-driven development: production failures are reviewed, added to the golden set, and every future version must pass them, so mistakes become permanent regression tests.",
 hook: "Every mistake becomes a check."
},
{
 id: "chunk-size-lever", emoji: "🎚️", name: "Chunk size is the biggest lever",
 lead: "In the course's experiments on code, changing chunk size from 256 to 1,500 moved precision and recall far more than changing the embedding model, and hybrid retrieval only shone once chunks were large enough.",
 analogy: {emoji: "🧩", title: "jigsaw pieces", paras: [
  "A better magnifying glass helps you sort pieces, but if the puzzle was cut into crumbs, no glass can make a crumb show the picture. Bigger pieces show the picture."],
  punch: "Better glasses can't fix crumbs."},
 why: {compare: {head: ["Change", "Precision", "Recall"], rows: [["Chunk 256 → 1,500 (semantic)", "0.33 → 0.78", "0.36 → 0.65"], ["HuggingFace → OpenAI (chunk 256)", "≈ no change", "≈ no change"], ["Hybrid, chunk 256 → 1,500", "0.64 → 0.89", "0.47 → 0.82"]]}},
 steps: ["Fix the golden set and metrics.", "Sweep chunk size first.", "Then tune k.", "Then retriever type (BM25, hybrid, graph).", "Embedding model last."],
 uses: [
  {t: "Code RAG", rows: [["Unit", "Function/class bodies, not windows"]]},
  {t: "Docs RAG", rows: [["Unit", "Sections"]]}],
 tools: "Text splitters, AST chunkers, eval scripts.",
 helps: ["Prioritising experiments"],
 hurts: ["Huge chunks that bloat prompts"],
 oneliner: "In measured tests chunk size dominated: 256 → 1,500 lifted precision 0.33 → 0.78 while swapping embedding models changed almost nothing, so I sweep chunking first, then k, then retrievers, embeddings last.",
 hook: "Better glasses can't fix crumbs."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "golden-dataset": {
  alt: "An answer key with three rows: question, relevant documents, reference answer, each with a tick, used to mark two versions of the system.",
  key: [["Answer key rows", "verified question → docs → reference"], ["Two answer sheets", "RAG v1 and v2 scored the same way"]],
  draw: I => [
   I.box(18, 30, 300, 220, "Answer key", {accent: true}),
   ...[["Q: incorrect password?", "auth.py", "AuthError"], ["Q: privilege escalation?", "permissions.py", "PermissionPolicy"], ["Q: unlimited tasks?", "billing.py", "plan limits"]].map(([q, d, a], i) => [I.text(34, 80 + i * 56, q, {size: 12.5, anchor: "start", weight: 600}), I.text(34, 100 + i * 56, d + " → " + a, {size: 12, anchor: "start", cls: "t soft"}), I.tick(296, 86 + i * 56)]),
   I.doc(380, 70, {w: 70, h: 90}), I.text(415, 180, "RAG v1: 62%", {size: 13}),
   I.doc(480, 70, {w: 70, h: 90, hl: true}), I.text(515, 180, "RAG v2: 84%", {size: 13, weight: 600}),
   I.tag(465, 230, "same key, fair comparison", {w: 200})
  ]},
 "precision-recall-k": {
  alt: "Two fishing nets: a huge net full of fish and junk (high recall, low precision), a tiny net with a few good fish (high precision, low recall).",
  key: [["Huge net", "retrieve many: high recall, low precision"], ["Tiny net", "retrieve few: high precision, low recall"], ["Good fish vs junk", "relevant vs irrelevant chunks"]],
  draw: I => [
   `<path d="M40 60 Q160 260 280 60" class="box nofill thick"/>`, ...Array.from({length: 9}, (_, k) => `<circle cx="${90 + (k % 3) * 50}" cy="${100 + Math.floor(k / 3) * 36}" r="10" class="${k % 3 === 0 ? "f-orange" : "f-soft"}"/>`),
   I.text(160, 250, "huge net: recall ↑ precision ↓", {size: 13, weight: 600}),
   `<path d="M380 100 Q460 200 540 100" class="box nofill thick"/>`, `<circle cx="440" cy="130" r="10" class="f-orange"/><circle cx="480" cy="130" r="10" class="f-orange"/>`,
   I.text(460, 250, "tiny net: precision ↑ recall ↓", {size: 13, weight: 600}),
   I.tag(300, 30, "orange = relevant chunk", {w: 180})
  ]},
 "mrr-ndcg": {
  alt: "A ranked results list with the first relevant result at rank 2, labelled hit rate 1, MRR 0.5, and nDCG rewarding relevant results near the top.",
  key: [["Any tick in the list", "hit rate = 1"], ["First tick at rank 2", "MRR = 1/2"], ["Ticks near the top", "higher nDCG"]],
  draw: I => [
   I.box(150, 20, 300, 230, "Results"),
   ...[["1. unrelated", false], ["2. auth.py ✓", true], ["3. tasks.py", false], ["4. permissions.py ✓", true], ["5. notify.py", false]].map(([t, on], i) => [`<rect x="170" y="${56 + i * 38}" width="260" height="30" rx="6" class="${on ? "box-o" : "box"}"/>`, I.text(186, 71 + i * 38, t, {size: 13, anchor: "start", weight: on ? 700 : null})]),
   I.tag(80, 80, "hit rate 1", {w: 100}), I.tag(80, 140, "MRR 0.5", {w: 90}), I.tag(520, 120, "nDCG: top-heavy", {w: 130})
  ]},
 "faithful-vs-correct": {
  alt: "A reporter quotes an old press release exactly (faithful tick) but the company's new policy board says otherwise (correct cross).",
  key: [["Quoting the press release", "faithful to retrieved context"], ["New policy board", "ground truth"], ["Mismatch", "faithful but not correct"]],
  draw: I => [
   I.doc(40, 60, {w: 90, h: 110}), I.text(85, 190, "old doc: 'refund OK'", {size: 12.5}),
   I.arrow(140, 115, 220, 115, {accent: true}),
   I.person(270, 140, {c: "sky", label: "Answer"}), I.bubble(220, 30, 150, 50, ["\"Yes, you can", "get a refund\""], {size: 13}),
   I.box(420, 70, 160, 100, "Policy today", {accent: true}), I.text(500, 130, "'cannot refund'", {size: 13, weight: 600}),
   I.tag(160, 260, "faithful ✓", {w: 100}), I.tag(470, 260, "correct ✗", {w: 100, soft: true})
  ]},
 "eval-driven-loop": {
  alt: "A loop: production logs → failed queries → human review → golden set → every version must pass → back to production.",
  key: [["Production logs", "real traffic"], ["Human review", "correct answers written"], ["Golden set", "grows from failures"], ["Must pass", "release gate"]],
  draw: I => [
   ...[["Production logs", 300, 30], ["Failed queries", 500, 110], ["Human review", 420, 220], ["Golden set +1", 180, 220], ["All versions pass", 100, 110]].map(([t, x, y], i) => [I.box(x - 80, y - 4, 160, 48, null, {accent: i === 3}), I.text(x, y + 20, t, {size: 13.5, weight: 600})]),
   I.arrow(380, 50, 450, 104, {accent: true}), I.arrow(490, 158, 460, 214, {accent: true}), I.arrow(338, 244, 262, 244, {accent: true}), I.arrow(140, 214, 110, 158, {accent: true}), I.arrow(140, 104, 220, 50, {accent: true})
  ]},
 "chunk-size-lever": {
  alt: "A puzzle cut into crumbs with a big magnifying glass (still no picture) versus large pieces showing the picture.",
  key: [["Crumbs + magnifier", "small chunks + better embeddings: little gain"], ["Large pieces", "bigger chunks: big gain"]],
  draw: I => [
   I.box(18, 30, 260, 200, "Crumbs + better glass"), ...Array.from({length: 30}, (_, k) => `<rect x="${40 + (k % 6) * 36}" y="${70 + Math.floor(k / 6) * 26}" width="14" height="10" rx="2" class="f-sky"/>`), I.lens(230, 190), I.text(148, 216, "P 0.64 → 0.67", {size: 12.5, cls: "t soft"}),
   I.box(322, 30, 260, 200, "Big pieces", {accent: true}), ...[0, 1, 2, 3].map(k => `<rect x="${346 + (k % 2) * 110}" y="${70 + Math.floor(k / 2) * 70}" width="100" height="60" rx="8" class="f-orange"/>`), I.text(452, 216, "P 0.64 → 0.89", {size: 12.5, weight: 600}),
   I.tag(300, 268, "chunk size beats embedding model", {w: 250})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
