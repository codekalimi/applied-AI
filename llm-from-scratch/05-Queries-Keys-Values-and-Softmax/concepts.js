window.CONCEPTS = [
{
 id: "qkv-projections", emoji: "📝", name: "Q, K, V projections",
 lead: "Three learned matrices shared by all tokens turn each embedding into a query, a key and a value: q = xW_Q, k = xW_K, v = xW_V.",
 analogy: {emoji: "🪪", title: "three forms from one Aadhaar", paras: [
  "From one identity document you fill a bank KYC form, a SIM form and a gas form; each keeps only what that office needs. The three matrices are three forms for each token."],
  punch: "One identity, three forms."},
 why: {compare: {head: ["Matrix", "Shape (book)", "Shape (BERT head)"], rows: [["W_Q", "3 × 2", "768 × 64"], ["W_K", "3 × 2", "768 × 64"], ["W_V", "3 × 2", "768 × 64"]]}},
 steps: ["Embedding x (1 × d_in).", "Multiply by each W.", "Get q, k, v (1 × d_out).", "Stack for all tokens: Q, K, V."],
 uses: [{t: "Lecture", rows: [["k(CLS)", "[0.25, 0.38, 0.51]"], ["q(river)", "[0, 13.8, −11.8]"]]}],
 tools: "nn.Linear(d_in, d_out, bias=False).",
 helps: ["Learned roles for matching and content"],
 hurts: ["3 d_in·d_out extra parameters per head"],
 oneliner: "Each token's embedding is projected by shared learned matrices into a query, key and value; W_K is the weight, K is the stacked keys.",
 hook: "One identity, three forms."
},
{
 id: "scaled-dot-product", emoji: "⚖️", name: "Scaled dot-product attention",
 lead: "Attention(Q, K, V) = softmax(QKᵀ / √d_k) V: compare queries with keys, scale, normalise each row, and mix the values.",
 analogy: {emoji: "📻", title: "volume knob before the speaker", paras: [
  "If the signal is too loud the speaker distorts and you hear only noise. Turn the volume down before the speaker, not after. Scaling turns scores down before softmax."],
  punch: "Turn it down before the speaker."},
 why: {compare: {head: ["Step", "Shape (n tokens)"], rows: [["Q Kᵀ", "(n, n)"], ["÷ √d_k", "(n, n)"], ["softmax rows", "(n, n)"], ["× V", "(n, d_v)"]]}},
 steps: ["Q = XW_Q, K = XW_K, V = XW_V.", "S = QKᵀ.", "S / √d_k.", "softmax(dim=-1).", "Output = weights · V."],
 uses: [{t: "Everywhere", rows: [["BERT, GPT, Llama", "Each head"], ["PyTorch", "F.scaled_dot_product_attention"]]}],
 tools: "torch.nn.functional.scaled_dot_product_attention.",
 helps: ["Stable training at any width"],
 hurts: ["n² memory unless fused"],
 oneliner: "Scaled dot-product attention is softmax(QKᵀ/√d_k)V: scores are scaled before softmax so they don't saturate as dimensions grow.",
 hook: "Turn it down before the speaker."
},
{
 id: "sqrt-dk-scaling", emoji: "√", name: "Why divide by √d_k",
 lead: "A dot product of d independent unit-variance entries has variance d, so typical scores grow like √d; dividing by √d_k restores unit spread and keeps softmax from going one-hot.",
 analogy: {emoji: "📏", title: "marking on a curve", paras: [
  "A 100-mark paper and a 10-mark quiz can't be compared raw. Dividing by the spread puts them on one scale. Scaling puts every head's scores on the same scale, whatever its size."],
  punch: "Same scale, whatever the size."},
 why: {compare: {head: ["d_k", "Typical score", "Softmax"], rows: [["4", "±2", "Soft"], ["64", "±8", "Near one-hot unscaled"], ["64 scaled", "±1", "Soft"]]}},
 steps: ["Score variance ≈ d.", "Std ≈ √d.", "Divide by √d_k.", "Std back to ≈ 1.", "Softmax stays trainable."],
 uses: [{t: "Values", rows: [["d_k = 2 (book)", "÷ 1.414"], ["d_k = 64", "÷ 8"]]}],
 tools: "keys.shape[-1] ** 0.5.",
 helps: ["Healthy gradients"],
 hurts: ["Nothing; forgetting it hurts"],
 oneliner: "Dot-product variance grows with d, so scores are divided by √d_k before softmax to keep their spread near 1 and gradients alive.",
 hook: "Same scale, whatever the size."
},
{
 id: "value-vectors", emoji: "📦", name: "Value vectors",
 lead: "v = xW_V carries each token's content; attention weights decide how much of each value goes into a token's output.",
 analogy: {emoji: "🍛", title: "a thali", paras: [
  "Attention weights are how much of each dish you take; the value vectors are the dishes themselves. Your plate (the output) is a mix of dishes in those amounts."],
  punch: "Weights are portions, values are dishes."},
 why: {compare: {head: ["Token", "Value (lecture)", "Weight"], rows: [["river", "[2.07, 2.25, 2.43]", "0.155"], ["bank", "[1.41, 1.53, 1.65]", "0.153"], ["of", "[1.89, 2.10, 2.31]", "0.056"]]}},
 steps: ["v = x W_V.", "Multiply by weight.", "Sum over tokens.", "Output for this query."],
 uses: [{t: "Result", rows: [["river output", "[1.5094, 1.6508, 1.7922]"]]}],
 tools: "attn_weights @ values.",
 helps: ["Separating content from matching"],
 hurts: ["More parameters"],
 oneliner: "Values carry token content; the output is Σ weight × value, so keys decide how much and values decide what.",
 hook: "Weights are portions, values are dishes."
},
{
 id: "self-attention-class", emoji: "🧱", name: "A self-attention module",
 lead: "SelfAttention_v2 wraps scaled dot-product attention in nn.Module with three bias-free nn.Linear layers, mapping (n, d_in) to (n, d_out).",
 analogy: {emoji: "🏭", title: "a packaged machine", paras: [
  "Instead of wiring parts each time, you buy one machine with a single input and output slot. The class packages the whole recipe so you can drop it into bigger models."],
  punch: "One box, plug and use."},
 why: {compare: {head: ["Version", "Weights", "Note"], rows: [["v1", "nn.Parameter(torch.rand)", "Poor init"], ["v2", "nn.Linear(bias=False)", "Good init, optional bias"]]}},
 steps: ["__init__: three Linear layers.", "forward: K, Q, V.", "Scores, scale, softmax.", "Return weights @ V."],
 uses: [{t: "Book outputs", rows: [["v1 row 2", "[0.3061, 0.8210]"], ["v2 row 1 (seed 789)", "[−0.0739, 0.0713]"]]}],
 tools: "torch.nn.Module, nn.Linear.",
 helps: ["Reuse, testing, training"],
 hurts: ["Hides shapes if you don't print them"],
 oneliner: "SelfAttention_v2 is three bias-free Linear projections plus scaled dot-product attention in an nn.Module, turning (n, d_in) into (n, d_out).",
 hook: "One box, plug and use."
},
{
 id: "nn-parameter-linear", emoji: "🎛️", name: "nn.Parameter vs nn.Linear",
 lead: "nn.Parameter registers a raw tensor as trainable; nn.Linear is a layer that holds a (d_out × d_in) weight and optional bias, initialised well, and computes x·Wᵀ + b.",
 analogy: {emoji: "🔧", title: "loose parts vs a fitted tap", paras: [
  "You can build a tap from loose pipe and washers (Parameter), or fit a ready tap that's already calibrated (Linear). Both carry water the same way."],
  punch: "Same water, better fitting."},
 why: {compare: {head: ["", "nn.Parameter", "nn.Linear"], rows: [["Stores", "(d_in, d_out) as you made it", "(d_out, d_in)"], ["Init", "Whatever you pass", "Kaiming-uniform"], ["Bias", "Manual", "Built in"]]}},
 steps: ["Choose Linear for layers.", "Remember weight is (out, in).", "Transpose when copying.", "Set bias to match the model."],
 uses: [{t: "Where", rows: [["Q/K/V", "Linear(bias=qkv_bias)"], ["Custom scalars", "Parameter (e.g. LayerNorm scale)"]]}],
 tools: "torch.nn.Parameter, torch.nn.Linear.",
 helps: ["Clean, trainable modules"],
 hurts: ["Transposition bugs when copying weights"],
 oneliner: "nn.Parameter makes any tensor trainable; nn.Linear is a ready layer storing W as (out, in) with good initialisation and optional bias.",
 hook: "Same water, better fitting."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "qkv-projections": {
  alt: "One embedding box on the left with three arrows to boxes labelled W_Q, W_K and W_V, each producing a small vector labelled q, k and v.",
  key: [["Left", "token embedding"], ["Middle", "shared weight matrices"], ["Right", "q, k, v"]],
  draw: I => [
   I.box(30, 120, 110, 60, "x", {accent: true, titleY: 35}),
   ...["Q", "K", "V"].map((t, i) => [I.box(230, 30 + i * 90, 110, 60, "W_" + t, {titleY: 35}), I.arrow(142, 150, 226, 60 + i * 90), I.arrow(342, 60 + i * 90, 420, 60 + i * 90, {accent: true}), `<rect x="425" y="${42 + i * 90}" width="120" height="36" rx="8" class="f-orange"/>`, I.text(485, 61 + i * 90, t.toLowerCase(), {size: 15, weight: 600})])
  ]},
 "scaled-dot-product": {
  alt: "A pipeline of four boxes: Q times K transposed, divide by root d, softmax, times V.",
  key: [["Orange box", "the scaling step"]],
  draw: I => [
   ...[["Q·Kᵀ", false], ["÷ √d_k", true], ["softmax", false], ["× V", false]].map(([t, a], i) => [I.box(20 + i * 145, 115, 125, 70, t, {accent: a, titleY: 40, size: 17}), i < 3 ? I.arrow(147 + i * 145, 150, 163 + i * 145, 150) : ""]),
   I.tag(225, 230, "before softmax", {w: 140})
  ]},
 "sqrt-dk-scaling": {
  alt: "Left: a tall spike chart where one bar dominates, labelled unscaled. Right: a softer bar chart labelled scaled.",
  key: [["Left", "unscaled, near one-hot"], ["Right", "scaled, soft weights"]],
  draw: I => [
   `<path d="M40 240 H270 M330 240 H560" class="thin" fill="none"/>`,
   ...[4, 6, 200, 5, 3].map((h, i) => `<rect x="${55 + i * 42}" y="${240 - h}" width="30" height="${h}" rx="3" class="${h === 200 ? "f-orange" : "f-sky"}"/>`),
   ...[50, 70, 120, 80, 40].map((h, i) => `<rect x="${345 + i * 42}" y="${240 - h}" width="30" height="${h}" rx="3" class="${h === 120 ? "f-orange" : "f-sky"}"/>`),
   I.text(155, 270, "unscaled", {size: 13, weight: 600}), I.text(445, 270, "÷ √d_k", {size: 13, weight: 600}), I.cross(250, 40), I.tick(540, 100)
  ]},
 "value-vectors": {
  alt: "A thali plate with dishes of different sizes, larger portions for the higher-weight dishes.",
  key: [["Dishes", "value vectors"], ["Portion size", "attention weight"]],
  draw: I => [
   `<circle cx="300" cy="150" r="125" class="f-soft"/>`,
   ...[["river", 210, 110, 42, true], ["bank", 330, 90, 40, true], ["flooded", 390, 175, 36, false], ["of", 270, 210, 20, false], ["was", 200, 190, 30, false]].map(([t, x, y, r, a]) => [`<circle cx="${x}" cy="${y}" r="${r}" class="${a ? "f-orange" : "f-sky"}"/>`, I.text(x, y, t, {size: 12, weight: 600})])
  ]},
 "self-attention-class": {
  alt: "A box labelled SelfAttention with an input arrow showing shape 6 by 3 and an output arrow showing shape 6 by 2; inside, three small Linear boxes.",
  key: [["Box", "the module"], ["Arrows", "input and output shapes"]],
  draw: I => [
   I.box(170, 50, 260, 200, "SelfAttention_v2"),
   ...["Linear Q", "Linear K", "Linear V"].map((t, i) => I.box(200, 90 + i * 50, 200, 40, t, {titleY: 24, size: 13, accent: false})),
   I.arrow(40, 150, 165, 150, {label: "(6, 3)", lx: 100, ly: 130}), I.arrow(435, 150, 560, 150, {accent: true, label: "(6, 2)", lx: 500, ly: 130})
  ]},
 "nn-parameter-linear": {
  alt: "Left: loose pipe pieces and washers. Right: a fitted tap with a tick.",
  key: [["Left", "nn.Parameter (raw)"], ["Right", "nn.Linear (ready layer)"]],
  draw: I => [
   ...[[60, 100], [120, 160], [80, 210]].map(([x, y]) => `<rect x="${x}" y="${y}" width="90" height="18" rx="9" class="f-sky"/>`),
   `<circle cx="210" cy="120" r="14" class="f-soft"/>`, `<circle cx="230" cy="200" r="14" class="f-soft"/>`,
   I.text(150, 270, "nn.Parameter", {size: 13, weight: 600}),
   `<path d="M360 110 H470 V170" class="thick" fill="none" style="stroke-width:16;stroke:#4fb3e8"/>`, `<rect x="440" y="80" width="40" height="22" rx="6" class="f-orange"/>`,
   I.text(450, 270, "nn.Linear", {size: 13, weight: 600}), I.tick(520, 200)
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
