window.NOTES = {
brand: "Lesson 08 · Training: loss, perplexity and backpropagation",
footer: "Lesson 8 of LLMs from Scratch. Covers Maths course lecture 35 (how LLMs learn: loss, backpropagation and training) and Build course videos U05M01 (prerequisites: losses, overfitting, evaluation), U05M02 (using GPT to generate text), U05M03 (text generation loss: cross-entropy and perplexity), U05M04 (training and validation set losses) and U05M05 (training an LLM). Loss values are the book's printed outputs; the loss curve in the widget is illustrative of the book's shape, not exact.",
hero: {
 h1: "Training is one loop: predict every next token, measure how surprised you were with cross-entropy, push every weight a tiny step in the direction that reduces the surprise, repeat millions of times.",
 lead: "The Build course measures the untrained GPT's <b>cross-entropy loss</b> (10.79) and <b>perplexity</b> (~48,700), splits The Verdict <b>90/10 into training and validation</b>, and writes a <b>training loop</b> with <b>AdamW</b> that runs for 10 epochs in about five minutes on a laptop, printing sample text as it learns and then <b>overfitting</b> the tiny story. The Maths course's lecture 35 explains the theory: <b>parameters</b>, <b>self-supervised next-token targets</b>, <b>−log p</b>, <b>backpropagation</b> with the chain rule, <b>gradient descent</b>, <b>learning rates and schedules</b>, and the three stages from pre-training to an assistant.",
 three: "For each position, the model gives a probability to the true next token; the loss is −log of that probability, averaged over all positions, and perplexity is e to the loss. loss.backward() uses the chain rule to compute, for every weight, how the loss would change if that weight moved. The optimizer (AdamW) nudges each weight against its gradient by a step set by the learning rate. Watch training and validation loss together: when validation stops falling while training keeps falling, the model is memorising.",
 stations: [["params", "What's learned", "Parameters"], ["targets", "Free targets", "Self-supervised"], ["ce", "Cross-entropy", "−log p", 1], ["ppl", "Perplexity", "e^loss"], ["split", "Train vs validation", "90 / 10 split"], ["backprop", "Backpropagation", "Chain rule"], ["optim", "Optimiser + LR", "AdamW, schedules"], ["loop", "The training loop", "Code"], ["overfit", "Results + overfitting", "Small data"], ["stages", "Training stages", "Pre-train → assistant"]]
},
sections: [
{id: "params", nav: "Parameters", part: "What a model learns (Maths lecture 35)", h2: "A transformer is a huge list of numbers that start random; training is choosing them",
 html: `<div class="two"><div>
 <ul class="clean"><li>Learnable parameters live in: <b>embedding tables</b>, <b>W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub></b> and output projections, <b>feed-forward weights and biases</b>, and <b>LayerNorm scale and shift</b>.</li><li>At the start they're random (or 1s and 0s for LayerNorm), so the model knows nothing: Lesson 07's GPT wrote "Featureiman Byeswickattribute".</li><li>Grammar, facts and reasoning patterns all end up encoded in these numbers, purely by reducing next-token prediction error over lots of text.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: tuning a harmonium by ear</h4><p>Each reed (parameter) starts out of tune. Play, listen to how wrong it sounds (loss), adjust each reed a little in the direction that sounds better (gradient step), and repeat. With 124 million reeds, you need an automatic tuner: backpropagation.</p></div></div></div>`},
{id: "targets", nav: "Targets", part: "Self-supervised targets (Maths lecture 35, Build U05M02)", h2: "Every token in the text is a free training example: predict it from the tokens before it",
 html: `<div class="two"><div>
 <ul class="clean"><li>Pipeline: raw text → tokens → IDs → fixed-length windows → for each position, predict the next ID (Lesson 03's shifted targets).</li><li>A 1,000-token document gives ~1,000 predictions. No human labels needed: the text is its own answer key.</li><li>The model outputs a probability distribution over all ~50,000 tokens. A confident right answer = small error; a confident wrong answer = large error; unsure = moderate error.</li><li>The Build course adds helpers <code>text_to_token_ids</code> and <code>token_ids_to_text</code>, and shrinks <code>context_length</code> to <b>256</b> so training runs on a laptop.</li></ul>
 </div><div>
 <pre><code>inputs  = torch.tensor([[16833, 3626, 6100],   # "every effort moves"
                        [40,    1107,  588]])  # "I really like"
targets = torch.tensor([[3626, 6100,  345],    # " effort moves you"
                        [1107,  588, 11311]])  # " really like chocolate"
with torch.no_grad():
    logits = model(inputs)                   # (2, 3, 50257)
probas = torch.softmax(logits, dim=-1)
# probability the model gives each true target token:
target_probas = probas[[0,0,0,1,1,1], [0,1,2,0,1,2], targets.flatten()]</code></pre>
 <p style="font-size:14px">The untrained model gives each true token a probability around 1/50,000. Training's goal is to push these up.</p></div></div>`},
{id: "ce", nav: "Cross-entropy", part: "Cross-entropy loss (Build U05M03, Maths lecture 35)", h2: "Loss = −log(probability of the correct token), averaged over every position",
 html: `<div class="two"><div data-w="ce"></div>
 <div><div class="formula">L = −(1/N) Σ log p(correct token)</div>
 <ul class="clean"><li>p = 0.95 → loss 0.05 (good). p = 0.01 → loss 4.61 (bad). p = 1/50,257 → loss 10.8 (random guessing).</li><li>Steps in the book: softmax → pick the target's probability → log → average → negate. Untrained GPT: <b>10.7940</b>.</li><li>PyTorch does all of it in one call, from raw logits (more stable than softmax-then-log):</li></ul>
 <pre><code>loss = torch.nn.functional.cross_entropy(
    logits.flatten(0, 1),     # (6, 50257)
    targets.flatten())        # (6,)
print(loss)                   # tensor(10.7940)</code></pre>
 <div class="analogy"><h4>Analogy: betting on a cricket match</h4><p>Put 95% of your confidence on the team that wins: you lose little. Put 1% on the winner: you lose a lot. Cross-entropy charges you for how little you bet on what actually happened.</p></div></div></div>`},
{id: "ppl", nav: "Perplexity", part: "Perplexity (Build U05M03)", h2: "Perplexity = e^loss: roughly how many tokens the model is choosing between",
 html: `<div class="two"><div>
 <ul class="clean"><li>Untrained: e<sup>10.794</sup> ≈ <b>48,726</b>. The model is about as unsure as picking uniformly from ~48,700 of its 50,257 tokens.</li><li>Perplexity 1 = always certain and right. Perplexity 10 = as unsure as choosing among 10 equally likely tokens.</li><li>It's the same information as loss on a friendlier scale, so papers often report it for language models.</li><li>Only compare perplexities between models with the <b>same tokenizer</b>: a different vocabulary changes what "a token" is.</li></ul>
 </div><div>
 <table class="mat"><tr><th>loss</th><th>perplexity</th><th>meaning</th></tr><tr><td>10.8</td><td>~49,000</td><td>random</td></tr><tr><td>6.4</td><td>~600</td><td>book's final val loss</td></tr><tr><td>3.0</td><td>~20</td><td>decent small LM</td></tr><tr><td>0.4</td><td>~1.5</td><td>book's final train loss (memorised)</td></tr></table>
 <div class="card" style="margin-top:12px"><h4>Gotcha</h4><p>Low perplexity on <b>training</b> text can just mean memorisation. Always look at validation perplexity.</p></div></div></div>`},
{id: "split", nav: "Train/val", part: "Training and validation losses (Build U05M04)", h2: "Hold back 10% of the text to check the model on data it never trained on",
 html: `<div class="two"><div>
 <pre><code>train_ratio = 0.90
split_idx = int(train_ratio * len(text_data))
train_data, val_data = text_data[:split_idx], text_data[split_idx:]

train_loader = create_dataloader_v1(train_data, batch_size=2,
    max_length=256, stride=256, drop_last=True, shuffle=True)
val_loader = create_dataloader_v1(val_data, batch_size=2,
    max_length=256, stride=256, drop_last=False, shuffle=False)

def calc_loss_batch(input_batch, target_batch, model, device):
    logits = model(input_batch.to(device))
    return F.cross_entropy(logits.flatten(0, 1), target_batch.to(device).flatten())
# calc_loss_loader averages calc_loss_batch over (some of) the batches
# untrained: train ≈ 10.99, val ≈ 10.98</code></pre>
 </div><div>
 <ul class="clean"><li>The Verdict is ~5,145 tokens: about 9 training batches of 2 × 256 and 1 validation batch. Tiny, on purpose.</li><li>Training loader shuffles and drops the last partial batch; validation keeps order and all data.</li><li>Both losses start near 11, i.e. random.</li><li>Real pre-training is another universe: the book cites Llama 2 7B at about 184,320 GPU-hours (roughly $690,000) of pre-training.</li></ul>
 <div class="analogy"><h4>Analogy: mock tests from a different paper set</h4><p>Practising only last year's paper, you'd memorise its answers. A mock test from a paper you haven't seen shows whether you've actually learned. The validation set is that unseen paper.</p></div></div></div>`},
{id: "backprop", nav: "Backprop", part: "Backpropagation (Maths lecture 35, Build U05M01)", h2: "Forward pass to get the loss; backward pass with the chain rule to get every weight's gradient",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Forward</b>: tokens flow through every layer to a probability distribution; compare with the target → loss.</li><li><b>Backward</b>: the chain rule passes the error signal from the loss back through each layer, giving <b>∂loss/∂w</b> for every parameter: "if I nudged this weight up, how much would the loss change?"</li><li>PyTorch's <b>autograd</b> records every operation in the forward pass and replays them backwards when you call <code>loss.backward()</code>, filling each parameter's <code>.grad</code>.</li><li>Gradients <b>accumulate</b> by default, so call <code>optimizer.zero_grad()</code> before each backward pass.</li></ul>
 </div><div>
 <div class="formula">∂L/∂w₁ = ∂L/∂y · ∂y/∂h · ∂h/∂w₁</div>
 <div class="analogy"><h4>Analogy: tracing a late delivery</h4><p>A Swiggy order arrives 20 minutes late. Work backwards: the rider waited 10 minutes at the restaurant, which was late because the kitchen started late. Each step's share of the delay is a gradient; fixing the biggest share helps most.</p></div>
 <div class="card"><h4>One training step</h4><p>Forward pass on a batch → loss → backward → optimizer step. A full pass over the training data is one <b>epoch</b>.</p></div></div></div>`},
{id: "optim", nav: "Optimiser", part: "Gradient descent, AdamW and learning rates (Maths lecture 35)", h2: "θ ← θ − η · ∇L: step each weight against its gradient; the learning rate η sets the step size",
 html: `<div class="two"><div data-w="lr"></div>
 <div><ul class="clean"><li><b>Too high</b>: steps overshoot the minimum; loss spikes, oscillates or diverges to NaN.</li><li><b>Too low</b>: progress crawls; you waste compute.</li><li><b>AdamW</b> (used in the book, lr = 0.0004, weight_decay = 0.1) keeps a running average of gradients (momentum) and adapts the step size per weight; weight decay gently pulls weights towards zero to reduce overfitting.</li><li>Real runs use a <b>schedule</b>: warm up from a tiny rate, then decay (cosine). Plus <b>gradient clipping</b> to cap sudden huge gradients. The book adds these in an appendix.</li></ul>
 <div class="analogy"><h4>Analogy: walking down a hill in fog</h4><p>You feel the slope under your feet (gradient) and step downhill. Huge strides and you jump across the valley; tiny shuffles and you'll still be walking at night. Start carefully (warm-up), take confident strides, then shorten them near the bottom (decay).</p></div></div></div>`},
{id: "loop", nav: "Loop", part: "The training loop (Build U05M05)", h2: "For each epoch, for each batch: zero grads, loss, backward, step; evaluate and print a sample every so often",
 html: `<div class="two"><div>
 <pre><code>def train_model_simple(model, train_loader, val_loader, optimizer, device,
                       num_epochs, eval_freq, eval_iter, start_context, tokenizer):
    train_losses, val_losses, tokens_seen = [], [], []
    seen, step = 0, -1
    for epoch in range(num_epochs):
        model.train()
        for input_batch, target_batch in train_loader:
            optimizer.zero_grad()                       # clear old gradients
            loss = calc_loss_batch(input_batch, target_batch, model, device)
            loss.backward()                             # gradients
            optimizer.step()                            # update weights
            seen += input_batch.numel(); step += 1
            if step % eval_freq == 0:
                tr, va = evaluate_model(model, train_loader, val_loader, device, eval_iter)
                train_losses.append(tr); val_losses.append(va); tokens_seen.append(seen)
        generate_and_print_sample(model, tokenizer, device, start_context)
    return train_losses, val_losses, tokens_seen

torch.manual_seed(123)
model = GPTModel(GPT_CONFIG_124M)             # context_length = 256
optimizer = torch.optim.AdamW(model.parameters(), lr=0.0004, weight_decay=0.1)
train_model_simple(model, train_loader, val_loader, optimizer, device,
    num_epochs=10, eval_freq=5, eval_iter=5,
    start_context="Every effort moves you", tokenizer=tokenizer)</code></pre>
 </div><div>
 <ul class="clean"><li><code>evaluate_model</code> switches to <code>model.eval()</code> and <code>torch.no_grad()</code>, so dropout is off and no gradients are stored, then back to <code>train()</code>.</li><li>Printing a sample each epoch shows learning qualitatively: random tokens → commas and "the" → grammatical sentences copied from the story.</li><li><b>Tokens seen</b> is the honest x-axis for LLM training; epochs mean little when real runs see each token about once.</li><li>Ten epochs because the story is tiny; real models train for about one epoch over trillions of tokens, for weeks or months.</li></ul>
 <div class="card"><h4>Where the time goes</h4><p>About four to five minutes on Raschka's laptop CPU; much faster on a GPU. The same loop scales to big models with more data, distributed training and mixed precision.</p></div></div></div>`},
{id: "overfit", nav: "Overfitting", part: "Results and overfitting (Build U05M05, U05M01)", h2: "Training loss keeps falling; validation loss stalls around 6.4: the model is memorising a 20,000-character story",
 html: `<div class="two"><div data-w="curve"></div>
 <div><ul class="clean"><li>After 10 epochs the book reports a training loss of about <b>0.4</b> and a validation loss around <b>6.4</b>. The gap opens after the first couple of epochs.</li><li>Generated text becomes fluent but is mostly <b>copied</b> from The Verdict: memorisation, not general skill.</li><li>The cure is <b>more data</b>, not cleverness: Raschka mentions training for a week or two on a larger dataset where overfitting disappears. Lesson 09 skips that by loading OpenAI's pre-trained weights.</li><li>Other remedies from the prerequisites video: dropout, weight decay, early stopping, data augmentation, simpler models.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "stages", nav: "Stages", part: "From pre-training to an assistant (Maths lecture 35)", h2: "Pre-training gives knowledge, instruction tuning gives task-following, preference tuning gives helpfulness and safety",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Stage</th><th>Data</th><th>Objective</th><th>In this course</th></tr></thead><tbody>
 <tr><td data-l="Stage"><b>1 · Pre-training</b></td><td data-l="Data">Trillions of tokens of web, books, code</td><td data-l="Objective">Next-token cross-entropy</td><td data-l="Course">This lesson (tiny), Lesson 09 (load GPT-2)</td></tr>
 <tr><td data-l="Stage"><b>2a · Classification fine-tuning</b></td><td data-l="Data">Labelled examples</td><td data-l="Objective">Cross-entropy over classes</td><td data-l="Course">Lesson 10 (spam)</td></tr>
 <tr><td data-l="Stage"><b>2b · Instruction (supervised) fine-tuning</b></td><td data-l="Data">Prompt–response pairs</td><td data-l="Objective">Next-token loss on responses</td><td data-l="Course">Lesson 11</td></tr>
 <tr><td data-l="Stage"><b>3 · Preference optimisation</b></td><td data-l="Data">Human or AI preference pairs</td><td data-l="Objective">RLHF or DPO</td><td data-l="Course">Mentioned; see Course 6</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Same loss, different data</h4><p>Pre-training and instruction tuning both minimise next-token cross-entropy. What changes is the data (and, in instruction tuning, which tokens count towards the loss).</p></div>
 <div class="card"><h4>Loss curves are the dashboard</h4><p>Practitioners watch loss curves for learning-rate problems (spikes), data problems (sudden jumps) and overfitting (val rising), long before running evals.</p></div></div>`}
],
widgets: {
 ce: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>How much does a prediction cost?</h4><label class="field"><span>Probability given to the correct token: <b id="vp">0.50</b></span><input type="range" id="p" min="-4.7" max="0" step="0.01" value="-0.69"></label><div id="o" class="ctx"></div><div id="f" class="formula"></div>`;
  const draw = () => { const p = Math.exp(+el.querySelector("#p").value), L = -Math.log(p), P = Math.exp(L); el.querySelector("#vp").textContent = p < 0.01 ? p.toExponential(1) : p.toFixed(2);
   el.querySelector("#o").innerHTML = `<div class="ctxrow"><span>p(correct)</span><div class="t"><i style="width:${p * 100}%"></i></div><span class="v">${(p * 100).toFixed(1)}%</span></div><div class="ctxrow"><span>loss −log p</span><div class="t"><i class="o" style="width:${Math.min(100, L / 11 * 100)}%"></i></div><span class="v">${L.toFixed(2)}</span></div>`;
   el.querySelector("#f").innerHTML = `loss = −ln(${p.toFixed(4)}) = <b>${L.toFixed(3)}</b> &nbsp; perplexity = e<sup>${L.toFixed(2)}</sup> ≈ <b>${P.toFixed(1)}</b><br>${p > .9 ? "Confident and right: tiny loss." : p > .3 ? "Somewhat sure: moderate loss." : p > .001 ? "Mostly wrong: big loss." : "Near-random (1/50,257 ≈ 0.00002 gives 10.8)."}`; };
  el.querySelector("#p").addEventListener("input", draw); draw(); }},
 lr: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Gradient descent on loss = (w − 3)²</h4><label class="field"><span>Learning rate η: <b id="vl">0.10</b></span><input type="range" id="l" min="0.01" max="1.05" step="0.01" value="0.1"></label><svg viewBox="0 0 300 160" style="width:100%;max-width:420px;display:block;margin:0 auto" id="sv"></svg><p id="n" style="font-size:14px;margin:4px 0 0"></p>`;
  const draw = () => { const lr = +el.querySelector("#l").value; el.querySelector("#vl").textContent = lr.toFixed(2);
   const X = w => 20 + (w + 1) * 32.5, Y = L => 150 - Math.min(L, 16) * 8.5; let w = -1, pts = [w];
   for (let i = 0; i < 12; i++) { w = w - lr * 2 * (w - 3); pts.push(w); }
   const curve = Array.from({length: 61}, (_, i) => { const x = -1 + i * 0.13; return `${X(x)},${Y((x - 3) ** 2)}`; }).join(" ");
   el.querySelector("#sv").innerHTML = `<polyline points="${curve}" fill="none" stroke="#4fb3e8" stroke-width="2"/>${pts.map((p, i) => i ? `<line x1="${X(pts[i - 1])}" y1="${Y((pts[i - 1] - 3) ** 2)}" x2="${X(p)}" y2="${Y((p - 3) ** 2)}" stroke="#ff7a1a" stroke-width="1.2" opacity=".7"/>` : "").join("")}${pts.map(p => `<circle cx="${Math.max(0, Math.min(300, X(p)))}" cy="${Y((p - 3) ** 2)}" r="3" fill="#ff7a1a"/>`).join("")}`;
   const end = pts[pts.length - 1], err = Math.abs(end - 3);
   el.querySelector("#n").innerHTML = lr > 1 ? "<b>Diverging:</b> each step overshoots further. Loss → NaN." : lr > .8 ? "<b>Oscillating:</b> bouncing across the valley." : err < .05 ? `<b>Converged</b> to w ≈ ${end.toFixed(2)} in 12 steps.` : `<b>Too slow:</b> after 12 steps w = ${end.toFixed(2)}, still far from 3.`; };
  el.querySelector("#l").addEventListener("input", draw); draw(); }},
 curve: {type: "custom", render: el => {
  el.classList.add("demo");
  const tr = [9.8, 7.9, 6.6, 5.8, 5.0, 4.2, 3.3, 2.4, 1.6, 1.0, 0.6, 0.4], va = [9.9, 8.0, 6.9, 6.5, 6.3, 6.2, 6.2, 6.25, 6.3, 6.35, 6.4, 6.45];
  el.innerHTML = `<h4>Training vs validation loss (illustrative, book-shaped)</h4><svg viewBox="0 0 300 170" style="width:100%;display:block" id="sv"></svg><label class="field"><span>Epoch: <b id="ve">10</b></span><input type="range" id="e" min="1" max="10" value="10"></label><p id="n" style="font-size:14px;margin:4px 0 0"></p>`;
  const draw = () => { const e = +el.querySelector("#e").value, k = Math.round(e * 1.1) + 1, X = i => 30 + i * 24, Y = v => 150 - v * 13;
   const line = (a, c) => `<polyline points="${a.slice(0, k).map((v, i) => `${X(i)},${Y(v)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
   el.querySelector("#sv").innerHTML = `<path d="M30 150H295M30 10V150" stroke="currentColor" stroke-width=".6" opacity=".4"/>${line(tr, "#4fb3e8")}${line(va, "#ff7a1a")}<text x="200" y="30" font-size="10" fill="#ff7a1a">validation</text><text x="200" y="44" font-size="10" fill="#4fb3e8">training</text><text x="4" y="${Y(10) + 4}" font-size="9">10</text><text x="8" y="${Y(0) + 4}" font-size="9">0</text>`;
   el.querySelector("#ve").textContent = e;
   el.querySelector("#n").innerHTML = e <= 2 ? "Both fall together: the model is learning general patterns." : e <= 4 ? "Validation flattens while training keeps dropping: the gap opens." : "<b>Overfitting:</b> training ≈ memorised, validation stuck near 6.4. More data, not more epochs, is the cure."; };
  el.querySelector("#e").addEventListener("input", draw); draw(); }},
 quiz: {type: "quiz", title: "Training check", items: [
  ["Model gives the true token probability 0.01. Loss?", ["0.01", "≈ 4.61", "≈ 0.99"], 1, "−ln(0.01) ≈ 4.61."],
  ["Loss 10.79. Perplexity?", ["≈ 10.8", "≈ 48,700", "≈ 1.08"], 1, "e^10.79 ≈ 48,700: near-random for a 50k vocabulary."],
  ["Why optimizer.zero_grad() each step?", ["Reset weights", "Gradients accumulate by default", "Turn off dropout"], 1, "Otherwise gradients from earlier batches add up."],
  ["Train loss 0.4, val loss 6.4. Diagnosis?", ["Underfitting", "Overfitting / memorisation", "Learning rate too low"], 1, "Great on seen data, poor on unseen data."],
  ["Loss suddenly jumps to NaN early in training. First suspect?", ["Learning rate too high", "Too much data", "Tokenizer"], 0, "Overshooting; lower the LR, add warm-up or clipping."]]}
},
oneline: "LLM training minimises next-token cross-entropy, −log of the probability given to each true next token averaged over positions (untrained GPT: 10.79, perplexity e^loss ≈ 48,700); backpropagation applies the chain rule via autograd to get every parameter's gradient, and AdamW (lr 0.0004, weight decay 0.1 in the book) updates weights against those gradients, ideally with warm-up, decay and clipping; the training loop zeroes gradients, computes loss, calls backward and steps, while evaluating train and validation loss on a 90/10 split; on the tiny Verdict story, 10 epochs drive training loss to ~0.4 while validation stalls near 6.4, a clear case of overfitting that only more data fixes; pre-training is followed by instruction tuning and preference optimisation to make an assistant.",
qa: [
 ["What is cross-entropy loss for an LLM?", "Average of −log p(correct next token) over all positions.", ""],
 ["What's the loss of random guessing over 50,257 tokens?", "ln(50,257) ≈ 10.8.", ""],
 ["What is perplexity?", "e^loss; roughly the number of tokens the model is choosing between.", ""],
 ["Why compute cross-entropy from logits?", "F.cross_entropy fuses log-softmax and loss, which is numerically stable.", ""],
 ["What does backpropagation compute?", "The gradient of the loss with respect to every parameter, using the chain rule.", ""],
 ["What is gradient descent?", "θ ← θ − η∇L: move parameters against the gradient.", ""],
 ["What does AdamW add?", "Momentum, per-parameter adaptive steps and decoupled weight decay.", ""],
 ["What if the learning rate is too high or too low?", "High: spikes, oscillation, divergence. Low: slow progress.", ""],
 ["Why a validation set?", "To detect overfitting on data the model hasn't trained on.", ""],
 ["What happened in the book's training run?", "Train loss ~0.4, val ~6.4: memorised the short story.", ""],
 ["Why do real LLMs train for about one epoch?", "Enough data that each token is seen ~once; no need to repeat.", ""],
 ["What are the stages to an assistant?", "Pre-training, instruction fine-tuning, preference optimisation (RLHF/DPO).", ""]
],
gloss: [
 ["Cross-entropy loss", "−log probability of the correct class/token."],
 ["Perplexity", "e^loss; effective number of choices."],
 ["Logits", "Raw scores before softmax."],
 ["Backpropagation", "Computing gradients backwards with the chain rule."],
 ["Autograd", "PyTorch's automatic differentiation."],
 ["Gradient", "How the loss changes as a parameter changes."],
 ["Learning rate", "Step size of each update."],
 ["AdamW", "Adam optimiser with decoupled weight decay."],
 ["Weight decay", "Shrinking weights slightly each step to reduce overfitting."],
 ["Epoch", "One full pass over the training data."],
 ["Training step", "Forward, loss, backward, update on one batch."],
 ["Validation set", "Held-out data for checking generalisation."],
 ["Overfitting", "Fitting training data well but unseen data poorly."],
 ["Warm-up and decay", "Learning-rate schedule: ramp up, then decrease."],
 ["Gradient clipping", "Capping gradient size to avoid spikes."]
]
};
