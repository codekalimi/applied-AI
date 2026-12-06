window.NOTES = {
brand: "Lesson 07 · The transformer block and the GPT model",
footer: "Lesson 7 of LLMs from Scratch. Covers Maths course lecture 33 (inside the complete transformer block) and Build course videos U04M01 (prerequisites for chapter 4: layers, activations, losses, backward), U04M02 (coding an LLM architecture), U04M03 (layer normalisation), U04M04 (feed-forward network with GELU), U04M05 (shortcut connections), U04M06 (connecting attention and linear layers in a transformer block), U04M07 (coding the GPT model) and U04M08 (generating text). Parameter counts and gradient values were re-run in PyTorch for this page.",
hero: {
 h1: "A GPT is just embeddings, then the same transformer block repeated 12 times, then a layer that scores every word in the vocabulary. Each block is attention plus a small neural network, wrapped in LayerNorm and shortcuts.",
 lead: "The Build course assembles GPT-2 small (124M parameters) piece by piece: a <b>config dict</b> and a dummy model, <b>LayerNorm</b> from scratch, the <b>GELU</b> activation and a <b>4× feed-forward network</b>, <b>shortcut (residual) connections</b> that keep gradients alive, the <b>TransformerBlock</b>, the full <b>GPTModel</b>, and a <b>greedy generate loop</b>. The Maths course's lecture 33 explains the same block conceptually and places it among <b>encoder, decoder and encoder–decoder</b> models.",
 three: "Input token IDs become token plus position embeddings. Each of N blocks does: x = x + Attention(LayerNorm(x)), then x = x + FeedForward(LayerNorm(x)), keeping the shape (batch, tokens, 768). A final LayerNorm and a linear output head turn each token's vector into 50,257 logits. Generation repeatedly takes the last token's logits, picks the highest, appends it and runs again.",
 stations: [["arch", "The architecture", "Config + dummy"], ["ln", "LayerNorm", "Mean 0, variance 1"], ["gelu", "GELU + feed-forward", "768 → 3072 → 768"], ["shortcut", "Shortcut connections", "Gradient highway", 1], ["block", "Transformer block", "Pre-norm GPT-2 style"], ["gpt", "GPTModel", "124M parameters"], ["generate", "Generating text", "Greedy loop"], ["families", "Encoder vs decoder", "Three families"], ["slips", "Lecture notes", "Corrections"]]
},
sections: [
{id: "arch", nav: "Architecture", part: "Coding an LLM architecture (Build U04M02)", h2: "One config dict describes the whole model; a dummy version checks the shapes before the real parts exist",
 html: `<div class="two"><div>
 <pre><code>GPT_CONFIG_124M = {
    "vocab_size": 50257,     # BPE vocabulary
    "context_length": 1024,  # max tokens (position table rows)
    "emb_dim": 768,          # d_model
    "n_heads": 12,           # attention heads
    "n_layers": 12,          # transformer blocks
    "drop_rate": 0.1,        # dropout
    "qkv_bias": False        # bias in Q, K, V projections
}

batch = torch.stack([torch.tensor(tok.encode("Every effort moves you")),
                     torch.tensor(tok.encode("Every day holds a"))])   # (2, 4)
logits = model(batch)        # (2, 4, 50257)</code></pre>
 </div><div>
 <ul class="clean"><li>The <b>DummyGPTModel</b> has the real embeddings and output head but placeholder blocks and norms that pass input straight through. It proves the plumbing: (2, 4) IDs in, (2, 4, 50,257) logits out.</li><li>One row of logits per input token: each position predicts its own next token, which is exactly how training uses it (Lesson 08).</li><li>Raschka's habit: build the skeleton first, then fill in one part at a time and re-run the shape check.</li></ul>
 <div class="analogy"><h4>Analogy: a house plan before bricks</h4><p>A builder marks the rooms with chalk before laying a single brick. The dummy model is the chalk outline: every room is in place, then each wall gets built properly.</p></div></div></div>`},
{id: "ln", nav: "LayerNorm", part: "Layer normalisation (Build U04M03, Maths lecture 33)", h2: "For each token, shift its numbers to mean 0 and variance 1, then let the model rescale them",
 html: `<div class="two"><div data-w="ln"></div>
 <div><div class="formula">LN(x) = γ · (x − μ) / √(σ² + ε) + β</div>
 <ul class="clean"><li>μ and σ² are computed over the <b>features of one token</b> (the last dimension), not over the batch. So it works the same for batch size 1.</li><li>ε = 1e-5 avoids dividing by zero. γ (scale) and β (shift) are trainable, starting at 1 and 0, so the model can undo the normalisation if useful.</li><li>Raschka uses <code>unbiased=False</code> (divide by n, not n − 1) to match GPT-2's original TensorFlow code; with 768 features the difference is negligible.</li><li>Why: keeps activations in a steady range layer after layer, so training is stable and faster. Llama uses <b>RMSNorm</b>, which skips the mean subtraction.</li></ul>
 <div class="card"><h4>The book's example</h4><p>A Linear(5, 6) + ReLU on two random rows gives means 0.13 and 0.22, variances 0.02 and 0.04. After LayerNorm: mean 0, variance 1 for each row.</p></div></div></div>`},
{id: "gelu", nav: "GELU + FF", part: "Feed-forward network with GELU (Build U04M04, Maths lecture 33)", h2: "Each token goes through its own small two-layer network: expand 4×, GELU, shrink back",
 html: `<div class="two"><div data-w="act"></div>
 <div><pre><code>class GELU(nn.Module):        # tanh approximation used by GPT-2
    def forward(self, x):
        return 0.5 * x * (1 + torch.tanh(
            torch.sqrt(torch.tensor(2.0 / torch.pi)) * (x + 0.044715 * x**3)))

class FeedForward(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.layers = nn.Sequential(
            nn.Linear(cfg["emb_dim"], 4 * cfg["emb_dim"]),   # 768 → 3072
            GELU(),
            nn.Linear(4 * cfg["emb_dim"], cfg["emb_dim"]))   # 3072 → 768
    def forward(self, x): return self.layers(x)</code></pre>
 <ul class="clean" style="margin-top:10px"><li><b>GELU</b> is a smooth ReLU: small negative inputs give small negative outputs instead of exactly 0, so neurons don't "die" and gradients flow everywhere.</li><li>Without a non-linearity, two linear layers collapse into one linear layer; GELU is what lets the network learn curved functions.</li><li>The 4× expansion gives each token a wide space to transform in. It's two-thirds of each block's parameters.</li><li>Attention mixes information <b>between</b> tokens; the feed-forward network processes each token <b>on its own</b>.</li></ul></div></div>`},
{id: "shortcut", nav: "Shortcuts", part: "Shortcut connections (Build U04M05, Maths lecture 33)", h2: "Add the input back to each sub-layer's output, so gradients have a direct path through deep stacks",
 html: `<div class="two"><div data-w="grad"></div>
 <div><div class="formula">output = x + F(x)</div>
 <ul class="clean"><li>The book's experiment: a 5-layer network on input [1, 0, −1]. Without shortcuts, the first layer's average gradient is <b>0.0002</b>, 25× smaller than the last layer's 0.005: <b>vanishing gradients</b>. With shortcuts, gradients stay between 0.21 and 1.33.</li><li>In backprop the derivative of x + F(x) includes a "+1" path, so the signal reaches early layers even if F's gradient is tiny.</li><li>Introduced by ResNet (2015) for images; every transformer uses them.</li><li>Also called residual or skip connections.</li></ul>
 <div class="analogy"><h4>Analogy: the expressway beside the old road</h4><p>The old road goes through every village (layer) and messages get garbled on the way. The expressway runs alongside with exits to each village, so the original message always gets through and each village only adds its bit.</p></div></div></div>`},
{id: "block", nav: "Block", part: "The transformer block (Build U04M06, Maths lecture 33)", h2: "GPT-2's block is pre-norm: LayerNorm → attention → dropout → add; LayerNorm → feed-forward → dropout → add",
 html: `<div class="two"><div>
 <pre><code>class TransformerBlock(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.att = MultiHeadAttention(d_in=cfg["emb_dim"], d_out=cfg["emb_dim"],
            context_length=cfg["context_length"], num_heads=cfg["n_heads"],
            dropout=cfg["drop_rate"], qkv_bias=cfg["qkv_bias"])
        self.ff = FeedForward(cfg)
        self.norm1, self.norm2 = LayerNorm(cfg["emb_dim"]), LayerNorm(cfg["emb_dim"])
        self.drop_shortcut = nn.Dropout(cfg["drop_rate"])

    def forward(self, x):                       # (b, n, 768)
        shortcut = x
        x = self.drop_shortcut(self.att(self.norm1(x)))
        x = x + shortcut
        shortcut = x
        x = self.drop_shortcut(self.ff(self.norm2(x)))
        return x + shortcut                     # (b, n, 768)</code></pre>
 </div><div data-w="flow"></div></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Pre-norm vs post-norm</h4><p>The original 2017 transformer and BERT normalise <b>after</b> adding (post-norm), as the Maths lecture describes. GPT-2 and most modern LLMs normalise <b>before</b> each sub-layer (pre-norm), which trains more stably in deep stacks; it's why GPT-2 also needs a final LayerNorm before the output head.</p></div>
 <div class="card"><h4>Same shape in and out</h4><p>(b, n, 768) in, (b, n, 768) out. That's the property that lets you stack 12, 24 or 96 blocks without changing anything.</p></div></div>`},
{id: "gpt", nav: "GPTModel", part: "Coding the GPT model (Build U04M07)", h2: "Embeddings → 12 blocks → final LayerNorm → output head; 163M parameters, or 124M with weight tying",
 html: `<div class="two"><div>
 <pre><code>class GPTModel(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.tok_emb = nn.Embedding(cfg["vocab_size"], cfg["emb_dim"])
        self.pos_emb = nn.Embedding(cfg["context_length"], cfg["emb_dim"])
        self.drop_emb = nn.Dropout(cfg["drop_rate"])
        self.trf_blocks = nn.Sequential(*[TransformerBlock(cfg) for _ in range(cfg["n_layers"])])
        self.final_norm = LayerNorm(cfg["emb_dim"])
        self.out_head = nn.Linear(cfg["emb_dim"], cfg["vocab_size"], bias=False)

    def forward(self, in_idx):
        b, n = in_idx.shape
        x = self.tok_emb(in_idx) + self.pos_emb(torch.arange(n, device=in_idx.device))
        x = self.trf_blocks(self.drop_emb(x))
        return self.out_head(self.final_norm(x))     # (b, n, 50257)</code></pre>
 <div class="card" style="margin-top:14px"><h4>Where the parameters are</h4><p>Token embeddings 38.6M; position embeddings 0.8M; each block 7.09M (attention 2.36M, feed-forward 4.72M) × 12 = 85.0M; output head 38.6M. Total <b>163,009,536</b>, about <b>622 MB</b> in FP32.</p></div>
 </div><div>
 <div data-w="params"></div>
 <div class="card" style="margin-top:14px"><h4>Weight tying</h4><p>The original GPT-2 reuses the token embedding matrix as the output head (same 50,257 × 768 shape), which removes 38.6M parameters: 163.0M − 38.6M = <b>124.4M</b>, the "124M" in the name. The book keeps them separate because it trains better in this setting; Lesson 09 copies the embedding into the head when loading OpenAI's weights.</p></div></div></div>`},
{id: "generate", nav: "Generate", part: "Generating text (Build U04M08)", h2: "Feed the tokens, take the last position's logits, pick the highest, append, repeat",
 html: `<div class="two"><div>
 <pre><code>def generate_text_simple(model, idx, max_new_tokens, context_size):
    for _ in range(max_new_tokens):
        idx_cond = idx[:, -context_size:]          # crop to the context window
        with torch.no_grad():
            logits = model(idx_cond)               # (b, n, vocab)
        logits = logits[:, -1, :]                  # last position only
        probas = torch.softmax(logits, dim=-1)     # optional for argmax
        idx_next = torch.argmax(probas, dim=-1, keepdim=True)
        idx = torch.cat((idx, idx_next), dim=1)    # append
    return idx

model.eval()                                       # dropout off
out = generate_text_simple(model, encode("Hello, I am"), 6, 1024)</code></pre>
 </div><div>
 <ul class="clean"><li>Only the <b>last</b> row of logits matters for the next token; earlier rows predict tokens we already have.</li><li><b>Cropping</b> to the last <code>context_size</code> tokens keeps the input within the position table (1,024 rows).</li><li>Softmax doesn't change which entry is largest, so argmax of logits works too; it's shown for clarity.</li><li>The untrained model outputs gibberish ("Hello, I am Featureiman Byeswickattribute argue" in the book) because its weights are random. Lesson 08 trains it; Lesson 09 replaces greedy argmax with temperature and top-k.</li></ul>
 <div class="analogy"><h4>Analogy: a typing autocomplete with no memory of school</h4><p>The keyboard has the full machinery but has never seen a sentence, so its suggestions are random. Same engine, no learning yet.</p></div>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "families", nav: "Families", part: "Three transformer families (Maths lecture 33)", h2: "Encoder-only understands, decoder-only generates, encoder–decoder transforms one sequence into another",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Family</th><th>Attention</th><th>Examples</th><th>Good for</th></tr></thead><tbody>
 <tr><td data-l="Family"><b>Encoder-only</b></td><td data-l="Attention">Bidirectional</td><td data-l="Examples">BERT, RoBERTa, DistilBERT</td><td data-l="Good for">Classification, embeddings, similarity</td></tr>
 <tr><td data-l="Family"><b>Decoder-only</b></td><td data-l="Attention">Causal</td><td data-l="Examples">GPT series, Llama, Mistral</td><td data-l="Good for">Generation, chat, most modern LLMs</td></tr>
 <tr><td data-l="Family"><b>Encoder–decoder</b></td><td data-l="Attention">Bidirectional encoder + causal decoder with cross-attention</td><td data-l="Examples">T5, BART, original transformer</td><td data-l="Good for">Translation, summarisation</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Modern block upgrades</h4><p>Lecture 33 mentions them: <b>RMSNorm</b> instead of LayerNorm, <b>SwiGLU</b> instead of GELU (Llama, PaLM), pre-norm, and RoPE positions. Lesson 12 compares GPT-2 with Llama-style blocks.</p></div>
 <div class="card"><h4>Depth in practice</h4><p>BERT-base 12 layers, GPT-2 small 12, GPT-3 175B 96. Lower layers tend to capture local patterns, higher layers more abstract meaning.</p></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Corrections", h2: "Where the lectures need a footnote",
 html: `<div class="grid2"><div class="card"><h4>GPT-3's depth</h4><p>Lecture 33 says GPT-3 175B has "126 layers" and GPT-4 "an estimated 96". GPT-3 175B has <b>96</b> layers (paper, 2020). OpenAI hasn't published GPT-4's architecture, so any layer count is a rumour.</p></div>
 <div class="card"><h4>Post-norm described, pre-norm coded</h4><p>The Maths lecture walks through add-then-normalise (post-norm). The Build course codes GPT-2's normalise-then-add (pre-norm). Both are valid; know which one each model uses.</p></div>
 <div class="card"><h4>"Internal covariate shift"</h4><p>That's the historical motivation given for normalisation layers. Later research suggests the main benefit is a smoother loss surface; either way, normalisation makes training stable.</p></div>
 <div class="card"><h4>"124M" vs 163M</h4><p>Both are right: 163M counts a separate output head; 124M is with the head tied to the token embeddings, as in OpenAI's release.</p></div></div>`}
],
widgets: {
 ln: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>LayerNorm one token</h4><p style="margin:0 0 6px;font-size:14px">The book's first ReLU output row (6 features). Edit any value.</p><div id="in" class="toks"></div><div id="o" class="scrollx"></div>`;
  const x = [0.2260, 0.3470, 0, 0.2216, 0, 0];
  el.querySelector("#in").innerHTML = x.map((v, i) => `<input type="number" step="0.1" value="${v}" data-i="${i}" style="width:70px">`).join("");
  const draw = () => { const v = [...el.querySelectorAll("#in input")].map(i => +i.value || 0), n = v.length, m = v.reduce((a, b) => a + b) / n, va = v.reduce((a, b) => a + (b - m) ** 2, 0) / n, y = v.map(a => (a - m) / Math.sqrt(va + 1e-5));
   const ym = y.reduce((a, b) => a + b) / n, yv = y.reduce((a, b) => a + (b - ym) ** 2, 0) / n;
   el.querySelector("#o").innerHTML = `<table class="mat"><tr><th></th>${v.map((_, i) => `<th>${i}</th>`).join("")}<th>mean</th><th>var</th></tr><tr><th>x</th>${v.map(a => `<td>${a.toFixed(3)}</td>`).join("")}<td>${m.toFixed(3)}</td><td>${va.toFixed(4)}</td></tr><tr><th>LN(x)</th>${y.map(a => `<td class="hl">${a.toFixed(3)}</td>`).join("")}<td>${Math.abs(ym).toFixed(3)}</td><td>${yv.toFixed(3)}</td></tr></table><p style="font-size:13px;margin:4px 0 0">γ = 1, β = 0 (their starting values). Variance uses n, not n−1 (unbiased=False).</p>`; };
  el.querySelectorAll("#in input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 act: {type: "custom", render: el => {
  el.classList.add("demo");
  const gelu = x => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))), relu = x => Math.max(0, x);
  const pts = f => Array.from({length: 81}, (_, i) => { const x = -4 + i * 0.1; return `${(x + 4) * 30},${150 - f(x) * 30}`; }).join(" ");
  el.innerHTML = `<h4>GELU vs ReLU</h4><svg viewBox="0 0 240 180" style="width:100%;max-width:360px;display:block;margin:0 auto"><path d="M0 150H240M120 0V180" stroke="currentColor" stroke-width=".6" opacity=".4"/><polyline points="${pts(relu)}" fill="none" stroke="#4fb3e8" stroke-width="2.5"/><polyline points="${pts(gelu)}" fill="none" stroke="#ff7a1a" stroke-width="2.5"/><text x="6" y="14" font-size="10" fill="#ff7a1a">GELU</text><text x="6" y="28" font-size="10" fill="#4fb3e8">ReLU</text></svg>
  <label class="field"><span>x: <b id="vx">-0.5</b></span><input type="range" id="x" min="-4" max="4" step="0.1" value="-0.5"></label><div id="o" class="formula"></div>`;
  const draw = () => { const x = +el.querySelector("#x").value; el.querySelector("#vx").textContent = x.toFixed(1);
   el.querySelector("#o").innerHTML = `ReLU(${x.toFixed(1)}) = ${relu(x).toFixed(4)} &nbsp; GELU(${x.toFixed(1)}) = <b>${gelu(x).toFixed(4)}</b><br>${x < 0 && x > -3 ? "GELU lets a little negative signal through; ReLU outputs exactly 0 (and gradient 0)." : x >= 0 ? "For positive inputs both are close to x." : "Very negative: both ≈ 0."}`; };
  el.querySelector("#x").addEventListener("input", draw); draw(); }},
 grad: {type: "custom", render: el => {
  el.classList.add("demo");
  const no = [0.000202, 0.00012, 0.000715, 0.001399, 0.00505], yes = [0.221698, 0.206941, 0.32897, 0.266573, 1.325854];
  el.innerHTML = `<h4>Mean gradient per layer (book experiment)</h4><label class="field"><span><input type="checkbox" id="s"> Use shortcut connections</span></label><div id="o" class="ctx"></div><p id="n" style="font-size:13px;margin:6px 0 0"></p>`;
  const draw = () => { const s = el.querySelector("#s").checked, g = s ? yes : no, mx = s ? 1.4 : 0.0055;
   el.querySelector("#o").innerHTML = g.map((v, i) => `<div class="ctxrow"><span>layer ${i + 1}</span><div class="t"><i class="${i === 0 ? "o" : ""}" style="width:${v / mx * 100}%"></i></div><span class="v">${v < 0.01 ? v.toFixed(6) : v.toFixed(3)}</span></div>`).join("");
   el.querySelector("#n").textContent = s ? "With shortcuts the first layer's gradient (0.22) is similar to the others: every layer learns." : "Without shortcuts the first layer gets 25× less gradient than the last: it barely learns. (Scale differs between the two views.)"; };
  el.querySelector("#s").addEventListener("input", draw); draw(); }},
 flow: {type: "steps", title: "One token through a GPT-2 block", items: [
  ["Input x", "<p>(b, n, 768) from the embeddings or the previous block. Save it as the shortcut.</p>"],
  ["LayerNorm 1", "<p>Normalise each token's 768 numbers.</p>"],
  ["Masked multi-head attention", "<p>12 heads, causal mask: tokens gather information from earlier tokens.</p>"],
  ["Dropout + add", "<p>x = x + dropout(attention output). Save the new x as the shortcut.</p>"],
  ["LayerNorm 2", "<p>Normalise again.</p>"],
  ["Feed-forward", "<p>768 → 3,072 → GELU → 768, each token separately.</p>"],
  ["Dropout + add", "<p>x = x + dropout(FF output). Output (b, n, 768) goes to the next block.</p>"]]},
 params: {type: "custom", render: el => {
  el.classList.add("demo");
  const M = {"GPT-2 small (124M)": [768, 12, 12], "GPT-2 medium (355M)": [1024, 24, 16], "GPT-2 large (774M)": [1280, 36, 20], "GPT-2 XL (1.5B)": [1600, 48, 25]};
  el.innerHTML = `<h4>Parameter counter</h4><label class="field"><span>Model</span><select id="m">${Object.keys(M).map(k => `<option>${k}</option>`).join("")}</select></label><label class="field"><span><input type="checkbox" id="t" checked> Weight tying (share embedding and output head)</span></label><label class="field"><span><input type="checkbox" id="b"> qkv_bias (GPT-2's real weights use it)</span></label><div id="o" class="ctx"></div><p id="n" style="font-size:14px;margin:6px 0 0"></p>`;
  const draw = () => { const [d, L, h] = M[el.querySelector("#m").value], tie = el.querySelector("#t").checked, qb = el.querySelector("#b").checked, V = 50257, C = 1024;
   const att = 4 * d * d + d + (qb ? 3 * d : 0), ff = 8 * d * d + 5 * d, blk = att + ff + 4 * d, emb = V * d, pos = C * d, head = tie ? 0 : V * d, tot = emb + pos + L * blk + 2 * d + head;
   const rows = [["Token embedding", emb], ["Position embedding", pos], [`${L} blocks`, L * blk], ["Output head", head]];
   el.querySelector("#o").innerHTML = rows.map(([k, v]) => `<div class="ctxrow"><span>${k}</span><div class="t"><i style="width:${v / tot * 100}%"></i></div><span class="v">${(v / 1e6).toFixed(1)}M</span></div>`).join("");
   el.querySelector("#n").innerHTML = `Total <b>${tot.toLocaleString()}</b> (${(tot / 1e6).toFixed(1)}M), ${(tot * 4 / 1024 ** 2).toFixed(0)} MB in FP32. Per block: attention ${(att / 1e6).toFixed(2)}M, feed-forward ${(ff / 1e6).toFixed(2)}M, ${h} heads of ${d / h}.`; };
  el.querySelectorAll("select,input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 quiz: {type: "quiz", title: "GPT architecture check", items: [
  ["LayerNorm's mean and variance are computed over…", ["The batch", "Each token's features", "All tokens"], 1, "The last dimension of one token, so it works at batch size 1."],
  ["Why shortcut connections?", ["Fewer parameters", "Keep gradients from vanishing in deep stacks", "Speed up attention"], 1, "x + F(x) gives gradients a direct path."],
  ["Feed-forward hidden size in GPT-2 small?", ["768", "3,072", "50,257"], 1, "4 × 768."],
  ["Output shape for input (2, 4)?", ["(2, 4, 768)", "(2, 50257)", "(2, 4, 50257)"], 2, "One vocabulary-sized row of logits per token."],
  ["163M vs 124M parameters: the difference is…", ["Dropout", "The separate output head (weight tying removes it)", "Position embeddings"], 1, "50,257 × 768 ≈ 38.6M."]]}
},
oneline: "A GPT model is token + position embeddings, N identical pre-norm transformer blocks (x = x + Attn(LN(x)); x = x + FF(LN(x)), with dropout on each branch), a final LayerNorm and a linear head producing vocabulary logits; LayerNorm normalises each token's features to mean 0 and variance 1 with trainable scale and shift, the feed-forward network expands 768 → 3,072 with GELU (a smooth ReLU) and back, shortcut connections keep gradients from vanishing (0.0002 vs 0.22 in the book's test), GPT-2 small has 163M parameters with a separate head or 124M with weight tying, and greedy generation repeatedly appends the argmax of the last position's logits, cropping to the context length.",
qa: [
 ["What are the parts of a transformer block?", "LayerNorm, multi-head attention, shortcut; LayerNorm, feed-forward, shortcut; dropout on each branch.", ""],
 ["What does LayerNorm do?", "Normalises each token's features to mean 0 and variance 1, then applies trainable scale and shift.", ""],
 ["LayerNorm vs BatchNorm?", "LayerNorm normalises across features per token; BatchNorm across the batch, which suits fixed-size vision batches, not variable text.", ""],
 ["What is GELU?", "A smooth ReLU-like activation that passes small negative values; used in GPT-2 and BERT.", ""],
 ["Why is the feed-forward layer 4× wider?", "A design choice from the original transformer that gives each token a larger space to transform in.", ""],
 ["What do shortcut connections solve?", "Vanishing gradients in deep networks, by adding the input to each sub-layer output.", ""],
 ["Pre-norm vs post-norm?", "Pre-norm normalises before each sub-layer (GPT-2, modern LLMs); post-norm after adding (original transformer, BERT).", ""],
 ["How many parameters in GPT-2 small?", "124M with weight tying; 163M with a separate output head.", ""],
 ["What is weight tying?", "Using the token embedding matrix as the output layer.", ""],
 ["How does greedy generation work?", "Take the last position's logits, argmax, append, repeat, cropping to context length.", ""],
 ["Encoder vs decoder vs encoder–decoder?", "Bidirectional understanding; causal generation; sequence-to-sequence with cross-attention.", ""],
 ["What do Llama-style blocks change?", "RMSNorm, SwiGLU, RoPE, no biases.", ""]
],
gloss: [
 ["Transformer block", "Attention + feed-forward with norms and shortcuts."],
 ["LayerNorm", "Per-token normalisation with learned scale and shift."],
 ["RMSNorm", "LayerNorm without mean subtraction."],
 ["GELU", "Gaussian error linear unit, a smooth activation."],
 ["SwiGLU", "Gated activation used in Llama-style MLPs."],
 ["Feed-forward network", "Per-token two-layer MLP inside each block."],
 ["Shortcut connection", "Adding a layer's input to its output."],
 ["Vanishing gradient", "Gradients shrinking toward zero in early layers."],
 ["Pre-norm", "Normalising before each sub-layer."],
 ["Weight tying", "Sharing input embedding and output head weights."],
 ["Logits", "Unnormalised scores over the vocabulary."],
 ["Greedy decoding", "Always picking the highest-scoring token."],
 ["Config dict", "Dictionary of model hyperparameters."]
]
};
