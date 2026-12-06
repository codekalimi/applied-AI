window.CONCEPTS = [
{
 id: "masked-language-modeling", emoji: "🕳️", name: "Masked language modelling",
 lead: "BERT's pre-training: hide about 15% of tokens (80% [MASK], 10% random, 10% unchanged) and train a bidirectional encoder to predict them from both sides.",
 analogy: {emoji: "📝", title: "a fill-in-the-blanks worksheet", paras: [
  "\"The ___ of the river was flooded.\" You read both sides of the blank and write \"bank\". Thousands of these teach how words fit together."],
  punch: "Read both sides, fill the blank."},
 why: {compare: {head: ["", "MLM", "Causal LM"], rows: [["Context", "Both sides", "Left only"], ["Signal", "~15% of tokens", "All tokens"], ["Result", "Encoder", "Generator"]]}},
 steps: ["Choose 15% of tokens.", "80/10/10 replace.", "Encode whole sequence.", "Predict originals.", "Loss on chosen only."],
 uses: [{t: "Models", rows: [["BERT, RoBERTa, DistilBERT", "MLM"], ["ModernBERT", "MLM, long context"]]}],
 tools: "Hugging Face fill-mask pipeline, DataCollatorForLanguageModeling.",
 helps: ["Strong understanding representations"],
 hurts: ["Not a fluent generator"],
 oneliner: "Masked LM hides ~15% of tokens and trains a bidirectional encoder to recover them, which gives BERT strong understanding but not generation.",
 hook: "Read both sides, fill the blank."
},
{
 id: "rope-rotary", emoji: "🌀", name: "RoPE (rotary position embeddings)",
 lead: "Rotate each pair of query and key dimensions by position × θ; the dot product then depends only on the relative distance between tokens, with no position table.",
 analogy: {emoji: "🕰️", title: "two clock hands", paras: [
  "How far apart two words are is the angle between their hands, not where each points. Turn both by the same amount and the gap stays the same."],
  punch: "Only the gap between the hands matters."},
 why: {compare: {head: ["Method", "Relative?", "Hard limit?"], rows: [["Learned absolute", "No", "Yes (table rows)"], ["Sinusoidal", "Indirect", "No"], ["RoPE", "Yes", "No (scalable)"]]}},
 steps: ["Split q, k into pairs.", "Angle = pos × θ_pair.", "Rotate each pair.", "Dot product as usual."],
 uses: [{t: "Models", rows: [["Llama, Mistral, Qwen, Gemma", "RoPE"]]}],
 tools: "Rotary embedding modules in most LLM codebases.",
 helps: ["Relative positions, context extension"],
 hurts: ["Quality past trained length without scaling"],
 oneliner: "RoPE rotates queries and keys by position-dependent angles so attention scores depend on relative distance, the default positional method in modern LLMs.",
 hook: "Only the gap between the hands matters."
},
{
 id: "kv-cache", emoji: "🗃️", name: "KV cache",
 lead: "During generation, past tokens' keys and values never change, so they're stored and reused; each step computes only the new token's q, k, v. Memory grows with tokens × users.",
 analogy: {emoji: "📒", title: "meeting minutes", paras: [
  "Instead of replaying the whole recording each time someone speaks, keep minutes and add one line per new point. Fast to update, but the book gets thicker."],
  punch: "Add a line; don't replay the meeting."},
 why: {compare: {head: ["", "No cache", "KV cache"], rows: [["Work per new token", "Whole sequence", "One token"], ["Memory", "Low", "Grows linearly"]]}},
 steps: ["Prefill: compute K, V for prompt.", "Store per layer.", "Each step: new q, k, v.", "Append k, v.", "Attend over cache."],
 uses: [{t: "Size", rows: [["Llama 3 8B", "~128 KB per token (BF16)"], ["8k tokens × 20 users", "~20 GB"]]}],
 tools: "vLLM paged attention, prefix caching.",
 helps: ["Fast decoding"],
 hurts: ["Main memory cost in serving"],
 oneliner: "The KV cache stores past keys and values so each decode step only processes the new token; it's fast but becomes the main serving memory cost.",
 hook: "Add a line; don't replay the meeting."
},
{
 id: "grouped-query-attention", emoji: "👨‍👩‍👧‍👦", name: "Multi-query and grouped-query attention",
 lead: "Keep many query heads but share key/value heads: one shared (MQA) or one per group (GQA), shrinking the KV cache by query heads ÷ KV heads with little quality loss.",
 analogy: {emoji: "📚", title: "shared reference books", paras: [
  "Every student asks their own question, but each table of four shares one set of reference books instead of each owning one. A quarter of the books to store."],
  punch: "Own questions, shared books."},
 why: {compare: {head: ["Variant", "KV heads (32 q heads)", "Cache"], rows: [["MHA", "32", "1×"], ["GQA", "8", "¼"], ["MQA", "1", "1/32"]]}},
 steps: ["Project K, V to fewer heads.", "Repeat to match query heads.", "Attention as usual.", "Cache only the fewer K, V."],
 uses: [{t: "Models", rows: [["Llama 3, Mistral", "GQA"], ["PaLM, Falcon", "MQA"]]}],
 tools: "repeat_interleave in attention code.",
 helps: ["More users per GPU"],
 hurts: ["MQA can lose quality"],
 oneliner: "GQA shares key/value heads across groups of query heads, cutting the KV cache 4–8× with near multi-head quality.",
 hook: "Own questions, shared books."
},
{
 id: "mixture-of-experts", emoji: "🏥", name: "Mixture of experts",
 lead: "Replace each feed-forward layer with many experts; a router sends each token to the top-k (often 2), so total parameters are large but per-token compute is small.",
 analogy: {emoji: "🏥", title: "a hospital's specialists", paras: [
  "Reception sends each patient to the two most relevant specialists, not all eight. The hospital employs many experts, but each visit costs two consultations."],
  punch: "Many experts, two per visit."},
 why: {compare: {head: ["Model", "Total", "Active/token"], rows: [["Dense 13B", "13B", "13B"], ["Mixtral 8x7B", "~47B", "~13B"]]}},
 steps: ["Router scores experts.", "Pick top-k.", "Run those experts.", "Weighted sum.", "Balance load in training."],
 uses: [{t: "Models", rows: [["Mixtral, DeepSeek-V3, Qwen-MoE", "Public MoE"], ["GPT-4", "Reportedly MoE"]]}],
 tools: "Expert parallelism in serving frameworks.",
 helps: ["Quality per FLOP"],
 hurts: ["Memory for all experts", "Routing complexity"],
 oneliner: "Mixture of experts routes each token to a few expert feed-forward networks, so total parameters (memory) far exceed active parameters (compute).",
 hook: "Many experts, two per visit."
},
{
 id: "quadratic-attention-cost", emoji: "📈", name: "Attention cost and long context",
 lead: "Standard attention scores every token pair, O(n²): doubling context quadruples the work; FlashAttention avoids storing the matrix, sliding windows limit how far tokens look.",
 analogy: {emoji: "🤝", title: "handshakes at a wedding", paras: [
  "If every guest shakes hands with every other guest, doubling the guest list quadruples the handshakes. Long contexts are a very big wedding."],
  punch: "Double the guests, four times the handshakes."},
 why: {compare: {head: ["Context", "Scores per head"], rows: [["1k", "1M"], ["4k", "16.8M"], ["32k", "1.07B"], ["128k", "17.2B"]]}},
 steps: ["Estimate n².", "Use FlashAttention.", "Cap context per use case.", "Consider RAG instead of huge prompts."],
 uses: [{t: "Fixes", rows: [["FlashAttention", "No n×n storage"], ["Sliding window", "Mistral"], ["Linear/SSM", "Mamba-style"]]}],
 tools: "F.scaled_dot_product_attention, FlashAttention.",
 helps: ["Long documents with the right kernels"],
 hurts: ["Cost and lost-in-the-middle effects"],
 oneliner: "Attention is quadratic in context length, so long contexts need fused kernels like FlashAttention, windowing, or retrieval instead of giant prompts.",
 hook: "Double the guests, four times the handshakes."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "masked-language-modeling": {
  alt: "A row of word chips with two chips showing MASK in orange and arrows from the words on both sides pointing into them.",
  key: [["Orange", "masked tokens"], ["Arrows", "context from both sides"]],
  draw: I => [
   ...["the", "[MASK]", "of", "the", "river", "was", "[MASK]"].map((w, i) => [`<rect x="${15 + i * 82}" y="150" width="76" height="44" rx="8" class="${w === "[MASK]" ? "f-orange" : "f-sky"}"/>`, I.text(53 + i * 82, 172, w, {size: 13, weight: 600})]),
   I.arrow(53, 145, 125, 145, {curve: [89, 110]}), I.arrow(217, 145, 145, 145, {curve: [181, 110]}), I.arrow(381, 145, 160, 140, {curve: [270, 60]}),
   I.text(135, 230, "bank", {size: 13}), I.text(545, 230, "flooded", {size: 13})
  ]},
 "rope-rotary": {
  alt: "A circle with an orange query arrow and a blue key arrow at different angles; the angle between them is marked.",
  key: [["Orange", "rotated query"], ["Blue", "rotated key"], ["Arc", "relative distance"]],
  draw: I => [
   `<circle cx="300" cy="150" r="110" fill="none" class="thin dash"/>`,
   `<path d="M300 150 L395 95" fill="none" style="stroke:#ff7a1a;stroke-width:6"/>`, `<path d="M300 150 L320 42" fill="none" style="stroke:#4fb3e8;stroke-width:6"/>`,
   `<path d="M350 121 A58 58 0 0 0 311 93" fill="none" class="thick"/>`, I.text(395, 140, "m − n", {size: 14, weight: 600}),
   I.text(455, 85, "q (pos m)", {size: 13}), I.text(330, 30, "k (pos n)", {size: 13})
  ]},
 "kv-cache": {
  alt: "A notebook with lines labelled k and v for tokens 1 to 4 and a new orange line being added for token 5.",
  key: [["Lines", "cached keys and values"], ["Orange", "new token's entry"]],
  draw: I => [
   I.box(160, 25, 280, 250, "KV cache"),
   ...[1, 2, 3, 4].map(i => [`<rect x="185" y="${30 + i * 40}" width="230" height="30" rx="6" class="f-sky"/>`, I.text(300, 46 + i * 40, `token ${i}: k, v`, {size: 13})]),
   `<rect x="185" y="230" width="230" height="30" rx="6" class="f-orange"/>`, I.text(300, 246, "token 5: k, v (new)", {size: 13, weight: 600}),
   I.arrow(500, 245, 420, 245, {accent: true})
  ]},
 "grouped-query-attention": {
  alt: "Eight small query-head circles in two groups of four, each group connected to one shared K/V box.",
  key: [["Circles", "query heads"], ["Boxes", "shared K/V heads"]],
  draw: I => [
   ...Array.from({length: 8}, (_, i) => `<circle cx="${70 + i * 65 + (i > 3 ? 20 : 0)}" cy="70" r="20" class="f-sky"/>`),
   I.box(110, 190, 150, 60, "K/V 1", {accent: true, titleY: 35}), I.box(360, 190, 150, 60, "K/V 2", {accent: true, titleY: 35}),
   ...Array.from({length: 8}, (_, i) => I.arrow(70 + i * 65 + (i > 3 ? 20 : 0), 92, i < 4 ? 185 : 435, 186, {dash: true}))
  ]},
 "mixture-of-experts": {
  alt: "A token arrow entering a router box, which sends two orange arrows to two of eight expert boxes; the other six are faded.",
  key: [["Orange", "selected experts"], ["Faded", "idle experts"]],
  draw: I => [
   I.arrow(20, 150, 90, 150), I.box(95, 115, 100, 70, "router", {titleY: 40}),
   ...Array.from({length: 8}, (_, i) => I.box(330 + (i % 2) * 120, 15 + Math.floor(i / 2) * 70, 105, 54, "expert " + (i + 1), {accent: i === 1 || i === 4, dim: !(i === 1 || i === 4), titleY: 31, size: 13})),
   I.arrow(200, 140, 445, 42, {accent: true}), I.arrow(200, 160, 325, 182, {accent: true})
  ]},
 "quadratic-attention-cost": {
  alt: "A small grid labelled n and a much larger grid labelled 2n, four times the area.",
  key: [["Small grid", "n × n"], ["Large grid", "2n × 2n = 4×"]],
  draw: I => [
   `<rect x="60" y="150" width="90" height="90" class="f-sky"/>`, I.text(105, 265, "n", {size: 14, weight: 600}),
   `<rect x="260" y="60" width="180" height="180" class="f-orange" style="opacity:.85"/>`, `<path d="M350 60 V240 M260 150 H440" class="thin" fill="none"/>`, I.text(350, 265, "2n → 4× work", {size: 14, weight: 600}),
   I.arrow(165, 195, 250, 160, {accent: true})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
