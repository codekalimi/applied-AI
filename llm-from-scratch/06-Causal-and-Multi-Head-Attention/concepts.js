window.CONCEPTS = [
{
 id: "causal-attention-mask", emoji: "🙈", name: "Causal attention mask",
 lead: "An upper-triangular mask sets every score where a key comes after the query to −∞ before softmax, so each token attends only to itself and earlier tokens.",
 analogy: {emoji: "📄", title: "a folded answer key", paras: [
  "The teacher folds the sheet so you see questions above the fold but none of the answers below. You answer only from what's above. The mask folds away every later token."],
  punch: "Answer from above the fold."},
 why: {compare: {head: ["Model", "Mask", "Why"], rows: [["GPT", "Causal", "Predict next token honestly"], ["BERT", "None (padding only)", "Fill blanks using both sides"]]}},
 steps: ["Build triu(ones, diagonal=1).", "masked_fill with −∞.", "Scale and softmax.", "Upper triangle becomes 0."],
 uses: [{t: "Where", rows: [["Every decoder LLM", "GPT, Llama, Claude-style models"], ["Training", "Stops peeking at targets"]]}],
 tools: "torch.triu, masked_fill, is_causal=True in SDPA.",
 helps: ["Honest next-token training"],
 hurts: ["Nothing; a missing mask silently ruins training"],
 oneliner: "The causal mask puts −∞ on future positions before softmax, so a GPT token attends only to the past and can't read its own target in training.",
 hook: "Answer from above the fold."
},
{
 id: "attention-dropout", emoji: "🎲", name: "Attention dropout",
 lead: "During training only, randomly zero a fraction p of attention weights and scale the survivors by 1/(1−p), so the model can't over-rely on a few positions.",
 analogy: {emoji: "🏏", title: "practice with random players absent", paras: [
  "A team that practises with random players missing learns not to depend on one star. Dropout makes attention practise without some favourite tokens."],
  punch: "Don't depend on one star."},
 why: {compare: {head: ["Setting", "Effect"], rows: [["p = 0.5", "Survivors × 2"], ["p = 0.1 (GPT-2)", "Survivors × 1.11"], ["model.eval()", "Dropout off"]]}},
 steps: ["nn.Dropout(p).", "Apply to weights after softmax.", "Train mode: random zeros.", "Eval mode: identity."],
 uses: [{t: "Usage", rows: [["GPT-2", "0.1"], ["Modern LLMs", "Usually 0"]]}],
 tools: "torch.nn.Dropout.",
 helps: ["Less overfitting on small data"],
 hurts: ["Random inference if you forget eval()"],
 oneliner: "Attention dropout zeroes random weights in training and rescales the rest by 1/(1−p); it's off in eval mode and mostly unused in modern large LLMs.",
 hook: "Don't depend on one star."
},
{
 id: "register-buffer", emoji: "📌", name: "register_buffer",
 lead: "Stores a tensor (like the causal mask) inside an nn.Module so it moves with .to(device) and is saved in the state_dict, without being trained.",
 analogy: {emoji: "🧳", title: "luggage tagged to your ticket", paras: [
  "Checked luggage travels on the same flight as you and is listed on your ticket, but nobody expects it to fly the plane. A buffer travels with the model but isn't a parameter."],
  punch: "Travels with you, doesn't fly the plane."},
 why: {compare: {head: ["", "Parameter", "Buffer", "Plain attribute"], rows: [["Trained", "Yes", "No", "No"], ["Moves with .to()", "Yes", "Yes", "No"], ["In state_dict", "Yes", "Yes", "No"]]}},
 steps: ["Create the tensor.", "self.register_buffer(\"mask\", t).", "Use self.mask in forward.", "Slice for shorter inputs."],
 uses: [{t: "Examples", rows: [["Causal mask", "CausalAttention"], ["Running stats", "BatchNorm"]]}],
 tools: "nn.Module.register_buffer.",
 helps: ["No device-mismatch errors"],
 hurts: ["Large buffers increase checkpoint size"],
 oneliner: "register_buffer keeps non-trainable tensors like the causal mask on the module, so they follow the model to the GPU and into checkpoints.",
 hook: "Travels with you, doesn't fly the plane."
},
{
 id: "multi-head-attention", emoji: "🧑‍⚖️", name: "Multi-head attention",
 lead: "Several attention heads, each with its own Q, K, V projections, run in parallel on the same input; their outputs are concatenated and mixed by an output projection.",
 analogy: {emoji: "👥", title: "an interview panel", paras: [
  "One interviewer checks coding, one design, one communication. Each writes a separate note on the same candidate; the notes are stapled together and a final decision mixes them."],
  punch: "Many interviewers, one stapled report."},
 why: {compare: {head: ["Model", "Heads × layers", "head_dim"], rows: [["DistilBERT", "12 × 6 = 72", "64"], ["GPT-2 small", "12 × 12 = 144", "64"], ["GPT-2 XL", "25 × 48", "64"]]}},
 steps: ["Project Q, K, V.", "Split into heads.", "Attend per head.", "Concatenate.", "out_proj."],
 uses: [{t: "Why", rows: [["Different patterns", "Previous token, syntax, coreference"], ["Same cost", "Heads split d_model"]]}],
 tools: "MultiHeadAttention class, nn.MultiheadAttention, SDPA.",
 helps: ["Several relationships at once"],
 hurts: ["Head roles are hard to interpret"],
 oneliner: "Multi-head attention runs h heads with separate projections in parallel, each d_model/h wide, then concatenates and projects, giving several attention patterns at the cost of one.",
 hook: "Many interviewers, one stapled report."
},
{
 id: "head-splitting", emoji: "✂️", name: "Splitting heads with view and transpose",
 lead: "Project once to (b, n, d), view as (b, n, h, d/h), transpose to (b, h, n, d/h) so heads act like a batch dimension; reverse with transpose, contiguous and view to concatenate.",
 analogy: {emoji: "🍕", title: "slicing one pizza for the table", paras: [
  "Bake one big pizza (one projection) and cut it into equal slices for each person (heads), instead of baking twelve tiny pizzas one after another."],
  punch: "One big pizza, equal slices."},
 why: {compare: {head: ["Step", "Shape (GPT-2, b=2, n=4)"], rows: [["Project", "(2, 4, 768)"], ["view", "(2, 4, 12, 64)"], ["transpose", "(2, 12, 4, 64)"], ["merge", "(2, 4, 768)"]]}},
 steps: ["Check d % h == 0.", "view(b, n, h, d/h).", "transpose(1, 2).", "Attention per head.", "transpose back, contiguous, view."],
 uses: [{t: "Speed", rows: [["Wrapper", "Slowest (loop)"], ["Split", "Faster"], ["SDPA", "Fastest"]]}],
 tools: "Tensor.view, transpose, contiguous, reshape.",
 helps: ["One matmul for all heads"],
 hurts: ["Easy to scramble dims"],
 oneliner: "I project once, reshape to (b, heads, n, head_dim) so all heads run in one batched matmul, then transpose back and merge to (b, n, d_model).",
 hook: "One big pizza, equal slices."
},
{
 id: "head-concatenation", emoji: "🔗", name: "Concatenation and output projection",
 lead: "Each head's per-token outputs are joined end to end (12 × 64 = 768 in DistilBERT/GPT-2), then a linear layer W_O mixes information across heads before the rest of the block.",
 analogy: {emoji: "📺", title: "a news split screen", paras: [
  "Twelve reporters' feeds go side by side on one screen; the editor then blends them into the story you see. Concat is the split screen, W_O is the editor."],
  punch: "Side by side, then blended."},
 why: {paras: ["Concatenation alone keeps heads separate; the output projection lets the model combine what different heads found, and returns the width to d_model."]},
 steps: ["Collect head outputs.", "Concat on the feature dim.", "Apply W_O (d × d).", "Residual + LayerNorm + MLP next."],
 uses: [{t: "Formula", rows: [["MultiHead", "Concat(head₁…head_h) W_O"]]}],
 tools: "torch.cat, out_proj = nn.Linear(d, d).",
 helps: ["Mixing heads' findings"],
 hurts: ["Adds d² parameters per layer"],
 oneliner: "Head outputs are concatenated back to d_model and passed through an output projection that mixes them before the residual, LayerNorm and feed-forward steps.",
 hook: "Side by side, then blended."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "causal-attention-mask": {
  alt: "A five by five grid where the lower-left triangle including the diagonal is orange and the upper-right triangle is greyed out with minus infinity labels.",
  key: [["Orange", "allowed (past and self)"], ["Grey", "masked future (−∞)"]],
  draw: I => [
   ...Array.from({length: 25}, (_, k) => { const r = Math.floor(k / 5), c = k % 5; return `<rect x="${180 + c * 48}" y="${30 + r * 48}" width="44" height="44" rx="4" class="${c > r ? "box-d" : "f-orange"}"/>` + (c > r ? I.text(202 + c * 48, 53 + r * 48, "−∞", {size: 12}) : ""); }),
   I.text(110, 150, "query ↓", {size: 13, weight: 600}), I.text(300, 285, "key →", {size: 13, weight: 600})
  ]},
 "attention-dropout": {
  alt: "A row of six bars where two are crossed out and the remaining four are taller.",
  key: [["Crossed", "dropped weights"], ["Taller", "survivors scaled up"]],
  draw: I => [
   `<path d="M60 230 H540" class="thin" fill="none"/>`,
   ...[0, 1, 2, 3, 4, 5].map(i => { const drop = i === 1 || i === 4; return `<rect x="${80 + i * 75}" y="${drop ? 190 : 110}" width="45" height="${drop ? 40 : 120}" rx="4" class="${drop ? "box-d" : "f-orange"}"/>` + (drop ? I.cross(102 + i * 75, 170) : ""); }),
   I.tag(300, 265, "survivors × 1/(1−p)", {w: 180})
  ]},
 "register-buffer": {
  alt: "A model box with a suitcase tag attached, both moving along an arrow towards a box labelled GPU.",
  key: [["Suitcase", "buffer (mask)"], ["Arrow", ".to(device)"]],
  draw: I => [
   I.box(50, 90, 170, 110, "model"), `<rect x="170" y="170" width="70" height="50" rx="8" class="f-orange"/>`, I.text(205, 195, "mask", {size: 13, weight: 600}),
   I.arrow(260, 150, 370, 150, {accent: true, label: ".to(\"cuda\")", lx: 315, ly: 130}),
   I.box(390, 70, 170, 160, "GPU"), I.box(410, 120, 90, 50, "model", {titleY: 30, size: 13}), `<rect x="470" y="160" width="60" height="40" rx="8" class="f-orange"/>`, I.text(500, 180, "mask", {size: 12, weight: 600})
  ]},
 "multi-head-attention": {
  alt: "Three interviewer figures each writing a note about one candidate; the three notes join into one stapled report.",
  key: [["People", "heads"], ["Stapled report", "concatenated output"]],
  draw: I => [
   ...[0, 1, 2].map(i => [I.person(120 + i * 180, 90, {label: "head " + (i + 1)}), I.doc(100 + i * 180, 170, {w: 40, h: 50}), I.arrow(120 + i * 180, 225, 290, 250, {dash: true})]),
   I.box(250, 240, 100, 46, "concat", {accent: true, titleY: 28})
  ]},
 "head-splitting": {
  alt: "A long bar labelled 768 split into twelve equal coloured slices labelled 64 each.",
  key: [["Long bar", "one projection of width d"], ["Slices", "heads of width d/h"]],
  draw: I => [
   `<rect x="40" y="70" width="520" height="50" rx="8" class="f-sky"/>`, I.text(300, 95, "d_model = 768", {size: 15, weight: 600}),
   I.arrow(300, 130, 300, 165, {accent: true, label: "view + transpose", lx: 400, ly: 150}),
   ...Array.from({length: 12}, (_, i) => `<rect x="${40 + i * 43.5}" y="180" width="39" height="50" rx="6" class="${i % 2 ? "f-orange" : "f-sky"}"/>`),
   I.text(300, 265, "12 heads × 64", {size: 14, weight: 600})
  ]},
 "head-concatenation": {
  alt: "Four small coloured vectors placed end to end into one long vector, then an arrow into a box labelled W_O.",
  key: [["Small vectors", "head outputs"], ["W_O", "output projection"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => `<rect x="${40 + i * 60}" y="60" width="50" height="34" rx="6" class="${i % 2 ? "f-orange" : "f-sky"}"/>`),
   I.arrow(160, 105, 160, 140),
   ...[0, 1, 2, 3].map(i => `<rect x="${40 + i * 60}" y="150" width="60" height="34" rx="0" class="${i % 2 ? "f-orange" : "f-sky"}"/>`),
   I.arrow(285, 167, 360, 167, {accent: true}), I.box(370, 130, 100, 74, "W_O", {accent: true, titleY: 42}),
   I.arrow(475, 167, 560, 167), I.text(160, 215, "concat", {size: 13, weight: 600})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
