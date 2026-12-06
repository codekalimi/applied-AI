window.TEACH = {
h1: "\"We need to route 50,000 support tickets a day into 12 queues. Do we prompt GPT-4, or fine-tune something?\" This lesson is the second half of that answer.",
lead: "I'd teach classification fine-tuning as <b>a ladder from 'prompt a base model' to 'a measured, deployable classifier'</b>, each rung tied to a number you can report to a manager.",
memo: {h4: "The recipe to memorize", html: "<b>Balance → split → pad → load pre-trained → swap head → freeze most → train top → read last token → measure P/R/F1</b>", note: "Keep the reader, change the bins."},
meters: ["Classifier quality", "Effort"],
nextLabel: "Next rung →",
chips: [["PROMPT", "Prompt base model"], ["SCRATCH", "Train from scratch"], ["HEAD", "Frozen LLM + head"], ["TOP", "Unfreeze top block"], ["BAL", "Balance data"], ["METRIC", "P / R / F1"], ["THRESH", "Thresholds"], ["SHIP", "Ship + monitor"]],
ladder: [
 {name: "Prompt the base model", add: ["PROMPT"], q: 10, c: 3, complaint: "Rambling, wrong answers.", why: "Base GPT-2 can't follow instructions.", fix: "None.", cost: "None.", measure: "~random accuracy."},
 {name: "Train from scratch", add: ["SCRATCH"], q: 25, c: 30, complaint: "1,045 examples aren't enough to learn language.", why: "No prior knowledge.", fix: "Tiny model on labels.", cost: "Effort, poor results.", measure: "Overfits."},
 {name: "Frozen LLM + new head", add: ["HEAD"], q: 55, c: 10, complaint: "Big jump, but plateaus (~76%).", why: "Only the last layer adapts.", fix: "Linear(768, 2) on frozen GPT-2.", cost: "Minutes.", measure: "Train ~76%."},
 {name: "Unfreeze top block", add: ["TOP"], q: 75, c: 14, complaint: "~97% accuracy in minutes.", why: "Upper layers adapt to the task.", fix: "Last block + final norm trainable.", cost: "A few more minutes.", measure: "Val ~97%."},
 {name: "Balance data", add: ["BAL"], q: 82, c: 16, complaint: "Accuracy now means something.", why: "87% ham skewed it.", fix: "Undersample or class weights.", cost: "Less data or tuning.", measure: "Per-class accuracy."},
 {name: "Precision / recall / F1", add: ["METRIC"], q: 88, c: 18, complaint: "You know which mistakes you make.", why: "Accuracy hides error types.", fix: "Confusion matrix on test set.", cost: "None.", measure: "P, R, F1."},
 {name: "Thresholds", add: ["THRESH"], q: 93, c: 20, complaint: "Business can trade false alarms vs misses.", why: "argmax = fixed 0.5 cut-off.", fix: "Softmax probability + chosen threshold.", cost: "A decision.", measure: "PR curve."},
 {name: "Ship + monitor", add: ["SHIP"], q: 98, c: 26, complaint: "Stays accurate as spam evolves.", why: "Where you land.", fix: "Batch inference, drift monitoring, periodic retraining.", cost: "Ops.", measure: "Weekly P/R on fresh labels."}
],
principles: {h2: "Five rules for LLM classifiers", items: [
 ["Start from pre-trained", "Language knowledge is the expensive part; reuse it."],
 ["Train the top, freeze the bottom", "Best accuracy per minute on small data."],
 ["Match inference to training", "Same tokenizer, length, padding and token position."],
 ["Measure the errors that matter", "Precision, recall, F1, not just accuracy."],
 ["Try the cheap model first", "A small encoder may match a big LLM at a fraction of the cost."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: ticket routing", h2: "Prompting vs fine-tuning, with numbers",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Prompting a large API model</h4><p>50,000 tickets × ~400 tokens = 20M tokens/day. At $2 per million tokens ≈ $40/day, ~1–2 s latency, no training needed. Accuracy depends on prompt and label definitions.</p></div><div class="card"><h4>Fine-tuned small model</h4><p>A GPT-2 or DistilBERT-size classifier on one GPU or even CPU: milliseconds per ticket, near-zero marginal cost, needs a few thousand labelled tickets.</p></div><div class="card"><h4>Decision</h4><p>Few labels or changing categories → prompt first. Stable categories, high volume, latency limits → fine-tune.</p></div><div class="card good"><h4>Common path</h4><p>Prompt a big model to label data, have humans check a sample, then fine-tune a small model on those labels.</p></div></div>`}],
chooser: {h2: "Prompt or fine-tune a classifier?", lead: "Tick what's true.", qs: [
 ["labels", "You have 1,000+ labelled examples", true], ["volume", "High volume (10k+ per day)", true], ["latency", "Need < 50 ms per item", false], ["change", "Categories change often", false], ["reason", "Labels need reasoning over long documents", false]],
 rec: a => { const c = [], w = [];
  if (a.labels && (a.volume || a.latency)) { c.push("Fine-tune a small model"); w.push("Cheap, fast, accurate once labels exist."); }
  if (a.change) { c.push("Prompt a large model"); w.push("No retraining when categories change."); }
  if (a.reason) { c.push("LLM with instructions or fine-tuned LLM"); w.push("Small encoders struggle with long reasoning."); }
  if (!a.labels) { c.push("Prompt first, collect labels"); w.push("Then fine-tune on the labels."); }
  if (!c.length) { c.push("Fine-tune last block + head"); w.push("The book's recipe."); }
  return {chips: c, why: w}; }},
calc: {h2: "Prompting cost vs fine-tuned model", lead: "Daily cost of classifying with a hosted LLM.", fields: [
 {id: "n", label: "Items per day", min: 100, max: 1000000, step: 100, value: 50000},
 {id: "t", label: "Tokens per item (prompt + label)", min: 50, max: 4000, step: 50, value: 400},
 {id: "p", label: "Price per million tokens ($)", min: 0.05, max: 15, step: 0.05, value: 2}],
 compute: v => { const d = v.n * v.t / 1e6 * v.p, y = d * 365;
  return {rows: [["Per day", Math.min(1, d / 2000), d > 200 ? "o" : "", "$" + d.toFixed(0)], ["Per year", Math.min(1, y / 700000), y > 50000 ? "o" : "", "$" + y.toFixed(0)]],
   msg: `Compare with a fine-tuned small model on one modest GPU (a few hundred dollars a month) plus labelling and maintenance effort.`}; }},
debug: {h2: "Classifier bugs", rows: [
 ["Stuck at ~50% accuracy", "Head not trainable or wrong token position", "Check requires_grad; read [:, -1, :]"],
 ["Great val, bad in production", "Different max length/padding at inference", "Reuse training's tokenizer settings"],
 ["High accuracy, spam still gets through", "Imbalanced data; low recall", "Measure recall; rebalance or reweight"],
 ["Loss doesn't drop", "LR too low or everything frozen", "lr 5e-5; unfreeze last block"],
 ["Overfits quickly", "Too many layers trained on tiny data", "Freeze more; weight decay; early stop"],
 ["Shape error in loss", "Passing (b, n, 2) logits", "Use logits[:, -1, :]"],
 ["Different results each run", "No seed / dropout during eval", "torch.manual_seed; model.eval()"]]},
roles: [
 {own: ["Building and evaluating task classifiers"], ask: ["\"How would you build a spam or intent classifier with an LLM?\""], build: ["The spam classifier with a confusion matrix"], deep: "Every section."},
 {own: ["Prompt vs fine-tune decisions"], ask: ["\"When would you fine-tune instead of prompting?\""], build: ["A cost/latency comparison"], deep: "Worked example, chooser, calculator."},
 {own: ["Cheap, fast inference for classifiers"], ask: ["\"How do you serve 50k classifications a day?\""], build: ["Batch inference benchmark on CPU vs GPU"], deep: "Use-it section, layers widget."}
],
beyond: {h2: "What I'd add", items: [
 ["LoRA for classification", "Train small adapters instead of whole blocks (Course 6)."],
 ["Mean pooling vs last token", "Average token outputs or use the last non-pad token."],
 ["Calibration", "Make predicted probabilities match real frequencies."],
 ["Active learning", "Label the examples the model is least sure about."],
 ["Embedding + logistic regression", "Often a strong, cheap baseline."]
]},
script: {h2: "45 minutes: \"Design a spam classifier using an LLM.\"", lead: "An Applied AI design-and-build round.", tl: [
 ["0–5", "Clarify", "Volume, latency, label quality, cost of each error type."],
 ["5–12", "Data", "Imbalance, balancing, split, length distribution."],
 ["12–22", "Model", "Pre-trained base, new head, freezing strategy, last token."],
 ["22–30", "Training", "Cross-entropy, AdamW, epochs, curves."],
 ["30–38", "Evaluation", "Confusion matrix, P/R/F1, thresholds."],
 ["38–45", "Production", "Batching, monitoring drift, retraining; cheaper alternatives."]],
 good: ["\"Only the last token has seen the full message.\"", "\"Train on cross-entropy, report accuracy and F1.\"", "\"Freeze lower layers to avoid overfitting 1k examples.\"", "\"I'd compare against a small encoder baseline.\""],
 bad: ["Reporting only accuracy on imbalanced data.", "Training all layers on tiny data by default.", "Reading the first token's output.", "Different preprocessing at inference."]},
homework: {h2: "This week: build the spam classifier", weeks: [
 ["Day 1 · Data", "Download, balance, split; check lengths."],
 ["Day 2 · Model", "Load GPT-2, swap head, freeze/unfreeze; count trainable params."],
 ["Day 3 · Train", "5 epochs; plot loss and accuracy."],
 ["Day 4 · Evaluate", "Confusion matrix and F1 on the test set; try 0 vs 1 vs 2 unfrozen blocks."]],
 show: ["Trainable-parameter count.", "Curves.", "Test confusion matrix and F1."],
 why: "Classification is the most common first LLM fine-tuning job in companies."},
drills: {h2: "Quick questions", practise: ["Shape?", "Which layers?", "Which metric?"], items: [
 ["Logits shape with the new head for (8, 120) input?", "(8, 120, 2)."],
 ["Split sizes?", "1,045 / 149 / 300."],
 ["TP 90, FP 10, FN 30: precision and recall?", "0.90 and 0.75."],
 ["Why pad to 120?", "Longest training message is 120 tokens."],
 ["Book's final test accuracy?", "≈ 96%."]]},
capstone: {h2: "Lesson 10 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Balanced, split dataset and loaders.</li><li>Fine-tuned GPT-2 classifier.</li><li>Confusion matrix and F1 report.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../11-Instruction-Fine-Tuning-and-Evaluation/index.html">Lesson 11: instruction fine-tuning</a> teaches GPT-2 to follow any instruction.</p></div></div>`}
};
