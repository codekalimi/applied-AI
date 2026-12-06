window.CONCEPTS = [
{
 id: "cross-entropy-loss", emoji: "🎯", name: "Cross-entropy loss",
 lead: "For each position, take −log of the probability the model gave the true next token; average over all positions. Confident right = small loss, confident wrong = large loss.",
 analogy: {emoji: "🏏", title: "betting on a match", paras: [
  "Put 95% of your confidence on the winning team and you lose little; put 1% on the winner and you lose a lot. Cross-entropy charges you for how little you bet on what actually happened."],
  punch: "Pay for what you didn't bet on."},
 why: {compare: {head: ["p(correct)", "Loss"], rows: [["0.95", "0.05"], ["0.5", "0.69"], ["0.01", "4.61"], ["1/50,257", "10.8"]]}},
 steps: ["Logits (b, n, V).", "Flatten to (b·n, V).", "Targets to (b·n).", "F.cross_entropy.", "Average."],
 uses: [{t: "Everywhere", rows: [["Pre-training", "Next token"], ["Classification", "Class label"], ["Instruction tuning", "Response tokens"]]}],
 tools: "torch.nn.functional.cross_entropy.",
 helps: ["A single number to minimise"],
 hurts: ["Doesn't directly measure helpfulness"],
 oneliner: "Cross-entropy is the average −log probability of the correct next token; random guessing over GPT-2's vocabulary gives about 10.8.",
 hook: "Pay for what you didn't bet on."
},
{
 id: "perplexity-metric", emoji: "🤔", name: "Perplexity",
 lead: "e to the cross-entropy loss: roughly how many equally likely tokens the model is choosing between at each step.",
 analogy: {emoji: "🍽️", title: "a menu with N dishes", paras: [
  "Perplexity 10 means the model is as unsure as a diner choosing randomly from a 10-dish menu. Perplexity 1 means it always knows exactly what to order."],
  punch: "How big is the menu it's guessing from?"},
 why: {compare: {head: ["Loss", "Perplexity"], rows: [["10.8", "~49,000"], ["6.4", "~600"], ["3.0", "~20"], ["0.0", "1"]]}},
 steps: ["Compute loss.", "exp(loss).", "Compare only with same tokenizer."],
 uses: [{t: "Book", rows: [["Untrained GPT", "~48,700"]]}],
 tools: "torch.exp(loss).",
 helps: ["Readable progress number"],
 hurts: ["Misleading across tokenizers or on training data"],
 oneliner: "Perplexity is e^loss, the effective number of tokens the model is choosing between; compare it only across models sharing a tokenizer.",
 hook: "How big is the menu it's guessing from?"
},
{
 id: "backpropagation", emoji: "🔙", name: "Backpropagation and autograd",
 lead: "After the forward pass computes the loss, the chain rule runs backwards through every operation to get ∂loss/∂w for each parameter; PyTorch's autograd does this on loss.backward().",
 analogy: {emoji: "🛵", title: "tracing a late Swiggy order", paras: [
  "The order is 20 minutes late. Work backwards: rider waited at the restaurant, the restaurant was late because the kitchen started late. Each step's share of the delay is a gradient."],
  punch: "Trace the delay backwards."},
 why: {compare: {head: ["Step", "Call"], rows: [["Clear", "optimizer.zero_grad()"], ["Forward", "loss = calc_loss(...)"], ["Backward", "loss.backward()"], ["Update", "optimizer.step()"]]}},
 steps: ["Forward pass, record ops.", "Compute loss.", "Backward with chain rule.", "Gradients in .grad.", "Zero before next step."],
 uses: [{t: "Why it matters", rows: [["Every neural net", "Training"], ["Vanishing gradients", "Shortcuts fix (Lesson 07)"]]}],
 tools: "torch.autograd.",
 helps: ["Gradients for millions of weights automatically"],
 hurts: ["Activation memory"],
 oneliner: "Backpropagation uses the chain rule to compute every parameter's gradient from the loss; autograd does it on loss.backward(), and gradients accumulate unless zeroed.",
 hook: "Trace the delay backwards."
},
{
 id: "gradient-descent-adamw", emoji: "⛰️", name: "Gradient descent, AdamW and learning rate",
 lead: "θ ← θ − η·∇L moves weights downhill on the loss; AdamW adds momentum, per-weight step sizes and weight decay; the learning rate η sets step size, usually with warm-up and decay.",
 analogy: {emoji: "🌫️", title: "walking down a hill in fog", paras: [
  "Feel the slope and step downhill. Giant strides overshoot the valley; tiny shuffles take all night. Start carefully, stride confidently, slow down near the bottom."],
  punch: "Right-sized steps, downhill."},
 why: {compare: {head: ["LR", "Behaviour"], rows: [["Too high", "Spikes, NaN"], ["Too low", "Slow"], ["Right + schedule", "Smooth"]]}},
 steps: ["Compute gradient.", "AdamW update.", "Warm up LR.", "Decay LR.", "Clip big gradients."],
 uses: [{t: "Book", rows: [["Optimizer", "AdamW"], ["lr / wd", "0.0004 / 0.1"]]}],
 tools: "torch.optim.AdamW, lr schedulers, clip_grad_norm_.",
 helps: ["Fast, stable convergence"],
 hurts: ["Optimizer state = 2× parameters in memory"],
 oneliner: "Gradient descent steps weights against the gradient; AdamW adds momentum, adaptive steps and weight decay, and the learning rate needs warm-up, decay and clipping for stability.",
 hook: "Right-sized steps, downhill."
},
{
 id: "train-val-split", emoji: "📊", name: "Training vs validation loss",
 lead: "Hold out part of the data (10% in the book) and track its loss alongside training loss; a growing gap means the model is memorising instead of learning.",
 analogy: {emoji: "📝", title: "mocks from an unseen paper", paras: [
  "Practising only last year's paper, you'd memorise its answers. A mock from a paper you haven't seen shows whether you actually learned."],
  punch: "Test on the paper you haven't seen."},
 why: {compare: {head: ["Pattern", "Meaning"], rows: [["Both falling", "Learning"], ["Train ↓, val flat/↑", "Overfitting"], ["Both flat high", "Bug or underfitting"]]}},
 steps: ["Split 90/10.", "Shuffle train only.", "Evaluate both every N steps.", "Plot vs tokens seen.", "Act on the gap."],
 uses: [{t: "Book result", rows: [["Train", "~0.4"], ["Val", "~6.4"]]}],
 tools: "DataLoader, matplotlib.",
 helps: ["Detecting overfitting early"],
 hurts: ["Less data for training"],
 oneliner: "I track training and validation loss together; when validation stalls while training keeps falling, the model is memorising.",
 hook: "Test on the paper you haven't seen."
},
{
 id: "training-loop", emoji: "🔁", name: "The training loop",
 lead: "For each epoch and batch: zero gradients, forward pass and loss, backward, optimizer step; periodically evaluate train/val loss and print a generated sample.",
 analogy: {emoji: "🏋️", title: "a gym routine", paras: [
  "Reset the machine, do the rep, feel which muscles burned, adjust the weights, repeat. Every few sets, check your progress in the mirror."],
  punch: "Reset, rep, feel, adjust, check."},
 why: {compare: {head: ["Setting (book)", "Value"], rows: [["Epochs", "10"], ["Context", "256"], ["Batch", "2"], ["eval_freq", "5 steps"]]}},
 steps: ["model.train().", "zero_grad.", "loss.", "backward.", "step.", "evaluate (eval + no_grad)."],
 uses: [{t: "Scales to", rows: [["Fine-tuning", "Lessons 10–11"], ["Big runs", "Add DDP, BF16, schedules"]]}],
 tools: "PyTorch, train_model_simple.",
 helps: ["Visibility into learning"],
 hurts: ["Evaluation costs time"],
 oneliner: "The loop is zero_grad, forward, loss, backward, step, with periodic train/val evaluation in eval mode and a printed sample to see learning.",
 hook: "Reset, rep, feel, adjust, check."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "cross-entropy-loss": {
  alt: "A curve of minus log p falling steeply from the left, with a dot at p equals 0.01 high up and a dot at p equals 0.95 near zero.",
  key: [["Curve", "loss = −log p"], ["Dots", "bad vs good predictions"]],
  draw: I => [
   `<path d="M60 250 H560 M60 30 V250" class="thin" fill="none"/>`,
   `<path d="${"M" + Array.from({length: 60}, (_, k) => { const p = 0.01 + k * 0.0168; return `${60 + p * 500} ${250 - (-Math.log(p)) * 45}`; }).join(" L")}" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`,
   `<circle cx="65" cy="${250 - 4.6 * 45}" r="9" class="f-orange"/>`, I.text(150, 45, "p = 0.01 → 4.61", {size: 13}),
   `<circle cx="535" cy="${250 - 0.05 * 45}" r="9" class="f-orange"/>`, I.text(480, 215, "p = 0.95 → 0.05", {size: 13}),
   I.text(310, 280, "probability of the correct token →", {size: 12})
  ]},
 "perplexity-metric": {
  alt: "Two menus: a long one with many dishes labelled high perplexity and a short one with two dishes labelled low perplexity.",
  key: [["Long menu", "unsure model"], ["Short menu", "confident model"]],
  draw: I => [
   I.box(70, 30, 180, 230, "menu"), ...Array.from({length: 8}, (_, i) => `<path d="M95 ${75 + i * 22} h130" class="ln"/>`), I.text(160, 285, "perplexity 49,000", {size: 13, weight: 600}),
   I.box(350, 100, 180, 100, "menu", {accent: true}), `<path d="M375 145 h130 M375 167 h130" class="ln"/>`, I.text(440, 285, "perplexity 2", {size: 13, weight: 600})
  ]},
 "backpropagation": {
  alt: "Three boxes in a row with forward arrows on top going right and orange backward arrows below going left from a loss box.",
  key: [["Top arrows", "forward pass"], ["Orange arrows", "gradients flowing back"]],
  draw: I => [
   ...["layer 1", "layer 2", "layer 3", "loss"].map((t, i) => I.box(30 + i * 145, 110, 110, 60, t, {accent: i === 3, titleY: 35})),
   ...[0, 1, 2].map(i => [I.arrow(142 + i * 145, 125, 172 + i * 145, 125), I.arrow(172 + i * 145, 160, 142 + i * 145, 160, {accent: true})]),
   I.text(300, 80, "forward", {size: 13}), I.text(300, 210, "backward (chain rule)", {size: 13, weight: 600})
  ]},
 "gradient-descent-adamw": {
  alt: "A U-shaped valley with orange dots stepping down one side towards the bottom.",
  key: [["Valley", "loss surface"], ["Dots", "update steps"]],
  draw: I => [
   `<path d="${"M60 40 " + Array.from({length: 49}, (_, k) => { const x = 60 + k * 10; return `L${x} ${40 + 220 - ((x - 300) / 240) ** 2 * 220}`; }).join(" ")}" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`,
   ...[90, 150, 200, 240, 268, 288].map(x => `<circle cx="${x}" cy="${260 - ((x - 300) / 240) ** 2 * 220}" r="8" class="f-orange"/>`),
   I.tag(300, 285, "minimum", {w: 90})
  ]},
 "train-val-split": {
  alt: "A chart with a blue training line falling steadily and an orange validation line that flattens, with the gap shaded.",
  key: [["Blue", "training loss"], ["Orange", "validation loss"]],
  draw: I => [
   `<path d="M60 250 H560 M60 30 V250" class="thin" fill="none"/>`,
   `<polyline points="70,50 150,110 230,150 310,190 390,215 470,232 550,240" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`,
   `<polyline points="70,48 150,105 230,128 310,134 390,132 470,128 550,124" fill="none" style="stroke:#ff7a1a;stroke-width:4"/>`,
   I.text(470, 110, "validation", {size: 13}), I.text(470, 262, "training", {size: 13}), I.tag(420, 180, "gap = overfitting", {w: 150})
  ]},
 "training-loop": {
  alt: "A circular loop of five steps: zero grad, forward, loss, backward, step.",
  key: [["Circle", "one training step, repeated"]],
  draw: I => [
   `<circle cx="300" cy="150" r="105" fill="none" class="thin dash"/>`,
   ...["zero_grad", "forward", "loss", "backward", "step"].map((t, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = 300 + 105 * Math.cos(a), y = 150 + 105 * Math.sin(a); return I.box(x - 55, y - 20, 110, 40, t, {accent: t === "backward", titleY: 25, size: 13}); }),
   I.text(300, 152, "repeat", {size: 14, weight: 600})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
