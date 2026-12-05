window.CONCEPTS = [
{
 id: "fusion-then-rerank", emoji: "🏆", name: "Fusion, then re-ranking",
 lead: "Merge results from several retrievers cheaply with RRF, then let a slower, more accurate cross-encoder reorder the shortlist before only the top few reach the LLM.",
 analogy: {emoji: "🎤", title: "a talent show's two rounds", paras: [
  "Several judges each send favourites to the next round (fusion). In the final, a panel watches every shortlisted act side by side (re-ranking) and picks the top five for the show."],
  punch: "Quick shortlist, careful final."},
 why: {paras: ["Fusion improves the candidate set without extra model calls; re-ranking fixes ordering so the best evidence sits at the top of a small context."]},
 steps: ["Run retrievers (vector, BM25, graph).", "Fuse with RRF.", "Re-rank top 20–50 with a cross-encoder.", "Keep top 5.", "Generate."],
 uses: [{t: "Codebase Q&A", rows: [["Pipeline", "AST vectors + BM25 → RRF → cross-encoder → top 5"]]}, {t: "Support search", rows: [["Pipeline", "FAQ + tickets → RRF → re-rank"]]}],
 tools: "LangChain EnsembleRetriever, Cohere Rerank, BGE/MiniLM cross-encoders.",
 helps: ["Mixed retrievers", "Small top-k prompts"],
 hurts: ["Tight latency (re-rankers add time)"],
 oneliner: "I fuse retriever outputs with RRF (no LLM call), then re-rank the shortlist with a cross-encoder and pass only the top few to the LLM.",
 hook: "Quick shortlist, careful final."
},
{
 id: "query-decomposition", emoji: "🧩", name: "Query decomposition",
 lead: "Split a compound question into simpler sub-questions, retrieve for each (possibly with different tools), and combine the results into one answer.",
 analogy: {emoji: "💍", title: "a wedding checklist", paras: [
  "'Plan the wedding' can't be acted on. Split it into venue, caterer, decorator and invitations, give each to the right person, then combine."],
  punch: "Break the big job into tasks."},
 why: {paras: ["One embedding of a multi-part question matches no part well. Sub-queries retrieve the right evidence for each part."]},
 steps: ["Detect a compound question.", "LLM outputs sub-queries (structured output).", "Choose a retriever per sub-query.", "Retrieve in parallel.", "Combine and answer with citations."],
 uses: [{t: "Code", rows: [["Q", "\"How does billing work and what errors can it raise?\" → logic + errors"]]}, {t: "Travel", rows: [["Q", "Flights + hotel + visa"]]}],
 tools: "Agentic RAG, LangGraph Send, structured outputs.",
 helps: ["Multi-part questions"],
 hurts: ["Simple questions (extra call)"],
 oneliner: "Query decomposition splits compound questions into sub-queries, retrieves for each with the best tool, and combines them, raising recall on multi-part questions at the cost of an extra call.",
 hook: "Break the big job into tasks."
},
{
 id: "raptor-hierarchical", emoji: "🌲", name: "Hierarchical RAG and RAPTOR",
 lead: "Organise the corpus into levels: topic groups, or a tree of summaries built by clustering chunks and summarising recursively, so retrieval can match a broad summary or a specific leaf.",
 analogy: {emoji: "📘", title: "contents, chapter summaries and pages", paras: [
  "For 'what is this book about?' read the back cover; for a chapter's idea, its summary; for a formula, the exact page."],
  punch: "Back cover, chapter summary, page."},
 why: {paras: ["Flat chunk retrieval struggles with broad questions ('how does the order system work?'). Summary layers answer them; leaves keep details."]},
 steps: ["Chunk documents.", "Cluster related chunks.", "Summarise each cluster.", "Summarise the summaries, building a tree.", "Retrieve across levels; rebuild branches on updates."],
 uses: [{t: "Large codebases", rows: [["Levels", "Module summary → class summary → function"]]}, {t: "Policy manuals", rows: [["Levels", "Chapter → section → clause"]]}],
 tools: "RAPTOR implementations, LLM summarisation, graph DBs for trees.",
 helps: ["Broad and detailed questions on big corpora"],
 hurts: ["Indexing cost; stale summaries"],
 oneliner: "Hierarchical RAG and RAPTOR add summary layers (clusters and recursive summaries) so retrieval can match broad questions at higher levels and details at the leaves.",
 hook: "Back cover, chapter summary, page."
},
{
 id: "vectorless-rag", emoji: "📑", name: "Vectorless RAG (PageIndex)",
 lead: "Instead of embeddings and similarity search, build a table-of-contents-style tree of a document and let an LLM reason about which sections to open and read.",
 analogy: {emoji: "⚖️", title: "a lawyer with a statute book", paras: [
  "She doesn't scan every page for similar words; she reads the contents, reasons 'this is a tenancy issue, chapter 7', and goes straight there."],
  punch: "Reason over the index, not similarity."},
 why: {paras: ["For long, structured documents, structure and reasoning can beat similarity; no vector DB to run. It costs more LLM calls per question."]},
 steps: ["Parse the document into a hierarchical index (sections, pages).", "Give the LLM the index and the question.", "LLM picks sections.", "Read them; iterate if needed.", "Answer with section citations."],
 uses: [{t: "Regulations", rows: [["Fit", "Strong structure, precise sections"]]}, {t: "Annual reports", rows: [["Fit", "Navigate by headings"]]}],
 tools: "PageIndex, LLM reasoning, document parsers.",
 helps: ["Long structured documents"],
 hurts: ["Huge unstructured corpora", "Latency-sensitive paths"],
 oneliner: "Vectorless RAG like PageIndex skips embeddings: an LLM reasons over a document's hierarchical index to choose sections, which suits long structured documents at the cost of more LLM calls.",
 hook: "Reason over the index."
},
{
 id: "lost-in-middle", emoji: "🎯", name: "Primacy, recency and lost in the middle",
 lead: "Models attend most to the beginning (primacy) and end (recency) of their context; facts buried in the middle of long contexts are used less reliably.",
 analogy: {emoji: "🎬", title: "remembering a long film", paras: [
  "You remember the opening scene and the ending clearly, but the middle hour is a blur unless something there was striking."],
  punch: "Opening and ending stick."},
 why: {paras: ["Placement changes accuracy. Instructions first and the question last, with key evidence near the edges, makes the same context work better."]},
 steps: ["Put system instructions first.", "Put the most relevant evidence right after, or right before the question.", "Keep the middle short; prune.", "Put the user question last.", "Test placement on your model."],
 uses: [{t: "RAG prompt", rows: [["Order", "rules → best chunk → others → 2nd best → question"]]}, {t: "Long chats", rows: [["Fix", "Restate key constraints near the end"]]}],
 tools: "Prompt templates, re-rankers, evals on long contexts.",
 helps: ["Long prompts", "Many retrieved chunks"],
 hurts: ["Ignored in prompt design"],
 oneliner: "Because of primacy and recency effects, I put instructions first, the question last and key evidence at the edges, keeping the middle lean to avoid lost-in-the-middle failures.",
 hook: "Opening and ending stick."
},
{
 id: "context-strategies", emoji: "🧳", name: "Five context strategies",
 lead: "Expansion (add what's missing), compression (summarise), selection (only what's relevant), pruning (remove duplicates, stale and irrelevant items) and ordering (place for attention), all within a token budget.",
 analogy: {emoji: "✈️", title: "packing a 7 kg cabin bag", paras: [
  "Choose what goes in (selection), roll clothes tight (compression), leave out duplicates (pruning), add the charger you forgot (expansion), and put what you'll need first on top (ordering)."],
  punch: "Choose, roll, drop, add, arrange."},
 why: {compare: {head: ["Strategy", "Fixes"], rows: [["Expansion", "Missing background"], ["Compression", "Long history, big tool outputs"], ["Selection", "Irrelevant context"], ["Pruning", "Duplicates, stale items"], ["Ordering", "Ignored instructions/facts"]]}},
 steps: ["Set a token budget per ingredient.", "Select relevant items (top-k, relevant memories).", "Prune duplicates and stale items.", "Compress what's still too long.", "Expand if evidence is missing.", "Order for attention; measure."],
 uses: [{t: "Long chat", rows: [["Strategies", "Compression + selection"]]}, {t: "Tool-heavy agent", rows: [["Strategies", "Compression of tool outputs + pruning failed calls"]]}],
 tools: "Context builders, summarisation, re-rankers, token counters.",
 helps: ["Agents and long-running assistants"],
 hurts: ["Over-compression losing key facts"],
 oneliner: "I engineer context with expansion, compression, selection, pruning and ordering under a per-ingredient token budget, measuring quality against tokens.",
 hook: "Choose, roll, drop, add, arrange."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "fusion-then-rerank": {
  alt: "Three judges send acts to a shortlist (fusion); a final panel picks the top five (re-ranking).",
  key: [["Judges", "retrievers"], ["Shortlist", "RRF fusion"], ["Final panel", "cross-encoder re-ranking"], ["Top five", "context for the LLM"]],
  draw: I => [
   ...[0, 1, 2].map(i => I.person(70, 60 + i * 90, {c: "sky"})),
   ...[0, 1, 2].map(i => I.arrow(100, 60 + i * 90, 196, 150, {accent: true})),
   I.box(200, 110, 140, 80, "Shortlist"), I.text(270, 170, "RRF fusion", {size: 12.5, cls: "t soft"}),
   I.arrow(344, 150, 386, 150),
   I.box(390, 100, 190, 100, "Final panel", {accent: true}), I.text(485, 160, "cross-encoder → top 5", {size: 12.5}),
   I.tag(300, 270, "fuse cheaply, re-rank carefully", {w: 240})
  ]},
 "query-decomposition": {
  alt: "One big question 'plan the wedding' splits into venue, caterer, decorator and invitations, then the results combine.",
  key: [["Big question", "compound user query"], ["Four tasks", "sub-queries"], ["Combined plan", "final answer"]],
  draw: I => [
   I.box(200, 20, 200, 44, null), I.text(300, 42, "\"Plan the wedding\"", {size: 14, weight: 600}),
   ...["Venue", "Caterer", "Decorator", "Invites"].map((t, i) => [I.arrow(300, 68, 80 + i * 147, 116, {accent: true}), I.box(20 + i * 147, 120, 120, 50, null), I.text(80 + i * 147, 145, t, {size: 13.5, weight: 600}), I.arrow(80 + i * 147, 174, 300, 216)]),
   I.box(220, 220, 160, 44, null, {accent: true}), I.text(300, 242, "combined plan", {size: 13.5, weight: 600})
  ]},
 "raptor-hierarchical": {
  alt: "A tree: book summary at the top, chapter summaries in the middle, pages at the bottom.",
  key: [["Top node", "summary of summaries"], ["Middle nodes", "cluster summaries"], ["Leaves", "original chunks"]],
  draw: I => [
   I.box(230, 20, 140, 44, null, {accent: true}), I.text(300, 42, "book summary", {size: 13, weight: 600}),
   ...[120, 300, 480].map(x => [I.arrow(300, 66, x, 106), I.box(x - 70, 110, 140, 40, null), I.text(x, 130, "chapter summary", {size: 12})]),
   ...[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x, i) => [`<rect x="${x - 22}" y="200" width="44" height="40" rx="4" class="box-d"/>`, `<path d="M${[120, 300, 480][Math.floor(i / 3)]} 152 L${x} 198" class="ln"/>`]),
   I.tag(300, 276, "match broad or specific", {w: 190})
  ]},
 "vectorless-rag": {
  alt: "A lawyer reads a statute book's contents page, reasons 'chapter 7', and opens that chapter directly.",
  key: [["Contents page", "hierarchical document index"], ["Reasoning 'chapter 7'", "LLM choosing sections"], ["Opening the chapter", "reading the selected pages"]],
  draw: I => [
   I.box(18, 30, 220, 220, "Contents"), ...["1. Definitions", "4. Sale of land", "7. Tenancy", "9. Disputes"].map((t, i) => I.text(36, 80 + i * 40, t, {size: 13.5, anchor: "start", weight: t.includes("Tenancy") ? 700 : null})),
   I.person(320, 150, {c: "orange", label: "LLM = lawyer"}), I.bubble(260, 30, 150, 50, ["\"tenancy issue →", "chapter 7\""], {size: 12.5, accent: true}),
   I.arrow(356, 150, 420, 150, {accent: true}),
   I.box(424, 90, 158, 120, "Chapter 7"), I.text(503, 156, "read + answer", {size: 13}),
   I.tag(300, 278, "no embeddings, just reasoning", {w: 230})
  ]},
 "lost-in-middle": {
  alt: "A long context strip: strong bars at the beginning and end, a dip in the middle labelled 'lost in the middle'.",
  key: [["High at the start", "primacy effect"], ["High at the end", "recency effect"], ["Dip in the middle", "lost in the middle"]],
  draw: I => [
   `<path d="M40 230 H560" class="thick"/>`,
   ...Array.from({length: 13}, (_, i) => { const d = Math.abs(i - 6) / 6, h = 40 + 130 * Math.pow(d, 1.4); return `<rect x="${50 + i * 39}" y="${230 - h}" width="28" height="${h}" rx="4" class="${i === 0 || i === 12 ? "f-orange" : "f-sky"}"/>`; }),
   I.text(64, 252, "instructions", {size: 12.5, weight: 600}), I.text(530, 252, "question", {size: 12.5, weight: 600}),
   I.text(300, 150, "lost in the middle", {size: 13, cls: "t soft"}),
   I.tag(300, 30, "attention across the context", {w: 220})
  ]},
 "context-strategies": {
  alt: "A cabin bag with five labelled actions around it: choose, roll, drop, add, arrange.",
  key: [["Choose", "selection"], ["Roll tight", "compression"], ["Drop duplicates", "pruning"], ["Add the charger", "expansion"], ["Arrange on top", "ordering"]],
  draw: I => [
   `<rect x="220" y="80" width="160" height="160" rx="16" class="box-o"/><rect x="270" y="56" width="60" height="26" rx="8" class="box"/>`, I.text(300, 160, "7 kg limit", {size: 14, weight: 700}),
   ...[["selection", 100, 60], ["compression", 100, 160], ["pruning", 100, 250], ["expansion", 500, 90], ["ordering", 500, 210]].map(([t, x, y]) => I.tag(x, y, t, {w: 110}))
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
