window.CONCEPTS = [
{
 id: "self-attention-idea", emoji: "👀", name: "Self-attention (the idea)",
 lead: "Each token builds a new, context-aware vector by looking at every token in the same sequence, scoring how relevant each one is, and mixing their information by those scores.",
 analogy: {emoji: "💬", title: "\"chalo\" in a WhatsApp group", paras: [
  "\"Chalo\" alone is vague. After \"movie at 7?\" it means go to the movie; after \"it's late\" it means leave. You read it by looking back at the messages that matter."],
  punch: "Meaning comes from the messages that matter."},
 why: {compare: {head: ["", "Embedding only", "After attention"], rows: [["\"bank\" near river", "Same vector", "River-bank vector"], ["\"bank\" near loan", "Same vector", "Money-bank vector"]]}},
 steps: ["Score every token against this one.", "Softmax the scores.", "Weighted sum of vectors.", "Repeat for every token."],
 uses: [{t: "Where", rows: [["Every transformer layer", "BERT, GPT, Llama"], ["Disambiguation", "bank, chalo, it"]]}],
 tools: "PyTorch, bertviz for visualisation.",
 helps: ["Context-dependent meaning", "Long-range links"],
 hurts: ["n² cost in sequence length"],
 oneliner: "Self-attention lets each token rebuild itself as a relevance-weighted mix of all tokens in the sequence, so the same word gets different vectors in different contexts.",
 hook: "Meaning comes from the messages that matter."
},
{
 id: "query-key-value", emoji: "🔑", name: "Query, key and value",
 lead: "Each token is projected by shared learned matrices into a query (what it looks for), a key (how it can be found) and a value (what it hands over); query·key gives scores, values are mixed.",
 analogy: {emoji: "💍", title: "a matrimonial site", paras: [
  "Your query is what you want; every profile's key is how it describes itself; matching gives scores. What you actually receive from a match is their value: the real details."],
  punch: "Keys to match, values to receive."},
 why: {compare: {head: ["Vector", "Role", "Used in"], rows: [["Query", "What I seek", "Scores"], ["Key", "How I'm found", "Scores"], ["Value", "What I give", "Weighted sum"]]}},
 steps: ["q = x W_Q.", "k = x W_K.", "v = x W_V.", "score = q · k.", "context = Σ softmax(score) v."],
 uses: [{t: "Sizes", rows: [["Lecture toy", "3 × 3"], ["BERT per head", "768 × 64"]]}],
 tools: "nn.Linear(d_in, d_out, bias=False).",
 helps: ["Separating findability from content"],
 hurts: ["More parameters than weight-free attention"],
 oneliner: "Queries, keys and values are learned projections of each token: query·key scores relevance, and the values are mixed by those scores.",
 hook: "Keys to match, values to receive."
},
{
 id: "dot-product-alignment", emoji: "📐", name: "Dot product as relevance",
 lead: "a·b = Σ aᵢbᵢ = |a||b|cos θ: large when vectors point the same way, zero at right angles, negative when opposite, which makes it a cheap relevance score.",
 analogy: {emoji: "🛺", title: "pushing a stuck auto", paras: [
  "Two people pushing the same way add up; pushing at right angles, one's effort doesn't help the other; pushing against each other cancels out."],
  punch: "Same direction, big push."},
 why: {compare: {head: ["Key (query [1,2])", "Dot", "Meaning"], rows: [["bank [2,4]", "10", "Aligned"], ["flooded [2,3]", "8", "Nearly aligned"], ["[CLS] [−2,1]", "0", "Unrelated"]]}},
 steps: ["Multiply element by element.", "Add them up.", "Bigger = more aligned.", "Remember length also matters."],
 uses: [{t: "Uses", rows: [["Attention scores", "q · k"], ["Vector search", "Similarity"], ["Neurons", "Weighted sums"]]}],
 tools: "torch.dot, @.",
 helps: ["Fast, parallel similarity"],
 hurts: ["Sensitive to vector length (hence scaling)"],
 oneliner: "A dot product measures alignment, |a||b|cosθ, so attention uses query·key as a relevance score.",
 hook: "Same direction, big push."
},
{
 id: "softmax-weights", emoji: "🥧", name: "Softmax attention weights",
 lead: "Softmax turns a row of raw scores into positive weights that sum to 1 by exponentiating each and dividing by the total, emphasising the largest scores.",
 analogy: {emoji: "🍰", title: "sharing a cake by votes", paras: [
  "Raw votes can be odd numbers, even negative. Softmax turns them into slices of one whole cake: everyone gets a positive slice, and the most-voted get much bigger slices."],
  punch: "One whole cake, biggest votes biggest slices."},
 why: {compare: {head: ["Method", "Negative scores?", "Sums to 1?"], rows: [["Divide by sum", "Breaks", "Yes"], ["Softmax", "Fine", "Yes, all positive"]]}},
 steps: ["Subtract the max (stability).", "exp each score.", "Divide by the sum.", "Apply per row (dim=-1)."],
 uses: [{t: "Book example", rows: [["Scores (journey)", "0.95 1.50 1.48 0.84 0.71 1.09"], ["Weights", "0.14 0.24 0.23 0.12 0.11 0.16"]]}],
 tools: "torch.softmax(x, dim=-1).",
 helps: ["Clean, comparable weights"],
 hurts: ["Hand-written exp can overflow"],
 oneliner: "Softmax exponentiates scores and divides by their sum, giving positive attention weights that sum to 1 per query row.",
 hook: "One whole cake, biggest votes biggest slices."
},
{
 id: "context-vector", emoji: "🧪", name: "Context vector",
 lead: "A token's attention output: the weighted sum of all value vectors (or embeddings, in the weight-free version), using its attention weights.",
 analogy: {emoji: "☕", title: "a cutting chai blend", paras: [
  "The final cup is a blend of tea, milk, ginger and sugar in proportions. Change the proportions and you get a different chai. The context vector is a blend of all tokens, in attention proportions."],
  punch: "Same ingredients, different proportions."},
 why: {paras: ["It carries information from the relevant tokens into this token's representation, while keeping the same dimension so the next layer can process it."]},
 steps: ["Get weights for this token.", "Multiply each value by its weight.", "Add them.", "Result has dimension d."],
 uses: [{t: "Book example", rows: [["z(journey)", "[0.4419, 0.6515, 0.5683]"]]}],
 tools: "attn_weights @ values.",
 helps: ["Context-aware representations"],
 hurts: ["Blurs information if weights are too uniform"],
 oneliner: "A context vector is the attention-weighted sum of value vectors, giving a token a representation informed by the relevant tokens.",
 hook: "Same ingredients, different proportions."
},
{
 id: "attention-matrix", emoji: "🔢", name: "The attention matrix (X Xᵀ)",
 lead: "Computing all pairwise scores at once: an (n × n) matrix where row i holds token i's scores against every token; softmax by row, then multiply by the values to get every context vector.",
 analogy: {emoji: "📅", title: "a cricket points table", paras: [
  "Every team's result against every other team fits in one grid. Reading a row tells you how one team did against all others. The attention matrix is that grid for tokens."],
  punch: "Every pair in one grid."},
 why: {compare: {head: ["Step", "Shape (6 tokens, d 3)"], rows: [["X", "(6, 3)"], ["X Xᵀ", "(6, 6)"], ["softmax rows", "(6, 6)"], ["× X", "(6, 3)"]]}},
 steps: ["scores = X @ X.T.", "softmax(dim=-1).", "context = weights @ X.", "Check shapes."],
 uses: [{t: "Cost", rows: [["4k tokens", "16.8M scores per head"], ["Fix", "FlashAttention tiles"]]}],
 tools: "PyTorch matmul.",
 helps: ["GPU speed"],
 hurts: ["Quadratic memory in sequence length"],
 oneliner: "In matrix form, scores = X Xᵀ give an n × n grid; row-wise softmax times X gives all context vectors at once, at quadratic cost in n.",
 hook: "Every pair in one grid."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "self-attention-idea": {
  alt: "A row of word boxes: The, bank, of, the, river, flooded. Thick orange arrows go from river and flooded to bank, thin arrows from the others.",
  key: [["Thick arrows", "high attention"], ["Thin arrows", "low attention"]],
  draw: I => [
   ...["The", "bank", "of", "the", "river", "flooded"].map((w, i) => [`<rect x="${20 + i * 95}" y="180" width="85" height="44" rx="8" class="${i === 1 ? "f-orange" : "f-sky"}"/>`, I.text(62 + i * 95, 202, w, {size: 14, weight: 600})]),
   I.arrow(442, 175, 170, 170, {accent: true, curve: [306, 70]}), I.arrow(537, 175, 180, 165, {accent: true, curve: [360, 30]}),
   I.arrow(62, 175, 140, 175, {dash: true, curve: [100, 145]}), I.arrow(252, 175, 160, 175, {dash: true, curve: [205, 145]})
  ]},
 "query-key-value": {
  alt: "A person holding a query card on the left, three profile cards with key labels in the middle, and a value envelope coming back from the best match.",
  key: [["Query", "what I seek"], ["Keys", "profiles to match"], ["Value", "what I receive"]],
  draw: I => [
   I.person(70, 150, {label: "query"}),
   ...[0, 1, 2].map(i => [I.box(210, 40 + i * 80, 140, 60, "key " + (i + 1), {accent: i === 1, titleY: 35})]),
   I.arrow(100, 140, 205, 150, {accent: true}),
   I.doc(450, 125, {w: 60, h: 70, hl: true}), I.text(480, 220, "value", {size: 14, weight: 600}),
   I.arrow(355, 150, 445, 155, {accent: true})
  ]},
 "dot-product-alignment": {
  alt: "Three arrows from one origin: an orange query arrow, a blue arrow in the same direction labelled 10, one at a slight angle labelled 8, and one at a right angle labelled 0.",
  key: [["Orange", "query [1,2]"], ["Blue", "keys with their dot products"]],
  draw: I => [
   `<path d="M300 260 L420 20" class="thin" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`, I.text(445, 30, "10", {size: 15, weight: 600}),
   `<path d="M300 260 L420 80" class="thin" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`, I.text(445, 85, "8", {size: 15, weight: 600}),
   `<path d="M300 260 L180 200" class="thin" fill="none" style="stroke:#4fb3e8;stroke-width:4"/>`, I.text(160, 190, "0", {size: 15, weight: 600}),
   `<path d="M300 260 L360 140" fill="none" style="stroke:#ff7a1a;stroke-width:9;stroke-linecap:round"/>`,
   I.text(335, 200, "q", {size: 15, weight: 600})
  ]},
 "softmax-weights": {
  alt: "Raw score bars, some negative, on the left; an arrow to a pie chart on the right where the biggest score has the biggest slice.",
  key: [["Bars", "raw scores"], ["Pie", "weights summing to 1"]],
  draw: I => [
   `<path d="M40 170 H240" class="thin" fill="none"/>`,
   ...[[60, 80], [100, -30], [140, 40], [180, 110]].map(([x, h]) => `<rect x="${x}" y="${h > 0 ? 170 - h : 170}" width="28" height="${Math.abs(h)}" rx="3" class="${h === 110 ? "f-orange" : "f-sky"}"/>`),
   I.arrow(265, 160, 335, 160, {accent: true, label: "softmax", lx: 300, ly: 140}),
   `<circle cx="450" cy="160" r="90" class="f-sky"/>`, `<path d="M450 160 L450 70 A90 90 0 0 1 538 180 Z" class="f-orange"/>`,
   I.text(450, 280, "slices sum to 1", {size: 13})
  ]},
 "context-vector": {
  alt: "Four small jars of different sizes pouring into one cup labelled context.",
  key: [["Jars", "value vectors scaled by weights"], ["Cup", "context vector"]],
  draw: I => [
   ...[["tea", .4], ["milk", .3], ["ginger", .2], ["sugar", .1]].map(([t, w], i) => [I.jar(80 + i * 120, 90, t, {hl: i === 0}), I.text(80 + i * 120, 130, String(w), {size: 13, weight: 600}), I.arrow(80 + i * 120, 140, 300, 215, {dash: true})]),
   I.cup(300, 240), I.tag(300, 280, "context = Σ w·v", {w: 140})
  ]},
 "attention-matrix": {
  alt: "A six by six grid of squares with shading, the row for journey highlighted with an outline.",
  key: [["Grid", "scores for every token pair"], ["Outlined row", "one token's weights"]],
  draw: I => [
   ...Array.from({length: 36}, (_, k) => { const r = Math.floor(k / 6), c = k % 6, v = [.2, .5, .9, .4, .7, .3][(r + c * 2) % 6]; return `<rect x="${170 + c * 44}" y="${25 + r * 42}" width="40" height="38" rx="4" class="f-orange" style="opacity:${v}"/>`; }),
   `<rect x="166" y="64" width="268" height="46" rx="6" fill="none" class="thick"/>`,
   I.text(110, 87, "journey →", {size: 13, weight: 600}), I.text(300, 285, "keys →", {size: 13})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
