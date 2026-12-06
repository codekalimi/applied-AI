window.NOTES = {
brand: "Lesson 02 · Tokenization and byte pair encoding",
footer: "Lesson 2 of LLMs from Scratch. Covers Maths course lectures 5–8 (encoding category labels, the tokenization vocabulary, encoding tokens, a practical tokenization example with DistilBERT) and Build course videos U02M01 (Python and tensor prerequisites), U02M02 (tokenizing text), U02M03 (tokens to token IDs), U02M04 (special context tokens) and U02M05 (byte pair encoding). Token IDs for BERT words are the ones shown in the lectures; the BPE trainer is a simplified demo written for this site.",
hero: {
 h1: "A model can't read letters. Tokenization chops text into pieces from a fixed vocabulary and gives each piece a number, and how you chop decides cost, context length and what the model can even see.",
 lead: "The Build course writes a tokenizer from nothing: <b>split with a regex</b>, <b>build a vocabulary</b>, <b>encode and decode</b>, add <b>special tokens</b>, then switch to GPT-2's <b>byte pair encoding</b> through <code>tiktoken</code>. The Maths course does the same job for DistilBERT: <b>WordPiece</b> sub-words, <b>[CLS] and [SEP]</b>, <b>padding, truncation and attention masks</b>, plus turning category names into class numbers. Both end at the same place: <b>a list of integers</b> ready for the embedding layer in Lesson 03.",
 three: "First split text into tokens; then map each unique token to an integer through a vocabulary; then handle what the vocabulary doesn't contain. Word-level vocabularies fail on unseen words, so modern tokenizers learn sub-word pieces (BPE for GPT, WordPiece for BERT) that can spell any word from smaller known parts, falling back to single characters or bytes. Special tokens mark document boundaries, sequence starts and padding, and an attention mask tells the model which positions are real.",
 stations: [["labels", "Labels to numbers", "Class IDs"], ["split", "Splitting text", "Regex tokens"], ["vocab", "Vocabulary", "Encode + decode"], ["special", "Special tokens", "unk, endoftext"], ["bpe", "Byte pair encoding", "Sub-words that never fail", 1], ["wordpiece", "WordPiece (BERT)", "## pieces, 30,522"], ["bertin", "BERT inputs", "CLS, pad, mask"], ["tensors", "Tensor toolkit", "shape, dtype, device"], ["slips", "Lecture notes", "Corrections"]]
},
sections: [
{id: "labels", nav: "Labels", part: "Labels to numbers (Maths lecture 5)", h2: "Targets need numbers too: each category name becomes a class ID",
 html: `<div class="two"><div>
 <ul class="clean"><li>The news dataset has a title and a category (business, science, entertainment, health). The model must predict a <b>number</b>, so each category gets a class ID.</li><li>The lecture builds the mapping as it goes: the first new category gets ID 0, the next new one ID 1, and so on, using the dictionary's current length.</li><li>The data was sorted by category, so the first rows are all business and the last all health. The training set is shuffled later.</li></ul>
 <pre><code>encode_dict = {}

def encode_cat(x):
    if x not in encode_dict:
        encode_dict[x] = len(encode_dict)   # next free ID
    return encode_dict[x]

df["ENCODE_CAT"] = df["CATEGORY"].apply(lambda x: encode_cat(x))
# business→0, science→1, entertainment→2, health→3</code></pre>
 </div><div>
 <div class="analogy"><h4>Analogy: railway platform numbers</h4><p>Passengers don't care that "Platform 3" is a number, but the station's systems do. Category names stay readable for you; the model only sees 0, 1, 2, 3.</p></div>
 <div class="card"><h4>Order doesn't mean size</h4><p>Class 3 isn't "more" than class 1. The output layer has one score per class and the loss compares those scores with the true ID (Lesson 10). Keep the dictionary: you need it to turn predictions back into names.</p></div></div></div>`},
{id: "split", nav: "Split", part: "Splitting text (Build U02M02)", h2: "Step one: break raw text into tokens; a regex is enough to see the idea",
 html: `<div class="two"><div>
 <ul class="clean"><li>The training text is <b>The Verdict</b>, a public-domain short story by Edith Wharton: <b>20,479 characters</b>. Small on purpose, so training later runs on a laptop.</li><li>Splitting only on spaces leaves punctuation stuck to words ("Hello,"). A better regex splits out punctuation and symbols like <code>--</code> as their own tokens.</li><li>After stripping empty strings and whitespace, the story becomes <b>4,690 tokens</b>.</li></ul>
 <pre><code>import re
with open("the-verdict.txt", "r", encoding="utf-8") as f:
    raw_text = f.read()
print(len(raw_text))            # 20479

preprocessed = re.split(r'([,.:;?_!"()\\']|--|\\s)', raw_text)
preprocessed = [t.strip() for t in preprocessed if t.strip()]
print(len(preprocessed))        # 4690</code></pre>
 </div><div>
 <div class="card"><h4>Should spaces be tokens?</h4><p>Raschka strips them to keep the vocabulary small. That loses formatting. GPT-2's real tokenizer keeps the space as part of the next token (<code>" world"</code>), which matters for code and poetry. Tokenizers are design choices, not one right answer.</p></div>
 <div class="say"><h4>Raschka's tip</h4><p>Regular expressions are his "weak spot" too; he lets ChatGPT draft them. The regex is only a warm-up: real GPT models use byte pair encoding.</p></div></div></div>`},
{id: "vocab", nav: "Vocabulary", part: "Tokens to token IDs (Build U02M03)", h2: "A vocabulary maps each unique token to an integer; encode uses it forwards, decode backwards",
 html: `<div class="two"><div>
 <ul class="clean"><li>Remove duplicates with <code>set()</code> and sort: The Verdict has <b>1,130 unique tokens</b>, so the vocabulary size is 1,130.</li><li>Enumerate the sorted list: each token gets an ID. Keep the reverse map too (ID → token) for decoding.</li><li>A round trip <code>decode(encode(text))</code> gives the text back, apart from small spacing differences around punctuation.</li></ul>
 <pre><code>all_words = sorted(set(preprocessed))
vocab = {tok: i for i, tok in enumerate(all_words)}   # 1130 entries

class SimpleTokenizerV1:
    def __init__(self, vocab):
        self.str_to_int = vocab
        self.int_to_str = {i: s for s, i in vocab.items()}
    def encode(self, text):
        toks = re.split(r'([,.:;?_!"()\\']|--|\\s)', text)
        toks = [t.strip() for t in toks if t.strip()]
        return [self.str_to_int[t] for t in toks]
    def decode(self, ids):
        text = " ".join(self.int_to_str[i] for i in ids)
        return re.sub(r'\\s+([,.?!"()\\'])', r'\\1', text)  # no space before punctuation</code></pre>
 </div><div data-w="simple"></div></div>`},
{id: "special", nav: "Special tokens", part: "Special context tokens (Build U02M04)", h2: "Add tokens the text doesn't contain: one for unknown words, one for document boundaries",
 html: `<div class="two"><div>
 <ul class="clean"><li>Encoding <code>"Hello, do you like tea?"</code> crashes with <code>KeyError: 'Hello'</code>: the story never uses "Hello". A tiny training text has tiny coverage.</li><li>Fix in V2: extend the vocabulary with <code>&lt;|unk|&gt;</code> and <code>&lt;|endoftext|&gt;</code> (1,130 → <b>1,132</b>) and map anything unknown to <code>&lt;|unk|&gt;</code>.</li><li><code>&lt;|endoftext|&gt;</code> separates documents when many are joined into one training stream, so the model learns where one text stops and an unrelated one begins.</li></ul>
 <pre><code>all_tokens = sorted(set(preprocessed))
all_tokens.extend(["&lt;|endoftext|&gt;", "&lt;|unk|&gt;"])
vocab = {tok: i for i, tok in enumerate(all_tokens)}   # 1132

# in SimpleTokenizerV2.encode:
toks = [t if t in self.str_to_int else "&lt;|unk|&gt;" for t in toks]</code></pre>
 </div><div>
 <div class="card bad"><h4>Why &lt;|unk|&gt; is a poor fix</h4><p>Every unknown word becomes the <b>same</b> ID. "Hello" and "Palace" look identical to the model; names, product codes and new slang vanish. Decoding can't recover them either. Byte pair encoding removes the need for &lt;|unk|&gt; entirely.</p></div>
 <div class="card"><h4>Other special tokens you'll meet</h4><p>BERT: [CLS], [SEP], [PAD], [MASK], [UNK]. Chat models: role markers such as <code>&lt;|im_start|&gt;</code> or <code>&lt;|start_header_id|&gt;</code>. GPT-2 itself only uses <code>&lt;|endoftext|&gt;</code>, also as padding later in the course.</p></div></div></div>`},
{id: "bpe", nav: "BPE", part: "Byte pair encoding (Build U02M05)", h2: "BPE learns sub-word pieces by repeatedly merging the most frequent pair, so any word can be spelled",
 html: `<div class="two"><div data-w="bpe"></div>
 <div><ul class="clean"><li><b>Training</b>: start with single characters (GPT-2 actually starts from the 256 possible <b>bytes</b>). Count every adjacent pair, merge the most frequent into a new token, repeat until the vocabulary reaches its target size.</li><li><b>Encoding</b>: apply the learned merges in order. Common words become one token; rare words split into known pieces; random strings fall back to single bytes. It <b>never fails</b> and never needs &lt;|unk|&gt;.</li><li>Used by GPT-2, 3, 4 and Llama 3 (the algorithm is about 30 years old; it began as a compression method).</li><li>Cost: unusual words take many tokens, so they use more context and cost more.</li></ul></div></div>
 <div class="two" style="margin-top:14px"><div><pre><code>import tiktoken            # OpenAI's BPE, core in Rust
tok = tiktoken.get_encoding("gpt2")

ids = tok.encode("Hello, do you like tea? &lt;|endoftext|&gt; In the sunlit terraces",
                 allowed_special={"&lt;|endoftext|&gt;"})
print(ids)              # ... 50256 ...
print(tok.decode(ids))  # original text back
print(tok.n_vocab)      # 50257 (IDs 0 to 50256)</code></pre></div>
 <div><div class="card"><h4>The allowed_special gotcha</h4><p><code>tiktoken</code> raises an error if the text contains <code>&lt;|endoftext|&gt;</code> unless you allow it. That's a safety feature: it stops user-typed text from injecting a real control token.</p></div>
 <div class="analogy"><h4>Analogy: SMS shorthand</h4><p>People write "gr8", "tmrw", "pls": frequent letter groups get their own short form. A new word with no shorthand is still spelled out letter by letter. BPE builds exactly this kind of shorthand list from data.</p></div></div></div>`},
{id: "wordpiece", nav: "WordPiece", part: "BERT's vocabulary (Maths lecture 6)", h2: "DistilBERT uses WordPiece: 30,522 English words and pieces, with ## marking a continuation",
 html: `<div class="two"><div>
 <ul class="clean"><li>The Maths course fine-tunes <b>DistilBERT</b>, a smaller, distilled BERT; for headline classification it reaches about 99% accuracy, so full BERT isn't needed.</li><li>Its tokenizer is <b>WordPiece</b>, with a fixed vocabulary of <b>30,522</b> tokens learned from English Wikipedia and books. Like BPE, it starts from characters and merges into sub-words.</li><li>A piece that continues a word is written with <code>##</code>: "unhappiness" could become <code>un</code> + <code>##happiness</code>. Common words such as "display" stay whole instead of splitting into "dis" + "play".</li><li><b>The vocabulary never changes when you fine-tune.</b> [CLS] is always 101, [SEP] 102, "this" 2023, "is" 2003. What fine-tuning changes is the <b>embedding matrix</b> those IDs look up (Lesson 03).</li><li>Multilingual BERT (mBERT) needs <b>119,547</b> tokens to cover many languages; a bigger vocabulary means a bigger embedding table and model.</li></ul>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Tokenizer</th><th>Used by</th><th>Vocabulary</th><th>Unknown words</th></tr></thead><tbody>
 <tr><td data-l="Tokenizer"><b>Word-level (V2)</b></td><td data-l="Used by">Build course warm-up</td><td data-l="Vocabulary">1,132</td><td data-l="Unknown">&lt;|unk|&gt;</td></tr>
 <tr><td data-l="Tokenizer"><b>WordPiece</b></td><td data-l="Used by">BERT, DistilBERT</td><td data-l="Vocabulary">30,522</td><td data-l="Unknown">## pieces, rarely [UNK]</td></tr>
 <tr><td data-l="Tokenizer"><b>Byte-level BPE</b></td><td data-l="Used by">GPT-2, GPT-4, Llama 3</td><td data-l="Vocabulary">50,257 (GPT-2); ~100k–200k newer</td><td data-l="Unknown">Falls back to bytes, never fails</td></tr>
 <tr><td data-l="Tokenizer"><b>SentencePiece</b></td><td data-l="Used by">T5, Llama 2, many multilingual models</td><td data-l="Vocabulary">32k–256k</td><td data-l="Unknown">Unigram or BPE on raw text</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>Why this matters for Indian languages</h4><p>English-heavy vocabularies split Hindi or Tamil into many more tokens per word, so the same message costs more and fills the context faster. Newer models with larger, multilingual vocabularies reduce this.</p></div></div></div>`},
{id: "bertin", nav: "BERT inputs", part: "What BERT actually receives (Maths lectures 7–8)", h2: "Token IDs plus an attention mask, padded or cut to one fixed length",
 html: `<div class="two"><div data-w="bert"></div>
 <div><ul class="clean"><li><b>[CLS]</b> (101) starts every input; its final vector is used as the summary for classification. <b>[SEP]</b> (102) ends a sentence or separates two.</li><li><b>Padding</b> fills short inputs with 0 up to <code>max_length</code> (20 in the course, enough for headlines) so a batch forms one rectangular tensor. <b>Truncation</b> cuts longer inputs.</li><li><b>Attention mask</b>: 1 for real tokens, 0 for padding, so attention ignores padding.</li><li><b>Token type IDs</b>: 0 for sentence A, 1 for sentence B (padding also shows 0). Not needed for single headlines.</li></ul>
 <pre><code>from transformers import DistilBertTokenizer
tok = DistilBertTokenizer.from_pretrained("distilbert-base-uncased")
inputs = tok.encode_plus("I love soccer and mixed martial arts",
    add_special_tokens=True, max_length=20, padding="max_length",
    truncation=True, return_token_type_ids=True,
    return_attention_mask=True)
inputs["input_ids"]       # [101, 1045, 2293, ..., 102, 0, 0, ...]
inputs["attention_mask"]  # [1, 1, 1, ..., 1, 0, 0, ...]</code></pre></div></div>
 <div data-w="quiz" style="margin-top:14px"></div>`},
{id: "tensors", nav: "Tensors", part: "Python and tensor toolkit (Build U02M01)", h2: "The prerequisites video: Python basics, vectors, then the PyTorch tensor operations you'll use daily",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Python</b>: strings, lists, tuples, dictionaries, if/else, for and while loops, functions, <b>generators</b> (yield items one at a time so big datasets don't fill memory), and classes.</li><li><b>Vectors</b>: any data (a location, an image, a word's meaning) becomes a list of numbers; NumPy helpers like <code>np.zeros</code> create them.</li><li><b>Tensors</b>: create from lists with <code>torch.tensor</code>; inspect <code>.shape</code>, <code>.dtype</code>, <code>.device</code>; get a Python number with <code>.item()</code>.</li><li>Index and slice with colons per axis, filter with boolean masks, reshape with <code>.view(-1)</code> (flatten) or <code>.reshape</code>, transpose with <code>.T</code>.</li></ul>
 </div><div>
 <pre><code>t = torch.tensor([[1., 2., 3.], [4., 5., 6.]])
t.shape, t.dtype, t.device   # (2, 3), float32, cpu
t[:, 1]                      # column 1 → tensor([2., 5.])
t[t > 3]                     # boolean mask → tensor([4., 5., 6.])
t.view(-1)                   # flatten → 6 values
t.T.shape                    # (3, 2)
t.sum().item()               # 21.0 as a Python float</code></pre>
 <div class="card bad" style="margin-top:14px"><h4>Never mix devices</h4><p>A CPU tensor plus a GPU tensor raises an error. Move both with <code>.to(device)</code>. Shape mismatches are the other daily error: transpose or add a dimension (<code>unsqueeze</code>) to line them up.</p></div></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Corrections and context", h2: "What the lectures say loosely, said precisely",
 html: `<div class="grid2"><div class="card"><h4>"50,256 entries"</h4><p>The Build video says the GPT-2 vocabulary has 50,256 entries because <code>&lt;|endoftext|&gt;</code> is ID 50256. IDs start at 0, so there are <b>50,257</b> tokens.</p></div>
 <div class="card"><h4>"30,522" vs "32,000"</h4><p>The Maths lecture uses both numbers. DistilBERT's vocabulary is <b>30,522</b>. IDs run from 0 ([PAD]) to 30,521, not "1 to 30,522".</p></div>
 <div class="card"><h4>WordPiece vs BPE merges</h4><p>The lecture describes WordPiece as merging the most frequent pairs, which is exactly BPE. WordPiece picks the merge that most increases the likelihood of the training data (roughly: pair count relative to how common each part is). The outcome is similar: a sub-word vocabulary.</p></div>
 <div class="card"><h4>Why padding</h4><p>The lecture links padding to faster convergence. Its real job is making every sequence in a batch the same length so they stack into one tensor; the attention mask then hides the padding.</p></div>
 <div class="card"><h4>"Embedding is a dot product"</h4><p>An embedding lookup is the same as multiplying a one-hot vector by the embedding matrix, so the lecture's phrasing is fair; in code it's a fast row lookup. Lesson 03 shows both.</p></div>
 <div class="card"><h4>Model name</h4><p>Spoken as "distilbert based on case"; the checkpoint is <code>distilbert-base-uncased</code> (lower-cases text, so "I" becomes "i", ID 1045).</p></div></div>`}
],
widgets: {
 simple: {type: "custom", render: el => {
  el.classList.add("demo");
  const train = "I HAD always thought Jack Gisburn rather a cheap genius -- though a good fellow enough -- so it was no great surprise to me to hear that , in the height of his glory , he had dropped his painting .";
  el.innerHTML = `<h4>Simple tokenizer V1 vs V2</h4><p style="margin:0 0 6px;font-size:14px">Vocabulary built from one sentence of The Verdict. Type text to encode.</p>
  <label class="field"><span>Text to encode</span><input type="text" id="tx" value="Hello, Jack had a good painting." style="width:100%"></label>
  <label class="field"><span><input type="checkbox" id="v2" checked> V2: map unknown words to &lt;|unk|&gt;</span></label><div id="o"></div>`;
  const split = s => s.split(/([,.:;?_!"()']|--|\s)/).map(t => t.trim()).filter(Boolean);
  const words = [...new Set(split(train))].sort(), V = Object.fromEntries(words.map((w, i) => [w, i]));
  const draw = () => { const v2 = el.querySelector("#v2").checked, toks = split(el.querySelector("#tx").value);
   const n = words.length, unk = n + 1, miss = toks.filter(t => !(t in V));
   if (!v2 && miss.length) { el.querySelector("#o").innerHTML = `<div class="formula">KeyError: '${miss[0].replace(/</g, "&lt;")}'</div><p style="font-size:14px;margin:4px 0 0">V1 crashes on any token not in its ${n}-token vocabulary.</p>`; return; }
   el.querySelector("#o").innerHTML = `<div class="toks">${toks.map(t => t in V ? `<span><b>${V[t]}</b>${t.replace(/</g, "&lt;")}</span>` : `<span class="o"><b>${unk}</b>&lt;|unk|&gt;</span>`).join("")}</div><p style="font-size:14px;margin:4px 0 0">Vocabulary: ${n} words${v2 ? " + &lt;|endoftext|&gt; (" + n + ") + &lt;|unk|&gt; (" + unk + ")" : ""}. ${miss.length ? miss.length + " unknown token(s) all became the same ID " + unk + ": the model can't tell them apart." : "Every token was in the vocabulary."}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 bpe: {type: "custom", render: el => {
  el.classList.add("demo");
  const corpus = {"low": 5, "lower": 2, "newest": 6, "widest": 3};
  el.innerHTML = `<h4>Train BPE one merge at a time</h4><p style="margin:0 0 6px;font-size:14px">Word counts: low ×5, lower ×2, newest ×6, widest ×3. Each step merges the most frequent adjacent pair. (_ marks a word's end.)</p><div id="w"></div><div id="pairs" class="ctx" style="margin-top:8px"></div><p id="m" style="font-size:14px;margin:8px 0"></p><p style="margin:0"><button class="btn" id="go">Merge top pair</button> <button class="btn ghost" id="rs">Reset</button></p>`;
  let W, merges;
  const reset = () => { W = Object.entries(corpus).map(([w, c]) => [[...w, "_"], c]); merges = []; draw(); };
  const count = () => { const P = {}; W.forEach(([s, c]) => { for (let i = 0; i < s.length - 1; i++) { const k = s[i] + "|" + s[i + 1]; P[k] = (P[k] || 0) + c; } }); return Object.entries(P).sort((a, b) => b[1] - a[1]); };
  const draw = () => { const P = count();
   el.querySelector("#w").innerHTML = W.map(([s, c]) => `<div class="toks">${s.map(t => `<span class="${t.length > 1 ? "o" : ""}">${t}</span>`).join("")}<span style="border:0;background:none">×${c}</span></div>`).join("");
   el.querySelector("#pairs").innerHTML = P.slice(0, 4).map(([k, n], i) => `<div class="ctxrow"><span>${k.replace("|", " + ")}</span><div class="t"><i class="${i ? "" : "o"}" style="width:${n / P[0][1] * 100}%"></i></div><span class="v">${n}</span></div>`).join("");
   el.querySelector("#m").innerHTML = merges.length ? `Merges learned (in order): <b>${merges.join(", ")}</b>. Vocabulary = single characters + ${merges.length} merged tokens.` : "No merges yet: every word is spelled with single characters.";
   el.querySelector("#go").disabled = !P.length; };
  el.querySelector("#go").onclick = () => { const P = count(); if (!P.length) return; const [a, b] = P[0][0].split("|");
   W = W.map(([s, c]) => { const o = []; for (let i = 0; i < s.length; i++) { if (i < s.length - 1 && s[i] === a && s[i + 1] === b) { o.push(a + b); i++; } else o.push(s[i]); } return [o, c]; }); merges.push(a + b); draw(); };
  el.querySelector("#rs").onclick = reset; reset(); }},
 bert: {type: "custom", render: el => {
  el.classList.add("demo");
  const ID = {"[CLS]": 101, "[SEP]": 102, "i": 1045, "love": 2293, "dogs": 6077, ".": 1012, "are": 2024, "great": 2307};
  el.innerHTML = `<h4>Build BERT inputs</h4>
  <label class="field"><span>Input</span><select id="s"><option value="0">One sentence: "I love dogs."</option><option value="1">Two sentences: "I love dogs." + "Dogs are great."</option></select></label>
  <label class="field"><span>max_length: <b id="vl">12</b></span><input type="range" id="L" min="4" max="16" value="12"></label><div id="o" class="scrollx"></div><p id="n" style="font-size:14px;margin:6px 0 0"></p>`;
  const draw = () => { const two = el.querySelector("#s").value === "1", L = +el.querySelector("#L").value; el.querySelector("#vl").textContent = L;
   let t = ["[CLS]", "i", "love", "dogs", ".", "[SEP]"], tt = [0, 0, 0, 0, 0, 0];
   if (two) { t = t.concat(["dogs", "are", "great", ".", "[SEP]"]); tt = tt.concat([1, 1, 1, 1, 1]); }
   const real = t.length, cut = real > L; t = t.slice(0, L); tt = tt.slice(0, L); if (cut) t[L - 1] = "[SEP]";
   const pad = L - t.length, ids = t.map(x => ID[x]).concat(Array(pad).fill(0)), toks = t.concat(Array(pad).fill("[PAD]")), mask = t.map(() => 1).concat(Array(pad).fill(0)); tt = tt.concat(Array(pad).fill(0));
   const row = (h, a, f) => `<tr><th>${h}</th>${a.map((v, i) => `<td class="${f && f(i) ? "hl" : ""}">${v}</td>`).join("")}</tr>`;
   el.querySelector("#o").innerHTML = `<table class="mat">${row("token", toks)}${row("input_ids", ids, i => toks[i] === "[CLS]" || toks[i] === "[SEP]")}${row("attention_mask", mask)}${row("token_type_ids", tt)}</table>`;
   el.querySelector("#n").innerHTML = cut ? `<b>Truncated:</b> ${real} tokens didn't fit in ${L}; the tokenizer cuts and keeps a final [SEP].` : `${real} real tokens + ${pad} padding. The mask hides padding; token type IDs mark sentence B with 1 (padding also shows 0).`; };
  el.querySelectorAll("input,select").forEach(i => i.addEventListener("input", draw)); draw(); }},
 quiz: {type: "quiz", title: "Tokenization check", items: [
  ["Why does SimpleTokenizerV1 crash on \"Hello\"?", ["Regex bug", "\"Hello\" isn't in its vocabulary", "Capital letters aren't allowed"], 1, "Its vocabulary is only the 1,130 tokens in The Verdict. V2 maps unknowns to <|unk|>; BPE avoids the problem."],
  ["What does BPE do with a random string like \"xqzv\"?", ["Returns <|unk|>", "Raises an error", "Splits it into smaller known pieces, down to single bytes"], 2, "Byte-level BPE can always fall back to bytes, so it never fails."],
  ["What changes when you fine-tune DistilBERT on your data?", ["The vocabulary", "The embedding matrix and other weights", "The [CLS] ID"], 1, "Token IDs are fixed; the vectors they look up are trained."],
  ["Why the attention mask?", ["To mark sentence A vs B", "To stop attention using padding positions", "To speed up tokenization"], 1, "1 = real token, 0 = padding. Token type IDs mark sentence A vs B."],
  ["How many tokens are in GPT-2's vocabulary?", ["50,256", "50,257", "30,522"], 1, "IDs 0 to 50256; <|endoftext|> is the last one."]]}
},
oneline: "Tokenization turns text into integers: split text into tokens (a regex for the warm-up), build a vocabulary of unique tokens (1,130 for The Verdict), encode and decode with it, add special tokens like <|unk|> and <|endoftext|>, and then use sub-word tokenizers that never fail on unseen words: byte-level BPE (GPT-2, 50,257 tokens via tiktoken) or WordPiece (BERT/DistilBERT, 30,522 tokens with ## continuations); BERT inputs add [CLS]/[SEP], padding or truncation to a fixed length, and an attention mask, while category labels are mapped to class IDs; token IDs stay fixed during fine-tuning while their embeddings are trained.",
qa: [
 ["Why tokenize at all?", "Models work on numbers; tokenization maps text to integer IDs from a fixed vocabulary.", ""],
 ["What is a vocabulary?", "A mapping from every token the tokenizer knows to a unique integer ID.", ""],
 ["Why is word-level tokenization a problem?", "Unseen words can't be encoded (KeyError or <|unk|>), and the vocabulary grows huge.", ""],
 ["What does <|endoftext|> do?", "Marks the boundary between documents joined into one training stream; GPT-2 ID 50256.", ""],
 ["How does BPE training work?", "Start from bytes/characters, repeatedly merge the most frequent adjacent pair into a new token until the target vocabulary size.", ""],
 ["Why does BPE never need an unknown token?", "Any string can be broken into smaller known pieces, down to single bytes.", ""],
 ["What is WordPiece?", "BERT's sub-word tokenizer; continuation pieces start with ##; vocabulary 30,522 for BERT/DistilBERT.", ""],
 ["What are [CLS] and [SEP]?", "BERT special tokens: [CLS] (101) starts the input and its output summarises it for classification; [SEP] (102) ends or separates sentences.", ""],
 ["What is an attention mask?", "1 for real tokens, 0 for padding, so attention ignores padding.", ""],
 ["What are token type IDs?", "Segment labels: 0 for the first sentence, 1 for the second.", ""],
 ["Does fine-tuning change the tokenizer?", "No; IDs stay fixed. The embedding matrix and other weights change.", ""],
 ["Why do Hindi texts often cost more tokens?", "English-heavy vocabularies split them into many small pieces.", ""]
],
gloss: [
 ["Tokenizer", "Turns text into token IDs and back."],
 ["Vocabulary", "All tokens a tokenizer knows, each with an ID."],
 ["Token ID", "The integer for one token."],
 ["Encode / decode", "Text → IDs / IDs → text."],
 ["<|unk|>", "Placeholder for words missing from a word-level vocabulary."],
 ["<|endoftext|>", "GPT-2's document-boundary token, ID 50256."],
 ["Byte pair encoding (BPE)", "Sub-word tokenizer built by merging frequent pairs."],
 ["tiktoken", "OpenAI's fast BPE tokenizer library."],
 ["WordPiece", "BERT's sub-word tokenizer; ## marks continuations."],
 ["[CLS]", "BERT's start token, used for classification."],
 ["[SEP]", "BERT's separator token."],
 ["Padding", "Filler tokens that make sequences equal length."],
 ["Truncation", "Cutting sequences longer than the maximum length."],
 ["Attention mask", "1 for real tokens, 0 for padding."],
 ["Token type IDs", "0/1 labels for sentence A and B."],
 ["Label encoding", "Mapping category names to class numbers."],
 ["DistilBERT", "A smaller BERT made by knowledge distillation."]
]
};
