window.NOTES = {
brand: "Lesson 03 · Embeddings and positional encoding",
footer: "Lesson 3 of LLMs from Scratch. Covers Maths course lectures 9–16 (DistilBERT vs BERT, embeddings in a continuous vector space, positional encodings parts 1–2, why sine and cosine, the nature of sine and cosine, visualising positional encodings, solving the equations) and Build course videos U02M06 (data sampling with a sliding window), U02M07 (creating token embeddings) and U02M08 (encoding word positions). The \"I am a robot\" embedding values for I, am and robot are the lecture's; the vector for \"a\" is made up for the widget.",
hero: {
 h1: "A token ID is just a row number. The embedding layer turns it into a vector of meaning, and a position vector is added so the model knows where in the sentence the token sits.",
 lead: "The Build course first turns the whole story into <b>training pairs with a sliding window</b> (input tokens and the same tokens shifted by one), then codes <b>token embeddings</b> and <b>learned position embeddings</b> with <code>nn.Embedding</code>, ending with a <b>(batch, tokens, 256)</b> tensor. The Maths course explains <b>what an embedding means</b> (wings, engine, sky), compares <b>BERT and DistilBERT</b>, and derives the original transformer's <b>sine and cosine positional encodings</b> by hand for \"I am a robot\".",
 three: "Next-token training labels come free: slide a window over the text and the target is the input shifted one token right. Each token ID selects a row from a learned embedding matrix, so similar words end up with similar vectors. Because attention looks at all tokens at once, word order must be injected: either fixed sine/cosine patterns of different frequencies (original transformer) or a learned position table (GPT-2, BERT), added element-wise to the token vectors.",
 stations: [["sampling", "Training pairs", "Sliding window"], ["embed", "What embeddings mean", "Wings, engine, sky"], ["lookup", "Embedding layer", "nn.Embedding = lookup"], ["distil", "BERT vs DistilBERT", "12 vs 6 layers"], ["whypos", "Why positions", "Parallel = orderless"], ["sinus", "Sine/cosine encoding", "The formula, by hand", 1], ["whysin", "Why sine and cosine", "Smooth, bounded, unique"], ["learned", "Learned positions", "GPT-2's way, and RoPE"], ["slips", "Lecture notes", "Corrections"]]
},
sections: [
{id: "sampling", nav: "Sampling", part: "Data sampling with a sliding window (Build U02M06)", h2: "Next-token training needs no human labels: the target is the input shifted one token right",
 html: `<div class="two"><div data-w="win"></div>
 <div><ul class="clean"><li>BPE-encoding The Verdict gives <b>5,145 tokens</b>; the video drops the first 50 for a cleaner example.</li><li>A window of <code>max_length</code> tokens is the input; the same window moved one token right is the target. Inside each pair, the model learns several predictions at once: from 1 token predict the 2nd, from 2 predict the 3rd, and so on.</li><li><b>Stride</b> is how far the window moves between examples. Stride = max_length means no overlap: every token is used once per epoch, which reduces overfitting.</li><li>This is <b>self-supervised</b> learning: the text labels itself, which is why LLMs can train on trillions of tokens.</li></ul></div></div>
 <div class="two" style="margin-top:14px"><div><pre><code>class GPTDatasetV1(Dataset):
    def __init__(self, txt, tokenizer, max_length, stride):
        ids = tokenizer.encode(txt)
        self.input_ids, self.target_ids = [], []
        for i in range(0, len(ids) - max_length, stride):
            self.input_ids.append(torch.tensor(ids[i:i + max_length]))
            self.target_ids.append(torch.tensor(ids[i + 1:i + max_length + 1]))
    def __len__(self): return len(self.input_ids)
    def __getitem__(self, i): return self.input_ids[i], self.target_ids[i]

loader = DataLoader(GPTDatasetV1(raw_text, tiktoken.get_encoding("gpt2"), 4, 4),
                    batch_size=8, shuffle=False, drop_last=True, num_workers=0)
inputs, targets = next(iter(loader))   # both (8, 4)</code></pre></div>
 <div><div class="card"><h4>drop_last=True</h4><p>If the data doesn't divide evenly by the batch size, the last batch is tiny. A tiny batch gives a noisy gradient and can cause a <b>loss spike</b>. Dropping it costs almost nothing on a large dataset.</p></div>
 <div class="analogy"><h4>Analogy: a train window</h4><p>Sit by a train window: you see four poles at a time. Each second the view slides on. "Guess the next pole" practice needs no teacher; the next pole always arrives to tell you if you were right.</p></div></div></div>`},
{id: "embed", nav: "Meaning", part: "What an embedding means (Maths lecture 10)", h2: "Embeddings put tokens in a vector space where similar meanings sit close together",
 html: `<div class="two"><div data-w="emb"></div>
 <div><ul class="clean"><li>An embedding represents a token as a vector of numbers in a <b>continuous vector space</b>. Words with similar meanings get similar vectors.</li><li>The lecture's 3-D toy uses readable dimensions: <b>wings, engine, sky</b>. Bee, eagle and goose cluster (wings, no engine, sky); rocket, drone and helicopter cluster (engine, no wings, sky); a jet sits between.</li><li>Real models use far more dimensions: <b>768</b> in BERT, DistilBERT and GPT-2 small. The dimensions aren't human-readable features; meaning is spread across them.</li><li>Embeddings are <b>learned by backpropagation</b>. Pre-trained models already have good ones; fine-tuning adjusts them for your data, like transfer learning in computer vision.</li></ul>
 <div class="analogy"><h4>Analogy: a city map</h4><p>On a map of Mumbai, Bandra and Khar sit close; Colaba is far. Embeddings are a map where "nearby" means "similar in meaning", just with 768 directions instead of two.</p></div></div></div>`},
{id: "lookup", nav: "nn.Embedding", part: "Creating token embeddings (Build U02M07)", h2: "An embedding layer is a weight matrix with one row per token; looking up an ID returns that row",
 html: `<div class="two"><div>
 <pre><code>torch.manual_seed(123)
emb = torch.nn.Embedding(num_embeddings=6, embedding_dim=3)  # toy: 6 tokens
print(emb.weight)            # (6, 3) random, trainable
print(emb(torch.tensor([3]))) # row 3 of the matrix

ids = torch.tensor([2, 3, 5, 1])
emb(ids).shape               # (4, 3): one vector per token

# GPT-2 sized
tok_emb = torch.nn.Embedding(50257, 256)   # 50,257 rows × 256 numbers</code></pre>
 <div class="card" style="margin-top:14px"><h4>Lookup = one-hot × matrix</h4><p>Multiplying a one-hot vector (all zeros except a 1 at position 3) by the weight matrix gives exactly row 3. <code>nn.Embedding</code> skips the multiplication and just indexes the row, which is far faster. Raschka: "an embedding layer is just an implementation detail to make a certain lookup more efficient."</p></div>
 </div><div>
 <table class="mat"><tr><th>one-hot (ID 3)</th><td>0</td><td>0</td><td>0</td><td class="hl">1</td><td>0</td><td>0</td></tr></table>
 <p style="margin:6px 0">× weight matrix (6 × 3):</p>
 <table class="mat"><tr><th>row</th><th>d0</th><th>d1</th><th>d2</th></tr><tr><th>0</th><td>0.34</td><td>-0.11</td><td>0.80</td></tr><tr><th>1</th><td>-1.20</td><td>0.45</td><td>0.07</td></tr><tr><th>2</th><td>0.91</td><td>0.02</td><td>-0.66</td></tr><tr><th>3</th><td class="hl">-0.42</td><td class="hl">1.31</td><td class="hl">0.25</td></tr><tr><th>4</th><td>0.05</td><td>-0.87</td><td>1.12</td></tr><tr><th>5</th><td>0.73</td><td>0.38</td><td>-0.29</td></tr></table>
 <p style="margin:6px 0">= row 3: <b>[-0.42, 1.31, 0.25]</b> (illustrative numbers)</p>
 <div class="analogy"><h4>Analogy: a locker room</h4><p>Your token ID is your locker number. You don't search every locker; you walk to number 3 and open it. Inside is your vector, and training slowly rearranges what's inside.</p></div></div></div>`},
{id: "distil", nav: "DistilBERT", part: "BERT vs DistilBERT (Maths lecture 9)", h2: "Same embeddings and attention; DistilBERT keeps every second layer and most of the accuracy",
 html: `<div class="scroll"><table class="stack"><thead><tr><th></th><th>BERT-base</th><th>DistilBERT</th></tr></thead><tbody>
 <tr><td data-l=""><b>Transformer layers</b></td><td data-l="BERT">12</td><td data-l="DistilBERT">6 (every second layer kept)</td></tr>
 <tr><td data-l=""><b>Attention heads</b></td><td data-l="BERT">12</td><td data-l="DistilBERT">12</td></tr>
 <tr><td data-l=""><b>Hidden size</b></td><td data-l="BERT">768</td><td data-l="DistilBERT">768</td></tr>
 <tr><td data-l=""><b>Parameters</b></td><td data-l="BERT">~110M</td><td data-l="DistilBERT">~66M (about 40% smaller)</td></tr>
 <tr><td data-l=""><b>Inference speed</b></td><td data-l="BERT">Baseline</td><td data-l="DistilBERT">~60% faster</td></tr>
 <tr><td data-l=""><b>Quality</b></td><td data-l="BERT">Baseline</td><td data-l="DistilBERT">Keeps ~97% of BERT's score on language-understanding benchmarks</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>The lecture's advice</h4><p>For most classification tasks DistilBERT is enough; use full BERT only for unusual, intricate tasks. It also fits better on phones and small servers.</p></div>
 <div class="card"><h4>How it was made</h4><p><b>Knowledge distillation</b>: a small "student" is trained to match a big "teacher" model's outputs, not just the labels. The lecture skips the training details; Course 6 covers distillation.</p></div></div>`},
{id: "whypos", nav: "Why positions", part: "Why positions are needed (Maths lecture 11)", h2: "Attention reads all tokens at once, so without help \"dog bites man\" and \"man bites dog\" look the same",
 html: `<div class="two"><div>
 <ul class="clean"><li>An <b>RNN</b> reads one word at a time, so order is built in.</li><li>A <b>transformer</b> receives the whole sequence at once. Attention is a weighted sum over tokens, and a sum doesn't care about order.</li><li>Fix: add a <b>position vector</b> to each token's embedding, element by element. Same size in, same size out.</li></ul>
 <div class="formula">x<sub>i</sub> = token_embedding(id<sub>i</sub>) + position_vector(i)</div>
 <div class="say"><h4>Likely interview question</h4><p>"Why does a transformer need positional encoding when an RNN doesn't?" Because it processes tokens in parallel and attention is order-blind; the RNN's sequential reading gives order for free.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a group photo without names</h4><p>Hand everyone the photo prints at once and they can't tell who stood where. Write a seat number on each person's print, and the arrangement is back. Positional encoding writes the seat number onto each token's vector.</p></div>
 <div class="card"><h4>Element-wise addition</h4><p>"am" = [0.9, 0.8, 0.2, 1.0] plus its position vector [0.84, 0.54, 0.10, 1.00] gives [1.74, 1.34, 0.30, 2.00]. The vector length stays 4 (768 in real models); only the values change.</p></div></div></div>`},
{id: "sinus", nav: "Sine/cosine", part: "The sinusoidal formula, by hand (Maths lectures 12 and 16)", h2: "Even dimensions use sine, odd use cosine, each pair at a slower frequency",
 html: `<div class="two"><div>
 <div class="formula">PE(pos, 2i) &nbsp;&nbsp;= sin( pos / n<sup>2i/d</sup> )<br>PE(pos, 2i+1) = cos( pos / n<sup>2i/d</sup> )</div>
 <ul class="clean"><li><b>pos</b> = token position (0, 1, 2…); <b>d</b> = embedding size; <b>n</b> = 10,000 in the original paper (the lecture uses <b>n = 100</b> to keep numbers readable).</li><li><b>The catch the lecture warns about</b>: <code>i</code> is the <b>pair</b> number, not the dimension number. Dimensions 0 and 1 share i = 0; dimensions 2 and 3 share i = 1.</li><li>For "am" (pos 1, d = 4, n = 100): dims 0–1 use 1/100<sup>0</sup> = 1 → sin(1) = <b>0.84</b>, cos(1) = <b>0.54</b>; dims 2–3 use 1/100<sup>2/4</sup> = 0.1 → sin(0.1) = <b>0.10</b>, cos(0.1) = <b>0.995</b>.</li><li>Angles are in <b>radians</b>, not degrees.</li></ul>
 </div><div data-w="pe"></div></div>
 <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Token (pos)</th><th>Embedding (lecture)</th><th>Position vector (d=4, n=100)</th><th>Sum fed to the transformer</th></tr></thead><tbody>
 <tr><td data-l="Token"><b>I</b> (0)</td><td data-l="Embedding">[1.0, 0.5, 0.3, 0.0]</td><td data-l="Position">[0.00, 1.00, 0.00, 1.00]</td><td data-l="Sum">[1.00, 1.50, 0.30, 1.00]</td></tr>
 <tr><td data-l="Token"><b>am</b> (1)</td><td data-l="Embedding">[0.9, 0.8, 0.2, 1.0]</td><td data-l="Position">[0.84, 0.54, 0.10, 1.00]</td><td data-l="Sum">[1.74, 1.34, 0.30, 2.00]</td></tr>
 <tr><td data-l="Token"><b>robot</b> (3)</td><td data-l="Embedding">[1.1, 0.4, 0.3, 1.0]</td><td data-l="Position">[0.14, −0.99, 0.30, 0.96]</td><td data-l="Sum">[1.24, −0.59, 0.60, 1.96]</td></tr>
 </tbody></table></div>`},
{id: "whysin", nav: "Why sine", part: "Why sine and cosine (Maths lectures 13–15)", h2: "Smooth, bounded, never-ending, and different speeds per dimension give every position a unique fingerprint",
 html: `<div class="grid2"><div class="card"><h4>Smooth and continuous</h4><p>Neighbouring positions get similar vectors, so "am" (1) is closer to "I" (0) than to "robot" (3).</p></div>
 <div class="card"><h4>Bounded between −1 and 1</h4><p>Position values never grow huge, so they don't drown out the token embedding the way "add the raw position number" would at position 5,000.</p></div>
 <div class="card"><h4>Repeating, so any length works</h4><p>The waves go on forever, so the formula gives a vector for positions longer than any training sentence (whether the model handles them well is another matter).</p></div>
 <div class="card"><h4>Unique fingerprint</h4><p>One wave repeats, so two positions can share a value in one dimension. But each pair of dimensions runs at a different speed (like the hands of a clock), so the full 768-number combination doesn't repeat in practice.</p></div>
 <div class="card"><h4>Relative positions are easy</h4><p>The vector for pos + k is a fixed rotation of the vector for pos, for each sine/cosine pair. The model can learn "two tokens back" as one linear operation. This idea grew into RoPE.</p></div>
 <div class="analogy"><h4>Analogy: a clock's hands</h4><p>The second hand alone repeats every minute; together with the minute and hour hands, every moment of the day looks different. Fast dimensions are the second hand, slow ones the hour hand.</p></div></div>`},
{id: "learned", nav: "Learned", part: "Encoding word positions in GPT (Build U02M08)", h2: "GPT-2 learns its position vectors as a second embedding table, then adds them with broadcasting",
 html: `<div class="two"><div>
 <pre><code>vocab_size, output_dim, context_length = 50257, 256, 4
tok_emb = torch.nn.Embedding(vocab_size, output_dim)
pos_emb = torch.nn.Embedding(context_length, output_dim)

token_embeddings = tok_emb(inputs)                       # (8, 4, 256)
pos_embeddings = pos_emb(torch.arange(context_length))   # (4, 256)
input_embeddings = token_embeddings + pos_embeddings     # (8, 4, 256)
# broadcasting adds the same (4, 256) table to all 8 examples</code></pre>
 <div class="card" style="margin-top:14px"><h4>Broadcasting</h4><p>PyTorch stretches the (4, 256) position table across the batch dimension instead of copying it 8 times. Same result, less memory.</p></div>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Method</th><th>Used by</th><th>Learned?</th><th>Longer than trained?</th></tr></thead><tbody>
 <tr><td data-l="Method"><b>Sinusoidal</b></td><td data-l="Used by">Original transformer (2017)</td><td data-l="Learned?">No, fixed formula</td><td data-l="Longer?">Formula extends; quality may drop</td></tr>
 <tr><td data-l="Method"><b>Learned absolute</b></td><td data-l="Used by">GPT-2 (1,024 positions), BERT (512)</td><td data-l="Learned?">Yes, a table</td><td data-l="Longer?">No: no row exists past the limit</td></tr>
 <tr><td data-l="Method"><b>RoPE</b></td><td data-l="Used by">Llama, Mistral, Qwen, most modern LLMs</td><td data-l="Learned?">No, rotates Q and K</td><td data-l="Longer?">Can be stretched with scaling tricks</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>Why the context limit is a hard wall in GPT-2</h4><p>The position table has exactly 1,024 rows. Token 1,025 has no position vector to look up, so the model simply can't take longer input. Lesson 12 returns to RoPE and long contexts.</p></div></div></div>
 <div data-w="quiz" style="margin-top:14px"></div>`},
{id: "slips", nav: "Lecture notes", part: "Corrections and context", h2: "Where the lectures need a footnote",
 html: `<div class="grid2"><div class="card"><h4>BERT doesn't use sine/cosine</h4><p>The Maths course derives the sinusoidal encoding while discussing BERT and DistilBERT. Those models (like GPT-2) actually use <b>learned</b> position embeddings, 512 positions. Sinusoidal encoding is from the original 2017 transformer. The maths is still worth knowing: it's the ancestor of RoPE.</p></div>
 <div class="card"><h4>766 and 784</h4><p>The lectures say a hidden size of "766" and "784 dimensions" in places. BERT-base, DistilBERT and GPT-2 small all use <b>768</b>.</p></div>
 <div class="card"><h4>97% vs 90%</h4><p>DistilBERT keeps about <b>97%</b> of BERT's benchmark performance; the lecture later says 90% in passing.</p></div>
 <div class="card"><h4>"0.9983"</h4><p>For "am", dimension 2 is sin(0.1) ≈ <b>0.0998</b>, which rounds to 0.10 as on the slide. The spoken "0.9983" is a misread.</p></div>
 <div class="card"><h4>GPT-2's embedding size</h4><p>The Build video guesses GPT-2 used "1,024" dimensions. GPT-2 <b>small</b> uses 768; 1,024 is its context length (and GPT-2 medium's width). The course uses 256 for speed.</p></div>
 <div class="card"><h4>n = 100 vs 10,000</h4><p>n = 100 is the lecture's simplification. The paper uses 10,000, so with d = 768 the slowest pair barely changes over thousands of positions.</p></div></div>`}
],
widgets: {
 win: {type: "custom", render: el => {
  el.classList.add("demo");
  const T = ["In", " the", " sunlit", " terr", "aces", " of", " the", " Riv", "iera", ",", " Jack", " was"];
  el.innerHTML = `<h4>Sliding window: inputs and targets</h4>
  <label class="field"><span>max_length (context): <b id="vm">4</b></span><input type="range" id="m" min="2" max="6" value="4"></label>
  <label class="field"><span>stride: <b id="vs">4</b></span><input type="range" id="s" min="1" max="6" value="4"></label><div id="o"></div><p id="n" style="font-size:14px;margin:6px 0 0"></p>`;
  const draw = () => { const m = +el.querySelector("#m").value, s = +el.querySelector("#s").value; el.querySelector("#vm").textContent = m; el.querySelector("#vs").textContent = s;
   let h = "", k = 0; for (let i = 0; i + m < T.length && k < 3; i += s, k++) {
    h += `<p style="margin:8px 0 2px;font-size:13px"><b>Example ${k + 1}</b></p><div class="toks">${T.map((t, j) => `<span class="${j >= i && j < i + m ? "" : ""}" style="${j >= i && j < i + m ? "" : "opacity:.3"}"><b>in</b>${t.replace(/ /g, "·")}</span>`).slice(i, i + m).join("")}</div><div class="toks">${T.slice(i + 1, i + m + 1).map(t => `<span class="o"><b>target</b>${t.replace(/ /g, "·")}</span>`).join("")}</div>`; }
   el.querySelector("#o").innerHTML = h;
   el.querySelector("#n").textContent = s < m ? `Stride ${s} < max_length ${m}: examples overlap, so tokens repeat across examples (more examples, more overfitting risk).` : s === m ? "Stride = max_length: no overlap and no gaps; each token used once." : `Stride ${s} > max_length ${m}: some tokens are skipped entirely.`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 emb: {type: "custom", render: el => {
  el.classList.add("demo");
  const V = {bee: [2, 0, 4], eagle: [3, 0, 3], goose: [3, 0, 2], jet: [1, 1, 1], helicopter: [0, 4, 2], drone: [0, 3, 3], rocket: [0, 2, 4]};
  const opts = Object.keys(V).map(k => `<option>${k}</option>`).join("");
  el.innerHTML = `<h4>Which words are close? (wings, engine, sky)</h4>
  <div class="grid2"><label class="field"><span>Word A</span><select id="a">${opts}</select></label><label class="field"><span>Word B</span><select id="b">${opts}</select></label></div><div id="o"></div>`;
  el.querySelector("#b").value = "eagle";
  const cos = (x, y) => { const d = x.reduce((s, v, i) => s + v * y[i], 0), n = v => Math.hypot(...v); return d / (n(x) * n(y)); };
  const draw = () => { const a = el.querySelector("#a").value, b = el.querySelector("#b").value, x = V[a], y = V[b], c = cos(x, y);
   const rank = Object.keys(V).filter(k => k !== a).map(k => [k, cos(x, V[k])]).sort((p, q) => q[1] - p[1]);
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th></th><th>wings</th><th>engine</th><th>sky</th></tr><tr><th>${a}</th>${x.map(v => `<td>${v}</td>`).join("")}</tr><tr><th>${b}</th>${y.map(v => `<td>${v}</td>`).join("")}</tr></table><div class="formula">cosine similarity = ${c.toFixed(2)} ${c > .85 ? "(very similar)" : c > .5 ? "(somewhat similar)" : "(different)"}</div><p style="margin:4px 0 4px;font-size:14px">Nearest to <b>${a}</b>:</p><div class="ctx">${rank.slice(0, 4).map(([k, v], i) => `<div class="ctxrow"><span>${k}</span><div class="t"><i class="${i ? "" : "o"}" style="width:${Math.max(0, v) * 100}%"></i></div><span class="v">${v.toFixed(2)}</span></div>`).join("")}</div>`; };
  el.querySelectorAll("select").forEach(i => i.addEventListener("input", draw)); draw(); }},
 pe: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Positional encoding calculator</h4>
  <label class="field"><span>Position (pos): <b id="vp">1</b></span><input type="range" id="p" min="0" max="20" value="1"></label>
  <label class="field"><span>Dimensions (d): <b id="vd">4</b></span><input type="range" id="d" min="2" max="16" step="2" value="4"></label>
  <label class="field"><span>n: <b id="vn">100</b></span><select id="n"><option value="100">100 (lecture)</option><option value="10000">10,000 (paper)</option></select></label>
  <div id="o" class="scrollx"></div><div id="hm" class="scrollx" style="margin-top:8px"></div>`;
  const pe = (pos, d, n) => Array.from({length: d}, (_, k) => { const i = Math.floor(k / 2), a = pos / Math.pow(n, 2 * i / d); return k % 2 ? Math.cos(a) : Math.sin(a); });
  const draw = () => { const p = +el.querySelector("#p").value, d = +el.querySelector("#d").value, n = +el.querySelector("#n").value;
   el.querySelector("#vp").textContent = p; el.querySelector("#vd").textContent = d; el.querySelector("#vn").textContent = n;
   const v = pe(p, d, n);
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th>dim</th>${v.map((_, k) => `<th>${k}</th>`).join("")}</tr><tr><th>i (pair)</th>${v.map((_, k) => `<td>${Math.floor(k / 2)}</td>`).join("")}</tr><tr><th>fn</th>${v.map((_, k) => `<td>${k % 2 ? "cos" : "sin"}</td>`).join("")}</tr><tr><th>angle</th>${v.map((_, k) => `<td>${(p / Math.pow(n, 2 * Math.floor(k / 2) / d)).toFixed(3)}</td>`).join("")}</tr><tr><th>PE</th>${v.map(x => `<td class="hl">${x.toFixed(3)}</td>`).join("")}</tr></table>`;
   const rows = Array.from({length: 12}, (_, q) => pe(q, d, n));
   el.querySelector("#hm").innerHTML = `<p style="margin:0 0 4px;font-size:13px">Heat map, positions 0–11 (rows) × dimensions (columns): orange = +1, blue = −1. Fast waves on the left, slow on the right.</p><table class="mat" style="font-size:0">${rows.map((r, q) => `<tr><th style="font-size:12px">${q}</th>${r.map(x => `<td style="min-width:18px;height:16px;padding:0;background:${x >= 0 ? `rgba(255,122,26,${x.toFixed(2)})` : `rgba(79,179,232,${(-x).toFixed(2)})`};${q === p ? "outline:2px solid currentColor" : ""}"></td>`).join("")}</tr>`).join("")}</table>`; };
  el.querySelectorAll("input,select").forEach(i => i.addEventListener("input", draw)); draw(); }},
 quiz: {type: "quiz", title: "Embeddings and positions check", items: [
  ["Input tokens are [In, the, sunlit, terr]. What's the target?", ["[the, sunlit, terr, aces]", "[aces]", "[In, the, sunlit, terr]"], 0, "The target is the input shifted one token right; every position predicts its next token."],
  ["What does nn.Embedding(50257, 256) store?", ["50,257 numbers", "A 50,257 × 256 trainable matrix", "A tokenizer"], 1, "One 256-dimensional row per vocabulary token."],
  ["In the sinusoidal formula, which dimensions share i = 1?", ["Dimension 1 only", "Dimensions 2 and 3", "Dimensions 1 and 2"], 1, "i counts sine/cosine pairs: (0,1) → i=0, (2,3) → i=1."],
  ["Why can't GPT-2 read 2,000 tokens?", ["Tokenizer limit", "Its learned position table has only 1,024 rows", "Softmax overflow"], 1, "Learned absolute positions stop at the table size."],
  ["Why do transformers need positional information but RNNs don't?", ["Transformers are smaller", "Transformers process tokens in parallel and attention ignores order", "RNNs use sine waves"], 1, "RNNs read sequentially; attention is a weighted sum that's order-blind."]]}
},
oneline: "Training pairs come from a sliding window where targets are inputs shifted by one token (stride controls overlap, drop_last avoids loss spikes); an embedding layer is a trainable (vocab × d) matrix whose rows are looked up by token ID (equivalent to one-hot × matrix), placing similar tokens close together in a continuous vector space; because attention is order-blind, a position vector is added element-wise: fixed sinusoids (even dims sine, odd dims cosine, frequency set by pair index i and n=10,000), learned absolute tables (GPT-2's 1,024, BERT's 512) or RoPE in modern models; DistilBERT halves BERT's layers (66M vs 110M parameters) and keeps ~97% of its quality.",
qa: [
 ["How are next-token training labels created?", "Shift the input window one token right; no human labelling needed.", ""],
 ["What does stride control?", "How far the window moves; stride = max_length avoids overlap.", ""],
 ["Why drop_last=True?", "Avoid a tiny final batch that gives a noisy gradient and loss spikes.", ""],
 ["What is an embedding?", "A learned vector representing a token, where similar tokens get similar vectors.", ""],
 ["What does nn.Embedding do?", "Stores a (vocab × d) trainable matrix and returns the row for each token ID.", ""],
 ["Why is an embedding lookup equal to a matrix multiplication?", "A one-hot vector times the matrix selects one row.", ""],
 ["Why do transformers need positional encoding?", "They process tokens in parallel and attention is order-blind.", ""],
 ["What's the sinusoidal formula?", "PE(pos,2i)=sin(pos/10000^(2i/d)), PE(pos,2i+1)=cos(same angle).", ""],
 ["Why sine and cosine?", "Smooth, bounded, defined for any position, multi-frequency fingerprint, relative shifts are linear.", ""],
 ["Learned vs sinusoidal positions?", "Learned: a trainable table with a hard length limit (GPT-2, BERT). Sinusoidal: fixed formula.", ""],
 ["What do most modern LLMs use?", "RoPE: rotating query and key vectors by position-dependent angles.", ""],
 ["BERT vs DistilBERT?", "12 vs 6 layers, ~110M vs ~66M parameters, DistilBERT ~60% faster with ~97% quality.", ""]
],
gloss: [
 ["Sliding window", "Taking overlapping or adjacent chunks of a token sequence as examples."],
 ["Stride", "How many tokens the window moves between examples."],
 ["Self-supervised learning", "Training where labels come from the data itself."],
 ["DataLoader", "PyTorch utility that batches and shuffles a dataset."],
 ["Embedding layer", "A trainable lookup table of token vectors."],
 ["Embedding dimension", "Length of each token vector (768 in GPT-2 small)."],
 ["One-hot vector", "All zeros except a single 1."],
 ["Vector space", "A space where each token is a point; distance reflects similarity."],
 ["Positional encoding", "A vector added to each token to mark its position."],
 ["Sinusoidal encoding", "Fixed sine/cosine position vectors from the original transformer."],
 ["Learned position embedding", "A trainable table of position vectors."],
 ["RoPE", "Rotary position embedding, used by most modern LLMs."],
 ["Broadcasting", "PyTorch automatically stretching a tensor to match another's shape."],
 ["Knowledge distillation", "Training a small student model to mimic a larger teacher."]
]
};
