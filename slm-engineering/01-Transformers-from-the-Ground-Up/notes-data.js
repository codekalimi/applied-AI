window.NOTES = {
brand: "Lesson 01 · Transformers",
footer: "A visual explanation of Session 1 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat), with the course's introduction, the talks on research with coding agents and on how much a small model can know, the seven-part transformer lecture series, the GPT-3 parameter-count walkthrough and the RoPE lecture. Written from the transcripts.",
hero: {
 h1: "A transformer turns each token into a vector, lets every token look back at earlier ones to gather context (attention), processes the result, and repeats this a dozen times before guessing the next token.",
 lead: "Session 1 sets up the course (why small models, realistic numbers, the coding-agent workflow) and then walks the <b>journey of a single token</b> through a GPT-style decoder: <b>token embedding + position</b>, <b>self-attention</b> with queries, keys and values, the <b>√d scaling</b>, the <b>causal mask</b> that stops tokens peeking at the future, <b>multi-head attention</b> (768 dims split into 12 heads of 64, concatenated and mixed), the <b>feed-forward</b> block and normalisation, and the final projection to the vocabulary. The lecture series adds the history (RNNs → Bahdanau attention → self-attention) and <b>RoPE</b>, which encodes position by rotating queries and keys.",
 three: "Each token becomes an embedding plus position information. In every block, attention computes how relevant each earlier token is (query · key, scaled by √d, masked so it can't see the future, softmaxed into weights) and takes a weighted sum of their values; several heads do this in parallel on slices of the vector. An MLP then processes each token, and after many blocks a projection scores every vocabulary token as the next one.",
 stations: [["why", "Why small models", "Cost, speed, on-device"], ["numbers", "Numbers to know", "Tokens, pages, bits"], ["history", "From RNNs to attention", "Why transformers won"], ["journey", "Journey of a token", "Embed → blocks → logits", 1], ["attention", "Self-attention: Q, K, V", "Who should I look at?", 1], ["mask", "Scaling and causal mask", "√d and no peeking", 1], ["mha", "Multi-head attention", "12 views in parallel"], ["rope", "Position and RoPE", "Rotate to encode order"], ["gpt3", "Counting GPT-3", "175B by hand"], ["agents", "Research with coding agents", "The new workflow"]]
},
sections: [
{id: "why", nav: "Why SLMs", part: "Why small language models?", h2: "Cheap, fast, private, and good enough for narrow jobs, if you're realistic about what they can know",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Cost</b>: calling a GPT-4-class API tens of millions of times is expensive; a small model you host costs a fraction per token.</li><li><b>Speed</b>: small models generate hundreds to thousands of tokens per second on modest hardware.</li><li><b>On-device and private</b>: runs on laptops and phones; data never leaves.</li><li><b>Routing</b>: an SLM can handle easy requests and send hard ones to a big model (the instructor's company uses routers like this with clients).</li></ul>
 <div class="card"><h4>"What's the point if accuracy is around 30%?"</h4><p>A question from class. A small model can't store everything in its corpus, so you pair it with RAG and fine-tuning for the narrow task. The closer to ~1B parameters, the better in practice; a recent medical-domain SLM the instructor's team trained cost about $1,500.</p></div>
 </div><div>
 <div class="card"><h4>The course plan</h4><ul class="clean"><li>Build a <b>legal-domain SLM</b>: pretrain 125M (then larger), fine-tune, align, add RAG, evaluate, serve fast, deploy to phones.</li><li>Coding agents (Claude Code or Codex) write the code; you plan, instruct and check.</li><li>GPUs on Modal; students can expect under $50 of compute; the instructor shares bigger checkpoints.</li><li>Live sessions twice a week, assignments, and a capstone.</li></ul></div>
 <div class="analogy"><h4>Analogy: a specialist clinic vs a big hospital</h4><p>A small clinic doesn't do everything, but for its one speciality it's faster, cheaper and closer to home. When something's beyond it, it refers you to the big hospital.</p></div>
 </div></div>`},
{id: "numbers", nav: "Numbers", part: "Numbers to have in your head", h2: "Tokens, words, pages, bytes, and how little a small model can actually remember",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Unit</th><th>Rough size</th></tr></thead><tbody>
 <tr><td data-l="Unit"><b>1 token</b></td><td data-l="Size">≈ ¾ of a word ≈ 4 characters ≈ 4 bytes</td></tr>
 <tr><td data-l="Unit"><b>1 page</b></td><td data-l="Size">≈ 500 words ≈ 650–700 tokens ≈ 3 KB</td></tr>
 <tr><td data-l="Unit"><b>1 GB of text</b></td><td data-l="Size">≈ 330,000 pages ≈ 250M tokens</td></tr>
 <tr><td data-l="Unit"><b>1 parameter (FP16)</b></td><td data-l="Size">2 bytes of storage, but only ~2 bits (0.25 bytes) of usable knowledge</td></tr>
 <tr><td data-l="Unit"><b>100M-param model</b></td><td data-l="Size">≈ 200 MB on disk, ≈ 25 MB of usable knowledge</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card good"><h4>Why RAG exists</h4><p>Squeezing a 10 GB corpus into ~25–30 MB of usable knowledge is huge, lossy compression. A small model will forget most facts, so facts must come from retrieval or tools. (The 2-bits-per-parameter figure is a broad estimate from research, not an exact law.)</p></div>
 <div class="analogy"><h4>Analogy: a pocket diary vs the library</h4><p>The model is a pocket diary: it holds the gist and key patterns, not the library. For exact facts you still go to the library.</p></div>
 </div></div>`},
{id: "history", nav: "History", part: "From RNNs to attention", h2: "Why the field moved from reading word by word to letting every word look at every other word",
 html: `<div data-w="historysteps"></div>`},
{id: "journey", nav: "Token journey", part: "The journey of a single token", h2: "\"The cat sat on the\" → five vectors → twelve blocks → a score for every word that could come next",
 html: `<div class="two"><div data-w="journeysteps"></div>
 <div><div class="card"><h4>The embedding table is big</h4><p>GPT-2's vocabulary has 50,257 tokens; at 768 dimensions the embedding table alone is ~39M parameters. That's why the course's SLM uses a 16,384-token vocabulary: a 125M model can't spend a third of its budget on embeddings.</p></div>
 <div class="card"><h4>Shapes to remember</h4><p>5 tokens × 768 dims in → each block keeps 5 × 768 → final projection 5 × vocabulary. Only the last row matters for predicting the next token.</p></div>
 <div class="analogy"><h4>Analogy: a parcel through sorting centres</h4><p>The parcel (token) gets a label (embedding) and a sequence number (position), then passes through 12 identical sorting centres. At each, it checks the other parcels in its batch (attention) and gets repackaged (MLP). At the end, a final desk decides where it goes next.</p></div></div></div>`},
{id: "attention", nav: "Self-attention", part: "Self-attention with queries, keys and values", h2: "Each token asks a question (query), every token offers a label (key) and content (value); attention is a weighted sum of values",
 html: `<div class="two"><div>
 <ol class="steps"><li>Multiply each token's vector by three trainable matrices: <b>W<sub>Q</sub></b>, <b>W<sub>K</sub></b>, <b>W<sub>V</sub></b> → query, key, value vectors.</li><li><b>Attention scores</b>: dot product of the current token's query with every key ("how relevant is that token to me?").</li><li>Scale by √d, mask the future, <b>softmax</b> each row → attention weights that sum to 1.</li><li><b>Context vector</b> = weights × values: e.g. 30% of "the"'s value + 70% of "cat"'s value.</li></ol>
 <p>Why not dot-product the raw embeddings? A first simplified version did exactly that, but it can't learn <i>what</i> relationships matter. The trainable Q, K, V projections let the model learn them.</p>
 </div><div>
 <div class="term"><span class="d"># scaled dot-product attention</span>
scores  = Q @ K.T / sqrt(d_k)
scores  = scores.masked_fill(future, -inf)   <span class="d"># causal mask</span>
weights = softmax(scores, dim=-1)           <span class="d"># rows sum to 1</span>
context = weights @ V</div>
 <div class="analogy"><h4>Analogy: asking around in class</h4><p>"Who smiled, the student or the teacher?" Your question (query) is compared with what each word is about (keys); you take most of your answer from the most relevant words' content (values).</p></div>
 </div></div>
 <div data-w="attnquiz"></div>`},
{id: "mask", nav: "Scaling + mask", part: "Why √d, and why the causal mask", h2: "Keep scores in a stable range, and never let a token see words that come after it",
 html: `<div class="two"><div>
 <div class="card"><h4>Scaling by √d</h4><p>With random starting weights, the variance of a dot product grows with dimension: values between −1 and 1 give dot products in −2…2 at d = 2 but far larger at d = 64 or 768. Huge scores make softmax spiky and training unstable. Dividing by √d keeps the variance around 1.</p></div>
 <div class="card"><h4>Causal (masked) attention</h4><p>When predicting the next token, "cat" may look at "the" and "cat", not at "sat". Set scores above the diagonal to <b>−∞</b>; softmax turns them into exactly 0, and each row still sums to 1. Masking after softmax and re-normalising rows gives the same result but is clumsier.</p></div>
 <div class="card"><h4>Dropout</h4><p>Randomly zero some attention weights during training and scale the rest up (e.g. ×2 at 50% dropout) to reduce overfitting.</p></div>
 </div><div data-w="maskgrid"></div></div>`},
{id: "mha", nav: "Multi-head", part: "Multi-head attention", h2: "Split the vector into heads, attend separately, concatenate, then mix",
 html: `<div class="two"><div>
 <ul class="clean"><li>768 dimensions = <b>12 heads × 64 dims</b>. Each head has its own Q, K, V and computes attention independently, so different heads can learn different relationships.</li><li>Concatenate the 12 outputs back to 768, then pass through a <b>mixing (output projection) matrix</b> 768 × 768 so information from all heads blends.</li><li>Efficient implementations use one big matrix multiply and reshape into heads, with no Python loop.</li><li>Many papers use the same number for heads and blocks (12 and 12), but they're independent choices.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a panel of 12 judges</h4><p>Each judge watches the same performance but focuses on something different (rhythm, lyrics, stage presence). Their notes are pooled and then blended into one verdict.</p></div>
 <div class="card"><h4>Then the feed-forward block</h4><p>After attention, each token goes through an MLP that expands 4× (768 → 3,072, or 12,288 → 49,152 in GPT-3) and projects back, with normalisation (LayerNorm or RMSNorm) and residual connections around both parts.</p></div>
 </div></div>`},
{id: "rope", nav: "RoPE", part: "Position: sinusoidal vs rotary (RoPE)", h2: "\"All dogs are animals\" ≠ \"all animals are dogs\": the model needs word order",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Sinusoidal / learned position embeddings</b> (original transformer, GPT-2): add a position vector to each token's embedding.</li><li><b>RoPE</b> (Llama-style models, the course's SLM): don't add anything; instead <b>rotate</b> each query and key vector by an angle that depends on its position. Magnitude stays the same, only direction changes.</li><li>Because both query and key are rotated, their dot product depends on the <b>difference</b> in positions: attention naturally captures relative distance.</li><li>Applied only to queries and keys, not values.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: clock hands</h4><p>Each word's meaning is a clock hand. Its position turns the hand by a set amount. Two words' relationship depends on the angle between their hands, which depends on how far apart they are, not on where in the sentence they sit.</p></div>
 <div class="card"><h4>The maths in one line</h4><p>Split Q and K into pairs of dimensions. Pair i at position m is rotated by angle <b>m · θ<sub>i</sub></b>, with <b>θ<sub>i</sub> = 1 / 10000<sup>2i/d</sup></b> (early pairs spin fast, later pairs slowly). Rotation keeps each pair's length (a² + b² unchanged); the product of the rotations for positions m and n depends only on <b>m − n</b>.</p></div>
 <div class="card"><h4>Long-range links still work</h4><p>"Students" and "smiling" can be far apart and still attend strongly: attention scores come from learned meaning, with position mixed in, not from adjacency.</p></div>
 </div></div>`},
{id: "gpt3", nav: "GPT-3 count", part: "Lecture: hand-counting GPT-3's 175B parameters", h2: "96 blocks of about 1.8 billion parameters each, plus a 617M embedding table",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Part</th><th>Calculation</th><th>Parameters</th></tr></thead><tbody>
 <tr><td data-l="Part"><b>Token embeddings</b></td><td data-l="Calc">50,257 × 12,288</td><td data-l="Params">≈ 617M</td></tr>
 <tr><td data-l="Part"><b>Attention per block</b></td><td data-l="Calc">96 heads × 128 dims; Q, K, V, output ≈ 4 × 12,288²</td><td data-l="Params">≈ 0.6B</td></tr>
 <tr><td data-l="Part"><b>MLP per block</b></td><td data-l="Calc">12,288 → 49,152 → 12,288 ≈ 8 × 12,288²</td><td data-l="Params">≈ 1.21B</td></tr>
 <tr><td data-l="Part"><b>LayerNorms, biases</b></td><td data-l="Calc">scale + shift per dimension</td><td data-l="Params">negligible</td></tr>
 <tr><td data-l="Part"><b>96 blocks</b></td><td data-l="Calc">96 × ≈ 1.81B</td><td data-l="Params">≈ 174B</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>The output projection is shared</h4><p>A separate 12,288 → 50,257 output layer would add another ~617M. GPT-3 reuses (ties) the embedding matrix instead.</p></div>
 <div class="card good"><h4>Rule of thumb</h4><p>Parameters ≈ 12 × d² × layers (+ embeddings). It reproduces GPT-3's 175B and GPT-2 small's ~124M.</p></div>
 </div></div>`},
{id: "agents", nav: "Coding agents", part: "Talk: research in the age of coding agents", h2: "The work shifts from writing code to forming hypotheses, designing experiments and checking results",
 html: `<div class="two"><div>
 <p>The instructor's reflection (recorded June 2026): since about March 2026, agents like Claude Code let one person run experiments that used to be impractical (e.g. train a domain SLM from scratch). The old loop of copying code from a chatbot, pasting, fixing, repeating had huge inertia; now the agent executes.</p>
 <p>So what is research? Less about typing code or drawing figures; more about the question, the hypothesis, a well-designed experiment, honest validation, and the story worth telling.</p>
 </div><div>
 <div class="card"><h4>How the course uses agents</h4><ul class="clean"><li>Agents write all the Python; you keep control of what they execute.</li><li>Claude Code (Pro/Max plans) or Codex; the instructor switches to Codex with GPT-5.5 when credits run out. Some top models burn credits fast.</li><li>Optional: run the agent on a cloud VM so it keeps working while your laptop sleeps.</li></ul></div>
 <div class="analogy"><h4>Analogy: typewriter to word processor</h4><p>Theses used to be typed on typewriters; word processors didn't make research less real, they removed friction. Coding agents are the next jump.</p></div>
 </div></div>`}
],
widgets: {
 historysteps: {type: "steps", title: "How attention evolved", items: [
  ["RNN encoder–decoder", "<p>Read the input word by word, squeezing everything into one final context vector, then decode. Long sentences overflow that single vector: \"the student smiled at the teacher who…\" loses who did what.</p>"],
  ["Bahdanau attention (2014)", "<p>Let the decoder look back at all encoder hidden states and weight them. Translation heatmaps show mostly diagonal alignment, with flips where languages order words differently (\"European Economic Area\").</p>"],
  ["Self-attention (2017, \"Attention Is All You Need\")", "<p>Apply attention within one sentence: every word scores every other word (\"English\" attends strongly to \"Americans\"). No recurrence, so it parallelises.</p>"],
  ["Transformers everywhere", "<p>The same block now powers language models and vision models (the lecture series was originally recorded for Transformers for Vision).</p>"]]},
 journeysteps: {type: "steps", title: "One forward pass", items: [
  ["1 · Tokenise", "<p>\"The cat sat on the\" → token IDs (e.g. 464, 3797, …).</p>"],
  ["2 · Embed", "<p>Look up each ID's row in the embedding table → 5 vectors of 768 dims.</p>"],
  ["3 · Add position", "<p>Learned/sinusoidal position vectors added, or RoPE applied later inside attention.</p>"],
  ["4 · 12 transformer blocks", "<p>Each: norm → multi-head causal attention → residual → norm → MLP (expand 4×, project back) → residual.</p>"],
  ["5 · Final projection", "<p>768 → vocabulary size: a score (logit) for every possible next token.</p>"],
  ["6 · Softmax and pick", "<p>Turn the last position's logits into probabilities and sample the next token (Lesson 4).</p>"]]},
 attnquiz: {type: "quiz", title: "Check your understanding", items: [
  ["In \"the cat sat on the\", which tokens can \"sat\" attend to?", ["All five", "the, cat, sat", "Only sat"], 1, "Causal masking: itself and earlier tokens only."],
  ["What does each row of the attention weight matrix sum to?", ["0", "1", "The dimension d"], 1, "Softmax makes each row a probability distribution."],
  ["The context vector is…", ["The query vector", "A weighted sum of value vectors", "The key with the highest score"], 1, "Weights from query·key, applied to values."],
  ["Why divide scores by √d?", ["To speed up training", "To keep score variance stable as d grows", "To mask the future"], 1, "Large d inflates dot products; scaling keeps softmax well-behaved."]]},
 maskgrid: {type: "custom", render: el => {
  el.classList.add("demo");
  const t = ["the", "cat", "sat", "on", "the"];
  el.innerHTML = `<h4>Causal attention weights (illustrative)</h4><p style="margin:0 0 8px">Click a row to focus a query token.</p><div id="grid" style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;font-size:13px"></div><p id="gmsg" style="margin:8px 0 0"></p>`;
  let sel = 2;
  const W = [[1], [0.3, 0.7], [0.2, 0.5, 0.3], [0.1, 0.2, 0.4, 0.3], [0.15, 0.25, 0.25, 0.15, 0.2]];
  const draw = () => {
   let h = `<div></div>` + t.map(x => `<div style="text-align:center;font-weight:600">${x}</div>`).join("");
   t.forEach((q, i) => { h += `<div style="font-weight:600;cursor:pointer" data-r="${i}">${q}</div>`; t.forEach((k, j) => { const w = j <= i ? W[i][j] : null; h += `<div data-r="${i}" style="cursor:pointer;text-align:center;padding:6px 0;border-radius:6px;${w === null ? "background:var(--panel);color:var(--soft)" : `background:rgba(255,122,26,${0.15 + w * 0.85});font-weight:${i === sel ? 700 : 400}`}">${w === null ? "−∞→0" : w.toFixed(2)}</div>`; }); });
   el.querySelector("#grid").innerHTML = h;
   el.querySelectorAll("[data-r]").forEach(c => c.addEventListener("click", () => { sel = +c.dataset.r; draw(); }));
   el.querySelector("#gmsg").innerHTML = `"<b>${t[sel]}</b>" (position ${sel + 1}) attends to ${sel + 1} token(s); future positions are masked to −∞ before softmax, so they get weight 0. Row sum = ${W[sel].reduce((a, b) => a + b, 0).toFixed(2)}.`; };
  draw(); }}
},
oneline: "A transformer embeds each token (plus position), then in each of many blocks lets every token gather context with causal multi-head self-attention (softmax(QKᵀ/√d) with future positions masked, times V, split across heads and mixed), processes it with an expanding MLP under normalisation and residuals, and finally projects to vocabulary logits; RoPE encodes position by rotating queries and keys, and small models trade knowledge capacity (~2 bits per parameter) for cost, speed and privacy.",
qa: [
 ["Why use small language models?", "Lower cost per token, high speed, on-device and private deployment, and routing easy requests away from big models.", ""],
 ["How much usable knowledge does a 100M model hold?", "Roughly 2 bits per parameter, about 25 MB, versus ~200 MB of FP16 weights.", ""],
 ["Rough size of a token and a page?", "A token ≈ ¾ word ≈ 4 bytes; a page ≈ 500 words ≈ 700 tokens ≈ 3 KB.", ""],
 ["Why did attention replace RNNs?", "RNNs squeeze a whole sequence into one vector and process sequentially; attention lets every token directly weigh every other and parallelises.", ""],
 ["What are Q, K and V?", "Trainable projections of each token: the query asks, keys are matched against it, values are combined using the resulting weights.", ""],
 ["Write the attention formula.", "softmax(QKᵀ / √d_k) V, with a causal mask in decoders.", ""],
 ["Why scale by √d?", "Dot-product variance grows with dimension; scaling keeps scores stable for softmax and training.", ""],
 ["What does the causal mask do?", "Sets scores for future tokens to −∞ so softmax gives them zero weight; tokens only see the past.", ""],
 ["Why multi-head attention?", "Several heads attend in parallel on slices of the vector, learning different relationships; outputs are concatenated and mixed.", ""],
 ["What is RoPE?", "Rotary position embedding: rotate queries and keys by position-dependent angles so dot products reflect relative position.", ""],
 ["Why does a 125M model use a 16K vocabulary instead of 50K?", "The embedding table (vocab × dims) would otherwise eat a large share of the parameter budget.", ""],
 ["What does the feed-forward block do?", "Processes each token independently: expand ~4×, non-linearity, project back, with residuals and normalisation.", ""]
],
gloss: [
 ["SLM", "Small language model."],
 ["Token embedding", "A learned vector for each token ID."],
 ["Position embedding", "Information about a token's position, added or applied."],
 ["Self-attention", "Each token weighs all (allowed) tokens to build context."],
 ["Query / key / value", "Projections used to score relevance and combine content."],
 ["Attention weights", "Softmaxed, scaled query·key scores; rows sum to 1."],
 ["Context vector", "Attention-weighted sum of value vectors."],
 ["Causal mask", "Blocks attention to future tokens."],
 ["Multi-head attention", "Several attention computations on slices, then concatenated."],
 ["Output (mixing) projection", "The matrix that blends heads after concatenation."],
 ["Feed-forward / MLP", "Per-token network after attention, usually 4× wider."],
 ["Residual connection", "Adding a block's input to its output."],
 ["RoPE", "Rotary position embedding on queries and keys."],
 ["Logits", "Raw scores for each vocabulary token."]
]
};
