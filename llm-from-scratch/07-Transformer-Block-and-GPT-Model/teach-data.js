window.TEACH = {
h1: "\"Draw a GPT-2 block from memory and count its parameters.\" If you can do both in five minutes, you understand transformers better than most people who use them.",
lead: "I'd teach the GPT model as <b>a ladder from 'stack attention layers' to the real GPT-2 block</b>. Each rung adds one component, and each component exists because training broke without it.",
memo: {h4: "The block to memorize", html: "x = x + Drop(Attn(LN(x)))<br>x = x + Drop(FF(LN(x)))<br>FF = Linear(d, 4d) → GELU → Linear(4d, d)", note: "Norm, transform, add. Twice."},
meters: ["Trainability", "Complexity"],
nextLabel: "Add the next component →",
chips: [["ATT", "Attention only"], ["FF", "Feed-forward"], ["GELU", "Non-linearity"], ["RES", "Shortcuts"], ["LN", "LayerNorm"], ["PRE", "Pre-norm"], ["HEAD", "Final norm + head"], ["TIE", "Weight tying"]],
ladder: [
 {name: "Stacked attention only", add: ["ATT"], q: 12, c: 6, complaint: "Tokens mix, but nothing transforms them per token.", why: "Attention is a weighted average of values.", fix: "Nothing yet.", cost: "None.", measure: "Poor loss."},
 {name: "+ Feed-forward", add: ["FF"], q: 22, c: 12, complaint: "Two linear layers collapse into one.", why: "No non-linearity.", fix: "Linear(d, 4d), Linear(4d, d).", cost: "8d² params/block.", measure: "Little gain."},
 {name: "+ GELU", add: ["GELU"], q: 36, c: 16, complaint: "Expressive, but deep stacks stop learning.", why: "Vanishing gradients.", fix: "GELU between the linears.", cost: "None.", measure: "Early-layer gradients ~0."},
 {name: "+ Shortcuts", add: ["RES"], q: 54, c: 20, complaint: "Gradients reach every layer; activations drift in scale.", why: "Sums grow layer by layer.", fix: "x + F(x).", cost: "None.", measure: "Gradient 0.0002 → 0.22."},
 {name: "+ LayerNorm (post)", add: ["LN"], q: 68, c: 26, complaint: "Stable at 12 layers, fragile when much deeper.", why: "Post-norm needs warmup and care.", fix: "LN after each add.", cost: "4d params/block.", measure: "Stable loss."},
 {name: "Pre-norm", add: ["PRE"], q: 80, c: 30, complaint: "Deep stacks train smoothly.", why: "Clean residual path.", fix: "LN before each sub-layer.", cost: "Needs a final LN.", measure: "Fewer divergences."},
 {name: "Final norm + head", add: ["HEAD"], q: 90, c: 36, complaint: "Logits over 50,257 tokens.", why: "Need vocabulary scores.", fix: "final LN + Linear(d, V).", cost: "38.6M params.", measure: "(b, n, V) output."},
 {name: "Weight tying", add: ["TIE"], q: 96, c: 38, complaint: "124M instead of 163M.", why: "Where you land.", fix: "out_head.weight = tok_emb.weight.", cost: "Slight flexibility loss.", measure: "Matches OpenAI's GPT-2."}
],
principles: {h2: "Five rules for transformer architecture", items: [
 ["Shape never changes inside the stack", "(b, n, d) in and out of every block."],
 ["Attention mixes, FF transforms", "Between tokens vs within each token."],
 ["Shortcuts are non-negotiable", "Deep networks don't train without them."],
 ["Normalise per token", "LayerNorm/RMSNorm over features, never over the batch."],
 ["12d² per block", "4d² attention + 8d² feed-forward: memorise it for estimates."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: estimate a model's size on a whiteboard", h2: "12 · L · d² is all you need",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Rule</h4><p>Blocks ≈ 12 × layers × d². Add embeddings V × d (once if tied).</p></div><div class="card"><h4>GPT-2 small</h4><p>12 × 12 × 768² ≈ 84.9M + 50,257 × 768 ≈ 38.6M + positions 0.8M ≈ <b>124M</b>. ✓</p></div><div class="card"><h4>GPT-3 175B</h4><p>96 layers, d = 12,288: 12 × 96 × 12,288² ≈ <b>174B</b>. ✓</p></div><div class="card good"><h4>Memory</h4><p>Parameters × 2 bytes (BF16): GPT-2 small ≈ 0.25 GB; GPT-3 ≈ 350 GB. That's why 175B models need several GPUs just to load.</p></div></div>`}],
chooser: {h2: "Which block variant?", lead: "Tick what's true.", qs: [
 ["gpt2", "Reproducing GPT-2 / loading its weights", true], ["deep", "Very deep model (48+ layers)", false], ["modern", "Want modern efficiency", false], ["small", "Tiny model on small data", false], ["enc", "Encoder for classification", false]],
 rec: a => { const c = [], w = [];
  if (a.gpt2) { c.push("Pre-norm LayerNorm + GELU, learned positions"); w.push("Exact GPT-2 architecture so weights load."); }
  if (a.deep) { c.push("Pre-norm"); w.push("Clean residual stream; more stable."); }
  if (a.modern) { c.push("RMSNorm + SwiGLU + RoPE, no biases"); w.push("Llama-style block (Lesson 12)."); }
  if (a.small) { c.push("Dropout 0.1, weight tying"); w.push("Fewer parameters and less overfitting."); }
  if (a.enc) { c.push("BERT-style post-norm, bidirectional"); w.push("No causal mask; [CLS] head."); }
  if (!c.length) { c.push("GPT-2 block"); w.push("Simple and well understood."); }
  return {chips: c, why: w}; }},
calc: {h2: "Model size estimator", lead: "12·L·d² for blocks plus embeddings.", fields: [
 {id: "L", label: "Layers", min: 1, max: 128, step: 1, value: 12},
 {id: "d", label: "d_model", min: 128, max: 16384, step: 128, value: 768},
 {id: "V", label: "Vocabulary", min: 1000, max: 256000, step: 1000, value: 50257},
 {id: "t", label: "Tied embeddings (1 = yes)", min: 0, max: 1, step: 1, value: 1}],
 compute: v => { const blocks = 12 * v.L * v.d * v.d, emb = v.V * v.d * (v.t ? 1 : 2), tot = blocks + emb;
  return {rows: [["Blocks", Math.min(1, blocks / tot), "", (blocks / 1e6).toFixed(0) + "M"], ["Embeddings", Math.min(1, emb / tot), "o", (emb / 1e6).toFixed(0) + "M"]],
   msg: `≈ <b>${tot > 1e9 ? (tot / 1e9).toFixed(2) + "B" : (tot / 1e6).toFixed(0) + "M"}</b> parameters, ≈ ${(tot * 2 / 1e9).toFixed(2)} GB in BF16 just for weights.`}; }},
debug: {h2: "Architecture bugs", rows: [
 ["Loss NaN after a few steps", "No normalisation or exploding activations", "Add LayerNorm; lower LR"],
 ["Early layers' gradients ~0", "Missing shortcuts", "x = x + F(x)"],
 ["Output (b, n, 768) not vocab", "Forgot out_head", "Linear(d, vocab_size)"],
 ["Index error at long input", "Exceeded context_length", "Crop idx[:, -context_size:]"],
 ["Generation differs run to run with argmax", "Dropout active", "model.eval()"],
 ["Param count 163M, expected 124M", "No weight tying", "Expected for the book; tie to match GPT-2"],
 ["Pre-norm model outputs drift", "Missing final LayerNorm", "Add final_norm before the head"]]},
roles: [
 {own: ["Explaining model internals to the team"], ask: ["\"Walk me through a transformer block.\""], build: ["GPTModel from memory with a shape test"], deep: "Block, GPTModel sections."},
 {own: ["Model sizing and selection"], ask: ["\"How big is a 32-layer, 4096-wide model?\""], build: ["A sizing sheet with the 12·L·d² rule"], deep: "Calculator, worked example, families."},
 {own: ["Memory and throughput planning"], ask: ["\"How much GPU memory for the weights?\""], build: ["Parameter + memory estimates for target models"], deep: "Params widget, calculator."}
],
beyond: {h2: "What I'd add", items: [
 ["The residual stream view", "Think of blocks as reading from and writing to one shared stream; key to interpretability."],
 ["SwiGLU maths", "Gated MLP with three matrices; why it beats GELU at equal parameters."],
 ["Parallel blocks", "Some models (GPT-J, PaLM) compute attention and MLP in parallel from the same input."],
 ["Mixture of experts", "Replace the FF with many experts and a router (Lesson 12)."],
 ["Initialisation", "Scaled init of residual projections keeps deep models stable."]
]},
script: {h2: "45 minutes: \"Implement a GPT model from scratch.\"", lead: "A take-home or live-coding classic.", tl: [
 ["0–5", "Config", "Vocab, context, d, heads, layers, dropout."],
 ["5–15", "Components", "LayerNorm, GELU, FeedForward."],
 ["15–25", "Block", "Pre-norm block with shortcuts."],
 ["25–33", "Model", "Embeddings, blocks, final norm, head."],
 ["33–40", "Test", "Shapes, param count, generate loop."],
 ["40–45", "Discuss", "Weight tying, pre vs post norm, Llama differences."]],
 good: ["\"12 d² per block.\"", "\"Pre-norm needs a final LayerNorm.\"", "\"Attention mixes tokens; FF transforms each.\"", "\"124M is with weight tying.\""],
 bad: ["Normalising over the batch.", "Forgetting shortcuts.", "No eval() before generating.", "Confusing context length with embedding size."]},
homework: {h2: "This week: build GPT-2", weeks: [
 ["Day 1 · Parts", "LayerNorm, GELU, FeedForward with tests."],
 ["Day 2 · Shortcuts", "Reproduce the gradient experiment."],
 ["Day 3 · Model", "TransformerBlock + GPTModel; count parameters."],
 ["Day 4 · Generate", "generate_text_simple on the untrained model."]],
 show: ["Parameter breakdown.", "Gradient table with and without shortcuts.", "Gibberish output (proof it runs)."],
 why: "Lesson 08 trains exactly this model."},
drills: {h2: "Quick questions", practise: ["Shape?", "Count?", "Why?"], items: [
 ["Params per GPT-2 small block?", "≈ 7.09M."],
 ["FF hidden size for d = 1024?", "4,096."],
 ["Total GPT-2 small, untied?", "163,009,536."],
 ["Memory for 163M params in FP32?", "≈ 622 MB."],
 ["Why final LayerNorm in GPT-2?", "Pre-norm leaves the residual stream unnormalised at the end."]]},
capstone: {h2: "Lesson 07 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>GPTModel with 163M parameters.</li><li>Shortcut gradient experiment.</li><li>A generate loop.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../08-Training-Loss-and-Backpropagation/index.html">Lesson 08: training</a> teaches this model to stop producing gibberish.</p></div></div>`}
};
