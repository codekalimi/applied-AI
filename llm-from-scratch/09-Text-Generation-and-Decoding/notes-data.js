window.NOTES = {
brand: "Lesson 09 · Text generation and decoding",
footer: "Lesson 9 of LLMs from Scratch. Covers Maths course lecture 34 (causal attention and how generative LLMs produce text) and Build course videos U05M06 (decoding strategies), U05M07 (temperature scaling), U05M08 (top-k sampling), U05M09 (modifying the text generation function), U05M10 (loading and saving model weights) and U05M11 (loading pretrained weights from OpenAI). The 9-token vocabulary and logits are the book's; sample counts in the widget come from your browser's random draws.",
hero: {
 h1: "The model only gives probabilities. Whether you get the same safe sentence every time or something creative depends on the decoding rule: greedy, temperature, top-k or top-p.",
 lead: "The Build course explains why greedy <b>argmax</b> is repetitive, then adds <b>sampling</b> with <code>torch.multinomial</code>, <b>temperature scaling</b> and <b>top-k</b> on a 9-word toy vocabulary, folds them into a new <b>generate()</b> with an <b>end-of-sequence</b> stop, shows how to <b>save and load</b> weights and optimizer state, and finally <b>loads OpenAI's GPT-2 weights</b> into the model from Lesson 07, mapping each TensorFlow tensor to the right layer. The Maths course's lecture 34 explains the same loop from the attention side: <b>last hidden state → logits → softmax → decoding → append</b>.",
 three: "Only the last position's hidden state predicts the next token; a linear layer turns it into logits and softmax into probabilities. Greedy picks the top token every time. Sampling draws from the distribution; dividing logits by a temperature below 1 sharpens it, above 1 flattens it. Top-k keeps only the k best logits (others set to −∞); top-p keeps the smallest set whose probabilities add up to p. The loop stops at an end token or a length limit. Pre-trained weights make all of this produce sensible text.",
 stations: [["last", "Last hidden state", "Logits for next token"], ["greedy", "Greedy vs sampling", "argmax vs multinomial"], ["temp", "Temperature", "Sharpen or flatten", 1], ["topk", "Top-k and top-p", "Cut the tail"], ["gen", "New generate()", "Stop at EOS"], ["save", "Save and load", "state_dict"], ["gpt2", "Load GPT-2 weights", "TensorFlow → PyTorch"], ["slips", "Lecture notes", "Context"]]
},
sections: [
{id: "last", nav: "Last state", part: "From hidden state to next token (Maths lecture 34)", h2: "After all blocks, only the last token's vector predicts what comes next",
 html: `<div class="two"><div>
 <ul class="clean"><li>The model estimates P(x<sub>t+1</sub> | x<sub>1</sub>, …, x<sub>t</sub>): a probability for every vocabulary token.</li><li>Causal masking means the last position is the only one that has seen the whole input, so its hidden state is used.</li><li>A learned linear layer maps it to <b>logits</b> (one unbounded score per token); softmax turns them into probabilities that sum to 1. The exp in softmax gives higher logits disproportionately more mass.</li><li>A <b>decoding strategy</b> picks a token; it's appended, and the loop repeats until an end token, a max length or a stop string.</li><li>Each step re-runs the model on a longer sequence, so generation cost grows with length (the KV cache, Lesson 12, avoids recomputing old tokens).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a cricket commentator</h4><p>The commentator's next word depends on everything said so far, but it's the latest moment that decides it. Calm commentary picks the obvious next phrase (greedy); an excitable one sometimes picks a surprising word (high temperature).</p></div>
 <div class="say"><h4>Key line for interviews</h4><p>"Decoding settings change how we choose from the distribution, not what the model knows."</p></div></div></div>`},
{id: "greedy", nav: "Greedy", part: "Greedy decoding vs sampling (Build U05M06–U05M07)", h2: "argmax always picks the same token; multinomial sampling picks in proportion to the probabilities",
 html: `<div class="two"><div>
 <pre><code>vocab = {"closer": 0, "every": 1, "effort": 2, "forward": 3, "inches": 4,
         "moves": 5, "pizza": 6, "toward": 7, "you": 8}
next_token_logits = torch.tensor(
    [4.51, 0.89, -1.90, 6.75, 1.63, -1.62, -1.89, 6.28, 1.79])
probas = torch.softmax(next_token_logits, dim=0)

torch.argmax(probas).item()                        # 3 → "forward", every time
torch.manual_seed(123)
torch.multinomial(probas, num_samples=1).item()    # usually forward, sometimes toward

# 1,000 draws: forward 582, toward 343, closer 73, inches 2</code></pre>
 </div><div>
 <ul class="clean"><li>Context: "every effort moves you …". Both "forward" and "toward" are reasonable; greedy always says forward.</li><li>Greedy is <b>deterministic</b> and tends to repeat itself in long text. Good for extraction or classification-style answers.</li><li>Sampling gives <b>variety</b>: "toward" appears about a third of the time, matching its probability. The risk is occasionally picking nonsense like "pizza".</li><li>Temperature and top-k/top-p control that trade-off.</li></ul>
 <div class="analogy"><h4>Analogy: ordering at your usual dhaba</h4><p>Greedy is always ordering dal makhani because it's your top favourite. Sampling sometimes orders paneer, in proportion to how much you like it. You never order something you hate, if top-k is on.</p></div></div></div>`},
{id: "temp", nav: "Temperature", part: "Temperature scaling (Build U05M07)", h2: "Divide logits by T before softmax: T < 1 sharpens, T > 1 flattens, T → 0 becomes greedy",
 html: `<div class="two"><div data-w="sampler"></div>
 <div><div class="formula">p<sub>i</sub> = softmax(z<sub>i</sub> / T)</div>
 <ul class="clean"><li>T = 1: original probabilities (forward ≈ 57%).</li><li>T = 0.1: forward ≈ 99%; almost greedy.</li><li>T = 5: much flatter; even "pizza" gets sampled sometimes.</li><li>Temperature changes <b>how peaked</b> the distribution is, never the <b>order</b> of tokens.</li><li>In APIs, temperature 0 usually means greedy; 0.7–1.0 is common for chat; lower for factual or code tasks.</li></ul>
 <div class="analogy"><h4>Analogy: the spice level of a recipe</h4><p>Low temperature is mild: the same reliable taste every time. High temperature is extra spicy: exciting, sometimes too much. You pick the level for the occasion.</p></div></div></div>`},
{id: "topk", nav: "Top-k / top-p", part: "Top-k and top-p sampling (Build U05M08, Maths lecture 34)", h2: "Cut away unlikely tokens before sampling, so creativity doesn't produce nonsense",
 html: `<div class="two"><div>
 <pre><code>top_k = 3
top_logits, _ = torch.topk(next_token_logits, top_k)   # [6.75, 6.28, 4.51]
new_logits = torch.where(
    next_token_logits < top_logits[-1],                  # below the 3rd best
    torch.tensor(float("-inf")), next_token_logits)
topk_probas = torch.softmax(new_logits / temperature, dim=0)
# only forward, toward, closer can now be chosen</code></pre>
 <ul class="clean" style="margin-top:10px"><li><b>Top-k</b>: keep the k highest logits, set the rest to −∞ (probability 0). Fixed size, whatever the distribution looks like.</li><li><b>Top-p (nucleus)</b>: keep the smallest set of tokens whose probabilities sum to at least p (e.g. 0.9). Adapts: few tokens when the model is sure, many when unsure. The Maths lecture covers it; the book focuses on top-k.</li><li>Combine: top-k or top-p to cut the tail, then temperature to set the spread.</li></ul>
 </div><div>
 <div class="card"><h4>Typical settings</h4><ul class="clean"><li>Code, extraction, classification: temperature 0 (greedy).</li><li>Chat: temperature ~0.7, top-p ~0.9.</li><li>Brainstorming: temperature ~1.0, top-p 0.95.</li><li>Model cards often recommend their own values; start there.</li></ul></div>
 <div class="analogy"><h4>Analogy: a shortlist before the final pick</h4><p>A hiring panel shortlists the top 3 candidates (top-k) or everyone above a cumulative-score cut-off (top-p), then makes a final choice among them. Nobody outside the shortlist gets the job, however lucky.</p></div></div></div>`},
{id: "gen", nav: "generate()", part: "Modifying the generation function (Build U05M09)", h2: "One function with temperature, top-k and an end-of-sequence stop",
 html: `<div class="two"><div>
 <pre><code>def generate(model, idx, max_new_tokens, context_size,
             temperature=0.0, top_k=None, eos_id=None):
    for _ in range(max_new_tokens):
        idx_cond = idx[:, -context_size:]
        with torch.no_grad():
            logits = model(idx_cond)[:, -1, :]
        if top_k is not None:
            top_logits, _ = torch.topk(logits, top_k)
            logits = torch.where(logits < top_logits[:, -1:],
                                 torch.tensor(float("-inf")).to(logits.device), logits)
        if temperature > 0.0:
            probs = torch.softmax(logits / temperature, dim=-1)
            idx_next = torch.multinomial(probs, num_samples=1)
        else:
            idx_next = torch.argmax(logits, dim=-1, keepdim=True)
        if idx_next == eos_id:          # stop early
            break
        idx = torch.cat((idx, idx_next), dim=1)
    return idx

generate(model, text_to_token_ids("Every effort moves you", tok), 15,
         context_size=256, top_k=25, temperature=1.4)</code></pre>
 </div><div>
 <ul class="clean"><li><code>temperature=0.0</code> falls back to greedy, so the old behaviour is still available.</li><li><b>EOS</b>: GPT-2's <code>&lt;|endoftext|&gt;</code> (ID 50256) can act as the stop token. A model only learns to emit it if training data contains it at the ends of answers, which instruction tuning (Lesson 11) does.</li><li>With the overfit Verdict model, top-k + temperature produces new combinations instead of copying the story verbatim.</li><li>The <code>idx_next == eos_id</code> check works for batch size 1; batched generation needs per-row tracking.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "save", nav: "Save / load", part: "Saving and loading weights (Build U05M10)", h2: "Save the state_dict, and the optimizer's state too if you'll keep training",
 html: `<div class="two"><div>
 <pre><code># weights only (for inference)
torch.save(model.state_dict(), "model.pth")
model = GPTModel(GPT_CONFIG_124M)
model.load_state_dict(torch.load("model.pth", map_location=device))
model.eval()

# to resume training: include the optimizer
torch.save({"model_state_dict": model.state_dict(),
            "optimizer_state_dict": optimizer.state_dict()}, "model_and_optimizer.pth")
ckpt = torch.load("model_and_optimizer.pth", map_location=device)
model.load_state_dict(ckpt["model_state_dict"])
optimizer.load_state_dict(ckpt["optimizer_state_dict"])
model.train()</code></pre>
 </div><div>
 <ul class="clean"><li>A <code>state_dict</code> maps each layer name to its tensor (weights and registered buffers like the causal mask).</li><li><b>AdamW keeps two extra values per parameter</b> (running averages), so its state is about twice the model's size. Without it, resuming training restarts the optimizer from scratch.</li><li><code>map_location</code> lets you load GPU-saved weights on a CPU machine.</li><li>Call <code>model.eval()</code> after loading for inference so dropout is off.</li></ul>
 <div class="analogy"><h4>Analogy: saving a game</h4><p>Saving only your character (weights) lets you replay. Saving the character plus the quest log (optimizer state) lets you continue exactly where you stopped.</p></div></div></div>`},
{id: "gpt2", nav: "GPT-2 weights", part: "Loading OpenAI's GPT-2 weights (Build U05M11)", h2: "Download the TensorFlow checkpoint, match the config, then copy each tensor into the right PyTorch layer",
 html: `<div class="two"><div>
 <pre><code>from gpt_download import download_and_load_gpt2
settings, params = download_and_load_gpt2(model_size="124M", models_dir="gpt2")

model_configs = {
    "gpt2-small (124M)":  {"emb_dim": 768,  "n_layers": 12, "n_heads": 12},
    "gpt2-medium (355M)": {"emb_dim": 1024, "n_layers": 24, "n_heads": 16},
    "gpt2-large (774M)":  {"emb_dim": 1280, "n_layers": 36, "n_heads": 20},
    "gpt2-xl (1558M)":    {"emb_dim": 1600, "n_layers": 48, "n_heads": 25}}
NEW_CONFIG = GPT_CONFIG_124M.copy()
NEW_CONFIG.update(model_configs["gpt2-small (124M)"])
NEW_CONFIG.update({"context_length": 1024, "qkv_bias": True})

gpt = GPTModel(NEW_CONFIG)
load_weights_into_gpt(gpt, params)    # assign() each tensor, with shape checks
gpt.eval()</code></pre>
 </div><div>
 <ul class="clean"><li><b>Match the architecture exactly</b>: context length back to <b>1,024</b> and <b>qkv_bias=True</b> (OpenAI used biases in Q, K, V; most newer LLMs don't).</li><li>OpenAI stores Q, K and V in one combined matrix per block (<code>c_attn</code>); <code>np.split(…, 3)</code> separates them. Their dense weights are stored transposed relative to <code>nn.Linear</code>, hence <code>.T</code>.</li><li>An <code>assign()</code> helper checks shapes before copying, so a mismatch fails loudly instead of silently.</li><li>The output head gets the <b>token embedding</b> weights (weight tying), since OpenAI didn't store a separate head.</li><li>Download needs TensorFlow (Lesson 01); alternative loaders read the same weights from Hugging Face or safetensors files.</li><li>Result: "Every effort moves you" now continues as coherent English, proving the from-scratch model is architecturally identical to GPT-2.</li></ul></div></div>
 <div data-w="map" style="margin-top:14px"></div>`},
{id: "slips", nav: "Lecture notes", part: "Context and corrections", h2: "Small things worth knowing",
 html: `<div class="grid2"><div class="card"><h4>"0.09% toward"</h4><p>At temperature 0.1 the video reads toward as "0.09%". The exact value is about 0.9%, with forward at about 99.1%. Either way: nearly greedy.</p></div>
 <div class="card"><h4>"Large negative value" vs −∞</h4><p>Lecture 34 says masked positions get a "large negative value". The book uses −∞; some implementations use a large finite negative (e.g. −1e9) to avoid NaNs when a whole row is masked. Same effect after softmax.</p></div>
 <div class="card"><h4>Greedy isn't always worse</h4><p>Greedy is ideal for deterministic tasks (classification labels, JSON extraction). Sampling helps open-ended text. Choose by task.</p></div>
 <div class="card"><h4>Only GPT-2 from OpenAI</h4><p>OpenAI released GPT-2's weights but not GPT-3's or GPT-4's; GPT-3 uses essentially the same architecture at larger scale, which is why the book's model is a faithful mini version.</p></div></div>`}
],
widgets: {
 sampler: {type: "custom", render: el => {
  el.classList.add("demo");
  const V = ["closer", "every", "effort", "forward", "inches", "moves", "pizza", "toward", "you"], Z = [4.51, 0.89, -1.90, 6.75, 1.63, -1.62, -1.89, 6.28, 1.79];
  el.innerHTML = `<h4>Decode "every effort moves you …"</h4>
  <label class="field"><span>Temperature T: <b id="vt">1.0</b></span><input type="range" id="t" min="0" max="5" step="0.1" value="1"></label>
  <label class="field"><span>Top-k: <b id="vk">off</b></span><input type="range" id="k" min="0" max="9" value="0"></label>
  <label class="field"><span>Top-p: <b id="vp">off</b></span><input type="range" id="p" min="0" max="1" step="0.05" value="1"></label>
  <div id="o" class="ctx"></div><p style="margin:8px 0 0"><button class="btn" id="go">Sample 1,000 times</button></p><p id="n" style="font-size:14px;margin:6px 0 0"></p>`;
  let counts = null;
  const probs = () => { const T = +el.querySelector("#t").value, k = +el.querySelector("#k").value, p = +el.querySelector("#p").value;
   let z = Z.slice(); if (k > 0) { const th = [...z].sort((a, b) => b - a)[k - 1]; z = z.map(v => v < th ? -Infinity : v); }
   if (T === 0) { const m = Math.max(...z); return z.map(v => v === m ? 1 : 0); }
   const m = Math.max(...z), e = z.map(v => isFinite(v) ? Math.exp((v - m) / T) : 0), s = e.reduce((a, b) => a + b); let pr = e.map(v => v / s);
   if (p < 1) { const idx = pr.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); let c = 0; const keep = new Set(); for (const [v, i] of idx) { keep.add(i); c += v; if (c >= p) break; } pr = pr.map((v, i) => keep.has(i) ? v : 0); const s2 = pr.reduce((a, b) => a + b); pr = pr.map(v => v / s2); }
   return pr; };
  const draw = () => { const T = +el.querySelector("#t").value, k = +el.querySelector("#k").value, p = +el.querySelector("#p").value;
   el.querySelector("#vt").textContent = T === 0 ? "0 (greedy)" : T.toFixed(1); el.querySelector("#vk").textContent = k ? k : "off"; el.querySelector("#vp").textContent = p < 1 ? p.toFixed(2) : "off";
   const pr = probs();
   el.querySelector("#o").innerHTML = V.map((w, i) => `<div class="ctxrow"><span>${w} <small style="color:var(--soft)">${Z[i]}</small></span><div class="t"><i class="${pr[i] === Math.max(...pr) ? "o" : ""}" style="width:${pr[i] * 100}%"></i></div><span class="v">${(pr[i] * 100).toFixed(1)}%${counts ? " · " + counts[i] : ""}</span></div>`).join("");
   el.querySelector("#n").textContent = counts ? "Counts after 1,000 random draws shown after each %." : "Logits shown next to each word. Click sample to draw 1,000 tokens."; };
  el.querySelector("#go").onclick = () => { const pr = probs(); counts = V.map(() => 0); for (let n = 0; n < 1000; n++) { let r = Math.random(), i = 0; while (i < pr.length - 1 && r > pr[i]) { r -= pr[i]; i++; } counts[i]++; } draw(); };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", () => { counts = null; draw(); })); draw(); }},
 map: {type: "steps", title: "load_weights_into_gpt: where each OpenAI tensor goes", items: [
  ["wpe, wte", "<p>Position and token embeddings → <code>pos_emb.weight</code>, <code>tok_emb.weight</code>.</p>"],
  ["attn/c_attn (w, b)", "<p>One combined QKV matrix per block → <code>np.split(…, 3, axis=-1)</code> → W_query, W_key, W_value (transposed) and their biases.</p>"],
  ["attn/c_proj", "<p>Attention output projection → <code>att.out_proj</code>.</p>"],
  ["mlp/c_fc, mlp/c_proj", "<p>Feed-forward first and second linear layers → <code>ff.layers[0]</code>, <code>ff.layers[2]</code>.</p>"],
  ["ln_1, ln_2 (g, b)", "<p>LayerNorm gamma/beta → <code>norm1.scale/shift</code>, <code>norm2.scale/shift</code>.</p>"],
  ["ln_f", "<p>Final LayerNorm → <code>final_norm</code>.</p>"],
  ["(no separate head)", "<p><code>out_head.weight = wte</code>: weight tying.</p>"]]},
 quiz: {type: "quiz", title: "Decoding check", items: [
  ["Temperature 0.1 makes sampling…", ["More random", "Almost greedy", "Ignore the logits"], 1, "Dividing by a small T exaggerates gaps; the top token dominates."],
  ["Top-k = 3 on the toy vocabulary keeps…", ["forward, toward, closer", "every, effort, moves", "all 9"], 0, "The three highest logits: 6.75, 6.28, 4.51."],
  ["Which adapts the shortlist size to the model's confidence?", ["Top-k", "Top-p", "Greedy"], 1, "Top-p keeps tokens until cumulative probability ≥ p."],
  ["Why save optimizer state?", ["Smaller files", "To resume training without resetting AdamW's moments", "Required for inference"], 1, "AdamW tracks running averages per parameter."],
  ["What must change to load GPT-2's weights?", ["Vocabulary size", "context_length 1024 and qkv_bias=True", "Number of heads to 8"], 1, "Match OpenAI's architecture exactly."]]}
},
oneline: "Generation uses only the last position's hidden state, projected to logits and softmaxed; greedy argmax is deterministic but repetitive, while multinomial sampling draws in proportion to probabilities (book: forward 582, toward 343, closer 73 of 1,000), temperature divides logits to sharpen (T<1) or flatten (T>1) the distribution, top-k keeps the k best logits and top-p the smallest set reaching probability p, and the loop stops at an EOS token or length limit; weights are saved with state_dict (plus optimizer state to resume training), and OpenAI's GPT-2 checkpoints load into the from-scratch model once context_length is 1,024 and qkv_bias is True, with the combined QKV matrix split and the output head tied to the token embeddings.",
qa: [
 ["Why use only the last position's logits when generating?", "With causal masking it's the only position that has seen the whole input.", ""],
 ["Greedy decoding pros and cons?", "Deterministic and fast; repetitive and bland for open text.", ""],
 ["What does temperature do?", "Divides logits before softmax: <1 sharpens, >1 flattens; 0 is greedy.", ""],
 ["Does temperature change token order?", "No, only how peaked the distribution is.", ""],
 ["Top-k vs top-p?", "Top-k keeps a fixed number of best tokens; top-p keeps the smallest set reaching cumulative probability p.", ""],
 ["Why combine top-k/top-p with temperature?", "Cut nonsense tokens, then control diversity among the rest.", ""],
 ["How does generation stop?", "EOS token, max new tokens, or a stop string.", ""],
 ["What's in a state_dict?", "Every parameter and registered buffer, keyed by layer name.", ""],
 ["Why save optimizer state?", "AdamW's moment estimates are needed to resume training smoothly.", ""],
 ["What changes to load GPT-2 weights?", "context_length 1,024, qkv_bias=True, split combined QKV, transpose dense weights, tie output head.", ""],
 ["GPT-2 sizes?", "124M (768×12), 355M (1024×24), 774M (1280×36), 1.5B (1600×48).", ""]
],
gloss: [
 ["Decoding strategy", "Rule for choosing the next token from probabilities."],
 ["Greedy decoding", "Always pick the highest-probability token."],
 ["Multinomial sampling", "Draw a token in proportion to its probability."],
 ["Temperature", "Divisor of logits that sharpens or flattens the distribution."],
 ["Top-k sampling", "Sample only from the k highest-scoring tokens."],
 ["Top-p (nucleus) sampling", "Sample from the smallest set with cumulative probability ≥ p."],
 ["EOS token", "End-of-sequence token that stops generation."],
 ["state_dict", "Dictionary of a model's parameters and buffers."],
 ["Checkpoint", "Saved model (and optionally optimizer) state."],
 ["map_location", "Load tensors onto a chosen device."],
 ["c_attn", "OpenAI's combined QKV weight in GPT-2."],
 ["Weight tying", "Output head shares the token embedding weights."]
]
};
