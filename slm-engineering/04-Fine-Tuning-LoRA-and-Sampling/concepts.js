window.CONCEPTS = [
{
 id: "sft-dataset", emoji: "🗂️", name: "The fine-tuning dataset",
 lead: "High-quality, diverse, deduplicated input → output examples in the model's chat format (system, user, assistant), tokenised with the model's own tokenizer. Often generated from documents by a strong LLM and checked by a judge.",
 analogy: {emoji: "📘", title: "a solved-examples book", paras: [
  "A student learns a new exam pattern from a book of solved examples. A good book has correct answers, varied questions and no copy-pasted repeats."],
  punch: "Correct, varied, no repeats."},
 why: {paras: ["The model learns exactly what the examples show. Wrong answers, repeats or a mismatched tokenizer quietly ruin the fine-tune."]},
 steps: ["Generate QA pairs from documents (LLM, in parallel).", "Judge correctness; drop bad pairs.", "Deduplicate; check diversity.", "Format as chat turns; save a readable copy.", "Tokenise with the model's tokenizer."],
 uses: [{t: "Course", rows: [["Size", "~12K QA pairs"], ["Cost", "~$10–11 API"]]}],
 tools: "Gemini Flash / OpenAI mini, JSONL, Hugging Face tokenizers.",
 helps: ["Everything downstream"],
 hurts: ["Synthetic data that's wrong or repetitive"],
 oneliner: "My fine-tuning datasets are LLM-generated from documents, judge-checked, deduplicated and diverse, formatted in the model's chat template and tokenised with its own tokenizer.",
 hook: "Correct, varied, no repeats."
},
{
 id: "loss-masking", emoji: "🎭", name: "Loss masking",
 lead: "During supervised fine-tuning, only the answer tokens contribute to the loss; system and question tokens are masked out, so the model learns to answer rather than to predict questions.",
 analogy: {emoji: "📝", title: "marking only the answer section", paras: [
  "In a test, the teacher marks only what the student wrote, not the printed question at the top of the page."],
  punch: "Mark the answer, not the question."},
 why: {paras: ["Without masking, a big share of the loss is spent predicting prompts and system text, which isn't the job and can make the model echo questions."]},
 steps: ["Build sequence: system + question + answer.", "Create a label mask: 0 for prompt tokens, 1 for answer tokens.", "Compute cross-entropy only where mask = 1.", "Verify with a printed example.", "Train."],
 uses: [{t: "QA SFT", rows: [["Counted", "\"A cat is an animal\""], ["Ignored", "\"What is a cat?\""]]}],
 tools: "TRL SFTTrainer (completion-only), label = −100 in PyTorch.",
 helps: ["Focused learning"],
 hurts: ["Forgetting it (common bug)"],
 oneliner: "I mask the loss so only assistant answer tokens train the model, which keeps it from learning to predict prompts and echo questions.",
 hook: "Mark the answer, not the question."
},
{
 id: "lora", emoji: "🧩", name: "LoRA (low-rank adaptation)",
 lead: "Freeze the original weights W and learn the update as a product of two thin matrices, ΔW ≈ A·B with rank r, so only r × (d + k) parameters train instead of d × k.",
 analogy: {emoji: "🧵", title: "alteration panels on a suit", paras: [
  "Instead of sewing a new suit, the tailor adds small alteration panels. Cheap, reversible, and you can keep different sets for different occasions."],
  punch: "Small panels, same suit."},
 why: {compare: {head: ["Matrix", "Full ΔW", "LoRA r=4"], rows: [["784 × 3,136", "2.46M", "15.7K"], ["4,096 × 4,096", "16.8M", "32.8K"]]}},
 steps: ["Pick target layers (attention, MLP).", "Choose rank r (e.g. 4–64).", "Freeze W; initialise A, B.", "Train A and B only.", "Merge A·B into W for inference, or keep adapters swappable."],
 uses: [{t: "Big models", rows: [["Use", "Gemma, Llama, Qwen fine-tunes"]]}],
 tools: "Hugging Face PEFT, Unsloth.",
 helps: ["Memory and compute; multiple task adapters"],
 hurts: ["Very low rank for complex changes"],
 oneliner: "LoRA freezes the base weights and learns a low-rank update A·B, cutting trainable parameters by orders of magnitude while keeping most of full fine-tuning's quality.",
 hook: "Small panels, same suit."
},
{
 id: "quantisation", emoji: "🔢", name: "Quantisation",
 lead: "Storing weights with fewer bits: each value is snapped to one of a small set of levels (INT8: 256, INT4: 16, INT2: 4). Memory drops a lot; some precision is lost, most for values between levels.",
 analogy: {emoji: "💰", title: "rounding prices to ₹10", paras: [
  "A shop rounds every price to the nearest ₹10. Easier to store and add up, but ₹14 and ₹6 both become ₹10: detail lost, especially for prices halfway between."],
  punch: "Fewer levels, smaller, a bit blurrier."},
 why: {compare: {head: ["Format", "Bytes/param", "7B model weights"], rows: [["FP16", "2", "14 GB"], ["INT8", "1", "7 GB"], ["INT4", "0.5", "3.5 GB"]]}},
 steps: ["Choose bit width.", "Compute scale per group of weights.", "Snap each weight to the nearest level.", "Dequantise during compute.", "Evaluate quality after quantising."],
 uses: [{t: "QLoRA base", rows: [["Bits", "4"]]}, {t: "Phones", rows: [["Format", "4-bit GGUF"]]}],
 tools: "bitsandbytes, GPTQ, AWQ, llama.cpp.",
 helps: ["Fitting big models; faster memory-bound decoding"],
 hurts: ["Quality at very low bits"],
 oneliner: "Quantisation stores weights in fewer bits (e.g. 4-bit, 16 levels), shrinking memory several-fold at a small accuracy cost that I measure with evals.",
 hook: "Fewer levels, smaller, a bit blurrier."
},
{
 id: "qlora", emoji: "🪶", name: "QLoRA",
 lead: "Fine-tune a large model on modest hardware by freezing a 4-bit quantised copy of the base and training small LoRA adapters in higher precision on top.",
 analogy: {emoji: "📦", title: "a compressed library with sticky notes", paras: [
  "Keep the big reference books compressed on the shelf (4-bit base) and write your own improvements on sticky notes (LoRA adapters). Light to carry, easy to change."],
  punch: "Compressed books, fresh sticky notes."},
 why: {compare: {head: ["Method (7B)", "Rough training memory"], rows: [["Full FT (Adam)", "~110+ GB"], ["LoRA (BF16 base)", "~17 GB"], ["QLoRA (4-bit base)", "~7 GB"]]}},
 steps: ["Load the base in 4-bit.", "Attach LoRA adapters.", "Train adapters with masked loss.", "Evaluate vs base.", "Merge or serve with adapters."],
 uses: [{t: "Course", rows: [["Gemma 2B", "QLoRA fine-tunes"]]}],
 tools: "PEFT + bitsandbytes, Unsloth.",
 helps: ["Big-model fine-tuning on one GPU"],
 hurts: ["Slight quality loss vs full precision"],
 oneliner: "QLoRA trains LoRA adapters on a frozen 4-bit base, letting me fine-tune multi-billion-parameter models on a single modest GPU for a few dollars.",
 hook: "Compressed books, fresh sticky notes."
},
{
 id: "sampling-controls", emoji: "🎚️", name: "Sampling: temperature, top-k, top-p",
 lead: "How the next token is chosen from the model's probabilities: greedy picks the top one; temperature sharpens or flattens the distribution; top-k and top-p restrict sampling to the most likely tokens.",
 analogy: {emoji: "🍽️", title: "ordering from a menu", paras: [
  "Greedy always orders the bestseller. Low temperature mostly sticks to favourites; high temperature tries odd dishes. Top-k: choose only from the top 5. Top-p: choose from the dishes that make up 95% of orders."],
  punch: "Bestseller, favourites, or adventure."},
 why: {compare: {head: ["Task", "Setting"], rows: [["Extraction, QA", "Low temperature / greedy"], ["Brainstorming", "Higher temperature, top-p 0.9–0.95"], ["Avoid nonsense tokens", "Top-k or top-p"]]}},
 steps: ["Get logits for the next token.", "Divide by temperature; softmax.", "Apply top-k or top-p cut-off.", "Sample from what's left.", "Tune per task with evals."],
 uses: [{t: "\"The cat sat on the …\"", rows: [["T=0.3", "mat"], ["T=1.8", "sometimes moon"]]}],
 tools: "generate() parameters in every inference engine.",
 helps: ["Matching output style to the task"],
 hurts: ["High temperature on factual tasks"],
 oneliner: "I set sampling per task: low temperature or greedy for factual extraction, higher temperature with top-p for creative work, since temperature reshapes probabilities and top-k/top-p cut the unlikely tail.",
 hook: "Bestseller, favourites, or adventure."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "sft-dataset": {
  alt: "Documents flow into an LLM that produces QA cards; a judge ticks good cards and crosses bad ones; a funnel removes duplicates.",
  key: [["Docs", "source documents"], ["Cards", "generated QA pairs"], ["Judge", "quality check"]],
  draw: I => [
   I.stack(20, 170, 3, {w: 50, h: 60}), I.arrow(85, 145, 130, 145),
   I.box(135, 110, 90, 70, "LLM"), I.arrow(229, 145, 270, 145),
   ...[0, 1, 2].map(i => [I.box(275, 50 + i * 70, 110, 52, "Q · A", {titleY: 30}), i === 1 ? I.cross(400, 76 + i * 70) : I.tick(400, 76 + i * 70)]),
   I.arrow(420, 145, 470, 145), I.box(475, 110, 105, 70, "JSONL", {accent: true}),
   I.tag(300, 275, "correct, varied, no repeats", {w: 220})
  ]},
 "loss-masking": {
  alt: "A row of tokens: system and question tokens greyed out, answer tokens highlighted in orange with a loss arrow.",
  key: [["Grey tokens", "masked (no loss)"], ["Orange tokens", "answer tokens (loss)"]],
  draw: I => [
   ...["sys", "What", "is", "a", "cat?", "A", "cat", "is", "animal"].map((t, i) => I.box(15 + i * 64, 110, 58, 46, t, {titleY: 28, accent: i >= 5, dim: i < 5})),
   I.text(160, 90, "masked", {size: 13}), I.text(480, 90, "loss counted", {size: 13, weight: 600}),
   I.tag(300, 230, "mark the answer, not the question", {w: 260})
  ]},
 "lora": {
  alt: "A big frozen square matrix W plus the product of a tall thin matrix A and a short wide matrix B.",
  key: [["Big square", "frozen W"], ["Thin matrices", "trainable A and B"]],
  draw: I => [
   `<rect x="30" y="50" width="180" height="180" rx="8" class="box-d"/>`, I.text(120, 140, "W 🧊", {size: 18, weight: 700}),
   I.text(240, 140, "+", {size: 28, weight: 700}),
   `<rect x="275" y="50" width="34" height="180" rx="6" class="f-orange"/>`, I.text(292, 250, "A", {size: 14, weight: 700}),
   I.text(330, 140, "×", {size: 24, weight: 700}),
   `<rect x="355" y="122" width="200" height="34" rx="6" class="f-orange"/>`, I.text(455, 180, "B", {size: 14, weight: 700}),
   I.tag(455, 60, "train only A, B", {w: 140})
  ]},
 "quantisation": {
  alt: "A number line with many original values snapping to four discrete levels marked by dashed lines.",
  key: [["Dots", "original weights"], ["Dashed levels", "INT2 quantisation levels"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => `<path d="M40 ${60 + i * 55} H560" class="ar dash" fill="none"/>`),
   ...[0, 1, 2, 3].map(i => I.text(30, 60 + i * 55, ["11", "10", "01", "00"][i], {size: 12, anchor: "end"})),
   ...[[90, 70], [150, 100], [210, 160], [270, 195], [330, 130], [390, 80], [450, 220], [510, 150]].map(([x, y]) => { const lv = Math.round((y - 60) / 55) * 55 + 60; return [`<circle cx="${x}" cy="${y}" r="6" class="f-sky"/>`, `<path d="M${x} ${y} V${lv}" class="ar-o" fill="none"/>`, `<circle cx="${x}" cy="${lv}" r="6" class="f-orange"/>`]; }),
   I.tag(300, 280, "2 bits = 4 levels", {w: 150})
  ]},
 "qlora": {
  alt: "A compressed stack of books labelled 4-bit base with sticky notes labelled LoRA on top.",
  key: [["Compressed books", "4-bit frozen base"], ["Sticky notes", "LoRA adapters"]],
  draw: I => [
   ...[0, 1, 2, 3].map(i => `<rect x="150" y="${180 - i * 34}" width="300" height="28" rx="5" class="box-d"/>`), I.text(300, 230, "4-bit base 🧊", {size: 14, weight: 600}),
   ...[0, 1, 2].map(i => `<rect x="${200 + i * 70}" y="${50 + (i % 2) * 10}" width="54" height="40" rx="4" class="f-orange"/>`), I.text(300, 30, "LoRA adapters", {size: 14, weight: 600}),
   I.tag(500, 260, "fits one GPU", {w: 120})
  ]},
 "sampling-controls": {
  alt: "Bars for candidate next words (mat, floor, sofa, roof, moon, banana); a top-p line cuts off the last two; a temperature dial beside.",
  key: [["Bars", "token probabilities"], ["Cut line", "top-p cut-off"], ["Dial", "temperature"]],
  draw: I => [
   ...[["mat", 120], ["floor", 80], ["sofa", 55], ["roof", 30], ["moon", 10], ["banana", 5]].map(([w, h], i) => [`<rect x="${40 + i * 70}" y="${220 - h}" width="50" height="${h}" rx="5" class="${i < 4 ? "f-orange" : "f-soft"}"/>`, I.text(65 + i * 70, 240, w, {size: 12})]),
   `<path d="M325 60 V230" class="ar dash" fill="none"/>`, I.text(325, 48, "top-p cut", {size: 12, weight: 600}),
   `<circle cx="520" cy="110" r="45" class="box"/>`, `<path d="M520 110 L550 80" class="thick" fill="none"/>`, I.text(520, 175, "temperature", {size: 12})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
