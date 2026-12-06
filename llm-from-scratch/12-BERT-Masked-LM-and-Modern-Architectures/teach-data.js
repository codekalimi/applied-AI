window.TEACH = {
h1: "\"Our 8B model fits on the GPU, but it runs out of memory at 20 users.\" The weights aren't the problem; the KV cache is. Modern architecture is mostly about that sentence.",
lead: "I'd teach this closing lesson as <b>a ladder from GPT-2 to a modern serving-friendly LLM</b>: every upgrade exists because of a specific memory, speed or quality limit you can calculate.",
memo: {h4: "The three numbers to estimate", html: "Weights = params × bytes<br>KV cache = 2 × L × KV heads × d_h × tokens × batch × bytes<br>Attention work ∝ n²", note: "Weights, cache, context."},
meters: ["Capability per GPU", "Complexity"],
nextLabel: "Next upgrade →",
chips: [["MLM", "Encoder (MLM)"], ["GPT2", "GPT-2 decoder"], ["ROPE", "RoPE"], ["FLASH", "FlashAttention"], ["KV", "KV cache"], ["GQA", "GQA"], ["MOE", "MoE"], ["QUANT", "Quantisation"]],
ladder: [
 {name: "Encoder (MLM)", add: ["MLM"], q: 15, c: 8, complaint: "Great embeddings and classifiers, can't chat.", why: "Bidirectional, fill-in training.", fix: "BERT / DistilBERT.", cost: "Small.", measure: "Classification F1."},
 {name: "GPT-2 decoder", add: ["GPT2"], q: 30, c: 12, complaint: "Generates, but 1,024-token limit and slow decoding.", why: "Learned positions; recomputes every step.", fix: "Causal LM.", cost: "Medium.", measure: "Tokens/s."},
 {name: "RoPE", add: ["ROPE"], q: 42, c: 16, complaint: "Longer contexts possible, but attention memory explodes.", why: "n² score matrix.", fix: "Rotary positions.", cost: "None.", measure: "Quality at long context."},
 {name: "FlashAttention", add: ["FLASH"], q: 54, c: 20, complaint: "Long prompts fit; decoding still slow.", why: "Recomputing past tokens.", fix: "Tiled exact attention.", cost: "Kernel support.", measure: "Prefill time, memory."},
 {name: "KV cache", add: ["KV"], q: 68, c: 24, complaint: "Fast decoding; memory fills with cache at scale.", why: "Cache grows with tokens × users.", fix: "Store past K, V.", cost: "GPU memory.", measure: "Cache GB per user."},
 {name: "GQA", add: ["GQA"], q: 80, c: 28, complaint: "4–8× more users per GPU.", why: "K/V shared across heads.", fix: "Grouped-query attention.", cost: "Tiny quality cost.", measure: "Concurrent users."},
 {name: "MoE", add: ["MOE"], q: 88, c: 38, complaint: "Big-model quality at small-model compute.", why: "Sparse expert routing.", fix: "Router + experts.", cost: "Memory, routing complexity.", measure: "Quality per FLOP."},
 {name: "Quantisation", add: ["QUANT"], q: 96, c: 42, complaint: "Fits on cheaper GPUs or laptops.", why: "Where you land.", fix: "BF16 → INT8/INT4.", cost: "Some quality, needs evals.", measure: "Quality delta, GB saved."}
],
principles: {h2: "Five rules for modern LLM architecture", items: [
 ["Encoders for understanding, decoders for generating", "Pick by task and cost."],
 ["Context is a cost, not a free feature", "n² attention and linear KV growth."],
 ["Serving memory = weights + KV cache", "Estimate both before choosing hardware."],
 ["GQA is the default", "Near-MHA quality, a fraction of the cache."],
 ["Total ≠ active parameters", "MoE memory follows total, speed follows active."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: why 20 users break an 8B model", h2: "Do the arithmetic",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Weights</h4><p>8B × 2 bytes (BF16) ≈ 16 GB. Fits a 24 GB GPU with ~8 GB to spare.</p></div><div class="card"><h4>KV cache per user</h4><p>Llama 3 8B: 2 × 32 × 8 × 128 × 2 bytes ≈ 128 KB per token. At 8k tokens ≈ 1 GB per user.</p></div><div class="card"><h4>20 users</h4><p>~20 GB of cache + 16 GB weights = 36 GB: out of memory on 24 GB.</p></div><div class="card good"><h4>Fixes</h4><p>Shorter max context, INT8 KV cache, paged attention (vLLM), a bigger GPU, or INT4 weights (~4 GB) to free room for cache.</p></div></div>`}],
chooser: {h2: "Which model family for this job?", lead: "Tick what's true.", qs: [
 ["cls", "Classification, search embeddings or reranking", true], ["gen", "Open-ended generation or chat", false], ["long", "Long documents (32k+ tokens)", false], ["users", "Many concurrent users on limited GPUs", false], ["laptop", "Must run on a laptop or small GPU", false]],
 rec: a => { const c = [], w = [];
  if (a.cls) { c.push("Encoder (BERT/ModernBERT-style)"); w.push("Cheap and strong for understanding tasks."); }
  if (a.gen) { c.push("Decoder with GQA + RoPE"); w.push("The modern default for generation."); }
  if (a.long) { c.push("RoPE + FlashAttention, or RAG"); w.push("Long context costs memory; retrieval may be cheaper."); }
  if (a.users) { c.push("GQA model + paged KV cache"); w.push("Serving capacity is mostly KV-cache memory."); }
  if (a.laptop) { c.push("Small model in INT4 (GGUF)"); w.push("Run via Ollama or llama.cpp; check quality with evals."); }
  if (!c.length) { c.push("Start with a small decoder"); w.push("Then scale by measured needs."); }
  return {chips: c, why: w}; }},
calc: {h2: "Serving memory estimate", lead: "Weights plus KV cache for one GPU.", fields: [
 {id: "p", label: "Parameters (billions)", min: 0.1, max: 405, step: 0.1, value: 8},
 {id: "wb", label: "Weight bytes (2 BF16, 1 INT8, 0.5 INT4)", min: 0.5, max: 2, step: 0.5, value: 2},
 {id: "kvpt", label: "KV cache KB per token (Llama 3 8B ≈ 128)", min: 4, max: 2048, step: 4, value: 128},
 {id: "t", label: "Tokens per user", min: 256, max: 131072, step: 256, value: 8192},
 {id: "u", label: "Concurrent users", min: 1, max: 256, step: 1, value: 20}],
 compute: v => { const w = v.p * v.wb, kv = v.kvpt * 1024 * v.t * v.u / 1024 ** 3, tot = w + kv;
  return {rows: [["Weights", Math.min(1, w / 160), "", w.toFixed(1) + " GB"], ["KV cache", Math.min(1, kv / 160), kv > w ? "o" : "", kv.toFixed(1) + " GB"]],
   msg: `Total ≈ <b>${tot.toFixed(1)} GB</b>. ${tot > 80 ? "More than one 80 GB GPU: quantise, shorten context, or shard." : tot > 24 ? "Needs a 40–80 GB GPU." : "Fits a 24 GB GPU."}`}; }},
debug: {h2: "Modern-model problems", rows: [
 ["OOM as users grow", "KV cache", "GQA model, paged attention, shorter context, INT8 KV"],
 ["Long prompts very slow", "Quadratic prefill", "FlashAttention, chunked prefill"],
 ["Quality drops past training length", "Positions beyond what RoPE saw", "RoPE scaling (YaRN) + fine-tune, or RAG"],
 ["INT4 model fails at maths", "Quantisation hurts reasoning", "INT8 or BF16 for reasoning-heavy tasks"],
 ["MoE model slower than expected", "All experts loaded; routing overhead", "Expert parallelism, enough memory"],
 ["Encoder generates nonsense", "MLM models aren't generators", "Use a decoder for generation"]]},
roles: [
 {own: ["Choosing models for features"], ask: ["\"BERT or an LLM for this classifier?\""], build: ["An encoder vs decoder comparison on your task"], deep: "MLM, chooser."},
 {own: ["Capacity and cost planning"], ask: ["\"How many users per GPU for this model?\""], build: ["A weights + KV cache sizing sheet"], deep: "KV, GQA, precision, calculator."},
 {own: ["Inference optimisation"], ask: ["\"Explain KV cache, GQA and FlashAttention.\""], build: ["Benchmark a model with and without KV cache"], deep: "Cost, KV, MoE sections."}
],
beyond: {h2: "What I'd add", items: [
 ["Convert GPT-2 to Llama", "Raschka's bonus notebooks swap in RoPE, RMSNorm, SwiGLU and GQA step by step."],
 ["Multi-head latent attention", "DeepSeek compresses K/V into a small latent vector."],
 ["State-space models", "Mamba-style layers with linear-time sequence processing."],
 ["Speculative decoding", "Draft-and-verify for faster generation (Course 6)."],
 ["ModernBERT", "A 2024 encoder with RoPE and long context for retrieval and classification."]
]},
script: {h2: "45 minutes: \"How would you serve a 70B model to 100 users?\"", lead: "Infra/architect round built on this lesson.", tl: [
 ["0–5", "Clarify", "Context length, latency targets, traffic, quality needs."],
 ["5–12", "Weights", "70B × 2 bytes = 140 GB → multi-GPU or INT8/INT4."],
 ["12–22", "KV cache", "Per-token size with GQA; × tokens × users."],
 ["22–30", "Attention", "FlashAttention, chunked prefill, max context policy."],
 ["30–38", "Alternatives", "Smaller model + RAG, MoE, distillation."],
 ["38–45", "Verify", "Benchmark tokens/s and memory; evals after quantisation."]],
 good: ["\"Serving memory is weights plus KV cache.\"", "\"GQA cuts the cache by query heads ÷ KV heads.\"", "\"Attention cost is quadratic in context.\"", "\"MoE memory follows total parameters.\""],
 bad: ["\"Bigger context is free.\"", "Forgetting the KV cache in sizing.", "Treating BERT as a chatbot.", "Quantising without evals."]},
homework: {h2: "This week: connect the course to today's models", weeks: [
 ["Day 1 · MLM", "Run a fill-mask pipeline with BERT on five sentences."],
 ["Day 2 · KV cache", "Add a KV cache to your generate(); measure speed-up."],
 ["Day 3 · Sizing", "Compute weights + KV cache for three models you might use."],
 ["Day 4 · Recap", "Draw the full pipeline from text to answer, with lesson numbers."]],
 show: ["Fill-mask outputs.", "KV cache speed-up numbers.", "Sizing table."],
 why: "These are the questions infra and architect interviews ask after 'explain attention'."},
drills: {h2: "Quick questions", practise: ["Encoder or decoder?", "Memory?", "Why?"], items: [
 ["70B in INT4: weight memory?", "≈ 35 GB."],
 ["KV cache per token, Llama 3 8B, BF16?", "2 × 32 × 8 × 128 × 2 ≈ 128 KB."],
 ["Context 4k → 16k: attention work?", "16× (n²)."],
 ["Mixtral 8x7B active parameters?", "≈ 13B of ≈ 47B."],
 ["BERT masks what share of tokens?", "≈ 15%."]]},
capstone: {h2: "Course capstone", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Your GPT-2 from Lesson 07 with a KV cache.</li><li>The spam classifier (L10) and instruction model (L11).</li><li>A one-page write-up: how your model differs from Llama 3, with a memory estimate.</li></ol></div><div class="card good"><h4>You're done</h4><p>Back to the <a href="../index.html">course index</a>, or continue with Course 6 (small language models) and Course 7 (AI Skills Gap) for serving and infrastructure.</p></div></div>`}
};
