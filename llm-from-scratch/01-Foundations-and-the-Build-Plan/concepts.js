window.CONCEPTS = [
{
 id: "llm-pipeline", emoji: "🧭", name: "The LLM pipeline: text to next token",
 lead: "Every GPT-style model tokenizes text, turns token IDs into embedding vectors, adds positions, runs a stack of transformer blocks, produces one score per vocabulary token, applies softmax and picks the next token.",
 analogy: {emoji: "🍱", title: "a dabbawala relay", paras: [
  "Tiffins are coded, loaded with a seat number, sorted at many stations where each checks which others it belongs with, and finally a delivery decision is made. Each station is simple; the chain is powerful."],
  punch: "Code it, seat it, sort it many times, deliver."},
 why: {compare: {head: ["Step", "Input", "Output"], rows: [["Tokenize", "Text", "Token pieces"], ["Lookup", "IDs", "Vectors (768-d)"], ["Blocks ×12", "Vectors", "Context-aware vectors"], ["Head + softmax", "Last vector", "Probabilities over 50,257 tokens"]]}},
 steps: ["Split text into tokens.", "Map tokens to IDs.", "Look up embeddings; add positions.", "Pass through transformer blocks.", "Project to vocabulary logits.", "Softmax, pick, append, repeat."],
 uses: [{t: "Why it matters at work", rows: [["Cost", "Billed per token (step 1)"], ["Context limit", "Position table / attention size"], ["Temperature", "Applied at the last step"]]}],
 tools: "PyTorch, tiktoken, Hugging Face transformers.",
 helps: ["Explaining any LLM behaviour from first principles"],
 hurts: ["Nothing; skipping it leaves gaps in every later topic"],
 oneliner: "Tokens become IDs, IDs become embeddings plus positions, transformer blocks mix information with attention, the head scores every vocabulary token, and softmax plus a decoding rule picks the next token.",
 hook: "Code it, seat it, sort it many times, deliver."
},
{
 id: "autoregressive-generation", emoji: "🔁", name: "Autoregressive generation",
 lead: "A GPT generates one token at a time: it predicts a distribution over the next token, picks one, appends it to the input, and runs again.",
 analogy: {emoji: "🎤", title: "antakshari", paras: [
  "Each singer only continues from where the last one stopped. Nobody plans the whole chain; each turn looks at what's been sung and adds the next line."],
  punch: "Continue from where the last one stopped."},
 why: {paras: ["It turns one simple skill (predict the next token) into the ability to write anything, and it explains why output length drives latency: each token is a new forward pass."]},
 steps: ["Feed the tokens so far.", "Get probabilities for the next token.", "Pick one (greedy or sampling).", "Append it.", "Stop at an end token or length limit."],
 uses: [{t: "Consequences", rows: [["Latency", "Grows with output length"], ["KV cache", "Reuses past work between steps"], ["Streaming", "Show tokens as they're made"]]}],
 tools: "model.generate() in Hugging Face; the generate function coded in Lesson 09.",
 helps: ["Open-ended text generation"],
 hurts: ["Speed: output can't be produced in parallel"],
 oneliner: "Autoregressive generation predicts one token, appends it and repeats, so each output token costs a forward pass, which is why output length drives latency.",
 hook: "Continue from where the last one stopped."
},
{
 id: "tensor-shapes", emoji: "📐", name: "Tensors and matrix shapes",
 lead: "A tensor is a multi-dimensional array; in A @ B the inner sizes must match and the result takes the outer sizes. Transformers are chains of such multiplications on (batch, tokens, d_model) tensors.",
 analogy: {emoji: "🧩", title: "plug sockets", paras: [
  "A three-pin plug only fits a three-pin socket. The inner sizes are the pins and the socket: if they match, power flows and you get a result shaped by the outer sizes."],
  punch: "Pins must match the socket."},
 why: {compare: {head: ["A", "B", "A @ B"], rows: [["(2 × 3)", "(3 × 4)", "(2 × 4)"], ["(4 × 768)", "(768 × 50257)", "(4 × 50257)"], ["(4 × 3)", "(4 × 2)", "Error: transpose first"]]}},
 steps: ["Write each tensor's shape.", "Check inner sizes match.", "Result gets outer sizes.", "Transpose (.T) if needed.", "Print .shape when unsure."],
 uses: [{t: "In a transformer", rows: [["Q = X @ W_q", "(tokens × d) @ (d × d)"], ["Scores = Q @ Kᵀ", "(tokens × tokens)"], ["Logits", "(tokens × vocab)"]]}],
 tools: "torch.tensor, .shape, .T, @, torch.einsum.",
 helps: ["Debugging, reading papers, interview follow-ups"],
 hurts: ["Python loops instead of vectorised maths"],
 oneliner: "For A @ B the inner dimensions must match and the result has the outer ones; I track (batch, tokens, d_model) through every layer.",
 hook: "Pins must match the socket."
},
{
 id: "encoder-vs-decoder", emoji: "↔️", name: "Encoder vs decoder models",
 lead: "Encoder models such as BERT see the whole sentence at once and are trained by filling in masked words; decoder models such as GPT see only earlier tokens and are trained to predict the next one.",
 analogy: {emoji: "📖", title: "a fill-in-the-blanks worksheet vs writing a story", paras: [
  "A worksheet lets you read the whole sentence before filling the blank (encoder). Writing a story, you only know what you've written so far (decoder)."],
  punch: "Worksheet sees both sides; story sees only the past."},
 why: {compare: {head: ["", "Encoder (BERT)", "Decoder (GPT)"], rows: [["Sees", "Left and right", "Left only"], ["Trained on", "Masked words", "Next token"], ["Good at", "Classification, embeddings", "Generation, chat"]]}},
 steps: ["Same embeddings and attention maths.", "Encoder: no causal mask.", "Decoder: causal mask hides the future.", "Pick by task: understand or generate."],
 uses: [{t: "Examples", rows: [["Encoder", "News-category classifier (Maths course), embedding models"], ["Decoder", "GPT-2, Llama, ChatGPT"]]}],
 tools: "Hugging Face AutoModelForSequenceClassification (encoder), AutoModelForCausalLM (decoder).",
 helps: ["Choosing the right model family"],
 hurts: ["Using a decoder where a small encoder would be cheaper"],
 oneliner: "Encoders like BERT see both sides and suit classification and embeddings; decoders like GPT see only the past and suit generation; the difference is the causal mask and the training task.",
 hook: "Worksheet sees both sides; story sees only the past."
},
{
 id: "python-env-uv", emoji: "🧪", name: "A clean Python environment (uv + venv)",
 lead: "Install a Python one or two versions behind the newest, never modify the system Python, and keep each project's packages in a deletable virtual environment, managed with a fast tool like uv.",
 analogy: {emoji: "🍳", title: "a separate cooking pot per dish", paras: [
  "You don't cook fish curry in the pot reserved for kheer. Each project gets its own pot; if a dish burns, you wash that pot and start again without spoiling the others."],
  punch: "One pot per dish."},
 why: {compare: {head: ["Choice", "Why"], rows: [["Python 3.11/3.12", "PyTorch support lags new releases"], ["venv", "Delete and recreate if broken"], ["uv", "pip-like, much faster"], ["requirements.txt", "Everything in one command"]]}},
 steps: ["Install Python separately.", "pip install uv.", "uv venv --python=python3.11.", "source .venv/bin/activate.", "uv pip install -r requirements.txt."],
 uses: [{t: "Fallbacks", rows: [["Google Colab", "Free notebooks; use --system"], ["Lightning Studio", "Browser-based cloud machine"]]}],
 tools: "uv, venv, pip, Homebrew, Jupyter Lab.",
 helps: ["Reproducible setups, painless recovery"],
 hurts: ["Installing into the system Python"],
 oneliner: "I keep each project in its own virtual environment on a well-supported Python version, managed with uv, so a broken setup is one folder delete away from fixed.",
 hook: "One pot per dish."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "llm-pipeline": {
  alt: "Five boxes in a row joined by arrows: text, tokens, vectors, a tall stack of blocks, and probabilities, with the chosen next token looping back to the start.",
  key: [["Boxes", "pipeline stages"], ["Loop", "next token appended"]],
  draw: I => [
   ...[["text", 20], ["tokens", 130], ["vectors", 240]].map(([t, x]) => I.box(x, 110, 90, 60, t, {titleY: 35})),
   I.stack(360, 150, 4, {w: 70, h: 70}), I.text(400, 200, "blocks", {size: 13, weight: 600}),
   I.box(480, 110, 100, 60, "probs", {accent: true, titleY: 35}),
   I.arrow(110, 140, 128, 140), I.arrow(220, 140, 238, 140), I.arrow(330, 140, 358, 140), I.arrow(446, 140, 478, 140),
   I.arrow(530, 175, 65, 175, {accent: true, curve: [300, 290]}), I.tag(300, 260, "next token", {w: 110})
  ]},
 "autoregressive-generation": {
  alt: "Three rows of token chips, each row one longer than the last, with the newest chip highlighted in orange.",
  key: [["Orange chip", "the newly generated token"], ["Rows", "successive steps"]],
  draw: I => [
   ...[0, 1, 2].map(r => [I.text(50, 75 + r * 75, "step " + (r + 1), {size: 13}),
    ...["the", "river", "bank", "was"].slice(0, r + 2).map((w, i) => [`<rect x="${100 + i * 110}" y="${55 + r * 75}" width="96" height="40" rx="8" class="${i === r + 1 ? "f-orange" : "f-sky"}"/>`, I.text(148 + i * 110, 76 + r * 75, w, {size: 14, weight: 600})])])
  ]},
 "tensor-shapes": {
  alt: "Two rectangles labelled 2 by 3 and 3 by 4 with their matching inner 3s highlighted, joined to a result rectangle labelled 2 by 4.",
  key: [["Orange", "the matching inner size"], ["Result", "outer sizes"]],
  draw: I => [
   `<rect x="40" y="100" width="120" height="80" rx="8" class="f-sky"/>`, I.text(100, 140, "2 × 3", {size: 16, weight: 600}),
   I.text(185, 140, "@", {size: 22, weight: 600}),
   `<rect x="210" y="80" width="150" height="120" rx="8" class="f-sky"/>`, I.text(285, 140, "3 × 4", {size: 16, weight: 600}),
   I.text(385, 140, "=", {size: 22, weight: 600}),
   `<rect x="410" y="100" width="150" height="80" rx="8" class="f-orange"/>`, I.text(485, 140, "2 × 4", {size: 16, weight: 600}),
   I.tag(200, 245, "inner 3 = 3", {w: 120}), I.tick(275, 245)
  ]},
 "encoder-vs-decoder": {
  alt: "Left: a token in the middle of a row with arrows coming from both sides. Right: a token at the end of a row with arrows only from the left.",
  key: [["Left", "encoder sees both sides"], ["Right", "decoder sees only the past"]],
  draw: I => [
   I.text(150, 40, "encoder (BERT)", {size: 14, weight: 600}), I.text(450, 40, "decoder (GPT)", {size: 14, weight: 600}),
   ...[0, 1, 2, 3, 4].map(i => `<rect x="${30 + i * 50}" y="130" width="40" height="40" rx="6" class="${i === 2 ? "f-orange" : "f-sky"}"/>`),
   I.arrow(50, 125, 140, 105, {curve: [90, 90]}), I.arrow(250, 125, 160, 105, {curve: [210, 90]}),
   ...[0, 1, 2, 3, 4].map(i => `<rect x="${330 + i * 50}" y="130" width="40" height="40" rx="6" class="${i === 4 ? "f-orange" : i > 4 ? "f-soft" : "f-sky"}"/>`),
   I.arrow(350, 125, 540, 110, {curve: [440, 70]}),
   I.tag(150, 230, "both sides", {w: 110}), I.tag(450, 230, "past only", {w: 110})
  ]},
 "python-env-uv": {
  alt: "Three separate cooking pots labelled project A, B and C, one with a cross and a fresh replacement beside it.",
  key: [["Pots", "virtual environments"], ["Cross", "a broken one you delete"]],
  draw: I => [
   ...[["project A", 110], ["project B", 300]].map(([t, x]) => [I.pot(x, 160), I.text(x, 225, t, {size: 13, weight: 600})]),
   I.pot(490, 160), I.text(490, 225, "project C", {size: 13, weight: 600}), I.cross(530, 110),
   I.tag(300, 270, "delete .venv, recreate", {w: 190})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
