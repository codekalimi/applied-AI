window.NOTES = {
brand: "Lesson 06 · RAG, RAFT, evals",
footer: "A visual explanation of Session 6 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat): evaluating the course's own small models with an LLM judge, catastrophic forgetting and the KL leash, retrieval-augmented fine-tuning (RAFT), fair train/eval splits, and RAG building blocks. Written from the session's transcript and chat.",
hero: {
 h1: "Until now the small models \"seemed to answer\". Session 6 measures them with an LLM judge, and many fine-tuned versions turn out no better than the model they started from.",
 lead: "The instructor scores <b>21 model variants</b> (125M and 518M models trained in the course, plus Gemma 2B; base, instruction-tuned, QA-fine-tuned, DPO, RAFT) on four judged skills: <b>closed-book QA</b>, <b>instruction following</b>, <b>answering from a given context</b> and <b>refusing when the context lacks the answer</b>. Surprises lead to the lesson's ideas: <b>catastrophic forgetting</b> and a <b>KL leash</b> to stop it, <b>RAFT</b> (fine-tuning on questions mixed with relevant and distractor passages), why the <b>train/eval split must be by document</b>, and the RAG pipeline itself: <b>chunking, pooling, cosine similarity, FAISS, cross-encoder re-ranking, parent–child chunks</b> and <b>vectorless RAG</b>.",
 three: "Judge every model stage on the same eval set and stop the moment a fine-tuned model doesn't beat its base. Fine-tuning can erase what the base model knew, so add a KL penalty that keeps it close to the base. RAFT trains the model to answer from the right passage among distractors, and RAG then supplies those passages at run time; split eval data by document so you test generalisation, not memorisation.",
 stations: [["judge", "Judging 21 models", "Four skills, LLM judge", 1], ["forget", "Catastrophic forgetting", "Fine-tuning can hurt"], ["kl", "The KL leash", "Stay close to the base", 1], ["raft", "RAFT vs RAG", "Train vs retrieve", 1], ["split", "Fair eval splits", "By document, not by row"], ["rag", "RAG building blocks", "Chunk, embed, search, re-rank"], ["vectorless", "Vectorless + parent–child", "Beyond plain top-k"], ["plan", "The next experiments", "Stop if not better"]]
},
sections: [
{id: "judge", nav: "Judging models", part: "Evaluating the course's own models", h2: "An LLM judge scores 21 small-model variants out of 10 on four skills",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Closed-book QA</b>: answer from the model's own weights, no context.</li><li><b>Instruction following</b>.</li><li><b>Grounded answering</b>: a retrieved context is given; does it answer from it?</li><li><b>Refusal</b>: if the context doesn't contain the answer, does it say "I don't know" instead of inventing one?</li></ul>
 <p>The leaderboard showed a surprise: <b>Gemma 2B base slightly beat its own instruction-tuned version</b>. Looking at answers, the 125M model's fluent-sounding replies were "complete garbage" once judged against gold answers, something nobody noticed while just reading outputs in earlier sessions.</p>
 </div><div>
 <div class="card"><h4>Where the eval data came from</h4><p>Documents (corporate and legal filings) → an LLM writes question–answer pairs → used both to fine-tune and to evaluate. That raises the key question of the session: is the eval testing memorisation or generalisation?</p></div>
 <div class="analogy"><h4>Analogy: a cooking class exam</h4><p>Students' dishes all looked fine on the counter. When an external judge actually tasted them with a scoring sheet, some "improved" recipes were worse than the original. Looking isn't tasting.</p></div>
 </div></div>`},
{id: "forget", nav: "Forgetting", part: "Catastrophic forgetting", h2: "Fine-tuning on a narrow dataset can push the model far from what it knew",
 html: `<div class="two"><div>
 <p>After QA supervised fine-tuning (SFT), the model's output distribution can drift a long way from the base model's. It gets better at the new format and worse at things the base model did well: <b>catastrophic forgetting</b>.</p>
 <div class="card"><h4>Already using QLoRA</h4><p>All fine-tunes here were <b>QLoRA</b> (quantised LoRA): only small adapter matrices train on a quantised base, which limits damage and cost. It still wasn't enough to beat the base in every case.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: cramming for one exam</h4><p>A student who crams only accountancy for a month can forget some of the maths they knew. Studying the new subject while doing a little revision of the old keeps both.</p></div>
 <div class="card"><h4>Instruction tuning vs QA SFT order</h4><p>Asked in class: should instruction tuning come before QA SFT? It depends on the goal and data sizes. Here the QA set was small and the instruction set larger, which shaped the order.</p></div>
 </div></div>`},
{id: "kl", nav: "KL leash", part: "The KL leash", h2: "Add a penalty for drifting too far from the base model's predictions",
 html: `<div class="two"><div>
 <p>Train with the normal cross-entropy loss <b>plus</b> a penalty proportional to the <b>KL divergence</b> between the fine-tuned model's token distribution and the base model's. The model learns the new task but is "on a leash" to the base.</p>
 <div class="term"><span class="d"># the idea, not the course's exact code</span>
loss = cross_entropy(model(x), y) \\
     + beta * KL( p_finetuned(.|x) || p_base(.|x) )
<span class="d"># beta controls leash length: bigger = stays closer to base</span></div>
 <p>It's the same idea DPO and RLHF use to stop the policy drifting from the reference model (Lesson 5), applied to plain SFT. The instructor also planned a "tail penalty" in the RAFT loss for the same reason.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: a kite string</h4><p>The kite (fine-tuned model) can climb and move with the wind (new data), but the string (KL penalty) stops it flying away from you (the base model).</p></div>
 <div class="card good"><h4>The decision rule</h4><p>"I don't care about the absolute score. I only care about the QA-SFT model scoring higher than the base." If QA-SFT with a KL leash still doesn't beat the base, the dataset is the problem.</p></div>
 </div></div>`},
{id: "raft", nav: "RAFT vs RAG", part: "Retrieval-augmented fine-tuning (RAFT)", h2: "RAFT teaches the model to use passages; RAG supplies the passages at run time",
 html: `<div class="two"><div>
 <p><b>RAFT</b> training examples look like: a question, several contexts (context 1, 2, 3…) where only one contains the answer and the rest are distractors, and the answer drawn from the right one. The model learns to <b>find the relevant chunk and ignore the rest</b>, exactly what it must do when RAG hands it 3–4 re-ranked chunks.</p>
 <div class="scroll"><table class="stack"><thead><tr><th></th><th>RAFT</th><th>RAG</th></tr></thead><tbody>
 <tr><td data-l=""><b>When</b></td><td data-l="RAFT">Training time (changes weights)</td><td data-l="RAG">Inference time (no weight change)</td></tr>
 <tr><td data-l=""><b>What</b></td><td data-l="RAFT">Fine-tune on question + relevant & distractor passages</td><td data-l="RAG">Retrieve chunks and put them in the prompt</td></tr>
 <tr><td data-l=""><b>Goal</b></td><td data-l="RAFT">Skill: read, pick, answer, refuse</td><td data-l="RAG">Knowledge: fresh, specific facts</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="analogy"><h4>Analogy: open-book exam practice</h4><p>RAFT is practising open-book exams with the textbook plus irrelevant chapters on the desk, so you learn to find the right page fast. RAG is being handed the right pages in the real exam.</p></div>
 <div class="card"><h4>Closed-book vs open-book tests</h4><p>Specific facts like case number 243 in an SEC filing can't come from general training; they must come from documents. So closed-book answers to such questions are guesses, and RAG matters.</p></div>
 <div class="card"><h4>"If you use RAG, why an SLM at all?"</h4><p>You could use any open-weight model with RAG. A fine-tuned small model keeps inference cheap and can carry domain language, with RAG on top for specifics.</p></div>
 </div></div>`},
{id: "split", nav: "Fair splits", part: "Fair evaluation splits", h2: "Split by document, not by question, or your eval rewards memorisation",
 html: `<div class="two"><div>
 <p>Say you generate 15K question–answer pairs from many documents and randomly put 12K in training and 3K in eval. Eval questions then come from the <b>same documents</b> the model trained on, so it can pass by remembering, not by generalising.</p>
 <p><b>Document-level split</b>: whole documents go to train or to eval, then generate QA pairs from each side.</p>
 <div class="card"><h4>Which is "fair" depends on the goal</h4><p>If the model should learn general principles (physics, reasoning), eval documents must be unseen. If it's meant to know a fixed corpus, testing on that corpus may be what you want, but say so.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: board exam leaks</h4><p>If exam questions come from the exact worksheets students practised, high marks show memory, not understanding. A fair paper uses new questions on the same syllabus.</p></div>
 <div class="card bad"><h4>Same rule for DPO</h4><p>The DPO preference data had also been used in SFT, so DPO didn't improve anything: "a useless waste of money". Keep stage datasets separate.</p></div>
 </div></div>`},
{id: "rag", nav: "RAG blocks", part: "RAG building blocks (recap with SLM constraints)", h2: "Chunk → embed (pool) → search (cosine, FAISS) → re-rank (cross-encoder) → fit the context window",
 html: `<div data-w="ragsteps"></div>
 <div class="card" style="margin-top:14px"><h4>Small context windows make it tight</h4><p>The course models have a <b>1,024-token</b> context. Three chunks of about 150 tokens each are already ~450–500 tokens before the question and answer. Chunk size and top-k aren't free choices on small models.</p></div>`},
{id: "vectorless", nav: "Beyond top-k", part: "Parent–child chunks and vectorless RAG", h2: "Search small, read big; or skip vectors and let the model navigate",
 html: `<div class="two"><div>
 <div class="card"><h4>Parent–child chunks</h4><p>Keep two stores: small <b>child</b> chunks for precise matching ("case number 222") and bigger <b>parent</b> chunks for context. Match the query to a child, then send its parent to the model. Granular retrieval, enough context.</p></div>
 <div class="card"><h4>Vectorless RAG</h4><p>No vector database: structure the data in plain-English summaries the model can navigate. The instructor's team uses this on a very large production database. It avoids the needle-in-a-haystack problem where a fixed top-k stays small while the database grows.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a library index and the shelf</h4><p>The index card (child) tells you exactly which book; you then read the whole chapter on the shelf (parent). Vectorless RAG is asking the librarian, who walks the catalogue section by section.</p></div>
 </div></div>`},
{id: "plan", nav: "Next experiments", part: "The experiment plan for the cohort", h2: "Curate better data, then prove each stage beats the one before",
 html: `<div data-w="plansteps"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Data targets</h4><p>About 10K–20K QA pairs with diversity across topics, documents and tasks. It's a one-time cost you reuse for every fine-tune. Rate limits forced a 5K shortcut earlier, which hurt.</p></div>
 <div class="card"><h4>Cheap judging</h4><p>Use OpenRouter or Fireworks with $10–15 of credit for LLM-judge evaluation and QA-set generation.</p></div></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Side points worth remembering",
 html: `<div class="grid2">
 <div class="card"><h4>Benchmarks vs real use</h4><p>The instructor tried strong open models inside the Claude Code harness: benchmark scores looked close to frontier models, real hard tasks did not. Test models on your own hard tasks.</p></div>
 <div class="card"><h4>Agent SDKs for products</h4><p>He described turning a Claude-Code-based workflow (e.g. making slides for teachers) into a product via an agent SDK with an API key, paying for VMs instead of personal subscriptions.</p></div>
 <div class="card"><h4>Don't one-shot it with an agent</h4><p>Give the coding agent experiment instructions stage by stage, check evals at each stage, and stop when a stage fails.</p></div>
 <div class="card"><h4>Training loss isn't quality</h4><p>Falling loss shows training is proceeding; it says nothing about whether answers are correct. Only proper evals do.</p></div>
 </div>`}
],
widgets: {
 ragsteps: {type: "steps", title: "The RAG pipeline", items: [
  ["1 · Chunk", "<p><b>Fixed size</b> (e.g. 60 tokens: cheapest, fastest for big corpora), <b>sentence-based</b>, or <b>semantic</b>. Big chunks pack several ideas into one vector; small chunks give sharper boundaries.</p>"],
  ["2 · Embed with pooling", "<p>Each token in a chunk has a vector; <b>mean (or other) pooling</b> turns them into one chunk vector of the same dimension.</p>"],
  ["3 · Search", "<p>Embed the query, compare with <b>cosine similarity</b>. Bigger databases search slower; <b>FAISS</b> (Facebook AI Similarity Search) makes it fast.</p>"],
  ["4 · Re-rank", "<p>Cosine similarity compares two vectors only roughly. A <b>cross-encoder</b> reads query and passage together (cross-attention) and scores far better, but costs much more, so only re-rank the top candidates.</p>"],
  ["5 · Fit the context", "<p>Keep the top 3–4 chunks that fit the small context window alongside the question.</p>"]]},
 plansteps: {type: "steps", title: "Stage-gated experiments (instructor's plan)", items: [
  ["1 · Keep pretraining and base models", "<p>125M, 518M and Gemma 2B bases stay untouched.</p>"],
  ["2 · Build a high-quality, diverse QA set", "<p>10K–20K pairs; document-level eval split.</p>"],
  ["3 · QA-SFT, then eval", "<p>If QA-SFT ≤ base, the data isn't good enough: stop and fix it.</p>"],
  ["4 · QA-SFT with KL leash, then eval", "<p>Second check on data quality.</p>"],
  ["5 · RAFT (with a tail/KL penalty)", "<p>Fewer unnecessary refusals; better use of passages.</p>"],
  ["6 · Final RAG with good chunks + re-ranking", "<p>RAG versions should top the leaderboard; if Gemma base still wins, revisit data curation.</p>"]]}
},
oneline: "Judge every model stage with an LLM on closed-book QA, instruction following, grounded answering and refusal, stop when a fine-tune doesn't beat its base, prevent catastrophic forgetting with a KL leash to the base model, use RAFT (training with relevant and distractor passages) so the model can exploit RAG at inference, split eval data by document, and build RAG with chunking, pooling, cosine search with FAISS, cross-encoder re-ranking, parent–child chunks or vectorless navigation within a small context window.",
qa: [
 ["What four skills did the course judge on its models?", "Closed-book QA, instruction following, answering from given context, and refusing when the context lacks the answer.", ""],
 ["What is catastrophic forgetting?", "Fine-tuning on narrow data shifts the model away from what the base knew, making it worse on earlier skills.", ""],
 ["What is a KL leash?", "A loss term penalising KL divergence between the fine-tuned and base model's token distributions, keeping the model close to the base.", ""],
 ["RAFT vs RAG?", "RAFT fine-tunes the model on questions with relevant and distractor passages (training time); RAG retrieves passages into the prompt at inference.", ""],
 ["Why split eval data by document?", "A random split by QA pair lets eval questions come from training documents, rewarding memorisation instead of generalisation.", ""],
 ["Why didn't DPO help here?", "Its preference data had already been used in SFT, so it taught nothing new.", ""],
 ["Why re-rank with a cross-encoder?", "It reads query and passage together and scores relevance far better than cosine similarity, but it's expensive, so it's used only on top candidates.", ""],
 ["What are parent–child chunks?", "Match the query against small child chunks for precision, then send the larger parent chunk for context.", ""],
 ["What is vectorless RAG?", "Retrieval by having the model navigate structured plain-English summaries instead of vector search.", ""],
 ["Why do small models make RAG harder?", "Small context windows (e.g. 1,024 tokens) limit how many and how large chunks fit.", ""],
 ["What's the stopping rule for fine-tuning stages?", "If a stage doesn't beat the previous one (e.g. QA-SFT vs base) on evals, fix the data before moving on.", ""],
 ["Does falling training loss mean a better model?", "No; it shows training progress, not answer quality, which needs proper evals.", ""]
],
gloss: [
 ["SLM", "Small language model, typically millions to a few billion parameters."],
 ["Closed-book QA", "Answering from model weights with no provided context."],
 ["Refusal", "Correctly declining when the information isn't available."],
 ["Catastrophic forgetting", "Losing earlier abilities after fine-tuning on new data."],
 ["KL divergence", "A measure of how different two probability distributions are."],
 ["KL leash", "A KL penalty keeping a fine-tuned model close to its base."],
 ["QLoRA", "LoRA fine-tuning on a quantised base model."],
 ["RAFT", "Retrieval-augmented fine-tuning with relevant and distractor passages."],
 ["Distractor passage", "A plausible but irrelevant context in training data."],
 ["Mean pooling", "Averaging token vectors into one chunk vector."],
 ["FAISS", "A library for fast similarity search over vectors."],
 ["Cross-encoder", "A model scoring a query and passage together for re-ranking."],
 ["Parent–child chunking", "Small chunks for matching, larger parents for context."],
 ["Vectorless RAG", "Retrieval by navigating structured summaries, no embeddings."]
]
};
