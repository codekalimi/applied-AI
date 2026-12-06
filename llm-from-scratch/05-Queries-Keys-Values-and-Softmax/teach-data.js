window.TEACH = {
h1: "\"Why is there a square root of d in the attention formula?\" A third of candidates don't know, and most who do put it after the softmax. This lesson fixes both.",
lead: "I'd teach scaled dot-product attention as <b>a ladder that adds one symbol of the formula at a time</b>, softmax(QKᵀ/√d_k)V, each with a failure you can reproduce in a notebook.",
memo: {h4: "The formula to memorize", html: "<b>softmax( Q Kᵀ / √d_k ) V</b><br>Q = XW_Q, K = XW_K, V = XW_V", note: "Project, compare, scale, normalise, mix."},
meters: ["Expressiveness", "Complexity"],
nextLabel: "Add the next symbol →",
chips: [["XX", "X Xᵀ"], ["WQ", "W_Q"], ["WK", "W_K"], ["SCALE", "÷ √d_k"], ["SM", "softmax"], ["WV", "W_V"], ["LIN", "nn.Linear"], ["ALL", "All queries"]],
ladder: [
 {name: "X Xᵀ only", add: ["XX"], q: 15, c: 5, complaint: "No learning: attention patterns are fixed by embeddings.", why: "No trainable parameters.", fix: "Lesson 04.", cost: "None.", measure: "Same pattern forever."},
 {name: "Add W_Q", add: ["WQ"], q: 28, c: 10, complaint: "Queries can learn, keys can't.", why: "Asymmetric but half-trained.", fix: "q = x W_Q.", cost: "d² params.", measure: "Some learned patterns."},
 {name: "Add W_K", add: ["WK"], q: 42, c: 15, complaint: "Learned matching, but softmax saturates at large d.", why: "Scores grow like √d.", fix: "k = x W_K.", cost: "d² params.", measure: "Weights near one-hot."},
 {name: "÷ √d_k", add: ["SCALE"], q: 56, c: 18, complaint: "Soft weights at any width; training proceeds.", why: "Variance of scores normalised.", fix: "scores / sqrt(d_k), before softmax.", cost: "One division.", measure: "Weight entropy stays reasonable."},
 {name: "softmax", add: ["SM"], q: 64, c: 20, complaint: "Positive weights summing to 1.", why: "Normalisation.", fix: "softmax(dim=-1).", cost: "None.", measure: "Rows sum to 1."},
 {name: "Add W_V", add: ["WV"], q: 78, c: 26, complaint: "Model controls what content is mixed.", why: "Embeddings aren't the best payload.", fix: "v = x W_V.", cost: "d² params.", measure: "Better loss."},
 {name: "nn.Linear", add: ["LIN"], q: 88, c: 30, complaint: "Clean module, good initialisation, optional bias.", why: "torch.rand init is poor.", fix: "SelfAttention_v2.", cost: "None.", measure: "Stable training."},
 {name: "All queries at once", add: ["ALL"], q: 96, c: 34, complaint: "One matmul computes every token's output.", why: "Where you land.", fix: "softmax(QKᵀ/√d)V on matrices.", cost: "n² memory.", measure: "(n, d_out) output."}
],
principles: {h2: "Five rules for scaled attention", items: [
 ["Scale before softmax", "Divide raw scores by √d_k, never the weights."],
 ["Q and K must share d_k", "Their dot product needs equal lengths; V can differ."],
 ["W_K is not K", "Weights are learned; K is computed per input."],
 ["Rows sum to 1", "softmax over the key dimension (dim=-1)."],
 ["Bias is a model choice", "GPT-2 uses QKV bias; many modern models don't."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: why √d and not d", h2: "The variance argument in four lines",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Assume</h4><p>q and k have d independent entries, mean 0, variance 1.</p></div><div class="card"><h4>Dot product</h4><p>q·k = Σ qᵢkᵢ: a sum of d terms, each with variance 1, so the total variance is <b>d</b>.</p></div><div class="card"><h4>Standard deviation</h4><p>√d. At d = 64, typical scores are about ±8; at d = 128, ±11.</p></div><div class="card good"><h4>Fix</h4><p>Divide by √d → standard deviation back to 1, whatever the width. Dividing by d would over-shrink scores and flatten attention.</p></div></div>`}],
chooser: {h2: "Which detail is the interviewer probing?", lead: "Tick what they asked.", qs: [
 ["scale", "\"Why √d_k?\"", true], ["kv", "\"Why separate K and V?\"", false], ["shapes", "\"What are the shapes?\"", false], ["bias", "\"Bias in QKV?\"", false], ["code", "\"Implement it\"", false]],
 rec: a => { const c = [], w = [];
  if (a.scale) { c.push("Variance argument"); w.push("Score variance grows with d; √d restores unit spread; applied before softmax."); }
  if (a.kv) { c.push("Find vs deliver"); w.push("Keys are for matching, values for content; separating them adds flexibility."); }
  if (a.shapes) { c.push("(n, d) → (n, d_k) → (n, n) → (n, d_v)"); w.push("Say each shape out loud."); }
  if (a.bias) { c.push("Model-specific"); w.push("GPT-2 has QKV bias; Llama doesn't. Must match when loading weights."); }
  if (a.code) { c.push("SelfAttention_v2"); w.push("Three nn.Linear, matmul, scale, softmax, matmul."); }
  if (!c.length) { c.push("Formula + shapes"); w.push("Start there."); }
  return {chips: c, why: w}; }},
calc: {h2: "Attention parameters per layer", lead: "Q, K, V and output projections in one attention layer.", fields: [
 {id: "d", label: "d_model", min: 64, max: 8192, step: 64, value: 768},
 {id: "b", label: "QKV bias (1 = yes, 0 = no)", min: 0, max: 1, step: 1, value: 1},
 {id: "L", label: "Layers", min: 1, max: 96, step: 1, value: 12}],
 compute: v => { const per = 4 * v.d * v.d + (v.b ? 4 * v.d : 0), all = per * v.L;
  return {rows: [["Per layer", Math.min(1, per / 3e8), "", (per / 1e6).toFixed(2) + "M"], ["All layers", Math.min(1, all / 2e10), "", (all / 1e6).toFixed(0) + "M"]],
   msg: `GPT-2 small: about 2.36M per layer × 12 ≈ 28M in attention projections (Q, K, V plus the output projection added in Lesson 06).`}; }},
debug: {h2: "Scaled attention bugs", rows: [
 ["Attention almost one-hot from step 0", "Missing √d_k scaling", "Divide scores by sqrt(d_k) before softmax"],
 ["Weights don't sum to 1", "Scaled after softmax, or wrong dim", "Scale first; softmax(dim=-1)"],
 ["Shape error in queries @ keys", "Forgot .T", "queries @ keys.T"],
 ["v1 and v2 outputs differ", "Different weight init", "Copy weights (transpose nn.Linear.weight)"],
 ["Loaded GPT-2 weights give garbage", "qkv_bias mismatch", "Set qkv_bias=True for GPT-2"],
 ["Gradients None", "requires_grad=False left on", "Use nn.Linear or requires_grad=True"]]},
roles: [
 {own: ["Knowing why models behave as they do"], ask: ["\"Explain softmax(QKᵀ/√d)V.\""], build: ["SelfAttention_v2 from memory"], deep: "Every section."},
 {own: ["Model comparisons"], ask: ["\"What changes between attention variants?\""], build: ["A table: MHA, GQA, MQA parameters (Lesson 12)"], deep: "Calculator, class."},
 {own: ["Numerical stability in kernels"], ask: ["\"How does FlashAttention handle softmax in tiles?\""], build: ["A stable softmax with max subtraction"], deep: "Scaling, softmax."}
],
beyond: {h2: "What I'd add", items: [
 ["Temperature in attention", "√d_k is effectively a softmax temperature; some models learn it."],
 ["QK-norm", "Normalising Q and K before the dot product stabilises big models."],
 ["Online softmax", "Computing softmax in chunks, the trick behind FlashAttention."],
 ["PyTorch's fused attention", "F.scaled_dot_product_attention (in torch.nn.functional) is the fused version; use it in real code."],
 ["Logit soft-capping", "Gemma caps attention logits with tanh to avoid extremes."]
]},
script: {h2: "45 minutes: \"Implement and explain scaled dot-product attention.\"", lead: "Coding round with theory follow-ups.", tl: [
 ["0–5", "Formula", "Write softmax(QKᵀ/√d_k)V; name shapes."],
 ["5–15", "Code", "SelfAttention_v2 with nn.Linear."],
 ["15–22", "Test", "Shapes, rows sum to 1, small manual example."],
 ["22–32", "Why √d", "Variance argument; demo saturation."],
 ["32–40", "K vs V", "Separate roles; parameter counts."],
 ["40–45", "Production", "Fused kernels, FlashAttention, bias when loading weights."]],
 good: ["\"Scale the scores, not the weights.\"", "\"Score variance grows with d.\"", "\"nn.Linear stores weights as (out, in).\"", "\"V's dimension can differ from Q and K.\""],
 bad: ["Scaling after softmax.", "Confusing W_K with K.", "softmax over dim=0.", "Not testing that rows sum to 1."]},
homework: {h2: "This week: attention with weights", weeks: [
 ["Day 1 · River", "Reproduce the river output [1.5094, 1.6508, 1.7922] in NumPy."],
 ["Day 2 · Scaling", "Show softmax saturation at d = 512 with and without √d."],
 ["Day 3 · Class", "Write SelfAttention_v1 and v2; make them match by copying weights."],
 ["Day 4 · Explain", "Record a 3-minute explanation of every symbol in the formula."]],
 show: ["River notebook.", "Saturation plot.", "Matching v1/v2 outputs."],
 why: "This is the exact computation inside every head of every transformer."},
drills: {h2: "Quick questions", practise: ["Shape?", "Order?", "Why?"], items: [
 ["Q (6,2), K (6,2): shape of QKᵀ?", "(6, 6)."],
 ["d_k = 64: divide by?", "8."],
 ["River's query?", "[0, 13.8, −11.8]."],
 ["Book's context_vec_2?", "[0.3061, 0.8210]."],
 ["Parameters in W_Q for d_in 768, d_out 64?", "49,152."]]},
capstone: {h2: "Lesson 05 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>River calculation reproduced.</li><li>Saturation demo.</li><li>SelfAttention_v2.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../06-Causal-and-Multi-Head-Attention/index.html">Lesson 06: causal and multi-head attention</a> hides the future for GPT and runs many heads in parallel.</p></div></div>`}
};
