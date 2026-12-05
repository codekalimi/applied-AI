window.TEACH = {
h1: "\"Walk me through how an LLM is trained.\" Pretraining is the first half of that answer, and knowing why you usually skip it is the second.",
lead: "I'd teach Session 3 as <b>a ladder from raw text to a hosted model</b>, each rung one pipeline phase with its cost. The interview value isn't in running it yourself; it's in explaining every step, the loss, the compute, and when not to pretrain.",
memo: {h4: "The questions to memorize", html: "Is the data <b>clean and deduplicated</b>?<br>What does the <b>loss / perplexity</b> say?<br>Should we <b>pretrain at all</b>, or fine-tune?", note: "Pretraining teaches language; fine-tuning teaches the job."},
meters: ["Model capability", "Compute cost"],
nextLabel: "Next phase →",
chips: [["RAW", "Raw text"], ["CLEAN", "Clean + dedup"], ["TOK", "Tokenizer"], ["SHARD", "Token shards"], ["ARCH", "Architecture"], ["TRAIN", "GPU training"], ["PUB", "Publish + host"], ["FT", "Fine-tune next"]],
ladder: [
 {name: "Raw text", add: ["RAW"], q: 5, c: 2, complaint: "Billions of tokens of filings and case law. Messy and repetitive.", why: "Unprocessed.", fix: "Stream the datasets.", cost: "Storage.", measure: "Token count."},
 {name: "Clean + dedup", add: ["CLEAN"], q: 15, c: 6, complaint: "Clean, unique text. Still just characters.", why: "Model needs tokens.", fix: "Text cleaning; remove repeated documents and boilerplate.", cost: "CPU time.", measure: "Clean tokens (~2.19B)."},
 {name: "Tokenizer", add: ["TOK"], q: 25, c: 8, complaint: "BPE vocabulary of 16,384 tokens with domain words like 'plaintiff'.", why: "Text not yet converted.", fix: "Train BPE on the cleaned corpus.", cost: "CPU.", measure: "Tokens per word."},
 {name: "Token shards", add: ["SHARD"], q: 35, c: 12, complaint: "Train/val shards ready.", why: "No model yet.", fix: "Tokenise to binary shards; 99/1 split.", cost: "CPU.", measure: "Shard sizes."},
 {name: "Architecture", add: ["ARCH"], q: 45, c: 14, complaint: "125M Llama-like decoder defined.", why: "Untrained.", fix: "768 dims, 12 layers/heads, RMSNorm, RoPE, SwiGLU.", cost: "Design time.", measure: "Parameter count."},
 {name: "GPU training", add: ["TRAIN"], q: 65, c: 40, complaint: "Loss 3.6 → 2.6; fluent but useless continuations.", why: "Only learned to continue text.", fix: "Next-token cross-entropy; 8×H100 data parallel.", cost: "~$57 for 5 epochs.", measure: "Train/val loss, perplexity."},
 {name: "Publish + host", add: ["PUB"], q: 72, c: 44, complaint: "On Hugging Face with a web demo.", why: "Still can't follow instructions or answer.", fix: "Push weights + tokenizer; Vercel front end.", cost: "Low.", measure: "Demo works."},
 {name: "Fine-tune next", add: ["FT"], q: 90, c: 50, complaint: "Instruction and QA fine-tuning make it useful (Lesson 4).", why: "Where you go next.", fix: "SFT/LoRA on an existing or this base.", cost: "Much cheaper than pretraining.", measure: "Judged task scores."}
],
principles: {h2: "Five rules for pretraining", items: [
 ["Smoke-test first", "Run the pipeline on a slice before paying for GPUs."],
 ["Data quality beats size", "Clean and deduplicate; contaminated validation lies."],
 ["CPU for data, GPU for training", "Don't rent GPUs for tokenisation."],
 ["Parallel = faster, not cheaper", "Same GPU-hours, shorter wall time."],
 ["Usually don't", "Fine-tune an existing model unless you're learning or have no base."]
]},
extra: [{id: "params", nav: "Parameter maths", part: "Where 125M parameters come from", h2: "A quick estimate interviewers like",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Embeddings</h4><p>16,384 × 768 ≈ 12.6M.</p></div><div class="card"><h4>Per block</h4><p>Attention ≈ 4 × 768² ≈ 2.4M; SwiGLU MLP ≈ 3 × 768 × ~2,048 ≈ 4.7M; ≈ 7M per block.</p></div><div class="card"><h4>12 blocks</h4><p>≈ 85M.</p></div><div class="card good"><h4>Total</h4><p>≈ 12.6M + 85M + output projection (12.6M if untied) ≈ 110–125M.</p></div></div>`}],
chooser: {h2: "Pretrain or fine-tune?", lead: "Tick what's true.", qs: [
 ["learn", "The goal is to learn how training works", false], ["base", "A good open model exists for your language/domain", true], ["budget", "You have a large compute budget", false], ["lang", "Your language or domain is badly covered by existing models", false]],
 rec: a => { const c = [], w = [];
  if (a.learn) { c.push("Pretrain a tiny model"); w.push("12M–125M on a small corpus: cheap and educational."); }
  if (a.base) { c.push("Fine-tune the existing model"); w.push("Far cheaper and better than pretraining from scratch."); }
  if (a.lang && a.budget) { c.push("Continued pretraining"); w.push("Extend an existing model on your domain text, then fine-tune."); }
  if (!a.base && !a.budget && !a.learn) { c.push("RAG with an API model"); w.push("No base and no budget: retrieval first."); }
  return {chips: c, why: w}; }},
calc: {h2: "Rough training compute and cost", lead: "Training FLOPs ≈ 6 × parameters × tokens (forward + backward).", fields: [
 {id: "n", label: "Parameters (millions)", min: 10, max: 2000, step: 5, value: 125},
 {id: "t", label: "Training tokens (billions, all epochs)", min: 0.1, max: 50, step: 0.1, value: 10},
 {id: "g", label: "GPUs", min: 1, max: 16, value: 8},
 {id: "f", label: "Effective TFLOPs per GPU (H100 ≈ 300–400 at good utilisation)", min: 20, max: 600, step: 10, value: 300},
 {id: "p", label: "Price per GPU-hour ($)", min: 0.5, max: 8, step: 0.1, value: 4}],
 compute: v => { const fl = 6 * v.n * 1e6 * v.t * 1e9, sec = fl / (v.g * v.f * 1e12), hrs = sec / 3600, cost = hrs * v.g * v.p;
  return {rows: [["Wall-clock hours", Math.min(1, hrs / 24), "", hrs.toFixed(2) + " h"], ["Cost", Math.min(1, cost / 500), "o", "$" + cost.toFixed(0)]],
   msg: `6 × ${v.n}M × ${v.t}B ≈ ${(fl / 1e18).toFixed(1)} × 10¹⁸ FLOPs → about <b>${(hrs * 60).toFixed(0)} minutes</b> on ${v.g} GPUs and <b>$${cost.toFixed(0)}</b>. The course's 5-epoch run cost ~$57, in the same ballpark once real utilisation and overheads are included.`}; }},
debug: {h2: "When a pretraining run goes wrong", rows: [
 ["Pipeline fails after hours", "No smoke test", "Run every phase on a small slice first"],
 ["Validation loss suspiciously low", "Validation data overlaps training", "Separate splits; check dedup across them"],
 ["Model repeats boilerplate", "Duplicates not removed", "Deduplicate documents and frequent boilerplate"],
 ["GPU bill for tokenisation", "Wrong hardware per phase", "CPU for data phases, GPU for training"],
 ["Training stops when laptop sleeps", "Agent session tied to terminal", "tmux on an always-on machine"],
 ["Fluent but useless answers", "Only pretrained", "Instruction/QA fine-tuning + RAG"],
 ["Resumed training breaks", "Tokenizer mismatch with checkpoint", "Use the checkpoint's own tokenizer"]]},
roles: [
 {own: ["Understanding training pipelines", "Choosing base models", "Fine-tuning"], ask: ["\"How is an LLM trained?\"", "\"What is perplexity?\"", "\"Pretrain or fine-tune?\""], build: ["A tiny pretrained model with a written pipeline and loss curve"], deep: "Ladder, perplexity widget, parameter maths."},
 {own: ["Build-vs-buy for models", "Compute budgets"], ask: ["\"Should we train our own model?\""], build: ["A cost estimate for pretraining vs fine-tuning vs API"], deep: "Calculator, chooser."},
 {own: ["GPU clusters and data pipelines", "Distributed training"], ask: ["\"How does data parallel training work?\""], build: ["A multi-GPU training job with checkpointing"], deep: "Compute section, debug table."}
],
beyond: {h2: "What I'd add", items: [
 ["Chinchilla rule of thumb", "Compute-optimal training uses ~20 tokens per parameter (125M → ~2.5B tokens)."],
 ["Learning-rate schedule", "Warm-up then cosine decay; it matters a lot."],
 ["Mixed precision", "BF16 training halves memory and speeds up GPUs."],
 ["Eval during training", "Track validation loss and a few prompts at each checkpoint."],
 ["Data mixture", "Domain vs general text ratio changes what the model is good at."]
]},
script: {h2: "45 minutes: \"Explain how you'd train a small domain model.\"", lead: "A fundamentals interview built on Session 3.", tl: [
 ["0–5", "Clarify", "Domain, data available, budget, whether a base model exists."],
 ["5–12", "Decide", "Usually fine-tune an existing model; pretrain only if nothing fits or to learn."],
 ["12–22", "Data", "Stream, clean, deduplicate, BPE tokenizer, shards, validation split."],
 ["22–30", "Model", "Decoder-only: embeddings, attention with RoPE, SwiGLU MLP, norms, projection; parameter estimate."],
 ["30–38", "Train", "Next-token cross-entropy, perplexity, data parallel GPUs, checkpoints, cost (6·N·T FLOPs)."],
 ["38–45", "After", "Publish, instruction/QA fine-tuning, RAG for facts, evals."]],
 good: ["\"Clean and deduplicate before tokenising.\"", "\"Perplexity is e to the loss.\"", "\"Training FLOPs ≈ 6NT.\"", "\"A 125M model holds tens of MB of knowledge, so add RAG.\"", "\"Usually fine-tune instead.\""],
 bad: ["\"We'd pretrain our own GPT.\"", "Skipping deduplication.", "No validation split.", "Confusing parameters with knowledge.", "No cost estimate."]},
homework: {h2: "This week: pretrain something tiny", weeks: [
 ["Day 1 · Data", "Pick a small corpus (a few hundred MB); clean and deduplicate."],
 ["Day 2 · Tokenizer", "Train a BPE tokenizer; inspect domain tokens."],
 ["Day 3 · Train", "Train a 10–20M model for an hour on a free or cheap GPU; plot loss."],
 ["Day 4 · Explain", "Write a one-page explanation with perplexity and cost."]],
 show: ["Loss curve.", "Sample generations.", "Your cost and parameter estimates."],
 why: "Being able to explain training end to end sets you apart from people who only call APIs."},
drills: {h2: "Scenario questions", practise: ["Name the phase.", "Do the maths.", "Decide pretrain vs fine-tune."], items: [
 ["Loss is 2.3. Perplexity?", "e^2.3 ≈ 10."],
 ["Model gives right token 0.95 each time. Perplexity?", "≈ 1.05."],
 ["Estimate FLOPs to train 125M on 2.5B tokens.", "6 × 125M × 2.5B ≈ 1.9 × 10¹⁸."],
 ["Tokenisation is running on 8 H100s.", "Waste: move data phases to CPU."],
 ["Validation loss far below training loss.", "Probably leakage between splits."],
 ["Startup wants its own LLM for legal docs.", "Fine-tune an open model + RAG; pretraining rarely pays."],
 ["Your 125M model can't recall case details.", "Too little capacity (~25–30 MB knowledge); use RAG."]]},
capstone: {h2: "Lesson 03 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Clean, deduplicated corpus.</li><li>BPE tokenizer.</li><li>A tiny trained model with loss curve.</li><li>Published weights + demo.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../04-Fine-Tuning-LoRA-and-Sampling/index.html">Lesson 04: fine-tuning, LoRA and sampling</a>.</p></div></div>`}
};
