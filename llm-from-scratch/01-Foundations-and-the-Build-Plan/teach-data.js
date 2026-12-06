window.TEACH = {
h1: "\"Explain how ChatGPT works, from the moment I hit Enter.\" Most candidates say \"it predicts the next word\" and stop. This course gets you to the version with tensor shapes.",
lead: "I'd teach the foundations as <b>a ladder from 'it's magic' to 'I can trace every tensor shape from text to the next token'</b>. Each rung is a level of explanation an interviewer can push you to, and later lessons fill in each rung in detail.",
memo: {h4: "The sentence to memorize", html: "<b>Tokens → IDs → embeddings + positions → N × (attention + MLP) → logits → softmax → next token, repeat.</b>", note: "Say it in one breath, then expand whichever step they ask about."},
meters: ["Depth of explanation", "Effort to learn"],
nextLabel: "Explain one level deeper →",
chips: [["MAGIC", "\"It's AI\""], ["NEXT", "Next-token"], ["TOK", "Tokens"], ["VEC", "Vectors"], ["ATT", "Attention"], ["STACK", "Blocks"], ["SHAPE", "Shapes"], ["TRAIN", "Training"]],
ladder: [
 {name: "\"It's AI\"", add: ["MAGIC"], q: 5, c: 2, complaint: "You can't answer a single follow-up.", why: "No model of what happens inside.", fix: "Nothing yet.", cost: "None.", measure: "Interviewer's next question."},
 {name: "Next-token prediction", add: ["NEXT"], q: 18, c: 5, complaint: "\"Fine, but how does it know what comes next?\"", why: "You named the task, not the mechanism.", fix: "Probabilities over a vocabulary, autoregressive loop.", cost: "One idea.", measure: "Can you explain temperature?"},
 {name: "Tokens and IDs", add: ["TOK"], q: 30, c: 10, complaint: "\"Why does it miscount letters in 'strawberry'?\"", why: "You didn't know the model sees sub-word tokens.", fix: "BPE tokenizer, vocabulary, IDs (Lesson 02).", cost: "An hour.", measure: "Explain token pricing."},
 {name: "Vectors", add: ["VEC"], q: 44, c: 18, complaint: "\"How do numbers carry meaning?\"", why: "IDs alone have no meaning.", fix: "Embeddings and positions (Lesson 03).", cost: "Some linear algebra.", measure: "Explain similarity with a dot product."},
 {name: "Attention", add: ["ATT"], q: 62, c: 32, complaint: "\"How does 'bank' know it's a river bank?\"", why: "Tokens must exchange information.", fix: "Q, K, V, softmax, weighted sum (Lessons 04–06).", cost: "The hardest rung.", measure: "Compute attention for 3 tokens by hand."},
 {name: "Blocks", add: ["STACK"], q: 74, c: 42, complaint: "\"What else is in a transformer?\"", why: "Attention alone isn't the model.", fix: "LayerNorm, MLP, residuals, 12+ blocks (Lesson 07).", cost: "Code reading.", measure: "Draw a block from memory."},
 {name: "Shapes", add: ["SHAPE"], q: 86, c: 54, complaint: "\"What shape is the tensor after attention?\"", why: "Real implementation understanding.", fix: "(batch, tokens, d_model) everywhere; heads split d_model.", cost: "Typing the code.", measure: "Debug a shape error unaided."},
 {name: "Training", add: ["TRAIN"], q: 96, c: 66, complaint: "You can explain how it learned all of this.", why: "Where you land.", fix: "Cross-entropy on next tokens, backprop, fine-tuning (Lessons 08–11).", cost: "The whole course.", measure: "Explain a loss curve."}
],
principles: {h2: "Five rules for learning LLM internals", items: [
 ["Shapes first", "Write the shape next to every tensor; most bugs and most interview follow-ups are about shapes."],
 ["Hand-calculate once", "Do attention with 3 tokens and 2 dimensions on paper; it removes the mystery forever."],
 ["Type, don't paste", "Typing the code makes you notice each line (Raschka's advice)."],
 ["Small before big", "Tiny vocabularies and dimensions first; the maths is identical at 768 dimensions."],
 ["Connect to production", "Every internal (KV cache, tokens, context length) explains a cost or latency you see in real systems."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: one sentence through GPT-2 small", h2: "Shapes from text to logits",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Step</th><th>Tensor</th><th>Shape</th></tr></thead><tbody>
 <tr><td data-l="Step">Text</td><td data-l="Tensor">"The river bank was"</td><td data-l="Shape">string</td></tr>
 <tr><td data-l="Step">Token IDs</td><td data-l="Tensor">[464, 7850, 3331, 373]</td><td data-l="Shape">(1, 4)</td></tr>
 <tr><td data-l="Step">Token + position embeddings</td><td data-l="Tensor">lookup in (50257 × 768) and (1024 × 768)</td><td data-l="Shape">(1, 4, 768)</td></tr>
 <tr><td data-l="Step">After 12 transformer blocks</td><td data-l="Tensor">same shape, richer meaning</td><td data-l="Shape">(1, 4, 768)</td></tr>
 <tr><td data-l="Step">Logits</td><td data-l="Tensor">@ (768 × 50257)</td><td data-l="Shape">(1, 4, 50257)</td></tr>
 <tr><td data-l="Step">Next-token probabilities</td><td data-l="Tensor">softmax of the last row</td><td data-l="Shape">(50257,)</td></tr>
 </tbody></table></div><p style="margin-top:10px">The token IDs above are illustrative. The shape column is the part to memorise: blocks never change the shape, which is why you can stack as many as you like.</p>`}],
chooser: {h2: "Which lessons to go deepest on for your target role?", lead: "Tick what's true; every role should do all lessons, but depth differs.", qs: [
 ["eng", "Target is Applied AI Engineer", true], ["arch", "Target is AI Architect", false], ["infra", "Target is AI Infrastructure", false], ["ft", "You'll fine-tune models at work", false], ["whiteboard", "Interviews include whiteboard explanations", true]],
 rec: a => { const c = [], w = [];
  if (a.eng) { c.push("Lessons 02, 09, 11"); w.push("Tokens, decoding and instruction tuning explain most production behaviour."); }
  if (a.arch) { c.push("Lessons 07, 12"); w.push("Architecture choices (encoder vs decoder, GQA, MoE) drive cost and model selection."); }
  if (a.infra) { c.push("Lessons 06–08, 12"); w.push("Attention memory, parameter counts and efficient inference are infra questions."); }
  if (a.ft) { c.push("Lessons 10–11"); w.push("The full fine-tuning loops in code."); }
  if (a.whiteboard) { c.push("Lessons 04–05 by hand"); w.push("Be able to compute attention for three tokens on a whiteboard."); }
  if (!c.length) { c.push("All lessons in order"); w.push("The lessons build on each other."); }
  return {chips: c, why: w}; }},
calc: {h2: "Compute per generated token", lead: "A forward pass costs about 2 FLOPs per parameter per token (one multiply, one add).", fields: [
 {id: "p", label: "Parameters (millions)", min: 124, max: 70000, step: 1, value: 124},
 {id: "t", label: "Tokens to generate", min: 1, max: 2000, step: 1, value: 100},
 {id: "g", label: "Your hardware (GFLOPS actually achieved)", min: 10, max: 500000, step: 10, value: 200}],
 compute: v => { const f = 2 * v.p * 1e6 * v.t, s = f / (v.g * 1e9);
  return {rows: [["FLOPs", Math.min(1, Math.log10(f) / 16), "", f.toExponential(2)], ["Time (compute only)", Math.min(1, s / 60), s > 10 ? "o" : "", s < 1 ? (s * 1000).toFixed(0) + " ms" : s.toFixed(1) + " s"]],
   msg: `GPT-2 small (124M) is cheap enough for a laptop; 70B needs about 560× more compute per token. Real speed is usually limited by memory bandwidth, not FLOPs (see Course 7, Lesson 08).`}; }},
debug: {h2: "When setup or first code breaks", rows: [
 ["No module named torch", "Wrong environment active", "source .venv/bin/activate; check which python"],
 ["pip install pytorch fails", "Package name is torch", "uv pip install torch"],
 ["TensorFlow install fails on Windows", "tensorflow-io-gcs-filesystem build", "Remove it until chapter 5, use plain pip, or Colab"],
 ["mat1 and mat2 shapes cannot be multiplied", "Inner dimensions differ", "Print .shape; transpose one side"],
 ["Notebook shows old results", "Stale state from earlier cells", "Re-run from the top or restart the kernel"],
 ["Very slow on laptop", "Model or data too big for CPU", "Smaller sample (frac=0.05), smaller context, or Colab GPU"]]},
roles: [
 {own: ["Explaining model behaviour to product teams"], ask: ["\"Walk me through what happens when I send a prompt.\""], build: ["A notebook that tokenizes a prompt and prints shapes through GPT-2"], deep: "Map, next-token loop, worked example."},
 {own: ["Model selection and trade-offs"], ask: ["\"Why do encoder and decoder models suit different tasks?\""], build: ["A one-page comparison of BERT-style vs GPT-style use cases"], deep: "Two courses table, Lesson 12 later."},
 {own: ["Making models run efficiently"], ask: ["\"How many FLOPs per token for a 7B model?\""], build: ["A compute and memory estimate sheet"], deep: "Calculator, shapes."}
],
beyond: {h2: "What I'd add", items: [
 ["Karpathy's nanoGPT and 'Let's build GPT'", "A complementary from-scratch build; compare it with Raschka's code."],
 ["The original paper", "\"Attention Is All You Need\" (2017): read section 3 after Lesson 07."],
 ["The Illustrated Transformer", "Jay Alammar's pictures match the Maths course's step-by-step approach."],
 ["Tokenizer playgrounds", "Paste prompts into a tokenizer viewer to see real token splits before Lesson 02."],
 ["Einsum notation", "torch.einsum makes attention shapes explicit; useful once the basics click."]
]},
script: {h2: "45 minutes: \"Explain how an LLM generates text.\"", lead: "A fundamentals round; go wide first, then deep where they push.", tl: [
 ["0–5", "One-breath summary", "Tokens → embeddings → blocks → logits → softmax → next token, repeat."],
 ["5–12", "Tokens", "BPE, vocabulary size, why token counts drive cost and context limits."],
 ["12–20", "Vectors", "Embeddings, positions, what a dot product measures."],
 ["20–32", "Attention", "Q, K, V, scaled dot product, softmax, weighted sum; causal mask."],
 ["32–40", "Training", "Next-token cross-entropy on huge text; then instruction tuning."],
 ["40–45", "Production link", "KV cache, temperature, context length and cost."]],
 good: ["\"Every block keeps the shape (batch, tokens, d_model).\"", "\"The model outputs a distribution; decoding picks from it.\"", "\"GPT uses a causal mask; BERT sees both sides.\"", "\"Training minimises cross-entropy on the next token.\""],
 bad: ["\"It understands language like we do.\"", "\"It looks up answers in a database.\"", "Skipping tokenization.", "Not knowing what softmax does."]},
homework: {h2: "This week: get the environment and the map in your head", weeks: [
 ["Day 1 · Setup", "Install Python 3.11 with uv, clone the repo, run jupyter lab."],
 ["Day 2 · Tensors", "Create tensors, multiply matrices, cause and fix a shape error on purpose."],
 ["Day 3 · Map", "Draw the seven-step pipeline from memory with shapes for GPT-2 small."],
 ["Day 4 · Explain", "Record a 3-minute explanation of 'how an LLM generates text'."]],
 show: ["A working environment screenshot.", "A notebook with shape experiments.", "Your pipeline drawing."],
 why: "Everything later assumes you can read tensor shapes without thinking."},
drills: {h2: "Quick questions", practise: ["Steps?", "Shapes?", "Why?"], items: [
 ["(4 × 768) @ (768 × 768)?", "(4 × 768)."],
 ["What changes shape in a GPT forward pass?", "Only the input lookup (IDs → vectors) and the output head (vectors → vocabulary scores)."],
 ["Why repeat the forward pass for each token?", "Each new token depends on all previous tokens, including the one just generated."],
 ["Why no GPU needed for the book?", "GPT-2 small (124M) and short contexts fit a laptop CPU."],
 ["Encoder vs decoder in one line?", "Encoder sees all tokens (understanding); decoder sees only earlier tokens (generation)."]]},
capstone: {h2: "Lesson 01 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Working Python environment.</li><li>A shapes notebook.</li><li>Pipeline drawing with GPT-2 shapes.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../02-Tokenization-and-BPE/index.html">Lesson 02: tokenization and byte pair encoding</a> builds step 1 of the map in code.</p></div></div>`}
};
