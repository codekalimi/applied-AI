window.NOTES = {
brand: "Lesson 10 · Fine-tuning for classification",
footer: "Lesson 10 of LLMs from Scratch. Covers Build course videos U06M01 (prerequisites: a spam classifier from scratch, overfitting, accuracy, precision, recall, F1), U06M02 (preparing the dataset), U06M03 (creating data loaders), U06M04 (initialising with pre-trained weights), U06M05 (adding a classification head), U06M06 (classification loss and accuracy), U06M07 (fine-tuning on supervised data) and U06M08 (using the LLM as a spam classifier). The Maths course's news-category classifier (Lessons 01–02) is the same idea with DistilBERT. Final accuracies are the book's reported results.",
hero: {
 h1: "To turn GPT-2 into a spam filter, swap its 50,257-word output layer for a 2-class one, train only the top of the model on 1,045 labelled texts, and read the answer from the last token.",
 lead: "The Build course takes the <b>SMS Spam Collection</b>, <b>balances</b> it (747 spam, 747 ham), splits it <b>70/10/20</b>, pads every message to <b>120 tokens</b> with <code>&lt;|endoftext|&gt;</code>, loads <b>GPT-2 124M</b>, <b>freezes</b> it, replaces the output head with <b>Linear(768, 2)</b>, unfreezes the <b>last transformer block and final LayerNorm</b>, and trains with cross-entropy on the <b>last token's</b> output. Accuracy goes from about 50% (guessing) to about <b>97%</b> in a few minutes on a laptop. The prerequisites video covers <b>precision, recall, F1 and the confusion matrix</b>, and why accuracy alone misleads.",
 three: "Classification fine-tuning reuses everything a pre-trained model knows and changes only what it outputs. Replace the vocabulary head with a small head that outputs one score per class, freeze most layers, and train the top layers plus the new head with cross-entropy against the class label. Because of causal attention, only the last token has seen the whole message, so its output is the prediction.",
 stations: [["why", "Why fine-tune", "Classification vs instruction"], ["data", "Prepare the data", "Balance + split"], ["loaders", "Data loaders", "Pad to 120"], ["head", "New head", "Linear(768, 2)", 1], ["freeze", "Freeze vs train", "Which layers"], ["last", "Last token", "Why it decides"], ["train", "Loss, accuracy, training", "5 epochs"], ["metrics", "Beyond accuracy", "Precision, recall, F1"], ["use", "Using the classifier", "classify_review"], ["slips", "Lecture notes", "Context"]]
},
sections: [
{id: "why", nav: "Why", part: "Two kinds of fine-tuning (Build U06M01–U06M02)", h2: "Classification fine-tuning predicts one label; instruction fine-tuning (Lesson 11) teaches the model to follow any request",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th></th><th>Classification</th><th>Instruction</th></tr></thead><tbody>
 <tr><td data-l=""><b>Output</b></td><td data-l="Classification">One of a fixed set of labels</td><td data-l="Instruction">Free text</td></tr>
 <tr><td data-l=""><b>Head</b></td><td data-l="Classification">Replaced (768 → classes)</td><td data-l="Instruction">Kept (768 → 50,257)</td></tr>
 <tr><td data-l=""><b>Data</b></td><td data-l="Classification">Text + label</td><td data-l="Instruction">Instruction + response</td></tr>
 <tr><td data-l=""><b>Good for</b></td><td data-l="Classification">Spam, sentiment, routing, tagging</td><td data-l="Instruction">Assistants, many tasks</td></tr>
 <tr><td data-l=""><b>Cost</b></td><td data-l="Classification">Small data, fast</td><td data-l="Instruction">More data and compute</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a postal sorter</h4><p>A well-read clerk (pre-trained GPT-2) already understands letters. To sort mail into "spam" and "not spam", you don't re-teach reading; you give them two bins and some practice with labelled letters.</p></div>
 <div class="card"><h4>Same idea in the Maths course</h4><p>The Maths course's project (Lessons 01–02) fine-tunes DistilBERT to sort news headlines into four categories. Encoders read the [CLS] token; GPT reads the last token. The recipe is the same.</p></div></div></div>`},
{id: "data", nav: "Data", part: "Preparing the dataset (Build U06M02)", h2: "SMS Spam Collection: 4,825 ham vs 747 spam, so undersample ham to 747 and split 70/10/20",
 html: `<div class="two"><div>
 <pre><code>df = pd.read_csv("SMSSpamCollection.tsv", sep="\\t", header=None, names=["Label", "Text"])
df["Label"].value_counts()          # ham 4825, spam 747

def create_balanced_dataset(df):
    n_spam = (df["Label"] == "spam").sum()
    ham = df[df["Label"] == "ham"].sample(n_spam, random_state=123)
    return pd.concat([ham, df[df["Label"] == "spam"]])

balanced = create_balanced_dataset(df)          # 747 + 747 = 1,494
balanced["Label"] = balanced["Label"].map({"ham": 0, "spam": 1})
train_df, val_df, test_df = random_split(balanced, 0.7, 0.1)
# 1,045 train · 149 validation · 300 test</code></pre>
 </div><div>
 <ul class="clean"><li><b>Imbalance</b>: with 87% ham, a model that always says "ham" scores 87% accuracy while catching zero spam.</li><li>The book <b>undersamples</b> ham to 747 for simplicity and speed. Alternatives Raschka mentions: class weights, balanced accuracy, precision/recall, ROC curves, the <code>imbalanced-learn</code> library.</li><li>Labels become integers: ham 0, spam 1 (label encoding, Lesson 02).</li><li>Split: 70% train, 10% validation (model selection), 20% test (final, untouched score).</li></ul>
 <div class="analogy"><h4>Analogy: a balanced practice set</h4><p>If 87 of every 100 practice questions are easy, a student who always guesses "easy" looks great. Balancing the set forces real learning of the hard cases.</p></div></div></div>`},
{id: "loaders", nav: "Loaders", part: "Creating data loaders (Build U06M03)", h2: "Make every message the same length: pad with token 50256 to the longest one (120 tokens)",
 html: `<div class="two"><div>
 <pre><code>class SpamDataset(Dataset):
    def __init__(self, csv_file, tokenizer, max_length=None, pad_token_id=50256):
        self.data = pd.read_csv(csv_file)
        self.encoded = [tokenizer.encode(t) for t in self.data["Text"]]
        self.max_length = max_length or max(len(e) for e in self.encoded)
        self.encoded = [e[:self.max_length] + [pad_token_id] * (self.max_length - len(e[:self.max_length]))
                        for e in self.encoded]
    def __getitem__(self, i):
        return torch.tensor(self.encoded[i]), torch.tensor(self.data.iloc[i]["Label"])
    def __len__(self): return len(self.data)

train_dataset = SpamDataset("train.csv", tokenizer)            # max_length = 120
val_dataset = SpamDataset("validation.csv", tokenizer, max_length=train_dataset.max_length)
train_loader = DataLoader(train_dataset, batch_size=8, shuffle=True, drop_last=True)
# batches: input (8, 120), labels (8,)  →  130 train, 19 val, 38 test batches</code></pre>
 </div><div>
 <ul class="clean"><li>Two padding choices: pad each batch to its own longest message (less waste), or pad everything to the dataset's longest (simpler). The book does the second: <b>120 tokens</b>, probably because SMS messages were character-limited.</li><li>GPT-2 has no dedicated pad token, so <code>&lt;|endoftext|&gt;</code> (50256) is used.</li><li>Validation and test use the training max length, truncating anything longer.</li><li>No attention mask here: the label is read from the last position. That's a simplification (see "Last token").</li></ul>
 <div class="data-w-note card"><h4>Shapes</h4><p>Inputs (8, 120) token IDs; labels (8,) with 0 or 1. Compare with pre-training, where labels were (8, 120) shifted token IDs.</p></div></div></div>`},
{id: "head", nav: "Head", part: "Pre-trained weights and a new head (Build U06M04–U06M05)", h2: "Load GPT-2 124M, check it still writes English, then replace the 50,257-way head with a 2-way head",
 html: `<div class="two"><div>
 <pre><code>model = GPTModel(BASE_CONFIG)            # 124M, context 1024, qkv_bias=True
load_weights_into_gpt(model, params)
model.eval()
# sanity check: generation still works
# asking it "Is the following text 'spam'? ..." gives a rambling, wrong answer:
# a base model can't follow instructions yet

torch.manual_seed(123)
num_classes = 2
model.out_head = torch.nn.Linear(in_features=768, out_features=num_classes)
# new head: 768 × 2 + 2 = 1,538 parameters (randomly initialised)</code></pre>
 </div><div>
 <ul class="clean"><li>Before modifying anything, Raschka checks the loaded model generates coherent text, so any later problem isn't a loading bug.</li><li>Prompting the base model to classify fails: it was never trained to follow instructions. Fine-tuning fixes this for one task cheaply.</li><li>The new head outputs <b>two logits per token</b>: (8, 120, 2) instead of (8, 120, 50,257).</li><li>Using 2 outputs (not 1 with a sigmoid) keeps the code identical for any number of classes.</li></ul>
 <div data-w="headviz"></div></div></div>`},
{id: "freeze", nav: "Freeze", part: "Which layers to train (Build U06M05)", h2: "Freeze everything, then unfreeze the new head, the last transformer block and the final LayerNorm",
 html: `<div class="two"><div>
 <pre><code>for param in model.parameters():
    param.requires_grad = False                   # freeze all

model.out_head = torch.nn.Linear(768, 2)          # new layer: trainable by default
for param in model.trf_blocks[-1].parameters():
    param.requires_grad = True                    # last block
for param in model.final_norm.parameters():
    param.requires_grad = True                    # final LayerNorm</code></pre>
 <ul class="clean" style="margin-top:10px"><li>Lower layers hold general language features (grammar, word meaning) worth keeping; upper layers are more task-specific.</li><li>Training fewer parameters is faster and less prone to overfitting 1,045 examples.</li></ul>
 </div><div data-w="layers"></div></div>`},
{id: "last", nav: "Last token", part: "Why the last token decides (Build U06M05–U06M06)", h2: "With causal attention, only the last position has seen the whole message, so its two logits are the prediction",
 html: `<div class="two"><div>
 <pre><code>with torch.no_grad():
    outputs = model(inputs)        # (1, num_tokens, 2)
last = outputs[:, -1, :]           # (1, 2): logits for [ham, spam]
label = torch.argmax(last, dim=-1) # 0 = ham, 1 = spam</code></pre>
 <ul class="clean" style="margin-top:10px"><li>Token 1 can only see itself; token 120 sees all 120. So position −1 carries information from the whole text.</li><li>BERT-style encoders use the [CLS] token instead, because they see in both directions.</li><li><b>Catch</b>: with right-padding, the last position is a padding token. It still attends to the real tokens before it, which is why it works, but the "true" last token would be better. A common improvement is to read the position of the last non-pad token, or pool across tokens.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: the last person in a Chinese-whispers line</h4><p>Only the last person has heard everything passed along. Ask them for the verdict, not the first person, who heard only one word. (With causal attention, nobody whispers backwards.)</p></div></div></div>`},
{id: "train", nav: "Train", part: "Loss, accuracy and fine-tuning (Build U06M06–U06M07)", h2: "Cross-entropy on the last token's 2 logits; five epochs take the model from ~50% to ~97%",
 html: `<div class="two"><div>
 <pre><code>def calc_loss_batch(input_batch, target_batch, model, device):
    logits = model(input_batch.to(device))[:, -1, :]      # last token
    return F.cross_entropy(logits, target_batch.to(device))

def calc_accuracy_loader(loader, model, device, num_batches=None):
    model.eval(); correct = n = 0
    for i, (x, y) in enumerate(loader):
        if num_batches and i >= num_batches: break
        with torch.no_grad():
            pred = torch.argmax(model(x.to(device))[:, -1, :], dim=-1)
        correct += (pred == y.to(device)).sum().item(); n += len(y)
    return correct / n

optimizer = torch.optim.AdamW(model.parameters(), lr=5e-5, weight_decay=0.1)
train_classifier_simple(model, train_loader, val_loader, optimizer, device,
                        num_epochs=5, eval_freq=50, eval_iter=5)</code></pre>
 </div><div>
 <ul class="clean"><li>Accuracy isn't differentiable (argmax has no useful gradient), so we <b>train on cross-entropy</b> and <b>report accuracy</b>.</li><li>Before training: ~50% accuracy, like coin-flipping on balanced data.</li><li>The loop is Lesson 08's, but counting examples seen instead of tokens and computing accuracy each epoch.</li><li>Book results after 5 epochs (~6 minutes on a laptop CPU): <b>training ≈ 97%, validation ≈ 97%, test ≈ 96%</b>. Training and validation curves stay close: little overfitting.</li><li>Training more layers helps up to a point: last layer only ~76%, plus the last block ~87.5%, plus two blocks ~90% (training accuracy in the video's bonus comparison), with all layers taking ~7 minutes.</li></ul>
 <div data-w="quiz" style="margin-top:14px"></div></div></div>`},
{id: "metrics", nav: "Metrics", part: "Beyond accuracy (Build U06M01)", h2: "When classes are imbalanced or mistakes cost differently, use precision, recall and F1",
 html: `<div class="two"><div data-w="cm"></div>
 <div><ul class="clean"><li><b>Precision</b> = TP / (TP + FP): of the messages flagged as spam, how many really were? Low precision means real messages land in the spam folder.</li><li><b>Recall</b> = TP / (TP + FN): of all real spam, how much did we catch? Low recall means spam reaches the inbox.</li><li><b>F1</b> = harmonic mean of precision and recall: a single score that punishes being bad at either.</li><li>The prerequisites video's point: a model with 90% accuracy can still miss most of the cases you care about (fraud, disease) if they're rare.</li><li>The book's balanced dataset makes accuracy a fair summary; real deployments rarely have that luxury.</li></ul>
 <div class="analogy"><h4>Analogy: a security guard at a mall</h4><p>Precision: of the people he stopped, how many were actually shoplifters? Recall: of all the shoplifters, how many did he stop? Stop everyone: perfect recall, terrible precision.</p></div></div></div>`},
{id: "use", nav: "Use it", part: "Using the LLM as a spam classifier (Build U06M08)", h2: "Tokenise, truncate or pad to 120, run, read the last token, map 0/1 back to a label; then save the weights",
 html: `<div class="two"><div>
 <pre><code>def classify_review(text, model, tokenizer, device, max_length=120, pad_token_id=50256):
    model.eval()
    ids = tokenizer.encode(text)[:min(max_length, model.pos_emb.weight.shape[0])]
    ids += [pad_token_id] * (max_length - len(ids))
    with torch.no_grad():
        logits = model(torch.tensor(ids, device=device).unsqueeze(0))[:, -1, :]
    return "spam" if torch.argmax(logits, dim=-1).item() == 1 else "not spam"

classify_review("You are a winner you have been specially selected to receive "
                "$1000 cash or a $2000 award.", model, tokenizer, device)   # 'spam'
classify_review("Hey, just wanted to check if we're still on for dinner tonight? "
                "Let me know!", model, tokenizer, device)                   # 'not spam'
torch.save(model.state_dict(), "review_classifier.pth")</code></pre>
 </div><div>
 <ul class="clean"><li>Inference must match training: same tokenizer, same max length, same padding token.</li><li>Truncation also respects the model's context length (1,024 for GPT-2).</li><li>Softmax over the two logits gives a probability, useful for thresholds: flag as spam only above 0.9 if false positives are costly.</li><li>Production upgrades: batch requests, calibrate probabilities, monitor drift as spammers change tactics, and compare against a small encoder model, which may be cheaper for the same accuracy.</li></ul>
 <div class="say"><h4>Interview framing</h4><p>"For a narrow classification task I'd first try a small fine-tuned encoder or a frozen LLM with a linear head; only use a large generative model if the task needs reasoning or open-ended labels."</p></div></div></div>`},
{id: "slips", nav: "Lecture notes", part: "Context and corrections", h2: "Where the videos need a footnote",
 html: `<div class="grid2"><div class="card"><h4>"194 for validation"</h4><p>Spoken once in U06M02; the split gives <b>149</b> validation examples (and 1,045 train, 300 test).</p></div>
 <div class="card"><h4>70/10/20 vs 70/20/10</h4><p>The video talks through 70/20/10 on the way, then uses 70% train, 10% validation, 20% test. Raschka considers the test set more important here.</p></div>
 <div class="card"><h4>Right padding and the last token</h4><p>Reading position −1 means reading a padding token for short messages. It works because that position still attends to all real tokens, but it's a known simplification.</p></div>
 <div class="card"><h4>Undersampling throws data away</h4><p>Dropping 4,078 ham messages is fine for a demo. With limited data, prefer class weights or more spam examples.</p></div></div>`}
],
widgets: {
 headviz: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Head swap</h4><label class="field"><span>Head</span><select id="h"><option value="0">Original: Linear(768, 50257)</option><option value="1">Classifier: Linear(768, 2)</option><option value="4">News classifier (Maths course): Linear(768, 4)</option></select></label><div id="o" class="formula"></div>`;
  const draw = () => { const v = +el.querySelector("#h").value, out = v === 0 ? 50257 : v, p = 768 * out + (v === 0 ? 0 : out);
   el.querySelector("#o").innerHTML = `logits shape: (8, 120, ${out.toLocaleString()})<br>head parameters: ${p.toLocaleString()}<br>${v === 0 ? "One score per vocabulary token: next-word prediction." : v === 2 ? "Scores for [ham, spam]: read the last token's pair." : "Scores for [business, science, entertainment, health]."}`; };
  el.querySelector("#h").addEventListener("input", draw); draw(); }},
 layers: {type: "custom", render: el => {
  el.classList.add("demo");
  const rows = [["Token + position embeddings", 39.4], ...Array.from({length: 12}, (_, i) => [`Transformer block ${i + 1}`, 7.09]), ["Final LayerNorm", 0.0015], ["Output head (new)", 0.0015]];
  el.innerHTML = `<h4>What's trainable?</h4><label class="field"><span>Unfreeze the last <b id="vn">1</b> transformer block(s)</span><input type="range" id="n" min="0" max="12" value="1"></label><div id="o" class="toks"></div><p id="p" style="font-size:14px;margin:6px 0 0"></p>`;
  const draw = () => { const n = +el.querySelector("#n").value; el.querySelector("#vn").textContent = n;
   let tr = 0; const html = rows.map(([t, p], i) => { const on = i === 0 ? false : i <= 12 ? i > 12 - n : true; if (on) tr += p; return `<span class="${on ? "o" : ""}" style="${on ? "" : "opacity:.45"}"><b>${on ? "train" : "frozen"}</b>${t}</span>`; }).join("");
   el.querySelector("#o").innerHTML = html;
   el.querySelector("#p").innerHTML = `Trainable ≈ <b>${tr.toFixed(1)}M</b> of ~124M parameters (${(tr / 124.4 * 100).toFixed(1)}%). ${n === 0 ? "Head + final norm only: fastest, lowest accuracy (~76% train in the video)." : n === 1 ? "The book's choice: good accuracy, fast." : n >= 12 ? "Everything except embeddings: slowest (~7 min), little extra gain here." : "More layers: diminishing returns."}`; };
  el.querySelector("#n").addEventListener("input", draw); draw(); }},
 cm: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Confusion matrix calculator</h4><div class="grid2"><label class="field"><span>True positives (spam caught)</span><input type="number" id="tp" value="140"></label><label class="field"><span>False positives (ham flagged)</span><input type="number" id="fp" value="5"></label><label class="field"><span>False negatives (spam missed)</span><input type="number" id="fn" value="8"></label><label class="field"><span>True negatives (ham passed)</span><input type="number" id="tn" value="147"></label></div><div id="o" class="ctx"></div>`;
  const draw = () => { const g = i => Math.max(0, +el.querySelector("#" + i).value || 0), tp = g("tp"), fp = g("fp"), fn = g("fn"), tn = g("tn");
   const acc = (tp + tn) / Math.max(1, tp + fp + fn + tn), pr = tp / Math.max(1, tp + fp), re = tp / Math.max(1, tp + fn), f1 = 2 * pr * re / Math.max(1e-9, pr + re);
   el.querySelector("#o").innerHTML = [["Accuracy", acc], ["Precision", pr], ["Recall", re], ["F1", f1]].map(([k, v], i) => `<div class="ctxrow"><span>${k}</span><div class="t"><i class="${i === 3 ? "o" : ""}" style="width:${v * 100}%"></i></div><span class="v">${(v * 100).toFixed(1)}%</span></div>`).join("") + `<p style="font-size:13px;margin:6px 0 0">Try TP 0, FP 0, FN 100, TN 900: 90% accuracy, 0% recall. That's the imbalance trap.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 quiz: {type: "quiz", title: "Classification fine-tuning check", items: [
  ["Why read the last token's output?", ["It's always a real word", "With causal attention it has seen the whole input", "It's the [CLS] token"], 1, "Earlier positions can't see later tokens."],
  ["Why train on cross-entropy but report accuracy?", ["Accuracy is slower", "Accuracy (argmax) isn't differentiable", "Cross-entropy is more readable"], 1, "Gradients need a smooth loss."],
  ["New head for 2 classes in GPT-2 small has how many parameters?", ["1,538", "38.6M", "768"], 0, "768 × 2 weights + 2 biases."],
  ["With 87% ham, always predicting ham gives…", ["0% accuracy", "87% accuracy, 0% spam recall", "50% accuracy"], 1, "That's why the book balances the data."],
  ["Which layers does the book fine-tune?", ["All", "New head, last block, final LayerNorm", "Embeddings only"], 1, "The rest stay frozen."]]}
},
oneline: "Classification fine-tuning keeps a pre-trained LLM's knowledge and changes its output: the book balances the SMS Spam Collection to 747/747, splits 70/10/20 (1,045/149/300), pads messages to 120 tokens with token 50256, loads GPT-2 124M, freezes it, replaces the 50,257-way head with Linear(768, 2), unfreezes the last transformer block and final LayerNorm, and trains with cross-entropy on the last token's logits (the only position that saw the whole message under causal attention) using AdamW lr 5e-5 for 5 epochs, reaching about 97% train/validation and 96% test accuracy from a 50% start; precision, recall and F1 matter whenever classes are imbalanced or errors cost differently.",
qa: [
 ["Classification vs instruction fine-tuning?", "Fixed labels with a new small head vs free-text responses with the original head.", ""],
 ["Why balance the spam dataset?", "With 87% ham, accuracy rewards always predicting ham.", ""],
 ["Why pad with token 50256?", "GPT-2 has no dedicated pad token; <|endoftext|> is reused.", ""],
 ["What replaces GPT-2's output head?", "Linear(768, num_classes).", ""],
 ["Which layers are trained in the book?", "New head, last transformer block, final LayerNorm.", ""],
 ["Why freeze most layers?", "Keep general features, train faster, reduce overfitting on small data.", ""],
 ["Why use the last token for the prediction?", "Causal attention means only it has seen the whole sequence.", ""],
 ["What learning rate and epochs?", "AdamW, lr 5e-5, weight decay 0.1, 5 epochs.", ""],
 ["What accuracy does it reach?", "About 97% train/val and 96% test, from ~50%.", ""],
 ["Precision vs recall?", "Precision: flagged items that are correct. Recall: real positives that were caught.", ""],
 ["When is accuracy misleading?", "Imbalanced classes or unequal error costs.", ""],
 ["Encoder vs GPT for classification?", "Encoders read [CLS] and are often cheaper; GPT reads the last token.", ""]
],
gloss: [
 ["Classification fine-tuning", "Adapting a model to predict fixed labels."],
 ["Classification head", "Small output layer mapping hidden size to classes."],
 ["Freezing", "Setting requires_grad=False so weights don't change."],
 ["Undersampling", "Removing majority-class examples to balance data."],
 ["Class imbalance", "Some labels far more common than others."],
 ["Train/val/test split", "Data for training, model selection and final scoring."],
 ["Padding token", "Filler token for equal-length sequences (50256 here)."],
 ["Accuracy", "Share of correct predictions."],
 ["Precision", "TP / (TP + FP)."],
 ["Recall", "TP / (TP + FN)."],
 ["F1 score", "Harmonic mean of precision and recall."],
 ["Confusion matrix", "Table of true/false positives and negatives."],
 ["SMS Spam Collection", "Public dataset of labelled SMS messages."]
]
};
