window.CONCEPTS = [
{
 id: "sliding-window-pairs", emoji: "🪟", name: "Sliding-window input/target pairs",
 lead: "Next-token training data is made by sliding a fixed-length window over tokenized text; the target is the same window shifted one token right, so every position learns to predict its next token.",
 analogy: {emoji: "🚆", title: "a train window", paras: [
  "From a train window you see four poles at a time, and the view slides on. Guessing the next pole needs no teacher: the next pole always arrives to tell you."],
  punch: "The next pole is the answer key."},
 why: {compare: {head: ["Setting", "Effect"], rows: [["stride < max_length", "Overlap, more examples, overfitting risk"], ["stride = max_length", "Each token once per epoch"], ["drop_last=True", "No tiny noisy last batch"]]}},
 steps: ["Tokenize all text.", "Take ids[i:i+L] as input.", "Take ids[i+1:i+L+1] as target.", "Move i by stride.", "Batch with DataLoader."],
 uses: [{t: "Where", rows: [["Pre-training", "Billions of windows"], ["The Verdict", "5,145 tokens, L = 4 in the demo"]]}],
 tools: "torch.utils.data.Dataset, DataLoader, tiktoken.",
 helps: ["Unlimited labelled data from raw text"],
 hurts: ["Small stride on small data overfits"],
 oneliner: "I slide a window over the token stream; the target is the input shifted by one, which gives free next-token labels at every position.",
 hook: "The next pole is the answer key."
},
{
 id: "token-embeddings", emoji: "🗄️", name: "Token embeddings (nn.Embedding)",
 lead: "An embedding layer is a trainable (vocab × d) matrix; a token ID selects its row, giving a dense vector. It's mathematically the same as multiplying a one-hot vector by the matrix.",
 analogy: {emoji: "🔐", title: "a locker room", paras: [
  "Your token ID is your locker number. You walk straight to locker 3 and open it; inside is your vector. Training slowly rearranges what's inside every locker."],
  punch: "Walk to your locker, don't search them all."},
 why: {compare: {head: ["Representation", "Size", "Similarity"], rows: [["Integer ID", "1 number", "Meaningless"], ["One-hot", "50,257", "All equal"], ["Embedding", "768", "Learned"]]}},
 steps: ["Create nn.Embedding(vocab, d).", "Pass a (batch, tokens) ID tensor.", "Get (batch, tokens, d) vectors.", "Train with the model."],
 uses: [{t: "Sizes", rows: [["GPT-2 small", "50,257 × 768"], ["Course demo", "50,257 × 256"], ["BERT", "30,522 × 768"]]}],
 tools: "torch.nn.Embedding.",
 helps: ["Dense, trainable meaning"],
 hurts: ["Large parameter share in small models"],
 oneliner: "nn.Embedding is a trainable vocab × d table; looking up a token ID returns its row, equivalent to a one-hot vector times the matrix.",
 hook: "Walk to your locker, don't search them all."
},
{
 id: "embedding-space", emoji: "🗺️", name: "The embedding vector space",
 lead: "Embeddings place tokens as points in a continuous space where distance and direction reflect meaning: similar tokens sit close, measured with dot products or cosine similarity.",
 analogy: {emoji: "📍", title: "a city map", paras: [
  "Bandra and Khar are close on the Mumbai map; Colaba is far. An embedding space is a map where nearby means similar in meaning, with 768 directions instead of two."],
  punch: "Nearby on the map, similar in meaning."},
 why: {compare: {head: ["Word", "wings", "engine", "sky"], rows: [["eagle", "3", "0", "3"], ["goose", "3", "0", "2"], ["drone", "0", "3", "3"], ["jet", "1", "1", "1"]]}},
 steps: ["Start random.", "Training nudges vectors.", "Words in similar contexts move closer.", "Measure with cosine similarity."],
 uses: [{t: "Uses", rows: [["Inside LLMs", "Input to attention"], ["Embedding models", "Semantic search, RAG"]]}],
 tools: "Cosine similarity, PCA/t-SNE plots.",
 helps: ["Generalising across similar words"],
 hurts: ["Reading meaning from single dimensions (they aren't labelled)"],
 oneliner: "Embeddings live in a continuous space where similar tokens are close; real dimensions aren't human-readable like the lecture's wings/engine/sky toy.",
 hook: "Nearby on the map, similar in meaning."
},
{
 id: "positional-encoding-why", emoji: "🪑", name: "Why transformers need positions",
 lead: "A transformer processes all tokens at once and attention is a weighted sum that ignores order, so position information must be added to each token's vector.",
 analogy: {emoji: "📸", title: "group photo prints", paras: [
  "Hand everyone their print at once and nobody knows who stood where. Write a seat number on each print and the arrangement is back."],
  punch: "Write the seat number on each print."},
 why: {compare: {head: ["Model", "Reads", "Needs positions?"], rows: [["RNN", "One token at a time", "No"], ["Transformer", "All at once", "Yes"]]}},
 steps: ["Compute token embeddings.", "Compute position vectors.", "Add element-wise.", "Feed to the first block."],
 uses: [{t: "Example", rows: [["am (pos 1)", "[0.9,0.8,0.2,1.0] + [0.84,0.54,0.10,1.00]"]]}],
 tools: "Learned tables, sinusoidal formula, RoPE.",
 helps: ["Word order, syntax"],
 hurts: ["Learned tables cap context length"],
 oneliner: "Transformers need positional information because they process tokens in parallel and attention is order-blind; RNNs get order from reading sequentially.",
 hook: "Write the seat number on each print."
},
{
 id: "sinusoidal-encoding", emoji: "〰️", name: "Sinusoidal positional encoding",
 lead: "The original transformer's fixed position vectors: even dimensions use sin(pos / n^(2i/d)), odd dimensions use cos of the same angle, where i is the pair index and n = 10,000.",
 analogy: {emoji: "🕰️", title: "a clock's hands", paras: [
  "The second hand alone repeats every minute; with the minute and hour hands, every moment of the day looks different. Fast dimensions are the second hand, slow ones the hour hand."],
  punch: "Many hands, one unique time."},
 why: {compare: {head: ["Property", "Benefit"], rows: [["Smooth", "Neighbours similar"], ["Bounded ±1", "Doesn't swamp embeddings"], ["Any length", "Formula never runs out"], ["Shift = rotation", "Relative positions are linear"]]}},
 steps: ["i = dimension // 2.", "angle = pos / n^(2i/d).", "Even dim: sin(angle).", "Odd dim: cos(angle).", "Add to embedding."],
 uses: [{t: "\"am\" (pos 1, d 4, n 100)", rows: [["dims 0–1", "sin 1 = 0.84, cos 1 = 0.54"], ["dims 2–3", "sin 0.1 = 0.10, cos 0.1 = 0.995"]]}],
 tools: "NumPy/PyTorch sin and cos.",
 helps: ["No extra parameters"],
 hurts: ["Mostly replaced by RoPE and learned tables"],
 oneliner: "Sinusoidal encoding gives each position sine and cosine values at frequencies set by the pair index, so every position has a smooth, bounded, unique fingerprint and relative shifts are rotations.",
 hook: "Many hands, one unique time."
},
{
 id: "learned-position-embeddings", emoji: "📋", name: "Learned position embeddings",
 lead: "GPT-2 and BERT learn a second embedding table with one row per position (1,024 and 512), added to token embeddings with broadcasting; the table size is a hard context limit.",
 analogy: {emoji: "🎟️", title: "numbered stadium seats", paras: [
  "A stadium has exactly 1,024 numbered seats. Each seat's view is learned over many matches. Seat 1,025 doesn't exist, however many tickets you print."],
  punch: "No seat 1,025."},
 why: {compare: {head: ["Model", "Positions", "Method"], rows: [["BERT", "512", "Learned"], ["GPT-2", "1,024", "Learned"], ["Llama 3", "8k–128k", "RoPE"]]}},
 steps: ["pos_emb = nn.Embedding(context, d).", "pos = pos_emb(arange(seq_len)).", "x = tok + pos (broadcast).", "Train with the model."],
 uses: [{t: "Shapes", rows: [["Token emb", "(8, 4, 256)"], ["Pos emb", "(4, 256)"], ["Sum", "(8, 4, 256)"]]}],
 tools: "torch.nn.Embedding, broadcasting.",
 helps: ["Simple, flexible"],
 hurts: ["Can't exceed trained length"],
 oneliner: "GPT-2 learns a 1,024-row position table added to token embeddings by broadcasting; that table is why its context can't exceed 1,024 tokens.",
 hook: "No seat 1,025."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "sliding-window-pairs": {
  alt: "A row of token boxes with a blue window over four of them and an orange window shifted one box to the right below it.",
  key: [["Blue window", "input"], ["Orange window", "target, shifted by one"]],
  draw: I => [
   ...Array.from({length: 8}, (_, i) => [`<rect x="${40 + i * 66}" y="120" width="56" height="44" rx="8" class="f-soft"/>`, I.text(68 + i * 66, 142, "t" + i, {size: 14, weight: 600})]),
   `<rect x="34" y="112" width="262" height="60" rx="10" fill="none" class="thick" style="stroke:#4fb3e8"/>`, I.text(165, 95, "input", {size: 14, weight: 600}),
   `<rect x="100" y="182" width="262" height="40" rx="10" class="f-orange"/>`, I.text(231, 202, "target = input shifted by 1", {size: 13, weight: 600}),
   I.arrow(320, 70, 400, 70, {accent: true, label: "stride", lx: 360, ly: 52})
  ]},
 "token-embeddings": {
  alt: "A grid of lockers numbered 0 to 5 with locker 2 open and a short vector of numbers coming out of it.",
  key: [["Lockers", "rows of the embedding matrix"], ["Open locker", "the row for token ID 2"]],
  draw: I => [
   ...Array.from({length: 6}, (_, i) => [`<rect x="${40 + (i % 3) * 90}" y="${50 + Math.floor(i / 3) * 110}" width="76" height="96" rx="6" class="${i === 2 ? "f-orange" : "f-sky"}"/>`, I.text(78 + (i % 3) * 90, 98 + Math.floor(i / 3) * 110, String(i), {size: 20, weight: 600})]),
   I.arrow(310, 98, 346, 98, {accent: true}),
   I.box(350, 58, 220, 80, "[0.91, 0.02, -0.66]", {accent: true, titleY: 45, size: 14}),
   I.text(460, 170, "ID 2 → its row", {size: 13})
  ]},
 "embedding-space": {
  alt: "A 2D plot with a cluster of birds (bee, eagle, goose) on one side, a cluster of machines (rocket, drone, helicopter) on the other and a jet in between.",
  key: [["Clusters", "similar meanings close together"]],
  draw: I => [
   `<path d="M50 260 H560 M50 260 V30" class="thin" fill="none"/>`,
   ...[["bee", 100, 90], ["eagle", 140, 130], ["goose", 95, 160]].map(([w, x, y]) => [`<circle cx="${x}" cy="${y}" r="9" class="f-sky"/>`, I.text(x + 40, y, w, {size: 13})]),
   ...[["rocket", 450, 80], ["drone", 490, 130], ["helicopter", 430, 170]].map(([w, x, y]) => [`<circle cx="${x}" cy="${y}" r="9" class="f-orange"/>`, I.text(x + (w === "helicopter" ? -10 : 40), y + (w === "helicopter" ? 25 : 0), w, {size: 13})]),
   `<circle cx="300" cy="210" r="9" class="f-ink"/>`, I.text(300, 235, "jet", {size: 13})
  ]},
 "positional-encoding-why": {
  alt: "Three person shapes holding cards with seat numbers 0, 1 and 2, standing in a row.",
  key: [["Numbers", "position added to each token"]],
  draw: I => [
   ...["I", "am", "robot"].map((w, i) => [I.person(150 + i * 150, 140, {label: w}), `<rect x="${125 + i * 150}" y="60" width="50" height="34" rx="6" class="f-orange"/>`, I.text(150 + i * 150, 78, String(i === 2 ? 3 : i), {size: 16, weight: 600})]),
   I.tag(300, 260, "embedding + seat number", {w: 210})
  ]},
 "sinusoidal-encoding": {
  alt: "Two waves: a fast sine wave on top and a slow wave below, with a vertical line marking one position crossing both.",
  key: [["Fast wave", "low dimensions"], ["Slow wave", "high dimensions"], ["Line", "one position's values"]],
  draw: I => [
   `<path d="${"M40 100 " + Array.from({length: 52}, (_, k) => `L${40 + k * 10} ${100 - 40 * Math.sin(k * 10 / 30)}`).join(" ")}" class="thick" fill="none" style="stroke:#4fb3e8"/>`,
   `<path d="${"M40 210 " + Array.from({length: 52}, (_, k) => `L${40 + k * 10} ${210 - 40 * Math.sin(k * 10 / 120)}`).join(" ")}" class="thick" fill="none" style="stroke:#ff7a1a"/>`,
   `<path d="M250 40 V270" class="thin dash" fill="none"/>`, I.tag(250, 280, "pos", {w: 60}),
   I.text(520, 50, "fast (dim 0)", {size: 12}), I.text(520, 160, "slow (dim d−1)", {size: 12})
  ]},
 "learned-position-embeddings": {
  alt: "A long row of numbered seats from 0 to 1023 with an empty crossed-out seat labelled 1024 at the end.",
  key: [["Seats", "rows of the learned position table"], ["Cross", "no row past the limit"]],
  draw: I => [
   ...["0", "1", "2", "…", "1022", "1023"].map((t, i) => [`<rect x="${30 + i * 80}" y="110" width="68" height="60" rx="8" class="f-sky"/>`, I.text(64 + i * 80, 140, t, {size: 14, weight: 600})]),
   `<rect x="510" y="200" width="68" height="60" rx="8" class="box-d"/>`, I.text(544, 230, "1024", {size: 14}), I.cross(580, 200),
   I.tag(260, 230, "learned during training", {w: 200})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
