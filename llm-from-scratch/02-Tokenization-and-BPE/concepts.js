window.CONCEPTS = [
{
 id: "vocabulary-token-ids", emoji: "📒", name: "Vocabulary and token IDs",
 lead: "A vocabulary is a fixed mapping from every token a tokenizer knows to a unique integer; encoding looks tokens up to get IDs, decoding maps IDs back to text.",
 analogy: {emoji: "🚆", title: "railway station codes", paras: [
  "Every station has a fixed code (NDLS, CSMT, MAS). Booking systems only use the codes. The code list never changes just because a new passenger travels."],
  punch: "Fixed codes, readable names."},
 why: {compare: {head: ["Vocabulary", "Size"], rows: [["The Verdict (word-level)", "1,130"], ["DistilBERT (WordPiece)", "30,522"], ["GPT-2 (BPE)", "50,257"], ["mBERT", "119,547"]]}},
 steps: ["Split text into tokens.", "Unique + sort.", "Enumerate to assign IDs.", "Keep the reverse map.", "Encode and decode with them."],
 uses: [{t: "Where IDs show up", rows: [["Embedding lookup", "Row number in the table"], ["Output layer", "One score per ID"], ["Billing", "Count of IDs"]]}],
 tools: "Python dicts, tiktoken, Hugging Face tokenizers.",
 helps: ["Turning text into model input"],
 hurts: ["Changing the vocabulary after training"],
 oneliner: "A vocabulary maps each known token to a fixed integer; encode maps text to IDs, decode maps back, and the IDs index the embedding table.",
 hook: "Fixed codes, readable names."
},
{
 id: "special-tokens", emoji: "🚩", name: "Special tokens",
 lead: "Tokens that aren't ordinary text but control signals: <|endoftext|> between documents, <|unk|> for unknown words, [CLS] and [SEP] in BERT, padding and chat-role markers.",
 analogy: {emoji: "🚦", title: "road signs on a highway", paras: [
  "Signs aren't part of the road, but they tell drivers where a city ends, where to merge and where to stop. Special tokens tell the model where a document ends or a sentence starts."],
  punch: "Signs, not road."},
 why: {compare: {head: ["Token", "Meaning"], rows: [["<|endoftext|>", "Document boundary (GPT-2, 50256)"], ["<|unk|>", "Unknown word (word-level)"], ["[CLS] 101", "Start / classification summary"], ["[SEP] 102", "End or separator"], ["[PAD] 0", "Filler"]]}},
 steps: ["Reserve IDs for special tokens.", "Insert them in data prep.", "Never let user text create them.", "Mask padding."],
 uses: [{t: "Examples", rows: [["Pre-training", "<|endoftext|> between docs"], ["Classification", "[CLS] vector"], ["Chat", "Role tokens"]]}],
 tools: "tiktoken allowed_special, tokenizer.add_special_tokens.",
 helps: ["Structure and boundaries"],
 hurts: ["Injection if user text can produce them"],
 oneliner: "Special tokens are reserved control IDs like <|endoftext|>, [CLS], [SEP] and padding that mark structure; they must not be injectable from user text.",
 hook: "Signs, not road."
},
{
 id: "byte-pair-encoding", emoji: "🧩", name: "Byte pair encoding (BPE)",
 lead: "BPE builds a sub-word vocabulary by starting from bytes or characters and repeatedly merging the most frequent adjacent pair; encoding applies the merges, so any text can be represented without an unknown token.",
 analogy: {emoji: "📱", title: "SMS shorthand", paras: [
  "Frequent letter groups get short forms (gr8, tmrw, pls). A brand-new word with no short form is still spelled letter by letter. BPE learns that shorthand list from data."],
  punch: "Shorthand for common, spelling for rare."},
 why: {compare: {head: ["Word", "GPT-2-style split"], rows: [["the", "1 token"], ["unbelievable", "a few pieces"], ["Akwirw", "several small pieces"], ["random bytes", "1 token per byte"]]}},
 steps: ["Start with 256 bytes.", "Count adjacent pairs.", "Merge the most frequent.", "Repeat to target size.", "Encode by applying merges in order."],
 uses: [{t: "Who uses it", rows: [["GPT-2/3/4", "Byte-level BPE"], ["Llama 3", "BPE (tiktoken-based)"]]}],
 tools: "tiktoken, Hugging Face tokenizers, minbpe.",
 helps: ["No unknown tokens", "Compact for common text"],
 hurts: ["Rare languages and strings use many tokens"],
 oneliner: "BPE starts from bytes and merges the most frequent pairs into sub-word tokens, so common words are one token, rare ones split into pieces, and nothing is ever unknown.",
 hook: "Shorthand for common, spelling for rare."
},
{
 id: "wordpiece", emoji: "🔤", name: "WordPiece",
 lead: "BERT's sub-word tokenizer: a 30,522-token vocabulary where pieces that continue a word start with ##, chosen to maximise how well the vocabulary explains the training text.",
 analogy: {emoji: "🧱", title: "Lego bricks with connectors", paras: [
  "A ## piece is a brick with a connector on its left: it only attaches to the brick before it. \"un\" + \"##happiness\" snaps into one word."],
  punch: "## snaps onto the brick before."},
 why: {compare: {head: ["", "WordPiece", "BPE"], rows: [["Merge rule", "Likelihood gain", "Most frequent pair"], ["Marker", "## for continuations", "Space kept in token"], ["Used by", "BERT", "GPT"]]}},
 steps: ["Lower-case (uncased models).", "Split on spaces and punctuation.", "Greedy longest-match pieces.", "Mark continuations with ##.", "Map to IDs."],
 uses: [{t: "In the Maths course", rows: [["Model", "distilbert-base-uncased"], ["I / love", "1045 / 2293"]]}],
 tools: "BertTokenizer, DistilBertTokenizer.",
 helps: ["Handling unseen English words"],
 hurts: ["Weak on scripts outside its training languages"],
 oneliner: "WordPiece is BERT's sub-word tokenizer with 30,522 tokens; ## marks a piece continuing a word, and IDs stay fixed when fine-tuning.",
 hook: "## snaps onto the brick before."
},
{
 id: "padding-attention-mask", emoji: "🎭", name: "Padding, truncation and attention mask",
 lead: "Inputs in a batch must share one length: short ones are padded, long ones truncated, and an attention mask of 1s and 0s tells the model which positions are real.",
 analogy: {emoji: "🚌", title: "a bus with reserved empty seats", paras: [
  "Every bus row has the same number of seats. Empty seats are marked \"vacant\" so the conductor doesn't count them as passengers. The mask is the vacant sign."],
  punch: "Vacant seats aren't passengers."},
 why: {compare: {head: ["Field", "Example (max_length 8)"], rows: [["input_ids", "101 1045 2293 6077 1012 102 0 0"], ["attention_mask", "1 1 1 1 1 1 0 0"], ["token_type_ids", "0 0 0 0 0 0 0 0"]]}},
 steps: ["Pick max_length from data.", "Pad short inputs.", "Truncate long ones.", "Build the mask.", "Pass mask to the model."],
 uses: [{t: "Uses", rows: [["BERT classification", "max_length 20 for headlines"], ["Instruction tuning", "Pad + mask labels (Lesson 11)"]]}],
 tools: "tokenizer(..., padding, truncation, return_attention_mask).",
 helps: ["Batching", "Correct attention"],
 hurts: ["Wasted compute on long padding"],
 oneliner: "Padding and truncation give every sequence in a batch one length, and the attention mask marks real tokens with 1 and padding with 0 so the model ignores padding.",
 hook: "Vacant seats aren't passengers."
},
{
 id: "label-encoding", emoji: "🏷️", name: "Label encoding",
 lead: "Classification targets are category names; label encoding maps each to a class number (business 0, science 1…) that the loss compares with the model's scores.",
 analogy: {emoji: "🚉", title: "platform numbers", paras: [
  "Passengers read \"Platform 3\" but the system only stores 3. Category names stay readable for you; the model only sees the number."],
  punch: "Names for you, numbers for the model."},
 why: {paras: ["The model outputs one score per class; training needs the true class as an index. Numbers carry no order: 3 isn't bigger than 1 in meaning."]},
 steps: ["Collect unique categories.", "Assign IDs (first seen → 0).", "Store the mapping.", "Train on IDs.", "Map predictions back."],
 uses: [{t: "Examples", rows: [["News classifier", "4 classes"], ["Spam classifier", "ham 0, spam 1 (Lesson 10)"]]}],
 tools: "Python dict, pandas apply, sklearn LabelEncoder.",
 helps: ["Training classifiers"],
 hurts: ["Treating IDs as ordered numbers in regression"],
 oneliner: "Label encoding maps category names to class indices for the loss, and I keep the mapping to turn predictions back into names.",
 hook: "Names for you, numbers for the model."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "vocabulary-token-ids": {
  alt: "A two-column table of words and numbers with arrows from a sentence's words to their numbers.",
  key: [["Table", "the vocabulary"], ["Arrows", "encoding"]],
  draw: I => [
   I.box(330, 30, 230, 240, "vocabulary"),
   ...[["brown", 0], ["dog", 1], ["fox", 2], ["the", 7]].map(([w, n], i) => [I.text(420, 85 + i * 45, w, {size: 15}), I.text(500, 85 + i * 45, String(n), {size: 15, weight: 600})]),
   ...["the", "fox"].map((w, i) => `<rect x="40" y="${90 + i * 80}" width="110" height="44" rx="8" class="f-sky"/>`),
   I.text(95, 112, "the", {size: 15, weight: 600}), I.text(95, 192, "fox", {size: 15, weight: 600}),
   I.arrow(155, 112, 368, 218, {accent: true}), I.arrow(155, 192, 372, 172, {accent: true})
  ]},
 "special-tokens": {
  alt: "Two document blocks in a row separated by an orange flag labelled end of text.",
  key: [["Orange flag", "<|endoftext|> between documents"]],
  draw: I => [
   I.box(40, 90, 200, 120, "document 1"), I.box(360, 90, 200, 120, "document 2"),
   `<path d="M300 60 V240" class="thick" fill="none"/>`, `<path d="M300 60 h50 l-12 18 l12 18 h-50 z" class="f-orange"/>`,
   I.tag(300, 265, "<|endoftext|>", {w: 140})
  ]},
 "byte-pair-encoding": {
  alt: "Letters l, o, w at the bottom merging upward into lo then low, with a pair count beside each merge.",
  key: [["Bottom", "single characters"], ["Up", "merged tokens"]],
  draw: I => [
   ...["l", "o", "w", "e", "r"].map((c, i) => [`<rect x="${120 + i * 75}" y="220" width="56" height="44" rx="8" class="f-sky"/>`, I.text(148 + i * 75, 242, c, {size: 16, weight: 600})]),
   `<rect x="120" y="140" width="131" height="44" rx="8" class="f-orange"/>`, I.text(185, 162, "lo", {size: 16, weight: 600}),
   `<rect x="120" y="60" width="206" height="44" rx="8" class="f-orange"/>`, I.text(223, 82, "low", {size: 16, weight: 600}),
   I.arrow(185, 215, 185, 188), I.arrow(223, 135, 223, 108),
   I.text(450, 160, "most frequent\npair → merge", {size: 14})
  ]},
 "wordpiece": {
  alt: "Two brick shapes, un and ##happiness, with a connector on the left of the second one snapping into the first.",
  key: [["Connector", "## continuation marker"]],
  draw: I => [
   `<rect x="80" y="110" width="150" height="80" rx="10" class="f-sky"/>`, I.text(155, 150, "un", {size: 20, weight: 600}),
   `<rect x="270" y="110" width="250" height="80" rx="10" class="f-orange"/>`, `<rect x="250" y="135" width="24" height="30" rx="4" class="f-orange"/>`,
   I.text(395, 150, "##happiness", {size: 20, weight: 600}),
   I.tag(300, 240, "## = attaches to the piece before", {w: 270})
  ]},
 "padding-attention-mask": {
  alt: "A row of eight seats, six filled with people and two empty seats marked with zeros, with a row of ones and zeros underneath.",
  key: [["People", "real tokens (mask 1)"], ["Empty seats", "padding (mask 0)"]],
  draw: I => [
   ...Array.from({length: 8}, (_, i) => [`<rect x="${40 + i * 66}" y="80" width="56" height="70" rx="8" class="${i < 6 ? "f-soft" : "box-d"}"/>`, i < 6 ? I.person(68 + i * 66, 120) : "", I.text(68 + i * 66, 190, i < 6 ? "1" : "0", {size: 18, weight: 600})]),
   I.tag(300, 245, "mask: 1 real, 0 padding", {w: 210})
  ]},
 "label-encoding": {
  alt: "Four category names on the left with arrows to the numbers 0, 1, 2 and 3 on the right.",
  key: [["Left", "category names"], ["Right", "class IDs"]],
  draw: I => [
   ...["business", "science", "entertainment", "health"].map((c, i) => [I.box(60, 30 + i * 62, 200, 46, c, {titleY: 28}), I.arrow(265, 53 + i * 62, 395, 53 + i * 62), `<circle cx="430" cy="${53 + i * 62}" r="22" class="f-orange"/>`, I.text(430, 54 + i * 62, String(i), {size: 17, weight: 600})])
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
