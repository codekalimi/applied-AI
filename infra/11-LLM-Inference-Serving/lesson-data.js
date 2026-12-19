LC_DATA.push({
n: "11",
big: "LLM serving is a memory-management problem: weights and the KV cache compete for GPU memory, decode is limited by memory bandwidth, and every serving trick (batching, paging, quantization, speculation) is about doing more useful work per byte moved.",
lead: "This lesson explains what happens when a GPU serves an LLM: the two phases of generation, how big the KV cache gets, why continuous batching and PagedAttention transformed throughput, and what quantization, speculative decoding and model parallelism trade. You'll finish with a sizing calculator you can use in any design interview: 'How many GPUs do we need for this model at this traffic?'.",
why: "This is the heart of NVIDIA's inference software (TensorRT-LLM, Triton, Dynamo, NIM) and of every AI infrastructure or LLM platform role. Being able to size a deployment with real numbers is a strong senior signal.",
an: {t: "A restaurant kitchen at dinner rush", s: "Reading all the orders at once is quick (prefill). Cooking each dish one step at a time is slow, and the chef must walk to the pantry for every step (decode reads all weights per token). A smart kitchen cooks many tables' dishes in the same trip to the pantry (batching), seats a new table the moment one leaves instead of waiting for the whole room to finish (continuous batching), and keeps each table's notes on small reusable cards instead of reserving a whole notebook per table (PagedAttention)."},
sections: [
 {id: "phases", nav: "Prefill and decode", part: "Two phases", h: "Prefill and decode",
  blocks: [{table: {cols: ["", "Prefill", "Decode"], rows: [
   ["What", "Process the whole prompt in one forward pass; build its KV cache; produce the first token", "Generate one token per step per sequence, appending to the KV cache"],
   ["Bottleneck", "Compute (many tokens per weight read)", "Memory bandwidth (read all weights and the KV cache for each step)"],
   ["Latency metric", "Time to first token (TTFT)", "Time per output token (TPOT), also called inter-token latency"],
   ["Grows with", "Prompt length (attention is quadratic in it)", "Output length × per-step time"]]}},
   {p: "Other metrics: <b>throughput</b> (tokens per second per GPU), <b>goodput</b> (requests per second that meet the latency targets), and <b>cost per million tokens</b>. Throughput and latency pull against each other: bigger batches raise throughput but slow each step."}]},
 {id: "kv", nav: "KV cache", part: "Memory", h: "The KV cache and memory budget",
  blocks: [{p: "For each token, each layer stores a key and a value vector for every key-value head. <b>KV bytes per token = 2 × layers × KV heads × head dimension × bytes per value.</b> Grouped-query attention (GQA) shares KV heads across query heads, which shrinks this a lot."},
   {table: {cols: ["Model (FP16/BF16)", "Layers · KV heads · head dim", "KV per token", "8K-token sequence", "Weights"], rows: [
    ["Llama 2 7B (no GQA)", "32 · 32 · 128", "512 KiB", "4 GiB", "~13.5 GB"],
    ["Llama 3 8B (GQA)", "32 · 8 · 128", "128 KiB", "1 GiB", "~16 GB"],
    ["Llama 3 70B (GQA)", "80 · 8 · 128", "320 KiB", "2.5 GiB", "~141 GB"]]}},
   {callout: {t: "The consequence", s: "A 70B model in BF16 doesn't fit on one 80 GB GPU, and even the 8B model leaves room for only a few dozen 8K-token conversations at once. KV cache memory, not compute, usually decides how many users a GPU can serve."}}]},
 {id: "batching", nav: "Batching and paging", part: "Throughput", h: "Continuous batching and PagedAttention",
  blocks: [{list: ["<b>Static batching</b> starts a batch together and waits until its longest output finishes; short requests sit idle and new requests wait.", "<b>Continuous (in-flight) batching</b> schedules per decode step: finished sequences leave and waiting ones join immediately. GPUs stay full and queueing time drops.", "<b>PagedAttention</b> (vLLM) stores the KV cache in fixed-size blocks (16 tokens by default) mapped through a block table, like virtual memory pages. No large contiguous reservations, almost no wasted memory, and blocks can be shared between sequences with the same prefix (prefix caching).", "<b>Chunked prefill</b> splits long prompts into pieces mixed with decode steps, so one long prompt doesn't stall everyone's token stream.", "<b>Disaggregated serving</b> runs prefill and decode on separate GPU pools sized for each, transferring the KV cache between them (NVIDIA Dynamo and other stacks support this)."]},
   {code: String.raw`def static_batching_steps(lengths, batch_size):
    """Each batch runs until its longest request finishes."""
    steps = 0
    for i in range(0, len(lengths), batch_size):
        steps += max(lengths[i:i + batch_size])
    return steps

def continuous_batching_steps(lengths, batch_size):
    """Every step, finished requests leave and waiting ones take their slots."""
    waiting, running, steps = list(lengths), [], 0
    while waiting or running:
        while waiting and len(running) < batch_size:
            running.append(waiting.pop(0))
        steps += 1
        running = [r - 1 for r in running if r > 1]
    return steps

lengths = [20, 400, 30, 25, 380, 15, 40, 35, 390, 20, 25, 30]   # output tokens per request
print("static:", static_batching_steps(lengths, 4), "continuous:", continuous_batching_steps(lengths, 4))`,
    title: "Static vs continuous batching (decode steps to finish 12 requests)",
    check: String.raw`s, c = static_batching_steps(lengths, 4), continuous_batching_steps(lengths, 4)
assert s == 400 + 380 + 390 and c < 0.6 * s
assert continuous_batching_steps([5, 5, 5, 5], 4) == 5 == static_batching_steps([5, 5, 5, 5], 4)`}]},
 {id: "tricks", nav: "Quantization, speculation, parallelism", part: "More techniques", h: "Quantization, speculative decoding and parallelism",
  blocks: [{table: {cols: ["Technique", "What it does", "Trade-off"], rows: [
   ["Weight quantization (INT8, INT4 via AWQ/GPTQ; FP8 on Hopper; FP4 on Blackwell)", "Fewer bytes per weight: fits on fewer GPUs and speeds up memory-bound decode", "Some quality loss; needs evaluation on your tasks (Course on evals)"],
   ["KV cache quantization (e.g. FP8)", "Roughly doubles the number of sequences that fit", "Small accuracy risk on long contexts"],
   ["Speculative decoding", "A small draft model (or extra heads, or n-gram lookup) proposes several tokens; the big model checks them in one pass and keeps the accepted prefix", "Faster only when acceptance is high; the right acceptance rule keeps the output distribution unchanged"],
   ["Tensor parallelism", "Split each layer's matrices across GPUs in one server; all-reduce after layers", "Needs fast NVLink; communication grows with GPU count"],
   ["Pipeline parallelism", "Put different layers on different GPUs or servers", "Pipeline bubbles; adds latency; good across servers"],
   ["Expert parallelism (MoE models)", "Different experts on different GPUs", "All-to-all communication; load balancing across experts"],
   ["Prefix caching", "Reuse KV blocks for shared prompts (system prompts, few-shot examples)", "Memory for the cache; great for chat and RAG"]]}},
   {table: {cols: ["Serving stack", "Notes"], rows: [
    ["vLLM", "Open source; PagedAttention, continuous batching, prefix caching, many models and hardware targets"],
    ["SGLang", "Open source; RadixAttention prefix sharing, fast structured outputs"],
    ["TensorRT-LLM", "NVIDIA's optimised LLM runtime: fused kernels, FP8/FP4, in-flight batching, speculative decoding"],
    ["Triton Inference Server", "NVIDIA's general model server (many frameworks, dynamic batching, ensembles), often fronting TensorRT-LLM"],
    ["NVIDIA Dynamo", "Distributed inference framework for multi-GPU, multi-node serving: disaggregated prefill/decode, KV-aware routing"],
    ["NVIDIA NIM", "Prepackaged inference microservices with optimised engines and standard APIs"]]}}]},
 {id: "sizing", nav: "Exercise: sizing", part: "Design interviews", h: "Exercise: an inference sizing calculator",
  blocks: [{exercise: {id: "ex-sizing", title: "How many users fit on a GPU, and how fast can it decode?",
   prompt: "Write functions to size an LLM deployment: KV bytes per token, weight bytes, the number of concurrent sequences that fit in GPU memory, and a memory-bandwidth upper bound on decode throughput.",
   reqs: ["kv_bytes_per_token(layers, kv_heads, head_dim, bytes_per_value)", "weight_bytes(params, bytes_per_value)", "max_sequences(gpu_mem_gb, weights_gb, kv_per_token, context_tokens, overhead_frac=0.1): how many full-length sequences fit after weights and a reserve", "decode_tokens_per_sec_bound(batch, weights_gb, kv_gb_per_seq_read, bandwidth_tb_s): each step reads all weights once plus each sequence's KV cache, and produces one token per sequence"],
   hints: ["Use 1 GB = 1e9 bytes for hardware numbers (bandwidth and memory are quoted in decimal units), but KiB for KV-per-token figures.", "Step time ≈ bytes read per step ÷ bandwidth; tokens per second = batch ÷ step time. It's an upper bound: real systems reach a fraction of it."],
   code: String.raw`def kv_bytes_per_token(layers, kv_heads, head_dim, bytes_per_value=2):
    return 2 * layers * kv_heads * head_dim * bytes_per_value     # K and V

def weight_bytes(params, bytes_per_value=2):
    return params * bytes_per_value

def max_sequences(gpu_mem_gb, weights_gb, kv_per_token, context_tokens, overhead_frac=0.1):
    usable = gpu_mem_gb * 1e9 * (1 - overhead_frac) - weights_gb * 1e9
    if usable <= 0:
        return 0
    return int(usable // (kv_per_token * context_tokens))

def decode_tokens_per_sec_bound(batch, weights_gb, kv_gb_per_seq_read, bandwidth_tb_s):
    bytes_per_step = (weights_gb + batch * kv_gb_per_seq_read) * 1e9
    step_seconds = bytes_per_step / (bandwidth_tb_s * 1e12)
    return batch / step_seconds`,
   tests: String.raw`# KV per token for the models in the table
assert kv_bytes_per_token(32, 8, 128) == 128 * 1024              # Llama 3 8B: 128 KiB
assert kv_bytes_per_token(80, 8, 128) == 320 * 1024              # Llama 3 70B: 320 KiB
assert kv_bytes_per_token(32, 32, 128) == 512 * 1024             # Llama 2 7B: 512 KiB
assert kv_bytes_per_token(32, 8, 128) * 8192 == 2 ** 30          # 8K tokens = 1 GiB

# Weights: 8B params in BF16 = 16 GB; a 70B model in BF16 does not fit on one 80 GB GPU
assert weight_bytes(8e9) == 16e9
assert max_sequences(80, 140, kv_bytes_per_token(80, 8, 128), 8192) == 0
# ...but at 4-bit weights (~35 GB) it can hold a few 8K conversations
assert 0 < max_sequences(80, 35, kv_bytes_per_token(80, 8, 128), 8192) < 20

# Llama 3 8B on an 80 GB GPU: roughly 50 conversations of 8K tokens
n8 = max_sequences(80, 16, kv_bytes_per_token(32, 8, 128), 8192)
assert 45 <= n8 <= 55

# Decode bound on ~3.35 TB/s: batch 1 is ~200 tokens/s; batching multiplies throughput
kv_1k = kv_bytes_per_token(32, 8, 128) * 1000 / 1e9              # ~1k tokens of context per sequence
b1 = decode_tokens_per_sec_bound(1, 16, kv_1k, 3.35)
b32 = decode_tokens_per_sec_bound(32, 16, kv_1k, 3.35)
assert 190 < b1 < 215
assert b32 > 20 * b1`,
   cx: "Constant-time arithmetic. The value is in the assumptions you state out loud.",
   follow: [["Peak traffic is 200 concurrent conversations of up to 8K tokens on Llama 3 8B. How many GPUs?", "About 50 per 80 GB GPU by memory, so 4 GPUs plus headroom (say 5–6) and a check that per-token latency at that batch meets the target; FP8 KV cache or shorter average contexts would need fewer."],
    ["Why is the decode bound optimistic?", "It ignores compute limits at large batch, attention kernel efficiency, scheduling gaps and communication. Real systems often reach 50–80% of memory bandwidth."],
    ["What would you measure in a load test?", "TTFT and TPOT percentiles versus request rate, throughput, goodput at the SLO, GPU memory use and KV cache hit rate, and queue time."]]}}]}
],
cards: [
 {id: "c-i11-1", q: "Prefill vs decode?", a: "Prefill processes the prompt in parallel (compute-bound, sets TTFT); decode generates one token per step reading all weights and the KV cache (memory-bound, sets TPOT)."},
 {id: "c-i11-2", q: "KV cache bytes per token formula and Llama 3 8B value?", a: "2 × layers × KV heads × head dim × bytes; Llama 3 8B in BF16: 128 KiB per token, 1 GiB per 8K tokens."},
 {id: "c-i11-3", q: "What did continuous batching and PagedAttention fix?", a: "Continuous batching refills finished slots every step (no waiting for the longest request); PagedAttention stores KV in small blocks so memory isn't wasted and prefixes can be shared."},
 {id: "c-i11-4", q: "Tensor vs pipeline parallelism?", a: "Tensor: split each layer's matrices across GPUs in a server (needs NVLink, all-reduce per layer). Pipeline: different layers on different GPUs or servers (bubbles, more latency)."}]
});
