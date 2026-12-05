window.CONCEPTS = [
{
 id: "token-journey", emoji: "🧳", name: "The journey of a token",
 lead: "Text becomes token IDs, IDs become embedding vectors (plus position), the vectors pass through a stack of identical transformer blocks, and a final projection scores every vocabulary token as the next one.",
 analogy: {emoji: "📦", title: "a parcel through sorting centres", paras: [
  "The parcel gets a label and a sequence number, passes through 12 identical sorting centres where it's compared with the other parcels and repackaged, and a final desk decides where it goes next."],
  punch: "Label, sort twelve times, decide."},
 why: {compare: {head: ["Stage", "Shape (5 tokens)"], rows: [["Token IDs", "5"], ["Embeddings", "5 × 768"], ["After each block", "5 × 768"], ["Logits", "5 × vocab"]]}},
 steps: ["Tokenise text into IDs.", "Look up embeddings; add or apply position.", "Pass through N blocks (attention + MLP).", "Project to vocabulary logits.", "Softmax the last position; sample."],
 uses: [{t: "\"The cat sat on the\"", rows: [["Prediction", "\"mat\" most likely"]]}],
 tools: "Any GPT-style model.",
 helps: ["Explaining LLMs end to end"],
 hurts: ["Skipping the shapes"],
 oneliner: "A token becomes an ID, then an embedding with position, passes through stacked attention-plus-MLP blocks keeping shape tokens × d, and a final projection gives logits over the vocabulary for the next token.",
 hook: "Label, sort twelve times, decide."
},
{
 id: "self-attention-qkv", emoji: "🔦", name: "Self-attention with Q, K, V",
 lead: "Each token is projected into a query, a key and a value. A token's attention weights come from its query's similarity to every key; its new context vector is the weighted sum of the values.",
 analogy: {emoji: "🙋", title: "asking around a classroom", paras: [
  "You ask a question (query). Each classmate has a name badge about what they know (key) and their actual notes (value). You copy mostly from the classmates whose badges match your question."],
  punch: "Ask, match badges, borrow notes."},
 why: {paras: ["Raw embedding dot products can't learn which relationships matter. Trainable W_Q, W_K, W_V let the model learn what to ask, what to advertise and what to pass on."]},
 steps: ["Q = XW_Q, K = XW_K, V = XW_V.", "Scores = QKᵀ.", "Scale by √d; mask; softmax → weights.", "Context = weights × V.", "Repeat per head."],
 uses: [{t: "\"cat\" in \"the cat\"", rows: [["Weights", "the 0.3, cat 0.7"], ["Context", "0.3·v_the + 0.7·v_cat"]]}],
 tools: "PyTorch nn.Linear, scaled_dot_product_attention.",
 helps: ["Context-aware representations"],
 hurts: ["Quadratic cost in sequence length"],
 oneliner: "Self-attention projects tokens into queries, keys and values, uses softmax of scaled query·key scores as weights, and outputs each token's weighted sum of values.",
 hook: "Ask, match badges, borrow notes."
},
{
 id: "scaled-dot-product", emoji: "📏", name: "Why divide by √d",
 lead: "Dot products of random d-dimensional vectors have variance that grows with d, so scores explode at large dimensions; dividing by √d keeps their variance near 1, keeping softmax smooth and training stable.",
 analogy: {emoji: "🔊", title: "a microphone gain knob", paras: [
  "More instruments (dimensions) make the mix louder until it clips. Turning the gain down in proportion keeps the sound clean."],
  punch: "Turn the gain down as the band grows."},
 why: {compare: {head: ["d", "Typical score spread (unscaled)", "After ÷√d"], rows: [["2", "~±1.4", "~±1"], ["64", "~±8", "~±1"], ["768", "~±28", "~±1"]]}},
 steps: ["Compute QKᵀ.", "Divide by √d_k.", "Apply mask.", "Softmax.", "Multiply by V."],
 uses: [{t: "Every transformer", rows: [["Term", "1/√d_k"]]}],
 tools: "Built into attention implementations.",
 helps: ["Stable training"],
 hurts: ["Forgetting it in from-scratch code"],
 oneliner: "We divide attention scores by √d because dot-product variance grows with dimension; scaling keeps softmax from saturating and training stable.",
 hook: "Turn the gain down as the band grows."
},
{
 id: "causal-mask", emoji: "🙈", name: "Causal masking",
 lead: "In a decoder, each token may only attend to itself and earlier tokens: scores for future positions are set to −∞ before softmax, which turns them into zero weight while each row still sums to 1.",
 analogy: {emoji: "📜", title: "reading a mystery novel", paras: [
  "To guess the culprit fairly, you cover the pages ahead with your hand. You can use everything you've read, nothing you haven't."],
  punch: "Cover the pages ahead."},
 why: {paras: ["Training predicts every next token in parallel; without the mask the model would simply look at the answer."]},
 steps: ["Build an upper-triangular mask.", "Set masked scores to −∞.", "Softmax each row.", "Future weights become exactly 0.", "Rows sum to 1."],
 uses: [{t: "\"sat\" (position 3)", rows: [["Sees", "the, cat, sat"], ["Blocked", "on, the"]]}],
 tools: "torch.triu, is_causal=True.",
 helps: ["Honest next-token training"],
 hurts: ["Bidirectional tasks (encoders don't mask)"],
 oneliner: "Causal masking sets future positions' scores to −∞ before softmax so each token only attends to the past, which makes parallel next-token training honest.",
 hook: "Cover the pages ahead."
},
{
 id: "multi-head-attention", emoji: "👥", name: "Multi-head attention",
 lead: "Split the model dimension into several heads (768 = 12 × 64), run attention independently in each, concatenate the results and pass them through an output (mixing) projection.",
 analogy: {emoji: "🎤", title: "a panel of judges", paras: [
  "Twelve judges watch the same performance, each focusing on something different. Their notes are pooled and blended into one verdict."],
  punch: "Many views, one verdict."},
 why: {paras: ["One head can only express one pattern of attention per token. Several heads learn different relationships (syntax, coreference, nearby words) in parallel at the same cost."]},
 steps: ["Project to Q, K, V of size d.", "Reshape into h heads of d/h.", "Attention per head.", "Concatenate heads → d.", "Output projection (d × d) mixes them."],
 uses: [{t: "GPT-2 small / course SLM", rows: [["Heads", "12 × 64"]]}],
 tools: "One matmul + reshape; no loops.",
 helps: ["Richer representations"],
 hurts: ["KV cache grows with heads (GQA helps)"],
 oneliner: "Multi-head attention splits the model dimension into heads that attend independently, then concatenates and mixes them with an output projection, letting the model learn several relationships at once.",
 hook: "Many views, one verdict."
},
{
 id: "rope", emoji: "🕰️", name: "Rotary position embedding (RoPE)",
 lead: "Encode position by rotating each query and key vector by an angle that depends on the token's position; their dot product then depends on the relative distance between tokens.",
 analogy: {emoji: "🕰️", title: "clock hands", paras: [
  "Each word is a clock hand; its position turns it by a set amount. The angle between two hands, and so their relationship, depends on how far apart the words are, not where they sit in the sentence."],
  punch: "Turn the hand by its position."},
 why: {compare: {head: ["Method", "How", "Used in"], rows: [["Sinusoidal / learned", "Add a position vector", "Original transformer, GPT-2"], ["RoPE", "Rotate Q and K", "Llama-style models, the course SLM"]]}},
 steps: ["Pair up dimensions of Q and K.", "Rotate each pair by angle = position × frequency.", "Leave V unchanged.", "Compute attention as usual.", "Scores now reflect relative position."],
 uses: [{t: "\"all dogs are animals\" vs \"all animals are dogs\"", rows: [["Effect", "Different attention patterns"]]}],
 tools: "Built into Llama/Qwen/Gemma implementations.",
 helps: ["Relative positions; better long-context behaviour"],
 hurts: ["Extrapolation beyond training length without scaling tricks"],
 oneliner: "RoPE rotates queries and keys by position-dependent angles instead of adding position vectors, so attention scores depend on relative distance; it's standard in Llama-style models.",
 hook: "Turn the hand by its position."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "token-journey": {
  alt: "Five word boxes become vectors, pass through a stack of 12 blocks, and come out as a bar chart of next-word scores with 'mat' highest.",
  key: [["Word boxes", "tokens"], ["Stack", "transformer blocks"], ["Bars", "next-token scores"]],
  draw: I => [
   ...["the", "cat", "sat", "on", "the"].map((t, i) => I.box(10, 20 + i * 50, 70, 40, t, {titleY: 24})),
   I.arrow(84, 140, 130, 140),
   ...[0, 1, 2].map(i => I.box(140 + i * 8, 60 + i * 8, 160, 160, null, {dim: i < 2})), I.text(236, 170, "12 blocks", {size: 15, weight: 600}),
   I.arrow(320, 140, 360, 140),
   ...[["mat", 100], ["floor", 60], ["sofa", 40], ["moon", 10]].map(([w, h], i) => [`<rect x="${380 + i * 52}" y="${230 - h}" width="38" height="${h}" rx="5" class="${i === 0 ? "f-orange" : "f-sky"}"/>`, I.text(399 + i * 52, 250, w, {size: 11})])
  ]},
 "self-attention-qkv": {
  alt: "A student with a question bubble (query) looks at classmates wearing badges (keys) holding notes (values); arrows of different thickness show attention weights.",
  key: [["Question", "query"], ["Badges", "keys"], ["Notes", "values"], ["Arrow thickness", "attention weight"]],
  draw: I => [
   I.person(80, 160, {c: "orange", label: "cat (query)"}), I.bubble(20, 30, 120, 40, "who am I?"),
   ...[["the", 0.3, 80], ["cat", 0.7, 210]].map(([t, w, y]) => [`<path d="M110 150 L330 ${y}" class="ar-o" stroke-width="${2 + w * 8}" fill="none"/>`, I.text(220, (150 + y) / 2 - 14, w.toFixed(1), {size: 14, weight: 700}), I.person(360, y + 10, {c: "sky"}), I.text(405, y, t, {size: 14, weight: 600, anchor: "start"}), I.tag(470, y - 12, "key", {w: 50, soft: true}), I.doc(520, y - 10, {w: 36, h: 40})])
  ]},
 "scaled-dot-product": {
  alt: "A mixing desk gain knob; on the left a waveform clipping above the limit, on the right a clean waveform after turning the knob by 1/√d.",
  key: [["Clipping wave", "unscaled scores at large d"], ["Knob", "÷√d"], ["Clean wave", "stable scores"]],
  draw: I => [
   `<path d="M30 150 Q60 20 90 150 T150 150 T210 150" class="ar" fill="none"/>`, `<path d="M20 100 H230" class="ar-o dash" fill="none"/>`, I.text(240, 95, "limit", {size: 11, anchor: "start"}), I.text(125, 240, "unscaled (clips)", {size: 13}),
   `<circle cx="300" cy="150" r="40" class="box-o"/>`, `<path d="M300 150 L285 120" class="thick" fill="none"/>`, I.text(300, 215, "÷ √d", {size: 15, weight: 700}),
   `<path d="M370 150 Q400 110 430 150 T490 150 T550 150" class="ar" fill="none"/>`, I.text(460, 240, "stable", {size: 13})
  ]},
 "causal-mask": {
  alt: "A 5×5 grid with the lower triangle coloured and the upper triangle grey and marked with crosses.",
  key: [["Coloured cells", "allowed (past and self)"], ["Grey cells", "masked future (−∞ → 0)"]],
  draw: I => [
   ...["the", "cat", "sat", "on", "the"].map((t, i) => [I.text(180 + i * 56, 30, t, {size: 12, weight: 600}), I.text(130, 62 + i * 46, t, {size: 12, weight: 600})]),
   ...[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${155 + c * 56}" y="${42 + r * 46}" width="50" height="40" rx="5" class="${c <= r ? "f-orange" : "box-d"}"/>`)),
   I.tag(470, 287, "cover the pages ahead", {w: 180})
  ]},
 "multi-head-attention": {
  alt: "A long vector split into several coloured segments, each going to its own small attention box, then concatenated and passed through a mixing box.",
  key: [["Segments", "heads (12 × 64)"], ["Small boxes", "attention per head"], ["Mixing box", "output projection"]],
  draw: I => [
   `<rect x="20" y="120" width="120" height="36" rx="6" class="f-sky"/>`, I.text(80, 105, "768", {size: 13, weight: 600}),
   ...[0, 1, 2, 3].map(i => [I.arrow(144, 138, 200, 40 + i * 62), I.box(205, 20 + i * 62, 110, 44, i === 3 ? "head 12" : "head " + (i + 1), {titleY: 27}), I.arrow(319, 42 + i * 62, 380, 138)]),
   I.box(385, 110, 90, 56, "concat"), I.arrow(479, 138, 500, 138), I.box(505, 110, 80, 56, "mix", {accent: true})
  ]},
 "rope": {
  alt: "Two clock faces with hands rotated by different angles for positions 1 and 4; the angle between them is labelled 'relative distance'.",
  key: [["Clock hands", "query/key vectors"], ["Rotation", "position"], ["Angle between", "relative distance"]],
  draw: I => [
   ...[["pos 1", 150, -60], ["pos 4", 430, 30]].map(([t, x, a]) => [`<circle cx="${x}" cy="140" r="80" class="box"/>`, `<path d="M${x} 140 L${x + 70 * Math.cos(a * Math.PI / 180)} ${140 + 70 * Math.sin(a * Math.PI / 180)}" class="thick" fill="none"/>`, I.text(x, 245, t, {size: 14, weight: 600})]),
   I.tag(290, 60, "same meaning, turned", {w: 180}), I.tag(290, 275, "angle = relative distance", {w: 210})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
