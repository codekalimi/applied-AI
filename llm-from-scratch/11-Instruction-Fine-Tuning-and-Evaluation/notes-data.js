window.NOTES = {
brand: "Lesson 11 · Instruction fine-tuning and evaluation",
footer: "Lesson 11 of LLMs from Scratch. Covers Build course videos U07M01 (preparing a dataset for supervised instruction fine-tuning), U07M02 (organising data into training batches), U07M03 (data loaders for an instruction dataset), U07M04 (loading a pre-trained LLM), U07M05 (fine-tuning on instruction data), U07M06 (extracting and saving responses) and U07M07 (evaluating the fine-tuned LLM). Scores from an LLM judge vary with the judge model and settings; treat the book's numbers as indicative.",
hero: {
 h1: "A base model continues text; an assistant answers. The difference is about a thousand examples of \"instruction → good response\", formatted the same way every time, with the loss computed on the right tokens.",
 lead: "The Build course turns <b>GPT-2 medium (355M)</b> into a small instruction follower: <b>1,100</b> instruction–response pairs in the <b>Alpaca prompt format</b>, split <b>85/10/5</b>, a <b>custom collate function</b> that pads each batch only to its longest example, shifts targets, and replaces extra padding with <b>−100</b> so the loss ignores it (while keeping one end-of-text token so the model learns to stop). It trains with the same loop as Lesson 08, <b>extracts responses</b> for the test set, and <b>scores them with a local LLM judge</b> (Llama via Ollama) on a 0–100 scale.",
 three: "Instruction fine-tuning is next-token training on formatted prompt–response pairs. Each example is wrapped in a fixed template, batches are padded dynamically, padding positions are masked out of the loss with −100, and the end-of-text token is kept so the model learns where answers end. After training, you generate answers for held-out instructions, strip the prompt, and evaluate: by hand, with benchmarks, or with a stronger LLM as judge.",
 stations: [["what", "What changes", "Base → assistant"], ["format", "Prompt format", "Alpaca template"], ["split", "Dataset + split", "1,100 · 85/10/5"], ["collate", "Custom collate", "Pad, shift, −100", 1], ["load", "Load GPT-2 medium", "355M"], ["train", "Fine-tune", "Same loop"], ["extract", "Extract responses", "Strip the prompt"], ["eval", "Evaluate", "LLM as judge"], ["slips", "Lecture notes", "Context"]]
},
sections: [
{id: "what", nav: "What changes", part: "From base model to instruction follower (Build U07M01)", h2: "Same architecture, same loss; different data, formatted consistently",
 html: `<div class="two"><div>
 <ul class="clean"><li>The pre-trained GPT-2 asked to "convert 45 kilometres to metres" rambles or repeats the prompt: it was trained to continue web text, not to answer.</li><li><b>Supervised instruction fine-tuning (SFT)</b> trains it on examples of instructions with ideal responses. The model learns the pattern "after ### Response:, write the answer, then stop".</li><li>No new head (unlike Lesson 10): the output is still the full vocabulary, because answers are free text.</li><li>This is stage 2b of Lesson 08's pipeline; preference tuning (RLHF/DPO) usually follows in real assistants.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: training a new waiter</h4><p>The new waiter already speaks the language (pre-training). You show them a few hundred real orders and the right way to respond: take the order, confirm, stop talking. After that they handle new orders in the same style.</p></div>
 <div class="card"><h4>Small data, big behaviour change</h4><p>1,100 examples is tiny compared with pre-training, yet changes how the model responds. Instruction tuning mostly teaches <b>format and behaviour</b>; knowledge comes from pre-training.</p></div></div></div>`},
{id: "format", nav: "Format", part: "The Alpaca prompt format (Build U07M01)", h2: "Wrap every example in the same template, so the model learns where the instruction ends and the answer begins",
 html: `<div class="two"><div>
 <pre><code>def format_input(entry):
    text = ("Below is an instruction that describes a task. "
            "Write a response that appropriately completes the request."
            f"\\n\\n### Instruction:\\n{entry['instruction']}")
    if entry["input"]:
        text += f"\\n\\n### Input:\\n{entry['input']}"
    return text

entry = {"instruction": "Identify the correct spelling of the following word.",
         "input": "Ocassion", "output": "The correct spelling is 'Occasion.'"}
full_text = format_input(entry) + f"\\n\\n### Response:\\n{entry['output']}"</code></pre>
 </div><div>
 <ul class="clean"><li><b>Alpaca</b> (Stanford, 2023) was one of the first public instruction datasets; its template is simple and widely copied.</li><li>The <code>### Input:</code> section is optional; many instructions don't need it.</li><li>Alternatives: the <b>Phi-3</b> style (<code>&lt;|user|&gt;</code> … <code>&lt;|assistant|&gt;</code>) is shorter, and modern chat models use special role tokens and <code>apply_chat_template</code>.</li><li><b>Use the same template at inference</b>: a model fine-tuned on Alpaca format expects "### Response:" before it answers.</li></ul>
 <div data-w="tmpl"></div></div></div>`},
{id: "split", nav: "Dataset", part: "Dataset and split (Build U07M01)", h2: "1,100 JSON entries, split 85% train, 10% test, 5% validation",
 html: `<div class="two"><div>
 <pre><code>with open("instruction-data.json") as f:
    data = json.load(f)                 # 1,100 entries
train_portion = int(len(data) * 0.85)   # 935
test_portion  = int(len(data) * 0.10)   # 110
train_data = data[:train_portion]
test_data  = data[train_portion:train_portion + test_portion]
val_data   = data[train_portion + test_portion:]   # 55</code></pre>
 </div><div>
 <ul class="clean"><li>Each entry has <code>instruction</code>, optional <code>input</code> and <code>output</code> (the ideal response): spelling fixes, unit conversions, rewriting sentences, simple facts.</li><li>Validation (55) watches overfitting during training; test (110) is generated and scored at the end.</li><li>Real instruction datasets range from thousands to millions of examples; quality and diversity matter more than size.</li></ul></div></div>`},
{id: "collate", nav: "Collate", part: "Organising data into batches (Build U07M02–U07M03)", h2: "A custom collate function pads each batch to its own longest example, builds shifted targets and masks padding with −100",
 html: `<div class="two"><div data-w="coll"></div>
 <div><pre><code>def custom_collate_fn(batch, pad_token_id=50256, ignore_index=-100,
                      allowed_max_length=None, device="cpu"):
    batch_max = max(len(item) + 1 for item in batch)
    inputs_lst, targets_lst = [], []
    for item in batch:
        new = item + [pad_token_id]                        # add one end-of-text
        padded = new + [pad_token_id] * (batch_max - len(new))
        inputs = torch.tensor(padded[:-1])
        targets = torch.tensor(padded[1:])                 # shift by one
        mask = targets == pad_token_id
        idx = torch.nonzero(mask).squeeze()
        if idx.numel() > 1:
            targets[idx[1:]] = ignore_index                # keep the first pad (EOS)
        if allowed_max_length is not None:
            inputs, targets = inputs[:allowed_max_length], targets[:allowed_max_length]
        inputs_lst.append(inputs); targets_lst.append(targets)
    return torch.stack(inputs_lst).to(device), torch.stack(targets_lst).to(device)

collate = functools.partial(custom_collate_fn, device=device, allowed_max_length=1024)
train_loader = DataLoader(InstructionDataset(train_data, tokenizer), batch_size=8,
                          collate_fn=collate, shuffle=True, drop_last=True)</code></pre></div></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Why −100?</h4><p>It's <code>F.cross_entropy</code>'s default <code>ignore_index</code>: positions with target −100 add nothing to the loss or gradients. Padding shouldn't teach the model anything.</p></div>
 <div class="card"><h4>Why keep one padding token?</h4><p>The first 50256 after the response is the <b>end-of-text</b> signal. Keeping it as a target teaches the model to emit it, so generation can stop (Lesson 09's eos_id).</p></div>
 <div class="card"><h4>Dynamic padding</h4><p>Batches have different lengths (61, 76, 73… tokens in the video). Padding per batch instead of to the dataset's longest saves a lot of compute.</p></div>
 <div class="card"><h4>Masking the instruction too</h4><p>Optionally set the instruction and template tokens to −100 as well, so the loss covers only the response. The book leaves them in and discusses this as an exercise; results vary by dataset.</p></div></div>`},
{id: "load", nav: "Load", part: "Loading a pre-trained LLM (Build U07M04)", h2: "Use GPT-2 medium (355M): small models were too weak to follow instructions well",
 html: `<div class="two"><div>
 <pre><code>CHOOSE_MODEL = "gpt2-medium (355M)"
BASE_CONFIG.update(model_configs[CHOOSE_MODEL])   # 1024 wide, 24 layers, 16 heads
settings, params = download_and_load_gpt2(model_size="355M", models_dir="gpt2")
model = GPTModel(BASE_CONFIG)
load_weights_into_gpt(model, params)
model.eval()
# before fine-tuning: the answer just repeats or rambles</code></pre>
 </div><div>
 <ul class="clean"><li>Raschka found the 124M model's instruction-following "really not good"; 355M is a sweet spot that still runs without a GPU. The download is about 1.4 GB.</li><li>Before fine-tuning, the model echoes the template or produces unrelated text, which gives a baseline to compare against.</li><li>Everything else is reused from Lessons 07–09: model class, weight loader, generate().</li></ul></div></div>`},
{id: "train", nav: "Fine-tune", part: "Fine-tuning on instruction data (Build U07M05)", h2: "The Lesson 08 loop, unchanged: AdamW, a couple of epochs, watch train and validation loss",
 html: `<div class="two"><div>
 <pre><code>optimizer = torch.optim.AdamW(model.parameters(), lr=0.00005, weight_decay=0.1)
train_losses, val_losses, tokens_seen = train_model_simple(
    model, train_loader, val_loader, optimizer, device,
    num_epochs=2, eval_freq=5, eval_iter=5,
    start_context=format_input(val_data[0]), tokenizer=tokenizer)
torch.save(model.state_dict(), "gpt2-medium355M-sft.pth")</code></pre>
 </div><div>
 <ul class="clean"><li><b>All parameters</b> are trained here (no freezing), with a small learning rate so pre-trained knowledge isn't wiped.</li><li>Two epochs over 935 examples: training loss falls quickly; validation loss falls then levels off.</li><li>The printed sample after each epoch shows the change: the model starts answering in the "### Response:" slot.</li><li>On a CPU this takes a while for 355M parameters; a GPU makes it minutes. LoRA (Course 6) would train far fewer parameters.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "extract", nav: "Extract", part: "Extracting and saving responses (Build U07M06)", h2: "Generate for each test instruction, cut away the echoed prompt, and save responses next to the references",
 html: `<div class="two"><div>
 <pre><code>for i, entry in tqdm(enumerate(test_data), total=len(test_data)):
    input_text = format_input(entry)
    ids = generate(model, text_to_token_ids(input_text, tokenizer).to(device),
                   max_new_tokens=256, context_size=BASE_CONFIG["context_length"],
                   eos_id=50256)
    generated = token_ids_to_text(ids, tokenizer)
    response = generated[len(input_text):].replace("### Response:", "").strip()
    test_data[i]["model_response"] = response

with open("instruction-data-with-response.json", "w") as f:
    json.dump(test_data, f, indent=4)</code></pre>
 </div><div>
 <ul class="clean"><li>The model's output includes the prompt; slicing off <code>len(input_text)</code> characters and the "### Response:" tag leaves just the answer, like ChatGPT shows you.</li><li><code>eos_id=50256</code> stops generation when the model emits end-of-text, which it learned thanks to the kept padding token.</li><li>Saving responses to JSON separates generation (slow, needs the model) from evaluation (can run later or elsewhere).</li><li>Typical early results: correct on easy conversions and spellings, wrong or vague on harder or factual items.</li></ul></div></div>`},
{id: "eval", nav: "Evaluate", part: "Evaluating the fine-tuned LLM (Build U07M07)", h2: "Ask a stronger local model to score each response 0–100 against the reference",
 html: `<div class="two"><div>
 <pre><code>def query_model(prompt, model="llama3.2", url="http://localhost:11434/api/chat"):
    data = {"model": model, "messages": [{"role": "user", "content": prompt}],
            "options": {"seed": 123, "temperature": 0, "num_ctx": 2048}}
    # POST to the local Ollama server, read the streamed reply
    ...

def generate_model_scores(json_data, json_key, model="llama3.2"):
    scores = []
    for entry in json_data:
        prompt = (f"Given the input \`{format_input(entry)}\` and correct output "
                  f"\`{entry['output']}\`, score the model response \`{entry[json_key]}\` "
                  f"on a scale from 0 to 100, where 100 is the best score. "
                  f"Respond with the integer number only.")
        try: scores.append(int(query_model(prompt, model)))
        except ValueError: continue
    return scores</code></pre>
 </div><div>
 <ul class="clean"><li>Three evaluation families: <b>benchmarks</b> (MMLU-style multiple choice), <b>human preference</b> (side-by-side votes, like Chatbot Arena), and <b>LLM-as-judge</b> (a strong model grades answers). The book uses the third.</li><li><b>Ollama</b> runs open models locally; the video uses <b>Llama 3.2</b> (the book used Llama 3 8B). Temperature 0 and a fixed seed make scores repeatable.</li><li>"Respond with the integer only" makes parsing easy; unparseable replies are skipped.</li><li>The book's GPT-2 medium averages roughly <b>50/100</b>: clearly better than the base model, far from an assistant. Bigger base models, more data, and preference tuning close the gap.</li></ul>
 <div class="card"><h4>Course 5 connection</h4><p>LLM-as-judge needs its own validation: check judge scores against human labels on a sample, watch for bias towards longer answers, and keep the judge prompt fixed. Course 5 (AI Evals) covers this in depth.</p></div></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Context", h2: "Things to keep in mind",
 html: `<div class="grid2"><div class="card"><h4>"85% training, 10% testing"</h4><p>And the remaining 5% (55 examples) is validation. The video doesn't say the last part aloud.</p></div>
 <div class="card"><h4>Judge model version</h4><p>The video uses Llama 3.2 via Ollama; the book's text uses Llama 3 8B. Scores differ by judge, so compare models only under the same judge and prompt.</p></div>
 <div class="card"><h4>Base vs instruct</h4><p>Fine-tuning a <b>base</b> model with a template is how instruct models are made. If you start from an already-instruct model, use its own chat template instead of Alpaca.</p></div>
 <div class="card"><h4>−100 isn't magic</h4><p>It works because <code>F.cross_entropy(ignore_index=-100)</code> is the default. If you set a different ignore_index, use that value instead.</p></div></div>`}
],
widgets: {
 tmpl: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Build a training example</h4><label class="field"><span>Instruction</span><input type="text" id="i" value="Convert 45 kilometers to meters." style="width:100%"></label><label class="field"><span>Input (optional)</span><input type="text" id="n" value="" style="width:100%"></label><label class="field"><span>Response</span><input type="text" id="r" value="45 kilometers is 45000 meters." style="width:100%"></label><label class="field"><span>Style</span><select id="s"><option value="a">Alpaca</option><option value="p">Phi-3</option></select></label><pre id="o" style="white-space:pre-wrap"></pre>`;
  const esc = s => s.replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));
  const draw = () => { const i = el.querySelector("#i").value, n = el.querySelector("#n").value, r = el.querySelector("#r").value, s = el.querySelector("#s").value;
   const t = s === "a" ? `Below is an instruction that describes a task. Write a response that appropriately completes the request.\n\n### Instruction:\n${i}${n ? `\n\n### Input:\n${n}` : ""}\n\n### Response:\n${r}<|endoftext|>` : `<|user|>\n${i}${n ? "\n" + n : ""}\n<|assistant|>\n${r}<|endoftext|>`;
   el.querySelector("#o").innerHTML = esc(t) + `\n\n≈ ${Math.round(t.length / 4)} tokens`; };
  el.querySelectorAll("input,select").forEach(x => x.addEventListener("input", draw)); draw(); }},
 coll: {type: "custom", render: el => {
  el.classList.add("demo");
  const B = [[0, 1, 2, 3, 4], [5, 6], [7, 8, 9]];
  el.innerHTML = `<h4>custom_collate_fn on a toy batch</h4><p style="margin:0 0 6px;font-size:14px">Three examples of token IDs (made-up 0–9, like the video). P = pad/end-of-text 50256.</p><label class="field"><span>Step</span><select id="s"><option value="0">1 · raw examples</option><option value="1">2 · add one end-of-text, pad to batch max</option><option value="2">3 · inputs and shifted targets</option><option value="3">4 · mask extra padding with −100</option></select></label><div id="o" class="scrollx"></div><p id="n" style="font-size:13px;margin:6px 0 0"></p>`;
  const P = "P";
  const draw = () => { const s = +el.querySelector("#s").value, mx = Math.max(...B.map(b => b.length + 1));
   const padded = B.map(b => [...b, P, ...Array(mx - b.length - 1).fill(P)]);
   const cell = v => `<td class="${v === -100 ? "" : v === P ? "hl" : ""}" style="${v === -100 ? "opacity:.5" : ""}">${v}</td>`;
   let h = "";
   if (s === 0) h = B.map((b, i) => `<tr><th>ex ${i + 1}</th>${b.map(cell).join("")}</tr>`).join("");
   if (s === 1) h = padded.map((b, i) => `<tr><th>ex ${i + 1}</th>${b.map(cell).join("")}</tr>`).join("");
   if (s >= 2) h = padded.map((b, i) => { const inp = b.slice(0, -1); let tg = b.slice(1); if (s === 3) { let seen = false; tg = tg.map(v => v === P ? (seen ? -100 : (seen = true, v)) : v); } return `<tr><th>in ${i + 1}</th>${inp.map(cell).join("")}</tr><tr><th>tgt ${i + 1}</th>${tg.map(cell).join("")}</tr>`; }).join("");
   el.querySelector("#o").innerHTML = `<table class="mat">${h}</table>`;
   el.querySelector("#n").textContent = ["Different lengths can't stack into one tensor.", "Padded to the longest in this batch (6), not the whole dataset.", "Targets = inputs shifted one to the left, as in pre-training.", "Only the first P stays as a target (learn to stop); the rest are −100 and ignored by the loss."][s]; };
  el.querySelector("#s").addEventListener("input", draw); draw(); }},
 quiz: {type: "quiz", title: "Instruction tuning check", items: [
  ["Why replace padding targets with −100?", ["It's the pad ID", "cross_entropy ignores −100 by default", "To speed up training"], 1, "Padding positions then add nothing to the loss."],
  ["Why keep the first end-of-text token as a target?", ["Tokenizer requirement", "So the model learns to stop generating", "To fill the batch"], 1, "That's what eos_id relies on later."],
  ["What does dynamic padding save?", ["Vocabulary", "Compute on unnecessary padding", "Model size"], 1, "Each batch is padded only to its own longest example."],
  ["Why GPT-2 medium instead of small?", ["Needed for the template", "124M followed instructions poorly", "Small can't load"], 1, "355M is a better balance of quality and laptop-friendliness."],
  ["How is the book's model evaluated?", ["Accuracy on labels", "A local Llama judge scoring 0–100", "Perplexity only"], 1, "LLM-as-judge via Ollama."]]}
},
oneline: "Instruction fine-tuning turns a base model into an instruction follower by next-token training on prompt–response pairs in a fixed template (Alpaca: instruction, optional input, ### Response:); the book uses 1,100 examples split 85/10/5 (935/110/55), a custom collate function that pads each batch to its longest example with 50256, shifts targets by one, keeps the first end-of-text token so the model learns to stop and replaces remaining padding with −100 so cross-entropy ignores it, fine-tunes GPT-2 medium (355M) with AdamW lr 5e-5 for 2 epochs, extracts responses by stripping the echoed prompt, and evaluates them with a local Llama judge via Ollama scoring 0–100 (roughly 50 on average).",
qa: [
 ["What is supervised instruction fine-tuning?", "Next-token training on formatted instruction–response pairs so a base model learns to answer.", ""],
 ["Classification vs instruction fine-tuning?", "New small head + labels vs original vocabulary head + free-text responses.", ""],
 ["What is the Alpaca prompt format?", "A fixed preamble, ### Instruction:, optional ### Input:, then ### Response:.", ""],
 ["Why a consistent template?", "The model learns where instructions end and answers begin; use it at inference too.", ""],
 ["What does the custom collate function do?", "Pads per batch, adds one end-of-text, shifts targets, masks extra padding with −100.", ""],
 ["Why −100?", "Default ignore_index of cross-entropy, so masked positions don't affect the loss.", ""],
 ["Why keep one end-of-text token?", "To teach the model when to stop.", ""],
 ["Should instruction tokens be masked?", "Optional; masking trains only on responses. Results vary.", ""],
 ["Which model and settings does the book use?", "GPT-2 medium 355M, AdamW lr 5e-5, weight decay 0.1, 2 epochs.", ""],
 ["How are responses extracted?", "Generate, slice off the prompt text and the ### Response: tag.", ""],
 ["How is the model evaluated?", "LLM-as-judge: Llama via Ollama scores each answer 0–100 against the reference.", ""],
 ["Other ways to evaluate instruction models?", "Benchmarks like MMLU, human preference comparisons.", ""]
],
gloss: [
 ["Instruction fine-tuning (SFT)", "Training on instruction–response pairs."],
 ["Prompt template", "Fixed format wrapping each example."],
 ["Alpaca format", "### Instruction / ### Input / ### Response template."],
 ["Collate function", "Turns a list of examples into one batch tensor."],
 ["Dynamic padding", "Padding each batch only to its longest example."],
 ["ignore_index (−100)", "Target value cross-entropy skips."],
 ["functools.partial", "Pre-fill some arguments of a function."],
 ["GPT-2 medium", "355M-parameter GPT-2 (24 layers, 1,024 wide)."],
 ["LLM-as-a-judge", "Using a strong LLM to score outputs."],
 ["Ollama", "Tool for running open LLMs locally."],
 ["Response extraction", "Stripping the prompt from generated text."],
 ["Instruction masking", "Excluding prompt tokens from the loss."]
]
};
