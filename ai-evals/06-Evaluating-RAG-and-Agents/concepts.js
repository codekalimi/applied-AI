window.CONCEPTS = [
{
 id: "retrieval-vs-generation", emoji: "🔀", name: "Evaluate retrieval and generation separately",
 lead: "In RAG, retrieval (did we fetch the right chunks?) and generation (did the answer use them faithfully and answer the question?) fail for different reasons. Measure each on its own, for vanilla and agentic RAG alike.",
 analogy: {emoji: "📖", title: "an open-book exam", paras: [
  "A student can open the wrong chapter (retrieval), or open the right one and still write a wrong or off-topic answer (generation). The teacher needs to know which to help."],
  punch: "Wrong chapter, or wrong answer?"},
 why: {compare: {head: ["Stage", "Metrics", "Typical fix"], rows: [["Retrieval", "Recall@k, MRR, NDCG", "Chunking, retriever, query rewriting"], ["Generation", "Faithfulness, relevance", "Prompt, model, context ordering"]]}},
 steps: ["Confirm with error analysis that RAG is the problem.", "Build a query → relevant-chunk set.", "Measure retrieval metrics.", "Judge faithfulness and relevance on answers.", "Fix the stage that fails."],
 uses: [
  {t: "Leasing FAQ bot", rows: [["Retrieval", "Recall@5 0.82"], ["Generation", "Faithfulness 0.94"]]}],
 tools: "Labelled query sets, judges, RAGAS/ARES-style metrics.",
 helps: ["Locating the broken stage"],
 hurts: ["One end-to-end number"],
 oneliner: "I evaluate RAG retrieval and generation independently, with recall@k and MRR or NDCG for retrieval and faithfulness and relevance for generation, so I know which stage to fix.",
 hook: "Wrong chapter, or wrong answer?"
},
{
 id: "adversarial-synthetic-queries", emoji: "🎭", name: "Adversarial synthetic queries",
 lead: "Synthetic retrieval questions made deliberately hard: answerable only from a target chunk but phrased with words from similar distractor chunks, so a lazy retriever picks the wrong one.",
 analogy: {emoji: "🧩", title: "a tricky exam question", paras: [
  "A good examiner writes a question using words from three chapters, but only one chapter has the answer. Students who skim keywords get it wrong; those who understand get it right."],
  punch: "Same words, one right source."},
 why: {paras: ["Easy synthetic questions copy the chunk's own wording, so every retriever scores high. Adversarial ones reveal real differences between retrievers."]},
 steps: ["Pick target chunk A with a clear fact.", "Find similar chunks B, C (embeddings/keywords).", "Ask an LLM for a question only A answers, using B and C's terms.", "Filter for realism with a rater prompt.", "Mix with easy and real queries."],
 uses: [
  {t: "NurtureBoss", rows: [["Question", "\"Operating hours for the fitness centre and pool?\""], ["Only in", "Amenities chunk, not the marketing chunk"]]}],
 tools: "Embeddings for similarity, any LLM, a realism filter.",
 helps: ["Telling retrievers apart"],
 hurts: ["Unrealistic questions if not filtered"],
 oneliner: "I make retrieval test sets harder with adversarial synthetic queries (answerable only by one chunk but using distractor chunks' vocabulary) and filter them for realism.",
 hook: "Same words, one right source."
},
{
 id: "retrieval-sufficiency", emoji: "🧺", name: "Retrieval sufficiency",
 lead: "Not just \"were the retrieved chunks relevant?\" but \"could the question actually be answered from them?\" Relevant but incomplete context leaves the model to guess.",
 analogy: {emoji: "🍳", title: "cooking from the ingredients you were handed", paras: [
  "Someone gives you onions, tomatoes and spices: all relevant to biryani. But no rice. Relevant isn't enough; you can't make the dish."],
  punch: "Relevant isn't enough; is it enough?"},
 why: {paras: ["Classic IR metrics (NDCG, precision) assume the user just needs a good page. RAG must answer, so you need to know whether the set of retrieved documents is sufficient."]},
 steps: ["Take a sample of queries and their retrieved chunks.", "Ask: using only these, can I answer? (yes/no).", "Measure the sufficiency rate by query type.", "Later, build a judge validated on these labels.", "Fix by raising k, better chunking, or multi-hop retrieval."],
 uses: [
  {t: "Policy bot", rows: [["Relevant", "Yes: refund policy page"], ["Sufficient", "No: missing the exceptions section"]]}],
 tools: "Annotation sheet, later an LLM judge.",
 helps: ["Explaining hallucinations despite good retrieval metrics"],
 hurts: ["Relying only on relevance metrics"],
 oneliner: "Beyond relevance metrics I measure retrieval sufficiency, whether the question can be answered from the retrieved documents alone, because relevant but incomplete context forces the model to guess.",
 hook: "Relevant isn't enough; is it enough?"
},
{
 id: "corpus-coverage", emoji: "📚", name: "Corpus coverage",
 lead: "Before tuning retrieval, check the knowledge base even contains the answers. For representative queries, measure how often any relevant chunk exists anywhere in the corpus.",
 analogy: {emoji: "🏪", title: "a shop that never stocked the item", paras: [
  "You can rearrange shelves and hire a better salesperson, but if the shop never ordered the item, the customer still leaves empty-handed."],
  punch: "Can't sell what you never stocked."},
 why: {paras: ["Skylar Payne's first pitfall: a support bot couldn't answer \"How do I integrate with Salesforce?\" because the docs didn't exist. No RAG change would have helped; the fix was writing documentation."]},
 steps: ["Collect representative queries by segment.", "Search the whole corpus for any relevant chunk.", "Coverage = share of queries with at least one.", "Segments with low coverage = content gaps.", "Fix with new documents, or have the bot decline."],
 uses: [
  {t: "Developer docs bot", rows: [["Gap", "Integrations segment ~0% coverage"]]}],
 tools: "Labelled queries, full-corpus search.",
 helps: ["Avoiding pointless retrieval tuning"],
 hurts: ["Assuming the corpus is complete"],
 oneliner: "The first RAG check I run is corpus coverage, the share of representative queries for which any relevant chunk exists, because no retriever can find documents that were never written.",
 hook: "Can't sell what you never stocked."
},
{
 id: "transition-failure-matrix", emoji: "🧮", name: "Transition failure matrix",
 lead: "For multi-step agents, record for each failed trace the last state that succeeded and the first state that failed. Counting these pairs in a matrix shows where failures cluster.",
 analogy: {emoji: "🍱", title: "Mumbai dabbawalas tracing late tiffins", paras: [
  "When tiffins arrive late, check where the delay started: home pickup, station, train, sorting, office. Counting across hundreds of tiffins shows which handover to fix."],
  punch: "Count where it first went wrong."},
 why: {paras: ["Errors cascade in agents, so the final failure hides the cause. The matrix points at the hotspot transition, e.g., search succeeds but drafting fails, so you fix the handoff, not the search."]},
 steps: ["Log every state, tool call and decision.", "For each failed trace, find the first failing state.", "Note the last successful state before it.", "Count (last OK, first failure) pairs in a matrix.", "Fix the brightest cell first."],
 uses: [
  {t: "Real-estate assistant", rows: [["Hotspot", "search → draft email (22 traces)"]]}],
 tools: "Tracing (Phoenix, LangSmith, OpenTelemetry), a pivot table.",
 helps: ["Prioritising agent fixes"],
 hurts: ["Pipelines without step-level traces"],
 oneliner: "For agents I build a transition failure matrix (last successful state vs first failing state across failed traces) to find hotspots instead of guessing from final outputs.",
 hook: "Count where it first went wrong."
},
{
 id: "simulated-users", emoji: "🤖", name: "Simulated users for multi-turn evals",
 lead: "An LLM plays a user with a persona and a task, talking to your agent for many turns, while success criteria (and sometimes database checks) decide pass or fail. Frameworks like τ-bench provide the structure.",
 analogy: {emoji: "🎙️", title: "a mock interview", paras: [
  "A friend plays a tough HR manager from a script. Excellent practice for long, tricky conversations, but the real interviewer will still surprise you."],
  punch: "Great rehearsal, not the real show."},
 why: {compare: {head: ["Method", "Needs", "Catches"], rows: [["Turn-by-turn", "Real conversations", "Per-turn quality"], ["N+1", "Real history", "Degradation with long context"], ["Simulation", "Good task definitions", "Multi-turn failures before launch"]]}},
 steps: ["Define tasks: persona, instructions, policy, starting data.", "Define success criteria and end-state checks.", "Run the simulated user against your agent.", "Score transcripts and end state.", "Validate against real user testing."],
 uses: [
  {t: "Airline agent (τ-bench)", rows: [["Criterion", "Must refuse cancellation; no cancellation in DB"]]},
  {t: "Financial-aid bot", rows: [["Task source", "Real support cases"]]}],
 tools: "τ-bench, LLM persona prompts, coding agents to scaffold domains.",
 helps: ["Testing long conversations offline"],
 hurts: ["Replacing real users; weak task definitions"],
 oneliner: "For multi-turn evals I combine N+1 evaluation on real history with simulated users (persona and task definitions with end-state checks, as in τ-bench), spending most effort on the tasks and never treating simulation as a substitute for real users.",
 hook: "Great rehearsal, not the real show."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "retrieval-vs-generation": {
  alt: "A student at a desk with an open book (retrieval, labelled 'right chapter?') and an answer sheet (generation, labelled 'right answer?').",
  key: [["Open book", "retrieval"], ["Answer sheet", "generation"]],
  draw: I => [
   I.person(90, 160, {c: "sky", label: "student"}),
   I.box(170, 70, 170, 130, "📖 book"), I.text(255, 160, "right chapter?", {size: 13}),
   I.arrow(344, 135, 380, 135),
   I.box(385, 70, 170, 130, "answer sheet", {accent: true}), I.text(470, 160, "right answer?", {size: 13}),
   I.tag(255, 250, "retrieval", {w: 100}), I.tag(470, 250, "generation", {w: 110})
  ]},
 "adversarial-synthetic-queries": {
  alt: "Three chunks share the words 'pool' and 'fitness'; only chunk A (highlighted) contains the hours; a question bubble uses the shared words.",
  key: [["Chunk A", "the only one with the answer"], ["Chunks B, C", "distractors with similar words"], ["Bubble", "adversarial question"]],
  draw: I => [
   I.bubble(170, 20, 260, 50, "hours for the fitness centre + pool?", {accent: true}),
   ...[["A: 24/7, pool 9–10", true], ["B: luxe pool, gym", false], ["C: fitness events", false]].map(([t, a], i) => [I.box(30 + i * 190, 130, 170, 80, null, {accent: a}), I.text(115 + i * 190, 170, t, {size: 13, weight: a ? 700 : 400})]),
   I.tick(115, 240), I.cross(305, 240), I.cross(495, 240)
  ]},
 "retrieval-sufficiency": {
  alt: "A basket of onions, tomatoes and spices next to a biryani recipe card; the rice slot on the card is empty and marked with a cross.",
  key: [["Basket", "retrieved chunks (relevant)"], ["Missing rice", "insufficient to answer"]],
  draw: I => [
   I.box(40, 70, 220, 150, "retrieved"), I.text(150, 140, "🧅 🍅 🌶️", {size: 26}),
   I.arrow(266, 145, 320, 145),
   I.box(330, 50, 230, 190, "biryani needs"),
   ...[["onions", true], ["tomatoes", true], ["spices", true], ["rice", false]].map(([t, ok], i) => [I.text(420, 92 + i * 36, t, {size: 14, anchor: "start"}), ok ? I.tick(380, 92 + i * 36) : I.cross(380, 92 + i * 36)]),
   I.tag(300, 275, "relevant, but not enough", {w: 200})
  ]},
 "corpus-coverage": {
  alt: "A shop with shelves of products and an empty labelled slot 'Salesforce guide'; a customer asks for it.",
  key: [["Shelves", "your corpus"], ["Empty slot", "missing document"]],
  draw: I => [
   I.box(200, 30, 370, 230, "corpus"),
   ...[0, 1, 2].map(r => [0, 1, 2, 3].map(c => (r === 1 && c === 2) ? I.box(225 + c * 85, 70 + r * 60, 70, 46, null, {dim: true}) : I.doc(240 + c * 85, 68 + r * 60, {w: 38, h: 46}))),
   I.text(430, 170, "?", {size: 22, weight: 700}),
   I.person(90, 160, {c: "orange"}), I.bubble(20, 50, 160, 50, "Salesforce guide?"),
   I.tag(385, 280, "never written", {w: 120})
  ]},
 "transition-failure-matrix": {
  alt: "A small grid with rows and columns labelled parse, search, draft, send; one cell (search → draft) is dark orange as the hotspot.",
  key: [["Rows", "last successful state"], ["Columns", "first failing state"], ["Dark cell", "hotspot"]],
  draw: I => [
   ...["parse", "search", "draft", "send"].map((s, i) => [I.text(205 + i * 90, 40, s, {size: 13, weight: 600}), I.text(110, 82 + i * 50, s, {size: 13, weight: 600})]),
   ...[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => `<rect x="${165 + c * 90}" y="${60 + r * 50}" width="80" height="42" rx="6" class="${r === 1 && c === 2 ? "f-orange" : (c > r ? "box" : "box-d")}"/>`)),
   I.text(385, 132, "22", {size: 16, weight: 700}),
   I.tag(300, 278, "count where it first went wrong", {w: 260})
  ]},
 "simulated-users": {
  alt: "A robot with a persona card talking to an agent across several speech bubbles, with a checklist of success criteria to the side.",
  key: [["Robot with card", "simulated user with persona and task"], ["Checklist", "success criteria / end-state checks"]],
  draw: I => [
   I.box(20, 90, 110, 110, "🤖 user"), I.text(75, 180, "persona", {size: 12}),
   I.bubble(150, 40, 150, 40, "cancel my flight"), I.bubble(290, 110, 150, 40, "policy says no…", {accent: true}), I.bubble(150, 180, 150, 40, "but I insist!"),
   I.box(460, 60, 120, 170, "criteria"), I.check(475, 110, true), I.text(530, 110, "refused", {size: 12}), I.check(475, 150, true), I.text(530, 150, "DB intact", {size: 12}),
   I.tag(300, 270, "rehearsal, not the real show", {w: 220})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
