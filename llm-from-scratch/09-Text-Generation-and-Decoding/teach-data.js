window.TEACH = {
h1: "\"Our support bot gives different answers to the same question, and sometimes rambles forever.\" That's two decoding settings and a missing stop token.",
lead: "I'd teach decoding as <b>a ladder of generation rules, each fixing a complaint users actually make</b>, and then show that none of it matters until the model has good weights.",
memo: {h4: "The order to memorize", html: "logits → <b>top-k / top-p</b> (cut tail) → <b>÷ temperature</b> → softmax → sample → stop at <b>EOS</b>", note: "Cut, scale, sample, stop."},
meters: ["Output quality", "Control complexity"],
nextLabel: "Fix the next complaint →",
chips: [["ARGMAX", "Greedy"], ["SAMPLE", "Sampling"], ["TEMP", "Temperature"], ["TOPK", "Top-k"], ["TOPP", "Top-p"], ["EOS", "Stop token"], ["SAVE", "Checkpoints"], ["PRE", "Pre-trained weights"]],
ladder: [
 {name: "Greedy", add: ["ARGMAX"], q: 15, c: 4, complaint: "Same bland, repetitive text every time.", why: "Always the top token.", fix: "argmax.", cost: "None.", measure: "Repetition rate."},
 {name: "Pure sampling", add: ["SAMPLE"], q: 25, c: 8, complaint: "Varied, but sometimes nonsense ('pizza').", why: "Tail tokens get picked.", fix: "torch.multinomial.", cost: "Non-determinism.", measure: "Odd-token rate."},
 {name: "Temperature", add: ["TEMP"], q: 40, c: 12, complaint: "You can dial creativity, but the tail still leaks at high T.", why: "Flattening lifts junk too.", fix: "softmax(logits / T).", cost: "One knob.", measure: "Diversity vs errors."},
 {name: "Top-k", add: ["TOPK"], q: 55, c: 16, complaint: "No junk, but k is wrong when the model is very sure or very unsure.", why: "Fixed shortlist size.", fix: "Keep k best logits.", cost: "One knob.", measure: "Coherence."},
 {name: "Top-p", add: ["TOPP"], q: 66, c: 20, complaint: "Shortlist adapts to confidence.", why: "Cumulative cut-off.", fix: "Nucleus sampling.", cost: "One knob.", measure: "Coherence across prompts."},
 {name: "Stop token", add: ["EOS"], q: 76, c: 24, complaint: "Answers end cleanly instead of rambling.", why: "No stopping rule.", fix: "Break on EOS; max_new_tokens.", cost: "Model must learn EOS.", measure: "Answer length."},
 {name: "Checkpoints", add: ["SAVE"], q: 84, c: 28, complaint: "Training can resume; models can be shipped.", why: "Work lost on restart.", fix: "state_dict + optimizer state.", cost: "Disk.", measure: "Resume works."},
 {name: "Pre-trained weights", add: ["PRE"], q: 96, c: 34, complaint: "Text is actually good.", why: "Where you land.", fix: "Load GPT-2; match config.", cost: "Download + mapping.", measure: "Coherent continuations."}
],
principles: {h2: "Five rules for generation", items: [
 ["Decoding doesn't add knowledge", "It only chooses from what the model predicts."],
 ["Temperature 0 for determinism", "Extraction, classification, code."],
 ["Cut the tail before you heat", "Top-k/top-p, then temperature."],
 ["Always have a stop rule", "EOS plus max tokens."],
 ["Match the architecture to the weights", "Every shape and bias flag must line up."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: settings per product", h2: "Same model, different decoding",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Invoice field extraction</h4><p>Temperature 0, max tokens small, JSON stop. Repeatable output for tests.</p></div><div class="card"><h4>Customer support chat</h4><p>Temperature 0.3–0.7, top-p 0.9, EOS stop. Natural but on-topic.</p></div><div class="card"><h4>Marketing taglines</h4><p>Temperature 1.0, top-p 0.95, generate 5 and let a human pick.</p></div><div class="card good"><h4>Evals</h4><p>Run evals at the production settings; temperature changes measured quality.</p></div></div>`}],
chooser: {h2: "Pick decoding settings", lead: "Tick what's true for your feature.", qs: [
 ["det", "Need the same output for the same input", true], ["creative", "Want variety and creativity", false], ["long", "Long answers that tend to repeat", false], ["struct", "Structured output (JSON, labels)", false], ["ramble", "Answers run on too long", false]],
 rec: a => { const c = [], w = [];
  if (a.det || a.struct) { c.push("Temperature 0 (greedy)"); w.push("Deterministic; best for extraction and labels."); }
  if (a.creative) { c.push("T 0.8–1.0 + top-p 0.9–0.95"); w.push("Variety without junk tokens."); }
  if (a.long) { c.push("Sampling + repetition penalty"); w.push("Greedy loops; light sampling breaks them."); }
  if (a.ramble) { c.push("EOS + max_new_tokens + stop strings"); w.push("And instruction-tuned data with EOS at the end."); }
  if (!c.length) { c.push("T 0.7, top-p 0.9"); w.push("Reasonable chat default."); }
  return {chips: c, why: w}; }},
calc: {h2: "Temperature on two logits", lead: "See how T changes the gap between the top two tokens.", fields: [
 {id: "a", label: "Top logit (forward)", min: 0, max: 10, step: 0.01, value: 6.75},
 {id: "b", label: "Second logit (toward)", min: 0, max: 10, step: 0.01, value: 6.28},
 {id: "t", label: "Temperature", min: 0.05, max: 5, step: 0.05, value: 1}],
 compute: v => { const ea = 1, eb = Math.exp((v.b - v.a) / v.t), pa = ea / (ea + eb), pb = eb / (ea + eb);
  return {rows: [["P(top)", pa, "o", (pa * 100).toFixed(1) + "%"], ["P(second)", pb, "", (pb * 100).toFixed(1) + "%"]],
   msg: `Ratio = e^((${v.a} − ${v.b}) / ${v.t}) = ${(pa / pb).toFixed(2)}×. Lower T widens the ratio; higher T shrinks it towards 1.`}; }},
debug: {h2: "Generation bugs", rows: [
 ["Same output every time", "temperature=0 / greedy", "Use sampling if variety is wanted"],
 ["Random gibberish words", "High T without top-k/top-p", "Add top-p 0.9 or lower T"],
 ["Never stops", "No EOS learned or checked", "Check eos_id; set max_new_tokens"],
 ["Loaded GPT-2 outputs garbage", "qkv_bias False or wrong context length", "Match OpenAI config"],
 ["Shape mismatch while loading", "Dense weights not transposed or QKV not split", "Use assign() with .T and np.split"],
 ["Resumed training jumps in loss", "Optimizer state not restored", "Save and load optimizer_state_dict"],
 ["Different outputs in eval", "Dropout on", "model.eval()"]]},
roles: [
 {own: ["Decoding settings per feature", "Evals at production settings"], ask: ["\"Why does temperature 0 still vary across providers?\""], build: ["A notebook comparing outputs across T and top-p"], deep: "Sampler, chooser, worked example."},
 {own: ["Model and serving choices"], ask: ["\"How do decoding settings affect cost and latency?\""], build: ["Guidelines per product surface"], deep: "Stop rules, settings table."},
 {own: ["Serving and checkpoints"], ask: ["\"How do you convert weights between frameworks?\""], build: ["A TF → PyTorch weight loader with shape checks"], deep: "Save/load, GPT-2 mapping."}
],
beyond: {h2: "What I'd add", items: [
 ["Beam search", "Keeps several candidate sequences; common in translation, rare in chat."],
 ["Repetition and frequency penalties", "Down-weight tokens already generated."],
 ["Min-p sampling", "Keep tokens above a fraction of the top probability."],
 ["Constrained decoding", "Force valid JSON or a grammar (structured outputs)."],
 ["Speculative decoding", "A small model drafts tokens; the big one verifies (Course 6)."]
]},
script: {h2: "45 minutes: \"Explain and implement LLM decoding.\"", lead: "Applied AI round mixing code and product sense.", tl: [
 ["0–5", "Distribution", "Last hidden state → logits → softmax."],
 ["5–15", "Strategies", "Greedy, sampling, temperature, top-k, top-p."],
 ["15–25", "Code", "generate() with top-k, temperature, EOS."],
 ["25–33", "Product", "Settings per use case; evals at those settings."],
 ["33–40", "Weights", "Saving, loading, converting GPT-2."],
 ["40–45", "Speed", "KV cache, speculative decoding."]],
 good: ["\"Temperature changes peakedness, not ranking.\"", "\"Top-p adapts the shortlist to the model's confidence.\"", "\"Greedy for extraction, sampling for open text.\"", "\"EOS only works if the model was trained to emit it.\""],
 bad: ["\"Higher temperature makes the model smarter.\"", "Applying temperature after softmax.", "No max token limit.", "Loading weights with mismatched config."]},
homework: {h2: "This week: decode and load", weeks: [
 ["Day 1 · Toy vocab", "Reproduce the 582/343/73 counts; try T = 0.1 and 5."],
 ["Day 2 · generate()", "Add top-k, temperature and EOS."],
 ["Day 3 · Save/load", "Checkpoint the Verdict model with optimizer; resume."],
 ["Day 4 · GPT-2", "Load 124M weights; compare outputs across settings."]],
 show: ["Sampling histograms.", "Your generate().", "GPT-2 completions at three temperatures."],
 why: "Every production LLM feature exposes these knobs."},
drills: {h2: "Quick questions", practise: ["Effect?", "Order?", "Fix?"], items: [
 ["T → 0?", "Greedy."],
 ["Top-k on toy logits with k = 2?", "forward, toward."],
 ["Top-p 0.5 when forward has 57%?", "Only forward."],
 ["GPT-2 medium layers and width?", "24 layers, 1,024."],
 ["Why qkv_bias=True for GPT-2?", "OpenAI's checkpoint includes Q, K, V biases."]]},
capstone: {h2: "Lesson 09 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>generate() with temperature, top-k, EOS.</li><li>Checkpoint save/resume.</li><li>GPT-2 124M loaded into your model.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../10-Fine-Tuning-for-Classification/index.html">Lesson 10: fine-tuning for classification</a> turns GPT-2 into a spam classifier.</p></div></div>`}
};
