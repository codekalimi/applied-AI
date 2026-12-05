window.CONCEPTS = [
{
 id: "beat-the-base", emoji: "📊", name: "Every fine-tune must beat its base",
 lead: "Judge the base model and every fine-tuned version on the same eval set. If a fine-tuned model doesn't score higher than the model it started from, the fine-tuning (usually the data) failed.",
 analogy: {emoji: "🏃", title: "a coach's training plan", paras: [
  "If an athlete's times get worse after a new training plan, you don't keep adding more of it. You compare against the old times and fix the plan."],
  punch: "Compare with where you started."},
 why: {paras: ["In the course, Gemma 2B base slightly beat its own instruction-tuned version, and fluent 125M answers were wrong when judged. Without a base comparison, these failures look like progress."]},
 steps: ["Pick skills to judge (closed-book QA, instructions, grounded answers, refusal).", "Score the base model.", "Score each fine-tuned stage on the same set.", "Move on only if it beats the previous stage.", "If not, fix data before training more."],
 uses: [{t: "Course leaderboard", rows: [["Variants", "21 (125M, 518M, Gemma 2B × stages)"], ["Surprise", "Base ≥ instruction-tuned for Gemma"]]}],
 tools: "LLM judge via OpenRouter/Fireworks, eval scripts.",
 helps: ["Catching useless or harmful fine-tunes"],
 hurts: ["Small eval sets (noise looks like gains)"],
 oneliner: "I judge every fine-tuned stage against its base on the same eval and stop when a stage doesn't beat the previous one, because that usually means the data needs work.",
 hook: "Compare with where you started."
},
{
 id: "catastrophic-forgetting", emoji: "🧠", name: "Catastrophic forgetting",
 lead: "When fine-tuning on narrow data shifts a model's behaviour so far from the base that it loses abilities it had before.",
 analogy: {emoji: "📚", title: "cramming one subject", paras: [
  "A student who crams only accountancy for a month can forget maths they knew. Revising a little of the old while learning the new keeps both."],
  punch: "Learn new, keep old."},
 why: {paras: ["A QA-fine-tuned model can become better at the new format but worse at general answering, which is why some fine-tunes scored below their base."]},
 steps: ["Detect: compare fine-tuned vs base on general skills.", "Use parameter-efficient fine-tuning (LoRA/QLoRA).", "Add a KL penalty to the base model.", "Mix in general data.", "Re-evaluate."],
 uses: [{t: "QA-SFT on filings", rows: [["Risk", "Loses instruction following"]]}],
 tools: "QLoRA, KL penalty, data mixing.",
 helps: ["Explaining why fine-tunes underperform"],
 hurts: ["Very narrow, small datasets"],
 oneliner: "Fine-tuning on narrow data can cause catastrophic forgetting, so I use LoRA, mix in general data and add a KL penalty to the base, then verify on general skills.",
 hook: "Learn new, keep old."
},
{
 id: "kl-leash", emoji: "🪁", name: "KL leash",
 lead: "Adding a penalty to the training loss for how far the fine-tuned model's token probabilities drift from the base model's (KL divergence), so it learns the task without wandering off.",
 analogy: {emoji: "🪁", title: "a kite string", paras: [
  "The kite climbs and moves with the wind, but the string stops it flying away. The longer the string, the more freedom."],
  punch: "Free to fly, tied to home."},
 why: {paras: ["It's the same trick DPO and RLHF use with a reference model, applied to plain supervised fine-tuning. The course's test: if QA-SFT with a KL leash still doesn't beat base, the dataset is the problem."]},
 steps: ["Keep a frozen copy of the base model.", "For each batch, compute both models' token distributions.", "loss = cross-entropy + β × KL(fine-tuned ‖ base).", "Tune β (leash length).", "Evaluate vs base."],
 uses: [{t: "QA-SFT on Gemma 2B", rows: [["Goal", "Beat base without forgetting"]]}],
 tools: "PyTorch, TRL-style trainers.",
 helps: ["Limiting drift and forgetting"],
 hurts: ["Too large β: model barely learns"],
 oneliner: "I add a KL penalty to the base model during fine-tuning, a leash whose length β trades new-task learning against drifting from what the base already does well.",
 hook: "Free to fly, tied to home."
},
{
 id: "raft", emoji: "🎯", name: "RAFT (retrieval-augmented fine-tuning)",
 lead: "Fine-tuning on examples that contain a question, several passages (one relevant, others distractors) and the answer from the relevant one, so the model learns to use retrieved context and to refuse when it isn't there.",
 analogy: {emoji: "📖", title: "practising open-book exams", paras: [
  "You practise with the textbook plus irrelevant chapters on the desk, so in the real exam you find the right page fast and don't copy from the wrong one."],
  punch: "Practise finding the right page."},
 why: {compare: {head: ["", "RAFT", "RAG"], rows: [["When", "Training", "Inference"], ["Changes weights?", "Yes", "No"], ["Gives", "Skill to use passages", "The passages"]]}},
 steps: ["Generate questions from documents.", "Attach the relevant passage + distractors.", "Include unanswerable cases with refusals.", "Fine-tune (with a KL/tail penalty).", "Use with RAG at inference; evaluate grounded and refusal skills."],
 uses: [{t: "SEC filings bot", rows: [["Train", "Q + 3 contexts, 1 relevant"]]}],
 tools: "LLM-generated QA, retriever for distractors, QLoRA.",
 helps: ["Better use of RAG context on small models"],
 hurts: ["Low-quality generated QA; refusal imbalance"],
 oneliner: "RAFT fine-tunes a model on questions with relevant and distractor passages so it learns to pick the right context and refuse when absent; RAG then supplies real passages at run time.",
 hook: "Practise finding the right page."
},
{
 id: "document-split", emoji: "✂️", name: "Document-level eval split",
 lead: "Splitting data into train and eval by whole documents before generating question–answer pairs, so eval questions don't come from documents the model trained on.",
 analogy: {emoji: "📝", title: "a fair exam paper", paras: [
  "If exam questions come from worksheets students already practised, top marks show memory. A fair paper asks new questions on the same syllabus."],
  punch: "New questions, same syllabus."},
 why: {paras: ["A random 12K/3K split of 15K QA pairs puts eval questions on the same documents as training questions, so the model can pass by remembering. Whether that's acceptable depends on whether you want generalisation or corpus recall."]},
 steps: ["Decide: generalise or recall a fixed corpus?", "For generalisation, assign whole documents to train or eval.", "Generate QA pairs separately per side.", "Keep stage datasets (SFT, DPO) separate too.", "Report which kind of split you used."],
 uses: [{t: "Legal QA", rows: [["Train", "Docs 1–80"], ["Eval", "Docs 81–100"]]}],
 tools: "Data pipeline scripts.",
 helps: ["Honest generalisation numbers"],
 hurts: ["Tiny corpora (few eval documents)"],
 oneliner: "I split eval data by document, not by QA pair, so the eval tests generalisation rather than memorisation, and keep SFT and DPO data separate.",
 hook: "New questions, same syllabus."
},
{
 id: "parent-child-chunks", emoji: "🗂️", name: "Parent–child chunks",
 lead: "Index small child chunks for precise matching, but send the larger parent chunk they belong to into the prompt, giving both precise retrieval and enough context.",
 analogy: {emoji: "🏛️", title: "a library index card and the shelf", paras: [
  "The index card points you to the exact book; then you read the whole chapter on the shelf, not just the card."],
  punch: "Find with the card, read the chapter."},
 why: {paras: ["Big chunks blur several ideas into one vector; small chunks lose context. Parent–child gets precise matches (like 'case number 222') and readable context, important within a small context window."]},
 steps: ["Split documents into parents (larger) and children (smaller).", "Embed children; keep a child→parent map.", "Match the query against children.", "Return the parents of the top children (deduplicated).", "Re-rank and fit into the context budget."],
 uses: [{t: "Filings search", rows: [["Child", "Sentence with case number"], ["Parent", "The full section"]]}],
 tools: "Vector DB with metadata, LangChain/LlamaIndex parent retrievers.",
 helps: ["Precision + context"],
 hurts: ["Parents too large for small windows"],
 oneliner: "I use parent–child chunking (match on small chunks, send their larger parents) to get precise retrieval with enough context, sized to the model's context window.",
 hook: "Find with the card, read the chapter."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "beat-the-base": {
  alt: "A bar chart with a dashed 'base' line; bars for SFT, SFT+KL, RAFT, RAG; the SFT bar is below the line (cross), the others above (ticks).",
  key: [["Dashed line", "base model score"], ["Bars", "fine-tuned stages"]],
  draw: I => [
   `<path d="M60 240 H560" class="ar" fill="none"/>`, `<path d="M60 140 H560" class="ar-o dash" fill="none"/>`, I.text(90, 128, "base", {size: 13, weight: 600}),
   ...[["SFT", 80, false], ["SFT+KL", 120, true], ["RAFT", 145, true], ["RAG", 175, true]].map(([t, h, ok], i) => [`<rect x="${110 + i * 115}" y="${240 - h}" width="60" height="${h}" rx="6" class="${ok ? "f-sky" : "f-soft"}"/>`, I.text(140 + i * 115, 258, t, {size: 13}), ok ? I.tick(140 + i * 115, 225 - h) : I.cross(140 + i * 115, 225 - h)])
  ]},
 "catastrophic-forgetting": {
  alt: "A head with two shelves: before fine-tuning both shelves are full; after, the new shelf is full and the old shelf is half empty.",
  key: [["Old shelf", "general skills"], ["New shelf", "fine-tuned task"]],
  draw: I => [
   ...[["before", 40], ["after", 330]].map(([t, x], j) => [I.box(x, 40, 230, 200, t),
    I.text(x + 60, 110, "general", {size: 13}), I.stack(x + 120, 120, j ? 1 : 4, {w: 40, h: 30, dim: !!j}),
    I.text(x + 60, 190, "new task", {size: 13}), I.stack(x + 120, 200, j ? 4 : 0, {w: 40, h: 30})]),
   I.arrow(274, 140, 326, 140, {accent: true}), I.tag(445, 270, "old skills fade", {w: 140})
  ]},
 "kl-leash": {
  alt: "A kite labelled 'fine-tuned' flying on a string held by a person labelled 'base model'; the string is marked β.",
  key: [["Kite", "fine-tuned model"], ["String", "KL penalty (β)"], ["Person", "base model"]],
  draw: I => [
   I.person(120, 210, {c: "sky", label: "base"}),
   `<path d="M135 190 Q300 180 430 80" class="ar dash" fill="none"/>`, I.text(280, 205, "β · KL", {size: 15, weight: 700}),
   `<path d="M430 40 L470 80 L430 120 L390 80 Z" class="f-orange"/>`, I.text(430, 145, "fine-tuned", {size: 13, weight: 600}),
   I.tag(300, 265, "free to fly, tied to home", {w: 200})
  ]},
 "raft": {
  alt: "A desk with three open book pages: one highlighted as relevant and two marked as distractors; a student points at the relevant page.",
  key: [["Highlighted page", "relevant passage"], ["Other pages", "distractors"], ["Student", "model learning to pick"]],
  draw: I => [
   ...[["context 1", false], ["context 2", true], ["context 3", false]].map(([t, a], i) => [I.box(170 + i * 140, 60, 120, 140, t, {accent: a}), a ? I.tick(230 + i * 140, 225) : I.cross(230 + i * 140, 225)]),
   I.person(80, 150, {c: "sky", label: "model"}), I.arrow(110, 120, 370, 56, {curve: [200, 10], accent: true}),
   I.tag(370, 275, "practise finding the right page", {w: 250})
  ]},
 "document-split": {
  alt: "A row of documents split by a vertical line: left documents feed training questions, right documents feed eval questions; no arrows cross.",
  key: [["Left documents", "training"], ["Right documents", "eval (unseen)"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => I.doc(40 + i * 60, 60, {w: 44, h: 56})), ...[0, 1].map(i => I.doc(420 + i * 60, 60, {w: 44, h: 56, hl: true})),
   `<path d="M380 40 V240" class="ar-o dash" fill="none"/>`,
   I.box(60, 160, 200, 60, "train QA"), I.box(410, 160, 140, 60, "eval QA", {accent: true}),
   I.arrow(160, 120, 160, 156), I.arrow(480, 120, 480, 156),
   I.tag(300, 270, "new questions, same syllabus", {w: 230})
  ]},
 "parent-child-chunks": {
  alt: "A large parent box containing several small child boxes; a query arrow hits one small child, and the whole parent is sent to the model.",
  key: [["Small boxes", "child chunks (matched)"], ["Big box", "parent chunk (sent to model)"]],
  draw: I => [
   I.box(200, 40, 260, 190, "parent", {accent: true}),
   ...[0, 1, 2, 3].map(i => I.box(220 + (i % 2) * 120, 80 + Math.floor(i / 2) * 70, 100, 50, null, {dim: i !== 1})), I.text(390, 105, "child", {size: 13, weight: 600}),
   I.bubble(20, 60, 140, 40, "case 222?"), I.arrow(160, 90, 336, 100, {curve: [250, 30]}),
   I.arrow(464, 135, 540, 135, {accent: true}), I.text(560, 165, "LLM", {size: 13, weight: 600})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
