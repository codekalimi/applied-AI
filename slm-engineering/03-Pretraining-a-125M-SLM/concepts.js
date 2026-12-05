window.CONCEPTS = [
{
 id: "pretraining-pipeline", emoji: "🏭", name: "The pretraining pipeline",
 lead: "Turning raw text into a trained model in phases: smoke test, stream data, clean and deduplicate, train a tokenizer, tokenise into shards, train on GPUs, publish and host.",
 analogy: {emoji: "🍞", title: "a bakery from wheat to shelf", paras: [
  "Clean the wheat, mill it into flour, shape dough, bake in the oven (the only expensive machine), then package and put on the shelf. A small test loaf first avoids wasting a whole batch."],
  punch: "Test loaf first, oven only for baking."},
 why: {paras: ["Phases make failures cheap: data phases run on CPU and can be tested on a slice; only training needs GPUs. Each phase's output (clean text, tokenizer, shards) can be checked and sometimes reused."]},
 steps: ["Smoke-test on a slice.", "Stream and clean data.", "Deduplicate.", "Train a tokenizer; tokenise into train/val shards.", "Train on GPUs; publish weights + tokenizer; host a demo."],
 uses: [{t: "Course run", rows: [["Data", "~2.19B tokens: case law, SEC, FineWeb-Edu"], ["Training", "8×H100, ~15 min per run"]]}],
 tools: "Modal, Hugging Face, a coding agent, tmux.",
 helps: ["Cheap failures, reusable artefacts"],
 hurts: ["Skipping the smoke test"],
 oneliner: "I run pretraining as phases (smoke test, stream, clean, dedup, tokenizer, shards on CPU, then GPU training, publish, host) so failures are cheap and outputs reusable.",
 hook: "Test loaf first, oven only for baking."
},
{
 id: "deduplication", emoji: "🧹", name: "Data cleaning and deduplication",
 lead: "Removing broken text, boilerplate and repeated documents from the training corpus before tokenising.",
 analogy: {emoji: "🍲", title: "washing and sorting lentils", paras: [
  "Pick out the stones (cleaning) and don't pour the same lentils in twice (dedup). Bad input spoils the whole pot, however good the recipe."],
  punch: "Clean, once each, then cook."},
 why: {paras: ["Duplicates make the model memorise and repeat boilerplate, waste compute, and can leak into validation, making loss look better than reality."]},
 steps: ["Normalise text and strip junk.", "Find exact and near-duplicate documents.", "Detect over-frequent boilerplate phrases.", "Remove them.", "Keep train and validation strictly separate."],
 uses: [{t: "Legal corpora", rows: [["Typical junk", "Repeated headers, disclaimers"]]}],
 tools: "Hashing (MinHash), frequency counts, simple scripts.",
 helps: ["Better models per token; honest validation"],
 hurts: ["Over-aggressive filtering losing rare but valid text"],
 oneliner: "Before tokenising I clean text and deduplicate documents and boilerplate, which saves compute, reduces memorised repetition and keeps validation honest.",
 hook: "Clean, once each, then cook."
},
{
 id: "llama-style-decoder", emoji: "🧱", name: "A Llama-style decoder",
 lead: "The modern small-model recipe: token embeddings, stacked decoder blocks with RMSNorm, causal multi-head attention using rotary positions on queries and keys, a SwiGLU MLP, residual connections, and a final projection to the vocabulary.",
 analogy: {emoji: "🏢", title: "floors of an office building", paras: [
  "Each floor (block) has the same layout: a meeting room where everyone looks at earlier notes (attention) and a workroom where each person processes alone (MLP). Messages pass up through 12 identical floors."],
  punch: "Same floor plan, twelve floors."},
 why: {compare: {head: ["Part", "Course 125M"], rows: [["Vocabulary × dims", "16,384 × 768"], ["Blocks / heads", "12 / 12"], ["Norm / positions", "RMSNorm / RoPE"], ["Activation", "SwiGLU"]]}},
 steps: ["Embed tokens.", "Per block: RMSNorm → causal attention (RoPE on Q, K) → residual.", "RMSNorm → SwiGLU MLP → residual.", "Repeat for all blocks.", "Project to vocabulary logits."],
 uses: [{t: "Family", rows: [["Similar to", "Llama, Mistral, Qwen-style models"]]}],
 tools: "PyTorch, nanoGPT-style code.",
 helps: ["Explaining any modern LLM's structure"],
 hurts: ["Treating choices as sacred; many are empirical"],
 oneliner: "The course model is a Llama-style decoder: embeddings, 12 blocks of RMSNorm, RoPE causal attention and SwiGLU MLP with residuals, then a projection to a 16K vocabulary, about 125M parameters.",
 hook: "Same floor plan, twelve floors."
},
{
 id: "loss-perplexity", emoji: "📉", name: "Cross-entropy loss and perplexity",
 lead: "Loss is −ln(probability the model gave the correct next token), averaged. Perplexity is e^loss: roughly how many equally likely tokens the model is choosing between.",
 analogy: {emoji: "🎯", title: "a quiz contestant's confidence", paras: [
  "A contestant sure of the right answer (probability near 1) loses almost no points. One torn between 10 options is like rolling a 10-sided die: perplexity 10."],
  punch: "How many options did it feel it had?"},
 why: {compare: {head: ["Avg prob of right token", "Loss", "Perplexity"], rows: [["0.95", "0.05", "1.05"], ["0.5", "0.69", "2"], ["0.1", "2.3", "10"]]}},
 steps: ["Model outputs probabilities over the vocabulary.", "Take p of the true next token.", "Loss = −ln p; average over tokens.", "Perplexity = e^average loss.", "Track on validation, not just training."],
 uses: [{t: "Course run", rows: [["Loss", "3.6 → 2.6"], ["Perplexity", "~37 → ~13"]]}],
 tools: "PyTorch cross_entropy.",
 helps: ["Tracking training progress"],
 hurts: ["Judging answer quality (needs task evals)"],
 oneliner: "Training minimises next-token cross-entropy, −ln of the probability of the true token, and perplexity is e to that loss, the effective number of choices; it tracks training but not task quality.",
 hook: "How many options did it feel it had?"
},
{
 id: "data-parallelism", emoji: "👥", name: "Data-parallel training",
 lead: "Copy the model to several GPUs, give each a different slice of each batch, then average the gradients so all copies update together. Wall-clock time drops; total GPU-hours stay about the same.",
 analogy: {emoji: "🎨", title: "painting a wall with friends", paras: [
  "Eight painters each take a section and finish in an eighth of the time. You pay each for less time, so the bill is about the same."],
  punch: "Same bill, faster finish."},
 why: {paras: ["The course trained on 8×H100 in about 15 minutes instead of hours on one GPU, at a similar total cost."]},
 steps: ["Replicate the model on each GPU.", "Split each batch across GPUs.", "Each computes gradients on its slice.", "All-reduce (average) gradients.", "Update all copies identically."],
 uses: [{t: "Course", rows: [["GPUs", "8×H100 on Modal"], ["Time", "~13–15 min"]]}],
 tools: "PyTorch DDP, Accelerate.",
 helps: ["Faster experiments"],
 hurts: ["Models too big for one GPU (need model/tensor parallelism)"],
 oneliner: "Data-parallel training splits batches across GPUs and averages gradients, cutting wall-clock time for about the same total GPU-hours.",
 hook: "Same bill, faster finish."
},
{
 id: "knowledge-capacity", emoji: "💾", name: "How much a small model can know",
 lead: "A model's weights take parameters × bytes of storage, but the usable knowledge it can hold is far less: roughly 2 bits per parameter, about 25–30 MB for a 125M model.",
 analogy: {emoji: "📒", title: "a small notebook", paras: [
  "A thin notebook can hold the key ideas of a subject, not the whole library. For specific facts, you go to the library (RAG)."],
  punch: "Notebook for ideas, library for facts."},
 why: {compare: {head: ["Model", "Weights (FP16)", "Usable knowledge (~2 bits/param)"], rows: [["125M", "250 MB", "~30 MB"], ["500M", "1 GB", "~125 MB"], ["2B", "4 GB", "~500 MB"]]}},
 steps: ["Estimate capacity ≈ 2 bits × parameters.", "Compare with the knowledge you need.", "Put facts in retrieval.", "Use the model for language and skills.", "Measure knowledge with domain MCQs."],
 uses: [{t: "Legal SLM", rows: [["Weights", "Fluent legal English"], ["RAG", "Case numbers and facts"]]}],
 tools: "RAG, MCQ evals.",
 helps: ["Setting realistic expectations"],
 hurts: ["Expecting a small model to memorise a corpus"],
 oneliner: "A small model stores only about 2 bits of usable knowledge per parameter (tens of MB for 125M), so I use it for language and skills and put facts in retrieval.",
 hook: "Notebook for ideas, library for facts."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "pretraining-pipeline": {
  alt: "A row of stations: clean, dedup, tokenizer, shards (CPU, grey) then train (GPU, orange) then publish.",
  key: [["Grey stations", "CPU phases"], ["Orange station", "GPU training"]],
  draw: I => [
   ...[["clean", 0], ["dedup", 1], ["tokenize", 2], ["shards", 3], ["train", 4], ["publish", 5]].map(([t, i]) => [I.box(10 + i * 98, 100, 84, 60, t, {titleY: 34, accent: i === 4, dim: i < 4}), i < 5 ? I.arrow(96 + i * 98, 130, 106 + i * 98, 130) : ""]),
   I.tag(200, 200, "CPU", {w: 70, soft: true}), I.tag(450, 200, "GPU", {w: 70}),
   I.tag(300, 260, "test loaf first, oven only for baking", {w: 280})
  ]},
 "deduplication": {
  alt: "A pile of documents with several identical copies; a filter removes the duplicates leaving a smaller unique pile.",
  key: [["Repeated docs", "duplicates"], ["Filter", "dedup step"], ["Small pile", "clean unique corpus"]],
  draw: I => [
   ...[[30, 60], [80, 70], [50, 120], [100, 130], [40, 180], [95, 190]].map(([x, y], i) => I.doc(x, y, {w: 40, h: 46, hl: i % 2 === 0})),
   I.arrow(160, 150, 230, 150, {accent: true}), I.box(235, 110, 110, 80, "dedup"),
   I.arrow(350, 150, 410, 150), I.stack(430, 175, 3, {w: 44, h: 50}),
   I.tag(300, 265, "clean, once each, then cook", {w: 220})
  ]},
 "llama-style-decoder": {
  alt: "A stack of identical blocks labelled 'attention + MLP' with 'x12', embeddings below and a vocabulary projection on top.",
  key: [["Bottom box", "token embeddings"], ["Stacked blocks", "12 decoder blocks"], ["Top box", "projection to vocabulary"]],
  draw: I => [
   I.box(180, 235, 240, 45, "embeddings 16K × 768", {titleY: 28}),
   ...[["block 12", 80], ["⋮", 128], ["block 1", 176]].map(([t, y]) => I.box(200, y, 200, 40, t, {titleY: 24, dim: t === "⋮"})),
   I.text(500, 120, "× 12", {size: 22, weight: 700}), I.text(500, 160, "RMSNorm, attention", {size: 12}), I.text(500, 180, "(RoPE), SwiGLU", {size: 12}),
   I.box(180, 20, 240, 45, "projection → 16K logits", {accent: true, titleY: 28})
  ]},
 "loss-perplexity": {
  alt: "Two dice: a 10-sided die labelled perplexity 10 and a die showing one face labelled perplexity 1.",
  key: [["10-sided die", "uncertain model (perplexity 10)"], ["Single face", "confident model (perplexity ≈ 1)"]],
  draw: I => [
   `<polygon points="150,60 220,100 220,180 150,220 80,180 80,100" class="box"/>`, I.text(150, 145, "10", {size: 28, weight: 700}), I.text(150, 250, "p = 0.1 → ppl 10", {size: 13}),
   `<rect x="380" y="80" width="120" height="120" rx="14" class="box-o"/>`, I.text(440, 145, "1", {size: 28, weight: 700}), I.text(440, 250, "p = 0.95 → ppl 1.05", {size: 13}),
   I.tag(300, 30, "how many options did it feel it had?", {w: 280})
  ]},
 "data-parallelism": {
  alt: "One big batch split into four slices going to four GPUs; arrows from GPUs meet at an 'average gradients' box.",
  key: [["Slices", "parts of a batch"], ["GPUs", "model copies"], ["Average box", "all-reduce"]],
  draw: I => [
   I.box(20, 110, 100, 70, "batch"),
   ...[0, 1, 2, 3].map(i => [I.arrow(124, 145, 190, 50 + i * 65), I.box(195, 30 + i * 65, 110, 42, "GPU " + (i + 1), {titleY: 26}), I.arrow(309, 51 + i * 65, 400, 145)]),
   I.box(405, 110, 160, 70, "average grads", {accent: true}),
   I.tag(480, 230, "same bill, faster", {w: 150})
  ]},
 "knowledge-capacity": {
  alt: "A large 250 MB box (weights) containing a small 30 MB box (usable knowledge), next to a library labelled RAG.",
  key: [["Big box", "weights size"], ["Small box", "usable knowledge"], ["Library", "facts via RAG"]],
  draw: I => [
   I.box(40, 40, 260, 210, "weights 250 MB"), I.box(110, 120, 120, 80, "~30 MB", {accent: true, titleY: 44}),
   I.box(360, 60, 210, 170, "library (RAG)"), ...[0, 1, 2, 3, 4].map(i => `<rect x="${385 + i * 35}" y="120" width="24" height="80" rx="3" class="f-sky"/>`),
   I.tag(300, 275, "notebook for ideas, library for facts", {w: 280})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
