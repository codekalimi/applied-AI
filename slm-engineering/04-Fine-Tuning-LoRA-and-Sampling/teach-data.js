window.TEACH = {
h1: "\"How would you fine-tune a model for our use case, and what would it cost?\" A strong answer covers data, masking, LoRA/QLoRA and a cost estimate in under five minutes.",
lead: "I'd teach Session 4 as <b>a ladder from raw documents to a cheaply fine-tuned model</b>, where most of the effort is the dataset and most of the savings come from LoRA and quantisation.",
memo: {h4: "The questions to memorize", html: "Is the dataset <b>clean, diverse, deduplicated</b>?<br>Is the loss <b>masked</b> to answers?<br><b>Full</b>, <b>LoRA</b> or <b>QLoRA</b> for this size?", note: "Data first, adapters second, cost always."},
meters: ["Task quality", "GPU memory / cost"],
nextLabel: "Next step →",
chips: [["DOCS", "Documents"], ["QA", "Generated QA"], ["JUDGE", "Judged + dedup"], ["CHAT", "Chat format"], ["MASK", "Loss masking"], ["FULL", "Full FT (small)"], ["LORA", "LoRA"], ["QLORA", "QLoRA (big)"]],
ladder: [
 {name: "Documents", add: ["DOCS"], q: 5, c: 2, complaint: "Pile of filings; no training examples.", why: "Nothing to learn from.", fix: "Collect domain documents.", cost: "Storage.", measure: "Docs count."},
 {name: "Generated QA", add: ["QA"], q: 20, c: 8, complaint: "12K QA pairs from Gemini. Some wrong, some repeated.", why: "Unverified.", fix: "LLM generates QA from documents in parallel.", cost: "~$10 API.", measure: "Pair count."},
 {name: "Judged + dedup", add: ["JUDGE"], q: 35, c: 10, complaint: "Clean, diverse, correct pairs.", why: "Not in model format.", fix: "LLM judge; dedup; diversity check; readable copy.", cost: "More API calls.", measure: "Judge pass rate."},
 {name: "Chat format", add: ["CHAT"], q: 42, c: 12, complaint: "System/user/assistant JSONL with the model's tokenizer.", why: "Loss counts everything.", fix: "Apply chat template; model's own tokenizer.", cost: "CPU.", measure: "Token counts."},
 {name: "Loss masking", add: ["MASK"], q: 55, c: 12, complaint: "Training focuses on answers only.", why: "Ready to train.", fix: "Zero loss on system/question tokens.", cost: "Config flag.", measure: "Answer-token loss."},
 {name: "Full FT (small)", add: ["FULL"], q: 70, c: 30, complaint: "125M fully fine-tuned in minutes.", why: "Doesn't scale to 7B+.", fix: "Update all weights.", cost: "Cheap for small models.", measure: "Judge score vs base."},
 {name: "LoRA", add: ["LORA"], q: 72, c: 50, complaint: "Big model trainable with ~1% of parameters.", why: "Base still big in memory.", fix: "Freeze W; train A·B at rank r.", cost: "Low.", measure: "Score vs full FT."},
 {name: "QLoRA (big)", add: ["QLORA"], q: 74, c: 70, complaint: "Gemma fine-tuned on one modest GPU for a few dollars.", why: "Where you land.", fix: "4-bit frozen base + LoRA adapters.", cost: "Few $.", measure: "Score vs base; memory used."}
],
principles: {h2: "Five rules for fine-tuning", items: [
 ["The dataset is the model", "Quality, diversity and no duplicates matter more than hyperparameters."],
 ["Mask the loss", "Train on answers, not questions."],
 ["Match the tokenizer and template", "Mismatches silently ruin training and inference."],
 ["Size decides method", "Full FT for small; LoRA/QLoRA for big."],
 ["Estimate before you run", "6·N·tokens FLOPs; agree GPUs and time first."]
]},
extra: [{id: "recipe", nav: "Recipe", part: "A one-page fine-tuning recipe", h2: "What to write down before starting",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Goal</h4><p>Behaviour + eval set + base model to beat.</p></div><div class="card"><h4>Data</h4><p>Source docs, generator model, judge, size (e.g. 10–20K), dedup, split by document.</p></div><div class="card"><h4>Method</h4><p>Full / LoRA (rank, target layers) / QLoRA; loss masking; epochs; learning rate.</p></div><div class="card good"><h4>Budget</h4><p>API $ for data, GPU type × count × hours, expected tokens.</p></div></div>`}],
chooser: {h2: "Full fine-tune, LoRA or QLoRA?", lead: "Tick what's true.", qs: [
 ["small", "Model under ~1B parameters", true], ["gpu", "You have a large GPU (40–80 GB)", false], ["many", "You need several task variants of the same base", false], ["max", "You need the absolute best quality and budget allows", false]],
 rec: a => { const c = [], w = [];
  if (a.small) { c.push("Full fine-tune"); w.push("Small enough to update all weights cheaply."); }
  if (!a.small && a.gpu) { c.push("LoRA"); w.push("Fits with a BF16 base; train adapters only."); }
  if (!a.small && !a.gpu) { c.push("QLoRA"); w.push("4-bit base + LoRA fits modest GPUs."); }
  if (a.many) { c.push("Separate LoRA adapters"); w.push("One base, swap small adapters per task."); }
  if (a.max && !a.small) { c.push("Consider full FT"); w.push("Highest ceiling, highest cost; compare to LoRA on evals."); }
  return {chips: c, why: w}; }},
calc: {h2: "Will it fit in GPU memory for training?", lead: "Rough rule: full FT with Adam ≈ 16 bytes/param; LoRA ≈ base weights + small extras; QLoRA ≈ 0.5 bytes/param + extras.", fields: [
 {id: "n", label: "Parameters (billions)", min: 0.1, max: 70, step: 0.1, value: 7},
 {id: "g", label: "GPU memory (GB)", min: 8, max: 80, step: 8, value: 24}],
 compute: v => { const full = v.n * 16, lora = v.n * 2 * 1.2, q = v.n * 0.5 * 1.5 + 2;
  return {rows: [["Full FT (~16 B/param)", Math.min(1, full / 200), "", full.toFixed(0) + " GB"], ["LoRA (BF16 base)", Math.min(1, lora / 200), "", lora.toFixed(1) + " GB"], ["QLoRA (4-bit base)", Math.min(1, q / 200), "o", q.toFixed(1) + " GB"]],
   msg: `On a ${v.g} GB GPU: full FT ${full <= v.g ? "fits" : "doesn't fit"}, LoRA ${lora <= v.g ? "fits" : "doesn't fit"}, QLoRA ${q <= v.g ? "fits" : "doesn't fit"} (rough; activations depend on batch and sequence length).`}; }},
debug: {h2: "When fine-tuning goes wrong", rows: [
 ["Gibberish after fine-tuning", "Wrong tokenizer or template", "Use the base model's tokenizer and chat template"],
 ["Model parrots questions", "No loss masking", "Mask system and question tokens"],
 ["Great on train, bad on eval", "Duplicates or leakage; overfitting", "Dedup; split by document; fewer epochs"],
 ["Hallucinates when context lacks answer", "No refusal examples (RAFT)", "Add unanswerable cases with refusals"],
 ["OOM on a 7B model", "Full FT memory", "QLoRA"],
 ["LoRA underperforms", "Rank too low / wrong target layers", "Raise r; target attention and MLP"],
 ["Dataset generation stalls", "API rate limits", "Parallel keys, another provider, backoff"]]},
roles: [
 {own: ["Fine-tuning datasets and runs", "LoRA/QLoRA configs"], ask: ["\"How does LoRA work?\"", "\"What is loss masking?\"", "\"Fine-tune or RAG?\""], build: ["A QLoRA fine-tune with a judged before/after"], deep: "Ladder, LoRA calculator, masking demo."},
 {own: ["Fine-tuning budgets", "Model choice"], ask: ["\"What would fine-tuning cost us?\""], build: ["A cost and data plan for a domain fine-tune"], deep: "Cost calculator, recipe."},
 {own: ["Training infra, memory planning"], ask: ["\"Will a 13B fine-tune fit on one GPU?\""], build: ["Memory-planning sheet for full/LoRA/QLoRA"], deep: "Memory calculator."}
],
beyond: {h2: "What I'd add", items: [
 ["Hold-out eval before training", "Measure the base first so gains are real."],
 ["Mix in general data", "Limits catastrophic forgetting."],
 ["Learning-rate sweeps", "Small LR changes matter more than epochs."],
 ["Adapter merging", "Merge LoRA into weights for faster inference when done."],
 ["Sampling defaults per task", "Low temperature for extraction; higher for creative tasks."]
]},
script: {h2: "45 minutes: \"Fine-tune a model to answer questions about our contracts.\"", lead: "A fine-tuning design interview built on Session 4.", tl: [
 ["0–5", "Clarify", "Volume of docs, privacy, latency/cost targets, base model options, eval."],
 ["5–15", "Data", "LLM-generated QA from docs, judge, dedup, diversity, refusals, document split, chat format."],
 ["15–22", "Training", "Loss masking; model tokenizer/template; epochs; LR."],
 ["22–30", "Method", "Full for small; QLoRA for 7B (memory maths); LoRA rank and targets."],
 ["30–38", "Cost", "6·N·tokens; GPU type and hours; data generation API cost."],
 ["38–45", "Eval + serve", "Judged comparison vs base; RAG for facts; sampling settings; merge adapters."]],
 good: ["\"Dataset quality first.\"", "\"Mask the loss to answers.\"", "\"QLoRA for a 7B on a 24 GB GPU.\"", "\"6NT for cost.\"", "\"Beat the base on a held-out eval.\""],
 bad: ["\"Fine-tune on raw documents to memorise them.\"", "No masking.", "Different tokenizer.", "No eval.", "Full FT of 7B on a small GPU."]},
homework: {h2: "This week: QLoRA fine-tune", weeks: [
 ["Day 1 · Data", "Generate 1–2K QA pairs from documents; judge and dedup."],
 ["Day 2 · Format", "Chat template + model tokenizer; loss masking."],
 ["Day 3 · Train", "QLoRA on a 1–3B model; log loss."],
 ["Day 4 · Eval", "Judged before/after; try temperature 0.2 vs 1.0."]],
 show: ["Dataset sample.", "Training config.", "Before/after scores."],
 why: "Having actually run a QLoRA fine-tune with evals is a concrete, credible interview story."},
drills: {h2: "Scenario questions", practise: ["Name the data step.", "Name the method.", "Estimate cost or memory."], items: [
 ["LoRA on a 4096×4096 matrix at r=8: parameters?", "8 × (4096 + 4096) = 65,536 vs 16.8M full."],
 ["Fine-tuned model repeats the user's question.", "Loss not masked."],
 ["7B full FT on 24 GB GPU?", "Won't fit (~112 GB); use QLoRA."],
 ["Model output is garbled after fine-tuning.", "Tokenizer/template mismatch."],
 ["Answers too random for data extraction.", "Lower temperature / greedy."],
 ["Cost to fine-tune 3B on 50M tokens?", "6 × 3e9 × 5e7 = 9e17 FLOPs ≈ under an hour on one H100, a few dollars."],
 ["Model hallucinates when context lacks the answer.", "Add RAFT refusal examples."]]},
capstone: {h2: "Lesson 04 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Judged, deduplicated QA dataset.</li><li>Masked chat-format training data.</li><li>QLoRA fine-tune.</li><li>Before/after eval.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../05-RLHF-RLAIF-and-DPO/index.html">Lesson 05: RLHF, RLAIF and DPO</a>.</p></div></div>`}
};
