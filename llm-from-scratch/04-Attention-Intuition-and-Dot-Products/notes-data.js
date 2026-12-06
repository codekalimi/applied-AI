window.NOTES = {
brand: "Lesson 04 · Attention intuition and dot products",
footer: "Lesson 4 of LLMs from Scratch. Covers Maths course lectures 17–18 (introduction to attention; query, key and value matrices), 23 (dot products and vector alignment) and 24 (visualising raw attention scores in 2D), and Build course videos U03M01 (prerequisites for chapter 3), U03M02–U03M03 (a simple self-attention mechanism without trainable weights, parts 1–2). The river scores are the lecture's (query rounded to [0, 13.8, −11.8]); the \"Your journey starts with one step\" numbers are the book's and were re-computed for this page.",
hero: {
 h1: "Attention lets every word ask \"which other words matter to me here?\" and rebuild itself as a mix of them. \"Bank\" next to \"river\" becomes a river-bank vector; next to \"loan\" it becomes a money-bank vector.",
 lead: "The Maths course starts with <b>\"The bank of the river was flooded\"</b>: every token gets a <b>query, key and value</b> vector, and a <b>dot product</b> between a query and each key scores relevance. Its side lesson shows <b>why dot products measure alignment</b>. The Build course strips attention to the bone: <b>no trainable weights</b>, just embeddings dotted with each other, <b>softmax</b>, and a <b>weighted sum</b> that produces a <b>context vector</b>, first with loops and then with one matrix multiplication.",
 three: "To update one token, compare its vector with every token's vector using a dot product: a large score means the vectors point the same way, so the token is relevant. Turn the scores into weights that sum to 1 with softmax. The token's new, context-aware vector is the weighted average of all the token vectors. Do this for every token at once with matrices: scores = X·Xᵀ, weights = softmax(scores), context = weights·X. Lesson 05 adds trainable Q, K and V projections.",
 stations: [["why", "Why attention", "Context changes meaning"], ["qkv", "Query, key, value", "Ask, label, content"], ["dot", "Dot products", "Alignment = relevance", 1], ["river", "River's raw scores", "The lecture's numbers"], ["simple", "Attention without weights", "Scores → softmax → sum"], ["matrix", "All tokens at once", "X Xᵀ"], ["prereq", "Chapter 3 prerequisites", "Neural-net basics"], ["slips", "Lecture notes", "Context"]]
},
sections: [
{id: "why", nav: "Why", part: "Why attention (Maths lecture 17, Build U03M02)", h2: "The same word needs different vectors in different sentences; attention builds them from the neighbours",
 html: `<div class="two"><div>
 <ul class="clean"><li>An embedding gives "bank" <b>one</b> vector, whatever the sentence. But "the bank of the river" and "the bank approved my loan" need different meanings.</li><li>Attention computes, for each token, a <b>context vector</b>: a mix of all tokens' information weighted by how relevant each one is.</li><li>Older RNN encoder–decoders squeezed a whole sentence into one hidden state, and long sentences lost detail. Attention lets every output look back at every input directly; transformers (2017) kept only the attention.</li><li>Every transformer layer in BERT, DistilBERT and GPT has the same core: <b>multi-head attention</b>, then normalisation and a feed-forward network (Lesson 07).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: "chalo" in a WhatsApp group</h4><p>"Chalo" alone means nothing definite. After "movie at 7?", it means "let's go to the movie"; after "it's late", it means "let's leave". You understand it by looking back at the messages that matter. Attention does this for every token.</p></div>
 <div class="card"><h4>Self-attention</h4><p>"Self" because the tokens attend to other tokens of the <b>same</b> sequence. (Cross-attention, in translation models, attends from one sequence to another.)</p></div></div></div>`},
{id: "qkv", nav: "Q, K, V", part: "Query, key and value (Maths lecture 18)", h2: "Each token is projected into three roles: what it's looking for, how it advertises itself, and what it hands over",
 html: `<div class="two"><div>
 <ul class="clean"><li>Each token's embedding is multiplied by three learned matrices, W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, giving a <b>query</b>, <b>key</b> and <b>value</b> vector. Nine tokens → nine of each.</li><li>The matrices are the <b>same for every token and every input</b>; they are learned during training. (In BERT each head's matrices are 768 × 64.)</li><li>To update "bank": dot its <b>query</b> with every token's <b>key</b> → one score per token. High scores for "river" and "flooded" are what we hope for.</li><li>Normalise the scores (softmax), then take the weighted sum of the <b>values</b>. The result is a context-aware vector for "bank" that leans towards the river meaning.</li><li>Do the same with every token's query; one such block is a <b>self-attention head</b>. Several in parallel = multi-head attention (Lesson 06).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a matrimonial site</h4><p>Your <b>query</b> is what you're looking for. Every profile's <b>key</b> is how it describes itself. Matching query against keys gives compatibility scores. What you actually receive from a match is their <b>value</b>: the real details. Keys are for matching; values are for content.</p></div>
 <div class="say"><h4>Why separate K and V?</h4><p>What makes a token <i>findable</i> (its key) needn't be what it <i>contributes</i> (its value). Separate projections let the model learn both independently.</p></div></div></div>`},
{id: "dot", nav: "Dot products", part: "Dot products and alignment (Maths lecture 23)", h2: "A dot product is large when two vectors point the same way, zero when they're at right angles, negative when opposite",
 html: `<div class="two"><div data-w="dot"></div>
 <div><div class="formula">a · b = a₁b₁ + a₂b₂ + … = |a| |b| cos θ</div>
 <ul class="clean"><li>The lecture's made-up 2-D example uses river's query <b>a = [1, 2]</b>:<br>bank [2, 4] → <b>10</b> (exactly aligned), flooded [2, 3] → <b>8</b> (nearly aligned), [CLS] [−2, 1] → <b>0</b> (perpendicular: unrelated).</li><li>So a dot product works as a <b>relevance score</b>: the more two vectors agree, the bigger it is.</li><li>It also grows with vector <b>length</b>, not only direction. Cosine similarity divides that out; attention instead scales by √d (Lesson 05).</li></ul>
 <div class="analogy"><h4>Analogy: pushing a stuck auto</h4><p>Two people pushing in the same direction add up (big dot product). Pushing at right angles, one person's effort does nothing for the other (zero). Pushing against each other cancels out (negative).</p></div></div></div>`},
{id: "river", nav: "River's scores", part: "Raw attention scores for \"river\" (Maths lectures 22 and 24)", h2: "River attends most to itself, then to bank and flooded; \"of\" scores lowest",
 html: `<div class="two"><div data-w="river"></div>
 <div><ul class="clean"><li>Sentence: <b>[CLS] The bank of the river was flooded [SEP]</b>, with 3-D toy embeddings (river = [0.0, 0.9, 0.9]).</li><li>River's query: x<sub>river</sub> · W<sub>Q</sub> = <b>[0, 13.8, −11.8]</b>. Each token's key: x · W<sub>K</sub>, for example [CLS] → [0.25, 0.38, 0.51].</li><li>Raw score = query · key: river 0.216, bank 0.204, flooded 0.096 … of −0.798.</li><li>The lecture's reading: a token keeps a high score with itself (to retain its own meaning), and the next highest are exactly the words that disambiguate it.</li><li>Raw scores can be negative and don't sum to 1; softmax fixes that in Lesson 05, which also finishes this calculation with the value vectors.</li></ul>
 <div class="card"><h4>The visualisation</h4><p>Lecture 24 plots the scores on one axis: river, bank and flooded cluster at the top, "of" sits far below. Close and pointing the same way = highly relevant.</p></div></div></div>`},
{id: "simple", nav: "No weights", part: "Self-attention without trainable weights (Build U03M02–U03M03)", h2: "Raschka's warm-up: use the embeddings themselves as queries, keys and values",
 html: `<div class="two"><div data-w="simple"></div>
 <div><ul class="clean"><li>Six tokens, "<b>Your journey starts with one step</b>", with 3-D embeddings. Take <b>journey</b> (x⁽²⁾) as the query.</li><li><b>Step 1, scores</b>: dot x⁽²⁾ with every input: [0.954, 1.495, 1.475, 0.843, 0.707, 1.087].</li><li><b>Step 2, weights</b>: normalise so they sum to 1. Dividing by the sum works, but <b>softmax</b> is preferred: always positive, handles extremes better, and has nice gradients. Weights: [0.139, 0.238, 0.233, 0.124, 0.108, 0.158].</li><li><b>Step 3, context vector</b>: weighted sum of all inputs: z⁽²⁾ = <b>[0.4419, 0.6515, 0.5683]</b>.</li><li>Use <code>torch.softmax</code>, not a hand-written <code>exp/sum</code>: the naive version can overflow for large scores.</li></ul></div></div>
 <pre style="margin-top:14px"><code>inputs = torch.tensor([[0.43, 0.15, 0.89],   # Your
                       [0.55, 0.87, 0.66],   # journey
                       [0.57, 0.85, 0.64],   # starts
                       [0.22, 0.58, 0.33],   # with
                       [0.77, 0.25, 0.10],   # one
                       [0.05, 0.80, 0.55]])  # step
query = inputs[1]
attn_scores_2 = torch.tensor([torch.dot(x_i, query) for x_i in inputs])
attn_weights_2 = torch.softmax(attn_scores_2, dim=0)    # sums to 1
context_vec_2 = attn_weights_2 @ inputs                 # tensor([0.4419, 0.6515, 0.5683])</code></pre>`},
{id: "matrix", nav: "Matrix form", part: "Every token at once (Build U03M03)", h2: "Replace the loops with two matrix multiplications: scores = X Xᵀ, context = softmax(scores) X",
 html: `<div class="two"><div>
 <pre><code>attn_scores = inputs @ inputs.T              # (6, 6): every pair
attn_weights = torch.softmax(attn_scores, dim=-1)  # each ROW sums to 1
all_context_vecs = attn_weights @ inputs     # (6, 3)
print(all_context_vecs[1])                   # same as context_vec_2</code></pre>
 <ul class="clean" style="margin-top:12px"><li>Row i of the 6 × 6 score matrix holds token i's scores against every token. Two nested <code>for</code> loops give the same numbers, much more slowly.</li><li><code>dim=-1</code> normalises across each row (the last dimension), so each token's weights sum to 1. Getting this dimension wrong is a classic bug.</li><li>The output has the same shape as the input, (6, 3): one context vector per token.</li></ul>
 </div><div data-w="heat"></div></div>
 <div data-w="quiz" style="margin-top:14px"></div>`},
{id: "prereq", nav: "Prerequisites", part: "Chapter 3 prerequisites (Build U03M01)", h2: "The foundations video before chapter 3: neurons, dot products, vectorisation, matrix multiplication and softmax",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>A neuron</b> computes a weighted sum of its inputs plus a bias, then an activation: that weighted sum is a dot product.</li><li><b>Layers in PyTorch</b>: <code>nn.Linear</code> (weights + optional bias), <code>nn.ReLU</code>, chained with <code>nn.Sequential</code>.</li><li><b>Vectorisation</b>: replace Python loops over numbers with tensor operations; same maths, far faster.</li><li><b>Broadcasting</b>: operations between tensors of different shapes stretch the smaller one, which is how a batch is processed in one go.</li><li><b>Matrix multiplication</b> is many dot products at once: each output cell is row · column. A layer of neurons applied to a batch is one matmul.</li><li><b>Softmax</b> turns any list of scores into positive weights that sum to 1: exp each score, divide by the total. Subtracting the largest score first doesn't change the result but keeps exp from overflowing.</li><li><b>Buffers</b> in PyTorch are tensors that belong to a module and move with it to the GPU but aren't trained; the causal mask in Lesson 06 is stored as one.</li></ul>
 </div><div>
 <pre><code>x = torch.tensor([1.0, 2.0, 3.0])
w = torch.tensor([0.2, -0.5, 0.1])
torch.dot(x, w)                      # 0.2 - 1.0 + 0.3 = -0.5

scores = torch.tensor([2.0, 1.0, 0.1])
torch.softmax(scores, dim=0)         # tensor([0.6590, 0.2424, 0.0986])</code></pre>
 <div class="card" style="margin-top:14px"><h4>Why softmax and not plain division?</h4><p>Dividing by the sum breaks with negative scores (weights could be negative or blow up when the sum is near zero). exp makes everything positive and exaggerates the biggest score, which is what "pay most attention to the best match" needs.</p></div></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Context and corrections", h2: "Where the lectures need a footnote",
 html: `<div class="grid2"><div class="card"><h4>A toy W<sub>Q</sub></h4><p>The lecture's query matrix is mostly zeros (diag 0, 15.33, −13.11), chosen to give tidy scores. Real learned matrices are dense. The <b>method</b> is what matters.</p></div>
 <div class="card"><h4>Column vectors vs rows</h4><p>The slides call Q, K and V "column vectors" but compute x · W with x as a <b>row</b> (1 × 3) times a 3 × 3 matrix, as PyTorch does. Either convention works if you stay consistent.</p></div>
 <div class="card"><h4>"High score with itself" isn't guaranteed</h4><p>With separate Q and K projections, a token's query need not match its own key best. In the weight-free version (query = key = the embedding) self-scores are usually large but not always the largest: in the book example "with" scores 0.49 with itself but 0.84 with "journey", because "journey" is a longer vector. Try it in the widget above.</p></div>
 <div class="card"><h4>Order of operations</h4><p>Maths lecture 18 mentions "multiply the value vector with the attention" for one token. Precisely: the context vector is Σ<sub>j</sub> weight<sub>j</sub> × value<sub>j</sub>, a weighted sum of <b>all</b> tokens' values, not just bank's.</p></div></div>`}
],
widgets: {
 dot: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Dot product playground</h4><p style="margin:0 0 6px;font-size:14px">Query a (orange) stays [1, 2]. Move key b.</p>
  <label class="field"><span>b₁: <b id="v1">2</b></span><input type="range" id="b1" min="-4" max="4" step="0.5" value="2"></label>
  <label class="field"><span>b₂: <b id="v2">4</b></span><input type="range" id="b2" min="-4" max="4" step="0.5" value="4"></label>
  <svg viewBox="-5 -5 10 10" style="width:100%;max-width:260px;display:block;margin:6px auto" id="sv"></svg><div id="o" class="formula"></div>`;
  const draw = () => { const b1 = +el.querySelector("#b1").value, b2 = +el.querySelector("#b2").value; el.querySelector("#v1").textContent = b1; el.querySelector("#v2").textContent = b2;
   const d = 1 * b1 + 2 * b2, nb = Math.hypot(b1, b2), c = nb ? d / (Math.hypot(1, 2) * nb) : 0;
   el.querySelector("#sv").innerHTML = `<path d="M-5 0H5M0 -5V5" stroke="currentColor" stroke-width=".04" opacity=".4"/><line x1="0" y1="0" x2="1" y2="-2" stroke="#ff7a1a" stroke-width=".18"/><line x1="0" y1="0" x2="${b1}" y2="${-b2}" stroke="#4fb3e8" stroke-width=".18"/><circle cx="1" cy="-2" r=".22" fill="#ff7a1a"/><circle cx="${b1}" cy="${-b2}" r=".22" fill="#4fb3e8"/>`;
   el.querySelector("#o").innerHTML = `a · b = 1×${b1} + 2×${b2} = <b>${d.toFixed(1)}</b><br>cos θ = ${c.toFixed(2)} → ${c > .9 ? "aligned: highly relevant" : c > .3 ? "partly aligned" : c > -.3 ? "about perpendicular: unrelated" : "opposite: negative score"}`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 river: {type: "custom", render: el => {
  el.classList.add("demo");
  const E = [["[CLS]", [1, .2, .1]], ["The", [.2, .8, .1]], ["bank", [.2, .1, .9]], ["of", [.9, 1, .2]], ["the", [.2, .8, .1]], ["river", [0, .9, .9]], ["was", [.3, .8, .9]], ["flooded", [.1, .9, .8]], ["[SEP]", [0, .3, .1]]];
  const WK = [[.1, .2, .3], [.4, .5, .6], [.7, .8, .9]], WQ = [[0, 0, 0], [0, 15.33, 0], [0, 0, -13.11]];
  const mm = (x, W) => W[0].map((_, j) => x.reduce((s, v, i) => s + v * W[i][j], 0)), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), r1 = v => v.map(x => Math.round(x * 10) / 10);
  el.innerHTML = `<h4>Raw scores: pick the query token</h4><label class="field"><span>Query token</span><select id="q">${E.map((e, i) => `<option value="${i}" ${i === 5 ? "selected" : ""}>${e[0]}</option>`).join("")}</select></label><div id="o"></div>`;
  const draw = () => { const i = +el.querySelector("#q").value, q = r1(mm(E[i][1], WQ)), S = E.map(([t, x]) => [t, dot(q, mm(x, WK)), mm(x, WK)]), mx = Math.max(...S.map(s => Math.abs(s[1]))) || 1;
   el.querySelector("#o").innerHTML = `<div class="formula">q(${E[i][0]}) = [${q.join(", ")}]</div><div class="ctx">${S.map(([t, s, k]) => `<div class="ctxrow"><span>${t} <small style="color:var(--soft)">k=[${k.map(v => v.toFixed(2)).join(",")}]</small></span><div class="t"><i class="${s === Math.max(...S.map(z => z[1])) ? "o" : ""}" style="width:${Math.max(0, s) / mx * 100}%"></i></div><span class="v">${s.toFixed(3)}</span></div>`).join("")}</div><p style="font-size:13px;margin:6px 0 0">Bars show positive scores only; negative ones are low relevance. ${E[i][0] === "river" ? "These are the lecture's numbers." : "The lecture's toy W<sub>Q</sub> was tuned for river, so other queries give odd patterns: a reminder that real weights are learned."}</p>`; };
  el.querySelector("#q").addEventListener("input", draw); draw(); }},
 simple: {type: "custom", render: el => {
  el.classList.add("demo");
  const W = ["Your", "journey", "starts", "with", "one", "step"], X = [[.43, .15, .89], [.55, .87, .66], [.57, .85, .64], [.22, .58, .33], [.77, .25, .10], [.05, .80, .55]];
  el.innerHTML = `<h4>Attention without weights, step by step</h4><label class="field"><span>Query word</span><select id="q">${W.map((w, i) => `<option value="${i}" ${i === 1 ? "selected" : ""}>${w}</option>`).join("")}</select></label><label class="field"><span><input type="checkbox" id="sm" checked> Normalise with softmax (untick: divide by the sum)</span></label><div id="o"></div>`;
  const draw = () => { const qi = +el.querySelector("#q").value, sm = el.querySelector("#sm").checked, q = X[qi];
   const s = X.map(x => x.reduce((t, v, i) => t + v * q[i], 0)), e = s.map(Math.exp), w = sm ? e.map(v => v / e.reduce((a, b) => a + b)) : s.map(v => v / s.reduce((a, b) => a + b));
   const c = [0, 1, 2].map(j => X.reduce((t, x, i) => t + w[i] * x[j], 0));
   el.querySelector("#o").innerHTML = `<div class="ctx">${W.map((t, i) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${i === qi ? "o" : ""}" style="width:${w[i] / Math.max(...w) * 100}%"></i></div><span class="v">${s[i].toFixed(3)} → ${w[i].toFixed(3)}</span></div>`).join("")}</div><div class="formula">context z = Σ wᵢ xᵢ = [${c.map(v => v.toFixed(4)).join(", ")}]</div><p style="font-size:13px;margin:0">Right column: raw score → weight. Weights sum to 1.</p>`; };
  el.querySelectorAll("select,input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 heat: {type: "custom", render: el => {
  el.classList.add("demo");
  const W = ["Your", "journey", "starts", "with", "one", "step"], X = [[.43, .15, .89], [.55, .87, .66], [.57, .85, .64], [.22, .58, .33], [.77, .25, .10], [.05, .80, .55]];
  const S = X.map(a => X.map(b => a.reduce((t, v, i) => t + v * b[i], 0))), A = S.map(r => { const e = r.map(Math.exp), z = e.reduce((p, q) => p + q); return e.map(v => v / z); });
  el.innerHTML = `<h4>The 6 × 6 attention-weight matrix</h4><label class="field"><span>Show</span><select id="m"><option value="w">Weights (softmax, rows sum to 1)</option><option value="s">Raw scores X·Xᵀ</option></select></label><div id="o" class="scrollx"></div>`;
  const draw = () => { const M = el.querySelector("#m").value === "w" ? A : S, mx = Math.max(...M.flat());
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th>query ↓ key →</th>${W.map(w => `<th>${w}</th>`).join("")}</tr>${M.map((r, i) => `<tr><th>${W[i]}</th>${r.map(v => `<td style="background:rgba(255,122,26,${(v / mx * .85).toFixed(2)})">${v.toFixed(2)}</td>`).join("")}</tr>`).join("")}</table>`; };
  el.querySelector("#m").addEventListener("input", draw); draw(); }},
 quiz: {type: "quiz", title: "Attention check", items: [
  ["q = [1, 2], k = [−2, 1]. Dot product?", ["0", "4", "−4"], 0, "1×(−2) + 2×1 = 0: perpendicular, unrelated."],
  ["What does softmax guarantee about attention weights?", ["They're integers", "They're positive and sum to 1", "The largest is 1"], 1, "exp makes them positive; dividing by the total makes them sum to 1."],
  ["Shape of inputs @ inputs.T for 6 tokens × 3 dims?", ["(3, 3)", "(6, 6)", "(6, 3)"], 1, "One score for every pair of tokens."],
  ["Which vectors are compared to get relevance scores?", ["Values with values", "Queries with keys", "Keys with values"], 1, "Query · key gives the score; values are what gets mixed."],
  ["Why softmax(dim=-1) on the score matrix?", ["To normalise each token's row", "To normalise each column", "Speed"], 0, "Each query token's weights over all keys must sum to 1."]]}
},
oneline: "Self-attention gives each token a context vector built from all tokens: dot-product scores measure alignment (relevance), softmax turns them into positive weights summing to 1, and the weighted sum of vectors is the new representation; in the weight-free warm-up queries, keys and values are the embeddings themselves (\"journey\" → [0.4419, 0.6515, 0.5683]), and in matrix form scores = X·Xᵀ and context = softmax(scores)·X; real transformers project embeddings with learned W_Q, W_K, W_V so a token's query (what it seeks) is matched against keys (how tokens advertise) and values (what they contribute) are mixed, as in the lecture's river example where bank and flooded score highest.",
qa: [
 ["What problem does attention solve?", "A fixed embedding can't reflect context; attention builds context-aware vectors from all tokens.", ""],
 ["What are query, key and value?", "Three learned projections of each token: what it looks for, how it's matched, and what it contributes.", ""],
 ["Why a dot product for relevance?", "It's large when vectors point the same way, zero when perpendicular, negative when opposite.", ""],
 ["What is a context vector?", "The attention-weighted sum of value vectors for one token.", ""],
 ["Why softmax instead of dividing by the sum?", "Always positive, robust to negative scores, emphasises the largest, good gradients.", ""],
 ["What's the matrix form of weight-free attention?", "softmax(X Xᵀ, dim=-1) X.", ""],
 ["What shape is the attention-weight matrix?", "(tokens, tokens); each row sums to 1.", ""],
 ["What is self-attention vs cross-attention?", "Self: tokens attend within one sequence. Cross: one sequence attends to another.", ""],
 ["Are W_Q, W_K, W_V different per token?", "No, they're shared across all tokens and inputs, learned in training.", ""],
 ["In the lecture, which words does river attend to most?", "Itself (0.216), bank (0.204) and flooded (0.096); of is lowest (−0.798).", ""]
],
gloss: [
 ["Attention", "Mechanism that mixes token information weighted by relevance."],
 ["Self-attention", "Attention among tokens of the same sequence."],
 ["Query", "A token's vector for what it's looking for."],
 ["Key", "A token's vector for being matched against queries."],
 ["Value", "A token's vector of content passed on when attended to."],
 ["Dot product", "Sum of element-wise products; measures alignment."],
 ["Attention score", "Raw query · key value."],
 ["Attention weight", "Softmax-normalised score; weights sum to 1."],
 ["Context vector", "Weighted sum of values for one token."],
 ["Softmax", "exp of each score divided by the sum of exps."],
 ["Vectorisation", "Replacing loops with tensor operations."],
 ["Buffer", "A non-trainable tensor stored in a PyTorch module."]
]
};
