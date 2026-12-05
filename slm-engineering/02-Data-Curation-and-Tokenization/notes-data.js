window.NOTES = {
brand: "Lesson 02 · Data + tokenizer",
footer: "A visual explanation of Session 2 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat), with the standalone lectures on what raw data looks like, data cleaning, byte-pair encoding, training a BPE tokenizer, and turning token IDs into vectors, plus the course's data-pipeline brief. Written from the transcripts.",
hero: {
 h1: "A small model has few parameters to waste, so every token it trains on should be clean, unique and useful, and its vocabulary should be sized so the embedding table doesn't eat the model.",
 lead: "Session 2 is about the two things that happen before training. <b>Data curation</b>: understand the raw datasets (US case law, SEC filings, FineWeb-Edu on Hugging Face), decide what a \"document\" is, remove headers, footers, boilerplate and OCR noise with line-level filters, keep only English, drop repetitive text, and <b>deduplicate</b> near-copies at scale with <b>shingles → MinHash → LSH buckets</b>. <b>Tokenisation</b>: text is bytes; <b>byte-pair encoding</b> repeatedly merges the most frequent adjacent pair into a new token until the vocabulary is full (16,384 for the course's 125M model); judge a tokenizer by <b>fertility</b> and <b>compression</b>; then each token ID picks a row of the <b>embedding table</b>.",
 three: "Clean data line by line (length, symbols, language, OCR noise, repetition) and remove near-duplicate documents cheaply with MinHash and LSH, because duplicates and junk waste a small model's capacity. Train a BPE tokenizer on a sample of the clean corpus, choosing a vocabulary size that keeps embeddings to a modest share of parameters and gives low fertility. Token IDs then index rows of an embedding table that is learned during pretraining.",
 stations: [["raw", "What raw data looks like", "Columns, structure, mix"], ["clean", "Cleaning filters", "Line by line", 1], ["dedup", "Near-duplicate removal", "Shingles, MinHash, LSH", 1], ["bytes", "Text is bytes", "ASCII, UTF-8, emoji"], ["bpe", "Byte-pair encoding", "Merge the most frequent pair", 1], ["vocab", "Choosing vocabulary size", "16,384 and why"], ["quality", "Judging a tokenizer", "Fertility, compression"], ["embed", "From ID to vector", "One row of a table"]]
},
sections: [
{id: "raw", nav: "Raw data", part: "What raw data looks like", h2: "Three Hugging Face datasets, one text column each, and very different levels of mess",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>US case law</b> (HFforLegal/case-law): columns like id, title, citation, docket number, state, issuer, hash, timestamp, and the full <b>document</b> text. Scanned, so some OCR noise: <b>the dirtiest</b> of the three.</li><li><b>SEC filings</b> (PleIAs/SEC): 10-K reports, born digital, structured like "Item 1. Business overview…".</li><li><b>FineWeb-Edu</b>: clean educational web text. It won't teach legal knowledge, but it keeps the model's general English fluent.</li><li>All three are <b>streamed</b>, not fully downloaded, and only the text field is read.</li></ul>
 </div><div>
 <div class="card"><h4>What counts as a document?</h4><p>You decide. One SEC filing can be split into several documents by section; the model trains on contiguous tokens, so each document should read coherently from start to end.</p></div>
 <div class="card"><h4>Final mix (from the course brief)</h4><p>Case law ~39%, SEC ~39%, FineWeb-Edu ~21%: about 2.19B tokens. The planned 70/20/10 at 10B tokens was impossible because the legal sources only hold about 2B clean tokens.</p></div>
 <div class="card"><h4>More data of the same kind?</h4><p>Asked in class. Duplicates and near-duplicates don't help: they bias the model toward repeated text and waste compute that grows with token count.</p></div>
 </div></div>`},
{id: "clean", nav: "Cleaning", part: "Cleaning filters", h2: "Keep long, natural English sentences; drop the rest, and count what each filter removed",
 html: `<div class="two"><div data-w="filters"></div>
 <div><div class="card"><h4>Boilerplate is a hidden tax</h4><p>Headers, footers, page numbers and repeated legal disclaimers appear in thousands of documents. Removing them saves "precious trainable parameters". One option: collect them once into a single summary document instead of repeating them everywhere.</p></div>
 <div class="card"><h4>Interactive visualiser</h4><p>The course's cleaning demo shows each line kept or dropped with a reason. After cleaning, only big explanatory sentences survive. <a href="https://slm-data-vizuara.vercel.app/">Open the data-cleaning visualiser</a>.</p></div>
 <div class="analogy"><h4>Analogy: cleaning rice before cooking</h4><p>Pick out stones (symbols), husks (headers and footers), broken grains (OCR fragments) and anything that isn't rice (other languages). What's left is fewer grains, all of them useful.</p></div></div></div>`},
{id: "dedup", nav: "Dedup", part: "Near-duplicate removal at scale", h2: "Exact comparison misses near-copies; comparing every pair is impossible. MinHash and LSH make it cheap",
 html: `<div class="two"><div data-w="dedupsteps"></div>
 <div><div class="card"><h4>Jaccard similarity</h4><p>Overlap of two documents' shingle sets ÷ their union. Great for judging two documents, impossible for millions (every pair).</p></div>
 <div class="card"><h4>MinHash estimates Jaccard</h4><p>Hash every shingle with many different hash functions; keep the minimum per function. The share of functions whose minimum matches between two documents ≈ their Jaccard similarity (e.g. 75 of 100 match → ≈ 0.75).</p></div>
 <div class="card"><h4>LSH finds candidates</h4><p>Split each signature into bands, hash each band to a bucket. Documents sharing any bucket become candidates; you only compare within buckets, never all pairs.</p></div>
 <div class="analogy"><h4>Analogy: finding twins in a city</h4><p>Don't compare every citizen with every other. Sort people into rooms by a few traits (bands → buckets); only check people who end up in the same room.</p></div></div></div>`},
{id: "bytes", nav: "Bytes", part: "Text is bytes", h2: "Tokenizers really work on bytes, which is why any character can be encoded",
 html: `<div class="two"><div>
 <ul class="clean"><li>ASCII covers 128 characters (0–127), one byte each: "coffee" = 6 bytes; lowercase t = 0x74, h = 0x68, e = 0x65.</li><li>Other scripts and emoji take several bytes in UTF-8. Starting from bytes means no character is ever "unknown".</li><li>Special characters can be stacked: the instructor recalls a WhatsApp bug where a message with many stacked combining characters crashed group chats.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: Lego bricks</h4><p>Every word, in any language, can be built from the same 256 basic bricks (bytes). BPE then glues popular brick combinations into bigger ready-made pieces.</p></div>
 </div></div>`},
{id: "bpe", nav: "BPE", part: "Byte-pair encoding", h2: "Count adjacent pairs, merge the most frequent into a new token, repeat until the vocabulary is full",
 html: `<div class="two"><div data-w="bpedemo"></div>
 <div><div class="card"><h4>\"Training\" isn't gradient descent</h4><p>No neural network, no loss: just counting and merging. Train on a sample (e.g. a gigabyte) of clean text; the frequent tokens emerge early, and the vocabulary stops changing much as you add data ("ranking stability").</p></div>
 <div class="card"><h4>What you get</h4><ul class="clean"><li>Common words become one token; spaces are kept (\"Ġ\" marks a word with a space before it).</li><li>Rare words split into known pieces: cryptocurrency → crypto + currency.</li><li>Misspellings split into small pieces (\"cuort\" → several tokens) rather than becoming unknown.</li><li>Merge order matters when decoding back to text.</li><li>Add <b>special tokens</b>: padding, beginning/end of sequence, and later system, user, assistant for chat fine-tuning.</li></ul></div>
 <div class="card"><h4>Interactive</h4><p><a href="https://tokenizer-from-scratch-vizuara.vercel.app/">Tokenizer-from-scratch visualiser</a>.</p></div></div></div>`},
{id: "vocab", nav: "Vocabulary size", part: "Choosing the vocabulary size", h2: "Bigger vocabularies mean fewer tokens per word, but a bigger embedding table",
 html: `<div class="two"><div>
 <ul class="clean"><li>GPT-2 used <b>50,257</b> tokens. In a 125M model at 768 dims that's ~39M parameters, about <b>31%</b> of the model on embeddings.</li><li>The course chose <b>16,384</b> (2<sup>14</sup>): ~12.6M parameters, about <b>10%</b> of the model.</li><li>Under 65,536 tokens, IDs fit in a <b>16-bit unsigned integer</b>, halving storage of tokenised shards vs 32-bit.</li><li>Domain words still made it in: "plaintiff", "affirmed", "judgment", "reversed".</li></ul>
 </div><div data-w="vocabcalc"></div></div>`},
{id: "quality", nav: "Fertility", part: "Judging a tokenizer", h2: "Fertility: tokens per word (closer to 1 is better). Compression: bytes per token (higher is better)",
 html: `<div class="two"><div>
 <ul class="clean"><li>A tiny vocabulary splits a word into many character tokens: fertility 8 for one word is terrible; the model must learn language from fragments.</li><li>Good English tokenizers sit around <b>1.3–1.6</b> tokens per word.</li><li>Higher compression (more bytes per token) means fewer tokens for the same text: cheaper training and more text per context window.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: shorthand</h4><p>A stenographer with good shorthand writes one symbol per common word (low fertility). One with almost no shorthand spells out every letter and falls behind.</p></div>
 </div></div>`},
{id: "embed", nav: "ID → vector", part: "From token ID to vector", h2: "An ID selects one row of the embedding table; similar words end up with nearby vectors",
 html: `<div class="two"><div>
 <ol class="steps"><li>Token → ID (lookup in the tokenizer's vocabulary table, 16,384 rows).</li><li>ID → one-hot vector of length 16,384 (a single 1).</li><li>One-hot × embedding matrix (16,384 × 768) = that matrix's row: a <b>768-dim vector</b>. In practice it's just a row lookup.</li><li>The matrix is random at first and <b>learned during pretraining</b>.</li></ol>
 </div><div>
 <div class="card"><h4>Meaning as geometry</h4><p>After training, words with related meaning (court, tribunal) have vectors pointing in similar directions: high cosine similarity.</p></div>
 <div class="analogy"><h4>Analogy: a VLOOKUP</h4><p>The word finds its ID in one sheet; the ID finds its row of 768 numbers in another sheet. That row is the word's starting meaning.</p></div>
 </div></div>`}
],
widgets: {
 filters: {type: "steps", title: "Line- and document-level filters", items: [
  ["Remove structure noise", "<p>Headers, footers, page numbers, tables of contents; regex for repeated patterns (e.g. lines starting with a word and ending in a dollar amount).</p>"],
  ["Fix OCR noise", "<p>Collapse multiple spaces, broken characters from scanning.</p>"],
  ["Line filters", "<p>Drop lines with too many symbols or too few characters. Keep normal-length lines of text.</p>"],
  ["Language filter", "<p>ASCII ratio as a quick hint, then a trained language classifier with a confidence score; drop confident non-English.</p>"],
  ["Repetition filter", "<p>If a document's most frequent 4-grams cover a large share (e.g. 50%) of all its 4-grams (\"past performance is not indicative…\" repeated), drop it.</p>"],
  ["PII removal", "<p>Remove personal identifiers where data isn't already public.</p>"],
  ["Log every drop", "<p>Count documents and lines removed by each reason so you can audit the pipeline.</p>"]]},
 dedupsteps: {type: "steps", title: "Documents → shingles → hashes → bands → buckets", items: [
  ["1 · Shingles", "<p>Overlapping word n-grams: \"judgment of the\", \"of the court\"… (shingle size 2–5).</p>"],
  ["2 · MinHash signature", "<p>For each of ~100 hash functions, keep the minimum hash over the document's shingles.</p>"],
  ["3 · Bands", "<p>Split the signature into bands (e.g. 4 rows each).</p>"],
  ["4 · Buckets", "<p>Hash each band; documents with an identical band land in the same bucket.</p>"],
  ["5 · Compare candidates", "<p>Only documents sharing a bucket are compared; above a similarity threshold, keep one, drop the rest.</p>"]]},
 bpedemo: {type: "custom", render: el => {
  el.classList.add("demo");
  const corpus = ["low", "low", "low", "lower", "newest", "newest", "newest", "widest", "widest"];
  el.innerHTML = `<h4>Watch BPE merge</h4><p style="margin:0 0 8px">Corpus: low ×3, lower, newest ×3, widest ×2</p><div class="row"><button type="button" class="opt" id="step" style="width:auto;margin:0">Next merge</button><button type="button" class="opt" id="reset" style="width:auto;margin:0">Reset</button></div><div id="out" style="margin-top:10px"></div>`;
  let words, merges;
  const reset = () => { words = corpus.map(w => w.split("")); merges = []; draw(); };
  const step = () => { const c = {}; words.forEach(w => { for (let i = 0; i < w.length - 1; i++) { const k = w[i] + "\u0001" + w[i + 1]; c[k] = (c[k] || 0) + 1; } });
   const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (!best) return; const [a, b] = best[0].split("\u0001");
   words = words.map(w => { const o = []; for (let i = 0; i < w.length; i++) { if (i < w.length - 1 && w[i] === a && w[i + 1] === b) { o.push(a + b); i++; } else o.push(w[i]); } return o; });
   merges.push(`${a} + ${b} → <b>${a + b}</b> (${best[1]}×)`); draw(); };
  const draw = () => { const uniq = [...new Set(words.map(w => w.join(" ")))];
   el.querySelector("#out").innerHTML = `<p style="margin:0 0 6px"><b>Merges:</b> ${merges.length ? merges.join(" · ") : "none yet"}</p>` + uniq.map(u => `<div>${u.split(" ").map(t => `<span class="chip o">${t}</span>`).join("")}</div>`).join(""); };
  el.querySelector("#step").addEventListener("click", step); el.querySelector("#reset").addEventListener("click", reset); reset(); }},
 vocabcalc: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Embedding share of a model</h4><label class="field"><span>Vocabulary: <b id="vv">16384</b></span><input type="range" id="v" min="1024" max="131072" step="1024" value="16384"></label><label class="field"><span>Model dimension: <b id="vd">768</b></span><input type="range" id="d" min="128" max="4096" step="64" value="768"></label><label class="field"><span>Total parameters: <b id="vp">125</b>M</span><input type="range" id="p" min="20" max="3000" step="5" value="125"></label><div class="ctx" id="vout"></div>`;
  const draw = () => { const v = +el.querySelector("#v").value, d = +el.querySelector("#d").value, p = +el.querySelector("#p").value * 1e6;
   el.querySelector("#vv").textContent = v.toLocaleString(); el.querySelector("#vd").textContent = d; el.querySelector("#vp").textContent = p / 1e6;
   const e = v * d, share = Math.min(1, e / p);
   el.querySelector("#vout").innerHTML = `<div class="ctxrow"><span>Embedding parameters</span><div class="t"><i class="o" style="width:${share * 100}%"></i></div><span class="v">${(e / 1e6).toFixed(1)}M</span></div><p style="margin:8px 0 0">That's <b>${(share * 100).toFixed(0)}%</b> of a ${p / 1e6}M model. ${v <= 65536 ? "IDs fit in 16-bit integers." : "IDs need 32-bit storage."} Try 50,257 to see GPT-2's vocabulary on a 125M model.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "Curate data by understanding each source, defining documents, removing structure noise, OCR junk, non-English and repetitive text with logged line-level filters, and deduplicating near-copies via shingles, MinHash signatures and LSH buckets; then train a byte-level BPE tokenizer on a clean sample, sizing the vocabulary (16,384 here) to keep embeddings near 10% of parameters, checking fertility and compression, and mapping each token ID to a learned row of the embedding table.",
qa: [
 ["Why is data cleaning so important for small models?", "They have little capacity, so junk, boilerplate and duplicates waste parameters and compute and bias the model.", ""],
 ["Name common cleaning filters.", "Header/footer/boilerplate removal, OCR noise fixes, symbol and length line filters, language identification, repetition (n-gram) filters, PII removal.", ""],
 ["How do you detect near-duplicates at scale?", "Shingle documents, compute MinHash signatures to estimate Jaccard similarity, and use LSH banding to bucket candidates so only likely pairs are compared.", ""],
 ["What does MinHash estimate?", "Jaccard similarity: the share of hash functions whose minimum hash matches between two documents.", ""],
 ["Why start tokenisation from bytes?", "Any text in any script maps to bytes, so nothing is ever out of vocabulary.", ""],
 ["How does BPE build a vocabulary?", "Repeatedly merge the most frequent adjacent pair of symbols into a new token until reaching the target vocabulary size.", ""],
 ["Is BPE trained with gradient descent?", "No; it's counting and merging, no neural network.", ""],
 ["How did the course choose a 16,384 vocabulary?", "To keep embeddings around 10% of a 125M model (50,257 would be ~31%) and fit IDs in 16-bit integers.", ""],
 ["What is fertility?", "Average tokens per word; closer to 1 is better (good English tokenizers ~1.3–1.6).", ""],
 ["What happens to rare or misspelled words?", "They split into smaller known pieces rather than becoming unknown tokens.", ""],
 ["How does a token ID become a vector?", "It selects a row of the learned embedding matrix (equivalent to one-hot × matrix).", ""],
 ["What special tokens does a tokenizer need?", "Padding, beginning/end of sequence, and chat roles (system, user, assistant) for fine-tuning.", ""]
],
gloss: [
 ["Streaming dataset", "Reading data on the fly instead of downloading it all."],
 ["Boilerplate", "Repeated text like headers, footers and disclaimers."],
 ["OCR noise", "Errors from scanning printed documents."],
 ["Language identification", "Classifying a document's language, often with confidence scores."],
 ["Shingle", "An overlapping n-gram used to compare documents."],
 ["Jaccard similarity", "Intersection over union of two sets."],
 ["MinHash", "Signatures whose matches estimate Jaccard similarity."],
 ["LSH", "Locality-sensitive hashing: bucketing similar items together."],
 ["Byte-pair encoding (BPE)", "Merging frequent adjacent pairs into tokens."],
 ["Special tokens", "Reserved tokens for padding, sequence boundaries and chat roles."],
 ["Vocabulary size", "Number of distinct tokens a tokenizer knows."],
 ["Fertility", "Tokens per word."],
 ["Compression ratio", "Bytes of text per token."],
 ["Embedding table", "A learned matrix with one vector per token ID."]
]
};
