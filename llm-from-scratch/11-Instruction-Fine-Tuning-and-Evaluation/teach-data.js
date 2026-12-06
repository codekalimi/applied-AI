window.TEACH = {
h1: "\"We fine-tuned a model on our support transcripts and now it never stops talking.\" That's a missing end-of-text target, and it's one of a dozen instruction-tuning bugs this lesson prevents.",
lead: "I'd teach instruction fine-tuning as <b>a ladder from 'just keep pre-training on Q&A text' to 'a measured instruction model'</b>. Each rung is a data or loss decision with a visible symptom.",
memo: {h4: "The recipe to memorize", html: "<b>template → pad per batch → shift targets → keep 1 EOS → −100 the rest → train → strip prompt → judge</b>", note: "Format, mask, train, evaluate."},
meters: ["Assistant quality", "Effort"],
nextLabel: "Fix the next symptom →",
chips: [["RAW", "Raw Q&A text"], ["TMPL", "Template"], ["PAD", "Dynamic padding"], ["IGN", "−100 masking"], ["EOS", "Keep EOS"], ["SIZE", "Bigger base"], ["EXTRACT", "Strip prompt"], ["JUDGE", "LLM judge"]],
ladder: [
 {name: "Raw Q&A text", add: ["RAW"], q: 15, c: 5, complaint: "Model can't tell where the question ends.", why: "No consistent structure.", fix: "Nothing yet.", cost: "None.", measure: "Answers bleed into prompts."},
 {name: "Template", add: ["TMPL"], q: 32, c: 8, complaint: "Answers in the right slot, but training is slow.", why: "Padding to the dataset maximum.", fix: "Alpaca format.", cost: "Template tokens.", measure: "Answers after ### Response:."},
 {name: "Dynamic padding", add: ["PAD"], q: 42, c: 12, complaint: "Faster, but the model learns to output padding.", why: "Padding counted in the loss.", fix: "Pad per batch.", cost: "Custom collate.", measure: "Tokens per batch."},
 {name: "−100 masking", add: ["IGN"], q: 55, c: 15, complaint: "Clean loss, but the model never stops.", why: "All padding masked, including the end signal.", fix: "Targets −100 on padding.", cost: "None.", measure: "Loss ignores padding."},
 {name: "Keep one EOS", add: ["EOS"], q: 66, c: 16, complaint: "Answers end cleanly.", why: "Model learns the stop token.", fix: "Keep first pad as target.", cost: "None.", measure: "Answer lengths."},
 {name: "Bigger base model", add: ["SIZE"], q: 78, c: 24, complaint: "Answers become sensible.", why: "124M too weak.", fix: "GPT-2 medium 355M.", cost: "Download + compute.", measure: "Judge score."},
 {name: "Strip prompt", add: ["EXTRACT"], q: 86, c: 26, complaint: "Clean responses to evaluate and show.", why: "Output echoes the prompt.", fix: "Slice off input text + tag.", cost: "None.", measure: "Response-only JSON."},
 {name: "LLM judge", add: ["JUDGE"], q: 96, c: 32, complaint: "A number you can track across versions.", why: "Where you land.", fix: "Ollama Llama scoring 0–100, temp 0.", cost: "Judge validation.", measure: "Average score."}
],
principles: {h2: "Five rules for instruction tuning", items: [
 ["One template, everywhere", "Training and inference must match exactly."],
 ["Never learn from padding", "−100 on extra pad positions."],
 ["Always learn to stop", "Keep one end-of-text target."],
 ["Quality over quantity", "A thousand clean examples beat a hundred thousand noisy ones."],
 ["Evaluate with a fixed judge", "Same judge model, prompt, seed and temperature across versions."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: the support bot that never stops", h2: "Diagnose with the collate output",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Symptom</h4><p>Fine-tuned bot answers correctly, then keeps writing new fake customer turns until max tokens.</p></div><div class="card"><h4>Check</h4><p>Print one batch's targets: every padding position is −100, including the one right after the answer. The model never saw "end here" as a target.</p></div><div class="card"><h4>Fix</h4><p>Keep the first end-of-text target; pass eos_id at generation; add a stop string for the next turn marker.</p></div><div class="card good"><h4>Result</h4><p>Answers end after the response, token costs drop, and the UI stops showing hallucinated turns.</p></div></div>`}],
chooser: {h2: "Which fine-tuning path?", lead: "Tick what's true.", qs: [
 ["base", "Starting from a base (not instruct) model", true], ["instr", "Starting from an instruct/chat model", false], ["small", "Under 5,000 examples", true], ["gpu", "Limited GPU memory", false], ["style", "Need a specific tone or format", false]],
 rec: a => { const c = [], w = [];
  if (a.base) { c.push("Alpaca-style template"); w.push("Any consistent template works; Alpaca is simple."); }
  if (a.instr) { c.push("Use the model's chat template"); w.push("apply_chat_template keeps its learned format."); }
  if (a.small) { c.push("Few epochs, small LR"); w.push("2–3 epochs, lr ~5e-5 or LoRA defaults; watch val loss."); }
  if (a.gpu) { c.push("LoRA / QLoRA"); w.push("Train adapters instead of all weights (Course 6)."); }
  if (a.style) { c.push("Curate examples in that style"); w.push("The model copies the examples' format and tone."); }
  if (!c.length) { c.push("Book recipe"); w.push("GPT-2 medium, Alpaca, −100 masking."); }
  return {chips: c, why: w}; }},
calc: {h2: "Padding waste: dynamic vs fixed", lead: "Tokens processed per epoch.", fields: [
 {id: "n", label: "Examples", min: 100, max: 100000, step: 100, value: 935},
 {id: "avg", label: "Average example length (tokens)", min: 20, max: 2000, step: 10, value: 80},
 {id: "bmax", label: "Average batch-longest length", min: 20, max: 2000, step: 10, value: 110},
 {id: "dmax", label: "Dataset-longest length", min: 20, max: 4000, step: 10, value: 400}],
 compute: v => { const real = v.n * v.avg, dyn = v.n * v.bmax, fix = v.n * v.dmax;
  return {rows: [["Real tokens", Math.min(1, real / fix), "", (real / 1e3).toFixed(0) + "k"], ["Dynamic padding", Math.min(1, dyn / fix), "", (dyn / 1e3).toFixed(0) + "k"], ["Pad to dataset max", 1, "o", (fix / 1e3).toFixed(0) + "k"]],
   msg: `Dynamic padding processes ${(fix / dyn).toFixed(1)}× fewer tokens than padding everything to the longest example.`}; }},
debug: {h2: "Instruction-tuning bugs", rows: [
 ["Never stops generating", "EOS target masked or eos_id not passed", "Keep first pad target; eos_id=50256"],
 ["Outputs end with lots of padding text", "Padding not masked", "−100 on extra padding"],
 ["Answers ignore the instruction at inference", "Different template than training", "Use format_input exactly"],
 ["Response includes the prompt", "No extraction step", "Slice off input_text and the tag"],
 ["Validation loss rising after epoch 1", "Overfitting small data", "Fewer epochs, lower LR, more data"],
 ["Judge returns text, not numbers", "Prompt not strict", "\"Respond with the integer only\"; skip unparseable"],
 ["Scores change run to run", "Judge sampling", "temperature 0, fixed seed"]]},
roles: [
 {own: ["Fine-tuning small models for product tasks"], ask: ["\"Walk me through preparing instruction data.\""], build: ["The book's SFT pipeline on your own 500 examples"], deep: "Format, collate, train, extract."},
 {own: ["Deciding prompt vs RAG vs fine-tune"], ask: ["\"When is instruction tuning worth it?\""], build: ["A decision note with cost and quality numbers"], deep: "What changes, evaluation."},
 {own: ["Training efficiency"], ask: ["\"How do you reduce padding waste?\""], build: ["Dynamic padding + sequence packing benchmark"], deep: "Collate, calculator."}
],
beyond: {h2: "What I'd add", items: [
 ["Instruction masking experiment", "Compare loss on responses only vs full text."],
 ["Sequence packing", "Concatenate examples to fill context and remove padding entirely."],
 ["LoRA SFT", "Fine-tune 355M or 7B models on a laptop GPU with adapters."],
 ["DPO after SFT", "Preference tuning on chosen vs rejected answers (Raschka's bonus notebook)."],
 ["Judge validation", "Correlate judge scores with human ratings before trusting them (Course 5)."]
]},
script: {h2: "45 minutes: \"Fine-tune an open model to follow our instructions.\"", lead: "Applied AI design round.", tl: [
 ["0–5", "Clarify", "Base vs instruct model, data size, target behaviours, budget."],
 ["5–15", "Data", "Template, quality checks, split, dedup."],
 ["15–25", "Batching + loss", "Dynamic padding, −100, EOS, optional instruction masking."],
 ["25–32", "Training", "LR, epochs, full vs LoRA, curves."],
 ["32–40", "Evaluation", "Held-out set, LLM judge with fixed settings, human spot checks."],
 ["40–45", "Next", "Preference tuning, safety, deployment."]],
 good: ["\"Same template at training and inference.\"", "\"−100 so padding doesn't teach anything.\"", "\"Keep one EOS so it learns to stop.\"", "\"Validate the judge against humans.\""],
 bad: ["Padding everything to the max length.", "No end-of-text in targets.", "Evaluating only by reading a few outputs.", "Changing the judge between versions."]},
homework: {h2: "This week: build a mini instruction model", weeks: [
 ["Day 1 · Data", "Format 1,100 examples; print three in Alpaca format."],
 ["Day 2 · Collate", "Implement custom_collate_fn; verify −100 and the kept EOS."],
 ["Day 3 · Train", "Fine-tune GPT-2 medium for 2 epochs; save weights."],
 ["Day 4 · Evaluate", "Extract responses; score with Ollama; compare base vs tuned."]],
 show: ["A collate printout.", "Loss curves.", "Average judge score before and after."],
 why: "This is the core of every company's 'fine-tune our own model' project."},
drills: {h2: "Quick questions", practise: ["Mask?", "Template?", "Eval?"], items: [
 ["Split sizes for 1,100 at 85/10/5?", "935 / 110 / 55."],
 ["Default ignore_index?", "−100."],
 ["Which pad token is kept as a target?", "The first one after the response (end-of-text)."],
 ["Judge settings for repeatability?", "Temperature 0, fixed seed, fixed prompt."],
 ["GPT-2 medium size?", "355M parameters, 24 layers, 1,024 wide, 16 heads."]]},
capstone: {h2: "Lesson 11 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Formatted dataset and collate function.</li><li>Fine-tuned GPT-2 medium.</li><li>Judge scores before vs after.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../12-BERT-Masked-LM-and-Modern-Architectures/index.html">Lesson 12: BERT, masked LM and modern architectures</a> closes the course: how BERT is trained, and what changed between GPT-2 and today's LLMs.</p></div></div>`}
};
