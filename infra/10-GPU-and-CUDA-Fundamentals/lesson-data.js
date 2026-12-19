LC_DATA.push({
n: "10",
big: "A GPU is a throughput machine: thousands of simple threads and very fast memory. Most AI workloads are limited by how fast data moves, not by arithmetic, so performance work is mostly about reusing data close to the cores.",
lead: "You don't need to write CUDA kernels for most AI roles at NVIDIA, but you must reason about GPUs: why a model is slow, why batching helps, why FlashAttention mattered, and what 'memory-bound' means. This lesson covers how a GPU differs from a CPU, the CUDA thread and memory model, the roofline model with real numbers, the tricks kernels use (coalescing, tiling, fusion), and multi-GPU communication.",
why: "NVIDIA interviews for AI and infrastructure roles probe this reasoning even for non-kernel positions, and it's the foundation for the inference-serving lesson that follows. It also helps any AI engineer explain cost and latency to their team.",
an: {t: "A huge kitchen with one narrow door", s: "Imagine a wedding kitchen with 500 cooks (GPU cores) who chop very fast. Vegetables come in through one door from the store room (memory bandwidth). If each cook does one quick chop per vegetable, they mostly stand waiting at the door: memory-bound. If each vegetable needs lots of work (fine dicing, cooking), the cooks are the limit: compute-bound. Keeping a basket of vegetables on each table (shared memory) and doing all the steps at once (fusion) means fewer trips to the store room."},
sections: [
 {id: "cpu-gpu", nav: "CPU vs GPU", part: "Hardware", h: "How a GPU differs from a CPU",
  blocks: [{table: {cols: ["", "CPU", "GPU"], rows: [
   ["Cores", "Tens of powerful cores", "Thousands of simple lanes grouped into streaming multiprocessors (SMs); an H100 SXM has 132 SMs"],
   ["Design goal", "Finish one task quickly (low latency): big caches, branch prediction", "Finish many similar tasks (high throughput): hide memory latency by switching between many threads"],
   ["Memory", "DDR, roughly 100–500 GB/s per socket", "HBM: about 3.35 TB/s on an H100 SXM (80 GB), more on newer parts"],
   ["Best at", "Branchy, sequential logic", "The same operation on lots of data: matrix multiplies, convolutions, attention"]]}},
   {callout: {t: "Numbers to quote carefully", s: "Rough figures for an H100 SXM: 80 GB HBM3 at about 3.35 TB/s, about 990 TFLOPS of dense BF16 tensor-core compute, and 900 GB/s of NVLink bandwidth per GPU. Say 'roughly' and check the current spec sheet if precision matters; newer generations (Blackwell) raise all of these."}}]},
 {id: "cuda", nav: "CUDA model", part: "Programming model", h: "The CUDA thread and memory model",
  blocks: [{list: ["A <b>kernel</b> is a function run by many threads. You launch it over a <b>grid</b> of <b>blocks</b>; each block has up to 1,024 threads and runs on one SM.", "Threads run in groups of 32 called <b>warps</b>, which execute the same instruction together (SIMT). If threads in a warp take different branches, the branches run one after another (<b>divergence</b>).", "An SM keeps many warps resident and switches to another warp whenever one waits for memory. Enough resident warps (<b>occupancy</b>) is how GPUs hide latency."]},
   {table: {cols: ["Memory", "Scope", "Speed and size (roughly)"], rows: [
    ["Registers", "One thread", "Fastest; limited per SM"],
    ["Shared memory / L1", "One block (on one SM)", "Very fast, programmer-managed; up to ~228 KB per SM on H100"],
    ["L2 cache", "Whole GPU", "Tens of MB (50 MB on H100)"],
    ["HBM (global memory)", "Whole GPU", "Large (80 GB+) but each access is slow; bandwidth is the usual bottleneck"],
    ["Host memory over PCIe", "CPU side", "Much slower (PCIe Gen5 x16 is ~64 GB/s each way): avoid transfers in the hot loop"]]}},
   {grid: [["Coalescing", "When the 32 threads of a warp read neighbouring addresses, the hardware combines them into a few wide transactions. Scattered reads waste bandwidth."], ["Tiling", "Load a tile of data into shared memory once and let every thread in the block reuse it many times, instead of each thread reading from HBM."], ["Fusion", "Combine several small operations (add bias, activation, scale) into one kernel so data is read and written once, not once per operation."], ["Launch overhead", "Each kernel launch costs microseconds; many tiny kernels waste time. CUDA Graphs record a sequence of launches and replay it cheaply."]], cols: 2}]},
 {id: "roofline", nav: "Roofline", part: "Performance model", h: "Memory-bound or compute-bound? The roofline",
  blocks: [{p: "<b>Arithmetic intensity</b> = floating-point operations per byte moved from memory. The roofline says: achievable FLOP/s = min(peak compute, memory bandwidth × intensity). Work below the 'ridge point' (peak ÷ bandwidth) is memory-bound."},
   {code: String.raw`def attainable_tflops(intensity_flop_per_byte, peak_tflops=989, bandwidth_tb_s=3.35):
    """Roofline for an H100-like GPU (dense BF16, approximate)."""
    return min(peak_tflops, bandwidth_tb_s * intensity_flop_per_byte)

def matmul_intensity(m, k, n, bytes_per_value=2):
    """(m x k) @ (k x n): 2mkn FLOPs; read both inputs once and write the output once."""
    flops = 2 * m * k * n
    bytes_moved = bytes_per_value * (m * k + k * n + m * n)
    return flops / bytes_moved

ridge = 989 / 3.35
print(f"ridge point ~{ridge:.0f} FLOP/byte")
for name, ai in [("elementwise add (1 FLOP per 6 bytes)", 1 / 6),
                 ("LLM decode, batch 1  (4096x4096 weights)", matmul_intensity(1, 4096, 4096)),
                 ("LLM decode, batch 64", matmul_intensity(64, 4096, 4096)),
                 ("big training matmul 8192^3", matmul_intensity(8192, 8192, 8192))]:
    print(f"{name:45s} intensity {ai:8.1f} -> {attainable_tflops(ai):6.1f} TFLOPS")`,
    title: "The roofline with rough H100 numbers",
    check: String.raw`assert 290 < ridge < 300
assert matmul_intensity(1, 4096, 4096) < 1.01                         # batch-1 decode: ~1 FLOP/byte
assert attainable_tflops(matmul_intensity(1, 4096, 4096)) < 4         # under 0.5% of peak
assert 60 < matmul_intensity(64, 4096, 4096) < 64                     # batching raises intensity ~linearly
assert attainable_tflops(matmul_intensity(8192, 8192, 8192)) == 989   # compute-bound`},
   {say: "Generating one token at batch size 1 multiplies a vector by every weight matrix, about one FLOP per byte of weights read. The H100's ridge point is around 300 FLOPs per byte, so decode uses well under one percent of the tensor cores: it's memory-bound. Batching many sequences reuses each weight read, which is why serving systems batch aggressively."}]},
 {id: "tiling", nav: "Exercise: tiling", part: "Why shared memory matters", h: "Exercise: count memory traffic with and without tiling",
  blocks: [{exercise: {id: "ex-tiling", title: "Naive vs tiled matrix multiply: count the global-memory loads",
   prompt: "Multiply two N×N matrices two ways while counting how many elements are loaded from 'global memory': naively (every multiply loads both inputs) and tiled (load T×T tiles once into a 'shared' buffer and reuse them). Results must match; tiled loads should be about T times fewer.",
   reqs: ["naive_matmul(A, B) returns (C, loads) where loads counts every element read from A or B", "tiled_matmul(A, B, T) loads each T×T tile of A and B into local lists once per use, counting those loads", "Both give the same C; loads(naive) = 2·N³ and loads(tiled) = 2·N³ / T"],
   hints: ["Naive: for i, j, k, read A[i][k] and B[k][j]: two loads per multiply.", "Tiled: for each output tile (I, J) and each K tile, copy the A tile (I, K) and B tile (K, J) into local buffers (T² loads each), then do T³ multiply-adds from the buffers."],
   code: String.raw`def naive_matmul(A, B):
    n = len(A)
    C = [[0] * n for _ in range(n)]
    loads = 0
    for i in range(n):
        for j in range(n):
            s = 0
            for k in range(n):
                s += A[i][k] * B[k][j]
                loads += 2
            C[i][j] = s
    return C, loads

def tiled_matmul(A, B, T):
    n = len(A)
    assert n % T == 0
    C = [[0] * n for _ in range(n)]
    loads = 0
    for I in range(0, n, T):
        for J in range(0, n, T):
            for K in range(0, n, T):
                # "shared memory": copy one tile of A and one tile of B
                a = [[A[I + r][K + c] for c in range(T)] for r in range(T)]
                b = [[B[K + r][J + c] for c in range(T)] for r in range(T)]
                loads += 2 * T * T
                for r in range(T):
                    for c in range(T):
                        C[I + r][J + c] += sum(a[r][x] * b[x][c] for x in range(T))
    return C, loads`,
   tests: String.raw`import random
random.seed(3)
N = 32
A = [[random.randint(-5, 5) for _ in range(N)] for _ in range(N)]
B = [[random.randint(-5, 5) for _ in range(N)] for _ in range(N)]
C1, naive_loads = naive_matmul(A, B)
for T in (4, 8, 16):
    C2, tiled_loads = tiled_matmul(A, B, T)
    assert C1 == C2
    assert naive_loads == 2 * N ** 3
    assert tiled_loads == 2 * N ** 3 // T          # T times fewer global loads`,
   cx: "Both do N³ multiply-adds. Global loads drop from 2N³ to 2N³/T, limited in practice by how big a tile fits in shared memory and registers.",
   follow: [["Why not make T as large as possible?", "Tiles must fit in shared memory and registers per SM; bigger tiles mean fewer blocks resident (lower occupancy). Libraries like cuBLAS and CUTLASS tune tile shapes per GPU."],
    ["How do tensor cores change this?", "They multiply small matrix fragments per instruction at much higher throughput, which makes the memory side even more important, so tiling and data reuse matter more, not less."],
    ["How is this related to FlashAttention?", "Same idea applied to attention: tile Q, K and V into on-chip memory, compute softmax incrementally, and never write the full N×N attention matrix to HBM."]]}}]},
 {id: "flash", nav: "FlashAttention and multi-GPU", part: "Putting it together", h: "FlashAttention, precision and multi-GPU",
  blocks: [{grid: [
   ["FlashAttention", "Standard attention writes an N×N score matrix to HBM and reads it back. FlashAttention processes blocks of Q, K and V in shared memory with an online softmax, so it never stores the full matrix: exact results, far less memory traffic, and memory that grows linearly with sequence length."],
   ["Lower precision", "FP32 → TF32, BF16 and FP16 → FP8 (Hopper) → FP4 (Blackwell). Fewer bytes per value means more values per second through memory and faster tensor-core math, with care for accuracy (scaling factors, keeping sensitive parts in higher precision)."],
   ["Multi-GPU links", "GPUs in a server talk over NVLink and NVSwitch (hundreds of GB/s); servers talk over InfiniBand or fast Ethernet. NCCL implements collectives like all-reduce on top."],
   ["Profiling", "Nsight Systems shows the timeline (gaps, transfers, launch overhead); Nsight Compute shows one kernel's memory and compute use against the roofline."]], cols: 2}]}
],
cards: [
 {id: "c-i10-1", q: "Grid, block, warp?", a: "A kernel runs over a grid of blocks; a block (≤1,024 threads) runs on one SM; threads execute in warps of 32 in lockstep."},
 {id: "c-i10-2", q: "What is the roofline model?", a: "Attainable FLOP/s = min(peak compute, bandwidth × arithmetic intensity); below the ridge point (≈300 FLOP/byte on H100 BF16) you're memory-bound."},
 {id: "c-i10-3", q: "Why is batch-1 LLM decode memory-bound?", a: "It's a vector-matrix product: about 1 FLOP per byte of weights read, far below the ridge point. Batching reuses each weight read across sequences."},
 {id: "c-i10-4", q: "What does FlashAttention change?", a: "Tiles Q/K/V in on-chip memory with an online softmax, never materialising the N×N matrix in HBM: exact, less memory traffic, linear memory."}]
});
