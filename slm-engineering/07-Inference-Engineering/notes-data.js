window.NOTES = {
brand: "Lesson 07 · Inference engineering",
footer: "A visual explanation of Session 7 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat) on making inference fast: GPU memory, prefill vs decode, batching, the KV cache, continuous batching, paged attention and speculative decoding, plus the standalone lectures on KV cache with grouped-query attention, speculative decoding, continuous batching and paged attention, and prefill with parallel decoding. Written from the transcripts and the course's interactive demos.",
hero: {
 h1: "Generating text is mostly waiting for weights to arrive from memory. Every inference trick in this lesson is a way to do more work per trip, or fewer trips.",
 lead: "A GPU keeps model weights in big, slow <b>VRAM</b> and computes in tiny, fast <b>SRAM</b>; each forward pass streams the weights through. With one user the GPU sits idle most of the time: generation is <b>memory-bound</b>. So: <b>prefill</b> processes all prompt tokens in parallel; <b>batching</b> reuses each weight load for many users; the <b>KV cache</b> stores past keys and values so each new token doesn't recompute the whole history; <b>continuous batching</b> refills empty slots as users finish; <b>paged attention</b> (vLLM) stores the KV cache in pages to avoid wasted memory; and <b>speculative decoding</b> lets a small draft model guess several tokens that the big model verifies in one pass, with the exact same output distribution.",
 three: "Decoding reads every weight for every token, so it's limited by memory bandwidth, not compute. Prefill and batching do more maths per weight read; the KV cache trades memory for avoiding recomputation; continuous batching and paged attention keep the GPU and its memory busy; speculative decoding produces several tokens per big-model pass when a small model guesses well.",
 stations: [["gpu", "GPU memory 101", "VRAM vs SRAM"], ["bound", "Memory-bound vs compute-bound", "FLOPs per byte", 1], ["prefill", "Prefill vs decode", "Parallel then one by one"], ["batch", "Batching and the knee", "Throughput for free, until it isn't"], ["kv", "KV cache", "Don't recompute the past", 1], ["cb", "Continuous batching + paged attention", "No idle slots, no wasted memory", 1], ["spec", "Speculative decoding", "Draft guesses, target verifies", 1], ["extras", "Lecture extras", "Bytes, GQA, exactness"], ["lab", "The lab", "Measure it yourself"]]
},
sections: [
{id: "gpu", nav: "GPU memory", part: "GPU memory 101", h2: "Weights live in large, slower VRAM; computation happens in tiny, fast SRAM",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>VRAM / HBM</b>: tens of GB, holds the whole model. That's why quantisation matters: a 100 GB model at half precision fits in less VRAM.</li><li><b>SRAM</b>: on-chip scratchpad, only about <b>20–40 MB</b>, but extremely fast.</li><li>A forward pass moves weights <b>block by block</b> from VRAM to SRAM, computes, discards, loads the next block, passing activations along.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a chef with a tiny counter</h4><p>Ingredients sit in a big storeroom (VRAM) down the corridor. The chef's counter (SRAM) holds only one tray at a time. Most of the evening is spent walking to the storeroom, not cooking.</p></div>
 </div></div>`},
{id: "bound", nav: "Memory vs compute", part: "Memory-bound vs compute-bound", h2: "One forward pass ≈ 2 FLOPs per parameter, but the GPU can do thousands of times more per second than memory can feed it",
 html: `<div class="two"><div>
 <ul class="clean"><li>Each weight does one multiply and one add → <b>FLOPs per token ≈ 2 × parameters</b>. 125M → 250 MFLOPs; 500M → 1 GFLOP; Gemma 2B (≈2.6B params) → 5.2 GFLOPs.</li><li>An A100 does hundreds of <b>teraflops</b>: 3–4 orders of magnitude more.</li><li>For batch size 1, Gemma 2B reads 5.2 GB of FP16 weights to do 5.2 GFLOPs: about <b>1 FLOP per byte</b>. The GPU's sweet spot is hundreds of FLOPs per byte, so it's idle ~98% of the time, waiting on memory.</li></ul>
 </div><div>
 <div class="card good"><h4>The core insight</h4><p>Decode speed for one user ≈ memory bandwidth ÷ model bytes. To go faster, either read fewer bytes (quantise) or do more useful maths per byte read (prefill, batching, speculative decoding).</p></div>
 <div class="analogy"><h4>Analogy: one passenger per bus trip</h4><p>Driving a full-size bus across town for one passenger wastes the bus. Same trip, fifty passengers, almost the same cost.</p></div>
 </div></div>`},
{id: "prefill", nav: "Prefill vs decode", part: "Prefill vs decode", h2: "The prompt can be processed in parallel; the answer must be generated one token at a time",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Prefill</b>: all prompt tokens are known, so attention for all of them can be computed in one parallel pass. FLOPs scale with prompt length (10 tokens on 125M ≈ 2.5 GFLOPs) but weights are read once: <b>compute-heavy, efficient</b>.</li><li><b>Decode</b>: each new token depends on the previous one, so it's sequential: read all weights, produce one token, repeat. <b>Memory-bound</b>.</li><li>Limit: if a prompt is longer than the GPU can process in parallel at once, prefill is split into chunks (chunked prefill).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: reading the question vs writing the essay</h4><p>You can read the whole exam question in one go (prefill). You must write the answer word by word, each depending on the last (decode).</p></div>
 <div class="card"><h4>Two latency numbers</h4><p><b>Time to first token</b> is dominated by prefill; <b>time per output token</b> by decode. Long prompts hurt the first; long answers hurt the second.</p></div>
 </div></div>`},
{id: "batch", nav: "Batching", part: "Batching and the knee", h2: "Load each block's weights once and run it for many users at the same time",
 html: `<div class="two"><div>
 <p>Instead of loading block 1 for user A, then again for user B, load it once and compute the forward pass for A, B and C together. Since we're memory-bound, <b>time per step barely changes</b> while <b>throughput multiplies</b>.</p>
 <p>That holds until the <b>knee</b>: past a certain batch size the GPU becomes compute-bound, throughput flattens, and each step takes longer.</p>
 </div><div data-w="knee"></div></div>`},
{id: "kv", nav: "KV cache", part: "The KV cache", h2: "To compute the next token you need all past keys and values, but only the current query, so cache K and V",
 html: `<div class="two"><div>
 <p>In causal attention for "the cat sat on", the newest token's context vector = softmax(q<sub>new</sub> · [k<sub>1</sub>…k<sub>n</sub>]) · [v<sub>1</sub>…v<sub>n</sub>]. You need:</p>
 <ul class="clean"><li>Past <b>keys and values</b>: yes, every step.</li><li>Past <b>queries</b>: never again.</li></ul>
 <p>Without a cache you recompute K and V for every earlier token at every step (token 1's K,V get computed again and again: quadratic waste). With a cache you compute K,V once per token and append.</p>
 <div class="card"><h4>The cost: memory</h4><p>KV cache = 2 (K and V) × layers × heads × head dim × tokens × bytes. For a 125M-style model (12 layers, 12 heads × 64 dims, FP16) that's about 36 KB per token, ~37 MB at 1,024 tokens, per user. It grows with context and batch size, which is why <b>grouped-query attention (GQA)</b> shares K,V across groups of query heads to shrink it.</p></div>
 </div><div data-w="kvdemo"></div></div>`},
{id: "cb", nav: "Continuous batching", part: "Continuous batching and paged attention", h2: "Keep every GPU slot busy, and store the KV cache in pages so memory isn't wasted",
 html: `<div class="two"><div>
 <div class="card"><h4>Static batching wastes slots</h4><p>Picture a grid: rows are user slots, columns are time steps. With static batching, the batch runs until the longest answer finishes; slots of users who finished early sit idle, so average GPU utilisation drops.</p></div>
 <div class="card good"><h4>Continuous (in-flight) batching</h4><p>As soon as a user finishes, a waiting request takes the slot at the next step. This optimises <b>compute</b> utilisation.</p></div>
 </div><div>
 <div class="card good"><h4>Paged attention (vLLM)</h4><p>Reserving one contiguous block of KV-cache memory per request (sized for the max length) wastes most of it. Paged attention splits the cache into small fixed-size pages allocated on demand, like an operating system's virtual memory, so many more requests fit. This optimises <b>memory</b>. vLLM uses both continuous batching and paged attention.</p></div>
 <div class="analogy"><h4>Analogy: restaurant tables and plates</h4><p>Continuous batching: seat the next customer the moment a table frees, don't wait for the whole room to finish. Paged attention: bring plates as courses arrive, don't block out a 10-course setting for someone who orders soup.</p></div>
 </div></div>`},
{id: "spec", nav: "Speculative decoding", part: "Speculative decoding", h2: "A small draft model proposes k tokens; the big target model checks them all in one pass",
 html: `<div class="two"><div data-w="specsteps"></div>
 <div><div class="card"><h4>Why it's fast</h4><p>Checking k known tokens is like prefill: one parallel forward pass of the big model. If the draft guesses well, you get up to k+1 tokens per big-model pass instead of one. With a weak draft, the ratio falls toward 1 (e.g. 6 tokens in 5 passes = 1.2×).</p></div>
 <div class="card good"><h4>Same output, guaranteed</h4><p>Accept draft token x with probability <b>min(1, p<sub>target</sub>(x) / q<sub>draft</sub>(x))</b>. On rejection, sample from the leftover distribution (target minus draft, normalised). The final output distribution is <b>exactly</b> the target model's: you only gain speed, never lose quality.</p></div>
 <div class="card"><h4>Class demo</h4><p>Qwen2.5 7B as target, Qwen2.5 0.5B as draft: <b>92% acceptance</b>. Rule of thumb: pick a draft from the same family (same tokenizer), much smaller, that agrees often.</p></div></div></div>`},
{id: "extras", nav: "Lecture extras", part: "From the standalone lectures", h2: "KV-cache storage and GQA, why speculative sampling stays exact, and the batching knee",
 html: `<div class="grid2">
 <div class="card"><h4>KV cache in bytes</h4><p>For the 125M SLM at the 1,024th token: 2 × 12 layers × 12 heads × 64 dims × 1,024 tokens × 2 bytes (FP16) ≈ 37.7 MB per sequence. Storing K,V in INT8/FP8 halves it.</p></div>
 <div class="card"><h4>Grouped-query attention</h4><p>Normally every head has its own query, key and value. GQA keeps all query heads but shares each K,V head across a group of query heads (multi-query attention is the extreme: one K,V for all), cutting the KV cache by the group size.</p></div>
 <div class="card"><h4>Why speculation can't change the output</h4><p>Say the draft proposes "cat" 30% of the time but the target wants it 55%. Whenever the draft does propose it, it's always accepted (p ≥ q). The missing 25% comes from rejections of other tokens: the residual distribution (target − draft) hands the extra probability to "cat". The final mix matches the target exactly.</p></div>
 <div class="card"><h4>Does an SLM need speculative decoding?</h4><p>Mostly a big-model technique: a small model is already fast. Its value is when a small model acts as the cheap draft for a bigger target.</p></div>
 <div class="card"><h4>When one-shot prefill breaks</h4><p>Paste a 100,000–200,000-token document and processing the whole prompt in one pass can exceed GPU memory (attention and activations grow with length), so engines prefill in chunks. Once prefill is done, decoding continues one token per pass.</p></div>
 <div class="card"><h4>Paying for an idle GPU</h4><p>An A100 offers ~312 TFLOPs (FP16), but with little work per weight transfer it mostly waits on VRAM → SRAM copies, and you still pay for the time. Batching and longer prompts use that idle compute.</p></div>
 <div class="card"><h4>The knee, measured</h4><p>In the course's batching demo, throughput rose with batch size until a knee at about 150 sequences; beyond it, time per step rose and throughput flattened.</p></div>
 <div class="card"><h4>Why contiguous KV memory fails</h4><p>Reserving a full block for sequence 1 blocks other sequences from using those memory units even while they sit empty, so memory fragments with sequences of different lengths. Paged attention lets any free page serve any sequence.</p></div>
 </div>`},
{id: "lab", nav: "Lab", part: "The lab: measure it yourself", h2: "Implement each technique with a coding agent and compare with and without",
 html: `<div class="grid2">
 <div class="card"><h4>KV cache</h4><p>Implement on your own SLM; plot generation time vs output length with and without cache. The speed-up grows with length.</p></div>
 <div class="card"><h4>Batching</h4><p>Vary batch size (e.g. up to 16 simulated users); watch throughput rise and time per step stay flat until the knee.</p></div>
 <div class="card"><h4>Speculative decoding</h4><p>Draft + target pipeline; report acceptance rate and tokens per target forward pass.</p></div>
 <div class="card"><h4>Interactive demos from the course</h4><p><a href="https://slm-kv-cache.vercel.app/">KV cache</a> · <a href="https://slm-continuous-batching.vercel.app/">Batching + paged attention</a> · <a href="https://slm-speculative-decoding.vercel.app/">Speculative decoding</a> · <a href="https://slm-inference-lab.vercel.app/">Inference lab</a></p></div>
 </div>`}
],
widgets: {
 knee: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Batch size vs throughput (illustrative)</h4><label class="field"><span>Batch size: <b id="vb">1</b> users</span><input type="range" id="b" min="1" max="256" value="1"></label><div class="ctx" id="kout"></div>`;
  const KNEE = 64;
  const draw = () => { const b = +el.querySelector("#b").value; el.querySelector("#vb").textContent = b;
   const step = b <= KNEE ? 20 : 20 * b / KNEE, tput = b / step * 1000, maxT = KNEE / 20 * 1000;
   el.querySelector("#kout").innerHTML = `<div class="ctxrow"><span>Time per step</span><div class="t"><i style="width:${Math.min(100, step / 80 * 100)}%"></i></div><span class="v">${step.toFixed(0)} ms</span></div><div class="ctxrow"><span>Throughput</span><div class="t"><i class="o" style="width:${tput / maxT * 100}%"></i></div><span class="v">${tput.toFixed(0)} tok/s</span></div><p style="margin:8px 0 0">${b <= KNEE ? "Memory-bound: more users cost almost nothing per step, so throughput grows." : "Past the knee: compute-bound. Throughput is flat and every user waits longer per token."}</p>`; };
  el.querySelector("input").addEventListener("input", draw); draw(); }},
 kvdemo: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>K,V computations to generate n tokens</h4><label class="field"><span>Tokens generated n: <b id="vn">10</b></span><input type="range" id="n" min="1" max="200" value="10"></label><div class="ctx" id="nout"></div>`;
  const draw = () => { const n = +el.querySelector("#n").value; el.querySelector("#vn").textContent = n;
   const without = n * (n + 1) / 2, withc = n;
   el.querySelector("#nout").innerHTML = `<div class="ctxrow"><span>Without cache (recompute all past)</span><div class="t"><i style="width:100%"></i></div><span class="v">${without.toLocaleString()}</span></div><div class="ctxrow"><span>With KV cache</span><div class="t"><i class="o" style="width:${withc / without * 100}%"></i></div><span class="v">${withc}</span></div><p style="margin:8px 0 0">Without a cache, step k recomputes K,V for all k tokens: 1 + 2 + … + n = n(n+1)/2. With the cache, each token's K,V is computed once: n. At n = ${n} that's ${(without / withc).toFixed(1)}× less work, paid for with memory.</p>`; };
  el.querySelector("input").addEventListener("input", draw); draw(); }},
 specsteps: {type: "steps", title: "One speculative-decoding step", items: [
  ["1 · Draft proposes", "<p>The small model (e.g. 0.5B) quickly generates k tokens: \"the time is 10 AM\".</p>"],
  ["2 · Target scores all k at once", "<p>The big model (e.g. 7B) runs one parallel forward pass over the drafted tokens, getting its own probability for each.</p>"],
  ["3 · Accept or reject left to right", "<p>Accept each token with probability min(1, p_target / q_draft). Target likes it at least as much → always accept.</p>"],
  ["4 · Fix the first rejection", "<p>At the first rejection, sample a replacement from the leftover (target − draft) distribution and discard later draft tokens.</p>"],
  ["5 · Bonus token", "<p>If all k are accepted, the same target pass gives one extra token for free: k+1 tokens from one big-model pass.</p>"]]}
},
oneline: "Inference is memory-bound because each decoded token streams every weight from VRAM to tiny on-chip SRAM for only ~2 FLOPs per parameter, so speed comes from doing more per weight read (parallel prefill, batching up to the compute knee), avoiding recomputation (KV cache, shrunk with GQA), keeping slots and memory busy (continuous batching, paged attention in vLLM), and getting several tokens per big-model pass with speculative decoding, which preserves the target's exact distribution.",
qa: [
 ["Why is LLM decoding memory-bound?", "Each token reads all weights from VRAM but does only ~2 FLOPs per parameter, far below what the GPU's compute can handle per byte.", ""],
 ["What are VRAM and SRAM in a GPU?", "VRAM (HBM) is large, slower memory holding the model; SRAM is a tiny, very fast on-chip scratchpad where computation happens.", ""],
 ["How many FLOPs per generated token?", "About 2 × parameters (one multiply and one add per weight).", ""],
 ["Prefill vs decode?", "Prefill processes all prompt tokens in parallel (compute-heavy, sets time to first token); decode generates one token at a time (memory-bound, sets time per token).", ""],
 ["Why does batching help?", "Weights are loaded once and reused for many requests, multiplying throughput until the GPU becomes compute-bound (the knee).", ""],
 ["Why cache only K and V?", "Future tokens attend to all past keys and values, but past queries are never needed again.", ""],
 ["What does the KV cache cost?", "Memory: 2 × layers × heads × head dim × tokens × bytes per request, growing with context and batch.", ""],
 ["What is GQA?", "Grouped-query attention shares keys and values across groups of query heads, shrinking the KV cache.", ""],
 ["Continuous vs static batching?", "Static waits for the whole batch to finish, leaving idle slots; continuous refills slots as soon as requests complete.", ""],
 ["What problem does paged attention solve?", "Wasted KV-cache memory from reserving contiguous max-length blocks; it allocates small pages on demand.", ""],
 ["How does speculative decoding keep quality?", "Accept draft tokens with probability min(1, p/q) and resample rejections from the residual distribution, so output matches the target exactly.", ""],
 ["What makes a good draft model?", "Same family and tokenizer, much smaller, high acceptance rate (e.g. Qwen2.5 0.5B for 7B: 92%).", ""]
],
gloss: [
 ["VRAM / HBM", "GPU's large main memory holding model weights."],
 ["SRAM", "Tiny, very fast on-chip GPU memory."],
 ["Memory-bound", "Speed limited by moving data, not by computation."],
 ["Compute-bound", "Speed limited by arithmetic throughput."],
 ["Arithmetic intensity", "FLOPs performed per byte read from memory."],
 ["Prefill", "Processing all prompt tokens in one parallel pass."],
 ["Decode", "Generating output tokens one at a time."],
 ["KV cache", "Stored keys and values of past tokens."],
 ["GQA", "Grouped-query attention: shared K,V across query-head groups."],
 ["Continuous batching", "Adding new requests to free batch slots every step."],
 ["Paged attention", "Storing the KV cache in small on-demand pages (vLLM)."],
 ["Speculative decoding", "Draft model proposes tokens; target verifies in parallel."],
 ["Acceptance rate", "Share of draft tokens the target accepts."],
 ["Time to first token", "Latency until the first output token, mostly prefill."]
]
};
