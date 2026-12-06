window.TEACH = {
h1: "\"Your GPT's training loss drops to almost zero in ten minutes, but it generates garbage.\" Nine times out of ten, the causal mask is missing.",
lead: "I'd teach this lesson as <b>a ladder from single-head attention to GPT's masked multi-head attention</b>, with one real bug per rung. The shapes are the curriculum.",
memo: {h4: "The shapes to memorize", html: "(b, n, d) → view → (b, n, h, d/h) → transpose → <b>(b, h, n, d/h)</b><br>scores (b, h, n, n) + mask → softmax → @ V → back to (b, n, d)", note: "Split, attend per head, merge."},
meters: ["Capability", "Complexity"],
nextLabel: "Add the next piece →",
chips: [["ONE", "One head"], ["MASK", "Causal mask"], ["INF", "−∞ masking"], ["DROP", "Dropout"], ["BATCH", "Batches + buffer"], ["STACK", "Stacked heads"], ["SPLIT", "Weight split"], ["SDPA", "Fused kernel"]],
ladder: [
 {name: "One head, no mask", add: ["ONE"], q: 12, c: 5, complaint: "Training loss collapses; generation is garbage.", why: "Each position reads the next token.", fix: "Nothing yet.", cost: "None.", measure: "Suspiciously low loss."},
 {name: "Causal mask (zero + renorm)", add: ["MASK"], q: 30, c: 12, complaint: "Honest training, but an extra step.", why: "Softmax then fix.", fix: "tril mask, renormalise.", cost: "One more op.", measure: "Realistic loss."},
 {name: "−∞ masking", add: ["INF"], q: 40, c: 14, complaint: "Same result, simpler.", why: "exp(−∞) = 0.", fix: "masked_fill(triu, -inf) before softmax.", cost: "None.", measure: "Rows sum to 1, upper triangle 0."},
 {name: "Dropout", add: ["DROP"], q: 48, c: 17, complaint: "Less overfitting on small data.", why: "Model leaned on few positions.", fix: "nn.Dropout on weights; eval() at inference.", cost: "Noisier training.", measure: "Val loss gap."},
 {name: "Batches + buffer", add: ["BATCH"], q: 58, c: 22, complaint: "Works on GPU and with batches.", why: ".T and device bugs.", fix: "transpose(1,2); register_buffer.", cost: "None.", measure: "Runs on cuda without device errors."},
 {name: "Stacked heads", add: ["STACK"], q: 72, c: 30, complaint: "Several patterns at once, but slow.", why: "Python loop over heads.", fix: "ModuleList + cat.", cost: "Sequential heads.", measure: "Throughput."},
 {name: "Weight split", add: ["SPLIT"], q: 86, c: 40, complaint: "All heads in one matmul.", why: "Batch the heads dimension.", fix: "view + transpose + out_proj.", cost: "Shape care.", measure: "Faster; same maths."},
 {name: "Fused kernel", add: ["SDPA"], q: 96, c: 44, complaint: "Fastest, memory-efficient attention.", why: "Where you land.", fix: "F.scaled_dot_product_attention(is_causal=True).", cost: "Less control.", measure: "Best tokens/s."}
],
principles: {h2: "Five rules for GPT attention", items: [
 ["Mask before softmax", "−∞ on future scores; never after."],
 ["Mask lives in a buffer", "Moves with the model; not trained."],
 ["Heads split the width", "head_dim = d_model / heads."],
 ["Transpose the right dims", "transpose(1, 2) or (2, 3), never .T on batches."],
 ["eval() turns dropout off", "Forgetting it makes inference random."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: the peeking bug", h2: "Diagnose with one number",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Symptom</h4><p>Training loss on The Verdict drops below 0.1 in a few hundred steps; generated text is repetitive nonsense.</p></div><div class="card"><h4>Check</h4><p>Print attention weights for one sequence: the upper triangle is non-zero. Position i is attending to i+1, which is the target.</p></div><div class="card"><h4>Fix</h4><p>Register the triu mask and masked_fill with −∞ before softmax; slice it to [:n, :n].</p></div><div class="card good"><h4>Result</h4><p>Loss now decreases slowly and realistically; generation improves with training. A too-good loss is a bug signal.</p></div></div>`}],
chooser: {h2: "Which attention setup?", lead: "Tick what's true.", qs: [
 ["gen", "Model generates text (decoder)", true], ["cls", "Model classifies or embeds (encoder)", false], ["gpu", "Running on a modern GPU", true], ["small", "Small training data", false], ["learn", "Learning / debugging internals", false]],
 rec: a => { const c = [], w = [];
  if (a.gen) { c.push("Causal mask"); w.push("Decoders must not see future tokens."); }
  if (a.cls) { c.push("No causal mask, padding mask"); w.push("Encoders see both sides; mask only padding."); }
  if (a.gpu) { c.push("F.scaled_dot_product_attention"); w.push("Uses FlashAttention kernels when available."); }
  if (a.small) { c.push("Dropout 0.1"); w.push("Helps against overfitting on small corpora."); }
  if (a.learn) { c.push("Hand-written MultiHeadAttention"); w.push("See every shape before switching to the fused call."); }
  if (!c.length) { c.push("Weight-split MHA"); w.push("Good default."); }
  return {chips: c, why: w}; }},
calc: {h2: "Attention memory per layer", lead: "Score tensors (b × heads × n × n) without FlashAttention.", fields: [
 {id: "b", label: "Batch size", min: 1, max: 64, step: 1, value: 8},
 {id: "h", label: "Heads", min: 1, max: 64, step: 1, value: 12},
 {id: "n", label: "Context length", min: 64, max: 32768, step: 64, value: 1024},
 {id: "y", label: "Bytes per value (2 BF16, 4 FP32)", min: 2, max: 4, step: 2, value: 4}],
 compute: v => { const bytes = v.b * v.h * v.n * v.n * v.y;
  return {rows: [["Scores per layer", Math.min(1, bytes / 40e9), bytes > 8e9 ? "o" : "", bytes > 1e9 ? (bytes / 1e9).toFixed(2) + " GB" : (bytes / 1e6).toFixed(0) + " MB"]],
   msg: `Training keeps these for every layer for backprop (×12 for GPT-2 small, and the weights after softmax too). That's why fused attention kernels matter.`}; }},
debug: {h2: "Masking and multi-head bugs", rows: [
 ["Loss too good, generation bad", "No causal mask", "masked_fill(triu, -inf)"],
 ["Expected all tensors on same device", "Mask stored as a plain attribute", "register_buffer"],
 ["Mask shape mismatch on short input", "Buffer is context_length × context_length", "Slice [:n, :n]"],
 ["view size not compatible", "view after transpose", ".contiguous().view or reshape"],
 ["Different outputs each inference run", "Dropout active", "model.eval()"],
 ["NaN in attention", "A row fully masked (all −∞)", "Check padding + causal combination"],
 ["Wrong output width", "Wrapper concatenates heads × d_out", "Set d_out per head accordingly"]]},
roles: [
 {own: ["Understanding generation behaviour"], ask: ["\"Why can't GPT see the future?\""], build: ["A notebook that shows the masked attention grid"], deep: "Causal and mask sections."},
 {own: ["Encoder vs decoder choices"], ask: ["\"When do you need a causal mask?\""], build: ["A comparison of BERT vs GPT attention masks"], deep: "Maths heads section, chooser."},
 {own: ["Attention performance"], ask: ["\"Why is the weight-split version faster?\"", "\"What does FlashAttention fuse?\""], build: ["Benchmark wrapper vs split vs SDPA"], deep: "Split, calculator."}
],
beyond: {h2: "What I'd add", items: [
 ["Grouped-query attention", "Share K and V across groups of query heads to shrink the KV cache (Lesson 12)."],
 ["KV cache", "At inference, keep past keys and values instead of recomputing them."],
 ["Padding + causal masks together", "Batched generation needs both."],
 ["Attention sinks", "Models dump attention on the first token; matters for long-context streaming."],
 ["Mechanistic interpretability", "Induction heads and previous-token heads in real GPTs."]
]},
script: {h2: "45 minutes: \"Implement multi-head causal attention.\"", lead: "A coding interview staple.", tl: [
 ["0–5", "Clarify", "Batch shape, heads, causal or not, dropout."],
 ["5–20", "Code", "Projections, split, scores, mask, softmax, merge, out_proj."],
 ["20–28", "Test", "Shapes; upper triangle zero; rows sum to 1."],
 ["28–36", "Explain", "Why −∞, why buffer, why contiguous."],
 ["36–42", "Optimise", "SDPA, FlashAttention, KV cache."],
 ["42–45", "Variants", "GQA/MQA, sliding window."]],
 good: ["\"Mask before softmax with −∞.\"", "\"Heads are a batch dimension after transpose.\"", "\"register_buffer so the mask moves to GPU.\"", "\"contiguous() because transpose breaks memory order.\""],
 bad: ["Applying the mask after softmax without renormalising.", "Using .T on a 4-D tensor.", "Forgetting out_proj.", "Leaving dropout on at inference."]},
homework: {h2: "This week: GPT attention", weeks: [
 ["Day 1 · Mask", "Both masking methods; show identical weights."],
 ["Day 2 · Class", "CausalAttention with a batch of 2; move it to GPU or MPS."],
 ["Day 3 · Multi-head", "Wrapper and weight-split versions; compare shapes."],
 ["Day 4 · Benchmark", "Time wrapper vs split vs F.scaled_dot_product_attention."]],
 show: ["Mask comparison.", "Shape printouts.", "Benchmark table."],
 why: "This module is reused unchanged in the GPT model next lesson."},
drills: {h2: "Quick questions", practise: ["Mask?", "Shape?", "Why?"], items: [
 ["Shape of scores for b=2, h=12, n=4?", "(2, 12, 4, 4)."],
 ["Row 1's weights under a causal mask?", "[1, 0, 0, …]: it sees only itself."],
 ["head_dim for d_model 1,600 and 25 heads?", "64."],
 ["Total heads in GPT-2 small?", "12 layers × 12 = 144."],
 ["Dropout p = 0.1: scale factor?", "1/0.9 ≈ 1.11."]]},
capstone: {h2: "Lesson 06 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>CausalAttention.</li><li>MultiHeadAttention with weight splits.</li><li>A benchmark against SDPA.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../07-Transformer-Block-and-GPT-Model/index.html">Lesson 07: the transformer block and GPT model</a> wraps this module with LayerNorm, GELU, shortcuts and stacks 12 of them.</p></div></div>`}
};
