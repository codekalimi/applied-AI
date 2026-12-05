window.NOTES = {
brand: "Lesson 04 · Fine-tuning",
footer: "A visual explanation of Session 4 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat) on fine-tuning the course's 125M model and Gemma 2B, with the standalone lectures on perplexity, sampling techniques and LoRA. Written from the transcripts, the fine-tuning instructions shared in class and the course's interactive explainers.",
hero: {
 h1: "Pretraining taught the model language. Fine-tuning teaches it a job, using a hundredth of the data, and with LoRA and quantisation, a tiny slice of the memory.",
 lead: "Fine-tuning reuses a trained model and nudges its weights with a small, high-quality dataset: <b>question–answer pairs</b> in a chat format (system / user / assistant), tokenised with <b>the model's own tokenizer</b>, and trained with <b>loss masking</b> so only answer tokens count. Types: continued pretraining, instruction tuning, task SFT, preference tuning, and <b>RAFT</b> (answer only from given context, refuse otherwise). Small models are fully fine-tuned; big ones use <b>LoRA</b> (learn a low-rank update A·B instead of the full weight change) and <b>QLoRA</b> (LoRA on a 4-bit frozen base). Plus cost estimates, and how a model turns probabilities into text: <b>temperature, top-k, top-p</b>.",
 three: "Build a clean, diverse, deduplicated QA dataset (an LLM can generate it and a judge can check it), format it as chat turns, tokenise with the model's tokenizer, and mask the loss to answer tokens. Fully fine-tune small models; use LoRA or QLoRA for big ones so only small adapter matrices train on a quantised base. Sampling settings then decide how predictable or creative the outputs are.",
 stations: [["vs", "Fine-tune vs pretrain", "Small data, same loss"], ["data", "The fine-tuning dataset", "Chat format, model tokenizer"], ["mask", "Loss masking", "Only answers count", 1], ["types", "Types of fine-tuning", "Continued, instruction, task, RAFT"], ["lora", "LoRA", "Low-rank weight updates", 1], ["quant", "Quantisation and QLoRA", "Fit big models", 1], ["cost", "Cost and time", "6 · N · tokens"], ["sampling", "Sampling", "Temperature, top-k, top-p"], ["extras", "Lecture extras", "Bits, min-p, rank"]]
},
sections: [
{id: "vs", nav: "vs pretraining", part: "Fine-tuning vs pretraining", h2: "Same next-token loss, a tiny fraction of the data, starting from trained weights",
 html: `<div class="two"><div>
 <ul class="clean"><li>Fine-tuning data is about <b>1/100th to 1/1,500th</b> of pretraining data, so it's far cheaper.</li><li>You don't retrain from scratch: you <b>change the existing weights a little</b> (look at model.safetensors before and after).</li><li>A 125M model is small enough for <b>full fine-tuning</b> (all weights). Bigger models use LoRA/QLoRA.</li></ul>
 <div class="card"><h4>Bigger model, any downside?</h4><p>Mostly cost, and there are ways (LoRA, quantisation) to reduce that. A bigger base usually fine-tunes better.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a graduate's first job</h4><p>Years of school (pretraining) gave general knowledge. A few weeks of on-the-job training (fine-tuning) with examples of the actual work makes them useful at this job.</p></div>
 </div></div>`},
{id: "data", nav: "Dataset", part: "The fine-tuning dataset", h2: "High-quality, diverse, deduplicated question–answer pairs in chat format",
 html: `<div class="two"><div>
 <div class="term"><span class="d"># one JSONL line (chat format)</span>
{"messages": [
 {"role": "system", "content": "Answer legal questions only
   from the provided context."},
 {"role": "user", "content": "Who was the petitioner in ...?"},
 {"role": "assistant", "content": "The petitioner was ..."}
]}</div>
 <ul class="clean"><li>Generate pairs from your documents with a strong LLM (Gemini Flash, OpenAI mini) in parallel; about <b>12K pairs for ~$10–11</b> in class.</li><li>An LLM judge checks answers are correct; maximise <b>diversity</b>; <b>no duplicates</b>.</li><li>Save a <b>readable</b> copy before tokenising so you can inspect it.</li><li>Tokenise with the <b>exact tokenizer of the model</b> you fine-tune (the course's 16K tokenizer differs from Gemma's).</li><li>Different tasks need different datasets: plain QA vs RAFT (with context passages).</li></ul>
 </div><div>
 <div class="card"><h4>Instructions given to the agent (summary)</h4><ol class="steps"><li>Phase 1: build and tokenise the QA dataset; report estimated cost and a sensible number of pairs first.</li><li>Phase 2: fine-tune; agree GPU type and count, expected time and token count before running.</li></ol></div>
 <div class="card"><h4>Why the dataset matters most</h4><p>The model learns exactly the behaviour in the examples: to be good at summarising or extracting, show examples of summarising or extracting.</p></div>
 </div></div>`},
{id: "mask", nav: "Loss masking", part: "Loss masking", h2: "Don't train the model to predict the question; only the answer tokens should count",
 html: `<div class="two"><div>
 <p>A training example is one token sequence: question tokens, a special separator, then answer tokens. Without masking, the loss also rewards predicting the question, which is not the job.</p>
 <p><b>Loss masking</b> sets the loss weight to zero for system and question tokens, so only predictions of answer tokens (e.g. "A cat is an animal") update the weights.</p>
 <div class="card"><h4>Cross-entropy recap</h4><p>Loss = −Σ (true probability) × log(predicted probability); with a one-hot target, just −log p(correct token). The easiest equation in ML, per the instructor.</p></div>
 </div><div data-w="maskdemo"></div></div>`},
{id: "types", nav: "Types", part: "Types of fine-tuning", h2: "Pick the type for the behaviour you need",
 html: `<div data-w="typetabs"></div>
 <div class="card" style="margin-top:14px"><h4>RAFT in action (Gemma, class demo)</h4><p>With a passage about a company's revenue and the question "what drove growth?", the RAFT model answered from the passage ("growth in the cloud services segment"). Asked "Who is the CEO?" when the passage didn't say, it should refuse. When the instructor edited a legal passage by hand, the small 125M model still tended to hallucinate names from pretraining: refusing correctly is hard for small models.</p></div>`},
{id: "lora", nav: "LoRA", part: "LoRA: low-rank adaptation", h2: "Instead of learning the full weight change ΔW, learn two thin matrices whose product approximates it",
 html: `<div class="two"><div>
 <ul class="clean"><li>A transformer MLP layer might map 784 → 3,136: <b>~2.5M weights</b> in one matrix.</li><li>Full fine-tuning learns a ΔW of the same size.</li><li>LoRA freezes W and learns <b>ΔW ≈ A · B</b>, with A = 784×r and B = r×3,136. At small rank r, that's only thousands of parameters.</li><li><b>Rank</b> = how many independent rows/columns a matrix really has; many weight updates are approximately low-rank.</li><li>Trade-off: very low r = rough approximation; high r = closer to full fine-tuning but more parameters.</li></ul>
 </div><div data-w="loracalc"></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: alterations, not a new suit</h4><p>Instead of sewing a whole new suit (full fine-tune), a tailor adds a few small alteration panels (A and B) to the existing suit. Cheap, reversible, and you can keep several sets of alterations for different occasions.</p></div>`},
{id: "quant", nav: "Quantisation", part: "Quantisation and QLoRA", h2: "Store weights with fewer bits so big models fit in GPU memory; train LoRA adapters on top",
 html: `<div class="two"><div>
 <ul class="clean"><li>A 125M model at FP16 (~250–500 MB) fits easily in VRAM. A 7B or 13B model's weights alone are 14–26 GB at FP16, and training also needs gradients and optimizer state, several times more.</li><li><b>Quantisation</b> maps each weight to one of a few levels: INT8 has 256, INT4 has 16, INT2 has 4 (2 bits → 2² levels).</li><li>Error is smallest when a weight sits exactly on a level and largest halfway between levels.</li><li><b>Dequantisation</b> converts back to the original format for computation; the format matches, but resolution was lost.</li></ul>
 </div><div>
 <div class="card good"><h4>QLoRA: best of both</h4><p>Freeze a <b>4-bit quantised</b> base (saves memory) and train small <b>LoRA adapters</b> in higher precision (saves compute). The usual way to fine-tune big models on modest GPUs. All of Lesson 6's fine-tunes used QLoRA.</p></div>
 <div class="analogy"><h4>Analogy: rounding prices</h4><p>A shop rounds every price to the nearest ₹10. It's easier to store and add up, but ₹14 and ₹6 both become ₹10: some detail is lost, more for prices halfway between.</p></div>
 </div></div>`},
{id: "cost", nav: "Cost", part: "Cost and time", h2: "Training FLOPs ≈ 6 × parameters × tokens; time = FLOPs ÷ GPU speed; cost follows time",
 html: `<div class="two"><div>
 <p>The 6 is 2 for the forward pass plus 4 for backpropagation. Divide by the GPUs' effective FLOPs per second for time; multiply time by price for cost.</p>
 <div class="card"><h4>Class estimates</h4><ul class="clean"><li>Gemma ~3B on 50M tokens: about <b>$4</b> of compute.</li><li>The QA dataset generation (~$10–11 of API calls) cost more than the fine-tuning itself.</li><li>Expected fine-tuning time: about 10–20 minutes on rented GPUs.</li></ul></div>
 </div><div data-w="costcalc"></div></div>`},
{id: "sampling", nav: "Sampling", part: "Sampling: turning probabilities into text", h2: "The model gives a probability for every token; sampling settings decide which one you get",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Greedy</b>: always the most likely token. Predictable, can loop.</li><li><b>Temperature</b>: divide logits by T before softmax. T &lt; 1 sharpens (safer), T &gt; 1 flattens (more varied, more mistakes).</li><li><b>Top-k</b>: sample only from the k most likely tokens.</li><li><b>Top-p (nucleus)</b>: sample from the smallest set of tokens whose probabilities add up to p (e.g. 0.95).</li></ul>
 <div class="card"><h4>Perplexity link</h4><p>A confident model (low perplexity) puts most probability on few tokens, so sampling settings matter less; an unsure one spreads it out.</p></div>
 </div><div data-w="sampler"></div></div>`},
{id: "extras", nav: "Lecture extras", part: "From the standalone lectures", h2: "Perplexity in bits, more sampling knobs, and where LoRA's maths comes from",
 html: `<div class="grid2">
 <div class="card"><h4>Perplexity, two ways</h4><p>Using −log₂ p gives each token's "surprise" in <b>bits</b> (2 equally likely choices = 1 bit), and perplexity = 2<sup>average bits</sup>. Using −ln p and e<sup>average</sup> gives the same perplexity; per-token numbers just look different. A random guesser over 50,257 tokens has perplexity 50,257; a model sure at every step has perplexity ≈ 1.</p></div>
 <div class="card"><h4>Top-p renormalises</h4><p>After keeping the smallest set of tokens whose probabilities reach p (e.g. 0.9), their probabilities are rescaled to sum to 1 and the rest become exactly 0.</p></div>
 <div class="card"><h4>Min-p</h4><p>Drop any token whose probability is below p<sub>min</sub> × the top token's probability. Lower p<sub>min</sub> keeps more tokens; it adapts to how confident the model is.</p></div>
 <div class="card"><h4>Repetition controls</h4><p>A <b>repetition penalty</b> lowers the scores of tokens that already appeared (by frequency); a <b>no-repeat n-gram</b> rule bans repeating the same 3-word sequence, stopping loops like "good report good report".</p></div>
 <div class="card"><h4>Rank, intuitively</h4><p>If columns of a matrix are multiples of one column (3×, 6×, 2×), the whole matrix is one column times one row: rank 1. Any matrix can be written as a sum of (column × row) pieces with "strengths" (as in SVD); keeping only the strongest few is a low-rank approximation, which is what LoRA learns.</p></div>
 <div class="card bad"><h4>LoRA only pays off for big matrices</h4><p>For a tiny matrix, r × (d + k) can exceed d × k, so LoRA adds parameters. For a 1,792 × 1,792 layer (~3.2M weights), a low rank cuts it by orders of magnitude.</p></div>
 </div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Points worth remembering",
 html: `<div class="grid2">
 <div class="card"><h4>Engineers set up harnesses, not scripts</h4><p>The instructor's view: spend time on the agentic workflow and instructions, not hand-writing Python. He mentioned "AI forward-deployed engineers": agents doing client data migrations end to end.</p></div>
 <div class="card"><h4>Unsloth is fine</h4><p>Asked about using Unsloth for fine-tuning: no objection; use what's fast.</p></div>
 <div class="card"><h4>Rate limits happen</h4><p>Gemini rate limits interrupted dataset generation; switch providers or spread across keys.</p></div>
 <div class="card"><h4>Route by modality</h4><p>For multimodal tasks needing high accuracy, route to a strong multimodal model rather than a small one.</p></div>
 </div>`}
],
widgets: {
 maskdemo: {type: "custom", render: el => {
  el.classList.add("demo");
  const toks = [["<sys>", 0], ["Answer", 0], ["from", 0], ["context", 0], ["<q>", 0], ["What", 0], ["is", 0], ["a", 0], ["cat", 0], ["?", 0], ["<a>", 0], ["A", 1], ["cat", 1], ["is", 1], ["an", 1], ["animal", 1]];
  el.innerHTML = `<h4>Which tokens count in the loss?</h4><label class="field" style="flex-direction:row;gap:10px;align-items:center"><input type="checkbox" id="m" checked style="width:20px;height:20px"> <span>Loss masking on</span></label><div id="toks" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"></div><p id="mmsg" style="margin:8px 0 0"></p>`;
  const draw = () => { const on = el.querySelector("#m").checked;
   el.querySelector("#toks").innerHTML = toks.map(([t, a]) => `<span class="chip${(!on || a) ? " o" : ""}">${t.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span>`).join("");
   const n = on ? toks.filter(t => t[1]).length : toks.length;
   el.querySelector("#mmsg").innerHTML = on ? `Only the <b>${n}</b> answer tokens (orange) produce loss.` : `All <b>${n}</b> tokens produce loss: the model also learns to predict questions and system text.`; };
  el.querySelector("#m").addEventListener("change", draw); draw(); }},
 typetabs: {type: "tabs", title: "Types of fine-tuning", items: [
  ["Continued pretraining", "<h4>More next-token training on domain text</h4><p>All weights, raw text. As expensive per token as pretraining; costly for a 2B+ model.</p>", ''],
  ["Instruction tuning", "<h4>Follow instructions</h4><p>Many kinds of instruction → response pairs.</p>", ''],
  ["Task SFT (QA)", "<h4>One narrow job</h4><p>Question → answer pairs; or summarisation, extraction examples for those tasks.</p>", ''],
  ["Preference tuning", "<h4>Which answer is better</h4><p>Pairs of answers (like ChatGPT's \"which response do you prefer?\"). Lesson 5.</p>", ''],
  ["RAFT", "<h4>Answer from given context</h4><p>System prompt + retrieved chunks + question → answer drawn from the chunks, or a refusal if the answer isn't there.</p>", '']]},
 loracalc: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>LoRA parameter count</h4><label class="field"><span>Matrix rows d: <b id="vd">784</b></span><input type="range" id="d" min="64" max="8192" step="16" value="784"></label><label class="field"><span>Matrix columns k: <b id="vk">3136</b></span><input type="range" id="k" min="64" max="32768" step="64" value="3136"></label><label class="field"><span>Rank r: <b id="vr">4</b></span><input type="range" id="r" min="1" max="256" value="4"></label><div class="ctx" id="lout"></div>`;
  const draw = () => { const d = +el.querySelector("#d").value, k = +el.querySelector("#k").value, r = +el.querySelector("#r").value;
   el.querySelector("#vd").textContent = d; el.querySelector("#vk").textContent = k; el.querySelector("#vr").textContent = r;
   const full = d * k, lora = r * (d + k);
   el.querySelector("#lout").innerHTML = `<div class="ctxrow"><span>Full ΔW (d × k)</span><div class="t"><i style="width:100%"></i></div><span class="v">${full.toLocaleString()}</span></div><div class="ctxrow"><span>LoRA A·B (r × (d + k))</span><div class="t"><i class="o" style="width:${Math.max(0.5, lora / full * 100)}%"></i></div><span class="v">${lora.toLocaleString()}</span></div><p style="margin:8px 0 0">LoRA trains <b>${(lora / full * 100).toFixed(2)}%</b> of the parameters (${(full / lora).toFixed(0)}× fewer).</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 costcalc: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Fine-tuning compute cost</h4><label class="field"><span>Parameters: <b id="vn">3000</b>M</span><input type="range" id="n" min="100" max="70000" step="100" value="3000"></label><label class="field"><span>Fine-tuning tokens: <b id="vt">50</b>M</span><input type="range" id="t" min="1" max="2000" value="50"></label><label class="field"><span>Effective GPU TFLOPs: <b id="vf">300</b></span><input type="range" id="f" min="20" max="1000" step="10" value="300"></label><label class="field"><span>$ per GPU-hour: <b id="vp">4</b></span><input type="range" id="p" min="0.5" max="10" step="0.5" value="4"></label><div class="ctx" id="cout"></div>`;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; ["n", "t", "f", "p"].forEach(k => el.querySelector("#v" + k).textContent = g(k));
   const fl = 6 * g("n") * 1e6 * g("t") * 1e6, hrs = fl / (g("f") * 1e12) / 3600, cost = hrs * g("p");
   el.querySelector("#cout").innerHTML = `<div class="ctxrow"><span>GPU-hours</span><div class="t"><i style="width:${Math.min(100, hrs * 10)}%"></i></div><span class="v">${hrs.toFixed(2)}</span></div><div class="ctxrow"><span>Cost</span><div class="t"><i class="o" style="width:${Math.min(100, cost * 2)}%"></i></div><span class="v">$${cost.toFixed(2)}</span></div><p style="margin:8px 0 0">6 × ${g("n")}M × ${g("t")}M ≈ ${(fl / 1e18).toFixed(2)} × 10¹⁸ FLOPs. Full fine-tuning; LoRA reduces backward-pass work and memory further.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 sampler: {type: "custom", render: el => {
  el.classList.add("demo");
  const W = [["mat", 3.0], ["floor", 2.2], ["sofa", 1.6], ["roof", 0.8], ["moon", -0.5], ["banana", -1.5]];
  el.innerHTML = `<h4>"The cat sat on the …"</h4><label class="field"><span>Temperature: <b id="vT">1.0</b></span><input type="range" id="T" min="0.1" max="2" step="0.1" value="1"></label><label class="field"><span>Top-p: <b id="vP">0.95</b></span><input type="range" id="P" min="0.1" max="1" step="0.05" value="0.95"></label><div class="ctx" id="sout"></div>`;
  const draw = () => { const T = +el.querySelector("#T").value, P = +el.querySelector("#P").value; el.querySelector("#vT").textContent = T.toFixed(1); el.querySelector("#vP").textContent = P.toFixed(2);
   const ex = W.map(([w, l]) => [w, Math.exp(l / T)]), Z = ex.reduce((a, b) => a + b[1], 0), pr = ex.map(([w, e]) => [w, e / Z]);
   let cum = 0; const keep = new Set(); for (const [w, p] of pr) { if (cum < P) { keep.add(w); cum += p; } }
   el.querySelector("#sout").innerHTML = pr.map(([w, p]) => `<div class="ctxrow"><span>${w}${keep.has(w) ? "" : " (cut)"}</span><div class="t"><i class="${keep.has(w) ? "o" : ""}" style="width:${p * 100}%"></i></div><span class="v">${(p * 100).toFixed(1)}%</span></div>`).join("") + `<p style="margin:8px 0 0">Top-p keeps ${keep.size} token(s). Low temperature concentrates probability on "mat"; high temperature lets "moon" and "banana" in.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "Fine-tune by building a clean, diverse, deduplicated chat-format QA dataset (LLM-generated, judge-checked), tokenising with the model's own tokenizer and masking the loss to answer tokens; fully fine-tune small models and use LoRA (learn ΔW ≈ A·B at low rank) or QLoRA (LoRA on a 4-bit frozen base) for big ones; estimate cost as 6·N·tokens FLOPs; and control output style with greedy, temperature, top-k and top-p sampling.",
qa: [
 ["Fine-tuning vs pretraining?", "Fine-tuning starts from trained weights and uses a small task dataset (1/100th or less), so it's far cheaper; the loss is the same.", ""],
 ["What should a QA fine-tuning dataset look like?", "Chat-format examples (system, user, assistant), high quality, diverse, deduplicated, tokenised with the model's tokenizer.", ""],
 ["What is loss masking?", "Setting the loss to zero on system and question tokens so only answer tokens train the model.", ""],
 ["Name types of fine-tuning.", "Continued pretraining, instruction tuning, task SFT, preference tuning, RAFT.", ""],
 ["How does LoRA work?", "Freeze W and learn a low-rank update ΔW ≈ A·B (d×r and r×k), training far fewer parameters.", ""],
 ["What's the rank trade-off in LoRA?", "Low rank: fewer parameters, rougher approximation; high rank: better approximation, more parameters.", ""],
 ["What is quantisation?", "Storing weights with fewer bits (e.g. INT4 = 16 levels), saving memory at some precision loss.", ""],
 ["What is QLoRA?", "LoRA adapters trained in higher precision on top of a frozen 4-bit quantised base model.", ""],
 ["How do you estimate fine-tuning compute?", "≈ 6 × parameters × training tokens FLOPs, divided by effective GPU FLOPs/s for time.", ""],
 ["What do temperature, top-k and top-p do?", "Temperature sharpens or flattens the distribution; top-k keeps the k likeliest tokens; top-p keeps the smallest set reaching cumulative probability p.", ""],
 ["Why use the model's own tokenizer?", "Token IDs must match the model's embedding table; a different tokenizer produces meaningless inputs.", ""],
 ["Why did dataset generation cost more than fine-tuning?", "LLM API calls for 12K QA pairs (~$10) exceeded the few dollars of GPU time for the fine-tune.", ""]
],
gloss: [
 ["Fine-tuning", "Further training a pretrained model on task data."],
 ["SFT", "Supervised fine-tuning on input → output examples."],
 ["Chat template", "The format (system/user/assistant with special tokens) a model expects."],
 ["Loss masking", "Excluding non-answer tokens from the loss."],
 ["Continued pretraining", "More next-token training on domain text."],
 ["RAFT", "Fine-tuning to answer from provided context or refuse."],
 ["LoRA", "Low-rank adaptation: learn ΔW as A·B."],
 ["Rank", "Number of linearly independent rows/columns of a matrix."],
 ["Quantisation", "Representing weights with fewer bits."],
 ["Dequantisation", "Converting quantised values back for computation."],
 ["QLoRA", "LoRA on a 4-bit quantised frozen base."],
 ["Temperature", "Scaling that sharpens or flattens token probabilities."],
 ["Top-k / top-p", "Sampling from the k likeliest tokens / the smallest set summing to p."],
 ["Greedy decoding", "Always picking the most likely token."]
]
};
