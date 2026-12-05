window.NOTES = {
brand: "Lesson 03 · Pretraining",
footer: "A visual explanation of Session 3 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat): pretraining a 125M-parameter model from scratch on legal and educational text, built live with a coding agent on Modal GPUs, plus the separate live-coding video of a 12.3M model. Written from the transcripts and chat.",
hero: {
 h1: "Pretraining teaches a model to predict the next token on billions of tokens. In this session a coding agent did it end to end, data to deployed model, for tens of dollars, and the result proved why companies rarely pretrain.",
 lead: "Everyone builds along: a working folder, a <b>Modal</b> account for GPUs, a <b>Hugging Face</b> token with write access, and a coding agent given a written replication guide. The agent runs <b>phases</b>: smoke test → stream and clean data (US case law, SEC filings and a FineWeb-Edu slice: about 2.19B tokens, roughly 40/40/20) → deduplicate → train a <b>BPE tokenizer</b> (16,384 tokens) → tokenise into train/val shards → <b>train a Llama-like 125M decoder</b> (768 dims, 12 layers, 12 heads, RMSNorm, RoPE, SwiGLU) on <b>8×H100</b> → push to Hugging Face → host behind a web front end. Along the way: <b>cross-entropy loss and perplexity</b>, cost and time trade-offs, continuing training from a checkpoint, and why a 125M model can hold only a few tens of MB of usable knowledge.",
 three: "A pretraining run is a pipeline: clean and deduplicate data, train a tokenizer on it, tokenise into shards, train a decoder-only transformer to minimise next-token cross-entropy, then save, publish and host it. Perplexity (e to the average loss) says how many tokens the model is effectively choosing between. For most products, start from an existing model and fine-tune; pretrain only to learn or when no suitable base exists.",
 stations: [["setup", "Setup: tools and tokens", "Modal, Hugging Face, agent"], ["phases", "The pipeline phases", "Smoke test → hosted model", 1], ["data", "Data and cleaning", "2.19B tokens, 40/40/20"], ["arch", "The 125M architecture", "Llama-like decoder", 1], ["loss", "Loss and perplexity", "How wrong, how unsure", 1], ["compute", "GPUs, time and cost", "8×H100, minutes"], ["results", "What came out", "Fluent but useless"], ["mini", "12M by hand", "TinyStories mini GPT"], ["agent", "Working with agents", "Guides, skills, voice"]]
},
sections: [
{id: "setup", nav: "Setup", part: "Setup", h2: "A folder, three tokens and a written guide for the agent",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>VS Code working folder</b> reused for all later fine-tuning and bigger models.</li><li><b>Modal</b> account for cloud GPUs; set a usage limit (e.g. $50–100) so a bug can't run up a bill.</li><li><b>Hugging Face</b> access token with <b>write</b> permission, to push the model.</li><li>Keep tokens in <code>.env</code> / <code>.env.local</code>, never in a public repo.</li><li><b>tmux</b> session (macOS/Linux) so the agent keeps running if your terminal disconnects.</li></ul>
 </div><div>
 <div class="card"><h4>Instructions as files</h4><p>The instructor writes his initial instructions into <code>initial.txt</code> and a <code>replication guide.md</code>, then tells the coding agent to read them. Requirements in his prompt: plan in phases, plan total cost, minimise dataset-creation plus training time.</p></div>
 <div class="analogy"><h4>Analogy: hiring a contractor to build a room</h4><p>You hand over a written plan, a budget cap and the keys (tokens), then check each phase. You don't stand behind them dictating every brick.</p></div>
 </div></div>`},
{id: "phases", nav: "Phases", part: "The pretraining pipeline", h2: "Phases 0–4 run on CPU; GPUs only start at training",
 html: `<div class="two"><div data-w="phasesteps"></div>
 <div><div class="card"><h4>What can be reused next time?</h4><p>Cleaned data: yes, for a 500M model on the same corpus. Tokenised shards: only if the tokenizer and dataset are unchanged; add data or change the tokenizer and you must re-tokenise.</p></div>
 <div class="card"><h4>Continue training instead of restarting</h4><p>The instructor shared his 5-epoch checkpoint. Training one more epoch from it costs one epoch but gives an effectively 6-epoch model. Note the separate tokenizer must match.</p></div>
 <div class="card"><h4>Validation leakage question</h4><p>"What if my validation data was in your training data?" Then validation loss looks better than reality: keep validation separate from everything the model trained on.</p></div></div></div>`},
{id: "data", nav: "Data", part: "Data and cleaning", h2: "Domain text (legal filings and case law) plus clean general text",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Case law</b> (~863M tokens, 39%), <b>SEC filings</b> (~861M, 39%) and a <b>FineWeb-Edu</b> slice for fluent general English (~465M, 21%): about <b>2.19 billion tokens</b> in total, all streamed from Hugging Face rather than downloaded.</li><li>The original plan of 70/20/10 at 10B tokens was impossible: the two legal sources only hold about 2B clean tokens together. More "tokens seen" comes from extra epochs, not more data.</li><li>Text-level cleaning, then <b>deduplication</b> (detect repeated documents and boilerplate by counting unusual words or phrases that appear too often).</li><li>Train/val split ≈ 99% / 1%; tokenised train shards were about 270 MB.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: cooking dal</h4><p>Wash and pick out stones (cleaning), don't add the same lentils twice (dedup), then cook. Dirty or repeated input spoils the whole pot however good the recipe.</p></div>
 <div class="card"><h4>The tokenizer shows the domain</h4><p>Looking inside the trained tokenizer.json, legal words like "plaintiff" became single tokens. Tokens beginning with "Ġ" mean "a word preceded by a space" (Lesson 2).</p></div>
 </div></div>`},
{id: "arch", nav: "Architecture", part: "The 125M architecture", h2: "A Llama-like decoder: embeddings, 12 transformer blocks, projection back to the vocabulary",
 html: `<div class="two"><div data-w="archsteps"></div>
 <div><div class="card"><h4>Why these choices?</h4><p>Nothing magic: it resembles Llama models. You could use LayerNorm instead of RMSNorm, sinusoidal instead of rotary positions, 384 instead of 768 dims. Often "you build it, see if it works, and explain why after the fact".</p></div>
 <div class="card"><h4>SwiGLU vs ReLU</h4><p>SwiGLU is like a smooth ReLU; ReLU's hard corner at zero and dead negative side can hurt learning, so smoother activations often train better.</p></div>
 <div class="card"><h4>Two different 12s</h4><p>12 attention heads run in parallel inside each block; 12 blocks are stacked in series.</p></div></div></div>`},
{id: "loss", nav: "Loss + perplexity", part: "Cross-entropy loss and perplexity", h2: "Loss: how surprised the model was by the real next token. Perplexity: how many tokens it's effectively choosing between",
 html: `<div class="two"><div>
 <p>The model outputs a probability for every token in the vocabulary. If the true next token got probability p, the loss for that step is <b>−ln(p)</b>. Average over all tokens for the training loss.</p>
 <p><b>Perplexity = e<sup>average loss</sup></b>. If a model always gives the right token probability 1, perplexity is 1 (no doubt at all). If it spreads probability evenly over k tokens, perplexity is k.</p>
 <div class="card"><h4>Class example</h4><p>"cat sat on the mat": a model giving each right token 0.95 has perplexity ≈ 1.05; one giving 0.1 each has perplexity 10. Lower is better, but with a 16K vocabulary it's hard to get very low.</p></div>
 </div><div data-w="pplx"></div></div>`},
{id: "compute", nav: "GPUs + cost", part: "GPUs, time and cost", h2: "Parallel GPUs finish faster for about the same total cost",
 html: `<div class="two"><div>
 <ul class="clean"><li>The instructor picked <b>8×H100</b> on Modal: about 13–15 minutes per run, roughly a quarter of an hour's price (about $31/hour for the 8-GPU machine).</li><li><b>Data parallelism</b>: each GPU trains on different batches; gradients are combined. One GPU for 2 hours costs about the same as 8 GPUs for 15 minutes.</li><li>His 5-epoch run cost about <b>$57</b>; 2 epochs would be cheaper.</li><li>Tokenisation and cleaning used CPUs; only training needed GPUs.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: painting a wall with friends</h4><p>Eight painters each take a section and finish in a fraction of the time. You pay each for less time, so the total bill is about the same.</p></div>
 <div class="card"><h4>Close the laptop?</h4><p>If training runs fully on Modal, yes. But the agent's connection to Modal drops unless it runs inside tmux on an always-on machine.</p></div>
 </div></div>`},
{id: "results", nav: "Results", part: "What came out", h2: "Fluent legal-sounding English that answers nothing",
 html: `<div class="two"><div>
 <p>Prompt: "The plaintiff alleges that the defendant…", max 30–40 tokens. Output: grammatical, legal-sounding continuation, "completely useless" for answering questions, and impossible to tell if correct.</p>
 <div class="card"><h4>Why: a small model holds little</h4><p>Storage: 125M × 2 bytes = 250 MB of weights. But usable knowledge is roughly <b>2 bits per parameter</b>, about <b>25–30 MB</b>. Facts must come from RAG (Lesson 6).</p></div>
 <div class="card"><h4>Measuring domain knowledge</h4><p>One way: generate 1,000–5,000 multiple-choice questions from the domain and count how many the model answers correctly.</p></div>
 </div><div>
 <div class="card bad"><h4>Pretraining rarely pays off</h4><p>"In almost no cases is pretraining a great option." It's taught so you understand it. In industry, pick an existing model (ideally already trained on your kind of data, e.g. code) and fine-tune.</p></div>
 <div class="card"><h4>Reasoning in small models</h4><p>Not covered live; reasoning usually needs bigger models, though nothing technically forbids it at 5–10B.</p></div>
 </div></div>`},
{id: "mini", nav: "12M live-code", part: "Lecture: live-coding a 12.3M model on TinyStories", h2: "The same pipeline by hand, small enough to run on a laptop GPU or Colab",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Data</b>: TinyStories (~2.12M training stories, ~22K validation), streamed from Hugging Face; 99/1 split.</li><li><b>Tokenizer</b>: BPE with a <b>4,096</b> vocabulary. 16K would waste parameters on a 12M model; ~1.6K (a tenth) would be too small, so pick something in between.</li><li><b>Model</b>: a mini GPT with 6 blocks and 6 heads per block, about 12.3M parameters; attention and MLP each wrapped in a residual (x = x + attention(norm(x))).</li><li><b>Training</b>: batches of 32 sequences; every position predicts its next token and contributes to the loss; AdamW with <b>weight decay</b> applied to weight matrices but not to biases and norm parameters.</li><li><b>Check</b>: plot train and validation loss, then generate new tiny stories.</li></ul>
 </div><div>
 <div class="card"><h4>Debugging live</h4><p>The parameter count came out higher than expected, traced to the output projection not being tied to the embedding matrix. Counting parameters is a quick sanity check on your code.</p></div>
 <div class="card good"><h4>Why do it by hand once</h4><p>Writing every block yourself makes the 125M agent-built run (and any model card) readable: you know what each file and number means.</p></div>
 </div></div>`},
{id: "agent", nav: "Agents", part: "Working with coding agents", h2: "100% agent-written code, guided by written plans, skills and voice",
 html: `<div class="grid2">
 <div class="card"><h4>"I stopped writing code in March 2026"</h4><p>The instructor says every line in the pipeline was written by the agent; his job is the plan, the checks and the judgement.</p></div>
 <div class="card"><h4>Skills files</h4><p>Find the best way to do a task once with the agent, then capture it as a skill file so it repeats reliably (e.g. a RunPod skill that stops agents wasting GPU time).</p></div>
 <div class="card"><h4>Voice prompting</h4><p>He drafts prompts by talking (Whisper Flow dictation) while walking, then hands them to the agent. Better prompts come from clear thinking first.</p></div>
 <div class="card"><h4>Loop engineering</h4><p>An emerging style where agents run in loops on their own; still needs human checks at phase boundaries.</p></div>
 </div>`}
],
widgets: {
 phasesteps: {type: "steps", title: "Phases (as the agent planned them)", items: [
  ["0 · Smoke test", "<p>Run the cleaning code on a small slice locally to prove it works. No Modal needed.</p>"],
  ["1 · Stream data", "<p>Pull SEC, case-law and FineWeb-Edu data (CPU).</p>"],
  ["2 · Clean + deduplicate", "<p>Text cleaning, repeated-document and boilerplate removal (CPU).</p>"],
  ["3 · Train tokenizer", "<p>BPE with a 16,384-token vocabulary on the cleaned corpus (CPU).</p>"],
  ["4 · Tokenise", "<p>Turn text into token-ID shards: train (99%) and val (1%) (CPU).</p>"],
  ["5 · Pretrain", "<p>Train the 125M model on 8×H100 GPUs with data parallelism; save checkpoints.</p>"],
  ["6 · Publish", "<p>Push weights, config and tokenizer to Hugging Face.</p>"],
  ["7 · Host", "<p>A web front end (e.g. on Vercel) to try sentence completion.</p>"]]},
 archsteps: {type: "steps", title: "Inside the 125M model", items: [
  ["Token embeddings", "<p>16,384 tokens × 768 dims ≈ 12.6M parameters.</p>"],
  ["12 decoder blocks", "<p>Each: RMSNorm → multi-head causal attention (12 heads, RoPE on queries and keys) → RMSNorm → MLP with SwiGLU, with residual connections.</p>"],
  ["Final projection", "<p>768 → 16,384 logits: a score for every possible next token.</p>"],
  ["Total", "<p>About 125M parameters (250 MB at FP16).</p>"]]},
 pplx: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Loss and perplexity</h4><label class="field"><span>Probability the model gives the correct next token (average): <b id="vp">0.50</b></span><input type="range" id="p" min="0.01" max="0.99" step="0.01" value="0.5"></label><div class="ctx" id="pout"></div>`;
  const draw = () => { const p = +el.querySelector("#p").value; el.querySelector("#vp").textContent = p.toFixed(2);
   const loss = -Math.log(p), ppl = Math.exp(loss);
   el.querySelector("#pout").innerHTML = `<div class="ctxrow"><span>Cross-entropy loss −ln(p)</span><div class="t"><i style="width:${Math.min(100, loss / 4.6 * 100)}%"></i></div><span class="v">${loss.toFixed(2)}</span></div><div class="ctxrow"><span>Perplexity e^loss</span><div class="t"><i class="o" style="width:${Math.min(100, ppl)}%"></i></div><span class="v">${ppl.toFixed(1)}</span></div><p style="margin:8px 0 0">Perplexity ${ppl.toFixed(1)} ≈ the model is as unsure as picking among <b>${ppl.toFixed(0)}</b> equally likely tokens. The class's training loss fell from ~3.6 to ~2.6, i.e. perplexity from ~37 to ~13.</p>`; };
  el.querySelector("input").addEventListener("input", draw); draw(); }}
},
oneline: "Pretraining is a pipeline (smoke test, stream, clean and deduplicate, train a BPE tokenizer, tokenise into shards, train a decoder-only transformer on next-token cross-entropy with data-parallel GPUs, publish and host); perplexity = e^loss measures uncertainty; a 125M model holds only tens of MB of usable knowledge, so in practice you fine-tune existing models and add RAG.",
qa: [
 ["What are the phases of a pretraining pipeline?", "Smoke test, stream data, clean and deduplicate, train tokenizer, tokenise into train/val shards, train, publish, host.", ""],
 ["Which phases need GPUs?", "Only training; cleaning, tokenizer training and tokenisation run on CPU.", ""],
 ["Describe the course's 125M architecture.", "Llama-like decoder: 16,384-token embeddings at 768 dims, 12 blocks with RMSNorm, 12-head causal attention with RoPE on Q and K, SwiGLU MLP, and a projection to the vocabulary.", ""],
 ["What is cross-entropy loss for next-token prediction?", "−ln of the probability the model assigned to the true next token, averaged over tokens.", ""],
 ["What is perplexity?", "e raised to the average loss; roughly how many equally likely tokens the model is choosing between.", ""],
 ["Why use 8 GPUs if cost is similar?", "Data parallelism finishes much faster for about the same total GPU-hours.", ""],
 ["Can you reuse tokenised data for a bigger model?", "Only if the dataset and tokenizer are unchanged; cleaned text is reusable, tokens may not be.", ""],
 ["How much knowledge can a 125M model store?", "Roughly 2 bits per parameter, about 25–30 MB, so facts should come from RAG.", ""],
 ["Should companies pretrain their own models?", "Rarely; fine-tune an existing model that's close to the domain.", ""],
 ["How can you continue training cheaply?", "Resume from an existing checkpoint with the matching tokenizer and train more epochs.", ""],
 ["How can you measure domain knowledge?", "A large multiple-choice question set from the domain, scored by accuracy.", ""],
 ["What is SwiGLU and why use it?", "A smooth gated activation in the MLP that usually trains better than ReLU.", ""]
],
gloss: [
 ["Pretraining", "Training a model from scratch on next-token prediction over a large corpus."],
 ["Modal", "A cloud platform for running code on GPUs."],
 ["Deduplication", "Removing repeated documents or text from training data."],
 ["BPE tokenizer", "Byte-pair encoding: merges frequent character pairs into tokens."],
 ["Shard", "One chunk file of tokenised training data."],
 ["Decoder-only transformer", "A transformer that predicts each token from the ones before it."],
 ["RMSNorm", "A simpler normalisation than LayerNorm, used in Llama-style models."],
 ["RoPE", "Rotary position embedding applied to queries and keys."],
 ["SwiGLU", "A smooth gated activation used in the MLP block."],
 ["Cross-entropy loss", "−ln(probability of the correct token)."],
 ["Perplexity", "e^(average loss): effective number of choices."],
 ["Epoch", "One full pass over the training data."],
 ["Data parallelism", "Training on different batches across GPUs and combining gradients."],
 ["Checkpoint", "Saved model weights during or after training."]
]
};
