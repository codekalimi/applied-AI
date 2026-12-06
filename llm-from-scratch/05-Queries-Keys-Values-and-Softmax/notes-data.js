window.NOTES = {
brand: "Lesson 05 · Queries, keys, values and softmax",
footer: "Lesson 5 of LLMs from Scratch. Covers Maths course lectures 19–22 (the step-by-step attention set-up, key vectors, the query matrix, raw attention scores), 25–29 (softmax, normalisation, value matrix and vectors, the final context vector for \"river\", understanding the output) and Build course videos U03M04 (computing the attention weights step by step) and U03M05 (a compact self-attention Python class). Matrices and embeddings are read from the lecture slides; the book's numbers were re-run in PyTorch for this page.",
hero: {
 h1: "Scaled dot-product attention in one line: softmax(Q Kᵀ / √d_k) V. This lesson computes every symbol in it by hand, then in twelve lines of PyTorch.",
 lead: "The Maths course finishes the <b>\"river\"</b> example: embeddings × <b>W<sub>K</sub></b> give keys, × <b>W<sub>Q</sub></b> give river's query, query · keys give raw scores, <b>softmax</b> gives weights, × <b>W<sub>V</sub></b> gives values, and the weighted sum of values is river's <b>context-aware vector</b>. The Build course does the same with <b>trainable</b> weights (3 → 2 dimensions), adds the <b>√d_k scaling</b>, and packs it into <code>SelfAttention_v1</code> and <code>v2</code> classes using <code>nn.Linear</code>.",
 three: "Three learned matrices project each token into a query, a key and a value. Scores are queries times keys transposed, divided by the square root of the key dimension so softmax doesn't saturate. Softmax per row turns scores into weights. The output for each token is its weights times the value vectors. Same input shape in, (tokens × d_out) out.",
 stations: [["setup", "The set-up", "Embeddings + 3 matrices"], ["keys", "Keys", "x · W_K"], ["query", "River's query", "x · W_Q and scores"], ["softmax", "Softmax", "Scores → weights"], ["scale", "Scaling by √d_k", "Before softmax!", 1], ["values", "Values and output", "River's context vector"], ["trainable", "Trainable weights", "The Build version"], ["class", "Self-attention class", "v1 and v2"], ["slips", "Lecture notes", "Corrections"]]
},
sections: [
{id: "setup", nav: "Set-up", part: "The set-up (Maths lecture 19)", h2: "Nine tokens with 3-D embeddings, and three already-trained 3 × 3 weight matrices",
 html: `<div class="two"><div>
 <table class="mat"><tr><th>token</th><th>d0</th><th>d1</th><th>d2</th></tr>
 <tr><th>[CLS]</th><td>1.0</td><td>0.2</td><td>0.1</td></tr><tr><th>The</th><td>0.2</td><td>0.8</td><td>0.1</td></tr><tr><th>bank</th><td>0.2</td><td>0.1</td><td>0.9</td></tr><tr><th>of</th><td>0.9</td><td>1.0</td><td>0.2</td></tr><tr><th>the</th><td>0.2</td><td>0.8</td><td>0.1</td></tr><tr><th>river</th><td class="hl">0.0</td><td class="hl">0.9</td><td class="hl">0.9</td></tr><tr><th>was</th><td>0.3</td><td>0.8</td><td>0.9</td></tr><tr><th>flooded</th><td>0.1</td><td>0.9</td><td>0.8</td></tr><tr><th>[SEP]</th><td>0.0</td><td>0.3</td><td>0.1</td></tr></table>
 </div><div>
 <div class="grid2"><div><p style="margin:0"><b>W<sub>Q</sub></b></p><table class="mat"><tr><td>0</td><td>0</td><td>0</td></tr><tr><td>0</td><td>15.33</td><td>0</td></tr><tr><td>0</td><td>0</td><td>−13.11</td></tr></table></div>
 <div><p style="margin:0"><b>W<sub>K</sub></b></p><table class="mat"><tr><td>0.1</td><td>0.2</td><td>0.3</td></tr><tr><td>0.4</td><td>0.5</td><td>0.6</td></tr><tr><td>0.7</td><td>0.8</td><td>0.9</td></tr></table></div>
 <div><p style="margin:0"><b>W<sub>V</sub></b></p><table class="mat"><tr><td>0.7</td><td>0.8</td><td>0.9</td></tr><tr><td>1.0</td><td>1.1</td><td>1.2</td></tr><tr><td>1.3</td><td>1.4</td><td>1.5</td></tr></table></div></div>
 <ul class="clean" style="margin-top:10px"><li>Real BERT/DistilBERT: 768-D embeddings and <b>768 × 64</b> matrices per head. Here 3 × 3 so every step fits on a page.</li><li>The matrices are <b>shared by all tokens</b> and assumed already trained. Backpropagation (how they're learned) comes in Lesson 08.</li><li>"Query matrix" and "query weights" mean the same thing.</li></ul></div></div>`},
{id: "keys", nav: "Keys", part: "Key vectors (Maths lecture 20)", h2: "Each key is the token's row vector times W_K: multiply across, add down",
 html: `<div class="two"><div>
 <div class="formula">k = x · W<sub>K</sub>, &nbsp; k<sub>j</sub> = x₁W<sub>1j</sub> + x₂W<sub>2j</sub> + x₃W<sub>3j</sub></div>
 <p>[CLS] = [1.0, 0.2, 0.1]:</p>
 <ul class="clean"><li>k₁ = 1.0×0.1 + 0.2×0.4 + 0.1×0.7 = 0.10 + 0.08 + 0.07 = <b>0.25</b></li><li>k₂ = 1.0×0.2 + 0.2×0.5 + 0.1×0.8 = <b>0.38</b></li><li>k₃ = 1.0×0.3 + 0.2×0.6 + 0.1×0.9 = <b>0.51</b></li></ul>
 <p>Shapes: (1 × 3) · (3 × 3) = (1 × 3). The inner 3s must match. Stack all nine keys as rows of a 9 × 3 key matrix <b>K</b> (not the same thing as W<sub>K</sub>).</p>
 </div><div>
 <table class="mat"><tr><th>token</th><th colspan="3">key k = x · W<sub>K</sub></th></tr>
 <tr><th>[CLS]</th><td>0.25</td><td>0.38</td><td>0.51</td></tr><tr><th>The / the</th><td>0.41</td><td>0.52</td><td>0.63</td></tr><tr><th>bank</th><td>0.69</td><td>0.81</td><td>0.93</td></tr><tr><th>of</th><td>0.63</td><td>0.84</td><td>1.05</td></tr><tr><th>river</th><td>0.99</td><td>1.17</td><td>1.35</td></tr><tr><th>was</th><td>0.98</td><td>1.18</td><td>1.38</td></tr><tr><th>flooded</th><td>0.93</td><td>1.11</td><td>1.29</td></tr><tr><th>[SEP]</th><td>0.19</td><td>0.23</td><td>0.27</td></tr></table>
 <div class="analogy"><h4>Analogy: a shop's signboard</h4><p>The key is how each token advertises itself: "Sharma Sweets: mithai, namkeen". It's built from the token but rewritten for one job, being found.</p></div></div></div>`},
{id: "query", nav: "Query + scores", part: "River's query and raw scores (Maths lectures 21–22)", h2: "q(river) = [0, 13.8, −11.8]; its dot product with each key row is one raw score",
 html: `<div class="two"><div>
 <ul class="clean"><li>x<sub>river</sub> · W<sub>Q</sub> = [0×…, 0.9×15.33, 0.9×(−13.11)] = <b>[0, 13.8, −11.8]</b> (only the diagonal is non-zero).</li><li>Raw scores = <b>K · q</b>, one per row. For [CLS]: 0.25×0 + 0.38×13.8 + 0.51×(−11.8) = <b>−0.774</b>.</li><li>Ranking: river 0.216, bank 0.204, flooded 0.096, was 0.000, [SEP] −0.012, The −0.258, [CLS] −0.774, of −0.798.</li><li>The lecture compares this to a <b>vector database</b>: a query vector finds nearby vectors (kitten → cat, dog; far from apple). Attention does a soft version of that search inside every layer.</li></ul>
 <div class="say"><h4>Why only river?</h4><p>The model does this for every token's query, in parallel. The lecture computes one because the other eight are the same arithmetic with different numbers.</p></div>
 </div><div data-w="calc"></div></div>`},
{id: "softmax", nav: "Softmax", part: "Softmax (Maths lecture 25)", h2: "Exponentiate each score, divide by the total: positive weights that sum to 1, same ranking",
 html: `<div class="two"><div>
 <div class="formula">softmax(z)<sub>i</sub> = e<sup>z<sub>i</sub></sup> / Σ<sub>j</sub> e<sup>z<sub>j</sub></sup></div>
 <ul class="clean"><li>Sum of exponentials for river's nine scores: <b>8.0128</b>.</li><li>[CLS]: e<sup>−0.774</sup> / 8.0128 = 0.461 / 8.0128 = <b>0.0576</b>.</li><li>River gets 0.155, bank 0.153, flooded 0.137, was 0.125, [SEP] 0.123 … of 0.056. The order is unchanged; the gaps are softened.</li><li>The weights say how much each token's <b>value</b> contributes to river's output.</li></ul>
 </div><div>
 <div class="card"><h4>Notice how flat these weights are</h4><p>Raw scores between −0.8 and 0.2 are close together, so softmax gives fairly even weights (0.06–0.15). Bigger score gaps make softmax sharper. That's exactly why scaling matters, in the other direction: in 768-D, raw scores get <b>huge</b>, and softmax becomes almost one-hot.</p></div>
 <div class="analogy"><h4>Analogy: dividing a tiffin by appetite</h4><p>Everyone at the table gets some share (all positive), the hungriest get more, and the shares always add up to one full tiffin.</p></div></div></div>`},
{id: "scale", nav: "Scaling", part: "The normalisation step (Maths lecture 26, Build U03M04)", h2: "Divide the raw scores by √d_k before softmax, so large dot products don't freeze learning",
 html: `<div class="two"><div data-w="scale"></div>
 <div><ul class="clean"><li>A dot product of two d-dimensional vectors with random unit-ish entries has a spread that grows like <b>√d</b>. At d = 64 or 128, scores can be ±20 or more.</li><li>Softmax of big numbers is nearly <b>one-hot</b>: one weight ≈ 1, the rest ≈ 0. Its gradients are then nearly zero, so training stalls.</li><li>Dividing by √d_k brings scores back to a sensible range. Hence the name <b>scaled dot-product attention</b>.</li></ul>
 <div class="card bad"><h4>Order matters</h4><p>Maths lecture 26 says the scaling is applied <b>after</b> softmax. It's applied to the raw scores <b>before</b> softmax: softmax(QKᵀ / √d_k). Scaling the weights afterwards would just make them stop summing to 1.</p></div>
 <div class="formula">Attention(Q, K, V) = softmax( Q Kᵀ / √d_k ) V</div></div></div>`},
{id: "values", nav: "Values", part: "Values and the output (Maths lectures 27–29)", h2: "Weights decide how much; values decide what. Their weighted sum is river's context-aware vector",
 html: `<div class="two"><div>
 <ul class="clean"><li>Value vectors: v = x · W<sub>V</sub>. [CLS] → [1.03, 1.16, 1.29]; river → [2.07, 2.25, 2.43]; bank → [1.41, 1.53, 1.65].</li><li>Multiply each value by its weight: [CLS] 0.0576 × [1.03, 1.16, 1.29] = [0.0593, 0.0668, 0.0742].</li><li>Add the nine weighted values: <b>river's output = [1.5094, 1.6508, 1.7922]</b>.</li><li>The lecture's framing: query and key work out <b>which words matter</b> (bank and flooded, so this is a riverside "river"); the value carries <b>what each word means</b>. Neither alone is enough.</li></ul>
 <div class="card"><h4>Output shape</h4><p>One output per query token, same length as the value vectors (3 here, 64 per head in BERT). Doing all nine queries at once: softmax(QKᵀ/√d)·V gives a 9 × 3 matrix.</p></div>
 </div><div data-w="ctx"></div></div>`},
{id: "trainable", nav: "Trainable", part: "Trainable weights, step by step (Build U03M04)", h2: "Same recipe with random, trainable W_q, W_k, W_v that project 3 dimensions down to 2",
 html: `<div class="two"><div>
 <pre><code>x_2 = inputs[1]                      # "journey"
d_in, d_out = 3, 2
torch.manual_seed(123)
W_query = torch.nn.Parameter(torch.rand(d_in, d_out), requires_grad=False)
W_key   = torch.nn.Parameter(torch.rand(d_in, d_out), requires_grad=False)
W_value = torch.nn.Parameter(torch.rand(d_in, d_out), requires_grad=False)

query_2 = x_2 @ W_query              # tensor([0.4306, 1.4551])
keys    = inputs @ W_key             # (6, 2)
values  = inputs @ W_value           # (6, 2)

attn_scores_2 = query_2 @ keys.T     # [1.2705, 1.8524, 1.8111, 1.0795, 0.5577, 1.5440]
d_k = keys.shape[-1]
attn_weights_2 = torch.softmax(attn_scores_2 / d_k**0.5, dim=-1)
# [0.1500, 0.2264, 0.2199, 0.1311, 0.0906, 0.1820]
context_vec_2 = attn_weights_2 @ values   # tensor([0.3061, 0.8210])</code></pre>
 </div><div>
 <ul class="clean"><li><code>nn.Parameter</code> wraps a tensor so the optimizer will train it. <code>requires_grad=False</code> just keeps the demo output tidy; training (Lesson 08) turns it on.</li><li>d_out can differ from d_in. In GPT models they're usually equal per layer (or d_model / heads per head).</li><li>The query comes from the second input and is reused against all keys; keys and values are unique per token.</li><li>Compared with Lesson 04, the only new pieces are the three projections and the √d_k.</li></ul>
 <div class="analogy"><h4>Analogy: three different forms from one Aadhaar</h4><p>From one identity document you fill a bank KYC form, a SIM form and a gas connection form. Each form keeps only what that office needs. W<sub>Q</sub>, W<sub>K</sub> and W<sub>V</sub> are three such forms for each token.</p></div></div></div>`},
{id: "class", nav: "Class", part: "A compact self-attention class (Build U03M05)", h2: "Wrap it in nn.Module; nn.Linear without bias replaces the hand-made parameters",
 html: `<div class="two"><div>
 <pre><code>class SelfAttention_v2(nn.Module):
    def __init__(self, d_in, d_out, qkv_bias=False):
        super().__init__()
        self.W_query = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.W_key   = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.W_value = nn.Linear(d_in, d_out, bias=qkv_bias)

    def forward(self, x):
        keys, queries, values = self.W_key(x), self.W_query(x), self.W_value(x)
        attn_scores = queries @ keys.T
        attn_weights = torch.softmax(attn_scores / keys.shape[-1]**0.5, dim=-1)
        return attn_weights @ values

torch.manual_seed(789)
sa_v2 = SelfAttention_v2(3, 2)
sa_v2(inputs)        # (6, 2); first row ≈ [-0.0739, 0.0713]</code></pre>
 </div><div>
 <ul class="clean"><li><b>v1</b> uses <code>nn.Parameter(torch.rand(d_in, d_out))</code> and <code>x @ W</code>; its row 2 equals the step-by-step context vector [0.3061, 0.8210] (≈ [0.2996, 0.8053] for row 1).</li><li><b>v2</b> uses <code>nn.Linear</code>: better weight initialisation and an optional bias (<code>qkv_bias</code>, off here; GPT-2 actually has it on, which matters when loading its weights in Lesson 09).</li><li>v1 and v2 give different numbers only because their initial weights differ. Copy v2's weights into v1 (transposed, since <code>nn.Linear</code> stores W as (d_out, d_in)) and they match exactly.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Corrections", h2: "Three things to fix in your notes",
 html: `<div class="grid2"><div class="card bad"><h4>Scaling comes before softmax</h4><p>Lecture 26 divides the softmax weights by √3. The transformer divides the <b>raw scores</b> by √d_k, then applies softmax. The lecture skips the step in its numbers, so its weights are the unscaled softmax.</p></div>
 <div class="card"><h4>River's final vector</h4><p>The slide's sum reads [1.5094, 1.6410, 1.7726]. Adding the nine weighted values (with the slide's own weights and values) gives <b>[1.5094, 1.6508, 1.7922]</b>; the last two entries on the slide are arithmetic slips.</p></div>
 <div class="card"><h4>"Softmax prevents vanishing gradients"</h4><p>The lecture credits softmax with avoiding vanishing gradients. Softmax gives a proper probability distribution; it's the √d_k scaling (and residuals, LayerNorm in Lesson 07) that keep gradients healthy. An unscaled softmax over huge scores <i>causes</i> vanishing gradients.</p></div>
 <div class="card"><h4>W<sub>Q</sub>x vs xW<sub>Q</sub></h4><p>Lecture 22 writes "W<sub>Q</sub> times x" while computing x times W<sub>Q</sub>. With a diagonal W<sub>Q</sub> both give the same answer; with a full matrix they don't. Stick to x · W (row vectors) like PyTorch.</p></div></div>`}
],
widgets: {
 calc: {type: "custom", render: el => {
  el.classList.add("demo");
  const E = [["[CLS]", [1, .2, .1]], ["The", [.2, .8, .1]], ["bank", [.2, .1, .9]], ["of", [.9, 1, .2]], ["the", [.2, .8, .1]], ["river", [0, .9, .9]], ["was", [.3, .8, .9]], ["flooded", [.1, .9, .8]], ["[SEP]", [0, .3, .1]]];
  const WK = [[.1, .2, .3], [.4, .5, .6], [.7, .8, .9]], q = [0, 13.8, -11.8];
  const mm = (x, W) => W[0].map((_, j) => x.reduce((s, v, i) => s + v * W[i][j], 0));
  el.innerHTML = `<h4>Score one key by hand</h4><label class="field"><span>Key token</span><select id="k">${E.map((e, i) => `<option value="${i}" ${i === 2 ? "selected" : ""}>${e[0]}</option>`).join("")}</select></label><div id="o"></div>`;
  const draw = () => { const [t, x] = E[+el.querySelector("#k").value], k = mm(x, WK), s = k.reduce((a, v, i) => a + v * q[i], 0);
   el.querySelector("#o").innerHTML = `<div class="formula">k(${t}) = [${x.join(", ")}] · W<sub>K</sub><br>= [${k.map((v, j) => `${x.map((xi, i) => xi + "×" + WK[i][j]).join(" + ")}`).join(" ,<br>&nbsp;&nbsp; ")}]<br>= [${k.map(v => v.toFixed(2)).join(", ")}]</div><div class="formula">score = q · k = 0×${k[0].toFixed(2)} + 13.8×${k[1].toFixed(2)} + (−11.8)×${k[2].toFixed(2)}<br>= <b>${s.toFixed(3)}</b></div>`; };
  el.querySelector("#k").addEventListener("input", draw); draw(); }},
 scale: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Why divide by √d_k?</h4><p style="margin:0 0 6px;font-size:14px">Five random keys and a query with entries around ±1. Raise the dimension.</p>
  <label class="field"><span>d_k: <b id="vd">4</b></span><input type="range" id="d" min="0" max="9" value="2"></label>
  <label class="field"><span><input type="checkbox" id="sc"> Scale by √d_k</span></label><div id="o"></div><p id="n" style="font-size:14px;margin:6px 0 0"></p>`;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
  const big = Array.from({length: 6}, () => Array.from({length: 512}, rnd));
  const draw = () => { const d = 2 ** (+el.querySelector("#d").value), sc = el.querySelector("#sc").checked; el.querySelector("#vd").textContent = d;
   const q = big[0].slice(0, d), s = big.slice(1).map(k => k.slice(0, d).reduce((a, v, i) => a + v * q[i], 0) * 1.7 / (sc ? Math.sqrt(d) : 1));
   const m = Math.max(...s), e = s.map(v => Math.exp(v - m)), z = e.reduce((a, b) => a + b), w = e.map(v => v / z);
   el.querySelector("#o").innerHTML = `<div class="ctx">${w.map((v, i) => `<div class="ctxrow"><span>key ${i + 1} (${s[i].toFixed(1)})</span><div class="t"><i class="${v === Math.max(...w) ? "o" : ""}" style="width:${v * 100}%"></i></div><span class="v">${v.toFixed(3)}</span></div>`).join("")}</div>`;
   el.querySelector("#n").innerHTML = Math.max(...w) > .95 ? "<b>Nearly one-hot.</b> Gradients through softmax are almost zero here: learning stalls." : sc ? "Scaled: scores stay in a similar range at any d_k, so weights stay soft and trainable." : "Still soft at this size. Keep raising d_k without scaling."; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 ctx: {type: "custom", render: el => {
  el.classList.add("demo");
  const E = [["[CLS]", [1, .2, .1]], ["The", [.2, .8, .1]], ["bank", [.2, .1, .9]], ["of", [.9, 1, .2]], ["the", [.2, .8, .1]], ["river", [0, .9, .9]], ["was", [.3, .8, .9]], ["flooded", [.1, .9, .8]], ["[SEP]", [0, .3, .1]]];
  const WK = [[.1, .2, .3], [.4, .5, .6], [.7, .8, .9]], WV = [[.7, .8, .9], [1, 1.1, 1.2], [1.3, 1.4, 1.5]], q = [0, 13.8, -11.8];
  const mm = (x, W) => W[0].map((_, j) => x.reduce((s, v, i) => s + v * W[i][j], 0)), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  el.innerHTML = `<h4>River's output, row by row</h4><label class="field"><span><input type="checkbox" id="sc"> Apply √3 scaling before softmax (correct transformer; the lecture skips it)</span></label><div id="o" class="scrollx"></div>`;
  const draw = () => { const sc = el.querySelector("#sc").checked, s = E.map(([, x]) => dot(q, mm(x, WK)) / (sc ? Math.sqrt(3) : 1)), e = s.map(Math.exp), z = e.reduce((a, b) => a + b), w = e.map(v => v / z), c = [0, 0, 0];
   const rows = E.map(([t, x], i) => { const v = mm(x, WV), wv = v.map(a => a * w[i]); wv.forEach((a, j) => c[j] += a); return `<tr><th>${t}</th><td>${s[i].toFixed(3)}</td><td class="${i === 5 ? "hl" : ""}">${w[i].toFixed(4)}</td><td>${v.map(a => a.toFixed(2)).join(", ")}</td><td>${wv.map(a => a.toFixed(4)).join(", ")}</td></tr>`; }).join("");
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th>token</th><th>score</th><th>weight</th><th>value v</th><th>weight × v</th></tr>${rows}<tr><th colspan="4">Σ = river's output</th><td class="hl">${c.map(a => a.toFixed(4)).join(", ")}</td></tr></table>`; };
  el.querySelector("#sc").addEventListener("input", draw); draw(); }},
 quiz: {type: "quiz", title: "Scaled attention check", items: [
  ["Where does the √d_k go?", ["Divide the softmax weights", "Divide the raw scores before softmax", "Multiply the values"], 1, "softmax(QKᵀ/√d_k)V."],
  ["Why scale at all?", ["To make weights sum to 1", "Large d makes scores huge, softmax near one-hot, gradients vanish", "To save memory"], 1, "Scaling keeps softmax in a trainable range."],
  ["Shape of keys for 6 tokens with d_out = 2?", ["(2, 6)", "(6, 2)", "(6, 6)"], 1, "One 2-D key per token."],
  ["Why nn.Linear(bias=False) instead of nn.Parameter(torch.rand)?", ["Different maths", "Better initialisation and cleaner code; same operation", "It's faster to train by design"], 1, "Both compute x·W; nn.Linear initialises weights well."],
  ["What do the value vectors contribute?", ["Which tokens to attend to", "The content that gets mixed into the output", "The scaling factor"], 1, "Query·key decide how much; values decide what."]]}
},
oneline: "Scaled dot-product attention computes keys k = xW_K, queries q = xW_Q and values v = xW_V with shared learned matrices, scores = QKᵀ divided by √d_k (before softmax, to stop large dot products from saturating softmax and killing gradients), weights = row-wise softmax, and output = weights·V; in the lecture's river example q = [0, 13.8, −11.8], scores rank river, bank and flooded highest, softmax weights run from 0.056 to 0.155, and the output is [1.5094, 1.6508, 1.7922]; in code, SelfAttention_v1 uses nn.Parameter and v2 uses nn.Linear(bias=False), mapping (6, 3) inputs to (6, 2) context vectors.",
qa: [
 ["Write the attention formula.", "softmax(QKᵀ / √d_k) V.", ""],
 ["How are Q, K and V computed?", "Multiply the input embeddings by learned W_Q, W_K, W_V.", ""],
 ["Why divide by √d_k?", "Dot products grow with dimension; large scores make softmax near one-hot with tiny gradients.", ""],
 ["Is the scaling applied before or after softmax?", "Before: to the raw scores.", ""],
 ["What's the difference between W_K and K?", "W_K is the learned weight matrix; K is the matrix of all tokens' key vectors (X·W_K).", ""],
 ["What does the output for one token equal?", "The softmax-weighted sum of all value vectors.", ""],
 ["Why separate queries and keys instead of using embeddings directly?", "Learned projections let the model decide what to look for and how to be found, independently.", ""],
 ["What is nn.Parameter?", "A tensor wrapper that registers it as trainable in a module.", ""],
 ["Why use nn.Linear for Q, K, V?", "Same matrix multiply, better initialisation, optional bias.", ""],
 ["What does qkv_bias control?", "Whether the Q, K, V projections have bias terms (GPT-2 uses them).", ""],
 ["What shape does SelfAttention_v2(3, 2) produce for 6 tokens?", "(6, 2).", ""]
],
gloss: [
 ["W_Q, W_K, W_V", "Learned projection matrices for queries, keys and values."],
 ["Key matrix K", "All tokens' key vectors stacked as rows."],
 ["Raw attention score", "A query · key dot product before softmax."],
 ["Scaled dot-product attention", "softmax(QKᵀ/√d_k)V."],
 ["d_k", "Dimension of the key (and query) vectors."],
 ["Attention weights", "Softmax of scaled scores; each row sums to 1."],
 ["Value vector", "A token's content vector, x · W_V."],
 ["Context vector", "Weighted sum of value vectors for one query."],
 ["nn.Parameter", "A trainable tensor registered in a module."],
 ["nn.Linear", "A layer computing x·Wᵀ + b."],
 ["qkv_bias", "Whether Q, K, V projections include a bias."]
]
};
