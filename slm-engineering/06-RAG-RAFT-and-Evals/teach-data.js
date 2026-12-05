window.TEACH = {
h1: "\"We fine-tuned a model on our data. Is it better?\" The honest answer needs a base-model comparison, a fair split and a judge, and often the answer is no.",
lead: "I'd teach Session 6 as <b>a ladder from 'it answers something' to a stage-gated pipeline</b> where each step (QA-SFT, KL leash, RAFT, RAG) must beat the one before on the same judged eval. It's the same discipline as the AI Evals course, applied to model training.",
memo: {h4: "The questions to memorize", html: "Does it beat the <b>base model</b>?<br>Is the eval split <b>by document</b>?<br>Is this a <b>knowledge</b> problem (RAG) or a <b>skill</b> problem (fine-tune)?", note: "Fine-tune for skills, retrieve for facts, evaluate everything."},
meters: ["Answer quality", "Training effort"],
nextLabel: "Next stage →",
chips: [["LOOK", "Reading outputs"], ["JUDGE", "LLM judge, 4 skills"], ["BASE", "Base comparison"], ["SPLIT", "Document split"], ["KL", "KL leash"], ["RAFT", "RAFT"], ["RAG", "RAG + re-rank"], ["GATE", "Stage gates"]],
ladder: [
 {name: "Reading outputs", add: ["LOOK"], q: 10, c: 5, complaint: "The 125M model answers fluently. Is any of it right?", why: "No measurement.", fix: "Eyeball responses.", cost: "Free.", measure: "None."},
 {name: "LLM judge, 4 skills", add: ["JUDGE"], q: 30, c: 12, complaint: "Scores out of 10 per skill. Some 'improved' models score lower.", why: "No baseline comparison.", fix: "Judge closed-book QA, instructions, grounded answers, refusal.", cost: "API credits.", measure: "Mean score per skill."},
 {name: "Base comparison", add: ["BASE"], q: 42, c: 14, complaint: "Gemma base beats its instruction-tuned version.", why: "Fine-tuning hurt something.", fix: "Every variant vs its base on the same set.", cost: "More eval runs.", measure: "Delta vs base."},
 {name: "Document split", add: ["SPLIT"], q: 52, c: 18, complaint: "Scores dropped once eval documents were unseen. Now they're honest.", why: "Earlier eval rewarded memorisation.", fix: "Whole documents to train or eval.", cost: "Regenerate QA pairs.", measure: "Generalisation score."},
 {name: "KL leash", add: ["KL"], q: 64, c: 24, complaint: "QA-SFT now edges past base without forgetting.", why: "Drift controlled.", fix: "Cross-entropy + β·KL(fine-tuned || base).", cost: "Base forward passes.", measure: "Score vs base; KL value."},
 {name: "RAFT", add: ["RAFT"], q: 76, c: 32, complaint: "Model picks the right passage among distractors; fewer wrong refusals.", why: "Still needs facts at run time.", fix: "Train on question + relevant + distractor contexts.", cost: "QA + context generation.", measure: "Grounded and refusal scores."},
 {name: "RAG + re-rank", add: ["RAG"], q: 88, c: 38, complaint: "Specific facts (case numbers) now answered from documents.", why: "Where knowledge lives.", fix: "Good chunks, parent–child, cross-encoder re-rank within 1,024 tokens.", cost: "Retrieval infra.", measure: "Open-book QA score."},
 {name: "Stage gates", add: ["GATE"], q: 94, c: 40, complaint: "Each stage proven better than the last before moving on.", why: "Where you land.", fix: "Stop and fix data when a stage doesn't beat the previous.", cost: "Discipline.", measure: "Monotonic leaderboard."}
],
principles: {h2: "Five rules from Session 6", items: [
 ["Beat the base or stop", "A fine-tune that doesn't beat its base means the data needs work."],
 ["Split by document", "Otherwise eval measures memory."],
 ["Leash your fine-tunes", "A KL penalty limits catastrophic forgetting."],
 ["Skills by training, facts by retrieval", "RAFT for using passages; RAG for knowledge."],
 ["Separate data per stage", "Reusing SFT data for DPO wastes money."]
]},
extra: [{id: "decide", nav: "Fine-tune or RAG?", part: "Fine-tune, RAG, or both?", h2: "A quick way to decide",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Needs specific, changing facts</h4><p>RAG (case numbers, prices, policies).</p></div><div class="card"><h4>Needs a format, style or skill</h4><p>Fine-tune (instruction following, domain language, refusing well).</p></div><div class="card"><h4>Needs to use retrieved passages well</h4><p>RAFT, then RAG.</p></div><div class="card good"><h4>Small, cheap inference</h4><p>Fine-tuned SLM + RAG; otherwise an open-weight model + RAG may be enough.</p></div></div>`}],
chooser: {h2: "What should the next experiment be?", lead: "Tick what you've observed.", qs: [
 ["worse", "Fine-tuned model scores below its base", false], ["memo", "Eval questions come from training documents", false], ["facts", "Model fails on specific facts (IDs, numbers)", true], ["distract", "With RAG, model uses the wrong chunk", false], ["refuse", "Model refuses too often (or never)", false]],
 rec: a => { const c = [], w = [];
  if (a.memo) { c.push("Document-level split"); w.push("Make eval honest first."); }
  if (a.worse) { c.push("Better data + KL leash"); w.push("Improve diversity; penalise drift from base."); }
  if (a.facts) { c.push("RAG"); w.push("Facts belong in retrieval, not weights."); }
  if (a.distract || a.refuse) { c.push("RAFT"); w.push("Train with relevant + distractor passages and refusal cases."); }
  if (!c.length) { c.push("Judge all stages"); w.push("Build the four-skill leaderboard."); }
  return {chips: c, why: w}; }},
calc: {h2: "Will the chunks fit?", lead: "Small models have small context windows.", fields: [
 {id: "ctx", label: "Context window (tokens)", min: 512, max: 8192, step: 256, value: 1024},
 {id: "k", label: "Chunks retrieved", min: 1, max: 10, value: 3},
 {id: "c", label: "Tokens per chunk", min: 50, max: 800, step: 10, value: 150},
 {id: "q", label: "System prompt + question tokens", min: 20, max: 600, step: 10, value: 120},
 {id: "a", label: "Tokens reserved for the answer", min: 50, max: 1000, step: 10, value: 200}],
 compute: v => { const used = v.k * v.c + v.q + v.a, left = v.ctx - used;
  return {rows: [["Tokens used", Math.min(1, used / v.ctx), left < 0 ? "o" : "", used.toLocaleString()], ["Left over", Math.max(0, left) / v.ctx, "", left.toLocaleString()]],
   msg: left >= 0 ? `Fits: ${used} of ${v.ctx} tokens, ${left} spare. You could add ${Math.floor(left / v.c)} more chunk(s) of this size.` : `<b>Doesn't fit</b> by ${-left} tokens. Use fewer or smaller chunks, re-rank harder, or parent–child retrieval with tighter parents.`}; }},
debug: {h2: "When small-model fine-tuning disappoints", rows: [
 ["Fine-tuned < base", "Low-diversity data; forgetting", "Better QA set; KL leash"],
 ["Great eval, bad real use", "Eval from training documents", "Document-level split"],
 ["DPO did nothing", "DPO data overlapped SFT", "Separate datasets per stage"],
 ["Fluent but wrong answers", "No judged eval", "LLM judge against gold answers"],
 ["Wrong chunk used", "No distractor training; weak re-ranking", "RAFT; cross-encoder re-rank"],
 ["Too many refusals after RAFT", "Refusal cases over-represented", "Rebalance; check refusal metric"],
 ["Context overflow", "Chunks too big for 1,024 tokens", "Smaller chunks, fewer k, parent–child"]]},
roles: [
 {own: ["Eval harnesses for fine-tunes", "QA dataset generation", "RAG pipelines"], ask: ["\"How do you know a fine-tune helped?\"", "\"RAG vs fine-tuning?\"", "\"What is RAFT?\""], build: ["A leaderboard comparing base, SFT, SFT+KL and RAFT on a document-split eval"], deep: "Ladder, decision cards, debug table."},
 {own: ["Fine-tune vs RAG decisions", "Cost of data generation and judging"], ask: ["\"Should we fine-tune a small model or use RAG with an API model?\""], build: ["A decision memo with eval numbers and inference cost"], deep: "Decision cards, chooser."},
 {own: ["Training and eval infrastructure", "Serving small models"], ask: ["\"How do you run evals for many model variants?\""], build: ["A batch eval runner across checkpoints"], deep: "Calculator, debug table."}
],
beyond: {h2: "What I'd add", items: [
 ["Judge validation", "Check the LLM judge against human labels (AI Evals Lesson 5) before trusting the leaderboard."],
 ["Confidence intervals", "Small eval sets make small score differences noise."],
 ["Retrieval metrics", "Measure recall@k separately from answer quality."],
 ["Cost per answer", "Compare fine-tuned SLM + RAG against an API model + RAG."],
 ["Refusal precision", "Track wrong refusals and missed refusals separately."]
]},
script: {h2: "45 minutes: \"Should we fine-tune a small model on our legal documents?\"", lead: "A fine-tune-vs-RAG interview built on Session 6.", tl: [
 ["0–5", "Clarify", "Task, data size, how often facts change, latency and cost limits, privacy."],
 ["5–12", "Knowledge vs skill", "Facts → RAG; style, format, refusal → fine-tune; using passages → RAFT."],
 ["12–20", "Eval first", "Document-split QA set; LLM judge on closed-book, instructions, grounded, refusal; base model baseline."],
 ["20–30", "Fine-tune safely", "QLoRA; KL leash; separate data per stage; stop if not better than base."],
 ["30–38", "RAG design", "Chunking, parent–child, re-ranking, context budget for the small window."],
 ["38–45", "Decide", "Compare fine-tuned SLM + RAG vs API model + RAG on quality, cost, latency."]],
 good: ["\"Facts in retrieval, skills in weights.\"", "\"Every stage must beat the base.\"", "\"Document-level split.\"", "\"KL leash against forgetting.\"", "\"RAFT so the model uses passages well.\""],
 bad: ["\"Fine-tune so it memorises the documents.\"", "No base comparison.", "Random QA-level split.", "Reusing SFT data for DPO.", "Judging by reading a few outputs."]},
homework: {h2: "This week: prove a fine-tune helps", weeks: [
 ["Day 1 · Data", "Generate QA pairs from 20 documents; split by document."],
 ["Day 2 · Judge", "Score a small base model on the four skills."],
 ["Day 3 · Fine-tune", "QLoRA QA-SFT; compare with base."],
 ["Day 4 · Leash + RAG", "Add a KL penalty; add RAG; compare all three."]],
 show: ["Leaderboard of variants.", "Document split explanation.", "One decision you made from it."],
 why: "Fine-tune vs RAG is one of the most common Applied AI interview questions; numbers win it."},
drills: {h2: "Scenario questions", practise: ["Name the gap (knowledge or skill).", "Name the fix.", "Name the eval."], items: [
 ["Fine-tuned model is worse than base.", "Data quality/diversity; KL leash; stop until fixed."],
 ["Model can't recall a case number.", "Use RAG; facts don't belong in weights."],
 ["With 4 chunks, model answers from the wrong one.", "RAFT with distractors; better re-ranking."],
 ["Eval looks great, users unhappy.", "Eval drawn from training documents; split by document."],
 ["DPO gave zero gain.", "Preference data overlapped SFT data."],
 ["Retrieved chunks overflow the context.", "Smaller chunks, fewer k, parent–child."],
 ["Leadership asks why not just use RAG with a big model.", "Compare cost and latency vs quality; a small fine-tuned model can be much cheaper to serve."]]},
capstone: {h2: "Lesson 06 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Document-split QA eval.</li><li>Four-skill judge.</li><li>Base vs SFT vs SFT+KL vs RAFT vs RAG.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../07-Inference-Engineering/index.html">Lesson 07: inference engineering</a>.</p></div></div>`}
};
