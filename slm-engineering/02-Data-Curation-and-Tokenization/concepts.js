window.CONCEPTS = [
{
 id: "data-cleaning-filters", emoji: "🧼", name: "Data cleaning filters",
 lead: "Rules applied line by line and document by document to keep only clean, natural text: remove structure noise, fix OCR errors, drop symbol-heavy or too-short lines, non-English text, repetitive documents and personal data, and log every drop.",
 analogy: {emoji: "🍚", title: "cleaning rice before cooking", paras: [
  "Pick out stones, husks, broken grains and anything that isn't rice. You end up with less, but every grain is worth cooking."],
  punch: "Less, but all of it useful."},
 why: {paras: ["A small model's few parameters are wasted learning page numbers, disclaimers and OCR junk, and it may start repeating them."]},
 steps: ["Strip headers, footers, page numbers, TOCs.", "Fix OCR spacing and broken characters.", "Drop symbol-heavy and very short lines.", "Language-ID filter with confidence.", "Repetition (n-gram) filter; PII removal; log drops."],
 uses: [{t: "Case law", rows: [["Main issue", "OCR noise, headers"]]}, {t: "SEC filings", rows: [["Main issue", "Boilerplate disclaimers"]]}],
 tools: "Regex, fastText language ID, datatrove-style pipelines.",
 helps: ["Better model per token"],
 hurts: ["Over-filtering useful but unusual text"],
 oneliner: "I clean pretraining data with logged structure, OCR, line-length, symbol, language, repetition and PII filters, because junk wastes a small model's capacity.",
 hook: "Less, but all of it useful."
},
{
 id: "minhash-lsh", emoji: "🧬", name: "MinHash + LSH deduplication",
 lead: "Find near-duplicate documents at scale: break documents into shingles, compute MinHash signatures whose agreement estimates Jaccard similarity, then band and bucket signatures (LSH) so only likely duplicates are compared.",
 analogy: {emoji: "🏙️", title: "finding twins in a city", paras: [
  "Don't compare every citizen with every other. Sort people into rooms by a few traits; only check people who end up in the same room."],
  punch: "Same room first, then compare."},
 why: {compare: {head: ["Method", "Finds near-copies?", "Scales to millions?"], rows: [["Exact hash", "No", "Yes"], ["All-pairs Jaccard", "Yes", "No"], ["MinHash + LSH", "Yes", "Yes"]]}},
 steps: ["Shingle each document.", "MinHash: min hash per hash function.", "Split signature into bands.", "Hash bands into buckets.", "Compare candidates in shared buckets; drop duplicates above threshold."],
 uses: [{t: "Signature agreement", rows: [["75 of 100 match", "Jaccard ≈ 0.75"]]}],
 tools: "datasketch, text-dedup, datatrove.",
 helps: ["Less memorisation, honest validation"],
 hurts: ["Threshold too low removes distinct documents"],
 oneliner: "I deduplicate with MinHash signatures that estimate Jaccard similarity and LSH banding that buckets likely duplicates, avoiding all-pairs comparison.",
 hook: "Same room first, then compare."
},
{
 id: "bpe", emoji: "🧱", name: "Byte-pair encoding (BPE)",
 lead: "A tokenizer built by starting from bytes and repeatedly merging the most frequent adjacent pair into a new token, until the vocabulary reaches its target size.",
 analogy: {emoji: "🧩", title: "Lego bricks glued into common shapes", paras: [
  "Everything can be built from 256 basic bricks (bytes). Pieces that keep appearing together get glued into ready-made shapes, so common words become a single piece."],
  punch: "Glue the pairs you see most."},
 why: {paras: ["Byte-level start means no unknown characters; merges give common words single tokens while rare words split into known pieces (crypto + currency)."]},
 steps: ["Convert text to bytes.", "Count all adjacent pairs.", "Merge the most frequent pair into a new token.", "Repeat until vocab size reached.", "Add special tokens; save merges in order."],
 uses: [{t: "Toy corpus", rows: [["Merge", "e+s, es+t → est"]]}, {t: "Course SLM", rows: [["Vocab", "16,384"]]}],
 tools: "Hugging Face tokenizers, tiktoken, SentencePiece.",
 helps: ["Compact, open-vocabulary tokenisation"],
 hurts: ["Tokenizers trained on other domains split your terms badly"],
 oneliner: "BPE starts from bytes and repeatedly merges the most frequent adjacent pair into a new token until the vocabulary is full, so common words become single tokens and nothing is ever unknown.",
 hook: "Glue the pairs you see most."
},
{
 id: "vocab-size", emoji: "📚", name: "Choosing vocabulary size",
 lead: "Bigger vocabularies give fewer tokens per word but a bigger embedding table (vocab × dims parameters). Small models need a small vocabulary so embeddings don't dominate.",
 analogy: {emoji: "🎒", title: "packing a small backpack", paras: [
  "A huge dictionary is handy, but in a small backpack it leaves no room for anything else. Carry a pocket dictionary of the words you actually use."],
  punch: "Pocket dictionary for a small bag."},
 why: {compare: {head: ["Vocab (d = 768)", "Embedding params", "Share of 125M"], rows: [["50,257 (GPT-2)", "~39M", "~31%"], ["16,384 (course)", "~12.6M", "~10%"]]}},
 steps: ["Pick a target embedding share (~10%).", "Vocab ≈ share × params ÷ d.", "Prefer ≤ 65,536 for uint16 IDs.", "Train BPE at that size.", "Check fertility on domain text."],
 uses: [{t: "Course", rows: [["Choice", "16,384 = 2¹⁴"]]}],
 tools: "Spreadsheet maths, tokenizer training.",
 helps: ["Balanced parameter budget"],
 hurts: ["Too small: high fertility, longer sequences"],
 oneliner: "I size the vocabulary so embeddings stay around 10% of a small model's parameters (16K instead of GPT-2's 50K for a 125M model) and check fertility stays low.",
 hook: "Pocket dictionary for a small bag."
},
{
 id: "fertility", emoji: "🌱", name: "Fertility and compression",
 lead: "Two ways to judge a tokenizer: fertility (tokens per word, closer to 1 is better) and compression (bytes of text per token, higher is better).",
 analogy: {emoji: "✍️", title: "a stenographer's shorthand", paras: [
  "Good shorthand writes one symbol per common word. Poor shorthand spells out letters and falls behind."],
  punch: "One symbol per word is the goal."},
 why: {compare: {head: ["Fertility", "Meaning"], rows: [["~1.3–1.6", "Good English tokenizer"], ["3+", "Poor fit for the text"], ["8", "Splitting words into characters"]]}},
 steps: ["Take held-out domain text.", "Tokenise it.", "Fertility = tokens ÷ words.", "Compression = bytes ÷ tokens.", "Compare vocab sizes or tokenizers."],
 uses: [{t: "Legal text", rows: [["Check", "\"plaintiff\" = 1 token?"]]}],
 tools: "A few lines of Python.",
 helps: ["Comparing tokenizers objectively"],
 hurts: ["Measuring on the wrong kind of text"],
 oneliner: "I evaluate tokenizers on my own domain text by fertility (tokens per word, ~1.3–1.6 is good) and compression (bytes per token).",
 hook: "One symbol per word is the goal."
},
{
 id: "embedding-lookup", emoji: "🔎", name: "From token ID to embedding",
 lead: "Each token ID selects one row of a learned embedding matrix (vocab × d). Mathematically it's a one-hot vector times the matrix; in practice it's a row lookup. Training places related words near each other.",
 analogy: {emoji: "📊", title: "a VLOOKUP across two sheets", paras: [
  "The word finds its ID in the first sheet; the ID finds its row of 768 numbers in the second. That row is the word's starting meaning."],
  punch: "Word → ID → row."},
 why: {paras: ["Neural networks need vectors, not integers. The embedding table, learned during pretraining, turns IDs into meaningful vectors where court and tribunal have high cosine similarity."]},
 steps: ["Token → ID via vocabulary.", "ID → row of embedding matrix.", "Row = 768-dim vector.", "Matrix starts random.", "Pretraining learns it."],
 uses: [{t: "Course SLM", rows: [["Matrix", "16,384 × 768"]]}],
 tools: "nn.Embedding.",
 helps: ["Understanding what an embedding is"],
 hurts: ["Huge vocabularies in small models"],
 oneliner: "A token ID indexes one row of a learned vocab × d embedding matrix (equivalent to one-hot times the matrix), and pretraining makes related words' rows point in similar directions.",
 hook: "Word → ID → row."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "data-cleaning-filters": {
  alt: "Lines of a document pass through a sieve; header, symbol and short lines are caught with crosses; long sentences pass with ticks.",
  key: [["Sieve", "filters"], ["Crosses", "dropped lines"], ["Ticks", "kept sentences"]],
  draw: I => [
   ...[["PAGE 12 OF 40", false], ["$$$ ## @@", false], ["The court held that the", true], ["ok", false], ["petition was denied for", true]].map(([t, ok], i) => [I.box(20, 20 + i * 52, 230, 40, null, {dim: !ok}), I.text(135, 40 + i * 52, t, {size: 12.5}), ok ? I.tick(275, 40 + i * 52) : I.cross(275, 40 + i * 52)]),
   I.arrow(300, 145, 360, 145, {accent: true}),
   I.box(365, 100, 210, 90, "clean text", {accent: true}),
   I.tag(470, 230, "less, all useful", {w: 140})
  ]},
 "minhash-lsh": {
  alt: "Documents become shingles, then signature columns of numbers, which are split into bands that drop into labelled buckets; two documents share bucket 844.",
  key: [["Signatures", "MinHash values"], ["Bands", "slices of signatures"], ["Bucket 844", "candidate duplicates"]],
  draw: I => [
   ...[["doc A", 30], ["doc B", 140]].map(([t, x]) => [I.doc(x, 30, {w: 44, h: 54}), I.text(x + 22, 105, t, {size: 12, weight: 600}),
    `<rect x="${x}" y="120" width="44" height="130" rx="6" class="box"/>`, ...[0, 1, 2].map(i => `<rect x="${x + 4}" y="${126 + i * 42}" width="36" height="36" rx="4" class="${i === 1 ? "f-orange" : "f-sky"}"/>`)]),
   I.arrow(190, 190, 330, 160, {accent: true}), I.arrow(80, 190, 330, 170, {accent: true, curve: [200, 240]}),
   I.text(460, 115, "buckets", {size: 13, weight: 600}), ...[["112", 0], ["844", 1], ["903", 2]].map(([t, i]) => I.box(340 + i * 82, 130, 72, 70, t, {accent: i === 1, titleY: 36})),
   I.tag(440, 250, "same room, then compare", {w: 200})
  ]},
 "bpe": {
  alt: "Letters n-e-w-e-s-t with arcs merging e+s then es+t into 'est', then 'new'+'est' into 'newest'.",
  key: [["Letters", "starting symbols"], ["Arcs", "merges"], ["Final block", "one token"]],
  draw: I => [
   ...["n", "e", "w", "e", "s", "t"].map((c, i) => I.box(40 + i * 60, 200, 50, 44, c, {titleY: 26})),
   I.box(220, 130, 110, 44, "es", {titleY: 26}), I.box(220, 70, 170, 44, "est", {titleY: 26, accent: true}),
   I.box(40, 70, 170, 44, "new", {titleY: 26}),
   I.box(120, 12, 260, 44, "newest", {titleY: 26, accent: true}),
   I.tag(500, 140, "glue frequent pairs", {w: 160})
  ]},
 "vocab-size": {
  alt: "Two backpacks of the same size: one stuffed by a huge dictionary (50K) leaving little room, the other with a small dictionary (16K) and space for other gear.",
  key: [["Big book", "50K-token embeddings"], ["Small book", "16K-token embeddings"], ["Other gear", "transformer blocks"]],
  draw: I => [
   I.box(40, 40, 230, 220, "50K vocab"), `<rect x="60" y="90" width="190" height="150" rx="6" class="f-orange"/>`, I.text(155, 165, "31% embeddings", {size: 13, weight: 700}),
   I.box(330, 40, 230, 220, "16K vocab"), ...[0, 1, 2].map(i => `<rect x="${350 + i * 64}" y="70" width="50" height="90" rx="6" class="f-sky"/>`), I.text(445, 175, "blocks", {size: 12}),
   `<rect x="350" y="190" width="190" height="50" rx="6" class="f-orange"/>`, I.text(445, 215, "10% embeddings", {size: 13, weight: 700})
  ]},
 "fertility": {
  alt: "The word 'plaintiff' shown as one token in a good tokenizer and as nine letter tokens in a poor one.",
  key: [["One block", "fertility ≈ 1"], ["Many blocks", "high fertility"]],
  draw: I => [
   I.text(80, 80, "good", {size: 14, weight: 600}), I.box(140, 55, 200, 50, "plaintiff", {accent: true, titleY: 30}), I.tick(370, 80),
   I.text(80, 190, "poor", {size: 14, weight: 600}),
   ...["p", "l", "a", "i", "n", "t", "i", "f", "f"].map((c, i) => I.box(140 + i * 48, 165, 42, 50, c, {titleY: 30, dim: true})),
   I.tag(300, 270, "one symbol per word is the goal", {w: 250})
  ]},
 "embedding-lookup": {
  alt: "A small table mapping 'court' to ID 2184, an arrow to row 2184 of a large grid, which is highlighted as a 768-number vector.",
  key: [["Small table", "vocabulary: token → ID"], ["Grid", "embedding matrix"], ["Highlighted row", "the token's vector"]],
  draw: I => [
   I.box(20, 60, 160, 150, "vocab"), I.text(100, 120, "court → 2184", {size: 13}), I.text(100, 150, "tribunal → 5521", {size: 13}),
   I.arrow(184, 125, 250, 140, {accent: true}),
   I.box(255, 30, 320, 230, "16,384 × 768"),
   ...[0, 1, 2, 3, 4].map(i => `<rect x="275" y="${70 + i * 34}" width="280" height="26" rx="4" class="${i === 2 ? "f-orange" : "box-d"}"/>`), I.text(415, 153, "row 2184 → 768 numbers", {size: 12, weight: 600})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
