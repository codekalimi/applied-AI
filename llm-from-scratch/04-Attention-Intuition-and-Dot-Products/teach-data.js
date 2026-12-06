window.TEACH = {
h1: "\"Compute self-attention for three tokens on the whiteboard.\" If you can do this lesson's widget by hand, you pass that question.",
lead: "I'd teach attention as <b>a ladder from 'average all the words' to 'learned queries matched against keys'</b>. Each rung fixes a concrete failure, and you can compute every rung with a pencil and a 3-D toy example.",
memo: {h4: "The three lines to memorize", html: "scores = Q Kᵀ<br>weights = softmax(scores) &nbsp;(rows sum to 1)<br>context = weights V", note: "Compare, normalise, mix."},
meters: ["Context awareness", "Complexity"],
nextLabel: "Fix the next failure →",
chips: [["EMB", "Fixed embeddings"], ["AVG", "Plain average"], ["DOT", "Dot-product scores"], ["NORM", "Normalise"], ["SOFT", "Softmax"], ["MAT", "Matrix form"], ["QKV", "Learned Q, K, V"], ["READ", "Read the weights"]],
ladder: [
 {name: "Fixed embeddings", add: ["EMB"], q: 8, c: 3, complaint: "\"bank\" has one vector in every sentence.", why: "No context.", fix: "Nothing yet.", cost: "None.", measure: "Same vector for river bank and money bank."},
 {name: "Plain average", add: ["AVG"], q: 20, c: 6, complaint: "Every word gets the same blurry sentence vector.", why: "All words weighted equally.", fix: "Mean of all embeddings.", cost: "One line.", measure: "Identical outputs per token."},
 {name: "Dot-product scores", add: ["DOT"], q: 36, c: 12, complaint: "Relevant words score higher, but scores can be negative.", why: "Raw dot products aren't weights.", fix: "x_i · x_j for each pair.", cost: "n² dot products.", measure: "Scores per pair."},
 {name: "Normalise by the sum", add: ["NORM"], q: 46, c: 15, complaint: "Breaks when scores are negative or sum near zero.", why: "Division isn't robust.", fix: "score / Σ score.", cost: "None.", measure: "Weights sum to 1, sometimes negative."},
 {name: "Softmax", add: ["SOFT"], q: 60, c: 20, complaint: "Clean positive weights; best match emphasised.", why: "exp then divide.", fix: "torch.softmax(dim=-1).", cost: "None.", measure: "Rows sum to 1, all positive."},
 {name: "Matrix form", add: ["MAT"], q: 70, c: 26, complaint: "All tokens at once, fast on GPUs.", why: "Loops are slow.", fix: "softmax(X Xᵀ) X.", cost: "(n × n) memory.", measure: "Same numbers, much faster."},
 {name: "Learned Q, K, V", add: ["QKV"], q: 86, c: 38, complaint: "The model learns what to look for and what to share.", why: "Raw embeddings can't separate 'findable' from 'content'.", fix: "x W_Q, x W_K, x W_V (Lesson 05).", cost: "3 d² parameters.", measure: "Better loss after training."},
 {name: "Read the weights", add: ["READ"], q: 95, c: 44, complaint: "You can inspect which words each token attends to.", why: "Where you land.", fix: "Plot attention heat maps.", cost: "Interpretation care.", measure: "Plausible patterns (bank → river)."}
],
principles: {h2: "Five rules for attention", items: [
 ["Scores measure alignment", "Dot products are big when vectors point the same way."],
 ["Weights must sum to 1", "Softmax across each query's row (dim=-1)."],
 ["Output shape = input shape", "(tokens, d) in, (tokens, d) out, so blocks stack."],
 ["Every pair costs", "n tokens → n² scores; long context is expensive."],
 ["Keys match, values carry", "Separate roles are learned in Lesson 05."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: three tokens by hand", h2: "The whiteboard version",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Inputs</h4><p>A = [1, 0], B = [0, 1], C = [1, 1]. Query = C.</p></div><div class="card"><h4>Scores</h4><p>C·A = 1, C·B = 1, C·C = 2.</p></div><div class="card"><h4>Softmax</h4><p>e¹, e¹, e² = 2.72, 2.72, 7.39 → total 12.83 → weights 0.21, 0.21, 0.58.</p></div><div class="card good"><h4>Context for C</h4><p>0.21·[1,0] + 0.21·[0,1] + 0.58·[1,1] = <b>[0.79, 0.79]</b>. Practise saying each step out loud.</p></div></div>`}],
chooser: {h2: "Which explanation does the interviewer want?", lead: "Tick what they asked for.", qs: [
 ["intuit", "\"Explain attention to a PM\"", true], ["math", "\"Write the formula\"", false], ["code", "\"Implement it\"", false], ["cost", "\"Why is long context expensive?\"", false], ["why", "\"Why dot products?\"", false]],
 rec: a => { const c = [], w = [];
  if (a.intuit) { c.push("The bank/river story"); w.push("Context changes meaning; each word looks at the words that matter."); }
  if (a.math) { c.push("softmax(QKᵀ/√d)V"); w.push("Name each symbol and its shape (scaling in Lesson 05)."); }
  if (a.code) { c.push("Three lines of PyTorch"); w.push("scores = x @ x.T; w = softmax(dim=-1); ctx = w @ x."); }
  if (a.cost) { c.push("n² scores"); w.push("Every token pairs with every token; FlashAttention avoids storing them."); }
  if (a.why) { c.push("Alignment"); w.push("|a||b|cosθ: same direction → big score."); }
  if (!c.length) { c.push("Start with intuition"); w.push("Then go to formula and shapes."); }
  return {chips: c, why: w}; }},
calc: {h2: "Attention score matrix size", lead: "How big the n × n score matrix gets per head.", fields: [
 {id: "n", label: "Tokens in context", min: 16, max: 131072, step: 16, value: 4096},
 {id: "h", label: "Heads", min: 1, max: 128, step: 1, value: 32},
 {id: "b", label: "Bytes per score (2 = BF16)", min: 1, max: 4, step: 1, value: 2}],
 compute: v => { const per = v.n * v.n * v.b, all = per * v.h;
  return {rows: [["Scores per head", Math.min(1, Math.log10(v.n * v.n) / 11), "", (v.n * v.n / 1e6).toFixed(1) + "M"], ["Memory, all heads, one layer", Math.min(1, all / 80e9), all > 8e9 ? "o" : "", all > 1e9 ? (all / 1e9).toFixed(1) + " GB" : (all / 1e6).toFixed(0) + " MB"]],
   msg: `Doubling context quadruples this. FlashAttention computes the same result in tiles without storing the full matrix, which is how 100k-token contexts are possible.`}; }},
debug: {h2: "Attention bugs", rows: [
 ["Rows don't sum to 1", "softmax over the wrong dim", "Use dim=-1"],
 ["Every token gets the same output", "Weights uniform (scores all equal)", "Check you're using dot products, not a constant"],
 ["exp overflow (inf / NaN)", "Hand-written softmax with big scores", "torch.softmax (subtracts the max internally)"],
 ["Shape (6, 3) @ (6, 3) error", "Forgot the transpose", "x @ x.T"],
 ["Context vectors look like the input", "Self-score dominates", "Expected without learned projections; Lesson 05 adds them"],
 ["Out of memory at long context", "n² score matrix", "Shorter context or FlashAttention"]]},
roles: [
 {own: ["Explaining model behaviour"], ask: ["\"How does the model know 'it' refers to the cat?\""], build: ["An attention heat map for a real sentence with bertviz"], deep: "Q, K, V and river sections."},
 {own: ["Context-length and cost decisions"], ask: ["\"Why does 128k context cost more?\""], build: ["A cost table by context length"], deep: "Calculator, matrix form."},
 {own: ["Attention kernels and memory"], ask: ["\"What does FlashAttention avoid storing?\""], build: ["Benchmark attention memory vs sequence length"], deep: "Matrix form, n² memory."}
],
beyond: {h2: "What I'd add", items: [
 ["bertviz", "Visualise real BERT/GPT-2 attention heads in a notebook."],
 ["Bahdanau attention (2014)", "The RNN-era origin of attention for translation."],
 ["Attention is not explanation", "Weights show mixing, not necessarily why a model decided something."],
 ["Linear attention", "Variants that avoid n² cost, with quality trade-offs."],
 ["Cosine vs dot product", "Why attention uses raw dot products plus scaling instead of cosine."]
]},
script: {h2: "45 minutes: \"Explain self-attention from scratch.\"", lead: "Whiteboard round; build up in steps.", tl: [
 ["0–5", "Problem", "Fixed embeddings ignore context (bank example)."],
 ["5–12", "Dot products", "Alignment; compute one by hand."],
 ["12–20", "Softmax and sum", "Weights summing to 1; context vector."],
 ["20–28", "Matrix form", "X Xᵀ, shapes, row-wise softmax."],
 ["28–38", "Q, K, V", "Why learned projections; matrimonial-site analogy."],
 ["38–45", "Cost", "n² scores; FlashAttention; why context is expensive."]],
 good: ["\"Each row of the weight matrix sums to 1.\"", "\"Keys are for matching, values for content.\"", "\"Output keeps the input shape, so layers stack.\"", "\"Scores grow with n², which is why long context costs more.\""],
 bad: ["\"Attention is like memory lookup\" with no maths.", "Mixing up keys and values.", "Softmax over the wrong axis.", "Saying the model 'understands' via attention alone."]},
homework: {h2: "This week: attention by hand and in code", weeks: [
 ["Day 1 · Paper", "Compute the 3-token example by hand."],
 ["Day 2 · Loops", "Code weight-free attention with for loops."],
 ["Day 3 · Matrix", "Replace loops with X @ X.T; check equal results."],
 ["Day 4 · Visualise", "Plot the 6 × 6 weight matrix as a heat map."]],
 show: ["Your hand calculation.", "Loop vs matrix equality check.", "The heat map."],
 why: "Every later attention variant is this computation with extra pieces."},
drills: {h2: "Quick questions", practise: ["Score?", "Weight?", "Context?"], items: [
 ["[1, 2] · [2, 4]?", "10."],
 ["softmax([0, 0])?", "[0.5, 0.5]."],
 ["Shape of weights for 9 tokens?", "(9, 9)."],
 ["Context vector for \"journey\" (book)?", "[0.4419, 0.6515, 0.5683]."],
 ["Why do raw scores need softmax?", "They can be negative and don't sum to 1."]]},
capstone: {h2: "Lesson 04 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Weight-free attention with loops.</li><li>The matrix version.</li><li>A heat map of the weights.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../05-Queries-Keys-Values-and-Softmax/index.html">Lesson 05: queries, keys, values and softmax</a> adds trainable projections, scaling and value vectors.</p></div></div>`}
};
