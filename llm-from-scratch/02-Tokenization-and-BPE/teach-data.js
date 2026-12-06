window.TEACH = {
h1: "\"Why does the model fail to count the r's in 'strawberry', and why did our Hindi chatbot's bill double?\" Same answer: tokenization.",
lead: "I'd teach tokenization as <b>a ladder of tokenizers, each fixing the failure of the one before</b>: from splitting on spaces to byte-level BPE. Every rung is code you can write in ten lines, and every failure is a real production bug.",
memo: {h4: "The three questions to memorize", html: "How is text <b>split</b>? (regex, BPE, WordPiece)<br>What happens to <b>unseen</b> text? (crash, unk, sub-words, bytes)<br>What <b>special tokens</b> and masks go with it?", note: "Split, unseen, special."},
meters: ["Robustness", "Complexity"],
nextLabel: "Fix the next failure →",
chips: [["SPACE", "Split on spaces"], ["REGEX", "Regex + punctuation"], ["VOCAB", "Vocabulary"], ["UNK", "<|unk|>"], ["EOT", "<|endoftext|>"], ["BPE", "Sub-word BPE"], ["BYTE", "Byte fallback"], ["MASK", "Pad + mask"]],
ladder: [
 {name: "Split on spaces", add: ["SPACE"], q: 10, c: 3, complaint: "\"Hello,\" and \"Hello\" are different tokens.", why: "Punctuation glued to words.", fix: "Nothing yet.", cost: "One line.", measure: "Duplicate-looking tokens."},
 {name: "Regex + punctuation", add: ["REGEX"], q: 22, c: 8, complaint: "Clean tokens, but still just strings.", why: "Models need integers.", fix: "re.split with punctuation groups; strip whitespace.", cost: "A regex.", measure: "4,690 tokens for The Verdict."},
 {name: "Vocabulary", add: ["VOCAB"], q: 36, c: 14, complaint: "KeyError on \"Hello\".", why: "Vocabulary only covers the training text.", fix: "sorted(set()) + enumerate; encode/decode.", cost: "A class.", measure: "Round trip works on seen text."},
 {name: "<|unk|>", add: ["UNK"], q: 46, c: 18, complaint: "No crash, but names and rare words all look the same.", why: "Every unknown word gets one ID.", fix: "Map unknowns to <|unk|>.", cost: "Lost information.", measure: "Share of tokens that are <|unk|>."},
 {name: "<|endoftext|>", add: ["EOT"], q: 54, c: 22, complaint: "Model blends unrelated documents together.", why: "No boundary between joined texts.", fix: "Insert <|endoftext|> between documents.", cost: "One token per document.", measure: "Clean document starts in generation."},
 {name: "Sub-word BPE", add: ["BPE"], q: 74, c: 40, complaint: "Unseen words split into known pieces.", why: "Learned merges cover common pieces.", fix: "tiktoken GPT-2 (50,257 tokens).", cost: "Training a tokenizer, or reusing one.", measure: "Tokens per word."},
 {name: "Byte fallback", add: ["BYTE"], q: 86, c: 46, complaint: "Emoji, code, any language: never fails.", why: "256 base bytes cover everything.", fix: "Byte-level BPE.", cost: "Rare text uses many tokens.", measure: "Zero failures; fertility per language."},
 {name: "Pad + mask", add: ["MASK"], q: 96, c: 52, complaint: "Batches of different lengths train together correctly.", why: "Where you land.", fix: "Padding/truncation to max_length + attention mask.", cost: "Wasted padding compute.", measure: "Padding share per batch."}
],
principles: {h2: "Five rules for tokenizers", items: [
 ["Never retrain the tokenizer for fine-tuning", "IDs must match the pre-trained embedding table."],
 ["Count tokens, not words", "Cost, latency and context limits are all per token."],
 ["Check fertility for your languages", "Tokens per word for Hindi or code can be several times English."],
 ["Treat special tokens as control characters", "Don't let user text inject them (tiktoken's allowed_special)."],
 ["Pad and mask together", "Padding without a mask lets the model attend to junk."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: why the Hindi bot cost more", h2: "Diagnose with token counts",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Symptom</h4><p>The same support answers in Hindi cost roughly 3× the English version and hit the context limit sooner.</p></div><div class="card"><h4>Diagnosis</h4><p>The model's vocabulary is English-heavy. Devanagari words split into many byte-level pieces: high fertility (tokens per word).</p></div><div class="card"><h4>Fixes</h4><p>Measure fertility per language; compare models with larger multilingual vocabularies; keep system prompts in English if quality allows; trim retrieved context.</p></div><div class="card good"><h4>Result</h4><p>A model choice made on tokens per answer rather than price per token alone, with a cost estimate the finance team trusts.</p></div></div>`}],
chooser: {h2: "Which tokenizer situation are you in?", lead: "Tick what's true.", qs: [
 ["ft", "Fine-tuning an existing model", true], ["scratch", "Pre-training a new model from scratch", false], ["multi", "Many non-English languages or code", false], ["cls", "Classification with an encoder (BERT-style)", false], ["batch", "Batching inputs of different lengths", true]],
 rec: a => { const c = [], w = [];
  if (a.ft) { c.push("Reuse the model's own tokenizer"); w.push("IDs must match its embedding table; never swap tokenizers."); }
  if (a.scratch) { c.push("Train byte-level BPE"); w.push("Pick vocabulary size for your data (32k–200k); include special tokens."); }
  if (a.multi) { c.push("Measure fertility"); w.push("Prefer larger multilingual vocabularies or SentencePiece models."); }
  if (a.cls) { c.push("[CLS]/[SEP] + attention mask"); w.push("Use encode_plus or tokenizer(...) with padding and truncation."); }
  if (a.batch) { c.push("Pad + attention mask"); w.push("Pad to the longest in the batch (dynamic padding) to save compute."); }
  if (!c.length) { c.push("tiktoken or the model's tokenizer"); w.push("Start with what the model was trained with."); }
  return {chips: c, why: w}; }},
calc: {h2: "Token cost estimator", lead: "Estimate monthly tokens and cost from word counts and fertility.", fields: [
 {id: "w", label: "Words per request (prompt + answer)", min: 50, max: 5000, step: 50, value: 800},
 {id: "f", label: "Tokens per word (≈1.3 English, 2–5 Indic)", min: 1, max: 6, step: 0.1, value: 1.3},
 {id: "r", label: "Requests per day", min: 100, max: 1000000, step: 100, value: 10000},
 {id: "p", label: "Price per million tokens ($, blended)", min: 0.1, max: 20, step: 0.1, value: 2}],
 compute: v => { const t = v.w * v.f, m = t * v.r * 30, cost = m / 1e6 * v.p;
  return {rows: [["Tokens per request", Math.min(1, t / 20000), t > 8000 ? "o" : "", t.toFixed(0)], ["Tokens per month", Math.min(1, Math.log10(m) / 12), "", (m / 1e6).toFixed(0) + "M"]],
   msg: `About <b>$${cost.toFixed(0)}</b> per month. Doubling fertility doubles this: measure tokens per word on your real text before choosing a model.`}; }},
debug: {h2: "Tokenizer bugs", rows: [
 ["KeyError on a word", "Word-level vocabulary", "Use a sub-word tokenizer"],
 ["Model outputs garbage after fine-tuning", "Different tokenizer than pre-training", "Load the model's own tokenizer"],
 ["tiktoken error on <|endoftext|>", "Special token not allowed", "allowed_special={\"<|endoftext|>\"}"],
 ["Classifier learns from padding", "No attention mask passed", "Pass attention_mask to the model"],
 ["Headlines cut mid-way", "max_length too small", "Check length distribution; raise max_length"],
 ["Costs far above estimate", "High fertility language or long prompts", "Measure tokens on real samples"],
 ["Letter-counting mistakes", "Model sees sub-words, not letters", "Use code/tools for character tasks"]]},
roles: [
 {own: ["Prompt token budgets", "Choosing models for Indian languages"], ask: ["\"Why is the model bad at spelling?\""], build: ["A fertility report for your languages"], deep: "BPE, WordPiece, calculator."},
 {own: ["Model selection by total cost"], ask: ["\"How does tokenizer choice affect cost and quality?\""], build: ["Cost comparison by tokens per answer"], deep: "Worked example, table."},
 {own: ["Fast tokenization in serving pipelines"], ask: ["\"Why is tiktoken written in Rust?\""], build: ["A batched tokenization benchmark"], deep: "Padding, dynamic padding, throughput."}
],
beyond: {h2: "What I'd add", items: [
 ["Train your own BPE", "Raschka's bonus notebook and Karpathy's minbpe implement BPE training from scratch."],
 ["SentencePiece and Unigram", "Used by T5 and many multilingual models; treats text as raw characters including spaces."],
 ["Tokenizer-free models", "Byte-level models that skip tokenization, at a compute cost."],
 ["Glitch tokens", "Tokens rarely seen in training (like 'SolidGoldMagikarp') cause odd behaviour."],
 ["Chat templates", "Role tokens and templates (apply_chat_template) are tokenization too."]
]},
script: {h2: "45 minutes: \"Design the tokenizer for a new multilingual model.\"", lead: "An Applied/Infra discussion that starts simple and gets real.", tl: [
 ["0–5", "Clarify", "Languages, domains (code?), model size, context length."],
 ["5–15", "Options", "Word, character, BPE, WordPiece, Unigram; why sub-words win."],
 ["15–25", "Vocabulary size", "Bigger = fewer tokens per text but bigger embedding table and softmax."],
 ["25–33", "Special tokens", "End of text, padding, chat roles, tool calls; injection safety."],
 ["33–40", "Evaluation", "Fertility per language, compression ratio, downstream quality."],
 ["40–45", "Operations", "Fast implementation (Rust), versioning, never changing IDs after training."]],
 good: ["\"Byte-level BPE never fails on unseen text.\"", "\"I'd measure fertility per language.\"", "\"Vocabulary size trades sequence length against embedding size.\"", "\"Special tokens must not be injectable from user text.\""],
 bad: ["\"Just split on spaces.\"", "Swapping tokenizers on a pre-trained model.", "Ignoring non-English token costs.", "Forgetting the attention mask."]},
homework: {h2: "This week: tokenize like the model does", weeks: [
 ["Day 1 · Simple tokenizer", "Type SimpleTokenizerV1 and V2; encode The Verdict."],
 ["Day 2 · tiktoken", "Compare token counts for English, Hindi and Python code."],
 ["Day 3 · BPE", "Run Raschka's or Karpathy's BPE training on a small corpus."],
 ["Day 4 · BERT inputs", "encode_plus with two sentences; inspect masks and type IDs."]],
 show: ["Your tokenizer class.", "A fertility table.", "A BERT input printout."],
 why: "Tokens are the unit of cost and context; seeing them makes every later lesson concrete."},
drills: {h2: "Quick questions", practise: ["Split?", "Unseen?", "Special?"], items: [
 ["Unique tokens in The Verdict?", "1,130 (1,132 with two special tokens)."],
 ["GPT-2 vocabulary?", "50,257; <|endoftext|> = 50256."],
 ["DistilBERT vocabulary?", "30,522 WordPiece tokens."],
 ["What does ## mean?", "A WordPiece token that continues the previous piece."],
 ["Why can't you change the tokenizer when fine-tuning?", "Token IDs must map to the same learned embeddings."],
 ["Purpose of the attention mask?", "Ignore padding positions."]]},
capstone: {h2: "Lesson 02 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>SimpleTokenizerV2.</li><li>A tiktoken comparison across languages.</li><li>BERT inputs for two sentences.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../03-Embeddings-and-Positional-Encoding/index.html">Lesson 03: embeddings and positional encoding</a> turns these IDs into vectors.</p></div></div>`}
};
