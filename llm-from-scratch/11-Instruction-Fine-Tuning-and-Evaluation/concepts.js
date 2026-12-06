window.CONCEPTS = [
{
 id: "instruction-fine-tuning-sft", emoji: "🧑‍🏫", name: "Supervised instruction fine-tuning",
 lead: "Next-token training on instruction–response pairs in a fixed template, turning a base model that continues text into one that answers requests.",
 analogy: {emoji: "🍽️", title: "training a new waiter", paras: [
  "The waiter already speaks the language. A few hundred real orders with the right responses teach them the routine: listen, answer, stop talking."],
  punch: "Already fluent; now learn the routine."},
 why: {compare: {head: ["Model", "Asked: convert 45 km to m"], rows: [["Base GPT-2", "Rambles or repeats"], ["After SFT", "45 kilometers is 45000 meters."]]}},
 steps: ["Collect pairs.", "Apply template.", "Batch with masking.", "Train a few epochs.", "Evaluate held-out."],
 uses: [{t: "Book", rows: [["Data", "1,100 pairs"], ["Model", "GPT-2 medium 355M"]]}],
 tools: "PyTorch, Hugging Face TRL SFTTrainer.",
 helps: ["Instruction following with little data"],
 hurts: ["Doesn't add much knowledge"],
 oneliner: "Instruction fine-tuning trains a base model on templated instruction–response pairs with the usual next-token loss, mainly teaching format and behaviour.",
 hook: "Already fluent; now learn the routine."
},
{
 id: "prompt-template-alpaca", emoji: "📝", name: "Prompt templates (Alpaca)",
 lead: "Every example is wrapped in the same structure (preamble, ### Instruction:, optional ### Input:, ### Response:) so the model learns where the request ends and its answer begins.",
 analogy: {emoji: "📋", title: "a railway reservation form", paras: [
  "Every passenger fills the same boxes in the same order, so the clerk always knows where to look. A template is the form; the model is the clerk."],
  punch: "Same form, same boxes."},
 why: {compare: {head: ["Style", "Marker"], rows: [["Alpaca", "### Instruction / ### Response"], ["Phi-3", "<|user|> / <|assistant|>"], ["Chat models", "Role tokens via chat template"]]}},
 steps: ["Pick one template.", "Format all training data.", "Use it identically at inference.", "Strip it from outputs."],
 uses: [{t: "Rule", rows: [["Instruct model", "Use its own chat template"]]}],
 tools: "format_input(), tokenizer.apply_chat_template.",
 helps: ["Clear structure"],
 hurts: ["Mismatch at inference breaks behaviour"],
 oneliner: "A prompt template wraps every example the same way so the model learns the answer slot; inference must use the identical template.",
 hook: "Same form, same boxes."
},
{
 id: "dynamic-padding-collate", emoji: "📦", name: "Custom collate and dynamic padding",
 lead: "A collate function builds each batch: pad examples only to that batch's longest length, add one end-of-text, create targets shifted by one, and truncate to the allowed maximum.",
 analogy: {emoji: "🚐", title: "sizing each shared taxi", paras: [
  "Book a vehicle sized for the biggest group in this trip, not a bus for every trip because one trip once had 40 people."],
  punch: "Size for this trip, not the biggest ever."},
 why: {compare: {head: ["Padding to", "Waste"], rows: [["Dataset longest", "High"], ["Batch longest", "Low"], ["Packing", "Almost none"]]}},
 steps: ["Find batch max.", "Append EOS, pad.", "inputs = [:-1].", "targets = [1:].", "Mask extra pads."],
 uses: [{t: "Video", rows: [["Batch lengths", "61, 76, 73 tokens…"]]}],
 tools: "DataLoader(collate_fn=…), functools.partial.",
 helps: ["Less compute"],
 hurts: ["Variable batch shapes"],
 oneliner: "A custom collate function pads each batch to its own longest example and builds shifted targets, cutting padding waste.",
 hook: "Size for this trip, not the biggest ever."
},
{
 id: "ignore-index-masking", emoji: "🙊", name: "Loss masking with −100",
 lead: "Targets set to −100 are skipped by cross-entropy, so padding (and optionally the instruction) doesn't count; one end-of-text target is kept so the model learns to stop.",
 analogy: {emoji: "🖍️", title: "an examiner's \"do not mark\" stamp", paras: [
  "Blank filler pages get a \"do not mark\" stamp so they don't affect the score. The final \"END OF ANSWER\" line is still marked, so students learn to write it."],
  punch: "Don't mark filler; do mark the end."},
 why: {compare: {head: ["Position", "Target"], rows: [["Response tokens", "Real IDs"], ["First pad (EOS)", "50256 (kept)"], ["Other pads", "−100"], ["Instruction (optional)", "−100"]]}},
 steps: ["Find pad positions.", "Keep the first.", "Set the rest to −100.", "cross_entropy ignores them."],
 uses: [{t: "Why", rows: [["Padding", "Shouldn't teach"], ["EOS", "Must be learned"]]}],
 tools: "F.cross_entropy(ignore_index=-100).",
 helps: ["Clean learning signal", "Model learns to stop"],
 hurts: ["Masking EOS too means endless output"],
 oneliner: "I mask padding targets with −100 so cross-entropy ignores them, but keep the first end-of-text target so the model learns when to stop.",
 hook: "Don't mark filler; do mark the end."
},
{
 id: "response-extraction", emoji: "✂️", name: "Extracting responses",
 lead: "Generated text includes the prompt; slice off the input text and the response tag (and stop at EOS) to get just the answer for display and evaluation.",
 analogy: {emoji: "📨", title: "reading only the reply in an email thread", paras: [
  "A reply email quotes your original message below it. You only want the new part at the top. Extraction cuts away the quoted prompt."],
  punch: "Keep the reply, drop the quote."},
 why: {compare: {head: ["Step", "Text"], rows: [["Generated", "prompt + ### Response: + answer"], ["Extracted", "answer"]]}},
 steps: ["generate(eos_id=50256).", "Decode.", "Slice off len(input_text).", "Remove the tag, strip.", "Save to JSON."],
 uses: [{t: "Why save", rows: [["Separate stages", "Generate once, evaluate many times"]]}],
 tools: "Python slicing, json.dump.",
 helps: ["Clean evaluation and UI"],
 hurts: ["Fragile if the template changes"],
 oneliner: "I generate with an EOS stop, slice off the echoed prompt and tag, and save responses so evaluation can run separately.",
 hook: "Keep the reply, drop the quote."
},
{
 id: "llm-judge-ollama", emoji: "⚖️", name: "Evaluating with an LLM judge",
 lead: "A stronger model (Llama via Ollama, run locally) scores each response 0–100 against the reference, with temperature 0 and a fixed seed for repeatable numbers.",
 analogy: {emoji: "👩‍🏫", title: "a senior teacher checking copies", paras: [
  "A senior teacher with the answer key marks each student's copy out of 100. Use the same teacher and key every time, or scores can't be compared."],
  punch: "Same teacher, same key."},
 why: {compare: {head: ["Method", "Pros", "Cons"], rows: [["Benchmarks", "Standard", "Narrow"], ["Human preference", "Gold standard", "Slow, costly"], ["LLM judge", "Fast, scalable", "Biases; needs validation"]]}},
 steps: ["Run Ollama locally.", "Prompt with input, reference, response.", "Ask for an integer.", "Parse, average.", "Validate vs humans."],
 uses: [{t: "Book", rows: [["Judge", "Llama 3 (8B) / 3.2 in video"], ["GPT-2 medium SFT", "≈ 50 / 100"]]}],
 tools: "Ollama, requests, Course 5 judge practices.",
 helps: ["Trackable quality number"],
 hurts: ["Length and style bias"],
 oneliner: "I score responses with a stronger local LLM judge at temperature 0 against references, and validate the judge against human ratings before trusting it.",
 hook: "Same teacher, same key."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "instruction-fine-tuning-sft": {
  alt: "Left: a speech bubble with a rambling answer and a cross. Right: after an arrow labelled SFT, a short correct answer with a tick.",
  key: [["Left", "base model"], ["Right", "after instruction tuning"]],
  draw: I => [
   I.bubble(30, 70, 220, 90, "convert 45 km… and…"), I.cross(250, 70),
   I.arrow(270, 120, 330, 120, {accent: true, label: "SFT", lx: 300, ly: 100}),
   I.bubble(345, 70, 220, 90, "45 km = 45,000 m", {accent: true}), I.tick(565, 70)
  ]},
 "prompt-template-alpaca": {
  alt: "A form with three labelled boxes: Instruction, Input, Response; the Response box highlighted.",
  key: [["Boxes", "template sections"], ["Orange", "answer slot"]],
  draw: I => [
   I.box(150, 20, 300, 260, ""),
   ...[["### Instruction", false], ["### Input (optional)", false], ["### Response", true]].map(([t, a], i) => I.box(175, 40 + i * 78, 250, 60, t, {accent: a, titleY: 33, size: 14}))
  ]},
 "dynamic-padding-collate": {
  alt: "Two batches of bars: each batch padded only to its own longest bar, shown with faded padding segments.",
  key: [["Solid", "real tokens"], ["Faded", "padding"]],
  draw: I => [
   ...[[[180, 120, 150], 20], [[90, 60, 75], 320]].map(([lens, x0], b) => [I.text(x0 + 110, 40, "batch " + (b + 1), {size: 13, weight: 600}), ...lens.map((l, i) => { const mx = Math.max(...lens); return `<rect x="${x0}" y="${70 + i * 55}" width="${l}" height="34" rx="4" class="f-sky"/><rect x="${x0 + l}" y="${70 + i * 55}" width="${mx - l}" height="34" rx="4" class="box-d"/>`; })]),
   I.tag(300, 255, "pad to each batch's longest", {w: 230})
  ]},
 "ignore-index-masking": {
  alt: "A row of target cells: response tokens in blue, one orange EOS cell, then grey cells labelled minus 100.",
  key: [["Orange", "kept end-of-text"], ["Grey", "−100, ignored"]],
  draw: I => [
   ...["45", "km", "=", "45000", "m", "EOS", "−100", "−100"].map((t, i) => [`<rect x="${20 + i * 71}" y="120" width="64" height="50" rx="6" class="${t === "EOS" ? "f-orange" : t === "−100" ? "box-d" : "f-sky"}"/>`, I.text(52 + i * 71, 145, t, {size: 13, weight: 600})]),
   I.tag(165, 220, "learned", {w: 90}), I.tag(450, 220, "learn to stop", {w: 120}), I.tag(520, 80, "ignored", {w: 90, soft: true})
  ]},
 "response-extraction": {
  alt: "A long text strip with a faded prompt part and an orange answer part, scissors cutting between them.",
  key: [["Faded", "echoed prompt"], ["Orange", "extracted answer"]],
  draw: I => [
   `<rect x="30" y="120" width="330" height="56" rx="8" class="box-d"/>`, I.text(195, 148, "prompt + ### Response:", {size: 14}),
   `<rect x="380" y="120" width="190" height="56" rx="8" class="f-orange"/>`, I.text(475, 148, "answer", {size: 15, weight: 600}),
   `<path d="M370 90 V210" class="thick dash" fill="none"/>`, I.text(370, 75, "✂", {size: 22})
  ]},
 "llm-judge-ollama": {
  alt: "A teacher figure holding an answer key next to a stack of answer sheets, with a score of 72 out of 100.",
  key: [["Teacher", "judge model"], ["Score", "0–100"]],
  draw: I => [
   I.person(130, 150, {label: "judge"}), I.doc(170, 100, {w: 50, h: 60, hl: true}), I.text(195, 180, "key", {size: 12}),
   I.stack(300, 160, 4, {w: 70, h: 90}), I.arrow(240, 130, 290, 130),
   `<circle cx="490" cy="140" r="50" class="f-orange"/>`, I.text(490, 141, "72/100", {size: 16, weight: 700})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
