window.TEACH = {
h1: "\"Can we run this model on the customer's phone, offline?\" The answer is arithmetic first (memory and bandwidth), then file formats, then packaging.",
lead: "I'd teach Session 8 as <b>a ladder from 'it runs in my notebook' to an offline app on a phone</b>, with the two back-of-envelope formulas (memory and tokens per second) as the tools that decide every step.",
memo: {h4: "The questions to memorize", html: "Does <b>weights + KV cache + overhead</b> fit?<br>What does <b>bandwidth ÷ model bytes</b> say about speed?<br>Which <b>engine</b> and <b>format</b> does the target need?", note: "Do the arithmetic before the deployment."},
meters: ["Reach (where it runs)", "Packaging effort"],
nextLabel: "Next deployment step →",
chips: [["NB", "Notebook"], ["HUB", "Managed platform"], ["VM", "Cloud VM"], ["API", "Backend + engine"], ["QUANT", "Quantise"], ["GGUF", "GGUF on CPU"], ["PHONE", "Phone app"], ["RAG", "Offline RAG"]],
ladder: [
 {name: "Notebook", add: ["NB"], q: 10, c: 5, complaint: "Works in Colab. Nobody else can use it.", why: "No deployment.", fix: "Run generation in a notebook.", cost: "Free.", measure: "None."},
 {name: "Managed platform", add: ["HUB"], q: 25, c: 10, complaint: "Shareable link on Modal/Hugging Face. Little control.", why: "Platform limits.", fix: "Push weights; use the platform's serving.", cost: "Low.", measure: "Latency per request."},
 {name: "Cloud VM", add: ["VM"], q: 40, c: 20, complaint: "Own EC2 box. Setup is fiddly.", why: "You manage everything.", fix: "EC2/GCP/Azure, CPU or GPU; coding agent with the instance key.", cost: "VM hours.", measure: "Tokens/s on the box."},
 {name: "Backend + engine", add: ["API"], q: 55, c: 28, complaint: "FastAPI + vLLM/llama.cpp; streaming works.", why: "Production shape.", fix: "Logic in backend; engine does KV cache, batching, streaming.", cost: "Engineering.", measure: "p95 latency, throughput."},
 {name: "Quantise", add: ["QUANT"], q: 65, c: 32, complaint: "4-bit model is 4× smaller and faster; quality must be checked.", why: "Bandwidth-bound decoding.", fix: "INT8/4-bit; re-run evals.", cost: "Conversion + evals.", measure: "Quality delta, tokens/s."},
 {name: "GGUF on CPU", add: ["GGUF"], q: 74, c: 36, complaint: "Runs on a laptop CPU, no GPU bill.", why: "llama.cpp format.", fix: "Convert safetensors → GGUF.", cost: "Low.", measure: "Tokens/s on CPU."},
 {name: "Phone app", add: ["PHONE"], q: 86, c: 44, complaint: "PocketPal or custom APK, offline, 10–58 tokens/s.", why: "No knowledge of private docs yet.", fix: "Turnkey GGUF or packed APK.", cost: "App work.", measure: "Tokens/s, memory, crashes."},
 {name: "Offline RAG", add: ["RAG"], q: 94, c: 50, complaint: "Answers from documents in airplane mode.", why: "Where you land.", fix: "Pack embeddings + RAG index (~100 MB) into the app.", cost: "Storage + embedding model.", measure: "Grounded answer score offline."}
],
principles: {h2: "Five rules for deploying small models", items: [
 ["Arithmetic first", "Memory = weights + KV cache + 50–100% overhead."],
 ["Speed is usually bandwidth", "tokens/s ≈ bandwidth ÷ model bytes × efficiency for single users."],
 ["Match format to engine", "safetensors → vLLM; GGUF → llama.cpp; ONNX → general runtimes."],
 ["Logic outside the model", "Backend for auth, RAG, prompts, routing, logging."],
 ["Re-evaluate after quantising", "Smaller and faster is useless if quality collapses."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: 125M model on a phone", h2: "Back-of-envelope before building",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Weights</h4><p>125M × 0.5 bytes (4-bit) ≈ 63 MB.</p></div><div class="card"><h4>KV cache</h4><p>2 × 12 layers × 1,024 tokens × 768 dims × 2 bytes ≈ 38 MB.</p></div><div class="card"><h4>Budget</h4><p>(63 + 38) × ~1.75 ≈ 175 MB; plus ~100 MB offline RAG.</p></div><div class="card good"><h4>Speed</h4><p>~40 GB/s ÷ 0.063 GB × 35% ≈ 220 tokens/s theoretical; observed 10–58 (other overheads dominate on phones).</p></div></div>`}],
chooser: {h2: "Where should this model run?", lead: "Tick what's true.", qs: [
 ["offline", "Must work without internet", false], ["many", "Many users at once", false], ["gpu", "You can pay for GPUs", false], ["small", "Model is under ~1B parameters", true], ["private", "Data must never leave the device", false]],
 rec: a => { const c = [], w = [];
  if (a.offline || a.private) { c.push("On-device: GGUF (4-bit)"); w.push("PocketPal for a quick test; custom APK/.dmg/.exe for a product."); }
  if (a.many && a.gpu) { c.push("vLLM on GPU VM"); w.push("Continuous batching and paged KV cache for throughput."); }
  if (a.many && !a.gpu) { c.push("llama.cpp on CPU VMs"); w.push("Works for small models; scale horizontally."); }
  if (!a.offline && !a.many) { c.push("Managed platform"); w.push("Modal or Hugging Face for the fastest start."); }
  if (!a.small) { c.push("Check memory first"); w.push("Bigger models may not fit devices even at 4-bit."); }
  return {chips: c, why: w}; }},
calc: {h2: "Tokens per second: compute vs bandwidth", lead: "Which limit bites first?", fields: [
 {id: "n", label: "Parameters (millions)", min: 50, max: 8000, step: 25, value: 500},
 {id: "b", label: "Bytes per parameter (0.5 = 4-bit, 2 = FP16)", min: 0.5, max: 2, step: 0.5, value: 0.5},
 {id: "f", label: "Hardware compute (TFLOPs)", min: 0.5, max: 300, step: 0.5, value: 2},
 {id: "w", label: "Memory bandwidth (GB/s)", min: 10, max: 3000, step: 10, value: 50}],
 compute: v => { const N = v.n * 1e6, A = v.f * 1e12 / (2 * N), B = v.w * 1e9 / (N * v.b), eff = Math.min(A, B) * 0.35;
  return {rows: [["A · compute-limited", Math.min(1, A / Math.max(A, B)), "", A.toFixed(0) + " tok/s"], ["B · bandwidth-limited", Math.min(1, B / Math.max(A, B)), "o", B.toFixed(0) + " tok/s"]],
   msg: `Effective ≈ min(A, B) × 35% ≈ <b>${eff.toFixed(0)} tokens/s</b>. The limit here is <b>${A < B ? "compute" : "memory bandwidth"}</b>${A < B ? "." : ": quantising further (fewer bytes per parameter) helps most."}`}; }},
debug: {h2: "When deployment goes wrong", rows: [
 ["App crashes on load", "Out of memory", "Smaller model or lower-bit quantisation; check KV cache size"],
 ["Very slow on phone", "Bandwidth-bound, FP16 weights", "4-bit GGUF; shorter context"],
 ["Special tokens in output", "Tokenizer or chat-template mismatch", "Use the training tokenizer and template in the runtime"],
 ["llama.cpp won't load model", "Still in safetensors", "Convert to GGUF"],
 ["Can't SSH to EC2 instance", "Instance stuck or network hiccup", "Reboot from console; check security group and key"],
 ["Instance froze under agents", "RAM maxed by parallel processes", "Limit parallelism; bigger instance"],
 ["Quality dropped after quantising", "Too aggressive quantisation", "Try INT8 or a better 4-bit method; re-run evals"]]},
roles: [
 {own: ["Serving APIs", "Model conversion and quantisation", "Device packaging"], ask: ["\"How would you serve a small model cheaply?\"", "\"vLLM vs llama.cpp?\""], build: ["A FastAPI + llama.cpp service and a phone build with offline RAG"], deep: "Ladder, calculator, debug table."},
 {own: ["Cloud vs device decisions", "Cost and privacy trade-offs"], ask: ["\"Self-host or use an API?\"", "\"Can this run on-device?\""], build: ["A sizing sheet: memory, tokens/s, cost per 1k tokens per option"], deep: "Worked example, chooser."},
 {own: ["GPU capacity planning", "Inference engines in production"], ask: ["\"How many GPUs for 100 requests/s?\""], build: ["A load test of vLLM vs llama.cpp on the same model"], deep: "Speed formulas, stack steps."}
],
beyond: {h2: "What I'd add", items: [
 ["Measure, don't guess", "Benchmark tokens/s and time to first token on the real device."],
 ["Prefill vs decode", "Long prompts are compute-bound prefill; generation is bandwidth-bound decode (Lesson 7)."],
 ["Battery and heat", "Phones throttle; test sustained use."],
 ["Model updates", "Plan how a new GGUF reaches installed apps."],
 ["Security", "On-device models and RAG data can be extracted; don't ship secrets."]
]},
script: {h2: "45 minutes: \"Design an offline assistant for field engineers' phones.\"", lead: "An edge-deployment interview built on Session 8.", tl: [
 ["0–5", "Clarify", "Devices, offline needs, documents, languages, privacy, update frequency."],
 ["5–15", "Size it", "Weights at 4-bit, KV cache for the context, overhead; RAG index size; pick model size."],
 ["15–22", "Speed", "Bandwidth ÷ model bytes; target tokens/s; prompt length limits."],
 ["22–32", "Package", "GGUF + llama.cpp in a custom APK with tokenizer, embedder, offline RAG."],
 ["32–40", "Quality", "Evals before/after quantisation; grounded answers and refusals offline."],
 ["40–45", "Operate", "Update channel for models and indexes; crash and performance telemetry when online."]],
 good: ["\"Weights plus KV cache plus overhead.\"", "\"Decoding is bandwidth-bound, so quantise.\"", "\"GGUF for llama.cpp on device.\"", "\"Offline RAG index in the app.\"", "\"Re-evaluate after quantising.\""],
 bad: ["\"Just put the model on the phone.\"", "Ignoring KV cache memory.", "Assuming GPU speeds on phones.", "No evals after quantisation.", "No update plan."]},
homework: {h2: "This week: ship a small model three ways", weeks: [
 ["Day 1 · Size", "Compute memory and tokens/s for your model at FP16 and 4-bit."],
 ["Day 2 · Cloud", "FastAPI + llama.cpp on a free CPU VM; measure tokens/s."],
 ["Day 3 · Phone", "Convert to GGUF; run in PocketPal; measure."],
 ["Day 4 · Offline RAG", "Add a small offline RAG index; record a 2-minute demo."]],
 show: ["Sizing sheet.", "Measured vs estimated speed.", "Demo video."],
 why: "Edge and self-hosting questions are rising in Architect and Infra interviews; real numbers stand out."},
drills: {h2: "Scenario questions", practise: ["Do the arithmetic.", "Pick the engine and format.", "Name the packaging."], items: [
 ["A 1B model at FP16 on a 4 GB phone?", "2 GB weights + KV + overhead is tight; use 4-bit (~0.5 GB)."],
 ["Generation is slow on a laptop.", "Bandwidth-bound: quantise; shorter context."],
 ["You need many concurrent users on GPUs.", "vLLM with continuous batching."],
 ["llama.cpp rejects your model file.", "Convert safetensors to GGUF."],
 ["Output shows <|im_start|> tokens.", "Chat template / tokenizer mismatch."],
 ["Data must never leave the device.", "On-device model + offline RAG in a custom app."],
 ["Estimate FLOPs per token for 500M params.", "About 1 GFLOP (2 × 500M)."]]},
capstone: {h2: "Lesson 08 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Sizing sheet.</li><li>Cloud endpoint.</li><li>Phone GGUF + custom APK.</li><li>Offline RAG + demo video.</li></ol></div><div class="card good"><h4>Revise</h4><p><a href="../07-Inference-Engineering/index.html">Lesson 07: inference engineering</a> explains why the speed numbers come out the way they do.</p></div></div>`}
};
