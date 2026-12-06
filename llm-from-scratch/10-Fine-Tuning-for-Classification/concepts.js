window.CONCEPTS = [
{
 id: "classification-fine-tuning", emoji: "🗂️", name: "Classification fine-tuning",
 lead: "Adapt a pre-trained LLM to predict one of a fixed set of labels by replacing its vocabulary head with a small class head and training on labelled examples.",
 analogy: {emoji: "📮", title: "a postal sorter", paras: [
  "A well-read clerk already understands letters. To sort spam from real mail you don't re-teach reading; you add two bins and some labelled practice."],
  punch: "Keep the reader, add the bins."},
 why: {compare: {head: ["", "Classification", "Instruction"], rows: [["Output", "Label", "Free text"], ["Head", "New, small", "Original"], ["Data needed", "Hundreds–thousands", "Thousands+"]]}},
 steps: ["Load pre-trained model.", "Swap head.", "Freeze most layers.", "Train on labels.", "Evaluate P/R/F1."],
 uses: [{t: "Examples", rows: [["Spam", "Build course"], ["News category", "Maths course"], ["Ticket routing", "Industry"]]}],
 tools: "PyTorch, Hugging Face AutoModelForSequenceClassification.",
 helps: ["Fast, cheap, accurate narrow tasks"],
 hurts: ["Fixed label set"],
 oneliner: "Classification fine-tuning keeps a pre-trained model's language knowledge and swaps its output head for a small class head trained on labelled examples.",
 hook: "Keep the reader, add the bins."
},
{
 id: "classification-head", emoji: "🎯", name: "Replacing the output head",
 lead: "GPT-2's Linear(768, 50257) head is replaced with Linear(768, num_classes): 1,538 new parameters for two classes, randomly initialised and trainable.",
 analogy: {emoji: "🚪", title: "changing the exit doors", paras: [
  "The building stays the same; you replace 50,257 exit doors with two labelled exits, ham and spam. Everyone inside still walks the same corridors."],
  punch: "Same building, two exits."},
 why: {compare: {head: ["Head", "Outputs", "Params"], rows: [["Original", "50,257", "38.6M"], ["Spam", "2", "1,538"], ["News (4)", "4", "3,076"]]}},
 steps: ["model.out_head = Linear(768, k).", "Check output (b, n, k).", "Read last token.", "Cross-entropy with labels."],
 uses: [{t: "Any k", rows: [["Binary", "k = 2 (not 1 + sigmoid, for generality)"]]}],
 tools: "torch.nn.Linear.",
 helps: ["Tiny, task-specific output"],
 hurts: ["Head starts random: needs training"],
 oneliner: "I replace the vocabulary head with Linear(hidden, classes) and train it, so the model outputs class scores instead of next-token scores.",
 hook: "Same building, two exits."
},
{
 id: "freezing-layers", emoji: "🧊", name: "Freezing and unfreezing layers",
 lead: "Set requires_grad=False on most parameters to keep pre-trained features fixed; unfreeze the new head, the last transformer block and final LayerNorm to adapt the top of the model.",
 analogy: {emoji: "🏠", title: "renovating only the top floor", paras: [
  "The foundation and lower floors are solid, so you leave them. You renovate the top floor for its new purpose: faster, cheaper, less risk."],
  punch: "Keep the foundation, redo the top floor."},
 why: {compare: {head: ["Trained", "Train acc. (video)"], rows: [["Head only", "~76%"], ["+ last block", "~87.5%"], ["+ two blocks", "~90%"], ["All layers", "Similar, ~7 min"]]}},
 steps: ["Freeze all.", "Add new head.", "Unfreeze last block.", "Unfreeze final norm.", "Count trainable params."],
 uses: [{t: "Why", rows: [["Small data", "Less overfitting"], ["Speed", "Fewer gradients"]]}],
 tools: "param.requires_grad.",
 helps: ["Speed, stability on small data"],
 hurts: ["Too little capacity if over-frozen"],
 oneliner: "Freezing keeps lower layers' general features while unfreezing the top block, final norm and head adapts the model cheaply and with less overfitting.",
 hook: "Keep the foundation, redo the top floor."
},
{
 id: "last-token-prediction", emoji: "🔚", name: "Reading the last token",
 lead: "In a causal model only the final position has attended to the entire input, so its output logits are used as the sequence's classification.",
 analogy: {emoji: "🗣️", title: "the end of a whispers line", paras: [
  "Only the last person in the line has heard everything passed along, so you ask them for the verdict."],
  punch: "Ask whoever heard everything."},
 why: {compare: {head: ["Model", "Summary position"], rows: [["GPT (causal)", "Last token"], ["BERT (bidirectional)", "[CLS] token"]]}},
 steps: ["outputs = model(x).", "outputs[:, -1, :].", "argmax for label.", "softmax for probability."],
 uses: [{t: "Caveat", rows: [["Right padding", "Last position is a pad token (still works)"], ["Better", "Last non-pad token or pooling"]]}],
 tools: "Tensor indexing.",
 helps: ["Uses full context"],
 hurts: ["Padding position subtleties"],
 oneliner: "With causal attention only the last position has seen the whole input, so classification reads its logits; encoders use [CLS] instead.",
 hook: "Ask whoever heard everything."
},
{
 id: "class-imbalance", emoji: "⚖️", name: "Class imbalance and balancing",
 lead: "When one class dominates (4,825 ham vs 747 spam), accuracy rewards ignoring the rare class; balance by undersampling, oversampling or class weights, and use per-class metrics.",
 analogy: {emoji: "📚", title: "a practice set of mostly easy questions", paras: [
  "If 87 of 100 practice questions are easy, always guessing 'easy' looks brilliant. Balancing the set forces the student to learn the hard ones."],
  punch: "Don't let the easy majority hide failure."},
 why: {compare: {head: ["Method", "Trade-off"], rows: [["Undersample", "Throws data away (book)"], ["Oversample", "Risk of overfitting duplicates"], ["Class weights", "Keeps all data"]]}},
 steps: ["Count labels.", "Choose balancing.", "Split after balancing.", "Report per-class metrics."],
 uses: [{t: "Book", rows: [["Balanced", "747 + 747"], ["Split", "1,045 / 149 / 300"]]}],
 tools: "pandas sample, imbalanced-learn, CrossEntropyLoss(weight=…).",
 helps: ["Meaningful accuracy"],
 hurts: ["Undersampling loses data"],
 oneliner: "With imbalanced classes I balance or reweight and report per-class precision and recall, because accuracy rewards always predicting the majority.",
 hook: "Don't let the easy majority hide failure."
},
{
 id: "precision-recall-f1", emoji: "🧮", name: "Precision, recall and F1",
 lead: "Precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = their harmonic mean; they show which kind of mistakes a classifier makes, which accuracy hides.",
 analogy: {emoji: "🛡️", title: "a mall security guard", paras: [
  "Precision: of the people he stopped, how many were shoplifters? Recall: of all shoplifters, how many did he stop? Stopping everyone gives perfect recall and terrible precision."],
  punch: "Right stops vs missed thieves."},
 why: {compare: {head: ["Metric", "Spam meaning"], rows: [["Precision", "Flagged messages that were spam"], ["Recall", "Spam that got caught"], ["F1", "Balance of both"]]}},
 steps: ["Build confusion matrix.", "Compute P and R.", "F1 = 2PR/(P+R).", "Pick threshold for business cost."],
 uses: [{t: "Where", rows: [["Fraud", "Recall matters"], ["Spam folder", "Precision matters"]]}],
 tools: "sklearn.metrics.",
 helps: ["Seeing error types"],
 hurts: ["Needs a decision on which error costs more"],
 oneliner: "Precision is how many flagged items were right, recall is how many real positives were caught, and F1 balances them; I choose thresholds by which error costs more.",
 hook: "Right stops vs missed thieves."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "classification-fine-tuning": {
  alt: "A clerk figure with a stack of letters sorting them into two bins labelled spam and not spam.",
  key: [["Clerk", "pre-trained model"], ["Bins", "classes"]],
  draw: I => [
   I.person(120, 150, {label: "GPT-2"}), I.stack(200, 140, 3, {w: 50, h: 60}),
   I.arrow(270, 120, 380, 80, {accent: true}), I.arrow(270, 150, 380, 200),
   I.box(390, 40, 160, 80, "spam", {accent: true, titleY: 45}), I.box(390, 170, 160, 80, "not spam", {titleY: 45})
  ]},
 "classification-head": {
  alt: "A model block with a wide output layer labelled 50,257 crossed out and replaced by a small layer with two outputs.",
  key: [["Crossed", "old vocabulary head"], ["Orange", "new 2-class head"]],
  draw: I => [
   I.box(40, 90, 180, 120, "GPT-2 body", {titleY: 65}),
   I.box(270, 40, 140, 80, "50,257", {dim: true, titleY: 45}), I.cross(410, 40),
   I.box(270, 180, 140, 80, "2", {accent: true, titleY: 45}),
   I.arrow(225, 150, 265, 90, {dash: true}), I.arrow(225, 150, 265, 220, {accent: true}),
   I.text(500, 205, "ham / spam", {size: 14, weight: 600})
  ]},
 "freezing-layers": {
  alt: "A stack of twelve thin blocks, the lower ones blue with snowflake-like frozen look, the top block and head orange.",
  key: [["Blue", "frozen layers"], ["Orange", "trainable"]],
  draw: I => [
   ...Array.from({length: 12}, (_, i) => `<rect x="200" y="${255 - i * 18}" width="200" height="14" rx="3" class="${i === 11 ? "f-orange" : "f-sky"}" style="opacity:${i === 11 ? 1 : 0.6}"/>`),
   `<rect x="200" y="22" width="200" height="16" rx="3" class="f-orange"/>`, I.text(300, 13, "head + final norm", {size: 12, weight: 600}),
   I.text(470, 59, "trainable", {size: 13, weight: 600}), I.text(470, 180, "frozen", {size: 13})
  ]},
 "last-token-prediction": {
  alt: "A row of token boxes with arrows from every earlier token converging on the last box, which is orange.",
  key: [["Orange", "last token: sees everything"]],
  draw: I => [
   ...["You", "are", "a", "winner", "!"].map((t, i) => [`<rect x="${30 + i * 110}" y="170" width="95" height="44" rx="8" class="${i === 4 ? "f-orange" : "f-sky"}"/>`, I.text(78 + i * 110, 192, t, {size: 14, weight: 600})]),
   ...[0, 1, 2, 3].map(i => I.arrow(78 + i * 110, 165, 500, 162, {curve: [290 + i * 40, 60 + i * 20]})),
   I.tag(520, 250, "spam?", {w: 80})
  ]},
 "class-imbalance": {
  alt: "Left: a tall bar for ham and a short bar for spam. Right: two equal bars after balancing.",
  key: [["Left", "4,825 vs 747"], ["Right", "747 vs 747"]],
  draw: I => [
   `<path d="M40 240 H260 M340 240 H560" class="thin" fill="none"/>`,
   `<rect x="70" y="40" width="60" height="200" rx="4" class="f-sky"/>`, `<rect x="170" y="209" width="60" height="31" rx="4" class="f-orange"/>`,
   `<rect x="370" y="209" width="60" height="31" rx="4" class="f-sky"/>`, `<rect x="470" y="209" width="60" height="31" rx="4" class="f-orange"/>`,
   I.text(100, 265, "ham", {size: 12}), I.text(200, 265, "spam", {size: 12}), I.text(400, 265, "ham", {size: 12}), I.text(500, 265, "spam", {size: 12}),
   I.arrow(270, 150, 330, 150, {accent: true, label: "balance", lx: 300, ly: 130})
  ]},
 "precision-recall-f1": {
  alt: "A two by two confusion matrix with cells labelled TP, FP, FN, TN; TP highlighted orange.",
  key: [["Rows", "actual"], ["Columns", "predicted"]],
  draw: I => [
   ...[["TP", 0, 0, true], ["FN", 0, 1, false], ["FP", 1, 0, false], ["TN", 1, 1, false]].map(([t, r, c, a]) => [I.box(200 + c * 130, 50 + r * 110, 120, 100, t, {accent: a, titleY: 55, size: 20})]),
   I.text(265, 30, "pred spam", {size: 12}), I.text(395, 30, "pred ham", {size: 12}),
   I.text(130, 100, "spam", {size: 12}), I.text(130, 210, "ham", {size: 12})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
