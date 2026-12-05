window.TEACH = {
h1: "\"How would you prepare training data for a domain model?\" Most candidates say \"clean it\". The strong answer names the filters, explains MinHash dedup, and justifies the vocabulary size with a number.",
lead: "I'd teach Session 2 as <b>a ladder from scraped text to token shards ready for training</b>. Each rung removes a kind of waste: junk lines, other languages, repeated text, near-duplicate documents, and finally an oversized vocabulary.",
memo: {h4: "The questions to memorize", html: "What did each <b>filter</b> drop, and why?<br>How do you find <b>near-duplicates</b> without comparing every pair?<br>What share of parameters goes to <b>embeddings</b>?", note: "Clean, dedupe, then size the vocabulary."},
meters: ["Data quality", "Pipeline effort"],
nextLabel: "Next step →",
chips: [["RAW", "Raw dump"], ["STRUCT", "Strip structure"], ["LINES", "Line filters"], ["LANG", "Language ID"], ["REP", "Repetition filter"], ["DEDUP", "MinHash + LSH"], ["BPE", "BPE tokenizer"], ["SHARDS", "uint16 shards"]],
ladder: [
 {name: "Raw dump", add: ["RAW"], q: 5, c: 2, complaint: "Model learns page numbers and disclaimers.", why: "No cleaning.", fix: "Stream text columns.", cost: "Low.", measure: "Raw tokens."},
 {name: "Strip structure", add: ["STRUCT"], q: 20, c: 8, complaint: "Headers and footers gone; OCR junk remains.", why: "Line-level noise.", fix: "Regex for headers, footers, TOCs, page numbers.", cost: "Regex work.", measure: "Lines removed."},
 {name: "Line filters", add: ["LINES"], q: 35, c: 12, complaint: "Junk lines gone; some non-English documents.", why: "No language filter.", fix: "Symbol ratio, min length, whitespace fixes.", cost: "CPU.", measure: "Drops per reason."},
 {name: "Language ID", add: ["LANG"], q: 45, c: 14, complaint: "English only; boilerplate-heavy docs remain.", why: "Repetition inside documents.", fix: "ASCII hint + classifier with confidence.", cost: "CPU.", measure: "Docs dropped."},
 {name: "Repetition filter", add: ["REP"], q: 55, c: 16, complaint: "Repetitive docs gone; copies across docs remain.", why: "Cross-document duplicates.", fix: "Drop docs where top 4-grams cover too much.", cost: "CPU.", measure: "Docs dropped."},
 {name: "MinHash + LSH", add: ["DEDUP"], q: 72, c: 26, complaint: "Near-duplicates removed in hours, not years.", why: "Ready to tokenise.", fix: "Shingles → MinHash → bands → buckets → threshold.", cost: "CPU + memory.", measure: "Duplicate clusters removed."},
 {name: "BPE tokenizer", add: ["BPE"], q: 86, c: 30, complaint: "16K vocabulary, fertility ~1.4, legal words as single tokens.", why: "Text not yet in shards.", fix: "Byte-level BPE on a clean sample; special tokens.", cost: "CPU.", measure: "Fertility, compression."},
 {name: "uint16 shards", add: ["SHARDS"], q: 94, c: 32, complaint: "Compact train/val shards ready for GPUs.", why: "Where you land.", fix: "Tokenise to 16-bit IDs; 99/1 split.", cost: "CPU.", measure: "Shard sizes, token counts."}
],
principles: {h2: "Five rules for data and tokenizers", items: [
 ["Log every filter", "Know how many lines and docs each rule removed."],
 ["Dedupe near-copies, not just exact ones", "MinHash + LSH makes it affordable."],
 ["Keep some general text", "Web text keeps English fluent in a domain model."],
 ["Size the vocab to the model", "Embeddings ~10% of parameters is a sensible target for small models."],
 ["Measure the tokenizer", "Fertility and compression on your own domain text."]
]},
extra: [{id: "audit", nav: "Pipeline audit", part: "What a good data-pipeline report shows", h2: "One table per run",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Per source</h4><p>Raw docs, kept docs, clean tokens, share of final mix.</p></div><div class="card"><h4>Per filter</h4><p>Lines/docs dropped by length, symbols, language, OCR, repetition, PII.</p></div><div class="card"><h4>Dedup</h4><p>Clusters found, docs removed, threshold used.</p></div><div class="card good"><h4>Tokenizer</h4><p>Vocab size, fertility and compression on held-out domain text, embedding share.</p></div></div>`}],
chooser: {h2: "Which cleaning steps matter most for your data?", lead: "Tick what describes your sources.", qs: [
 ["scan", "Scanned or OCR'd documents", false], ["web", "Scraped web pages", false], ["multi", "Mixed languages", false], ["boiler", "Many documents share templates or disclaimers", true], ["copies", "Same content republished in many places", false]],
 rec: a => { const c = [], w = [];
  if (a.scan) { c.push("OCR noise + line filters"); w.push("Fix spacing, drop symbol-heavy fragments."); }
  if (a.web) { c.push("Structure stripping"); w.push("Menus, footers, cookie banners."); }
  if (a.multi) { c.push("Language ID"); w.push("Classifier with confidence threshold."); }
  if (a.boiler) { c.push("Repetition filter + boilerplate removal"); w.push("n-gram coverage and regex."); }
  if (a.copies) { c.push("MinHash + LSH dedup"); w.push("Near-duplicates across documents."); }
  c.push("Log every drop"); return {chips: c, why: w}; }},
calc: {h2: "How many tokens is my corpus?", lead: "Rough rules: 1 token ≈ 4 bytes; 1 page ≈ 3 KB ≈ 700 tokens.", fields: [
 {id: "gb", label: "Clean text size (GB)", min: 0.1, max: 100, step: 0.1, value: 9},
 {id: "f", label: "Fertility (tokens per word)", min: 1, max: 3, step: 0.05, value: 1.35},
 {id: "p", label: "Model parameters (millions)", min: 10, max: 3000, step: 5, value: 125}],
 compute: v => { const words = v.gb * 1e9 / 5.5, tokens = words * v.f, ratio = tokens / (v.p * 1e6);
  return {rows: [["Approx. tokens", Math.min(1, tokens / 2e10), "o", (tokens / 1e9).toFixed(2) + "B"], ["Tokens per parameter", Math.min(1, ratio / 100), "", ratio.toFixed(0)]],
   msg: `About <b>${(tokens / 1e9).toFixed(2)}B tokens</b> (~${(words / 1e9).toFixed(2)}B words). That's <b>${ratio.toFixed(0)} tokens per parameter</b>; ~20 is the compute-optimal rule of thumb, and small models often train longer (more epochs).`}; }},
debug: {h2: "When data or tokenizer problems show up", rows: [
 ["Model outputs page numbers and headers", "Structure noise not removed", "Regex and line filters"],
 ["Model repeats disclaimers", "Boilerplate and repetition", "n-gram repetition filter; remove templates"],
 ["Validation loss suspiciously low", "Near-duplicates across splits", "MinHash dedup before splitting"],
 ["Strange characters in output", "OCR noise, non-English", "OCR fixes, language ID"],
 ["Domain words split into many tokens", "Tokenizer trained on general text", "Train BPE on your domain corpus"],
 ["Embedding table dominates parameters", "Vocabulary too large", "Smaller vocab (e.g. 16K)"],
 ["Dedup takes forever", "Comparing all pairs", "LSH bucketing"]]},
roles: [
 {own: ["Data pipelines for training", "Tokenizer choice"], ask: ["\"How would you clean a domain corpus?\"", "\"How does BPE work?\""], build: ["A cleaning + MinHash dedup pipeline with a drop report"], deep: "Ladder, BPE demo, debug table."},
 {own: ["Data sourcing and licensing", "Mix decisions"], ask: ["\"How much data do we need?\""], build: ["A data plan: sources, mix, token counts"], deep: "Calculator, audit cards."},
 {own: ["Large-scale data processing"], ask: ["\"How do you dedupe billions of documents?\""], build: ["Distributed MinHash LSH job"], deep: "Dedup steps."}
],
beyond: {h2: "What I'd add", items: [
 ["Decontamination", "Remove eval-set text from training data."],
 ["Quality classifiers", "Score documents for educational value (as FineWeb-Edu does)."],
 ["Exact dedup too", "Hash-based exact dedup is cheap; do it first."],
 ["Tokenizer on target text", "Measure fertility on the exact domain you'll serve."],
 ["Data cards", "Document sources, licences and filters."]
]},
script: {h2: "30 minutes: \"Prepare the training data for a legal-domain model.\"", lead: "A data-engineering interview built on Session 2.", tl: [
 ["0–4", "Sources", "Case law, filings, some general text; licences; streaming."],
 ["4–12", "Cleaning", "Documents defined; structure, OCR, line, language, repetition, PII filters; logging."],
 ["12–20", "Dedup", "Shingles, MinHash, LSH bands and buckets, threshold; before the split."],
 ["20–26", "Tokenizer", "Byte-level BPE on a clean sample; vocab sized to model; special tokens; fertility."],
 ["26–30", "Output", "uint16 shards, train/val split, token counts and mix report."]],
 good: ["\"Every filter is logged.\"", "\"MinHash estimates Jaccard; LSH avoids all-pairs.\"", "\"16K vocab keeps embeddings ~10%.\"", "\"Fertility on domain text.\"", "\"Dedup before splitting.\""],
 bad: ["\"Remove duplicates with a set.\"", "No language filter.", "Copying GPT-2's vocab for a tiny model.", "No numbers.", "Splitting before dedup."]},
homework: {h2: "This week: build a mini data pipeline", weeks: [
 ["Day 1 · Explore", "Stream 1,000 documents from a Hugging Face dataset; inspect columns and noise."],
 ["Day 2 · Clean", "Implement 4 filters; print drops per reason."],
 ["Day 3 · Dedup", "MinHash + LSH with datasketch; report clusters."],
 ["Day 4 · Tokenize", "Train BPE at 8K and 32K; compare fertility."]],
 show: ["Drop report.", "Dedup clusters.", "Fertility comparison."],
 why: "Data engineering for LLMs is a practical skill many AI engineers lack."},
drills: {h2: "Quick-fire questions", practise: ["Name the filter.", "Explain the algorithm.", "Do the arithmetic."], items: [
 ["Two docs match on 75 of 100 MinHashes.", "Estimated Jaccard ≈ 0.75."],
 ["Embedding share: 50K vocab, 768 dims, 125M model?", "~39M ≈ 31%."],
 ["Why 16-bit token storage?", "Vocab ≤ 65,536 fits in uint16, halving shard size."],
 ["Fertility 8 for one word means?", "Tokenizer far too small; word split into characters."],
 ["Model emits \"Page 12 of 40\".", "Strip page numbers and headers."],
 ["BPE first merge in \"newest ×3, widest ×2\"?", "e+s or s+t (highest count pair)."],
 ["How big is 1 GB of text in tokens?", "~250M tokens."]]},
capstone: {h2: "Lesson 02 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Cleaning pipeline with drop report.</li><li>MinHash dedup.</li><li>BPE tokenizer with fertility check.</li><li>uint16 shards.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../03-Pretraining-a-125M-SLM/index.html">Lesson 03: pretraining a 125M model</a>.</p></div></div>`}
};
