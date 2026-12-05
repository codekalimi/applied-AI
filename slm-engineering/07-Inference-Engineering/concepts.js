window.CONCEPTS = [
{
 id: "memory-bound-decoding", emoji: "🚚", name: "Memory-bound decoding",
 lead: "Generating each token reads every weight from GPU memory but does only about 2 FLOPs per parameter, so speed is limited by memory bandwidth, not compute; the GPU idles most of the time with one user.",
 analogy: {emoji: "🧑‍🍳", title: "a chef with a tiny counter", paras: [
  "Ingredients are in a storeroom down the corridor; the counter holds one tray. The chef cooks fast but spends most of the evening walking to fetch trays."],
  punch: "Most time is fetching, not cooking."},
 why: {compare: {head: ["Model", "FLOPs/token", "FP16 bytes read"], rows: [["125M", "0.25 G", "0.25 GB"], ["500M", "1 G", "1 GB"], ["2.6B", "5.2 G", "5.2 GB"]]}},
 steps: ["FLOPs per token ≈ 2 × params.", "Bytes per token ≈ model size.", "Ratio ≈ 1 FLOP/byte at batch 1.", "GPU wants hundreds of FLOPs/byte.", "So: quantise, batch, speculate."],
 uses: [{t: "Explaining slow serving", rows: [["Fix", "Batching and quantisation, not more FLOPs"]]}],
 tools: "Roofline reasoning, profiler.",
 helps: ["Choosing the right optimisation"],
 hurts: ["Assuming bigger compute GPUs alone fix latency"],
 oneliner: "Single-user decoding is memory-bound (each token streams all weights for ~2 FLOPs per parameter), so I speed it up by reading fewer bytes or doing more work per read.",
 hook: "Most time is fetching, not cooking."
},
{
 id: "prefill-decode", emoji: "📖", name: "Prefill vs decode",
 lead: "Prefill processes all prompt tokens in one parallel pass (compute-heavy, sets time to first token); decode generates tokens one at a time (memory-bound, sets time per output token).",
 analogy: {emoji: "📝", title: "reading the question vs writing the essay", paras: [
  "You read the whole exam question in one glance, but write the answer word by word, each depending on the last."],
  punch: "Read in one go, write word by word."},
 why: {compare: {head: ["", "Prefill", "Decode"], rows: [["Parallel?", "Yes", "No"], ["Bound", "Compute", "Memory"], ["Latency metric", "Time to first token", "Time per token"]]}},
 steps: ["Run the prompt through in one pass.", "Store its K,V in the cache.", "Generate one token.", "Append its K,V; repeat.", "Chunk prefill if the prompt is huge."],
 uses: [{t: "RAG app", rows: [["Long retrieved context", "Raises time to first token"]]}],
 tools: "vLLM chunked prefill, prefix caching.",
 helps: ["Diagnosing which latency is bad"],
 hurts: ["Optimising decode when prefill is the problem"],
 oneliner: "I separate prefill (parallel over the prompt, compute-bound, time to first token) from decode (sequential, memory-bound, time per token) and optimise whichever is hurting.",
 hook: "Read in one go, write word by word."
},
{
 id: "kv-cache-gqa", emoji: "🗄️", name: "KV cache (and GQA)",
 lead: "Store the keys and values of past tokens so each new token only computes its own; past queries are never needed again. It trades memory (2·L·H·D·T·bytes per request) for avoiding quadratic recomputation. GQA shares K,V across query heads to shrink it.",
 analogy: {emoji: "📓", title: "class notes", paras: [
  "Instead of re-reading every textbook chapter before answering each new question, you keep notes from earlier chapters and only read the new page."],
  punch: "Keep notes, read only the new page."},
 why: {compare: {head: ["n tokens", "K,V computations without cache", "With cache"], rows: [["10", "55", "10"], ["100", "5,050", "100"], ["1,000", "500,500", "1,000"]]}},
 steps: ["Prefill computes K,V for the prompt; store them.", "For each new token compute q, k, v.", "Attend q to all cached K,V.", "Append the new k, v.", "Budget memory per request × concurrency."],
 uses: [{t: "125M model", rows: [["Per token", "~36 KB"], ["1,024 tokens", "~37 MB per user"]]}],
 tools: "Every inference engine; GQA models (Llama, Qwen).",
 helps: ["Fast decode"],
 hurts: ["Memory at long contexts and high concurrency"],
 oneliner: "The KV cache stores past keys and values so each token computes only its own, turning quadratic recomputation linear at the cost of memory, which GQA and paging reduce.",
 hook: "Keep notes, read only the new page."
},
{
 id: "continuous-batching", emoji: "🔄", name: "Batching and continuous batching",
 lead: "Batching reuses each weight read for many requests, raising throughput until the GPU becomes compute-bound (the knee). Continuous batching fills a slot the moment its request finishes, instead of waiting for the whole batch.",
 analogy: {emoji: "🍽️", title: "seating a restaurant", paras: [
  "Static batching seats a group and waits until the slowest diner finishes before seating anyone new. Continuous batching seats the next customer as soon as any table frees."],
  punch: "Seat the next guest the moment a table frees."},
 why: {paras: ["Static batches leave slots idle when short answers finish early, dragging down utilisation. Continuous batching keeps every slot working."]},
 steps: ["Queue incoming requests.", "Run a batch step for all active requests.", "When one finishes, insert a waiting request next step.", "Stay below the compute knee for latency.", "Monitor utilisation and queue depth."],
 uses: [{t: "vLLM", rows: [["Feature", "In-flight batching by default"]]}],
 tools: "vLLM, SGLang, TensorRT-LLM.",
 helps: ["Throughput and cost per token"],
 hurts: ["Per-user latency beyond the knee"],
 oneliner: "Batching reuses each weight load across requests until the compute knee, and continuous batching refills finished slots every step so the GPU never idles.",
 hook: "Seat the next guest the moment a table frees."
},
{
 id: "paged-attention", emoji: "📄", name: "Paged attention",
 lead: "Store each request's KV cache in small fixed-size pages allocated on demand, instead of one contiguous block reserved for the maximum length, so far more requests fit in GPU memory (the key idea in vLLM).",
 analogy: {emoji: "🍛", title: "plates brought course by course", paras: [
  "Don't lay out a 10-course table setting for a guest who might only order soup. Bring plates as courses arrive and reuse cleared ones."],
  punch: "Plates as needed, not reserved."},
 why: {paras: ["Contiguous max-length reservations waste most of the KV memory (requests rarely reach max length) and fragment it. Paging cuts waste so concurrency rises."]},
 steps: ["Split KV memory into pages.", "Allocate pages as a request generates tokens.", "Keep a page table per request.", "Free pages when the request ends.", "Share pages for common prefixes."],
 uses: [{t: "High-concurrency serving", rows: [["Effect", "More requests per GPU"]]}],
 tools: "vLLM.",
 helps: ["Memory efficiency, concurrency"],
 hurts: ["Nothing major; it's the default in modern engines"],
 oneliner: "Paged attention stores the KV cache in on-demand pages like virtual memory, eliminating the waste of reserving max-length blocks, which is why vLLM fits many more requests.",
 hook: "Plates as needed, not reserved."
},
{
 id: "speculative-decoding", emoji: "🔮", name: "Speculative decoding",
 lead: "A small draft model proposes k tokens; the big target model scores them all in one parallel pass, accepting each with probability min(1, p/q) and resampling the first rejection, so you get several tokens per big-model pass with exactly the target's output distribution.",
 analogy: {emoji: "✍️", title: "a junior drafting, a senior approving", paras: [
  "A junior writes the next few lines quickly; the senior reads them all at once, keeps the good ones and rewrites from the first mistake. When the junior is good, the senior barely writes."],
  punch: "Junior drafts, senior approves."},
 why: {compare: {head: ["Draft quality", "Tokens per target pass"], rows: [["Strong (92% accepted)", "Close to k+1"], ["Weak", "Slightly above 1 (e.g. 6 in 5 = 1.2)"]]}},
 steps: ["Draft generates k tokens.", "Target scores them in one pass.", "Accept left to right with min(1, p/q).", "At first rejection, sample from (p − q) normalised; stop.", "If all accepted, take a bonus token."],
 uses: [{t: "Class demo", rows: [["Target / draft", "Qwen2.5 7B / 0.5B"], ["Acceptance", "92%"]]}],
 tools: "vLLM, Hugging Face assisted generation.",
 helps: ["Lower latency with identical outputs"],
 hurts: ["Mismatched drafts (different tokenizer, low acceptance)"],
 oneliner: "Speculative decoding has a small draft propose k tokens that the target verifies in one parallel pass with min(1, p/q) acceptance and residual resampling, giving multiple tokens per big-model pass with no quality change.",
 hook: "Junior drafts, senior approves."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "memory-bound-decoding": {
  alt: "A large VRAM storeroom on the left connected by a long corridor to a tiny SRAM counter where a chef stands; most of the path is labelled 'waiting'.",
  key: [["Storeroom", "VRAM (weights)"], ["Corridor", "memory bandwidth"], ["Counter", "SRAM + compute"]],
  draw: I => [
   I.box(20, 60, 170, 170, "VRAM (GBs)"), I.stack(60, 190, 4, {w: 50, h: 40}),
   `<path d="M190 145 H400" class="thick dash" fill="none"/>`, I.tag(295, 120, "waiting…", {w: 100, soft: true}),
   I.box(400, 100, 90, 90, "SRAM", {accent: true}), I.text(445, 165, "20–40 MB", {size: 11}),
   I.person(540, 160, {c: "orange", label: "compute"})
  ]},
 "prefill-decode": {
  alt: "Left: a row of prompt tokens entering a box all at once (prefill). Right: output tokens appearing one at a time with arrows between them (decode).",
  key: [["All at once", "prefill"], ["One by one", "decode"]],
  draw: I => [
   ...["what", "is", "the", "time"].map((t, i) => I.box(20 + i * 62, 60, 56, 36, t, {titleY: 22})), I.arrow(140, 100, 140, 150),
   I.box(60, 150, 160, 50, "prefill (parallel)", {titleY: 30}),
   ...["it", "is", "10", "AM"].map((t, i) => [I.box(330 + i * 66, 150, 54, 40, t, {titleY: 24, accent: i === 3}), i < 3 ? I.arrow(386 + i * 66, 170, 394 + i * 66, 170) : ""]),
   I.text(460, 120, "decode (one at a time)", {size: 13, weight: 600}),
   I.tag(300, 260, "read in one go, write word by word", {w: 270})
  ]},
 "kv-cache-gqa": {
  alt: "A notebook with rows K1..K4 and V1..V4 already filled; a new query arrow points at all of them, and a new K5/V5 row is being appended.",
  key: [["Filled rows", "cached keys and values"], ["New row", "current token's K,V"], ["Arrow", "new query attends to all"]],
  draw: I => [
   I.box(200, 30, 220, 230, "KV cache"),
   ...[1, 2, 3, 4].map(i => [I.text(255, 55 + i * 34, "K" + i, {size: 14, weight: 600}), I.text(365, 55 + i * 34, "V" + i, {size: 14, weight: 600})]),
   `<rect x="215" y="225" width="190" height="28" rx="6" class="f-orange"/>`, I.text(310, 240, "K5 · V5 (new)", {size: 13, weight: 600}),
   I.box(30, 110, 110, 60, "q5", {accent: true}), I.arrow(144, 140, 214, 140, {accent: true}),
   I.tag(510, 140, "no recompute", {w: 120})
  ]},
 "continuous-batching": {
  alt: "A grid of user slots over time steps: in the static version some cells are empty grey after users finish; in the continuous version new users fill those cells.",
  key: [["Grey cells", "idle slots (static)"], ["Orange cells", "new requests filling slots"]],
  draw: I => [
   I.text(150, 30, "static", {size: 14, weight: 600}), I.text(450, 30, "continuous", {size: 14, weight: 600}),
   ...[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => { const end = [5, 2, 3, 5][r]; return `<rect x="${40 + c * 44}" y="${50 + r * 50}" width="38" height="40" rx="5" class="${c < end ? "f-sky" : "box-d"}"/>`; })),
   ...[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => { const end = [5, 2, 3, 5][r]; return `<rect x="${340 + c * 44}" y="${50 + r * 50}" width="38" height="40" rx="5" class="${c < end ? "f-sky" : "f-orange"}"/>`; })),
   I.tag(300, 272, "seat the next guest at once", {w: 220})
  ]},
 "paged-attention": {
  alt: "Left: two long contiguous memory bars mostly empty (reserved). Right: memory split into small pages, each request using only the pages it needs.",
  key: [["Long mostly-empty bars", "contiguous reservation waste"], ["Small pages", "on-demand allocation"]],
  draw: I => [
   I.text(150, 35, "reserved", {size: 14, weight: 600}),
   ...[0, 1].map(i => [`<rect x="30" y="${60 + i * 70}" width="240" height="40" rx="6" class="box-d"/>`, `<rect x="30" y="${60 + i * 70}" width="${[70, 50][i]}" height="40" rx="6" class="f-sky"/>`]),
   I.text(445, 35, "paged", {size: 14, weight: 600}),
   ...Array.from({length: 15}, (_, i) => `<rect x="${340 + (i % 5) * 46}" y="${60 + Math.floor(i / 5) * 50}" width="40" height="40" rx="5" class="${i < 3 ? "f-sky" : i < 5 ? "f-orange" : "box"}"/>`),
   I.tag(300, 265, "plates as needed, not reserved", {w: 240})
  ]},
 "speculative-decoding": {
  alt: "A junior writing four tokens quickly; a senior checks them in one pass with ticks on the first three and a cross on the fourth, which gets rewritten.",
  key: [["Junior", "draft model"], ["Ticks", "accepted tokens"], ["Cross", "first rejection, resampled"]],
  draw: I => [
   I.person(60, 120, {c: "sky", label: "draft 0.5B"}),
   ...["the", "time", "is", "9"].map((t, i) => [I.box(130 + i * 80, 70, 70, 44, t, {titleY: 28}), i < 3 ? I.tick(165 + i * 80, 140) : I.cross(165 + i * 80, 140)]),
   I.box(370, 170, 70, 40, "10", {accent: true, titleY: 26}), I.arrow(405, 152, 405, 166, {accent: true}),
   I.person(540, 120, {c: "orange", label: "target 7B"}),
   I.tag(250, 260, "junior drafts, senior approves", {w: 240})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
