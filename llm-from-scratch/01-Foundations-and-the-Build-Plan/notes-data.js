window.NOTES = {
brand: "Lesson 01 · Foundations and the build plan",
footer: "Lesson 1 of LLMs from Scratch. Covers Maths course lectures 1–4 (course intro, the optional SageMaker experiment notebook, course resources) and Build course videos U01M01 (Python environment setup, Sebastian Raschka) and U01M02 (foundations series overview, Abhinav Kimothi). The pipeline map and shape checker were added for this site.",
hero: {
 h1: "An LLM is a machine that turns text into numbers, mixes those numbers with attention, and turns them back into a guess for the next word. This course builds every step twice: once by hand, once in code.",
 lead: "Two courses, one path. The <b>Maths course</b> works through a transformer with pencil-sized numbers: embeddings, sine and cosine positions, dot products, softmax and value vectors. The <b>Build course</b> follows Sebastian Raschka's <i>Build a Large Language Model (From Scratch)</i>: you code a GPT in PyTorch, train it, load OpenAI's GPT-2 weights and fine-tune it. This lesson gives you <b>the whole map</b>, sets up your <b>Python environment</b>, and checks the <b>prerequisites</b> (tensors, matrix shapes, dot products) you'll use in every later lesson.",
 three: "Text is split into tokens, each token becomes an ID, each ID looks up an embedding vector, and position information is added. A stack of transformer blocks lets every token gather information from the others through attention. The last layer gives a score for every word in the vocabulary, softmax turns scores into probabilities, and the model picks the next token, appends it, and repeats.",
 stations: [["map", "The whole map", "Text → numbers → text"], ["courses", "Two courses", "Maths + code"], ["nexttoken", "Next-token loop", "One token at a time", 1], ["setup", "Python setup", "uv, venv, PyTorch"], ["notebook", "Maths notebook", "SageMaker + script.py"], ["prereqs", "Prerequisites", "Tensors and shapes"], ["slips", "Lecture notes", "What to watch for"]]
},
sections: [
{id: "map", nav: "Map", part: "The whole map", h2: "Every LLM does the same seven steps; each later lesson zooms into one of them",
 html: `<div class="two"><div data-w="pipe"></div>
 <div><div class="analogy"><h4>Analogy: a dabbawala relay</h4><p>A tiffin (your sentence) is picked up, given a code (token IDs), loaded onto trains with a seat number (embedding + position), passed through sorting stations where each tiffin checks which others it belongs with (attention blocks), and at the end a delivery decision is made (next token). Every station is simple; the system is powerful because there are many stations.</p></div>
 <div class="card"><h4>Where each step is taught</h4><ul class="clean"><li>Tokens and IDs: <b>Lesson 02</b></li><li>Embeddings and positions: <b>Lesson 03</b></li><li>Attention: <b>Lessons 04–06</b></li><li>Transformer block and GPT: <b>Lesson 07</b></li><li>Training: <b>Lesson 08</b>; generating: <b>Lesson 09</b></li><li>Fine-tuning: <b>Lessons 10–11</b>; BERT and modern models: <b>Lesson 12</b></li></ul></div></div></div>`},
{id: "courses", nav: "Two courses", part: "How the two courses fit", h2: "The Maths course explains why each step works; the Build course makes it run",
 html: `<div class="scroll"><table class="stack"><thead><tr><th></th><th>LLM &amp; Transformer Mathematics</th><th>Master and Build LLMs</th></tr></thead><tbody>
 <tr><td data-l=""><b>Style</b></td><td data-l="Maths">Hand calculations with tiny vectors (for example, the word "river" in a short sentence)</td><td data-l="Build">Coding along in Jupyter with PyTorch, chapter by chapter</td></tr>
 <tr><td data-l=""><b>Model family</b></td><td data-l="Maths">Encoder models: BERT and DistilBERT, masked language modelling</td><td data-l="Build">Decoder model: GPT-2, next-token prediction</td></tr>
 <tr><td data-l=""><b>Project</b></td><td data-l="Maths">A news-headline category classifier (business, health…) set up in an AWS SageMaker notebook</td><td data-l="Build">A 124M-parameter GPT trained on a short story, then GPT-2 weights fine-tuned as a spam classifier and an instruction follower</td></tr>
 <tr><td data-l=""><b>Instructors</b></td><td data-l="Maths">Part of an "AI Engineering" Udemy series</td><td data-l="Build">Sebastian Raschka (the book's author) and Abhinav Kimothi (foundations videos)</td></tr>
 <tr><td data-l=""><b>Best for</b></td><td data-l="Maths">Explaining attention on a whiteboard in an interview</td><td data-l="Build">Proving you can implement and debug a transformer</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Why combine them</h4><p>Interviewers ask both "explain self-attention" and "what shape is this tensor after the split into heads?". The maths gives you the first answer; the code gives you the second. Each lesson here shows the hand calculation and the PyTorch for the same idea next to each other.</p></div>
 <div class="say"><h4>How to study each lesson</h4><p>Read the maths section with a pencil, run the widget, then type the code yourself in a fresh notebook. Raschka's advice in the setup video: don't open the finished notebooks with outputs, because typing the code makes you notice every line.</p></div></div>`},
{id: "nexttoken", nav: "Next token", part: "The core loop", h2: "A GPT only ever answers one question: given these tokens, what comes next?",
 html: `<div class="two"><div data-w="gen"></div>
 <div><ul class="clean"><li>The model outputs a <b>probability for every token</b> in its vocabulary (50,257 for GPT-2).</li><li>A decoding rule picks one (the most likely, or a random draw shaped by temperature and top-k: Lesson 09).</li><li>The chosen token is <b>appended</b> and the whole sequence goes back in. This is called <b>autoregressive</b> generation.</li><li>Training (Lesson 08) teaches the model by showing it real text and penalising it when it gives low probability to the true next token.</li></ul>
 <div class="analogy"><h4>Analogy: antakshari</h4><p>Each singer only has to continue from where the last one stopped. Nobody plans the whole song chain in advance; each step looks at what has been sung so far and adds the next line. A GPT writes an essay the same way, one token at a time.</p></div></div></div>`},
{id: "setup", nav: "Setup", part: "Setting up Python (Build course, U01M01)", h2: "Leave the system Python alone, install 3.11 or 3.12, and work inside a virtual environment",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Don't touch the operating system's Python.</b> macOS ships an old one (3.9 in the video) that the OS itself uses.</li><li><b>Install a version one or two behind the newest</b> (3.11 or 3.12): PyTorch takes a few months to support each new Python release. The book's code was tested on 3.10–3.13.</li><li><b>uv</b> is a fast package manager with pip-like commands (<code>uv pip install</code>). Raschka moved to it from conda + pip.</li><li><b>A virtual environment</b> is a folder with its own Python and packages. If you break it, delete the folder and recreate it.</li><li><b>requirements.txt</b> installs everything for chapters 2–7 at once. TensorFlow is in it only to read OpenAI's original GPT-2 weight files in chapter 5; on Windows it can fail to install, so remove it until then or use plain pip.</li><li><b>No GPU needed.</b> The code runs on a five-year-old MacBook Air; it uses a GPU automatically if present. Google Colab or Lightning Studio are fallbacks.</li></ul>
 </div><div>
 <pre><code># one-time setup
brew install python@3.11        # or python.org installer
pip install uv
git clone https://github.com/rasbt/LLMs-from-scratch
cd LLMs-from-scratch
uv venv --python=python3.11     # creates .venv/
source .venv/bin/activate        # every new terminal
uv pip install -r requirements.txt
uv run jupyter lab

# in Colab (already isolated, so no venv)
!pip install uv
!uv pip install --system -r &lt;raw requirements URL&gt;</code></pre>
 <div class="card" style="margin-top:14px"><h4>Gotcha</h4><p>The package is called <code>torch</code>, not <code>pytorch</code>. And <code>.venv</code> is hidden in Finder because it starts with a dot.</p></div>
 </div></div>`},
{id: "notebook", nav: "Maths notebook", part: "The Maths course's notebook (lectures 2–3)", h2: "A training script you can't easily inspect, plus an optional notebook to print every step",
 html: `<div class="two"><div>
 <ul class="clean"><li>The Maths course belongs to a series that trains a <b>news-category classifier</b> (labels such as business and health) on <b>AWS SageMaker</b>. The training code lives in <code>script.py</code>, which only runs when the training job starts.</li><li>So the instructor creates an <b>optional experiment notebook</b> on a cheap <code>ml.t3.medium</code> instance with a PyTorch 2.0, Python 3.10, CPU image, pastes in the script's code, and adds <code>pip install transformers</code>.</li><li>The dataset has about <b>422,000 rows</b>; <code>df.sample(frac=0.05)</code> keeps about <b>21,000</b> for quick experiments.</li><li>You don't need AWS for this site: every calculation in later lessons runs in a local notebook or in the widgets here.</li></ul>
 </div><div>
 <div class="card bad"><h4>The notebook trap the instructor shows</h4><p>He commented out the sampling line, but <code>df</code> still pointed to the 21,000-row sample, because a notebook remembers the <b>last executed</b> value, not what the code now says. Fix: re-run the cell that loads the full data, or restart the kernel. This bites everyone who debugs LLM code in notebooks.</p></div>
 <div class="analogy"><h4>Analogy: a whiteboard nobody erased</h4><p>Crossing out a line in your notebook doesn't wipe what's already written on the classroom whiteboard. Until someone runs the eraser (re-run or restart), the old answer stays up.</p></div></div></div>`},
{id: "prereqs", nav: "Prerequisites", part: "The foundations you need (U01M02)", h2: "Python, linear algebra, PyTorch tensors and a few ML ideas; the rest is built up step by step",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Area</th><th>What you need</th><th>Used in</th></tr></thead><tbody>
 <tr><td data-l="Area"><b>Python</b></td><td data-l="Need">Loops, functions, classes (every layer is a class)</td><td data-l="Used in">All code</td></tr>
 <tr><td data-l="Area"><b>Linear algebra</b></td><td data-l="Need">Vectors, dot products, matrix multiplication, transpose</td><td data-l="Used in">Lessons 03–07</td></tr>
 <tr><td data-l="Area"><b>PyTorch</b></td><td data-l="Need">Tensors, shapes, <code>nn.Module</code>, <code>nn.Linear</code>, buffers, autograd (<code>.backward()</code>)</td><td data-l="Used in">Lessons 02–11</td></tr>
 <tr><td data-l="Area"><b>ML basics</b></td><td data-l="Need">Activations (ReLU, GELU), softmax, cross-entropy loss, overfitting, accuracy, precision, recall, F1</td><td data-l="Used in">Lessons 05, 08, 10</td></tr>
 </tbody></table></div>
 <pre style="margin-top:14px"><code>import torch
x = torch.tensor([[1., 2., 3.],
                  [4., 5., 6.]])     # shape (2, 3)
W = torch.randn(3, 4)                 # shape (3, 4)
y = x @ W                             # shape (2, 4)
print(y.shape)                        # torch.Size([2, 4])</code></pre>
 </div><div data-w="shape"></div></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>The one rule that prevents most bugs</h4><p>For <code>A @ B</code>, the <b>inner</b> sizes must match and the result takes the <b>outer</b> sizes: (m × <b>n</b>) @ (<b>n</b> × p) → (m × p). Transformers are long chains of these; say the shapes out loud as you code.</p></div>
 <div class="card"><h4>Vectorise, don't loop</h4><p>The foundations series replaces Python <code>for</code> loops with matrix operations. One <code>@</code> runs thousands of multiply-adds in optimised code (and on a GPU in parallel); a Python loop does them one at a time.</p></div></div>
 <div data-w="quiz" style="margin-top:14px"></div>`},
{id: "slips", nav: "Lecture notes", part: "Things to watch for in these lectures", h2: "Small slips and context the videos don't spell out",
 html: `<div class="grid2"><div class="card"><h4>"Masked language learning"</h4><p>The Maths intro says "masked language learning". The standard name is <b>masked language modelling (MLM)</b>, the training task of BERT (Lesson 12).</p></div>
 <div class="card"><h4>"Positions without learning them"</h4><p>True for the <b>sinusoidal</b> encodings the Maths course derives. GPT-2, which the Build course codes, <b>learns</b> its position embeddings instead, and most modern LLMs use RoPE. Lesson 03 compares all three.</p></div>
 <div class="card"><h4>Encoder vs decoder</h4><p>The Maths course's examples come from BERT/DistilBERT (they see the whole sentence at once). The Build course codes GPT (it only sees earlier tokens). The attention maths is the same; the mask is the difference (Lesson 06).</p></div>
 <div class="card"><h4>uv pip vs native uv</h4><p>The video uses <code>uv pip install</code> because it feels like pip. uv also has its own project workflow (<code>uv init</code>, <code>uv add</code>, <code>uv run</code>) with a lock file; worth learning once you are comfortable.</p></div></div>`}
],
widgets: {
 pipe: {type: "steps", title: "From text to the next token (\"The river bank was\")", items: [
  ["1 · Tokenize", "<p>Split text into pieces: <code>The</code> · <code> river</code> · <code> bank</code> · <code> was</code>. GPT-2 uses byte pair encoding, so rare words become several pieces.</p>"],
  ["2 · Token IDs", "<p>Look each piece up in the vocabulary: something like [464, 7850, 3331, 373]. Now it's just integers.</p>"],
  ["3 · Embeddings", "<p>Each ID selects a row of a learned table: a vector of 768 numbers in GPT-2 small. Similar words end up with similar vectors.</p>"],
  ["4 · Add positions", "<p>Add a position vector so \"bank\" at position 3 differs from \"bank\" at position 0.</p>"],
  ["5 · Transformer blocks", "<p>12 blocks in GPT-2 small. In each, attention lets \"bank\" look at \"river\" and become a river-bank vector, not a money-bank vector; then a small feed-forward network refines each token.</p>"],
  ["6 · Logits", "<p>The final vector of the last token is multiplied by an output matrix to get one score per vocabulary token: 50,257 scores.</p>"],
  ["7 · Softmax and pick", "<p>Softmax turns scores into probabilities. Pick one (say <code> flooded</code>), append it and repeat from step 1.</p>"]]},
 gen: {type: "custom", render: el => {
  el.classList.add("demo");
  const T = {"the": [["river", .5], ["bank", .3], ["boat", .2]], "river": [["bank", .6], ["was", .25], ["flowed", .15]], "bank": [["was", .55], ["flooded", .3], ["closed", .15]], "was": [["flooded", .45], ["full", .35], ["calm", .2]], "boat": [["was", .7], ["sank", .3]], "flowed": [["fast", 1]], "flooded": [["again", .6], ["today", .4]], "full": [["today", 1]], "calm": [["today", 1]], "closed": [["today", 1]], "sank": [["today", 1]], "fast": [["today", 1]], "again": [["today", 1]]};
  el.innerHTML = `<h4>Toy next-token loop</h4><p style="margin:0 0 8px">A pretend model with a tiny vocabulary. Each click asks "what comes next?" and appends the most likely token (greedy decoding).</p><div class="toks" id="seq"></div><div class="ctx" id="probs"></div><p style="margin:10px 0 0"><button class="btn" id="nx">Predict next token</button> <button class="btn ghost" id="rs">Reset</button></p>`;
  let seq = ["the"];
  const draw = () => { const last = seq[seq.length - 1], opts = T[last];
   el.querySelector("#seq").innerHTML = seq.map((t, i) => `<span class="${i === seq.length - 1 ? "o" : ""}"><b>${i}</b>${t}</span>`).join("");
   el.querySelector("#probs").innerHTML = opts ? opts.map(([w, p], i) => `<div class="ctxrow"><span>${w}</span><div class="t"><i class="${i ? "" : "o"}" style="width:${p * 100}%"></i></div><span class="v">${(p * 100).toFixed(0)}%</span></div>`).join("") : `<p style="margin:0">End of the toy vocabulary. A real model would keep going until an end token or a length limit.</p>`;
   el.querySelector("#nx").disabled = !opts; };
  el.querySelector("#nx").onclick = () => { const o = T[seq[seq.length - 1]]; if (o) { seq.push(o[0][0]); draw(); } };
  el.querySelector("#rs").onclick = () => { seq = ["the"]; draw(); };
  draw(); }},
 shape: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Matrix shape checker</h4><p style="margin:0 0 8px">Set the shapes of A and B for <code>A @ B</code>.</p>
  <label class="field"><span>A rows (m): <b id="vm">4</b></span><input type="range" id="m" min="1" max="8" value="4"></label>
  <label class="field"><span>A columns (n): <b id="vn">3</b></span><input type="range" id="n" min="1" max="8" value="3"></label>
  <label class="field"><span>B rows: <b id="vk">3</b></span><input type="range" id="k" min="1" max="8" value="3"></label>
  <label class="field"><span>B columns (p): <b id="vp">2</b></span><input type="range" id="p" min="1" max="8" value="2"></label>
  <div id="out" class="formula"></div><p id="ex" style="margin:6px 0 0;font-size:14px"></p>`;
  const draw = () => { const g = i => +el.querySelector("#" + i).value, m = g("m"), n = g("n"), k = g("k"), p = g("p");
   ["m", "n", "k", "p"].forEach(i => el.querySelector("#v" + i).textContent = g(i));
   el.querySelector("#out").innerHTML = n === k ? `(${m} × <b>${n}</b>) @ (<b>${k}</b> × ${p}) → <b>(${m} × ${p})</b> ✓<br>${m * p} outputs, each a dot product of length ${n}: ${m * n * p} multiply-adds` : `(${m} × <b>${n}</b>) @ (<b>${k}</b> × ${p}) ✗<br>RuntimeError: mat1 and mat2 shapes cannot be multiplied (${m}x${n} and ${k}x${p})`;
   el.querySelector("#ex").textContent = n === k ? "In a transformer: A could be 4 tokens × 3 embedding dims, B a weight matrix mapping 3 dims to 2." : "Fix: make A's columns equal B's rows, often by transposing one of them (B.T).";};
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 quiz: {type: "quiz", title: "Prerequisites check", items: [
  ["What is the shape of (8 × 768) @ (768 × 50257)?", ["(768 × 768)", "(8 × 50257)", "Error"], 1, "Inner sizes match (768); the result takes the outer sizes. That's 8 tokens × one score per vocabulary token: the logits."],
  ["Why install Python 3.11 instead of the newest release?", ["It's faster", "PyTorch may not support the newest release yet", "The book requires exactly 3.11"], 1, "PyTorch support lags new Python releases by a few months; one or two versions back is safe."],
  ["You commented out df = df.sample(frac=0.05) but df still has 21,000 rows. Why?", ["Pandas caches files", "The notebook kept the last executed value", "sample() is permanent"], 1, "Notebook state is whatever ran last. Re-run the loading cell or restart the kernel."],
  ["Why is TensorFlow in requirements.txt of a PyTorch book?", ["Training uses it", "To read OpenAI's GPT-2 weight files", "For tokenization"], 1, "OpenAI released GPT-2 weights as TensorFlow checkpoints; it's used only to load them in chapter 5."]]}
},
oneline: "An LLM tokenizes text, maps tokens to IDs and embedding vectors, adds positions, passes them through transformer blocks where attention mixes information between tokens, produces logits over the vocabulary, applies softmax and picks the next token, repeating autoregressively; this course learns each step by hand (Maths course, BERT-style examples) and in PyTorch (Build course, GPT-2), after setting up Python 3.11/3.12 with uv in a virtual environment and checking tensor shapes and other prerequisites.",
qa: [
 ["What does a GPT-style LLM predict?", "The probability of every vocabulary token being the next token, given all previous tokens.", ""],
 ["What is autoregressive generation?", "Generating one token at a time, appending each to the input before predicting the next.", ""],
 ["Name the main steps from text to next token.", "Tokenize, token IDs, embeddings, add positions, transformer blocks, logits, softmax and pick.", ""],
 ["How big is GPT-2's vocabulary?", "50,257 tokens.", ""],
 ["Why use a virtual environment?", "Packages and Python live in one deletable folder, so mistakes don't break the system.", ""],
 ["Why not use the system Python on macOS?", "The OS depends on it; changing it can break things, and it's usually old.", ""],
 ["What's the rule for A @ B?", "Inner dimensions must match; the result has the outer dimensions.", ""],
 ["Why vectorise instead of looping?", "Matrix operations run in optimised parallel code, far faster than Python loops.", ""],
 ["What's the difference between the two courses' model families?", "Maths: encoder models (BERT, masked LM). Build: decoder model (GPT-2, next-token prediction).", ""],
 ["Do you need a GPU for the Build course?", "No; it runs on a laptop CPU and uses a GPU automatically if available.", ""]
],
gloss: [
 ["LLM", "Large language model: a neural network trained to predict text."],
 ["Token", "A piece of text (word, sub-word or symbol) the model reads."],
 ["Token ID", "The integer that represents a token in the vocabulary."],
 ["Embedding", "A learned vector that represents a token."],
 ["Logits", "Raw scores, one per vocabulary token, before softmax."],
 ["Softmax", "A function that turns scores into probabilities that sum to 1."],
 ["Autoregressive", "Generating one step at a time, feeding outputs back as inputs."],
 ["Tensor", "A multi-dimensional array of numbers in PyTorch."],
 ["uv", "A fast Python package manager with pip-like commands."],
 ["Virtual environment", "A folder with its own Python and packages."],
 ["GPT-2", "OpenAI's 2019 decoder model whose architecture the Build course codes."],
 ["BERT", "Google's 2018 encoder model trained with masked language modelling."],
 ["SageMaker", "AWS's managed service for notebooks and training jobs."]
]
};
