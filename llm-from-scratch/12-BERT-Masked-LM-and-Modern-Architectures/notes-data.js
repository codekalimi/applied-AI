window.NOTES = {
brand: "Lesson 12 · BERT, masked LM and modern architectures",
footer: "Lesson 12 of LLMs from Scratch. Covers Maths course lectures 32 (masked language learning) and 36 (modern LLM architecture and efficient inference). It closes the course by connecting the BERT side (Maths course) and the GPT-2 side (Build course) to today's models. Model figures (Mixtral, Llama) are from public model cards and approximate; GPT-4's architecture is not public.",
hero: {
 h1: "BERT learns by filling blanks; GPT learns by guessing what's next. Today's LLMs are GPT-style decoders with a handful of upgrades that make long contexts and fast serving affordable.",
 lead: "The Maths course ends with two lectures. <b>Masked language modelling</b>: hide about 15% of tokens and train a bidirectional encoder to recover them, which is how BERT and DistilBERT learned the representations you fine-tuned in Lessons 01–02. <b>Modern architecture and efficient inference</b>: what changed since the 2017 transformer and GPT-2: <b>RoPE</b> positions, longer <b>context windows</b>, the <b>O(n²)</b> cost of attention and fixes like FlashAttention, the <b>KV cache</b>, <b>multi-query and grouped-query attention</b>, <b>mixture of experts</b> and <b>lower-precision number formats</b>.",
 three: "Encoders like BERT see both directions and are trained to fill masked tokens, so they're good at understanding (classification, embeddings) but can't generate fluently. Decoders like GPT are trained on next-token prediction with a causal mask and generate text. Modern decoders keep the same core (attention, residuals, normalisation, feed-forward) but swap in RoPE, RMSNorm, SwiGLU and GQA, cache keys and values during generation, sometimes route tokens to a few experts, and store weights in 16, 8 or 4 bits.",
 stations: [["mlm", "Masked LM", "Fill the blanks"], ["vs", "MLM vs causal LM", "Understand vs generate"], ["arch", "2017 → today", "What changed"], ["rope", "RoPE", "Rotate Q and K"], ["context", "Context windows", "512 → 128k+"], ["cost", "Attention cost", "O(n²)"], ["kv", "KV cache", "Don't recompute", 1], ["gqa", "MQA and GQA", "Share K and V"], ["moe", "Mixture of experts", "Big model, small compute"], ["precision", "Number formats", "FP32 → INT4"], ["recap", "Course recap", "Text to answer"], ["slips", "Lecture notes", "Corrections"]]
},
sections: [
{id: "mlm", nav: "Masked LM", part: "Masked language modelling (Maths lecture 32)", h2: "Hide about 15% of the tokens and train the model to recover them from both sides",
 html: `<div class="two"><div data-w="mlm"></div>
 <div><ul class="clean"><li>About <b>15%</b> of tokens per sequence are chosen. 15% balances difficulty (enough to learn context) against information (not so many that the sentence is unreadable).</li><li>The model must use <b>both left and right context</b> to fill each blank, which builds deep bidirectional understanding.</li><li>BERT's detail the lecture skips: of the chosen 15%, <b>80%</b> become [MASK], <b>10%</b> a random token, <b>10%</b> stay unchanged, because [MASK] never appears at fine-tuning time.</li><li>Loss is cross-entropy on the chosen positions only (the others are ignored, like Lesson 11's −100).</li><li>Original BERT also used next-sentence prediction; later models (RoBERTa) dropped it.</li></ul>
 <div class="analogy"><h4>Analogy: a fill-in-the-blanks worksheet</h4><p>"The ___ of the river was flooded." You read the whole sentence, both sides of the blank, and write "bank". Doing thousands of these teaches you how words fit together.</p></div></div></div>`},
{id: "vs", nav: "MLM vs causal", part: "Two training objectives", h2: "MLM builds understanding encoders; next-token (causal) training builds generators",
 html: `<div class="scroll"><table class="stack"><thead><tr><th></th><th>Masked LM (BERT)</th><th>Causal LM (GPT)</th></tr></thead><tbody>
 <tr><td data-l=""><b>Sees</b></td><td data-l="MLM">Whole sentence, both directions</td><td data-l="Causal">Only earlier tokens</td></tr>
 <tr><td data-l=""><b>Predicts</b></td><td data-l="MLM">~15% masked tokens</td><td data-l="Causal">Every next token</td></tr>
 <tr><td data-l=""><b>Learning signal</b></td><td data-l="MLM">15% of positions</td><td data-l="Causal">100% of positions</td></tr>
 <tr><td data-l=""><b>Good at</b></td><td data-l="MLM">Classification, NER, embeddings, reranking</td><td data-l="Causal">Generation, chat, reasoning, code</td></tr>
 <tr><td data-l=""><b>In this course</b></td><td data-l="MLM">Maths course (DistilBERT news classifier)</td><td data-l="Causal">Build course (GPT-2)</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Which to use?</h4><p>Need fast, cheap classification or embeddings? A BERT-family encoder (or a modern one like ModernBERT) is often enough. Need open-ended answers? A decoder. Many RAG systems use both: an encoder for embeddings and reranking, a decoder to write the answer.</p></div>
 <div class="card"><h4>Why decoders won</h4><p>Next-token prediction uses every position as a training signal and scales smoothly; with enough size and instruction tuning, decoders also do classification well, so one model can serve many tasks.</p></div></div>`},
{id: "arch", nav: "2017 → today", part: "What changed since the original transformer (Maths lecture 36)", h2: "The core stayed; positions, normalisation, activations and attention sharing changed",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Part</th><th>2017 transformer / GPT-2</th><th>Typical modern LLM (Llama-style)</th><th>Why</th></tr></thead><tbody>
 <tr><td data-l="Part"><b>Positions</b></td><td data-l="Old">Sinusoidal / learned absolute</td><td data-l="Modern">RoPE</td><td data-l="Why">Relative distance, longer contexts</td></tr>
 <tr><td data-l="Part"><b>Normalisation</b></td><td data-l="Old">LayerNorm (post- or pre-)</td><td data-l="Modern">RMSNorm, pre-norm</td><td data-l="Why">Cheaper, stable</td></tr>
 <tr><td data-l="Part"><b>Activation</b></td><td data-l="Old">ReLU / GELU</td><td data-l="Modern">SwiGLU</td><td data-l="Why">Better quality per parameter</td></tr>
 <tr><td data-l="Part"><b>Attention heads</b></td><td data-l="Old">Multi-head (separate K, V)</td><td data-l="Modern">Grouped-query attention</td><td data-l="Why">Smaller KV cache</td></tr>
 <tr><td data-l="Part"><b>Biases</b></td><td data-l="Old">In linear layers (GPT-2 QKV bias)</td><td data-l="Modern">Usually none</td><td data-l="Why">Simpler, no quality loss</td></tr>
 <tr><td data-l="Part"><b>Feed-forward</b></td><td data-l="Old">Dense</td><td data-l="Modern">Dense or mixture of experts</td><td data-l="Why">More parameters, same compute</td></tr>
 <tr><td data-l="Part"><b>Context</b></td><td data-l="Old">512–1,024</td><td data-l="Modern">8k–1M</td><td data-l="Why">Long documents, agents</td></tr>
 </tbody></table></div>
 <p style="margin-top:10px">Unchanged since 2017: self-attention, residual connections, normalisation layers and per-token feed-forward networks. If you can build Lesson 07's GPT, a Llama block is a few swaps away (Raschka's bonus material converts GPT-2 to Llama step by step).</p>`},
{id: "rope", nav: "RoPE", part: "Rotary position embeddings (Maths lecture 36)", h2: "Instead of adding a position vector, rotate each query and key by an angle proportional to its position",
 html: `<div class="two"><div data-w="rope"></div>
 <div><ul class="clean"><li>Each pair of dimensions in q and k is rotated by angle <b>position × θ<sub>pair</sub></b>, with different speeds per pair (the same multi-frequency idea as sinusoidal encoding in Lesson 03).</li><li>The dot product of two rotated vectors depends only on the <b>difference</b> of their angles, so attention scores naturally encode <b>relative distance</b>.</li><li>Nothing is added to the embeddings and there's no position table, so no hard row limit; contexts can be stretched with scaling tricks (NTK, YaRN) plus a little training.</li><li>Default in Llama, Mistral, Qwen and Gemma.</li></ul>
 <div class="analogy"><h4>Analogy: two clock hands</h4><p>What matters for "how far apart are these words?" is the angle between their clock hands, not where each points. Rotate both by the same extra amount and the gap stays the same.</p></div></div></div>`},
{id: "context", nav: "Context", part: "Context windows (Maths lecture 36)", h2: "The context window is working memory: from 512 tokens in BERT to 128k+ today, but bigger isn't automatically better",
 html: `<div class="two"><div>
 <ul class="clean"><li>The context window is the maximum number of tokens the model can attend to in one forward pass: prompts, documents, conversation history, tool outputs.</li><li>Growth: BERT 512 → GPT-2 1,024 → GPT-3 2,048 → many current models 128k, some 1M.</li><li><b>Not long-term memory</b>: anything outside the window is forgotten.</li><li><b>Quality can drop</b> for information far from the question ("lost in the middle").</li><li><b>Memory grows</b> with length (KV cache, below), so long contexts cost more GPU memory and money.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a desk, not a library</h4><p>The context window is the desk you work at: everything on it is instantly usable, but the desk has an edge. A bigger desk helps, but papers at the far corner still get overlooked, and RAG (a library you fetch from) is often better than a giant desk.</p></div></div></div>`},
{id: "cost", nav: "Attention cost", part: "The cost of attention (Maths lecture 36)", h2: "n tokens means an n × n score matrix: double the context, four times the attention work",
 html: `<div class="two"><div>
 <ul class="clean"><li>Every token scores every other token: <b>O(n²)</b> time and, if the matrix is stored, memory.</li><li>Fine at 512–2,000 tokens; at 32k–128k it dominates cost.</li><li><b>FlashAttention</b>: exact attention computed in on-chip tiles without storing the n × n matrix (memory becomes linear; compute is still quadratic but much faster). PyTorch's <code>scaled_dot_product_attention</code> uses it.</li><li><b>Sliding-window attention</b>: each token attends only to the last w tokens (Mistral), giving linear cost per token.</li><li><b>Linear attention</b> and state-space models avoid n² altogether, with quality trade-offs.</li></ul>
 </div><div>
 <table class="mat"><tr><th>context n</th><th>n² scores</th><th>vs 1k</th></tr><tr><td>1,024</td><td>1.0M</td><td>1×</td></tr><tr><td>4,096</td><td>16.8M</td><td>16×</td></tr><tr><td>32,768</td><td>1.07B</td><td>1,024×</td></tr><tr><td>131,072</td><td>17.2B</td><td>16,384×</td></tr></table>
 <p style="font-size:14px">Per head, per layer. This is why long-context models rely on fused kernels.</p></div></div>`},
{id: "kv", nav: "KV cache", part: "The KV cache (Maths lecture 36)", h2: "During generation, store every past token's keys and values so each new token computes only its own",
 html: `<div class="two"><div data-w="kv"></div>
 <div><ul class="clean"><li>Lesson 09's generate() re-ran the whole sequence for every new token. But past tokens' keys and values never change (the causal mask means they can't see the new token).</li><li>The <b>KV cache</b> keeps them. Each step computes q, k, v for the new token only, appends k and v to the cache, and attends over the cache: far less work per token.</li><li>Cost: memory. Size = 2 (K and V) × layers × KV heads × head_dim × tokens × batch × bytes. It grows linearly with context and batch, and often uses most GPU memory in serving.</li><li>Serving engines (vLLM's paged attention, prefix caching) are largely KV-cache management (Course 6, Course 7 Lesson 10).</li></ul>
 <div class="analogy"><h4>Analogy: minutes of a meeting</h4><p>Instead of replaying the whole recording each time someone speaks, you keep minutes (the cache) and add one line per new point. Quick to update, but the minutes book keeps getting thicker.</p></div></div></div>`},
{id: "gqa", nav: "MQA / GQA", part: "Multi-query and grouped-query attention (Maths lecture 36)", h2: "Keep many query heads but share keys and values across them to shrink the KV cache",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Variant</th><th>K/V heads</th><th>KV cache</th><th>Used by</th></tr></thead><tbody>
 <tr><td data-l="Variant"><b>Multi-head (MHA)</b></td><td data-l="K/V">One per query head</td><td data-l="Cache">Largest</td><td data-l="Used by">GPT-2, BERT, original transformer</td></tr>
 <tr><td data-l="Variant"><b>Multi-query (MQA)</b></td><td data-l="K/V">One shared</td><td data-l="Cache">Smallest; can hurt quality</td><td data-l="Used by">PaLM, Falcon</td></tr>
 <tr><td data-l="Variant"><b>Grouped-query (GQA)</b></td><td data-l="K/V">One per group of query heads</td><td data-l="Cache">4–8× smaller than MHA, near-MHA quality</td><td data-l="Used by">Llama 2 70B, Llama 3, Mistral</td></tr>
 </tbody></table></div>
 <p style="margin-top:10px">Example: 32 query heads with 8 KV heads (Llama 3 8B) → the KV cache is <b>4× smaller</b> than full multi-head attention.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: shared reference books in a classroom</h4><p>Every student (query head) asks their own question, but instead of each owning a full set of reference books (K and V), each table of four shares one set. Same questions answered, a quarter of the books to store.</p></div>
 <div class="card"><h4>In code</h4><p>Project K and V to fewer heads, then repeat them (<code>repeat_interleave</code>) to match the query heads before attention. Training cost barely changes; serving memory drops a lot.</p></div></div></div>`},
{id: "moe", nav: "MoE", part: "Mixture of experts (Maths lecture 36)", h2: "Many feed-forward experts per layer, but each token uses only a few: big model, small per-token compute",
 html: `<div class="two"><div data-w="moe"></div>
 <div><ul class="clean"><li>A small <b>router</b> scores the experts for each token and sends it to the top-k (often 2 of 8).</li><li><b>Mixtral 8x7B</b>: about 47B total parameters, about 13B active per token. Quality of a big model, compute closer to a 13B one.</li><li>Catch: <b>all</b> experts must sit in memory, so memory is that of the full model.</li><li>Training needs <b>load-balancing losses</b> so tokens don't all go to a few favourite experts ("expert collapse"); serving needs care routing tokens across GPUs.</li><li>Used by Mixtral, DeepSeek-V3, Qwen MoE models; GPT-4 is widely reported to be MoE, but OpenAI hasn't published its design.</li></ul>
 <div class="analogy"><h4>Analogy: a hospital's specialists</h4><p>The reception desk (router) sends each patient to the two most relevant specialists, not to all 8 doctors. The hospital employs many experts, but each visit costs only two consultations.</p></div></div></div>`},
{id: "precision", nav: "Precision", part: "Number formats and memory (Maths lecture 36)", h2: "Bytes per parameter set the memory bill: 70B in BF16 is about 140 GB for weights alone",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Format</th><th>Bytes</th><th>Use</th><th>70B weights</th></tr></thead><tbody>
 <tr><td data-l="Format"><b>FP32</b></td><td data-l="Bytes">4</td><td data-l="Use">Training master weights; rarely for inference</td><td data-l="70B">~280 GB</td></tr>
 <tr><td data-l="Format"><b>BF16 / FP16</b></td><td data-l="Bytes">2</td><td data-l="Use">Standard inference; minimal quality loss</td><td data-l="70B">~140 GB</td></tr>
 <tr><td data-l="Format"><b>INT8 / FP8</b></td><td data-l="Bytes">1</td><td data-l="Use">Big savings, needs calibration</td><td data-l="70B">~70 GB</td></tr>
 <tr><td data-l="Format"><b>INT4 (GPTQ, AWQ, GGUF)</b></td><td data-l="Bytes">0.5</td><td data-l="Use">Consumer GPUs and laptops; some reasoning loss</td><td data-l="70B">~35 GB</td></tr>
 </tbody></table></div>
 </div><div>
 <ul class="clean"><li>Total inference memory = weights + activations + <b>KV cache</b>; under heavy load the KV cache can be as large as the weights.</li><li>The Build course's 124M model in FP32 was ~500–620 MB; in INT4 it would be ~60 MB.</li><li>Course 7, Lesson 08 covers formats and GPUs in depth; Course 6 covers quantisation practice.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "recap", nav: "Recap", part: "The whole course in one pass", h2: "Text → tokens → vectors → attention blocks → logits → decoding, then training, fine-tuning and serving",
 html: `<div data-w="recapsteps"></div>
 <div class="grid2" style="margin-top:14px"><div class="card good"><h4>What you can now do</h4><ul class="clean"><li>Compute attention by hand for a toy sentence.</li><li>Code a GPT-2 model, train it, load OpenAI's weights.</li><li>Fine-tune it for classification and for instructions.</li><li>Explain how modern LLMs differ and why serving is about the KV cache.</li></ul></div>
 <div class="card"><h4>Where to go next on this site</h4><ul class="clean"><li>Course 6 (SLM engineering): LoRA, quantisation, distillation, serving small models.</li><li>Course 7 (AI Skills Gap): GPUs, distributed training, serving at scale.</li><li>Course 5 (AI Evals): judging and evaluating models properly.</li></ul></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Corrections", h2: "Where the last two lectures need fixing",
 html: `<div class="grid2"><div class="card bad"><h4>ChatGPT and Claude aren't MLM models</h4><p>Lecture 32 says "most models are trained this way" and links masked language modelling to ChatGPT and Claude's generation. GPT-style assistants are <b>decoders trained with next-token (causal) prediction</b>, then instruction and preference tuning. MLM trains <b>encoders</b> like BERT, which don't generate fluently.</p></div>
 <div class="card"><h4>"Grows exponentially"</h4><p>Lecture 36 says attention memory grows exponentially with length. It grows <b>quadratically</b> (n²): doubling length quadruples it, as the lecture itself then says.</p></div>
 <div class="card"><h4>GPT-4 and MoE</h4><p>The lecture lists GPT-4 as a mixture-of-experts model. That's widely reported but not confirmed by OpenAI; say "reportedly".</p></div>
 <div class="card"><h4>The 80/10/10 rule</h4><p>The lecture says the chosen 15% are masked. In BERT, 80% of them become [MASK], 10% a random token and 10% stay the same, so the model can't rely on seeing [MASK].</p></div></div>`}
],
widgets: {
 mlm: {type: "custom", render: el => {
  el.classList.add("demo");
  const S = "the bank of the river was flooded after three days of heavy rain".split(" ");
  el.innerHTML = `<h4>Masked LM: pick tokens to hide</h4><label class="field"><span>Mask rate: <b id="vr">15%</b></span><input type="range" id="r" min="5" max="60" step="5" value="15"></label><p style="margin:0"><button class="btn" id="go">New random mask</button></p><div id="o" class="toks" style="margin-top:8px"></div><p id="n" style="font-size:13px;margin:4px 0 0"></p>`;
  const draw = () => { const r = +el.querySelector("#r").value / 100; el.querySelector("#vr").textContent = Math.round(r * 100) + "%";
   const k = Math.max(1, Math.round(S.length * r)), idx = [...S.keys()].sort(() => Math.random() - .5).slice(0, k);
   el.querySelector("#o").innerHTML = S.map((w, i) => { if (!idx.includes(i)) return `<span>${w}</span>`; const u = Math.random(); const shown = u < .8 ? "[MASK]" : u < .9 ? ["pizza", "blue", "ran"][i % 3] : w; return `<span class="o"><b>predict: ${w}</b>${shown}</span>`; }).join("");
   el.querySelector("#n").textContent = `${k} of ${S.length} tokens chosen. Of those, ~80% show [MASK], ~10% a random word, ~10% unchanged; the loss is computed only on the chosen ones. ${r > .3 ? "At this rate the sentence loses too much context to recover." : ""}`; };
  el.querySelector("#r").addEventListener("input", draw); el.querySelector("#go").onclick = draw; draw(); }},
 rope: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>RoPE: rotation by position</h4><label class="field"><span>Query position m: <b id="vm">5</b></span><input type="range" id="m" min="0" max="20" value="5"></label><label class="field"><span>Key position n: <b id="vn">3</b></span><input type="range" id="n" min="0" max="20" value="3"></label><svg viewBox="-1.3 -1.3 2.6 2.6" style="width:100%;max-width:220px;display:block;margin:0 auto" id="sv"></svg><div id="o" class="formula"></div>`;
  const th = 0.3, q = [1, 0.2], k = [0.8, 0.5];
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const draw = () => { const m = +el.querySelector("#m").value, n = +el.querySelector("#n").value; el.querySelector("#vm").textContent = m; el.querySelector("#vn").textContent = n;
   const qr = rot(q, m * th), kr = rot(k, n * th), d = qr[0] * kr[0] + qr[1] * kr[1];
   el.querySelector("#sv").innerHTML = `<circle r="1.1" fill="none" stroke="currentColor" stroke-width=".01" opacity=".3"/><line x2="${qr[0]}" y2="${-qr[1]}" stroke="#ff7a1a" stroke-width=".06"/><line x2="${kr[0]}" y2="${-kr[1]}" stroke="#4fb3e8" stroke-width=".06"/>`;
   el.querySelector("#o").innerHTML = `q rotated by ${m}·θ, k rotated by ${n}·θ<br>score q·k = <b>${d.toFixed(3)}</b> (depends only on m − n = ${m - n})<br><small>Move both by the same amount: the score doesn't change.</small>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 kv: {type: "custom", render: el => {
  el.classList.add("demo");
  const M = {"Llama 3 8B (32 layers, 8 KV heads, d_h 128)": [32, 8, 128, 32], "Llama 2 7B (32 layers, MHA 32 heads, d_h 128)": [32, 32, 128, 32], "Llama 3 70B (80 layers, 8 KV heads, d_h 128)": [80, 8, 128, 64], "GPT-2 small (12 layers, 12 heads, d_h 64)": [12, 12, 64, 12]};
  el.innerHTML = `<h4>KV cache size</h4><label class="field"><span>Model</span><select id="m">${Object.keys(M).map(k => `<option>${k}</option>`).join("")}</select></label><label class="field"><span>Context tokens: <b id="vt">8192</b></span><input type="range" id="t" min="9" max="17" value="13"></label><label class="field"><span>Batch (concurrent requests): <b id="vb">8</b></span><input type="range" id="b" min="1" max="64" value="8"></label><div id="o" class="ctx"></div><p id="n" style="font-size:14px;margin:6px 0 0"></p>`;
  const draw = () => { const [L, kv, dh, qh] = M[el.querySelector("#m").value], t = 2 ** +el.querySelector("#t").value, b = +el.querySelector("#b").value; el.querySelector("#vt").textContent = t.toLocaleString(); el.querySelector("#vb").textContent = b;
   const bytes = 2 * L * kv * dh * t * b * 2, mha = 2 * L * qh * dh * t * b * 2, gb = x => (x / 1024 ** 3).toFixed(2);
   el.querySelector("#o").innerHTML = `<div class="ctxrow"><span>This model</span><div class="t"><i class="o" style="width:${Math.min(100, bytes / 80e9 * 100)}%"></i></div><span class="v">${gb(bytes)} GB</span></div><div class="ctxrow"><span>If full MHA</span><div class="t"><i style="width:${Math.min(100, mha / 80e9 * 100)}%"></i></div><span class="v">${gb(mha)} GB</span></div>`;
   el.querySelector("#n").innerHTML = `2 (K,V) × ${L} layers × ${kv} KV heads × ${dh} × ${t.toLocaleString()} tokens × ${b} × 2 bytes (BF16). Bar scale: one 80 GB GPU. ${kv < qh ? `GQA saves ${(qh / kv).toFixed(0)}×.` : "No sharing: full multi-head."}`; };
  el.querySelectorAll("select,input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 moe: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Dense vs mixture of experts</h4><label class="field"><span>Experts per layer: <b id="ve">8</b></span><input type="range" id="e" min="2" max="64" value="8"></label><label class="field"><span>Active experts per token (top-k): <b id="vk">2</b></span><input type="range" id="k" min="1" max="8" value="2"></label><label class="field"><span>Expert size (billions)</span><input type="range" id="s" min="1" max="20" value="5.6" step="0.1"></label><label class="field"><span>Shared (attention, embeddings) billions</span><input type="range" id="sh" min="0.5" max="20" step="0.1" value="1.6"></label><div id="o" class="ctx"></div>`;
  const draw = () => { const e = +el.querySelector("#e").value, k = Math.min(+el.querySelector("#k").value, e), s = +el.querySelector("#s").value, sh = +el.querySelector("#sh").value; el.querySelector("#ve").textContent = e; el.querySelector("#vk").textContent = k;
   const tot = sh + e * s, act = sh + k * s;
   el.querySelector("#o").innerHTML = `<div class="ctxrow"><span>Total params (memory)</span><div class="t"><i style="width:${Math.min(100, tot / 400 * 100)}%"></i></div><span class="v">${tot.toFixed(1)}B</span></div><div class="ctxrow"><span>Active per token (compute)</span><div class="t"><i class="o" style="width:${Math.min(100, act / 400 * 100)}%"></i></div><span class="v">${act.toFixed(1)}B</span></div><p style="font-size:13px;margin:6px 0 0">Defaults approximate Mixtral 8x7B (~47B total, ~13B active). Memory follows total; speed follows active.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 recapsteps: {type: "steps", title: "The whole pipeline, with the lesson for each step", items: [
  ["Tokens (L02)", "<p>BPE or WordPiece splits text into IDs; special tokens mark structure.</p>"],
  ["Vectors (L03)", "<p>Embedding lookup plus positions (sinusoidal, learned, RoPE).</p>"],
  ["Attention (L04–06)", "<p>softmax(QKᵀ/√d)V, causal mask, many heads.</p>"],
  ["Blocks (L07)", "<p>LayerNorm, attention, feed-forward, shortcuts, × N; output head.</p>"],
  ["Training (L08)", "<p>Cross-entropy on next tokens, backprop, AdamW, watch validation.</p>"],
  ["Generation (L09)", "<p>Temperature, top-k/top-p, EOS; load pre-trained weights.</p>"],
  ["Fine-tuning (L10–11)", "<p>Classification head; instruction data with −100 masking; LLM judge.</p>"],
  ["Modern models (L12)", "<p>MLM encoders, RoPE, GQA, KV cache, MoE, low precision.</p>"]]},
 quiz: {type: "quiz", title: "Modern architecture check", items: [
  ["What does BERT's masked LM predict?", ["The next token", "About 15% hidden tokens using both sides", "The sentence label"], 1, "Bidirectional fill-in-the-blank."],
  ["Why does RoPE encode relative position?", ["It adds a learned table", "Rotated q·k depends on the angle difference", "It removes positions"], 1, "Only m − n matters in the dot product."],
  ["What does the KV cache store?", ["Model weights", "Past tokens' keys and values", "Attention scores"], 1, "So each step computes only the new token's."],
  ["32 query heads, 8 KV heads: KV cache vs MHA?", ["Same", "4× smaller", "8× larger"], 1, "32 / 8 = 4."],
  ["Mixtral 8x7B: memory vs compute?", ["Both ~13B", "Memory ~47B, compute ~13B per token", "Both ~47B"], 1, "All experts stored; two active per token."]]}
},
oneline: "BERT-style encoders learn by masked language modelling (hide ~15% of tokens, 80/10/10 [MASK]/random/same, predict them from both sides) and excel at understanding, while GPT-style decoders learn next-token prediction and generate; modern decoders keep attention, residuals, normalisation and feed-forward but use RoPE (rotating q and k so scores depend on relative distance), RMSNorm, SwiGLU, no biases and grouped-query attention (shared K/V cutting the KV cache 4–8×), cache past keys and values during generation, handle O(n²) attention with FlashAttention or sliding windows, sometimes use mixture-of-experts layers (Mixtral ~47B total, ~13B active), and serve in BF16, INT8 or INT4 where weights plus KV cache set the memory bill.",
qa: [
 ["What is masked language modelling?", "Train an encoder to predict ~15% randomly hidden tokens using both left and right context.", ""],
 ["What's BERT's 80/10/10 rule?", "Of chosen tokens: 80% [MASK], 10% random, 10% unchanged.", ""],
 ["MLM vs causal LM?", "Bidirectional fill-in vs left-to-right next token; understanding vs generation.", ""],
 ["What is RoPE?", "Rotating q and k by position-dependent angles so attention depends on relative distance.", ""],
 ["Why is long context expensive?", "Attention is O(n²) and the KV cache grows linearly with length and batch.", ""],
 ["What is FlashAttention?", "Exact attention computed in tiles without storing the n × n matrix.", ""],
 ["What is a KV cache?", "Stored keys and values of past tokens reused at each generation step.", ""],
 ["How big is a KV cache?", "2 × layers × KV heads × head_dim × tokens × batch × bytes.", ""],
 ["MHA vs MQA vs GQA?", "Separate K/V per head; one shared K/V; K/V shared per group of query heads.", ""],
 ["What is mixture of experts?", "Many expert FFNs with a router sending each token to a few; total params ≫ active params.", ""],
 ["Memory for a 70B model in BF16?", "About 140 GB for weights, plus KV cache.", ""],
 ["Which parts of the transformer haven't changed since 2017?", "Self-attention, residual connections, normalisation and feed-forward layers.", ""]
],
gloss: [
 ["Masked language modelling (MLM)", "Predicting hidden tokens from both sides."],
 ["Causal language modelling", "Predicting the next token from earlier ones."],
 ["Encoder-only model", "Bidirectional transformer like BERT."],
 ["RoPE", "Rotary position embedding."],
 ["Context window", "Maximum tokens attended in one pass."],
 ["FlashAttention", "Tiled, memory-efficient exact attention."],
 ["Sliding-window attention", "Attending only to the last w tokens."],
 ["KV cache", "Stored past keys and values for fast decoding."],
 ["Multi-query attention (MQA)", "All query heads share one K/V head."],
 ["Grouped-query attention (GQA)", "Groups of query heads share K/V heads."],
 ["Mixture of experts (MoE)", "Router-selected expert feed-forward networks."],
 ["RMSNorm", "Normalisation by root mean square, no mean subtraction."],
 ["SwiGLU", "Gated feed-forward activation in modern LLMs."],
 ["Quantisation", "Storing weights in fewer bits (INT8, INT4)."]
]
};
