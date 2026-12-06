window.TEACH = {
h1: "\"Shuffle the words of a sentence and feed it to attention without positions: what changes in the output?\" Nothing, except the order. That one experiment explains this whole lesson.",
lead: "I'd teach this lesson as <b>a ladder from 'token IDs' to 'vectors that carry both meaning and position'</b>, with one experiment per rung that you can run in a notebook in five minutes.",
memo: {h4: "The formula to memorize", html: "<b>x = tok_emb[id] + pos_emb[position]</b><br>shape (batch, tokens, d_model)", note: "Meaning plus seat number, same size."},
meters: ["What the model knows", "Complexity"],
nextLabel: "Add the next piece →",
chips: [["ID", "Raw IDs"], ["PAIRS", "Input/target pairs"], ["ONEHOT", "One-hot"], ["EMB", "Embedding table"], ["TRAIN", "Learned meaning"], ["NOPOS", "Order-blind"], ["SIN", "Sinusoidal"], ["LEARN", "Learned/RoPE"]],
ladder: [
 {name: "Raw IDs", add: ["ID"], q: 8, c: 3, complaint: "ID 7850 isn't \"bigger\" than ID 464 in any meaningful way.", why: "Integers imply false order and distance.", fix: "Nothing yet.", cost: "None.", measure: "None."},
 {name: "Input/target pairs", add: ["PAIRS"], q: 18, c: 8, complaint: "Training data ready, but tokens still meaningless.", why: "Need a representation.", fix: "Sliding window; targets shifted by one.", cost: "A Dataset class.", measure: "(batch, tokens) tensors."},
 {name: "One-hot", add: ["ONEHOT"], q: 28, c: 12, complaint: "50,257-long vectors, all equally far apart.", why: "No similarity, huge and sparse.", fix: "One-hot encoding.", cost: "Memory.", measure: "Every pair has similarity 0."},
 {name: "Embedding table", add: ["EMB"], q: 42, c: 18, complaint: "Dense 256-d vectors, but random.", why: "Not trained yet.", fix: "nn.Embedding (lookup = one-hot × W).", cost: "vocab × d parameters.", measure: "Shape (batch, tokens, d)."},
 {name: "Learned meaning", add: ["TRAIN"], q: 58, c: 26, complaint: "Similar words now sit close together.", why: "Backprop shapes the table.", fix: "Training or a pre-trained model.", cost: "Training compute.", measure: "Nearest neighbours make sense."},
 {name: "Order-blind problem", add: ["NOPOS"], q: 64, c: 30, complaint: "\"Dog bites man\" = \"man bites dog\" to attention.", why: "Weighted sums ignore order.", fix: "Must add position info.", cost: "None yet.", measure: "Shuffle test gives permuted outputs."},
 {name: "Sinusoidal positions", add: ["SIN"], q: 80, c: 40, complaint: "Order restored with no extra parameters.", why: "Fixed multi-frequency waves.", fix: "sin/cos by pair index, n = 10,000.", cost: "A formula.", measure: "Nearby positions similar."},
 {name: "Learned or RoPE", add: ["LEARN"], q: 94, c: 50, complaint: "You can explain GPT-2's 1,024 limit and Llama's long context.", why: "Where you land.", fix: "Learned table (GPT-2) or RoPE (modern).", cost: "Context-length trade-offs.", measure: "Quality at long context."}
],
principles: {h2: "Five rules for embeddings and positions", items: [
 ["Embeddings are parameters", "vocab × d weights: 50,257 × 768 ≈ 38.6M in GPT-2 small, about 31% of the model."],
 ["Same size in, same size out", "Positions are added, never concatenated, so d_model stays fixed."],
 ["Attention needs order injected", "Without positions a transformer is a bag-of-tokens model."],
 ["The context limit lives in the positions", "A learned table can't go past its rows."],
 ["Shape tells the story", "(batch, tokens) IDs → (batch, tokens, d) vectors."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: parameters in GPT-2 small's input layer", h2: "Count before you code",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Token embeddings</h4><p>50,257 × 768 = <b>38,597,376</b> parameters.</p></div><div class="card"><h4>Position embeddings</h4><p>1,024 × 768 = <b>786,432</b> parameters.</p></div><div class="card"><h4>Share of the model</h4><p>About 39.4M of ~124M total: roughly <b>a third of GPT-2 small is just the input lookup</b>. (GPT-2 reuses the token table as the output layer: weight tying, Lesson 07.)</p></div><div class="card good"><h4>Why it matters</h4><p>For small models, vocabulary size dominates parameter count; for 70B models it's a rounding error. That's why small models choose vocabularies carefully.</p></div></div>`}],
chooser: {h2: "Which position method fits?", lead: "Tick what's true.", qs: [
 ["scratch", "Training a new model from scratch", true], ["long", "Need long contexts (32k+)", false], ["extend", "Want to extend context after training", false], ["gpt2", "Reproducing GPT-2 or loading its weights", false], ["nolearn", "Want zero extra parameters", false]],
 rec: a => { const c = [], w = [];
  if (a.gpt2) { c.push("Learned absolute (1,024)"); w.push("Must match GPT-2's architecture to load its weights."); }
  if (a.scratch || a.long) { c.push("RoPE"); w.push("The modern default; works well with long contexts."); }
  if (a.extend) { c.push("RoPE + scaling (YaRN, NTK)"); w.push("Stretch positions with a little extra training."); }
  if (a.nolearn) { c.push("Sinusoidal or RoPE"); w.push("Both are formulas with no trainable position parameters."); }
  if (!c.length) { c.push("RoPE"); w.push("Default choice for new decoder models."); }
  return {chips: [...new Set(c)], why: w}; }},
calc: {h2: "Embedding table size", lead: "Parameters and memory for the input embedding table.", fields: [
 {id: "v", label: "Vocabulary size", min: 1000, max: 260000, step: 1000, value: 50257},
 {id: "d", label: "Embedding dimension", min: 64, max: 8192, step: 64, value: 768},
 {id: "b", label: "Bytes per parameter (4 FP32, 2 BF16)", min: 1, max: 4, step: 1, value: 4}],
 compute: v => { const p = v.v * v.d, mb = p * v.b / 1e6;
  return {rows: [["Parameters", Math.min(1, p / 1e9), p > 4e8 ? "o" : "", (p / 1e6).toFixed(1) + "M"], ["Memory", Math.min(1, mb / 4000), "", mb > 1000 ? (mb / 1000).toFixed(2) + " GB" : mb.toFixed(0) + " MB"]],
   msg: `GPT-2 small: 50,257 × 768 ≈ 38.6M parameters. Llama 3 8B: 128,256 × 4,096 ≈ 525M, still only ~7% of the model.`}; }},
debug: {h2: "Embedding and position bugs", rows: [
 ["IndexError: index out of range in self", "Token ID ≥ vocab size, or position ≥ context length", "Check tokenizer matches vocab; truncate to context length"],
 ["Shape (8, 4, 256) + (4, 256) error", "Position tensor built with wrong length", "Use torch.arange(seq_len) of the actual input length"],
 ["Model ignores word order", "Forgot to add position embeddings", "Add pos_emb before the first block"],
 ["Loss spikes at end of epoch", "Tiny last batch", "drop_last=True"],
 ["Overfits quickly on small text", "Stride 1 creates many overlapping examples", "Stride = max_length"],
 ["Sinusoidal values look wrong", "Using dimension index instead of pair index, or degrees", "i = k // 2; radians"]]},
roles: [
 {own: ["Understanding context limits and embeddings in RAG"], ask: ["\"How is an LLM's embedding layer different from an embedding model?\""], build: ["A notebook showing nearest neighbours in GPT-2's embedding table"], deep: "Embedding sections, quiz."},
 {own: ["Choosing models by context length"], ask: ["\"Why can some models extend context and others can't?\""], build: ["A comparison of position methods across model families"], deep: "Learned vs RoPE table."},
 {own: ["Memory planning"], ask: ["\"How much memory does the embedding table take?\""], build: ["The calculator above for your models"], deep: "Worked example, calculator."}
],
beyond: {h2: "What I'd add", items: [
 ["RoPE in detail", "Rotary embeddings rotate Q and K so dot products depend on relative distance (Lesson 12)."],
 ["ALiBi", "Adds a distance penalty to attention scores instead of position vectors."],
 ["Weight tying", "GPT-2 shares the token embedding with the output layer, saving 38M parameters."],
 ["Embedding models vs LLM embeddings", "Sentence-embedding models (for RAG) are trained differently with contrastive loss."],
 ["Visualising embeddings", "Project GPT-2's table with PCA or t-SNE and look at clusters."]
]},
script: {h2: "45 minutes: \"How does a transformer know word meaning and word order?\"", lead: "A fundamentals deep dive.", tl: [
 ["0–5", "Setup", "Token IDs are arbitrary integers; why that's a problem."],
 ["5–15", "Embeddings", "Lookup table, one-hot equivalence, learned similarity."],
 ["15–22", "Order problem", "Attention is permutation-equivariant; RNN comparison."],
 ["22–32", "Sinusoidal", "Formula, pair index, frequencies, why sin/cos."],
 ["32–40", "Learned and RoPE", "GPT-2 table and its hard limit; RoPE and context extension."],
 ["40–45", "Shapes and parameters", "(batch, tokens, d); embedding parameter count."]],
 good: ["\"An embedding lookup equals one-hot times the matrix.\"", "\"Attention without positions is order-blind.\"", "\"i is the pair index, so dims 2k and 2k+1 share a frequency.\"", "\"GPT-2's 1,024 limit is the size of its position table.\""],
 bad: ["\"Embeddings are fixed word2vec vectors.\"", "\"Positions are concatenated.\"", "\"BERT uses sinusoidal encodings.\"", "Not knowing what RoPE is."]},
homework: {h2: "This week: build the input layer", weeks: [
 ["Day 1 · Data", "GPTDatasetV1 + DataLoader on The Verdict; print one batch of inputs and targets."],
 ["Day 2 · Embeddings", "nn.Embedding; verify lookup equals one-hot @ weight."],
 ["Day 3 · Sinusoidal", "Implement the formula; reproduce 0.84, 0.54, 0.10, 0.995."],
 ["Day 4 · Order test", "Shuffle input tokens with and without positions; compare outputs."]],
 show: ["A batch printout.", "One-hot equivalence check.", "Your PE table matching the lecture."],
 why: "These tensors are the input to every later lesson."},
drills: {h2: "Quick questions", practise: ["Pairs?", "Lookup?", "Positions?"], items: [
 ["Shape after embedding (8, 4) IDs with d = 256?", "(8, 4, 256)."],
 ["PE(1, 0) and PE(1, 1) with any n?", "sin(1) ≈ 0.84 and cos(1) ≈ 0.54 (i = 0 makes the divisor 1)."],
 ["Parameters in GPT-2's position table?", "1,024 × 768 = 786,432."],
 ["Why does BERT stop at 512 tokens?", "Its learned position table has 512 rows."],
 ["Stride 1 vs stride 4 with max_length 4?", "Stride 1 gives 4× more, heavily overlapping examples."]]},
capstone: {h2: "Lesson 03 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>A DataLoader producing (8, 4) batches.</li><li>Token + position embeddings giving (8, 4, 256).</li><li>A sinusoidal encoder that matches the lecture's numbers.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../04-Attention-Intuition-and-Dot-Products/index.html">Lesson 04: attention intuition and dot products</a> lets these vectors talk to each other.</p></div></div>`}
};
