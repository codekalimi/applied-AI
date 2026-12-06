window.CONCEPTS = [
{
 id: "greedy-vs-sampling", emoji: "🎲", name: "Greedy decoding vs sampling",
 lead: "Greedy always picks the most likely next token (deterministic, can be repetitive); sampling draws a token in proportion to its probability (varied, occasionally odd).",
 analogy: {emoji: "🍛", title: "ordering at your usual dhaba", paras: [
  "Greedy orders your top favourite every single time. Sampling sometimes orders the second favourite, in proportion to how much you like it."],
  punch: "Always the favourite, or sometimes the runner-up."},
 why: {compare: {head: ["", "Greedy", "Sampling"], rows: [["Same input → same output", "Yes", "No"], ["Repetition", "Common", "Less"], ["Odd tokens", "Never", "Sometimes"]]}},
 steps: ["Get probabilities.", "Greedy: argmax.", "Sampling: multinomial.", "Append and repeat."],
 uses: [{t: "Book toy", rows: [["Greedy", "forward, always"], ["1,000 samples", "forward 582, toward 343, closer 73"]]}],
 tools: "torch.argmax, torch.multinomial.",
 helps: ["Choosing determinism vs variety"],
 hurts: ["Sampling without limits produces junk"],
 oneliner: "Greedy picks the argmax and is deterministic; sampling draws by probability for variety, usually tamed with temperature and top-k/top-p.",
 hook: "Always the favourite, or sometimes the runner-up."
},
{
 id: "temperature-scaling", emoji: "🌡️", name: "Temperature scaling",
 lead: "Divide logits by T before softmax: T < 1 makes the distribution sharper (more predictable), T > 1 flatter (more random), T → 0 equals greedy; token order never changes.",
 analogy: {emoji: "🌶️", title: "spice level", paras: [
  "Mild gives the same reliable taste every time; extra spicy is exciting but sometimes too much. Pick the level for the occasion."],
  punch: "Pick the spice for the occasion."},
 why: {compare: {head: ["T", "P(forward)", "P(toward)"], rows: [["0.1", "99.1%", "0.9%"], ["1", "57%", "36%"], ["5", "flatter", "flatter, junk rises"]]}},
 steps: ["Logits z.", "z / T.", "Softmax.", "Sample."],
 uses: [{t: "Typical", rows: [["Code/extraction", "0"], ["Chat", "0.3–0.8"], ["Brainstorm", "~1.0"]]}],
 tools: "temperature parameter in APIs and generate().",
 helps: ["One knob for creativity"],
 hurts: ["High T lifts nonsense tokens"],
 oneliner: "Temperature divides logits before softmax: below 1 sharpens, above 1 flattens, 0 is greedy, and rankings never change.",
 hook: "Pick the spice for the occasion."
},
{
 id: "top-k-top-p", emoji: "✂️", name: "Top-k and top-p sampling",
 lead: "Top-k keeps only the k highest-scoring tokens; top-p (nucleus) keeps the smallest set whose probabilities sum to p; everything else gets probability 0 before sampling.",
 analogy: {emoji: "📋", title: "a hiring shortlist", paras: [
  "Shortlist the top 3 (top-k) or everyone above a cumulative cut-off (top-p), then choose among them. Nobody off the list is picked, however lucky."],
  punch: "Choose only from the shortlist."},
 why: {compare: {head: ["Method", "Shortlist size"], rows: [["Top-k", "Always k"], ["Top-p", "Adapts to confidence"], ["Both", "Common in practice"]]}},
 steps: ["Rank logits.", "Top-k: mask below k-th.", "Top-p: keep until cumulative ≥ p.", "Then temperature + sample."],
 uses: [{t: "Book", rows: [["k = 3", "forward, toward, closer"]]}],
 tools: "torch.topk, torch.where, sort + cumsum for top-p.",
 helps: ["Variety without junk"],
 hurts: ["Too small k or p = near-greedy"],
 oneliner: "Top-k keeps a fixed number of best tokens, top-p keeps the smallest set reaching probability p; both remove the junk tail before temperature sampling.",
 hook: "Choose only from the shortlist."
},
{
 id: "stopping-eos", emoji: "🛑", name: "Stopping: EOS and limits",
 lead: "Generation ends when the model emits an end-of-sequence token, a max-token limit is hit, or a stop string appears; the model only emits EOS if training taught it to.",
 analogy: {emoji: "📞", title: "ending a phone call", paras: [
  "A good caller says \"ok, bye\" (EOS). If they never do, the phone plan's time limit cuts the call (max tokens)."],
  punch: "Say bye, or the plan cuts you off."},
 why: {compare: {head: ["Rule", "Example"], rows: [["EOS", "<|endoftext|> (50256)"], ["Max tokens", "max_new_tokens=256"], ["Stop string", "\"\\n\\nUser:\""]]}},
 steps: ["Pass eos_id.", "Check each new token.", "Break on EOS.", "Cap with max tokens."],
 uses: [{t: "Where EOS is learned", rows: [["Instruction tuning", "Responses end with EOS (Lesson 11)"]]}],
 tools: "generate(eos_id=…), API stop sequences.",
 helps: ["Clean, bounded answers", "Cost control"],
 hurts: ["Untrained models rarely emit EOS"],
 oneliner: "I always combine an EOS check with a max-token limit; models emit EOS reliably only after training data that ends answers with it.",
 hook: "Say bye, or the plan cuts you off."
},
{
 id: "checkpoints-state-dict", emoji: "💾", name: "Saving and loading (state_dict)",
 lead: "torch.save(model.state_dict()) stores every parameter and buffer by name; include optimizer.state_dict() to resume training, since AdamW keeps extra per-parameter state.",
 analogy: {emoji: "🎮", title: "saving a game", paras: [
  "Saving the character lets you replay; saving the character plus the quest log lets you continue exactly where you stopped."],
  punch: "Character plus quest log."},
 why: {compare: {head: ["Save", "Enough for"], rows: [["Model state_dict", "Inference"], ["+ optimizer state", "Resume training"]]}},
 steps: ["torch.save(dict, path).", "Build model with same config.", "load_state_dict.", "model.eval() or train()."],
 uses: [{t: "Sizes", rows: [["GPT-2 small FP32", "~500–650 MB"], ["+ AdamW", "~3× that"]]}],
 tools: "torch.save, torch.load(map_location), safetensors.",
 helps: ["Shipping and resuming"],
 hurts: ["Config mismatch breaks loading"],
 oneliner: "I save the state_dict for inference and add the optimizer state to resume training, loading with map_location and the same config.",
 hook: "Character plus quest log."
},
{
 id: "loading-gpt2-weights", emoji: "📥", name: "Loading OpenAI's GPT-2 weights",
 lead: "Download the TensorFlow checkpoint, set context_length 1,024 and qkv_bias=True, then copy each tensor into the matching layer: split the combined QKV, transpose dense weights, tie the output head.",
 analogy: {emoji: "🔌", title: "moving into a furnished flat", paras: [
  "The furniture (weights) comes from another flat with a different layout. Measure each piece, match it to the right room, turn some pieces around (transpose), and it all fits."],
  punch: "Match each piece to its room."},
 why: {compare: {head: ["Size", "d", "Layers", "Heads"], rows: [["124M", "768", "12", "12"], ["355M", "1024", "24", "16"], ["774M", "1280", "36", "20"], ["1558M", "1600", "48", "25"]]}},
 steps: ["Download params.", "Update config.", "Split c_attn into Q, K, V.", "Transpose and assign with shape checks.", "Tie head to wte."],
 uses: [{t: "Why", rows: [["Skip pre-training", "Free 124M–1.5B models"], ["Proof", "From-scratch model = GPT-2"]]}],
 tools: "gpt_download.py, TensorFlow, Hugging Face, safetensors.",
 helps: ["Instant capable model"],
 hurts: ["Any mismatch gives garbage"],
 oneliner: "Loading GPT-2 needs the exact architecture (1,024 context, QKV bias), splitting the combined QKV, transposing dense weights and tying the head to the token embeddings.",
 hook: "Match each piece to its room."
}
];
/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "greedy-vs-sampling": {
  alt: "Left: one arrow always pointing to the tallest bar. Right: several thinner arrows pointing to bars in proportion to height.",
  key: [["Left", "greedy picks the top"], ["Right", "sampling picks by probability"]],
  draw: I => [
   `<path d="M40 230 H260 M340 230 H560" class="thin" fill="none"/>`,
   ...[60, 150, 40, 110].map((h, i) => `<rect x="${60 + i * 48}" y="${230 - h}" width="34" height="${h}" rx="3" class="${h === 150 ? "f-orange" : "f-sky"}"/>`),
   ...[60, 150, 40, 110].map((h, i) => `<rect x="${360 + i * 48}" y="${230 - h}" width="34" height="${h}" rx="3" class="f-orange" style="opacity:${0.35 + h / 250}"/>`),
   I.arrow(125, 40, 125, 72, {accent: true}), I.text(150, 265, "greedy", {size: 13, weight: 600}), I.text(450, 265, "sampling", {size: 13, weight: 600})
  ]},
 "temperature-scaling": {
  alt: "Three bar charts side by side: a sharp one labelled T 0.1, a medium one labelled T 1 and a flat one labelled T 5.",
  key: [["Left to right", "low to high temperature"]],
  draw: I => [
   ...[[[4, 180, 6, 2], "T = 0.1"], [[40, 110, 80, 20], "T = 1"], [[60, 75, 70, 50], "T = 5"]].map(([hs, t], g) => [`<path d="M${30 + g * 190} 220 H${190 + g * 190}" class="thin" fill="none"/>`, ...hs.map((h, i) => `<rect x="${40 + g * 190 + i * 36}" y="${220 - h}" width="28" height="${h}" rx="3" class="${i === 1 ? "f-orange" : "f-sky"}"/>`), I.text(110 + g * 190, 255, t, {size: 14, weight: 600})])
  ]},
 "top-k-top-p": {
  alt: "A row of bars sorted tallest to shortest with a dashed cut line after the third bar; bars after the line are faded.",
  key: [["Kept", "shortlist"], ["Faded", "masked to zero"]],
  draw: I => [
   `<path d="M40 230 H560" class="thin" fill="none"/>`,
   ...[170, 140, 90, 40, 25, 15, 10, 6].map((h, i) => `<rect x="${55 + i * 62}" y="${230 - h}" width="44" height="${h}" rx="3" class="${i < 3 ? "f-orange" : "box-d"}"/>`),
   `<path d="M235 40 V245" class="thin dash" fill="none"/>`, I.tag(140, 270, "shortlist (top-k = 3)", {w: 170})
  ]},
 "stopping-eos": {
  alt: "A row of token chips ending in an orange stop-sign shaped token labelled EOS.",
  key: [["Orange", "end-of-sequence token"]],
  draw: I => [
   ...["Thanks", " for", " asking", "."].map((t, i) => [`<rect x="${30 + i * 110}" y="125" width="100" height="44" rx="8" class="f-sky"/>`, I.text(80 + i * 110, 147, t, {size: 14, weight: 600})]),
   `<path d="M495 115 l25 0 l18 18 l0 25 l-18 18 l-25 0 l-18 -18 l0 -25 z" class="f-orange"/>`, I.text(507, 147, "EOS", {size: 13, weight: 700}),
   I.tag(300, 230, "or max_new_tokens", {w: 170})
  ]},
 "checkpoints-state-dict": {
  alt: "A floppy-disk icon with two labelled slots: model weights and optimizer state.",
  key: [["Slots", "what the checkpoint stores"]],
  draw: I => [
   `<rect x="190" y="40" width="220" height="220" rx="14" class="f-sky"/>`, `<rect x="240" y="40" width="120" height="70" rx="6" class="f-soft"/>`,
   `<rect x="215" y="140" width="170" height="44" rx="6" class="f-orange"/>`, I.text(300, 162, "model weights", {size: 13, weight: 600}),
   `<rect x="215" y="196" width="170" height="44" rx="6" class="box"/>`, I.text(300, 218, "optimizer state", {size: 13, weight: 600})
  ]},
 "loading-gpt2-weights": {
  alt: "Left: boxes labelled wte, c_attn, mlp, ln from OpenAI. Right: matching layer slots in the PyTorch model, joined by arrows; c_attn splits into three arrows for Q, K and V.",
  key: [["Left", "OpenAI checkpoint tensors"], ["Right", "PyTorch layers"]],
  draw: I => [
   ...["wte", "c_attn", "mlp", "ln_f"].map((t, i) => I.box(40, 30 + i * 62, 120, 44, t, {titleY: 27})),
   ...["tok_emb", "W_q", "W_k", "W_v", "ff", "final_norm"].map((t, i) => I.box(420, 15 + i * 46, 140, 36, t, {titleY: 22, size: 13, accent: i >= 1 && i <= 3})),
   I.arrow(165, 52, 415, 33), I.arrow(165, 114, 415, 79, {accent: true}), I.arrow(165, 114, 415, 125, {accent: true}), I.arrow(165, 114, 415, 171, {accent: true}),
   I.arrow(165, 176, 415, 217), I.arrow(165, 238, 415, 263)
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
