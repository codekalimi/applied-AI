window.CONCEPTS = [
{
 id: "layer-normalization", emoji: "⚖️", name: "Layer normalisation",
 lead: "For each token, subtract the mean and divide by the standard deviation of its features, then apply a trainable scale γ and shift β; keeps activations in a stable range.",
 analogy: {emoji: "🎚️", title: "auto-volume on a phone call", paras: [
  "Whether the caller whispers or shouts, the phone evens out the volume so you hear clearly. LayerNorm evens out each token's numbers so the next layer always gets a steady signal."],
  punch: "Whisper or shout, same volume."},
 why: {compare: {head: ["Norm", "Over", "Used by"], rows: [["LayerNorm", "Token's features", "GPT-2, BERT"], ["RMSNorm", "Features, no mean", "Llama"], ["BatchNorm", "Batch", "CNNs"]]}},
 steps: ["μ = mean of features.", "σ² = variance (n, not n−1).", "(x − μ)/√(σ²+ε).", "× γ + β."],
 uses: [{t: "In GPT-2", rows: [["Per block", "2 LayerNorms"], ["End", "Final LayerNorm"]]}],
 tools: "nn.LayerNorm, custom LayerNorm.",
 helps: ["Stable, faster training"],
 hurts: ["Small extra compute"],
 oneliner: "LayerNorm normalises each token's features to mean 0, variance 1, then rescales with learned γ and β; it works per token, so batch size doesn't matter.",
 hook: "Whisper or shout, same volume."
},
{
 id: "gelu-activation", emoji: "〽️", name: "GELU activation",
 lead: "A smooth ReLU-like function, x·Φ(x), approximated with tanh in GPT-2; small negative inputs give small negative outputs, so neurons don't die.",
 analogy: {emoji: "🚪", title: "a soft-close door", paras: [
  "ReLU is a door that slams shut at zero. GELU is a soft-close door: it eases shut, so a little still gets through near the threshold."],
  punch: "Soft close, not slam."},
 why: {compare: {head: ["x", "ReLU", "GELU"], rows: [["−1", "0", "−0.159"], ["0", "0", "0"], ["1", "1", "0.841"], ["3", "3", "2.996"]]}},
 steps: ["Take x.", "0.5·x·(1 + tanh(√(2/π)(x + 0.044715x³))).", "Use between FF linears."],
 uses: [{t: "Models", rows: [["GPT-2, BERT", "GELU"], ["Llama", "SwiGLU"]]}],
 tools: "nn.GELU(approximate=\"tanh\").",
 helps: ["Smooth gradients everywhere"],
 hurts: ["Slightly costlier than ReLU"],
 oneliner: "GELU is a smooth ReLU that lets small negative values through, avoiding dead neurons; GPT-2 uses its tanh approximation.",
 hook: "Soft close, not slam."
},
{
 id: "feed-forward-network", emoji: "🔄", name: "Feed-forward network (MLP)",
 lead: "Inside each block, every token passes independently through Linear(d, 4d) → GELU → Linear(4d, d); it holds two-thirds of the block's parameters.",
 analogy: {emoji: "🧺", title: "an ironing station", paras: [
  "After the group discussion (attention), each person goes to their own ironing station: spread the shirt out wide, press it, fold it back to size. Everyone's shirt, separately."],
  punch: "Spread out, press, fold back."},
 why: {compare: {head: ["Part", "Params (GPT-2 small)"], rows: [["Linear 768→3072", "2.36M"], ["Linear 3072→768", "2.36M"], ["Attention", "2.36M"]]}},
 steps: ["Expand to 4d.", "GELU.", "Project back to d.", "Add shortcut."],
 uses: [{t: "Role", rows: [["Attention", "Mixes between tokens"], ["FF", "Transforms each token"]]}],
 tools: "nn.Sequential(Linear, GELU, Linear).",
 helps: ["Per-token transformation, stores knowledge"],
 hurts: ["Most of the parameter count"],
 oneliner: "The feed-forward network expands each token 4×, applies GELU and projects back, transforming tokens individually after attention mixed them.",
 hook: "Spread out, press, fold back."
},
{
 id: "shortcut-connections", emoji: "🛣️", name: "Shortcut (residual) connections",
 lead: "Each sub-layer's input is added to its output, x + F(x), giving gradients a direct path back to early layers and preventing them from vanishing.",
 analogy: {emoji: "🛣️", title: "an expressway beside village roads", paras: [
  "Messages through every village get garbled; an expressway alongside with exits to each village means the original always gets through, and each village only adds its bit."],
  punch: "The expressway always gets through."},
 why: {compare: {head: ["Layer", "No shortcut", "Shortcut"], rows: [["1", "0.0002", "0.22"], ["3", "0.0007", "0.33"], ["5", "0.0050", "1.33"]]}},
 steps: ["Save x.", "Compute F(x).", "Return x + F(x).", "Shapes must match."],
 uses: [{t: "Where", rows: [["ResNet", "Origin (2015)"], ["Every transformer", "Twice per block"]]}],
 tools: "Plain addition in forward.",
 helps: ["Training deep stacks"],
 hurts: ["Nothing significant"],
 oneliner: "Shortcut connections add each sub-layer's input to its output, so gradients flow straight back and deep networks keep learning.",
 hook: "The expressway always gets through."
},
{
 id: "transformer-block", emoji: "🧱", name: "The GPT-2 transformer block",
 lead: "Pre-norm block: x = x + Dropout(Attention(LN(x))); x = x + Dropout(FF(LN(x))). Same (b, n, d) shape in and out, so blocks stack.",
 analogy: {emoji: "🏢", title: "a floor in an office tower", paras: [
  "Every floor has the same layout: a meeting room (attention) and individual desks (feed-forward), with a lift (shortcut) running through. Build one floor plan, repeat it twelve times."],
  punch: "One floor plan, twelve floors."},
 why: {compare: {head: ["Part", "Job"], rows: [["LayerNorm", "Steady inputs"], ["Masked MHA", "Gather context"], ["FF", "Transform tokens"], ["Shortcuts", "Gradient path"]]}},
 steps: ["LN → attention → dropout → add.", "LN → FF → dropout → add.", "Repeat N times."],
 uses: [{t: "GPT-2 small", rows: [["Blocks", "12"], ["Params per block", "7.09M"]]}],
 tools: "TransformerBlock class.",
 helps: ["Stackable, uniform design"],
 hurts: ["Memory for activations grows with depth"],
 oneliner: "A GPT-2 block is pre-norm masked attention plus a feed-forward network, each wrapped with dropout and a shortcut, keeping the shape fixed so blocks stack.",
 hook: "One floor plan, twelve floors."
},
{
 id: "weight-tying", emoji: "🔁", name: "GPT model and weight tying",
 lead: "GPTModel = embeddings → 12 blocks → final LayerNorm → output head. GPT-2 reuses the token embedding matrix as the output head, cutting 163M to 124M parameters.",
 analogy: {emoji: "📖", title: "one dictionary for reading and writing", paras: [
  "You use the same dictionary to understand words you read and to choose words you write. Weight tying uses one word table for both input and output."],
  punch: "One dictionary, both directions."},
 why: {compare: {head: ["Part", "Params"], rows: [["Token embedding", "38.6M"], ["12 blocks", "85.0M"], ["Output head", "38.6M (0 if tied)"], ["Total", "163.0M / 124.4M"]]}},
 steps: ["Embed + positions.", "12 blocks.", "Final LN.", "Head (tied or not).", "Logits (b, n, V)."],
 uses: [{t: "Who ties", rows: [["GPT-2", "Yes"], ["Book training", "No (trains better here)"]]}],
 tools: "model.out_head.weight = model.tok_emb.weight.",
 helps: ["Fewer parameters"],
 hurts: ["Slightly less flexibility"],
 oneliner: "The GPT model is embeddings, stacked blocks, a final norm and an output head; tying the head to the token embeddings gives GPT-2's 124M instead of 163M.",
 hook: "One dictionary, both directions."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "layer-normalization": {
  alt: "Left: bars of very different heights. Right: the same bars evened out around a centre line.",
  key: [["Left", "raw activations"], ["Right", "normalised"]],
  draw: I => [
   `<path d="M40 200 H260 M340 150 H560" class="thin" fill="none"/>`,
   ...[30, 140, 10, 90, 170].map((h, i) => `<rect x="${55 + i * 40}" y="${200 - h}" width="28" height="${h}" rx="3" class="f-sky"/>`),
   I.arrow(270, 150, 330, 150, {accent: true, label: "LN", lx: 300, ly: 130}),
   ...[-40, 30, -55, 10, 55].map((h, i) => `<rect x="${355 + i * 40}" y="${h > 0 ? 150 - h : 150}" width="28" height="${Math.abs(h)}" rx="3" class="f-orange"/>`),
   I.text(450, 240, "mean 0, var 1", {size: 13})
  ]},
 "gelu-activation": {
  alt: "Two curves on axes: a sharp-cornered ReLU line and a smooth GELU curve dipping slightly below zero on the left.",
  key: [["Blue", "ReLU"], ["Orange", "GELU"]],
  draw: I => [
   `<path d="M60 200 H540 M300 40 V270" class="thin" fill="none"/>`,
   `<path d="M60 200 L300 200 L500 40" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`,
   `<path d="${"M60 200 " + Array.from({length: 49}, (_, k) => { const x = -3 + k * 0.1, g = 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))); return `L${300 + x * 80} ${200 - g * 80}`; }).join(" ")}" fill="none" style="stroke:#ff7a1a;stroke-width:4"/>`,
   I.tag(200, 245, "small negatives pass", {w: 170})
  ]},
 "feed-forward-network": {
  alt: "A narrow box widening into a wide box then narrowing again, labelled 768, 3072, 768.",
  key: [["Wide middle", "4× expansion with GELU"]],
  draw: I => [
   I.box(40, 110, 100, 80, "768", {titleY: 45}), `<path d="M145 150 L215 150" class="thin" fill="none"/>`,
   I.box(220, 50, 160, 200, "3072", {accent: true, titleY: 90}), I.text(300, 175, "GELU", {size: 13}),
   `<path d="M385 150 L455 150" class="thin" fill="none"/>`, I.box(460, 110, 100, 80, "768", {titleY: 45})
  ]},
 "shortcut-connections": {
  alt: "A box labelled F of x with an arrow through it, and a curved bypass arrow from input to an addition node after the box.",
  key: [["Curve", "shortcut (x)"], ["Box", "sub-layer F(x)"]],
  draw: I => [
   I.arrow(40, 180, 180, 180), I.box(185, 145, 150, 70, "F(x)", {titleY: 40}), I.arrow(340, 180, 420, 180),
   `<circle cx="440" cy="180" r="20" class="f-orange"/>`, I.text(440, 181, "+", {size: 20, weight: 700}),
   I.arrow(110, 175, 425, 165, {accent: true, curve: [270, 30]}), I.arrow(462, 180, 560, 180),
   I.text(270, 70, "x (shortcut)", {size: 13, weight: 600})
  ]},
 "transformer-block": {
  alt: "A vertical stack: LayerNorm, masked attention, plus; LayerNorm, feed-forward, plus; with shortcut lines on the side.",
  key: [["Boxes", "sub-layers"], ["Side lines", "shortcuts"]],
  draw: I => [
   ...[["LayerNorm", 20, false], ["Masked MHA", 62, true], ["LayerNorm", 150, false], ["Feed-forward", 192, true]].map(([t, y, a]) => I.box(200, y, 200, 36, t, {accent: a, titleY: 22, size: 14})),
   `<circle cx="300" cy="120" r="13" class="f-orange"/>`, I.text(300, 121, "+", {size: 16, weight: 700}),
   `<circle cx="300" cy="250" r="13" class="f-orange"/>`, I.text(300, 251, "+", {size: 16, weight: 700}),
   `<path d="M180 10 V120 H285 M180 140 V250 H285" class="thin" fill="none" style="stroke:#ff7a1a"/>`,
   I.text(470, 150, "× 12", {size: 22, weight: 700})
  ]},
 "weight-tying": {
  alt: "An open book shown at the input on the left and the same book at the output on the right, joined by an arrow labelled same weights.",
  key: [["Book", "token embedding matrix"], ["Arrow", "reused as output head"]],
  draw: I => [
   `<path d="M60 110 Q110 90 160 110 V200 Q110 180 60 200 Z M160 110 Q210 90 260 110 V200 Q210 180 160 200 Z" class="f-sky"/>`,
   `<path d="M340 110 Q390 90 440 110 V200 Q390 180 340 200 Z M440 110 Q490 90 540 110 V200 Q490 180 440 200 Z" class="f-orange"/>`,
   I.arrow(265, 155, 335, 155, {accent: true}), I.text(160, 235, "input embedding", {size: 13}), I.text(440, 235, "output head", {size: 13}),
   I.tag(300, 60, "same 50,257 × 768", {w: 170})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
