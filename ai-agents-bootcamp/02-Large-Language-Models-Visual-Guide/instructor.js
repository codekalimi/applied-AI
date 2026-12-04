{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["COUNT","Count n-grams"],["SMOOTH","Statistical model"],["NEURAL","Neural network"],["ATTN","Transformer + attention"],["SCALE","Scale (billions)"],["FT","Instruction fine-tuning"],["RLHF","Human-preference tuning"],["TOOLS","Tools + retrieval"]];
const L = [
 {name: "Count what comes next", add: ["COUNT"], q: 8, c: 3, complaint: "\"Your effort will take you ___\" works, but any sentence it hasn't seen gets nothing.",
  why: "A lookup table can't generalize; the number of word sequences explodes.", fix: "Count every phrase in a big corpus; predict the most frequent next word (the lecture's smart alien).", cost: "Storage grows enormously; still no answer for unseen text.", measure: "Coverage: the share of test sentences ever seen in training."},
 {name: "A statistical model", add: ["SMOOTH"], q: 20, c: 6, complaint: "It guesses for unseen phrases, but only looks at the last 2–3 words, so it forgets the subject of the sentence.",
  why: "A short, fixed window can't capture long-range meaning.", fix: "Fit a model with parameters instead of a table (n-gram language models with smoothing). It generalizes, like t = √(2h/g).", cost: "Cheap; weak beyond a few words of context.", measure: "Perplexity on held-out text (lower is better)."},
 {name: "A neural language model", add: ["NEURAL"], q: 35, c: 15, complaint: "Recurrent networks read word by word: slow to train, and they still forget the start of long passages.",
  why: "Sequential processing limits both speed and memory of context.", fix: "Words become vectors; a neural network (e.g. an RNN) learns to predict the next word from a running summary.", cost: "More compute; training can't be parallelized well.", measure: "Perplexity; quality on long-range dependencies."},
 {name: "Transformer + attention", add: ["ATTN"], q: 52, c: 30, complaint: "The architecture is right, but small transformers are mediocre at reasoning, arithmetic and knowledge.",
  why: "Capacity, not architecture, is now the limit.", fix: "Attention lets every token look at every other token at once: long context, fully parallel training (2017).", cost: "Attention cost grows with context length squared.", measure: "Benchmarks across many tasks."},
 {name: "Scale it up", add: ["SCALE"], q: 70, c: 70, complaint: "GPT-3 knows a lot, but ask it a question and it often continues with more questions instead of answering.",
  why: "Pre-training teaches it to continue text, not to follow instructions.", fix: "Billions of parameters, trillions of tokens. Emergent abilities appear; one model does translation, summarization, Q&A.", cost: "Millions of dollars of compute (~$4.6M estimated for GPT-3).", measure: "Accuracy vs size curves; emergent tasks."},
 {name: "Instruction fine-tuning", add: ["FT", "RLHF"], q: 85, c: 75, complaint: "ChatGPT answers beautifully, but it can't check today's price, book anything, or read your company's docs.",
  why: "Knowledge is frozen at training time, and it can only output text.", fix: "Fine-tune on instruction→answer pairs, then on human preferences (RLHF), so it follows requests helpfully and safely.", cost: "Labelled data and human raters; far cheaper than pre-training.", measure: "Human preference ratings; instruction-following benchmarks."},
 {name: "The agent's brain", add: ["TOOLS"], q: 95, c: 80, complaint: "Now the model can look things up and act, and you have an agent. That's lecture 3.",
  why: "Where you land.", fix: "Give the fine-tuned model tools (search, APIs) and retrieval (your documents) in a loop: the ReAct pattern.", cost: "Many calls per task; orchestration and evaluation.", measure: "Task success rate, cost and latency per task."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">L${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Level ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". What still fails:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What it added</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it's not enough</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Level ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What it added</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How it was measured</h4><p>${esc(l.measure)}</p><h4>What still failed</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["reason", "The agent must plan multi-step tasks or reason over messy inputs", true],
 ["private", "Data must stay inside your company or country (strict privacy, residency)", false],
 ["narrow", "The task is narrow and repetitive (classify, extract, route)", false],
 ["volume", "Very high volume or tight latency (thousands of calls per minute, sub-second)", false],
 ["team", "You have an ML/infra team that can host and operate models", false]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> <span>${esc(q)}</span></label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = [], why = [];
  if (a.private && a.team) { chips.push("Open-weight model, self-hosted"); why.push("Data can't leave: run an open-weight model (e.g. Llama, Qwen, Mistral family) on your own GPUs or private cloud. Budget for the infrastructure team."); }
  else if (a.private) { chips.push("Private cloud deployment of a hosted model"); why.push("Privacy without an infra team: use a provider's enterprise or private-cloud offering with data-retention guarantees in the contract."); }
  if (a.reason) { chips.push("Frontier model for planning"); why.push("Multi-step planning and messy inputs: use a strong frontier model (via API) for the planner/reasoning steps."); }
  if (a.narrow || a.volume) { chips.push("Small model for routine steps"); why.push("Narrow or high-volume steps: a small model (or a fine-tuned small language model) is cheaper and faster, often just as accurate on that one task."); }
  if (a.reason && (a.narrow || a.volume)) { chips.push("Router: small first, large when needed"); why.push("Mix them: a small model handles easy cases and escalates hard ones to the large model."); }
  if (a.narrow && a.team) { chips.push("Fine-tune for format/behaviour"); why.push("Fine-tune to make outputs consistent for one task; don't fine-tune to add knowledge (use retrieval for that)."); }
  if (!chips.length) { chips.push("Mid-size hosted model via API"); why.push("No special constraints: start with a good mid-size hosted model and measure before optimizing."); }
  chips.push("Your own eval set", "Pin the model version");
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "<li>Always: test shortlisted models on 50–100 of your own tasks; leaderboards don't know your data.</li></ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- size it ---------- */
const fmtSci = x => { const e = Math.floor(Math.log10(x)); const m = x / Math.pow(10, e); return `${m.toFixed(2)}×10^${e}`; };
const renderS = () => {
  const N = Math.max(0.01, +$("#sN").value || 1) * 1e9, Dt = Math.max(1, +$("#sD").value || 1) * 1e9, B = +$("#sB").value, T = Math.max(1, +$("#sT").value || 1) * 1e12, Gm = Math.max(1, +$("#sG").value || 80), O = Math.max(1, +$("#sO").value || 1);
  const memGB = N * B / 1e9, flops = 6 * N * Dt, gpuDays = flops / T / 86400, gpus = Math.ceil(memGB / Gm), chin = 20 * N / 1e9, tokF = 2 * N * O;
  $("#oM").textContent = memGB >= 1000 ? (memGB / 1000).toFixed(1) + " TB" : Math.round(memGB) + " GB";
  $("#oF").innerHTML = fmtSci(flops).replace(/\^(\d+)/, "<sup>$1</sup>");
  $("#oD").textContent = gpuDays >= 1e5 ? (gpuDays / 1000).toFixed(0) + "k" : Math.round(gpuDays).toLocaleString("en-US");
  $("#sOut").innerHTML = `Weights alone need <b>${gpus} GPU${gpus > 1 ? "s" : ""}</b> of ${Gm} GB (plus room for the KV cache in practice). Training on ${(Dt / 1e9).toLocaleString("en-US")}B tokens ≈ ${Math.round(gpuDays).toLocaleString("en-US")} GPU-days at ${T / 1e12} effective TFLOP/s, e.g. ${Math.max(1, Math.round(gpuDays / 30)).toLocaleString("en-US")} GPUs for a month. Compute-optimal data for this size would be ~${Math.round(chin).toLocaleString("en-US")}B tokens${Dt / 1e9 < chin * 0.5 ? " (you're under-training it)" : ""}. One ${O}-token answer ≈ ${fmtSci(tokF).replace(/\^(\d+)/, "<sup>$1</sup>")} FLOPs.`;
};
["#sN", "#sD", "#sT", "#sG", "#sO"].forEach(id => $(id).addEventListener("input", renderS)); $("#sB").addEventListener("change", renderS); renderS();

/* ---------- misconceptions ---------- */
const DBG = [
 ["\"It looks things up on the internet when it answers.\"", "A plain LLM only uses its training data and your prompt. Products add a search tool on top.", "If the answer needs fresh or private data, give the agent a tool or retrieval."],
 ["\"Temperature 0 makes it deterministic and correct.\"", "It makes the top choice consistent (mostly); it doesn't make the top choice right.", "Consistency ≠ accuracy: still evaluate."],
 ["\"It knows when it doesn't know.\"", "It produces likely text; confident wording isn't a confidence measure.", "Ask for sources, verify with tools, allow \"I don't know\"."],
 ["\"Fine-tune it on our documents so it learns them.\"", "Fine-tuning shapes behaviour and format; it's a poor, costly way to add facts that change.", "Use retrieval (RAG) for knowledge, fine-tuning for style and task."],
 ["\"Bigger is always better.\"", "Bigger is usually more capable but slower and pricier; small models often match on narrow tasks.", "Pick per step: small for routine, large for planning."],
 ["\"Tokens are words.\"", "Tokens are word pieces; English averages roughly ¾ of a word per token, and other languages and code often use more.", "Costs and context limits are in tokens: measure them."],
 ["\"It remembers our earlier conversations.\"", "Each call only sees what you send in the context; apps re-send history or add a memory store.", "Agents must manage memory explicitly (lecture 1's \"memory\")."],
 ["\"Emergent abilities prove it's conscious / about to be AGI.\"", "Emergence means capability jumps with scale; it says nothing about consciousness, and how sharp the jumps are is debated.", "Judge by task results you can measure."]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="They say"><b>${esc(r[0])}</b></td><td data-l="True">${esc(r[1])}</td><td data-l="For agents">${esc(r[2])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Prompting and decoding settings (temperature, max tokens)", "Choosing a model per agent step", "Token budgets and cost per task", "Knowing what the model can't know (and adding tools/retrieval)"],
  ask: ["\"Explain how an LLM generates text.\"", "\"Why does the same prompt give different answers?\"", "\"RAG or fine-tuning for our product docs?\"", "\"How would you cut this agent's token cost in half?\""],
  build: ["A notebook showing top-k next-token probabilities and temperature effects", "A token-count and cost estimate for one agent task"],
  deep: "Next-token prediction, probabilities, base vs fine-tuned."},
 {own: ["Model selection: frontier API vs open-weight vs fine-tuned SLM", "Privacy, residency and vendor risk", "Routing between small and large models", "Upgrade and evaluation policy"],
  ask: ["\"Choose an LLM for our support agent and defend it.\"", "\"When would you self-host?\"", "\"What does 'small language model' buy us?\"", "\"How do you avoid lock-in to one provider?\""],
  build: ["A model-selection ADR with an eval table and cost per 1,000 tasks", "A small/large routing design"],
  deep: "The decision tool, scaling vs SLMs, and the interview script."},
 {own: ["GPU memory and quantization", "Serving throughput and latency", "Training/fine-tuning compute estimates", "Capacity planning per model size"],
  ask: ["\"How much GPU memory does a 70B model need?\"", "\"Estimate the compute to train a 7B model on 1T tokens.\"", "\"Why is output length the latency driver?\"", "\"What does quantization trade off?\""],
  build: ["The sizing calculator above, worked for 3 models you might deploy", "Serve a small open model locally and measure tokens per second"],
  deep: "Parameters → memory, 6ND training compute, 2N FLOPs per token."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Tokenization", "Models read tokens, not words: subword pieces from methods like byte-pair encoding. It explains odd behaviour with spelling, numbers and non-English text, and it's the unit of cost and context."],
 ["The context window", "The maximum number of tokens the model can see at once (prompt + output). Everything an agent knows in a given step must fit here, which is why agents summarize, retrieve and trim."],
 ["Sampling settings", "Temperature reshapes probabilities; top-p and top-k limit which tokens can be picked. Low for extraction and tool calls, higher for brainstorming."],
 ["RLHF and preference tuning", "After instruction fine-tuning, models are tuned on human (or AI) preferences between answers. It's why assistants are helpful and polite, and partly why they can be sycophantic."],
 ["Why hallucinations happen", "The model generates likely text, not verified facts. When the training data is thin or the question is outside it, a fluent guess is still \"likely\". Retrieval, tools and verification reduce it."],
 ["Knowledge cutoff", "Training data stops at a date; the model doesn't know later events unless you put them in the context. Agents use search or retrieval for anything current."],
 ["Compute-optimal scaling", "Later research (Chinchilla, 2022) showed models should be trained on ~20 tokens per parameter; many big models were under-trained. Data matters as much as size."],
 ["Mixture of experts", "Models like DeepSeek-V3 have many \"expert\" sub-networks but use only a few per token, so total parameters are huge while cost per token stays moderate."],
 ["Quantization", "Storing weights in fewer bits (8 or 4 instead of 16) cuts memory and cost with a small quality loss. Key to running models on smaller hardware."],
 ["Reasoning models and test-time compute", "Newer models \"think\" longer before answering (generating hidden reasoning tokens), trading latency and cost for accuracy: scaling at inference time instead of only training."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "Who uses the agent, and how many tickets per day? Languages? What data does it touch (PII)? Must data stay in-country? Latency expectations? Budget? Does it act (refunds) or only answer?"],
 ["5–12", "Split the agent into steps", "Classify the request → retrieve relevant docs → draft an answer → decide whether to act or escalate. Each step can use a different model."],
 ["12–20", "Shortlist models", "Frontier API (best reasoning), a mid-size hosted model, an open-weight model (self-host option). Note context window, price per million tokens, data terms."],
 ["20–28", "Evaluate", "Build 100 real (anonymized) tickets with expected outcomes. Score accuracy, refusal behaviour, latency and cost per ticket for each model on each step."],
 ["28–35", "Decide with numbers", "e.g. a small model for classification (fast, cheap), a frontier model for drafting complex answers. Knowledge via retrieval, not fine-tuning. Show the cost per 1,000 tickets."],
 ["35–41", "Privacy and operations", "Enterprise data terms or self-hosting; PII redaction; pin model versions; fallback provider; monitoring of quality and cost."],
 ["41–45", "Wrap", "How you'd revisit the choice: re-run the eval suite on every new model release, and switch only when it wins on your data."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- homework ---------- */
const WEEKS = [
 ["Day 1 · Run the class notebook", "Run the lecture's Colab (or the Gemini version with a free key). Print the top-5 next-token probabilities for three prompts of your own. Note when the top token is above 90% and when it's spread out."],
 ["Day 2 · Count tokens", "Use a tokenizer library (e.g. OpenAI's tiktoken) on an English paragraph, the same text in Hindi or another language, and a Python function. Compare tokens per word."],
 ["Day 3 · Temperature experiment", "Same prompt (\"Suggest a name for a coffee shop\"), five runs each at temperature 0, 0.7 and 1.2. Tabulate how many distinct answers you get."],
 ["Day 4 · Read and teach", "Read the first half of Wolfram's \"What Is ChatGPT Doing … and Why Does It Work?\", then write a 100-word explanation of LLMs for a 10-year-old (the lecture's learn-by-teaching method)."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["Your agent gives a different refund policy summary each run.", "Probabilistic outputs. Lower temperature for this step, give it the policy text in context (don't rely on memory), and evaluate over many runs."],
 ["The assistant confidently cites a 2024 regulation update that doesn't exist.", "Hallucination: likely-sounding text, not a fact. Retrieve the real documents and require citations from them."],
 ["It doesn't know about your company's product launched last month.", "Frozen knowledge (training cutoff, and it never saw private data). Add retrieval over your docs or a search tool."],
 ["After 40 turns, the agent forgets the user's name from the start.", "Context window and attention limits. Summarize or store key facts in memory and re-insert them."],
 ["Your monthly bill tripled after you allowed longer answers.", "Token cost: every output token is a forward pass. Cap max tokens, use smaller models for routine steps."],
 ["You fine-tuned on your FAQ, but answers are still outdated when the FAQ changes.", "Fine-tuning is for behaviour, not changing knowledge. Use retrieval so updates take effect immediately."],
 ["A base model you downloaded keeps writing more questions instead of answering.", "Base vs instruction-tuned. Use the instruct/chat version of the model."],
 ["A 70B model won't fit on your 48 GB GPU.", "Memory = parameters × bytes. 70B × 2 = 140 GB at FP16; INT4 ≈ 35 GB fits. Or pick a smaller model."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
