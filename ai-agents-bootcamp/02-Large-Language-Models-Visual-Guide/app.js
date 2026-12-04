{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let seed = 7;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

/* hero ticker */
const sts = $$("#map .st"); let si = 0;
const tick = () => { sts.forEach((s, i) => s.classList.toggle("on", i === si)); si = (si + 1) % sts.length; };
tick(); if (!reduce) setInterval(tick, 1300);

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

const bar = (label, pct, value, cls) => `<div class="ctxrow"><span>${label}</span><div class="t"><i class="${cls || ""}" style="width:${Math.max(0.5, Math.min(100, pct))}%"></i></div><span class="v">${value}</span></div>`;

/* ---------- counting ---------- */
const CNT = [["to", 400], ["places", 45], ["far", 30], ["there", 15], ["where", 10]];
$("#cntBars").innerHTML = '<p class="small" style="margin:0 0 4px">"…your effort will take you <b>___</b>" appears 500 times. What came next:</p>' + CNT.map(([w, n], i) => bar(esc(w), n / 4, n + " times", i ? "" : "o")).join("");
const sci = x => { const e = Math.floor(Math.log10(x)); return e < 6 ? Math.round(x).toLocaleString("en-US") : `10^${e}`; };
const renderCnt = () => {
  const v = +$("#vocab").value, n = +$("#ahead").value;
  $("#vV").textContent = v.toLocaleString("en-US"); $("#nV").textContent = n;
  const lg = n * Math.log10(v);
  $("#combos").textContent = lg < 15 ? Math.round(Math.pow(v, n)).toLocaleString("en-US") : `≈ 10^${Math.floor(lg)}`;
  let cmp = "";
  if (lg > 80) cmp = "<b>More than the ~10^80 particles in the observable universe.</b> No library could ever contain these counts.";
  else if (lg > 19) cmp = "More than the grains of sand on all Earth's beaches (~10^19). Hopeless to count.";
  else if (lg > 12) cmp = "Trillions of combinations: far more than any text ever written covers.";
  else cmp = "Already more continuations than your library has examples of: most will have zero counts.";
  $("#cntOut").innerHTML = `Counting works for one word: "to" wins with 400/500 = 80%. For ${n} word${n > 1 ? "s" : ""} ahead: ${v.toLocaleString("en-US")}<sup>${n}</sup> possibilities. ${cmp}`;
};
["#vocab", "#ahead"].forEach(id => $(id).addEventListener("input", renderCnt)); renderCnt();

/* ---------- Pisa model ---------- */
const G = 9.81, ft = h => Math.sqrt(2 * h / G);
const MEAS = [[10, 1.44], [20, 2.01], [30, 2.48], [50, 3.18]];
$("#pisaT").innerHTML = MEAS.map(([h, t]) => `<tr><td>${h} m</td><td class="n">${t.toFixed(2)} s</td></tr>`).join("");
const renderPisa = () => {
  const h = +$("#hgt").value; $("#hV").textContent = h;
  const seen = MEAS.find(m => m[0] === h);
  $("#pisaOut").innerHTML = `Model: <code>t = √(2h / g)</code>, with g ≈ 9.8 m/s² <b>learned from the measurements</b> (the model's one parameter). Prediction for ${h} m: <b>${ft(h).toFixed(2)} s</b>. ${seen ? "This one you measured." : "You never dropped anything from this height, but the model still answers. That's what a language model does for sentences it has never seen."}`;
};
$("#hgt").addEventListener("input", renderPisa); renderPisa();

/* ---------- parameter bars ---------- */
const PB = [["y = ax + b", 2, "2"], ["Quadratic", 3, "3"], ["GPT-1 (2018)", 117e6, "117M"], ["GPT-2 (2019)", 1.5e9, "1.5B"], ["GPT-3 (2020)", 175e9, "175B"], ["GPT-4 (2023)*", 1e12, "~1T?"]];
$("#paramBars").innerHTML = PB.map(([n, v, l], i) => bar(esc(n), Math.log10(v) / 12.2 * 100, l, i > 3 ? "o" : "")).join("") + '<p class="small muted" style="margin:4px 0 0">* GPT-4\'s size was never published; "over a trillion" is an outside estimate, as the lecture says.</p>';

/* ---------- generation ---------- */
const START = ["After", "years", "of", "hard", "work,", "your", "effort", "will", "take", "you"];
const D = {
  "you": [["to", .80], ["places", .08], ["far", .05], ["there", .03], ["where", .02], ["beyond", .02]],
  "to": [["new", .35], ["the", .30], ["places", .15], ["success", .12], ["great", .08]],
  "places": [[".", .55], ["you", .20], ["beyond", .15], ["that", .10]],
  "far": [[".", .60], ["in", .25], ["beyond", .15]],
  "new": [["heights", .70], ["places", .20], ["levels", .10]],
  "the": [["top", .55], ["next", .25], ["place", .20]],
  "great": [["heights", .60], ["places", .40]],
  "next": [["level", .90], ["step", .10]],
  "top": [[".", .80], ["of", .20]]
};
const DEF = [[".", .85], ["and", .15]];
let gen = START.slice();
const dist = () => D[gen[gen.length - 1]] || DEF;
const renderGen = () => {
  const done = gen[gen.length - 1] === ".";
  $("#genToks").innerHTML = gen.map((t, i) => `<span>${esc(t)}</span>`).join("") + (done ? "" : '<span class="next">?</span>');
  $("#genBars").innerHTML = done ? "" : dist().map(([w, p], i) => bar(`"${esc(w)}"`, p * 100, Math.round(p * 100) + "%", i ? "" : "o")).join("");
  $("#genPick").disabled = done; $("#genSample").disabled = done;
  const added = gen.length - START.length;
  $("#genOut").innerHTML = done ? `<span class="pill g">done</span> The model produced "${esc(gen.slice(START.length).join(" "))}" one token at a time. Each step was a fresh probability distribution, conditioned on everything before it.` : added ? `Step ${added + 1}: a new distribution, now conditioned on the words just added.` : "Step 1: the distribution for the next token. In class, the API returned about <b>80%</b> for \"to\".";
};
$("#genPick").addEventListener("click", () => { gen.push(dist()[0][0]); renderGen(); });
$("#genSample").addEventListener("click", () => { const d = dist(); let r = rnd(), a = 0, pick = d[d.length - 1][0]; for (const [w, p] of d) { a += p; if (r < a) { pick = w; break; } } gen.push(pick); renderGen(); });
$("#genReset").addEventListener("click", () => { gen = START.slice(); renderGen(); });
renderGen();

/* ---------- history ---------- */
const HI = [
  ["2017", "Transformer", 65e6, "\"Attention Is All You Need\" (Google). Introduced the transformer and its attention mechanism. The base model had about 65M parameters. Figure 1 (the architecture) is \"why this bootcamp exists\"."],
  ["Jun 2018", "GPT-1", 117e6, "OpenAI's first GPT: \"Improving Language Understanding by Generative Pre-Training\". 117M parameters. Showed pre-training then fine-tuning works."],
  ["Feb 2019", "GPT-2", 1.5e9, "\"Language Models are Unsupervised Multitask Learners\": four sizes, 117M to 1.5B. One model did many tasks without task-specific training."],
  ["2020", "GPT-3", 175e9, "175B parameters. Its accuracy-vs-size figure convinced the field that scaling up keeps paying off. Pre-training compute estimated around $4.6M."],
  ["Nov 2022", "ChatGPT (GPT-3.5)", 175e9, "The research became a product: pre-trained and fine-tuned to follow instructions. \"People in the field knew GPT's power from 2018; the world found out in 2022.\""],
  ["2023", "GPT-4", 1e12, "Size not disclosed; widely believed to exceed a trillion parameters. Much stronger reasoning."]
];
$("#histBars").innerHTML = HI.map(([y, n, v]) => bar(esc(n), Math.log10(v) / 12.2 * 100, v >= 1e12 ? "~1T?" : v >= 1e9 ? Math.round(v / 1e9 * 10) / 10 + "B" : Math.round(v / 1e6) + "M", n === "GPT-4" ? "o" : "")).join("");
$("#histT").innerHTML = HI.map(([y, n], i) => `<tr data-i="${i}" style="cursor:pointer"><td data-l="Year"><b>${esc(y)}</b></td><td data-l="Milestone">${esc(n)}</td></tr>`).join("");
$$("#histT tr").forEach(r => r.addEventListener("click", () => { $$("#histT tr").forEach(x => x.classList.toggle("hi", x === r)); $("#histOut").textContent = HI[+r.dataset.i][3]; }));

/* ---------- emergence ---------- */
const SIZES = [["100M", 8], ["1B", 9], ["10B", 10], ["30B", 10.5], ["100B", 11], ["300B", 11.5], ["1T", 12]];
const TASKS = [["Arithmetic (3-digit addition)", 10.6], ["Word unscrambling", 10.9], ["Translation", 10.2], ["Question answering", 11.2]];
let emT = 0;
const renderEm = () => {
  $$("#emSeg button").forEach(b => b.classList.toggle("on", +b.dataset.t === emT));
  const [name, tip] = TASKS[emT];
  $("#emBars").innerHTML = SIZES.map(([l, x]) => { const acc = x < tip ? 4 + (x - 8) * 1.5 : Math.min(92, 30 + (x - tip) * 55); return bar(l + " params", acc, Math.round(acc) + "%", x >= tip ? "o" : ""); }).join("");
  $("#emOut").innerHTML = `<b>${esc(name)}:</b> near-random accuracy for small models, then a jump once the model passes roughly ${SIZES.find(s => s[1] >= tip)[0]} parameters. Curves are illustrative; the shape is what the lecture's charts showed.`;
};
$$("#emSeg button").forEach(b => b.addEventListener("click", () => { emT = +b.dataset.t; renderEm(); }));
renderEm();

/* ---------- form vs meaning ---------- */
const FM = [["Mary kicked the ball.", "y", "y"], ["Ball the kicked Mary.", "n", "n"], ["Blue electrons eat fish.", "y", "n"], ["Colorless green ideas sleep furiously.", "y", "n"], ["The capital of France is Paris.", "y", "y"]];
const sel = (i, k) => `<select data-i="${i}" data-k="${k}" aria-label="${k === "g" ? "Grammatical" : "Meaningful"}"><option value="">${k === "g" ? "Grammatical?" : "Meaningful?"}</option><option value="y">${k === "g" ? "grammatical" : "meaningful"}</option><option value="n">${k === "g" ? "not grammatical" : "no meaning"}</option></select>`;
$("#fmList").innerHTML = FM.map(([s], i) => `<div class="row2"><span>${esc(s)}</span>${sel(i, "g")}${sel(i, "m")}</div>`).join("");
$("#fmCheck").addEventListener("click", () => {
  let right = 0, total = 0;
  $$("#fmList select").forEach(s => { const f = FM[+s.dataset.i], ans = s.dataset.k === "g" ? f[1] : f[2]; total++; const ok = s.value === ans; if (ok) right++; s.style.borderColor = s.value ? (ok ? "var(--green)" : "var(--red)") : "var(--line)"; });
  $("#fmOut").innerHTML = `<b>${right}/${total}</b> correct. "Blue electrons eat fish" (from class) and Chomsky's famous "Colorless green ideas sleep furiously" have perfect <b>form</b> but no <b>meaning</b>. A model trained only to predict the next token ends up respecting both, because real text does.`;
});

/* ---------- taxonomy ---------- */
const TX = [
  ["Artificial intelligence", "The broadest idea: machines doing tasks that seem to need intelligence. Includes rule-based systems, search, planning, and machine learning."],
  ["Machine learning", "Systems that learn patterns from data instead of hand-written rules: spam filters, recommendation, fraud detection, linear regression."],
  ["Deep learning", "Machine learning with multi-layer neural networks trained by gradient descent: image recognition, speech recognition."],
  ["Generative AI", "Deep learning models that create new content in many modalities: images (diffusion models), audio, video, and text."],
  ["Large language models", "Generative models for text, trained to predict the next token: GPT, Claude, Gemini, Llama. The brain of the agents in this bootcamp."]
];
let txI = 4;
const nestHTML = i => i >= TX.length ? "" : `<div class="nest ${i === txI ? "on" : ""}" role="button" tabindex="0" data-i="${i}"><span>${esc(TX[i][0])}</span>${nestHTML(i + 1)}</div>`;
const renderTx = () => {
  $("#taxBox").innerHTML = '<h4>Click a layer</h4>' + nestHTML(0);
  $$("#taxBox .nest").forEach(n => { const f = e => { e.stopPropagation(); txI = +n.dataset.i; renderTx(); }; n.addEventListener("click", f); n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(e); } }); });
  $("#taxCard").innerHTML = `<h4>${esc(TX[txI][0])}</h4><p>${esc(TX[txI][1])}</p><p class="small muted" style="margin:0">${txI < 4 ? "Contains everything inside it." : "The narrowest: a subset of all the others."}</p>`;
};
renderTx();

/* ---------- training step ---------- */
const TR = [
  ["Data", '<span class="d">source ›</span> the Harry Potter books (raw text, no labels)\n"Harry Potter and the Philosopher\'s Stone. Mr and Mrs Dursley, of number four, Privet Drive, were proud to say…"'],
  ["Tokenize", '<span class="d">split into tokens ›</span>\n[Harry] [ Potter] [ and] [ the] [ Philos] [opher] [\'s] [ Stone] [.] …\n<span class="d">each token becomes a number the model can compute with</span>'],
  ["Model", '<span class="d">input ›</span> "Harry Potter and the Philosopher\'s"\n<span class="o">→ embeddings → [attention → normalization → feed-forward] × many layers → output layer</span>\n<span class="d">175B adjustable parameters live in these layers</span>'],
  ["Prediction", '<span class="d">predicted next token ›</span>\n  " Stone"  0.20\n  " Book"   0.11\n  " Code"   0.07\n  …\n<span class="d">actual next token in the text ›</span> " Stone"'],
  ["Loss", '<span class="d">categorical cross-entropy ›</span>\nloss = −ln P(actual token) = −ln(0.20) = <span class="t">1.61</span>\n<span class="d">high loss: the model wasn\'t confident about the right answer</span>'],
  ["Backprop", '<span class="d">backpropagation ›</span> nudge every parameter slightly so " Stone" gets more probability next time\n<span class="d">after many steps ›</span> P(" Stone") = 0.92, loss = <span class="a">0.08</span>\n<span class="d">repeat for trillions of tokens → a pre-trained (foundation) model</span>']
];
let trI = 0;
const renderTr = () => {
  $("#trSteps").innerHTML = TR.map(([n], i) => `<span class="${i === trI ? "on" : i < trI ? "done" : ""}">${i + 1}. ${esc(n)}</span>`).join("");
  $("#trView").innerHTML = TR[trI][1];
  $("#trPrev").disabled = trI === 0; $("#trNext").disabled = trI === TR.length - 1;
};
$("#trNext").addEventListener("click", () => { trI++; renderTr(); });
$("#trPrev").addEventListener("click", () => { trI--; renderTr(); });
renderTr();

/* ---------- base vs fine-tuned ---------- */
let bfM = "base";
const renderBf = () => {
  $$("#bfSeg button").forEach(b => b.classList.toggle("on", b.dataset.m === bfM));
  $("#bfView").innerHTML = '<span class="d">prompt ›</span> What is the capital of France?\n' + (bfM === "base" ? '<span class="t">base model ›</span> What is the capital of Germany? What is the capital of Italy? What is the capital of Spain? These quiz questions test…' : '<span class="a">fine-tuned ›</span> The capital of France is Paris.');
  $("#bfOut").innerHTML = bfM === "base" ? "A base model just continues text the way the internet does: a question is often followed by more questions. It knows the answer, but it isn't trained to <b>respond</b>." : "Fine-tuning on labelled instruction→answer pairs teaches it to treat your text as a request and reply. That's the model you'd put inside an agent.";
};
$$("#bfSeg button").forEach(b => b.addEventListener("click", () => { bfM = b.dataset.m; renderBf(); }));
renderBf();

/* ---------- interview ---------- */
const QA = [
  ["What is a large language model?", "A neural network (a transformer) with billions of parameters, trained to predict the next token given the previous ones. Generation repeats that prediction.", "\"Large\" refers to the parameter count; \"language\" because, to predict text well, it learns the language itself."],
  ["Why can't you just count which word comes next?", "The number of possible continuations explodes (vocabulary^n), and most sentences never appeared in the data. A model generalizes to unseen inputs.", "Like fitting t = √(2h/g) to drop experiments instead of keeping a table."],
  ["Is an LLM's output deterministic?", "No. It produces a probability distribution over the next token (e.g. \"to\" at ~80%) and a decoding strategy picks one: greedy or sampled.", "That's why the same prompt can give different answers, and why agents need evaluation."],
  ["What are emergent abilities?", "Abilities absent in smaller models that appear past a size threshold, such as multi-digit arithmetic or word unscrambling.", "A main reason labs scaled models; researchers debate how sudden the jumps really are."],
  ["Why do LLMs need billions of parameters?", "Technically, abilities emerge with scale. Intuitively, predicting text well requires learning grammar (form) and knowledge about the world (meaning), which needs huge capacity.", "Nobody teaches it grammar; it learns it to predict better."],
  ["How is an LLM built?", "Collect massive unlabelled text → pre-train on next-token prediction (foundation model) → fine-tune on labelled examples (instructions).", "Pre-training is the expensive part (~$4.6M estimated for GPT-3)."],
  ["What happens in one pre-training step?", "Tokenize text → forward pass through the transformer → predicted distribution vs actual next token → cross-entropy loss → backpropagation updates all parameters.", "Repeated over trillions of tokens."],
  ["Base model vs fine-tuned model?", "A base model continues text; a fine-tuned (instruction-tuned) model follows instructions and answers.", "Products like ChatGPT are pre-trained and fine-tuned."],
  ["How do LLMs, generative AI, deep learning and ML relate?", "AI ⊃ machine learning ⊃ deep learning ⊃ generative AI ⊃ large language models.", "LLMs are the text-generating part of generative AI."],
  ["Why are agents built on LLMs?", "Agents must read pages, understand feedback, plan and decide, and all of that runs through language. LLMs are the most capable language understanders.", "Other ML (e.g. vision) can be tools; the brain is the LLM."],
  ["What are small language models, and why use them?", "Much smaller models trained on focused data for a narrow use case: cheaper, faster, can run privately inside an enterprise.", "Often 1–8B parameters in industry; good when the task is specific."],
  ["How did one LLM replace many NLP models?", "Old NLP needed a model per task (translation, summarization, grammar). A single model trained on next-token prediction learns all of them as by-products.", "Fine-tuning improves them further."]
];
$("#qaList").innerHTML = QA.map(([q, s, l]) => `<details class="qa"><summary>${esc(q)}</summary><div><p><b>Short answer:</b> ${esc(s)}</p><p class="muted" style="margin:0">${esc(l)}</p></div></details>`).join("");
let fcI = 0;
const renderFC = () => { $("#fcQ").textContent = QA[fcI][0]; $("#fcA").textContent = QA[fcI][1]; $("#fcA").hidden = true; $("#fcShow").textContent = "Show answer"; $("#fcN").textContent = `Card ${fcI + 1} of ${QA.length}`; };
$("#fcShow").addEventListener("click", () => { const a = $("#fcA"); a.hidden = !a.hidden; $("#fcShow").textContent = a.hidden ? "Show answer" : "Hide answer"; });
$("#fcNext").addEventListener("click", () => { fcI = (fcI + 1) % QA.length; renderFC(); });
renderFC();

const GL = [
  ["Language model", "A model that predicts the next token from the previous ones."],
  ["Token", "A chunk of text (a word or part of a word) the model reads and writes."],
  ["Vocabulary", "The set of all tokens the model knows."],
  ["Parameter", "A learned number (weight or bias) inside the model."],
  ["Model", "A function from input to output, fitted to data (like t = √(2h/g))."],
  ["Probability distribution", "A chance assigned to every possible next token, summing to 100%."],
  ["Greedy decoding", "Always choosing the most likely next token."],
  ["Sampling", "Choosing the next token at random according to the probabilities."],
  ["Log-probabilities", "The (log) probabilities an API can return for each candidate token."],
  ["Transformer", "The neural architecture (2017) behind modern LLMs."],
  ["Attention", "How each token weighs the other tokens to understand context."],
  ["Scaling law", "The trend that models improve predictably as size, data and compute grow."],
  ["Emergent ability", "A skill that appears only above a certain model size."],
  ["Form / meaning", "Grammar of a language / what sentences actually refer to."],
  ["Pre-training", "Training on huge raw text to predict the next token."],
  ["Foundation (base) model", "The result of pre-training, before fine-tuning."],
  ["Fine-tuning", "Further training on labelled examples for specific behaviour."],
  ["Labelled data", "Inputs paired with the correct outputs."],
  ["Common Crawl", "A huge open archive of crawled web pages used for training."],
  ["Cross-entropy loss", "How wrong the predicted distribution was: −ln P(correct token)."],
  ["Backpropagation", "The algorithm that adjusts all parameters to reduce the loss."],
  ["Generative AI", "AI that creates new text, images, audio or video."],
  ["Small language model (SLM)", "A smaller, cheaper model specialized for a narrow domain."],
  ["API key", "A secret credential to call a model provider's API; never share it."]
];
$("#gloss tbody").innerHTML = GL.map(([t, d]) => `<tr><td data-l="Term"><b>${esc(t)}</b></td><td data-l="Meaning">${esc(d)}</td></tr>`).join("");
}
