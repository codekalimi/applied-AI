window.NOTES = {
brand: "Lesson 10 · Serving at scale",
footer: "Lesson 10 of the AI Skills Gap course, written for this site. Course 6 covered serving one model (KV cache, batching, paged attention); this lesson covers a fleet: choosing inference engines, serving SLOs, GPUs on Kubernetes, cold starts, autoscaling on the right signals, cache-aware routing and disaggregated prefill and decode, capacity planning and operations. Throughput figures are illustrative; benchmark your own model and hardware.",
hero: {
 h1: "Serving one model on one GPU is a demo. Serving it to thousands of users means a fleet of GPUs that scales on the right signals, routes requests to warm caches, and meets latency targets at a known cost per million tokens.",
 lead: "Infra interviews ask you to <b>serve an LLM at N requests per second within a latency SLO</b>. This lesson covers <b>inference engines</b> (vLLM, SGLang, TensorRT-LLM), <b>serving metrics</b> (TTFT, TPOT, goodput), <b>GPUs on Kubernetes</b>, <b>cold starts</b>, <b>autoscaling</b> on queue depth and KV cache use rather than CPU, <b>prefix-aware routing</b> and <b>disaggregated prefill/decode</b>, <b>capacity planning</b> and <b>operations</b>.",
 three: "Pick an engine with continuous batching, paged KV cache and prefix caching, and define SLOs on time to first token and time per output token, then maximise goodput (requests that meet the SLO) per GPU. Run it on Kubernetes with GPU node pools, pre-loaded weights to cut cold starts, and autoscaling driven by queue length and KV cache utilisation. Route requests to replicas that already hold their prompt prefix, separate prefill and decode at large scale, size the fleet from tokens per second and KV cache memory, and roll out changes with canaries.",
 stations: [["engines", "Inference engines", "vLLM, SGLang, TRT-LLM"], ["slo", "Serving metrics", "TTFT, TPOT, goodput"], ["k8s", "GPUs on Kubernetes", "Pools, operators, KServe"], ["cold", "Cold starts", "Minutes, not seconds"], ["autoscale", "Autoscaling", "Queue + KV cache, not CPU", 1], ["routing", "Smart routing", "Prefix-aware, disaggregated"], ["capacity", "Capacity planning", "How many GPUs?", 1], ["ops", "Operations", "Rollouts, LoRA, cost"]]
},
sections: [
{id: "engines", nav: "Engines", part: "Inference engines", h2: "Don't write your own server; pick an engine with the right features for your models and hardware",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Engine</th><th>Strengths</th><th>Consider when</th></tr></thead><tbody>
 <tr><td data-l="Engine"><b>vLLM</b></td><td data-l="Strengths">PagedAttention, continuous batching, prefix caching, wide model support, quantisation, multi-LoRA, OpenAI-compatible API, large community</td><td data-l="Consider when">Default choice for most open models on GPUs</td></tr>
 <tr><td data-l="Engine"><b>SGLang</b></td><td data-l="Strengths">Fast runtime with RadixAttention prefix reuse; strong for structured outputs and multi-call agent workloads</td><td data-l="Consider when">Heavy prefix sharing, agents, structured generation</td></tr>
 <tr><td data-l="Engine"><b>TensorRT-LLM</b> (often with Triton Inference Server)</td><td data-l="Strengths">Highly optimised NVIDIA kernels, FP8, in-flight batching</td><td data-l="Consider when">Squeezing maximum performance from NVIDIA GPUs; willing to build engines per model</td></tr>
 <tr><td data-l="Engine"><b>llama.cpp / Ollama</b></td><td data-l="Strengths">CPUs, Macs, edge, GGUF quantisation</td><td data-l="Consider when">Local and edge deployment (Course 6), not high-concurrency GPU fleets</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Features that matter</h4><ul class="clean"><li>Continuous batching and paged KV cache (Course 6).</li><li>Automatic <b>prefix caching</b>: shared system prompts computed once.</li><li><b>Chunked prefill</b>: long prompts don't stall ongoing decodes.</li><li>Quantisation (FP8, INT4), speculative decoding, tensor parallelism.</li><li>Metrics endpoint (queue length, KV cache usage, TTFT).</li></ul></div>
 <div class="analogy"><h4>Analogy: a restaurant kitchen system</h4><p>You don't design a new stove; you choose a kitchen system (engine) that already batches orders, reuses common prep (prefix cache) and reports how many orders are waiting.</p></div></div>`},
{id: "slo", nav: "Metrics", part: "Serving metrics and SLOs", h2: "Latency for users, throughput for cost, and goodput to keep both honest",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Metric</th><th>Meaning</th><th>Driven by</th></tr></thead><tbody>
 <tr><td data-l="Metric"><b>TTFT</b></td><td data-l="Meaning">Time to first token</td><td data-l="Driven by">Queueing + prefill (prompt length)</td></tr>
 <tr><td data-l="Metric"><b>TPOT / ITL</b></td><td data-l="Meaning">Time per output token (inter-token latency)</td><td data-l="Driven by">Decode speed, batch size</td></tr>
 <tr><td data-l="Metric"><b>End-to-end latency</b></td><td data-l="Meaning">TTFT + TPOT × output tokens</td><td data-l="Driven by">Both</td></tr>
 <tr><td data-l="Metric"><b>Throughput</b></td><td data-l="Meaning">Output tokens per second per GPU</td><td data-l="Driven by">Batch size, model size, precision</td></tr>
 <tr><td data-l="Metric"><b>Goodput</b></td><td data-l="Meaning">Requests per second that meet the SLO</td><td data-l="Driven by">Throughput without breaking latency</td></tr>
 <tr><td data-l="Metric"><b>Cost per million tokens</b></td><td data-l="Meaning">GPU cost ÷ tokens served</td><td data-l="Driven by">Throughput and utilisation</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>The core trade-off</h4><p>Bigger batches raise throughput (Lesson 08's roofline) but each user's tokens arrive more slowly. Set the SLO first (for example TTFT p95 &lt; 1 s, TPOT p95 &lt; 50 ms, which is 20 tokens/s per user, faster than people read), then find the largest batch that still meets it.</p></div>
 <div class="analogy"><h4>Analogy: a shared auto vs a private cab</h4><p>A shared auto carrying six people (big batch) is cheaper per person but slower for each, with more stops. The fare (cost) and the journey time (latency) trade off; the SLO says how slow is too slow.</p></div>
 </div></div>`},
{id: "k8s", nav: "Kubernetes", part: "GPUs on Kubernetes", h2: "GPU node pools, the NVIDIA operator, and a serving layer that understands models",
 html: `<div class="two"><div data-w="k8ssteps"></div>
 <div><div class="card"><h4>Multi-GPU and multi-node models</h4><p>A model using tensor parallelism across 8 GPUs runs as one pod with 8 GPUs on one node. Models spanning nodes need pods scheduled as a group (for example with LeaderWorkerSet or Ray), placed close together on the network.</p></div>
 <div class="card"><h4>Why not just VMs?</h4><p>Kubernetes gives one way to deploy, scale, roll out and observe many models and versions, and to share GPU nodes across teams. The cost is learning GPU-specific scheduling and slow scaling.</p></div></div></div>`},
{id: "cold", nav: "Cold starts", part: "Cold starts", h2: "A new GPU replica can take minutes: node provisioning, image pull, weight download, load into GPU memory, warm-up",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Step</th><th>Typical time</th><th>Fix</th></tr></thead><tbody>
 <tr><td data-l="Step">New GPU node</td><td data-l="Typical time">Minutes (and may be unavailable)</td><td data-l="Fix">Warm spare nodes; reserved capacity</td></tr>
 <tr><td data-l="Step">Pull container image</td><td data-l="Typical time">Tens of seconds to minutes (images are often 10 GB+)</td><td data-l="Fix">Slim images; pre-pull on nodes; image streaming</td></tr>
 <tr><td data-l="Step">Download weights</td><td data-l="Typical time">Minutes for tens of GB</td><td data-l="Fix">Cache on local NVMe; regional object storage; don't bake weights into images</td></tr>
 <tr><td data-l="Step">Load to GPU + warm-up</td><td data-l="Typical time">Seconds to minutes (CUDA graphs, compilation)</td><td data-l="Fix">safetensors fast loading; cache compiled artefacts</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="analogy"><h4>Analogy: opening an extra billing counter at a supermarket</h4><p>You can't open it the second the queue gets long: you need a staff member to arrive, log in and set up the till. So you open it early, when the queue starts growing, and keep one spare person nearby.</p></div>
 <div class="card"><h4>Consequence for scaling</h4><p>Keep a minimum number of warm replicas for production; scale up early on leading signals; scale down slowly. Scale-to-zero suits dev and rarely used models, not latency-sensitive production.</p></div>
 </div></div>`},
{id: "autoscale", nav: "Autoscaling", part: "Autoscaling LLM servers", h2: "Scale on queue length and KV cache utilisation; CPU and even GPU-Util are the wrong signals",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>CPU</b> barely moves for GPU inference. <b>GPU-Util</b> sits near 100% whenever anything is running (Lesson 08).</li><li><b>Waiting requests</b> (queue depth per replica) and <b>KV cache utilisation</b> show when a replica is full; <b>TTFT p95</b> shows users feeling it.</li><li>Expose engine metrics to Prometheus; scale with the Horizontal Pod Autoscaler on custom metrics or KEDA; add GPU nodes with the cluster autoscaler or Karpenter.</li><li>Different models and LoRA sets may need separate pools so one doesn't steal another's capacity.</li></ul>
 <div class="card"><h4>Policy shape</h4><p>Scale up when average waiting requests per replica exceed a threshold for ~30 s or KV cache use passes ~85%; scale down after ~10 minutes of low load; never below the warm minimum. Drain in-flight streams before removing a replica.</p></div>
 </div><div data-w="scalesim"></div></div>`},
{id: "routing", nav: "Routing", part: "Smart routing and disaggregation", h2: "Send requests where their cache already lives, and split prefill from decode at large scale",
 html: `<div class="two"><div>
 <div class="card"><h4>Prefix-aware (cache-aware) routing</h4><p>Round-robin scatters requests that share a long system prompt or conversation across replicas, so each recomputes the prefix. A cache-aware router sends requests with the same prefix to the replica that already holds it, while balancing load. Big TTFT and throughput wins for chat and agents. The Kubernetes Gateway API inference extension and projects such as llm-d and NVIDIA Dynamo work on this.</p></div>
 <div class="card"><h4>Load-aware balancing</h4><p>Route by each replica's queue and KV cache headroom, not just connection count; long and short requests differ a lot in cost.</p></div>
 </div><div>
 <div class="card"><h4>Disaggregated prefill and decode</h4><p>Prefill is compute-bound; decode is memory-bound (Lesson 08). Running both on the same GPUs means long prompts interrupt everyone's decoding. Large deployments run separate <b>prefill</b> and <b>decode</b> pools, transferring the KV cache between them over fast links, and size each pool independently.</p></div>
 <div class="analogy"><h4>Analogy: a restaurant with a prep kitchen</h4><p>Heavy chopping and marinating (prefill) happens in a prep kitchen; the line cooks (decode) just finish and plate dishes quickly. Neither slows the other, and each kitchen gets the right number of cooks.</p></div>
 </div></div>`},
{id: "capacity", nav: "Capacity", part: "Capacity planning", h2: "Size the fleet from tokens per second at your SLO, then check KV cache memory for concurrency",
 html: `<div class="two"><div data-w="capcalc"></div>
 <div><div class="card"><h4>The method</h4><ol class="steps"><li>Peak requests/s, input and output tokens per request.</li><li>Benchmark one replica at your SLO: output tokens/s it sustains (goodput, not peak).</li><li>Replicas = peak output tokens/s ÷ per-replica tokens/s, plus headroom.</li><li>Concurrency (Little's law) = requests/s × seconds per request. Check that KV cache per replica holds its share.</li><li>Add zone redundancy; price it per million tokens.</li></ol></div>
 <div class="card"><h4>KV cache per token (BF16, approximate)</h4><p>Llama-3-8B style (32 layers, 8 KV heads, 128 dims): 2 × 32 × 8 × 128 × 2 bytes ≈ <b>128 KB per token</b>. 70B style (80 layers): ≈ <b>320 KB per token</b>. A 4,000-token conversation on 8B ≈ 0.5 GB.</p></div></div></div>`},
{id: "ops", nav: "Operations", part: "Operating an inference fleet", h2: "Roll out safely, pack models efficiently, watch the right dashboards, and pay the right price",
 html: `<div class="grid2"><div class="card"><h4>Rollouts</h4><p>New model or engine version: shadow traffic, then a small canary judged on evals and latency, then gradual rollout; keep the previous version warm for quick rollback.</p></div>
 <div class="card"><h4>Multi-LoRA serving</h4><p>One base model in GPU memory with many small LoRA adapters swapped per request: hundreds of customised models for the cost of one deployment.</p></div>
 <div class="card"><h4>Observability</h4><p>Engine metrics (queue, KV cache, TTFT, TPOT), DCGM GPU metrics, traces through the gateway, cost per million tokens per model and tenant.</p></div>
 <div class="card"><h4>Reliability</h4><p>Replicas across zones, health checks that actually generate a token, graceful drain of streams, request timeouts, and fallback to an API provider during capacity crunches.</p></div>
 <div class="card"><h4>Cost</h4><p>Reserved or committed GPUs for the steady base load, on-demand for peaks, spot for batch and evaluation jobs; route batch work to off-peak hours.</p></div>
 <div class="card"><h4>Security</h4><p>Model weights are valuable assets: restrict access, scan images, isolate tenants' adapters and prompts, and log access.</p></div></div>`}
],
widgets: {
 k8ssteps: {type: "steps", title: "Running an LLM on Kubernetes", items: [
  ["GPU node pool", "<p>Separate node pool with GPU instances, tainted so only GPU workloads land there; labels for GPU type.</p>"],
  ["NVIDIA GPU Operator", "<p>Installs drivers, the device plugin (exposes <code>nvidia.com/gpu</code> as a resource), DCGM monitoring and optional MIG configuration.</p>"],
  ["Model storage", "<p>Weights in object storage or a shared volume, cached on local NVMe; safetensors for fast loading.</p>"],
  ["Serving layer", "<p>A Deployment running the engine, or a model-serving layer such as KServe or Ray Serve that adds model versions, scaling and routing.</p>"],
  ["Gateway + router", "<p>An LLM-aware gateway or router in front: auth, quotas (Lesson 07), load- and cache-aware routing.</p>"],
  ["Autoscaling + monitoring", "<p>Prometheus scraping engine and DCGM metrics; HPA or KEDA on queue and KV cache; node autoscaler for GPU nodes.</p>"]]},
 scalesim: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Which signal triggers scaling? (one replica)</h4>
  <label class="field"><span>Incoming load: <b id="vl">60</b>% of replica capacity</span><input type="range" id="l" min="10" max="160" step="5" value="60"></label>
  <div class="ctx" id="sout"></div>`;
  const draw = () => { const L = +el.querySelector("#l").value / 100; el.querySelector("#vl").textContent = Math.round(L * 100);
   const cpu = 8 + 6 * Math.min(L, 1), gpu = L > 0.05 ? 97 : 0, kv = Math.min(100, 30 + 60 * Math.min(L, 1) + (L > 1 ? 10 : 0)), q = L <= 0.9 ? 0 : Math.round((L - 0.9) * 60), ttft = L <= 0.9 ? 0.4 : 0.4 + (L - 0.9) * 12;
   const row = (t, v, max, unit, hot) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${hot ? "o" : ""}" style="width:${Math.min(100, v / max * 100)}%"></i></div><span class="v">${unit(v)}</span></div>`;
   el.querySelector("#sout").innerHTML = row("CPU utilisation", cpu, 100, v => v.toFixed(0) + "%", false) + row("GPU-Util (nvidia-smi)", gpu, 100, v => v + "%", false) + row("KV cache usage", kv, 100, v => v.toFixed(0) + "%", kv > 85) + row("Waiting requests", q, 40, v => v, q > 2) + row("TTFT p95", ttft, 8, v => v.toFixed(1) + " s", ttft > 1) + `<p style="margin:8px 0 0">${L > 0.9 ? "Users are queueing. CPU and GPU-Util look unchanged; KV cache and queue depth show the problem: scale on them." : "Healthy. Note GPU-Util is already ~97%, which is why it's useless as a scaling signal."}</p>`; };
  el.querySelector("input").addEventListener("input", draw); draw(); }},
 capcalc: {type: "custom", render: el => {
  el.classList.add("demo");
  const S = [["r", "Peak requests per second", 1, 500, 1, 50], ["i", "Input tokens per request", 100, 16000, 100, 2000], ["o", "Output tokens per request", 50, 2000, 50, 300], ["t", "Output tokens/s one replica sustains at SLO", 200, 10000, 100, 2500], ["k", "KV cache per token (KB)", 32, 512, 16, 128], ["m", "Free GPU memory for KV cache per replica (GB)", 5, 120, 1, 40]];
  el.innerHTML = `<h4>How many replicas?</h4>${S.map(([k, l, mn, mx, st, v]) => `<label class="field"><span>${l}: <b id="v${k}">${v}</b></span><input type="range" id="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}"></label>`).join("")}<div class="ctx" id="cout"></div>`;
  const draw = () => { const v = {}; S.forEach(([k]) => { v[k] = +el.querySelector("#" + k).value; el.querySelector("#v" + k).textContent = v[k].toLocaleString("en-IN"); });
   const needTok = v.r * v.o, byTok = Math.ceil(needTok / v.t * 1.3), secPer = 0.5 + v.o / 30, conc = v.r * secPer, kvPerReq = (v.i + v.o) * v.k / 1e6, kvTot = conc * kvPerReq, byMem = Math.ceil(kvTot * 1.2 / v.m), reps = Math.max(2, byTok, byMem);
   el.querySelector("#cout").innerHTML = [["Replicas by throughput (+30%)", byTok], ["Replicas by KV cache memory", byMem], ["Plan (min 2 for redundancy)", reps]].map(([t, n], i) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${i === 2 ? "o" : ""}" style="width:${n / Math.max(reps, 1) * 100}%"></i></div><span class="v">${n}</span></div>`).join("") + `<p style="margin:8px 0 0">${needTok.toLocaleString("en-IN")} output tokens/s at peak; about ${Math.round(conc)} requests in flight (Little's law, assuming ~30 tokens/s per user plus 0.5 s TTFT), each holding ~${kvPerReq.toFixed(2)} GB of KV cache. ${byMem > byTok ? "<b>Memory is the constraint</b>: quantise the KV cache, shorten contexts, or use GPUs with more memory." : "<b>Throughput is the constraint.</b>"}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "Serving at scale means choosing an engine with continuous batching, paged KV cache and prefix caching (vLLM, SGLang, TensorRT-LLM); setting SLOs on TTFT and TPOT and maximising goodput; running GPU node pools with the NVIDIA operator and a serving layer on Kubernetes; fighting minutes-long cold starts with warm minimums and cached weights; autoscaling on queue depth and KV cache use rather than CPU or GPU-Util; routing by prefix and load, disaggregating prefill and decode at large scale; sizing replicas from tokens per second and KV cache memory via Little's law; and operating with canaries, multi-LoRA, zone redundancy and the right mix of reserved, on-demand and spot GPUs.",
qa: [
 ["Name three LLM inference engines and when to use them.", "vLLM (default for open models), SGLang (prefix-heavy, structured, agent workloads), TensorRT-LLM (maximum NVIDIA performance).", ""],
 ["What are TTFT and TPOT?", "Time to first token (queueing + prefill) and time per output token (decode speed).", ""],
 ["What is goodput?", "Requests per second that meet the latency SLO.", ""],
 ["How do batch size and latency trade off?", "Bigger batches raise throughput but slow each user's tokens; choose the largest batch that meets the SLO.", ""],
 ["How do GPUs appear in Kubernetes?", "Through the NVIDIA device plugin (often via the GPU Operator) as the nvidia.com/gpu resource on tainted GPU node pools.", ""],
 ["Why are LLM cold starts slow?", "Node provisioning, multi-GB image pulls, weight downloads, loading to GPU and warm-up.", ""],
 ["What should LLM autoscaling use as signals?", "Waiting requests, KV cache utilisation and TTFT, not CPU or GPU-Util.", ""],
 ["What is prefix-aware routing?", "Sending requests that share a prompt prefix to the replica that already caches it.", ""],
 ["Why disaggregate prefill and decode?", "Prefill is compute-bound and decode memory-bound; separating them stops long prompts stalling decodes and lets each pool scale independently.", ""],
 ["How do you size an inference fleet?", "Peak output tokens/s ÷ per-replica tokens/s at SLO (+headroom), and check KV cache memory for concurrency from Little's law.", ""],
 ["What is multi-LoRA serving?", "One base model with many adapters swapped per request.", ""],
 ["How do you roll out a new model safely?", "Shadow traffic, canary judged on evals and latency, gradual rollout, previous version kept warm.", ""]
],
gloss: [
 ["vLLM", "A popular open-source LLM inference engine."],
 ["SGLang", "An inference engine strong at prefix reuse and structured generation."],
 ["TensorRT-LLM", "NVIDIA's optimised LLM inference library."],
 ["Prefix caching", "Reusing computed KV cache for a shared prompt start."],
 ["Chunked prefill", "Processing long prompts in pieces so decoding isn't stalled."],
 ["TTFT", "Time to first token."],
 ["TPOT", "Time per output token."],
 ["Goodput", "Throughput that meets the latency SLO."],
 ["GPU Operator", "NVIDIA software that sets up GPUs on Kubernetes."],
 ["Device plugin", "Kubernetes component that exposes GPUs as schedulable resources."],
 ["KServe", "A Kubernetes model-serving layer."],
 ["KEDA", "Kubernetes event-driven autoscaling on custom metrics."],
 ["Karpenter", "A Kubernetes node autoscaler."],
 ["Cold start", "Delay before a new replica can serve requests."],
 ["Disaggregated serving", "Running prefill and decode on separate GPU pools."],
 ["Little's law", "Concurrency = arrival rate × time in system."],
 ["Multi-LoRA", "Serving many LoRA adapters on one base model."],
 ["Canary", "A small slice of traffic used to test a new version."]
]
};
