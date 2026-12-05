window.CONCEPTS = [
{
 id: "model-formats", emoji: "📦", name: "Model formats and engines",
 lead: "The same trained weights can be stored in different formats, each read by a particular inference engine: safetensors for vLLM, GGUF for llama.cpp, ONNX for general runtimes.",
 analogy: {emoji: "🎞️", title: "a film and its players", paras: [
  "The story is the same, but a cinema projector, a laptop player and a TV app each want the film in their own file format."],
  punch: "Same story, different player."},
 why: {compare: {head: ["Engine", "Format", "Where"], rows: [["vLLM", "safetensors", "GPU servers"], ["llama.cpp", "GGUF", "CPU, laptops, phones"], ["ONNX Runtime", "ONNX", "Cross-platform apps"]]}},
 steps: ["Choose the target hardware.", "Pick the engine for it.", "Convert weights to its format (and quantise if on-device).", "Ship tokenizer files and config with the weights.", "Test output matches the original."],
 uses: [{t: "Phone", rows: [["Path", "safetensors → 4-bit GGUF → PocketPal / APK"]]}],
 tools: "llama.cpp convert scripts, Hugging Face Optimum (ONNX), vLLM.",
 helps: ["Running one model everywhere"],
 hurts: ["Tokenizer or template mismatches after conversion"],
 oneliner: "The model is the weights and the engine runs them: I keep safetensors for vLLM on GPUs, convert to quantised GGUF for llama.cpp on CPUs and phones, and use ONNX for general runtimes.",
 hook: "Same story, different player."
},
{
 id: "memory-sizing", emoji: "🧮", name: "Memory sizing for inference",
 lead: "Inference memory = weights (parameters × bytes) + KV cache (2 × layers × tokens × heads × head dim × bytes) + 50–100% overhead.",
 analogy: {emoji: "🧳", title: "packing a suitcase for a trip", paras: [
  "Clothes you always need (weights), extra for each day of the trip (KV cache grows with context length), and some empty space so the zip closes (overhead)."],
  punch: "Clothes, days, and room to zip."},
 why: {compare: {head: ["Model", "FP16 weights", "4-bit weights"], rows: [["125M", "250 MB", "~63 MB"], ["500M", "1 GB", "~250 MB"], ["2B", "4 GB", "~1 GB"]]}},
 steps: ["Weights = params × bytes per param.", "KV cache = 2·L·T·H·D·bytes.", "Add 50–100% overhead.", "Compare with device RAM.", "Shrink with quantisation or shorter context if needed."],
 uses: [{t: "Rule of thumb", rows: [["Weights + KV", "~300 MB"], ["Budget", "~1 GB"]]}],
 tools: "A spreadsheet, the model config (layers, heads, dims).",
 helps: ["Knowing if a model fits before building"],
 hurts: ["Forgetting KV cache grows with context and batch size"],
 oneliner: "I size inference memory as weights (params × bytes) plus KV cache (2·L·T·H·D·bytes) plus 50–100% overhead, then quantise or shorten context until it fits.",
 hook: "Clothes, days, and room to zip."
},
{
 id: "tokens-per-second", emoji: "⏱️", name: "Estimating tokens per second",
 lead: "Generation speed is limited by compute (hardware FLOPs ÷ 2N per token) or by memory bandwidth (bandwidth ÷ model bytes per token), whichever is lower, times a real-world efficiency of about 30–40%.",
 analogy: {emoji: "🏭", title: "a factory and its delivery road", paras: [
  "Machines can make 1,000 units an hour, but the road brings material for only 100. Output is 100. Smaller material (quantisation) gets more through the same road."],
  punch: "The narrowest road sets the speed."},
 why: {paras: ["Single-user decoding reads every weight for every token, so it's usually bandwidth-bound. That's why 4-bit models generate much faster than FP16 ones on the same device."]},
 steps: ["A = FLOPs/s ÷ (2 × params).", "B = bandwidth (GB/s) ÷ model size (GB).", "Speed ≈ min(A, B) × ~0.35.", "If B is the limit, quantise.", "Measure on the real device."],
 uses: [{t: "Class phones", rows: [["125M GGUF", "10–58 tokens/s observed"]]}],
 tools: "Spec sheets, llama.cpp benchmarks.",
 helps: ["Choosing model size and quantisation"],
 hurts: ["Ignoring prefill cost on long prompts"],
 oneliner: "I estimate tokens/s as the minimum of compute (FLOPs ÷ 2N) and bandwidth (GB/s ÷ model GB) times realistic efficiency; decoding is usually bandwidth-bound, so quantisation speeds it up.",
 hook: "The narrowest road sets the speed."
},
{
 id: "serving-stack", emoji: "🧱", name: "The serving stack",
 lead: "Frontend → backend server (auth, RAG, prompts, routing, logging) → inference engine (tokenise, KV cache, batching, generate, stream) → model files.",
 analogy: {emoji: "🍽️", title: "a restaurant", paras: [
  "The dining room (frontend) takes orders; the manager (backend) checks the bill, rules and special requests; the kitchen (engine) cooks efficiently in batches; the pantry (model files) holds ingredients."],
  punch: "Dining room, manager, kitchen, pantry."},
 why: {paras: ["Keeping business logic out of the engine lets you swap models or engines without rewriting the product, and lets the engine focus on throughput."]},
 steps: ["Frontend sends a request.", "Backend authenticates, retrieves context, builds the prompt.", "Engine batches, uses KV cache, generates.", "Tokens stream back to the user.", "Backend logs and meters usage."],
 uses: [{t: "Course demo", rows: [["Backend", "FastAPI"], ["Engine", "llama.cpp on CPU EC2"]]}],
 tools: "FastAPI, Express, vLLM, llama.cpp, SSE streaming.",
 helps: ["Swappable models, clean responsibilities"],
 hurts: ["Putting prompt logic inside engine configs"],
 oneliner: "I separate a backend for auth, RAG, prompts and routing from an inference engine that handles KV cache, batching and streaming, so models and engines can be swapped independently.",
 hook: "Dining room, manager, kitchen, pantry."
},
{
 id: "on-device-deployment", emoji: "📱", name: "On-device deployment",
 lead: "Run a small, usually 4-bit model fully offline on phones or laptops, either in a turnkey app (load a GGUF in PocketPal) or a custom app that packs model, tokenizer, embeddings and an offline RAG index.",
 analogy: {emoji: "🍱", title: "a packed tiffin", paras: [
  "No kitchen needed at the destination, but everything must fit in the box and survive the trip."],
  punch: "Everything in the box."},
 why: {compare: {head: ["Option", "Effort", "Control"], rows: [["Turnkey (PocketPal)", "Minimal", "Low"], ["Custom APK", "High", "Full (UI, RAG, prompts)"], ["Laptop .dmg/.exe", "Medium", "Full"]]}},
 steps: ["Quantise to 4-bit GGUF.", "Test in a turnkey app.", "Build a custom app with tokenizer + RAG index.", "Test in airplane mode.", "Measure tokens/s, memory, crashes."],
 uses: [{t: "Capstone", rows: [["Models", "125M, 500M, Gemma 2B"], ["Variants", "With and without offline RAG"]]}],
 tools: "llama.cpp, PocketPal, Android Studio, Google AI Edge.",
 helps: ["Privacy, offline use, zero serving cost"],
 hurts: ["Larger models; frequent model updates"],
 oneliner: "For on-device use I ship a 4-bit GGUF through llama.cpp, testing first in a turnkey app and then in a custom app with tokenizer and offline RAG, checked in airplane mode.",
 hook: "Everything in the box."
},
{
 id: "intent-routing-slm", emoji: "🚦", name: "SLM as an intent router",
 lead: "Put a small, cheap model in front: it handles simple requests itself and routes complex ones to a large model, saving expensive tokens.",
 analogy: {emoji: "🏢", title: "a building's reception desk", paras: [
  "Reception answers \"which floor is HR on?\" instantly and sends only real issues upstairs to the specialists."],
  punch: "Reception first, specialists when needed."},
 why: {paras: ["Many requests are easy. A small model on cheap hardware (or on device) answers them fast, while hard reasoning goes to an expensive LLM."]},
 steps: ["Classify intent with the SLM.", "Answer simple intents locally.", "Route complex ones to a large model.", "Log routing decisions.", "Evaluate routing accuracy and cost saved."],
 uses: [{t: "Coding assistant", rows: [["Simple", "\"Which folder has X?\" → SLM"], ["Complex", "Refactor → frontier model"]]}],
 tools: "Fine-tuned SLM classifier, LLM gateway.",
 helps: ["Cost and latency"],
 hurts: ["Misrouting hard requests to the small model"],
 oneliner: "I use a small model as an intent router that answers simple requests itself and escalates complex ones to a large model, measuring routing accuracy and cost saved.",
 hook: "Reception first, specialists when needed."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "model-formats": {
  alt: "One weights box in the middle with arrows to three players: vLLM (safetensors), llama.cpp (GGUF), ONNX Runtime (ONNX).",
  key: [["Centre box", "trained weights"], ["Three boxes", "engines and their formats"]],
  draw: I => [
   I.box(220, 20, 160, 60, "weights", {accent: true}),
   ...[["vLLM", "safetensors"], ["llama.cpp", "GGUF"], ["ONNX RT", "ONNX"]].map(([e, f], i) => [I.arrow(300, 84, 100 + i * 200, 140), I.box(30 + i * 200, 145, 140, 70, e, {titleY: 28}), I.text(100 + i * 200, 195, f, {size: 13})]),
   I.tag(300, 262, "same story, different player", {w: 220})
  ]},
 "memory-sizing": {
  alt: "A suitcase split into three sections: weights (largest), KV cache, and empty space labelled overhead.",
  key: [["Biggest section", "weights"], ["Middle", "KV cache"], ["Empty space", "overhead"]],
  draw: I => [
   I.box(90, 50, 420, 190, null), `<rect x="245" y="30" width="110" height="24" rx="8" class="box"/>`,
   `<rect x="100" y="60" width="200" height="170" rx="8" class="f-sky"/>`, I.text(200, 145, "weights", {size: 15, weight: 600}),
   `<rect x="305" y="60" width="100" height="170" rx="8" class="f-orange"/>`, I.text(355, 145, "KV cache", {size: 13, weight: 600}),
   I.text(455, 145, "spare", {size: 13}),
   I.tag(300, 270, "clothes, days, room to zip", {w: 210})
  ]},
 "tokens-per-second": {
  alt: "A factory with fast machines on the right connected by a narrow road to a warehouse on the left; a bottleneck sign on the road.",
  key: [["Narrow road", "memory bandwidth"], ["Machines", "compute"], ["Small boxes", "quantised weights"]],
  draw: I => [
   I.box(20, 90, 140, 110, "memory"), I.stack(60, 170, 3, {w: 40, h: 30}),
   `<path d="M160 145 H420" class="thick" fill="none"/>`, I.tag(290, 120, "bandwidth", {w: 110}),
   I.box(420, 70, 160, 150, "compute", {accent: true}), I.text(500, 160, "⚙️⚙️", {size: 26}),
   I.tag(300, 262, "narrowest road sets the speed", {w: 230})
  ]},
 "serving-stack": {
  alt: "Four stacked layers: frontend, backend, inference engine, model files, with a request arrow going down and tokens streaming up.",
  key: [["Layers", "frontend, backend, engine, files"], ["Up arrow", "streamed tokens"]],
  draw: I => [
   ...[["frontend", false], ["backend: auth, RAG, prompts", false], ["engine: KV cache, batching", true], ["model files", false]].map(([t, a], i) => [I.box(150, 20 + i * 66, 300, 52, t, {titleY: 30, accent: a})]),
   I.arrow(120, 40, 120, 250), I.arrow(480, 250, 480, 40, {accent: true}),
   I.text(80, 150, "request", {size: 12}), I.text(530, 150, "tokens", {size: 12})
  ]},
 "on-device-deployment": {
  alt: "A phone in airplane mode containing a tiffin box with compartments: model, tokenizer, RAG index.",
  key: [["Tiffin compartments", "model, tokenizer, RAG index"], ["Plane icon", "works offline"]],
  draw: I => [
   I.box(200, 20, 200, 260, null), I.text(300, 50, "✈️ offline", {size: 15, weight: 600}),
   ...[["model (4-bit)", true], ["tokenizer", false], ["RAG index", false]].map(([t, a], i) => [I.box(225, 75 + i * 62, 150, 50, null, {accent: a}), I.text(300, 100 + i * 62, t, {size: 13})]),
   I.tag(500, 140, "10–58 tok/s", {w: 110})
  ]},
 "intent-routing-slm": {
  alt: "Requests arrive at a small reception desk (SLM); easy ones get answered there with a tick, hard ones go up an arrow to a big building (LLM).",
  key: [["Reception", "small model"], ["Building", "large model"]],
  draw: I => [
   I.stack(20, 170, 3, {w: 40, h: 40}),
   I.box(120, 140, 140, 70, "SLM desk"), I.arrow(80, 160, 116, 170),
   I.tick(190, 240), I.text(240, 245, "easy", {size: 13}),
   I.arrow(264, 160, 400, 90, {accent: true, label: "hard", lx: 330, ly: 105}),
   I.box(400, 30, 170, 130, "big LLM", {accent: true}),
   I.tag(450, 230, "reception first", {w: 140})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
