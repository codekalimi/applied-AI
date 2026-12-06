window.NOTES = {
brand: "Lesson 06 · Causal and multi-head attention",
footer: "Lesson 6 of LLMs from Scratch. Covers Maths course lectures 30–31 (understanding multi-head attention; multi-head example and subsequent layers) and Build course videos U03M06 (applying a causal attention mask), U03M07 (masking additional attention weights with dropout), U03M08 (a compact causal self-attention class), U03M09 (stacking multiple single-head attention layers) and U03M10 (multi-head attention with weight splits). Widget weights are the book's seed-123 matrices rounded to 4 decimals.",
hero: {
 h1: "Two upgrades turn self-attention into GPT's attention: a mask so each token can only look backwards, and many heads running side by side so different heads can track different relationships.",
 lead: "The Build course adds a <b>causal mask</b> (first by zeroing and renormalising, then the efficient way with <b>−∞ before softmax</b>), <b>dropout</b> on the attention weights, a <b>CausalAttention</b> class that handles <b>batches</b> and stores the mask with <code>register_buffer</code>, then <b>multi-head attention</b>: first as a stack of heads, then the efficient version that <b>splits one big projection into heads</b> with <code>view</code> and <code>transpose</code>. The Maths course explains what <b>12 heads × 6 layers</b> mean in DistilBERT, how head outputs are <b>concatenated</b>, and what comes next in the block.",
 three: "A causal mask sets every score above the diagonal to minus infinity, so after softmax a token gives zero weight to later tokens and generation can't cheat by peeking. Multi-head attention projects the input once into Q, K and V of size d_model, splits each into h heads of size d_model/h, runs scaled dot-product attention in every head in parallel, concatenates the heads back to d_model, and mixes them with an output projection.",
 stations: [["causal", "Why hide the future", "Generation can't peek"], ["mask", "Two ways to mask", "Zero vs −∞", 1], ["dropout", "Attention dropout", "Drop and rescale"], ["cls", "CausalAttention class", "Batches + buffers"], ["wrapper", "Stacking heads", "The simple way"], ["split", "Weight splits", "view + transpose"], ["maths", "Heads in DistilBERT", "12 × 6 = 72"], ["concat", "Concat + next layers", "Into the block"], ["slips", "Lecture notes", "Corrections"]]
},
sections: [
{id: "causal", nav: "Why causal", part: "Why hide future tokens (Build U03M06)", h2: "A GPT is trained to predict the next token, so during training a token must not see the tokens after it",
 html: `<div class="two"><div>
 <ul class="clean"><li>In training, the whole sequence is processed at once (Lesson 03's input/target pairs). Without a mask, position 3 could just <b>read</b> the answer at position 4.</li><li>The <b>causal</b> (or masked) attention rule: token i may attend only to tokens 0…i.</li><li>BERT (Maths course) has <b>no</b> causal mask: it sees both sides, because its task is filling blanks, not continuing text.</li><li>At inference, the future doesn't exist yet, so the mask also keeps training and generation consistent.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: an exam answer sheet folded over</h4><p>A teacher folds the answer key so you can see questions 1–5 but not the answers below. You must answer from what's above the fold. The causal mask folds away every token after the current one.</p></div>
 <div class="card"><h4>The mask is a lower triangle</h4><p>Row = the query token, column = the key token. Keep the diagonal and everything left of it; hide everything to the right.</p></div></div></div>`},
{id: "mask", nav: "Masking", part: "Two ways to apply the mask (Build U03M06)", h2: "Zero-and-renormalise works; −∞ before softmax is the same result in one step",
 html: `<div class="two"><div data-w="mask"></div>
 <div><pre><code># way 1: softmax, then zero the future, then renormalise
attn_weights = torch.softmax(attn_scores / d_k**0.5, dim=-1)
mask_simple = torch.tril(torch.ones(n, n))
masked = attn_weights * mask_simple
masked = masked / masked.sum(dim=-1, keepdim=True)

# way 2 (used from now on): −∞ above the diagonal, then softmax
mask = torch.triu(torch.ones(n, n), diagonal=1)
attn_scores = attn_scores.masked_fill(mask.bool(), -torch.inf)
attn_weights = torch.softmax(attn_scores / d_k**0.5, dim=-1)</code></pre>
 <ul class="clean" style="margin-top:10px"><li>e<sup>−∞</sup> = 0, so masked positions get exactly zero weight and the remaining ones automatically sum to 1.</li><li>Way 1 doesn't actually leak information: renormalising is just dividing by a sum of the allowed weights. Way 2 is simpler and saves a step.</li><li><code>torch.tril</code> keeps the lower triangle; <code>torch.triu(…, diagonal=1)</code> marks the strictly upper part.</li></ul></div></div>`},
{id: "dropout", nav: "Dropout", part: "Dropout on attention weights (Build U03M07)", h2: "Randomly zero some attention weights during training and scale the rest up by 1/(1−p)",
 html: `<div class="two"><div data-w="drop"></div>
 <div><ul class="clean"><li><code>nn.Dropout(0.5)</code> zeroes about half the entries and multiplies the survivors by 1/(1 − 0.5) = <b>2</b>, keeping the expected sum the same.</li><li>Applied to the attention weights after softmax, it stops the model relying too heavily on a few positions (less overfitting).</li><li><b>Only in training.</b> <code>model.eval()</code> turns dropout off; <code>model.train()</code> turns it on.</li><li>GPT-2 used dropout (0.1); most modern LLMs train on so much data that they set it to 0. The book keeps it for completeness.</li></ul>
 <div class="analogy"><h4>Analogy: practising with random teammates absent</h4><p>A cricket team that practises with random players missing learns not to depend on one star. Dropout makes attention practise without some of its favourite tokens.</p></div></div></div>`},
{id: "cls", nav: "Class", part: "A compact causal attention class (Build U03M08)", h2: "Handle a batch, store the mask as a buffer, mask with −∞, add dropout",
 html: `<div class="two"><div>
 <pre><code>class CausalAttention(nn.Module):
    def __init__(self, d_in, d_out, context_length, dropout, qkv_bias=False):
        super().__init__()
        self.W_query = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.W_key   = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.W_value = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.dropout = nn.Dropout(dropout)
        self.register_buffer("mask",
            torch.triu(torch.ones(context_length, context_length), diagonal=1))

    def forward(self, x):
        b, n, d_in = x.shape                      # (2, 6, 3)
        keys, queries, values = self.W_key(x), self.W_query(x), self.W_value(x)
        attn_scores = queries @ keys.transpose(1, 2)          # (2, 6, 6)
        attn_scores.masked_fill_(self.mask.bool()[:n, :n], -torch.inf)
        attn_weights = torch.softmax(attn_scores / keys.shape[-1]**0.5, dim=-1)
        attn_weights = self.dropout(attn_weights)
        return attn_weights @ values                          # (2, 6, d_out)

batch = torch.stack((inputs, inputs), dim=0)   # (2, 6, 3)</code></pre>
 </div><div>
 <ul class="clean"><li><b>Batches</b>: inputs are now (batch, tokens, d_in). <code>.T</code> would flip all dimensions, so transpose only the last two: <code>keys.transpose(1, 2)</code>.</li><li><b><code>register_buffer</code></b>: the mask isn't trained, but it must move to the GPU with the model (<code>model.to("cuda")</code>) and be saved in the <code>state_dict</code>. A plain attribute wouldn't move.</li><li><b><code>[:n, :n]</code></b>: the buffer is built for the maximum context length; slicing supports shorter inputs.</li><li>The trailing underscore in <code>masked_fill_</code> means in-place.</li></ul>
 <div class="card"><h4>Why stack the same input twice?</h4><p>Just to make a batch of two for testing. Output shape (2, 6, 2) proves batching works.</p></div></div></div>`},
{id: "wrapper", nav: "Stacked heads", part: "Stacking single-head attention (Build U03M09)", h2: "The simplest multi-head attention: run several CausalAttention heads and concatenate their outputs",
 html: `<div class="two"><div>
 <pre><code>class MultiHeadAttentionWrapper(nn.Module):
    def __init__(self, d_in, d_out, context_length, dropout, num_heads, qkv_bias=False):
        super().__init__()
        self.heads = nn.ModuleList([
            CausalAttention(d_in, d_out, context_length, dropout, qkv_bias)
            for _ in range(num_heads)])
    def forward(self, x):
        return torch.cat([head(x) for head in self.heads], dim=-1)

mha = MultiHeadAttentionWrapper(3, 2, context_length=6, dropout=0.0, num_heads=2)
mha(batch).shape     # (2, 6, 4) = 2 heads × d_out 2</code></pre>
 </div><div>
 <ul class="clean"><li>Each head has its own W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, so each can learn a different attention pattern.</li><li><code>nn.ModuleList</code> (not a Python list) so PyTorch registers the heads' parameters and buffers.</li><li>Output width = num_heads × d_out. GPT-2 small has <b>12 heads</b> (medium 16, large 20, XL 25).</li><li>Downside: the Python loop runs heads <b>one after another</b>. The next version runs them in one batched matmul.</li></ul>
 <div class="analogy"><h4>Analogy: a panel of interviewers</h4><p>One interviewer checks coding, one system design, one communication. Each looks at the same candidate and writes a separate note; the notes are stapled together. Heads are the panel; concatenation is the stapler.</p></div></div></div>`},
{id: "split", nav: "Weight splits", part: "Multi-head attention with weight splits (Build U03M10)", h2: "One big projection, reshaped into heads: (b, n, d_out) → (b, heads, n, head_dim)",
 html: `<div class="two"><div>
 <pre><code>class MultiHeadAttention(nn.Module):
    def __init__(self, d_in, d_out, context_length, dropout, num_heads, qkv_bias=False):
        super().__init__()
        assert d_out % num_heads == 0
        self.d_out, self.num_heads = d_out, num_heads
        self.head_dim = d_out // num_heads
        self.W_query = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.W_key   = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.W_value = nn.Linear(d_in, d_out, bias=qkv_bias)
        self.out_proj = nn.Linear(d_out, d_out)        # mixes the heads
        self.dropout = nn.Dropout(dropout)
        self.register_buffer("mask",
            torch.triu(torch.ones(context_length, context_length), diagonal=1))

    def forward(self, x):
        b, n, _ = x.shape
        def split(t):   # (b, n, d_out) → (b, heads, n, head_dim)
            return t.view(b, n, self.num_heads, self.head_dim).transpose(1, 2)
        q, k, v = split(self.W_query(x)), split(self.W_key(x)), split(self.W_value(x))
        scores = q @ k.transpose(2, 3)                       # (b, heads, n, n)
        scores.masked_fill_(self.mask.bool()[:n, :n], -torch.inf)
        w = self.dropout(torch.softmax(scores / self.head_dim**0.5, dim=-1))
        ctx = (w @ v).transpose(1, 2)                         # (b, n, heads, head_dim)
        ctx = ctx.contiguous().view(b, n, self.d_out)         # concat heads
        return self.out_proj(ctx)</code></pre>
 </div><div data-w="shapes"></div></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Why <code>.contiguous()</code></h4><p>After <code>transpose</code> the numbers are no longer laid out in memory in row order, and <code>view</code> refuses to reinterpret them. <code>contiguous()</code> copies them into order; <code>reshape</code> does both in one call. Raschka uses view because the appendix introduced it.</p></div>
 <div class="card"><h4>Which is fastest?</h4><p>His bonus benchmark: the stacked wrapper is slowest, this weight-split version is faster, and PyTorch's <code>F.scaled_dot_product_attention</code> (which uses FlashAttention on supported GPUs) is fastest of all.</p></div></div>`},
{id: "maths", nav: "DistilBERT heads", part: "Heads in a real model (Maths lecture 30)", h2: "DistilBERT: 12 heads per layer × 6 layers = 72 attention heads, each with its own Q, K, V matrices",
 html: `<div class="two"><div>
 <ul class="clean"><li>The river calculation was <b>one head</b>. In each DistilBERT layer, every token gets <b>12</b> queries, keys and values, one per head, computed in parallel from the same input.</li><li>Each head produces its own context vector for every token, so "bank" has 12 per layer.</li><li>The lecture sketches what layers <i>might</i> specialise in (syntax early; meaning, discourse and tone later), like edge-then-shape detectors in CNNs, and stresses it's an illustration, not a fixed rule.</li><li>Research on real models does find heads that track things like the previous token, matching brackets or a verb's subject, but their roles are learned, messy and overlapping.</li></ul>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Model</th><th>Layers</th><th>Heads/layer</th><th>d_model</th><th>head_dim</th></tr></thead><tbody>
 <tr><td data-l="Model"><b>DistilBERT</b></td><td data-l="Layers">6</td><td data-l="Heads">12</td><td data-l="d_model">768</td><td data-l="head_dim">64</td></tr>
 <tr><td data-l="Model"><b>BERT-base</b></td><td data-l="Layers">12</td><td data-l="Heads">12</td><td data-l="d_model">768</td><td data-l="head_dim">64</td></tr>
 <tr><td data-l="Model"><b>GPT-2 small</b></td><td data-l="Layers">12</td><td data-l="Heads">12</td><td data-l="d_model">768</td><td data-l="head_dim">64</td></tr>
 <tr><td data-l="Model"><b>GPT-2 XL</b></td><td data-l="Layers">48</td><td data-l="Heads">25</td><td data-l="d_model">1,600</td><td data-l="head_dim">64</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>Heads split the width, they don't add it</h4><p>12 heads × 64 = 768. Multi-head attention costs about the same as one 768-wide head; it just lets 12 different patterns form in parallel.</p></div></div></div>`},
{id: "concat", nav: "Concat", part: "Concatenation and what follows (Maths lecture 31)", h2: "Concatenate the 12 head outputs into one vector, project it, then the rest of the transformer block takes over",
 html: `<div class="two"><div>
 <ul class="clean"><li>12 head outputs (64 numbers each) are joined end to end into one 768-number vector per token.</li><li>A final linear layer (<code>out_proj</code>) mixes information across heads.</li><li>Then come <b>residual connections</b>, <b>layer normalisation</b> and a <b>feed-forward network</b>, then the next layer. The lecture calls these standard and out of scope; Lesson 07 builds each one.</li><li>Residual connections give gradients a direct path backwards, helping against vanishing gradients.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div>
 </div><div>
 <div class="formula">MultiHead(X) = Concat(head₁, …, head_h) W<sub>O</sub><br>head<sub>i</sub> = softmax(Q<sub>i</sub>K<sub>i</sub>ᵀ/√d<sub>h</sub> + mask) V<sub>i</sub></div>
 <div class="analogy"><h4>Analogy: a news channel's split screen</h4><p>Twelve reporters cover the same event from different angles; the editor puts their feeds side by side (concat) and then decides how to blend them for the viewer (output projection).</p></div></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Corrections and context", h2: "Where the lectures need a footnote",
 html: `<div class="grid2"><div class="card"><h4>"12 times as much information"</h4><p>The Maths lectures say 12 heads give the model 12 times the information. Heads <b>split</b> d_model (12 × 64 = 768) rather than multiplying it; the gain is 12 different attention patterns, not 12× more numbers or compute.</p></div>
 <div class="card"><h4>Layer roles are illustrative</h4><p>"Layer 1 = grammar … layer 6 = emotional tone" is the lecture's teaching sketch, and it says so. Don't present it as fact in interviews; say "earlier layers tend to capture more local/syntactic patterns, later layers more task-specific meaning".</p></div>
 <div class="card"><h4>GPT-2 head counts</h4><p>The Build video guesses "between 16 and 25". That's medium to XL; GPT-2 small, the model used in the course, has <b>12</b>.</p></div>
 <div class="card"><h4>DistilBERT isn't causal</h4><p>The Maths course's attention is bidirectional (no mask). Everything in the causal sections applies to GPT-style decoders only.</p></div></div>`}
],
widgets: {
 mask: {type: "custom", render: el => {
  el.classList.add("demo");
  const W = ["Your", "journey", "starts", "with", "one", "step"], X = [[.43, .15, .89], [.55, .87, .66], [.57, .85, .64], [.22, .58, .33], [.77, .25, .10], [.05, .80, .55]];
  const Wq = [[.2961, .5166], [.2517, .6886], [.074, .8665]], Wk = [[.1366, .1025], [.1841, .7264], [.3153, .6871]];
  const mm = (x, M) => M[0].map((_, j) => x.reduce((s, v, i) => s + v * M[i][j], 0));
  const Q = X.map(x => mm(x, Wq)), K = X.map(x => mm(x, Wk)), S = Q.map(q => K.map(k => (q[0] * k[0] + q[1] * k[1]) / Math.SQRT2));
  el.innerHTML = `<h4>Causal mask on the book's 6 tokens</h4><label class="field"><span>View</span><select id="m"><option value="0">No mask (bidirectional, like BERT)</option><option value="1">Causal: −∞ above the diagonal, then softmax</option><option value="2">Causal: softmax, zero, renormalise</option></select></label><div id="o" class="scrollx"></div><p id="n" style="font-size:13px;margin:6px 0 0"></p>`;
  const sm = r => { const m = Math.max(...r.filter(isFinite)), e = r.map(v => isFinite(v) ? Math.exp(v - m) : 0), z = e.reduce((a, b) => a + b); return e.map(v => v / z); };
  const draw = () => { const mode = +el.querySelector("#m").value;
   const A = S.map((r, i) => mode === 0 ? sm(r) : mode === 1 ? sm(r.map((v, j) => j > i ? -Infinity : v)) : (() => { const w = sm(r).map((v, j) => j > i ? 0 : v), z = w.reduce((a, b) => a + b); return w.map(v => v / z); })());
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th>q ↓ k →</th>${W.map(w => `<th>${w}</th>`).join("")}</tr>${A.map((r, i) => `<tr><th>${W[i]}</th>${r.map((v, j) => `<td style="background:${mode && j > i ? "transparent" : `rgba(255,122,26,${(v * 1.6).toFixed(2)})`}">${mode && j > i ? "0" : v.toFixed(3)}</td>`).join("")}</tr>`).join("")}</table>`;
   el.querySelector("#n").textContent = mode === 0 ? "Every token sees every token, including later ones." : mode === 1 ? "Row 1 (Your) can only see itself, so its weight is 1.000. Each row still sums to 1." : "Same numbers as the −∞ version: renormalising gives identical weights."; };
  el.querySelector("#m").addEventListener("input", draw); draw(); }},
 drop: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Dropout on a row of weights</h4><label class="field"><span>Dropout rate p: <b id="vp">0.5</b></span><input type="range" id="p" min="0" max="0.9" step="0.1" value="0.5"></label><p style="margin:0"><button class="btn" id="go">New random mask</button></p><div id="o" class="scrollx" style="margin-top:8px"></div>`;
  const w = [.2, .2, .2, .2, .2, .2]; let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const draw = () => { const p = +el.querySelector("#p").value; el.querySelector("#vp").textContent = p.toFixed(1);
   const keep = w.map(() => rnd() >= p), out = w.map((v, i) => keep[i] ? v / (1 - p) : 0);
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th>before</th>${w.map(v => `<td>${v.toFixed(2)}</td>`).join("")}<th>sum ${w.reduce((a, b) => a + b).toFixed(2)}</th></tr><tr><th>after</th>${out.map(v => `<td class="${v ? "hl" : ""}">${v.toFixed(2)}</td>`).join("")}<th>sum ${out.reduce((a, b) => a + b).toFixed(2)}</th></tr></table><p style="font-size:13px;margin:6px 0 0">Survivors × 1/(1−p) = ×${p < 1 ? (1 / (1 - p)).toFixed(2) : "∞"}. On average the sum stays 1.00; any single row varies.</p>`; };
  el.querySelector("#p").addEventListener("input", draw); el.querySelector("#go").onclick = draw; draw(); }},
 shapes: {type: "steps", title: "Shapes through MultiHeadAttention (GPT-2 small: b=2, n=4, d=768, 12 heads)", items: [
  ["Input x", "<p><b>(2, 4, 768)</b>: batch, tokens, d_model.</p>"],
  ["Project", "<p>W_query(x) etc.: still <b>(2, 4, 768)</b>. One big matmul does all 12 heads' projections at once.</p>"],
  ["view", "<p>Split the last dim into heads: <b>(2, 4, 12, 64)</b>.</p>"],
  ["transpose(1, 2)", "<p>Heads become a batch-like dim: <b>(2, 12, 4, 64)</b>. Now every head is processed in parallel.</p>"],
  ["Scores", "<p>q @ kᵀ: <b>(2, 12, 4, 4)</b>, one 4 × 4 grid per head. Mask with −∞, scale by √64 = 8, softmax.</p>"],
  ["Weights @ v", "<p><b>(2, 12, 4, 64)</b>.</p>"],
  ["transpose back + view", "<p>(2, 4, 12, 64) → contiguous → <b>(2, 4, 768)</b>: the heads are concatenated.</p>"],
  ["out_proj", "<p>Linear(768, 768) mixes heads: <b>(2, 4, 768)</b>. Same shape in and out, ready for the next layer.</p>"]]},
 quiz: {type: "quiz", title: "Masks and heads check", items: [
  ["Where does the causal mask put −∞?", ["Below the diagonal", "Above the diagonal (future keys)", "On the diagonal"], 1, "Query i must not see keys j > i."],
  ["Why register_buffer for the mask?", ["So it's trained", "So it moves with model.to(device) and saves in state_dict without being trained", "To make it faster"], 1, "Buffers follow the module but aren't parameters."],
  ["d_out 768, 12 heads: head_dim?", ["768", "64", "12"], 1, "768 / 12."],
  ["Dropout p = 0.5: survivors are multiplied by?", ["0.5", "2", "1"], 1, "1/(1 − p) keeps the expected sum."],
  ["What does out_proj do?", ["Splits heads", "Mixes the concatenated head outputs", "Applies the mask"], 1, "A Linear(d_out, d_out) after concatenation."]]}
},
oneline: "Causal attention masks future tokens by setting scores above the diagonal to −∞ before softmax (equivalent to zeroing and renormalising), so GPT can't peek at the answer during next-token training; dropout on attention weights zeroes some entries and rescales the rest by 1/(1−p) in training only; CausalAttention handles batches with keys.transpose(1,2) and stores the mask with register_buffer; multi-head attention runs h heads in parallel, simplest as a ModuleList of heads concatenated, efficiently by one projection reshaped with view/transpose into (b, heads, n, head_dim) and merged back with contiguous().view plus an output projection; DistilBERT has 12 heads × 6 layers, each head 64-wide, so heads split d_model = 768 rather than multiplying it.",
qa: [
 ["Why does GPT need a causal mask?", "So each position predicts the next token without seeing it; training matches generation.", ""],
 ["How is the causal mask applied efficiently?", "masked_fill future positions with −∞ before softmax.", ""],
 ["Is zero-then-renormalise wrong?", "No, it gives the same weights; −∞ is just one step.", ""],
 ["What does dropout do to attention weights?", "Randomly zeroes some and scales survivors by 1/(1−p), in training only.", ""],
 ["Why register_buffer?", "Non-trainable state that should move devices and be saved with the model.", ""],
 ["Why transpose(1, 2) instead of .T with batches?", ".T reverses all dims; we only want to swap tokens and features.", ""],
 ["What's multi-head attention?", "Several attention heads with separate projections run in parallel and concatenated.", ""],
 ["How are heads computed efficiently?", "One projection of size d_out, reshaped to (b, heads, n, head_dim).", ""],
 ["Why .contiguous() before .view()?", "transpose leaves memory out of order; view needs contiguous memory.", ""],
 ["What is out_proj?", "A linear layer mixing concatenated head outputs.", ""],
 ["How many heads in DistilBERT and GPT-2 small?", "12 per layer; DistilBERT 6 layers (72 heads), GPT-2 small 12 layers (144).", ""],
 ["Do more heads mean more compute?", "Not much: heads split d_model; total width stays the same.", ""]
],
gloss: [
 ["Causal attention", "Attention where tokens only see earlier tokens."],
 ["Causal mask", "Upper-triangle mask hiding future positions."],
 ["torch.tril / triu", "Lower / upper triangle of a matrix."],
 ["masked_fill", "Replace masked positions with a value (−∞)."],
 ["Dropout", "Randomly zeroing activations during training."],
 ["register_buffer", "Store a non-trainable tensor in a module."],
 ["Multi-head attention", "Parallel attention heads, concatenated."],
 ["Head dimension", "d_model / number of heads."],
 ["nn.ModuleList", "A list of modules registered with the parent."],
 ["view / reshape", "Change a tensor's shape without changing data."],
 ["contiguous", "Copy a tensor into row-major memory order."],
 ["Output projection", "Linear layer after concatenating heads."]
]
};
