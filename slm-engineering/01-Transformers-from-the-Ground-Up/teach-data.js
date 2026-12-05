window.TEACH = {
h1: "\"Explain how a transformer works\" is still asked in AI interviews. The winning answer follows one token through the model and writes the attention formula from memory.",
lead: "I'd teach Session 1 as <b>a ladder that builds attention piece by piece</b>: from averaging embeddings to scaled, masked, multi-head attention with rotary positions. Each rung fixes the obvious flaw of the one below.",
memo: {h4: "The questions to memorize", html: "What are <b>Q, K, V</b> and why trainable?<br>Why <b>√d</b> and why the <b>mask</b>?<br>Why <b>multiple heads</b>, and where does <b>position</b> come in?", note: "softmax(QKᵀ/√d)·V, masked, in many heads."},
meters: ["Modelling power", "Parameters / compute"],
nextLabel: "Next idea →",
chips: [["AVG", "Average embeddings"], ["DOT", "Raw dot-product attention"], ["QKV", "Trainable Q, K, V"], ["SCALE", "√d scaling"], ["MASK", "Causal mask"], ["MHA", "Multi-head"], ["POS", "Positions (RoPE)"], ["BLOCK", "MLP + residual + norm"]],
ladder: [
 {name: "Average embeddings", add: ["AVG"], q: 5, c: 2, complaint: "\"Dog bites man\" and \"man bites dog\" look the same.", why: "No context, no order.", fix: "Average token vectors.", cost: "Nothing.", measure: "—"},
 {name: "Raw dot-product attention", add: ["DOT"], q: 18, c: 4, complaint: "Context-aware, but can't learn which relationships matter.", why: "No trainable parameters in attention.", fix: "Weights from dot products of raw embeddings.", cost: "O(n²) scores.", measure: "Attention maps."},
 {name: "Trainable Q, K, V", add: ["QKV"], q: 35, c: 12, complaint: "Learns relationships; training unstable at large dimensions.", why: "Score variance grows with d.", fix: "W_Q, W_K, W_V projections.", cost: "3d² params per layer.", measure: "Loss curve."},
 {name: "√d scaling", add: ["SCALE"], q: 45, c: 12, complaint: "Stable training. But tokens see the future when predicting it.", why: "No causal constraint.", fix: "Divide scores by √d.", cost: "Free.", measure: "Stable softmax."},
 {name: "Causal mask", add: ["MASK"], q: 55, c: 12, complaint: "Proper next-token prediction. One view of relationships only.", why: "Single head.", fix: "−∞ above diagonal before softmax.", cost: "Free.", measure: "No leakage."},
 {name: "Multi-head", add: ["MHA"], q: 68, c: 16, complaint: "12 heads learn different patterns. Order still ignored.", why: "Attention is permutation-invariant.", fix: "Split 768 into 12 × 64; concat; mix.", cost: "Output projection d².", measure: "Head diversity."},
 {name: "Positions (RoPE)", add: ["POS"], q: 80, c: 16, complaint: "Order and relative distance captured.", why: "Attention alone isn't enough capacity.", fix: "Rotate Q and K by position.", cost: "No parameters.", measure: "Better loss."},
 {name: "MLP + residual + norm", add: ["BLOCK"], q: 92, c: 40, complaint: "A full transformer block; stack 12 of them.", why: "Where you land.", fix: "4× MLP, residuals, RMSNorm/LayerNorm, repeated blocks.", cost: "~8d² params per block MLP.", measure: "Perplexity."}
],
principles: {h2: "Five things to say about transformers", items: [
 ["Attention is a weighted sum of values", "Weights come from query·key similarity."],
 ["Scale and mask", "√d for stability, causal mask for next-token prediction."],
 ["Heads are parallel views", "Split, attend, concatenate, mix."],
 ["Order must be injected", "Position embeddings or RoPE."],
 ["Blocks repeat", "Attention mixes tokens; the MLP processes each token."]
]},
extra: [{id: "count", nav: "Parameter count", part: "Count a GPT's parameters on a whiteboard", h2: "A quick estimate interviewers like",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Embeddings</h4><p>vocab × d (GPT-2: 50,257 × 768 ≈ 39M).</p></div><div class="card"><h4>Attention per block</h4><p>Q, K, V, output: 4 × d² (768 → ~2.4M).</p></div><div class="card"><h4>MLP per block</h4><p>2 × d × 4d = 8d² (768 → ~4.7M).</p></div><div class="card good"><h4>Total</h4><p>≈ 12 d² × layers + embeddings. GPT-3: 12 × 12,288² × 96 ≈ 174B ≈ 175B.</p></div></div>`}],
chooser: {h2: "Which part would you change for a small model?", lead: "Tick your constraints.", qs: [
 ["tiny", "Under 200M parameters", true], ["long", "Need long contexts", false], ["mem", "Tight inference memory", false], ["domain", "Narrow domain vocabulary", true]],
 rec: a => { const c = [], w = [];
  if (a.tiny || a.domain) { c.push("Smaller vocabulary (e.g. 16K)"); w.push("Embedding table otherwise dominates parameters."); }
  if (a.long) { c.push("RoPE (with scaling)"); w.push("Relative positions; extends better than learned absolute positions."); }
  if (a.mem) { c.push("Grouped-query attention"); w.push("Fewer K,V heads shrink the KV cache (Lesson 7)."); }
  c.push("RMSNorm + SwiGLU"); w.push("Common modern choices (Llama-style)."); return {chips: c, why: w}; }},
calc: {h2: "Parameter estimate for a decoder", lead: "≈ 12·d²·layers + vocab·d (tied embeddings).", fields: [
 {id: "d", label: "Model dimension d", min: 128, max: 12288, step: 128, value: 768},
 {id: "l", label: "Layers", min: 2, max: 96, value: 12},
 {id: "v", label: "Vocabulary size", min: 4096, max: 256000, step: 1024, value: 16384}],
 compute: v => { const blocks = 12 * v.d * v.d * v.l, emb = v.v * v.d, tot = blocks + emb;
  const f = n => n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : (n / 1e6).toFixed(0) + "M";
  return {rows: [["Transformer blocks", blocks / tot, "", f(blocks)], ["Embeddings", emb / tot, "o", f(emb)]],
   msg: `About <b>${f(tot)}</b> parameters; embeddings are <b>${(emb / tot * 100).toFixed(0)}%</b>. Try vocab 50,257 with d = 768 and 12 layers: embeddings jump to about a third of a GPT-2-small-sized model.`}; }},
debug: {h2: "Common misunderstandings", rows: [
 ["\"Attention picks the single most relevant word\"", "It's a weighted mix", "Context = weights × values over all allowed tokens"],
 ["\"Q, K, V are the same vector\"", "They're three different projections", "Each has its own trainable matrix"],
 ["\"Masking happens after softmax\"", "Usually before, with −∞", "Softmax then gives exact zeros and rows sum to 1"],
 ["\"Each head sees only its 64 dimensions' meaning\"", "Heads see projections of the whole input", "Heads learn different relationships, not fixed slices of meaning"],
 ["\"Transformers know order automatically\"", "Attention is order-agnostic", "Position embeddings or RoPE"],
 ["\"More parameters = more stored facts, linearly\"", "Usable knowledge ~2 bits/param", "Use RAG for facts"],
 ["Training diverges early", "Unscaled scores, bad init", "√d scaling, normalisation, warm-up"]]},
roles: [
 {own: ["Explaining model behaviour", "Choosing models"], ask: ["\"Explain self-attention.\"", "\"What is the KV cache built from?\""], build: ["A from-scratch attention module with a causal mask"], deep: "Ladder, mask grid, quiz."},
 {own: ["Model selection and trade-offs"], ask: ["\"Why do small models use smaller vocabularies?\""], build: ["A comparison of model configs (d, layers, vocab, heads)"], deep: "Parameter calculator, chooser."},
 {own: ["Inference efficiency"], ask: ["\"Where does attention cost come from?\""], build: ["Profiling attention vs MLP time at different lengths"], deep: "Debug table, Lesson 7."}
],
beyond: {h2: "What I'd add", items: [
 ["FlashAttention", "Same maths, computed in SRAM tiles for speed."],
 ["Pre-norm vs post-norm", "Modern models normalise before each sub-block for stability."],
 ["Weight tying", "Share the embedding and output projection matrices."],
 ["Attention cost", "O(n²) in sequence length; why long context is expensive."],
 ["Interpretability", "Attention heads often specialise (copying, syntax)."]
]},
script: {h2: "20 minutes: \"Walk me through what happens when GPT generates the next word.\"", lead: "A fundamentals interview built on Session 1.", tl: [
 ["0–3", "Tokens", "Text → BPE tokens → IDs."],
 ["3–6", "Embeddings", "Embedding lookup; position (learned or RoPE)."],
 ["6–12", "Attention", "Q, K, V; scores; √d; causal mask; softmax; weighted values; multi-head; mixing."],
 ["12–15", "Block", "MLP 4×, residuals, normalisation; repeat N times."],
 ["15–18", "Output", "Projection to vocab; softmax; sampling."],
 ["18–20", "Trade-offs", "O(n²) attention, KV cache, vocab size for small models."]],
 good: ["\"softmax(QKᵀ/√d)V.\"", "\"Mask future tokens with −∞ before softmax.\"", "\"Heads attend in parallel, then concatenate and mix.\"", "\"RoPE rotates Q and K so scores depend on relative position.\"", "\"~12·d²·layers parameters.\""],
 bad: ["Hand-waving \"it pays attention\".", "Forgetting the mask.", "Confusing Q/K/V.", "Saying transformers know order inherently.", "No numbers."]},
homework: {h2: "This week: build attention by hand", weeks: [
 ["Day 1 · Simplified", "Dot-product attention on 6 toy embeddings in NumPy."],
 ["Day 2 · Q, K, V", "Add trainable projections and √d scaling."],
 ["Day 3 · Mask + heads", "Causal mask; 2 heads; concatenate and mix."],
 ["Day 4 · Count", "Compute GPT-2 small and GPT-3 parameter counts by hand."]],
 show: ["Your attention code.", "An attention heatmap.", "Parameter calculations."],
 why: "Being able to write attention from scratch removes any doubt about fundamentals."},
drills: {h2: "Quick-fire questions", practise: ["Say the formula.", "Give the shape.", "Explain why."], items: [
 ["Shape of attention weights for 5 tokens?", "5 × 5."],
 ["Shape of Q for 5 tokens, head dim 64?", "5 × 64."],
 ["Why −∞ and not 0 for masked scores?", "Softmax of −∞ is exactly 0; 0 would still get weight."],
 ["768 dims, 12 heads: head size?", "64."],
 ["GPT-2 embedding parameters?", "50,257 × 768 ≈ 39M."],
 ["What does RoPE rotate?", "Queries and keys (not values)."],
 ["How much does a 125M model know?", "~2 bits/param ≈ 30 MB usable."]]},
capstone: {h2: "Lesson 01 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Causal multi-head attention from scratch.</li><li>An attention heatmap for a sentence.</li><li>A parameter count for your own config.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../02-Data-Curation-and-Tokenization/index.html">Lesson 02: data curation and tokenisation</a>.</p></div></div>`}
};
