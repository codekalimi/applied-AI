window.NOTES = {
brand: "Lesson 08 · Deployment",
footer: "A visual explanation of Session 8 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat), the final live session on deploying small models to the cloud, laptops and phones, plus the capstone brief. Written from the session transcript and chat.",
hero: {
 h1: "A trained model is just a folder of weights. Deployment is choosing where it runs, in what file format, with which inference engine, and checking it fits in memory and runs fast enough.",
 lead: "Session 8 maps the options. <b>Where</b>: managed platforms (Modal, Hugging Face), cloud VMs (AWS EC2, Azure, GCP; CPU or GPU), laptops and phones. <b>Format</b>: <b>safetensors</b> for vLLM, <b>GGUF</b> for llama.cpp, <b>ONNX</b> for general runtimes. <b>Engine and server</b>: tokenisation, KV-cache management, continuous batching, generation and streaming behind a FastAPI backend. <b>Sizing</b>: memory = weights + KV cache + overhead; speed = the slower of compute-limited and memory-bandwidth-limited tokens per second. Then a live EC2 deployment driven by a coding agent, phones running a 125M model offline at 10–58 tokens/s, and the capstone.",
 three: "Pick a target (cloud VM, laptop, phone), convert weights to the format its engine wants (safetensors for vLLM, GGUF for llama.cpp, ONNX elsewhere), and usually quantise to 4-bit on devices. Size memory as parameters × bytes plus KV cache plus a generous overhead, and estimate speed as the minimum of hardware FLOPs ÷ 2N and memory bandwidth ÷ model size. Put business logic in a backend server and let the inference engine handle batching, caching and streaming.",
 stations: [["where", "Where to deploy", "Managed, VM, device"], ["formats", "File formats + engines", "safetensors, GGUF, ONNX", 1], ["stack", "The serving stack", "Frontend → backend → engine"], ["memory", "Memory sizing", "Weights + KV cache + overhead", 1], ["speed", "Tokens per second", "Compute vs bandwidth", 1], ["phone", "Phones and laptops", "Turnkey vs custom app"], ["ec2", "Live: EC2 with an agent", "Deploy by instruction"], ["capstone", "Capstone + lessons", "What to build next"]]
},
sections: [
{id: "where", nav: "Where", part: "Deployment options", h2: "From one-click platforms to your own VM to a phone in airplane mode",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Managed platforms</b>: Modal, Hugging Face. Fastest; the course deployed earlier models here (the instructor moved from Hugging Face to Modal).</li><li><b>Cloud virtual machines</b>: AWS EC2, Azure VMs, GCP Compute Engine. With a dedicated GPU, or <b>CPU only</b> if the model is small enough.</li><li><b>Laptop</b>: fully offline app (macOS .dmg, Windows .exe).</li><li><b>Phone</b>: fully offline, turnkey app or your own APK.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: where to run a food business</h4><p>A food court stall (managed platform: quick to start, less control), your own rented kitchen (cloud VM: full control, you manage it), or a tiffin you pack for someone to eat anywhere (on-device: no kitchen needed at all, but it must be small).</p></div>
 <div class="card"><h4>Real costs</h4><p>The instructor's own always-on EC2 machine for agentic work costs about $600–800 a month, and he upgraded storage several times because agents filled working directories. Hundreds of parallel sub-agents once maxed out RAM and froze the instance.</p></div>
 </div></div>`},
{id: "formats", nav: "Formats + engines", part: "File formats and inference engines", h2: "The model is the weights; the engine runs the forward pass; each engine wants a format",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Engine</th><th>Format</th><th>Best for</th><th>Notes</th></tr></thead><tbody>
 <tr><td data-l="Engine"><b>vLLM</b></td><td data-l="Format">safetensors (as trained) + config.json + tokenizer files</td><td data-l="Best for">GPU serving, many users</td><td data-l="Notes">No conversion; continuous batching, paged KV cache</td></tr>
 <tr><td data-l="Engine"><b>llama.cpp</b></td><td data-l="Format">GGUF (convert from safetensors)</td><td data-l="Best for">CPU and devices, small models</td><td data-l="Notes">Usually 4-bit quantised; powers phone apps like PocketPal</td></tr>
 <tr><td data-l="Engine"><b>ONNX Runtime</b></td><td data-l="Format">ONNX (convert)</td><td data-l="Best for">General-purpose, cross-platform apps</td><td data-l="Notes">Not specific to language models</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Inference engine ≠ model</h4><p>Weights are just numbers. The engine tokenises input, runs the forward pass, manages the KV cache, batches requests and streams tokens back.</p></div>
 <div class="analogy"><h4>Analogy: a film and its player</h4><p>The film (weights) is the same story, but a cinema projector (vLLM), a laptop player (llama.cpp) and a TV app (ONNX) each want it in their own file format.</p></div></div>`},
{id: "stack", nav: "Serving stack", part: "The serving stack", h2: "Frontend → backend (your logic) → inference engine (tokens) → model files",
 html: `<div class="two"><div data-w="stacksteps"></div>
 <div><div class="card"><h4>Why a backend server?</h4><p>Lots of logic sits outside the model: authentication, RAG retrieval, prompt templates, routing, logging, rate limits. FastAPI or Node/Express handle that and call the engine.</p></div>
 <div class="card"><h4>Intent routing with an SLM</h4><p>An idea from Q&amp;A: a small model as an intent-check layer that answers simple questions itself and routes hard ones to a big LLM, so you don't waste expensive tokens on "which folder is this in?".</p></div>
 <div class="card"><h4>Streaming</h4><p>Send each token to the user as it's generated instead of waiting for the full answer; the response feels much faster.</p></div></div></div>`},
{id: "memory", nav: "Memory", part: "How much memory does it need?", h2: "Weights + KV cache + overhead; budget roughly 1 GB if weights and cache come to about 300 MB",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Weights</b> = parameters × bytes per parameter. 125M at FP16 (2 bytes) = 250 MB; at 4-bit (0.5 bytes) ≈ 63 MB.</li><li><b>KV cache</b> = 2 × L × T × H × D × bytes. 2 for keys and values, L layers, T tokens in context, H attention heads, D dimensions per head.</li><li><b>Overhead</b>: another 50–100% of weights + cache, plus temporary files. Never plan to use 100% of memory.</li><li>Training needs much more (activations, gradients, optimizer state); this is inference sizing.</li></ul>
 <div class="card"><h4>RAG storage on device</h4><p>An offline RAG index needs vectors × dimensions × bytes plus 20–30 MB overhead; the course example came to about 100 MB.</p></div>
 </div><div data-w="sizer"></div></div>`},
{id: "speed", nav: "Speed", part: "How fast will it generate?", h2: "Tokens per second is the smaller of two limits, times a realistic efficiency",
 html: `<div class="two"><div>
 <div class="card"><h4>A · compute-limited</h4><p>Each token needs about <b>2 × N</b> floating-point operations (one multiply and one add per weight). Tokens/s = hardware FLOPs per second ÷ (2N).</p></div>
 <div class="card"><h4>B · memory-bandwidth-limited</h4><p>Every token reads all weights from memory. Tokens/s = bandwidth (GB/s) ÷ model size (GB). A 125M FP16 model is 0.25 GB per token.</p></div>
 <div class="card good"><h4>Effective</h4><p>tokens/s ≈ min(A, B) × efficiency (real-world 30–40% of theory). For single-user generation, B is usually the limit, which is why quantisation (smaller model in bytes) speeds things up.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a factory with a slow delivery road</h4><p>Your machines (compute) can make 1,000 units an hour, but the road (memory bandwidth) brings raw material for only 100. Output is 100. Shrinking the material (quantisation) gets more through the same road.</p></div>
 <div class="card"><h4>Real numbers from the class</h4><p>The 125M model in GGUF on students' phones ran at about <b>10–20 tokens/s</b>, one phone reaching <b>58 tokens/s</b>. Answers were still weak (models trained for about one epoch), but speed was fine.</p></div>
 </div></div>`},
{id: "phone", nav: "Phones + laptops", part: "Offline on phones and laptops", h2: "Turnkey app with a GGUF file, or your own app with everything packed in",
 html: `<div data-w="phonetabs"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>What worked</h4><p>The 125M model ran offline in PocketPal and in a custom app with offline RAG. The 500M model (about 340 MB as GGUF) worked in PocketPal but not in the custom app.</p></div>
 <div class="card bad"><h4>Bug to watch for</h4><p>On phone, the model sometimes printed special tokens mixed into normal text: usually a tokenizer or chat-template mismatch between training and the runtime.</p></div></div>`},
{id: "ec2", nav: "Live EC2", part: "Live: deploying to AWS EC2 with a coding agent", h2: "Write plain-language instructions, give the agent only the instance key, and let it set things up",
 html: `<div class="two"><div>
 <ol class="steps"><li>Create a free-tier EC2 instance (CPU only, so no vLLM for the demo; llama.cpp or a simple server instead).</li><li>Create a key pair (.pem) during instance creation.</li><li>Give the coding agent the .pem path and instructions: connect, deploy the 500M (base + SFT) model behind FastAPI, add a simple frontend that shows inference speed.</li><li>If the connection hangs, reboot the instance from the console.</li></ol>
 <div class="card"><h4>Least privilege</h4><p>Prefer giving the agent access to one EC2 instance (via its key) rather than your whole AWS account.</p></div>
 </div><div>
 <div class="card"><h4>Instruction files, not chat</h4><p>The instructor keeps raw instruction files (e.g. "phone deployment.txt") and hands them to the agent: target, model, format, what to show, what to avoid. Refine them as you go.</p></div>
 <div class="analogy"><h4>Analogy: briefing a contractor</h4><p>You give the electrician the keys to one flat and a written list of what to install, not the keys to the whole building and a vague "make it nice".</p></div>
 </div></div>`},
{id: "capstone", nav: "Capstone", part: "The capstone and closing advice", h2: "Package three models for phone and laptop, with and without offline RAG, and record demos",
 html: `<div class="two"><div>
 <div class="card hot"><h4>Capstone deliverables</h4><ul class="clean"><li>Models: 125M, 500M and Gemma 2B (fine-tuned).</li><li>For each: a <b>GGUF</b> for PocketPal and a custom <b>APK</b>; laptop <b>.dmg</b> and <b>.exe</b>.</li><li>Each <b>with and without offline RAG</b>; must work in airplane mode.</li><li>A 2-minute demo video per case; a showcase page the instructor can forward to hiring contacts.</li></ul></div>
 </div><div>
 <div class="card"><h4>Capstone video: how to present it</h4><ul class="clean"><li><b>One website that tells a story</b>, not a page of links: the journey from data to pretraining, fine-tuning, alignment, RAG, evals, inference tricks and offline builds.</li><li>Show the <b>process</b> visually: which data, how you curated it, how you checked the fine-tune beat the base (and explain honestly if it didn't).</li><li>A <b>public GitHub repo</b>, plus an <b>instruction.txt</b> per model that anyone can give a coding agent to replicate your work.</li><li>Downloadable offline builds (GGUF, APK, .dmg, .exe).</li><li>A <b>walkthrough video</b> (15–45 minutes, unlisted on YouTube, with a good thumbnail), like a product demo or conference talk.</li><li>Submit to the course showcase with a creative one-line headline and a 100-word description; aim for about two weeks, and make it work you're proud to put on a resume.</li></ul></div>
 <div class="card"><h4>Advice for limited budgets</h4><p>Pretrain only as far as budget allows; focus on <b>fine-tuning existing small models</b> (small Qwen or Gemma) and making the fine-tune beat the base.</p></div>
 <div class="card"><h4>The instructor's own puzzle</h4><p>For Gemma, base + RAG kept beating base + SFT + RAG, while the 125M and 500M models improved with SFT. His fine-tuning data was smaller and less representative; better curation cut the refusal rate from 80–90% to about 20%.</p></div>
 </div></div>`}
],
widgets: {
 stacksteps: {type: "steps", title: "Request path through the serving stack", items: [
  ["1 · Frontend", "<p>Web or mobile UI (any framework).</p>"],
  ["2 · Backend server", "<p>FastAPI or Express: auth, RAG retrieval, prompt templates, routing, logging.</p>"],
  ["3 · Inference engine", "<p>Tokenise → manage KV cache → continuous batching → generate tokens → stream them back.</p>"],
  ["4 · Model files", "<p>config.json, model.safetensors (or .gguf / .onnx), tokenizer files.</p>"]]},
 sizer: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Will it fit, and how fast? (rough estimate)</h4>
  <label class="field"><span>Parameters: <b id="vp">125</b>M</span><input type="range" id="p" min="50" max="8000" step="25" value="125"></label>
  <label class="field"><span>Bytes per parameter: <b id="vb">2 (FP16)</b></span><input type="range" id="b" min="0" max="2" step="1" value="2"></label>
  <label class="field"><span>Context tokens T: <b id="vt">1024</b></span><input type="range" id="t" min="256" max="8192" step="256" value="1024"></label>
  <label class="field"><span>Memory bandwidth: <b id="vw">50</b> GB/s (phone ~30–60, laptop ~100, GPU ~1000+)</span><input type="range" id="w" min="10" max="2000" step="10" value="50"></label>
  <div class="ctx" id="sout"></div>`;
  const BYTES = [[0.5, "0.5 (4-bit)"], [1, "1 (INT8)"], [2, "2 (FP16)"]];
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const P = g("p") * 1e6, [by, bl] = BYTES[g("b")], T = g("t"), W = g("w");
   el.querySelector("#vp").textContent = g("p"); el.querySelector("#vb").textContent = bl; el.querySelector("#vt").textContent = T; el.querySelector("#vw").textContent = W;
   const L = Math.max(12, Math.round(12 * Math.cbrt(P / 125e6))), dModel = Math.round(768 * Math.sqrt(P / 125e6));
   const weights = P * by / 1e6, kv = 2 * L * T * dModel * 2 / 1e6, total = (weights + kv) * 1.75, tps = W * 1e9 / (P * by) * 0.35;
   el.querySelector("#sout").innerHTML = [["Weights", weights], ["KV cache (FP16)", kv], ["Budget incl. ~75% overhead", total]].map(([l, v], i) => `<div class="ctxrow"><span>${l}</span><div class="t"><i class="${i === 2 ? "o" : ""}" style="width:${Math.min(100, v / Math.max(total, 1) * 100)}%"></i></div><span class="v">${v >= 1000 ? (v / 1000).toFixed(1) + " GB" : v.toFixed(0) + " MB"}</span></div>`).join("") + `<p style="margin:8px 0 0">Bandwidth-limited speed ≈ ${W} GB/s ÷ ${(P * by / 1e9).toFixed(2)} GB × 35% ≈ <b>${tps.toFixed(0)} tokens/s</b>. Layers and width are guessed from GPT-2-like shapes; use your model's real L, H and D for exact KV cache.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 phonetabs: {type: "tabs", title: "Device deployment options", items: [
  ["Turnkey (PocketPal)", "<h4>Just a GGUF file</h4><p>Install an app like PocketPal, load your 4-bit GGUF, chat offline. Least work; little control over the UI or RAG.</p>", ''],
  ["Custom APK", "<h4>Your own Android app</h4><p>Pack the model, tokenizer, embedding model and an offline RAG database into one installable APK. Full control (prompts, token display); could go to the Play Store.</p>", ''],
  ["Google AI Edge", "<h4>Framework route</h4><p>Use an on-device framework (e.g. Google AI Edge) to run the model inside your app.</p>", ''],
  ["Laptop", "<h4>.dmg and .exe</h4><p>Package a double-click installer for macOS and Windows so testers on either can run it offline. Build both.</p>", ''],
  ["Experience", "<h4>Tiny models and tools</h4><p>A heavily quantised small Google model gave random answers about MCP; small models with simple device tools (alarms, settings) worked better. Keep on-device tasks narrow.</p>", '']]}
},
oneline: "Deploy by choosing a target (managed platform, cloud VM on CPU or GPU, laptop or phone), converting weights to the engine's format (safetensors for vLLM, GGUF for llama.cpp, ONNX), usually 4-bit quantising for devices, putting logic in a backend with the engine handling KV cache, batching and streaming, sizing memory as weights + KV cache (2·L·T·H·D·bytes) + generous overhead, and estimating speed as min(FLOPs ÷ 2N, bandwidth ÷ model bytes) × efficiency.",
qa: [
 ["What are the main deployment targets for a small model?", "Managed platforms (Modal, Hugging Face), cloud VMs (EC2, Azure, GCP; CPU or GPU), laptops and phones (offline).", ""],
 ["safetensors vs GGUF vs ONNX?", "safetensors is the trained format vLLM uses directly; GGUF is llama.cpp's (often quantised) format for CPUs and devices; ONNX is a general cross-platform format.", ""],
 ["What does an inference engine do?", "Tokenises, runs the forward pass, manages the KV cache, batches requests and streams tokens.", ""],
 ["How do you estimate weight memory?", "Parameters × bytes per parameter (125M at FP16 ≈ 250 MB; at 4-bit ≈ 63 MB).", ""],
 ["What's the KV cache memory formula?", "2 × layers × tokens × heads × head dimension × bytes.", ""],
 ["How much overhead should you plan?", "About 50–100% on top of weights + KV cache; e.g. ~300 MB → budget ~1 GB.", ""],
 ["How many FLOPs per generated token?", "About 2 × number of parameters.", ""],
 ["How do you estimate tokens per second?", "min(hardware FLOPs ÷ 2N, memory bandwidth ÷ model size) × a realistic efficiency (~30–40%).", ""],
 ["Why does quantisation speed up generation?", "Single-user decoding is usually memory-bandwidth-bound; smaller weights mean fewer bytes read per token.", ""],
 ["Turnkey app vs custom APK?", "Turnkey (PocketPal + GGUF) is fastest but limited; a custom APK packs model, tokenizer, embeddings and RAG for full control.", ""],
 ["Why a backend server in front of the engine?", "Auth, RAG, prompt templates, routing and logging live outside the model.", ""],
 ["Special tokens appear in phone output. Likely cause?", "A tokenizer or chat-template mismatch between training and the runtime.", ""]
],
gloss: [
 ["safetensors", "A safe, fast file format for model weights."],
 ["GGUF", "llama.cpp's model file format, usually quantised."],
 ["ONNX", "Open Neural Network Exchange: a general model format."],
 ["vLLM", "A high-throughput GPU inference engine."],
 ["llama.cpp", "A C/C++ inference engine for CPUs and devices."],
 ["PocketPal", "A phone app that runs GGUF models offline."],
 ["APK", "An Android app package."],
 ["Quantisation", "Storing weights with fewer bits to save memory and time."],
 ["KV cache", "Stored keys and values from earlier tokens, reused during generation."],
 ["Memory bandwidth", "How many bytes per second memory can deliver."],
 ["FLOPs", "Floating-point operations (per second, for hardware speed)."],
 ["Streaming", "Sending tokens to the user as they're generated."],
 ["Intent routing", "A small model deciding whether to answer or hand off to a bigger one."]
]
};
