window.TEACH = {
h1: "\"Your training loss looks great but the model is useless on new text. Walk me through what you'd check.\" Answering that is reading loss curves, and this lesson is how.",
lead: "I'd teach training as <b>a ladder from 'compute a loss' to 'run and diagnose a real training loop'</b>. Every rung is something that goes wrong in practice, with the curve you'd see.",
memo: {h4: "The loop to memorize", html: "<b>zero_grad → forward → loss → backward → step</b><br>evaluate train + val every N steps", note: "And loss = −log p(correct)."},
meters: ["Training skill", "Complexity"],
nextLabel: "Next rung →",
chips: [["CE", "Cross-entropy"], ["PPL", "Perplexity"], ["SPLIT", "Train/val split"], ["BACK", "Backprop"], ["ADAM", "AdamW"], ["LOOP", "Loop + eval"], ["READ", "Read curves"], ["SCHED", "Schedules + clipping"]],
ladder: [
 {name: "Cross-entropy", add: ["CE"], q: 14, c: 6, complaint: "You can score a model, but not improve it.", why: "No training yet.", fix: "F.cross_entropy(logits.flatten(0,1), targets.flatten()).", cost: "None.", measure: "10.79 untrained."},
 {name: "Perplexity", add: ["PPL"], q: 22, c: 8, complaint: "A readable number for stakeholders.", why: "Loss is hard to interpret.", fix: "exp(loss).", cost: "None.", measure: "~48,700 untrained."},
 {name: "Train/val split", add: ["SPLIT"], q: 34, c: 12, complaint: "You can tell memorising from learning.", why: "Only one loss number before.", fix: "90/10 split; separate loaders.", cost: "10% less training data.", measure: "Both losses."},
 {name: "Backprop", add: ["BACK"], q: 48, c: 18, complaint: "Gradients exist, but weights don't change.", why: "No optimizer step.", fix: "loss.backward().", cost: "Memory for activations.", measure: "param.grad populated."},
 {name: "AdamW", add: ["ADAM"], q: 62, c: 24, complaint: "Loss finally falls.", why: "Updates applied.", fix: "AdamW(lr=4e-4, weight_decay=0.1).", cost: "2× params of optimizer state.", measure: "Loss decreasing."},
 {name: "Loop + eval", add: ["LOOP"], q: 74, c: 30, complaint: "Training runs end to end with samples.", why: "Need visibility.", fix: "train_model_simple with eval_freq.", cost: "Eval time.", measure: "Curves + sample text."},
 {name: "Read curves", add: ["READ"], q: 86, c: 36, complaint: "You spot overfitting at epoch 2.", why: "Val stalls while train falls.", fix: "More data, early stopping, regularisation.", cost: "Judgement.", measure: "Gap between curves."},
 {name: "Schedules + clipping", add: ["SCHED"], q: 96, c: 42, complaint: "Big runs stay stable.", why: "Where you land.", fix: "Warm-up + cosine decay + clip_grad_norm_.", cost: "More hyperparameters.", measure: "No spikes or NaNs."}
],
principles: {h2: "Five rules for training LLMs", items: [
 ["Start at ln(V)", "A fresh model's loss should be ≈ 10.8 for GPT-2's vocabulary; if not, something's wrong."],
 ["Always watch validation", "Training loss alone hides memorisation."],
 ["Data beats epochs", "Real LLMs see each token about once."],
 ["Learning rate first", "Most instability is the LR: warm up, decay, clip."],
 ["Count tokens seen", "It's the honest progress axis."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: reading three curves", h2: "What each shape means",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Both falling together</h4><p>Healthy. Keep training or add data.</p></div><div class="card"><h4>Train falling, val flat or rising</h4><p>Overfitting (the book's case). More data, weight decay, dropout, early stopping.</p></div><div class="card"><h4>Spikes then NaN</h4><p>Learning rate too high or a bad batch. Lower LR, warm-up, gradient clipping, check data.</p></div><div class="card good"><h4>Both flat and high</h4><p>Underfitting or a bug: LR too low, labels misaligned (targets not shifted), or optimizer not stepping.</p></div></div>`}],
chooser: {h2: "What should you change?", lead: "Tick what you observe.", qs: [
 ["gap", "Validation loss far above training loss", true], ["nan", "Loss spikes or becomes NaN", false], ["flat", "Both losses stuck near 10.8", false], ["slow", "Loss falling but very slowly", false], ["small", "Dataset is tiny", true]],
 rec: a => { const c = [], w = [];
  if (a.gap) { c.push("Regularise / stop early"); w.push("Weight decay, dropout, early stopping; best of all more data."); }
  if (a.nan) { c.push("Lower LR + warm-up + clipping"); w.push("Overshooting or exploding gradients."); }
  if (a.flat) { c.push("Check the pipeline"); w.push("Targets shifted? optimizer.step() called? zero_grad?"); }
  if (a.slow) { c.push("Raise LR carefully"); w.push("Or check you're not on CPU by accident."); }
  if (a.small) { c.push("Start from pre-trained weights"); w.push("Lesson 09: load GPT-2 instead of training from scratch."); }
  if (!c.length) { c.push("Keep training"); w.push("Curves look healthy."); }
  return {chips: c, why: w}; }},
calc: {h2: "Training compute estimate", lead: "Training FLOPs ≈ 6 × parameters × tokens.", fields: [
 {id: "p", label: "Parameters (millions)", min: 10, max: 70000, step: 10, value: 124},
 {id: "t", label: "Training tokens (millions)", min: 0.1, max: 15000000, step: 0.1, value: 0.05},
 {id: "g", label: "Achieved TFLOPS (laptop ~1, A100 ~150)", min: 0.1, max: 1000, step: 0.1, value: 1}],
 compute: v => { const f = 6 * v.p * 1e6 * v.t * 1e6, s = f / (v.g * 1e12);
  const pretty = s < 120 ? s.toFixed(0) + " s" : s < 7200 ? (s / 60).toFixed(0) + " min" : s < 172800 ? (s / 3600).toFixed(1) + " h" : (s / 86400).toFixed(0) + " days";
  return {rows: [["FLOPs", Math.min(1, Math.log10(f) / 25), "", f.toExponential(2)], ["Time per epoch", Math.min(1, Math.log10(Math.max(s, 1)) / 8), s > 86400 ? "o" : "", pretty]],
   msg: `The Verdict ≈ 0.005M tokens per epoch (enter 0.005); a 7B model on 2 trillion tokens is ~8.4 × 10²² FLOPs: thousands of GPU-days.`}; }},
debug: {h2: "Training bugs", rows: [
 ["Initial loss ≠ ~10.8", "Wrong vocab size or label alignment", "Check logits shape and target shift"],
 ["Loss doesn't move", "No optimizer.step() or LR ≈ 0", "Check the loop order"],
 ["Loss falls suspiciously fast to ~0", "Causal mask missing (peeking)", "Lesson 06 mask"],
 ["Loss NaN", "LR too high, FP16 overflow", "Lower LR, clip, BF16"],
 ["Val loss rises after epoch 2", "Overfitting", "More data, early stopping"],
 ["Gradients huge from batch 2 on", "Forgot zero_grad", "optimizer.zero_grad() each step"],
 ["Sample text random after training", "Generated in train mode or wrong checkpoint", "model.eval(); load correct weights"]]},
roles: [
 {own: ["Fine-tuning runs and their dashboards"], ask: ["\"How do you know a fine-tune is overfitting?\""], build: ["A training notebook with train/val curves"], deep: "Curves, loop, chooser."},
 {own: ["Budgeting training vs buying an API"], ask: ["\"How much compute to train a 7B model?\""], build: ["A 6·N·D estimate sheet"], deep: "Calculator, stages table."},
 {own: ["Stable large training runs"], ask: ["\"What causes loss spikes and how do you fix them?\""], build: ["LR warm-up, cosine decay and clipping added to the loop"], deep: "Optimiser, debug guide."}
],
beyond: {h2: "What I'd add", items: [
 ["Appendix D extras", "Raschka's appendix adds warm-up, cosine decay and gradient clipping to this loop."],
 ["Mixed precision", "BF16 autocast halves memory and speeds training (Course 7, Lesson 08)."],
 ["Gradient accumulation", "Simulate big batches on small GPUs by summing gradients over steps."],
 ["Scaling laws", "Chinchilla: ~20 tokens per parameter for compute-optimal training."],
 ["Data quality", "Deduplication and filtering often beat architecture tweaks."]
]},
script: {h2: "45 minutes: \"Train a small language model and explain your choices.\"", lead: "A practical ML round.", tl: [
 ["0–5", "Data", "Tokenize, windows, 90/10 split, loaders."],
 ["5–12", "Loss", "Cross-entropy from logits; sanity check ≈ ln(V)."],
 ["12–22", "Loop", "zero_grad, forward, loss, backward, step, eval."],
 ["22–30", "Optimiser", "AdamW, LR, weight decay, warm-up, clipping."],
 ["30–40", "Curves", "Read overfitting, instability, underfitting."],
 ["40–45", "Scale", "6·N·D compute, tokens seen, why one epoch."]],
 good: ["\"A random model should start near ln(50,257) ≈ 10.8.\"", "\"Perplexity is e^loss.\"", "\"I compare train and val every N steps.\"", "\"Training FLOPs ≈ 6 × params × tokens.\""],
 bad: ["Only reporting training loss.", "Applying softmax before F.cross_entropy.", "Training 100 epochs on tiny data.", "No zero_grad."]},
homework: {h2: "This week: train GPT on The Verdict", weeks: [
 ["Day 1 · Loss", "Reproduce 10.79 loss and ~48,700 perplexity."],
 ["Day 2 · Loaders", "90/10 split; initial train/val losses."],
 ["Day 3 · Train", "Run 10 epochs; save samples per epoch."],
 ["Day 4 · Diagnose", "Plot curves; write three sentences on overfitting."]],
 show: ["Loss sanity check.", "Train/val plot.", "Samples from epochs 1, 5, 10."],
 why: "You'll recognise these curves in every fine-tuning job you run."},
drills: {h2: "Quick questions", practise: ["Loss?", "Curve?", "Fix?"], items: [
 ["−ln(0.5)?", "≈ 0.69."],
 ["Perplexity at loss 3?", "≈ 20."],
 ["Book's optimizer settings?", "AdamW, lr 0.0004, weight decay 0.1."],
 ["Training FLOPs for 124M params on 1B tokens?", "6 × 1.24e8 × 1e9 ≈ 7.4 × 10¹⁷."],
 ["Train 0.4, val 6.4: fix?", "More data or pre-trained weights; early stopping."]]},
capstone: {h2: "Lesson 08 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Loss and perplexity functions.</li><li>A training loop with evaluation.</li><li>Train/val curves and samples.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../09-Text-Generation-and-Decoding/index.html">Lesson 09: text generation and decoding</a> adds temperature and top-k, saves weights and loads OpenAI's GPT-2.</p></div></div>`}
};
