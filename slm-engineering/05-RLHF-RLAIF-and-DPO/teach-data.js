window.TEACH = {
h1: "\"How do RLHF and DPO work, and which would you use?\" Interviewers want the pipeline, the losses, and the trade-off in one breath.",
lead: "I'd teach Session 5 as <b>a ladder from SFT to aligned model</b>: preference data, reward model, PPO with a KL leash, then DPO as the shortcut most teams actually use. The thread through all of it: <b>data quality and the reference model</b>.",
memo: {h4: "The questions to memorize", html: "Where do the <b>preference pairs</b> come from?<br>What stops <b>reward hacking</b>?<br>Do we need <b>PPO</b>, or will <b>DPO</b> do?", note: "Pairs in, leash on, simplest method that works."},
meters: ["Alignment quality", "Training cost"],
nextLabel: "Next step →",
chips: [["SFT", "SFT reference"], ["SAMPLE", "Sample answers"], ["RANK", "Rank with guideline"], ["PAIRS", "Clean pairs"], ["RM", "Reward model"], ["PPO", "PPO + KL"], ["DPO", "DPO"], ["EVAL", "Judge vs SFT"]],
ladder: [
 {name: "SFT reference", add: ["SFT"], q: 30, c: 10, complaint: "Answers questions, but quality varies: verbose, refusals, hallucinations.", why: "Never told which answers are better.", fix: "QA-SFT model, frozen as reference.", cost: "Done already.", measure: "Judge scores."},
 {name: "Sample answers", add: ["SAMPLE"], q: 32, c: 14, complaint: "Several varied answers per prompt.", why: "Not ranked.", fix: "Sample at higher temperature.", cost: "Inference.", measure: "Diversity of answers."},
 {name: "Rank with guideline", add: ["RANK"], q: 36, c: 20, complaint: "Rankings agree because the guideline is clear.", why: "Not yet pairs.", fix: "Humans or LLM rank against a written guideline.", cost: "Labelling or API.", measure: "Ranker agreement."},
 {name: "Clean pairs", add: ["PAIRS"], q: 40, c: 24, complaint: "500 verified, deduplicated triplets, separate from SFT data.", why: "No training yet.", fix: "n(n−1)/2 pairs; judge check; dedup.", cost: "API calls.", measure: "Pair count, judge agreement."},
 {name: "Reward model", add: ["RM"], q: 48, c: 32, complaint: "Scores winners above losers on held-out pairs.", why: "Policy unchanged.", fix: "SFT model with scalar head; −log σ(r_w − r_l).", cost: "Training.", measure: "Pairwise accuracy."},
 {name: "PPO + KL", add: ["PPO"], q: 70, c: 60, complaint: "Better answers, no reward hacking. Slow and finicky.", why: "Sampling every update.", fix: "Maximise reward − β·KL to reference.", cost: "High compute.", measure: "Judge score vs SFT; KL."},
 {name: "DPO", add: ["DPO"], q: 72, c: 36, complaint: "Similar gains, simple and cheap.", why: "Need proof it beat SFT.", fix: "DPO loss on the same pairs.", cost: "Like SFT.", measure: "Judge score vs SFT."},
 {name: "Judge vs SFT", add: ["EVAL"], q: 85, c: 40, complaint: "Preference-tuned model beats SFT on the four skills.", why: "Where you land.", fix: "Same eval set, base vs SFT vs DPO/RLAIF.", cost: "Eval runs.", measure: "Leaderboard."}
],
principles: {h2: "Five rules for preference tuning", items: [
 ["Fresh, verified pairs", "Never reuse SFT data; judge-check that preferred really is better."],
 ["Guidelines make labels consistent", "Write them before anyone ranks."],
 ["Always keep a leash", "KL to the reference stops reward hacking and drift."],
 ["Try DPO first", "Cheaper and simpler; PPO when you need online exploration."],
 ["Prove it beats SFT", "Same eval, same judge, side by side."]
]},
extra: [{id: "formulas", nav: "Formulas", part: "Three formulas on one card", h2: "What to write on the whiteboard",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Reward model</h4><p>L = −log σ(r(x,y_w) − r(x,y_l))</p></div><div class="card"><h4>RLHF objective</h4><p>max E[r(x,y)] − β·KL(π_θ ‖ π_ref)</p></div><div class="card"><h4>DPO</h4><p>L = −log σ(β[(log π_θ(y_w) − log π_ref(y_w)) − (log π_θ(y_l) − log π_ref(y_l))])</p></div><div class="card good"><h4>Response probability</h4><p>log π(y|x) = Σ log p(token_i | x, tokens_<i)</p></div></div>`}],
chooser: {h2: "RLHF/RLAIF with PPO, or DPO?", lead: "Tick what's true.", qs: [
 ["pairs", "You have a fixed set of preference pairs", true], ["budget", "Compute budget is tight", true], ["online", "You need the model to explore and get fresh feedback during training", false], ["rmreuse", "You want a reusable reward model (e.g. for best-of-n or monitoring)", false], ["humans", "Human labelling is too slow or costly", false]],
 rec: a => { const c = [], w = [];
  if (a.pairs || a.budget) { c.push("DPO"); w.push("No reward model, no sampling, SFT-like cost."); }
  if (a.online || a.rmreuse) { c.push("Reward model + PPO"); w.push("Online exploration and a reusable scorer."); }
  if (a.humans) { c.push("RLAIF labels"); w.push("A strong LLM ranks against your guideline; spot-check with humans."); }
  c.push("KL to the SFT reference"); return {chips: c, why: w}; }},
calc: {h2: "How many preference pairs from rankings?", lead: "Each prompt's n ranked answers give n(n−1)/2 pairs.", fields: [
 {id: "p", label: "Prompts", min: 50, max: 10000, step: 50, value: 500},
 {id: "n", label: "Answers sampled per prompt", min: 2, max: 9, value: 4},
 {id: "c", label: "Cost per ranking call ($)", min: 0.0001, max: 0.02, step: 0.0001, value: 0.001, fmt: v => "$" + v.toFixed(4)}],
 compute: v => { const pairs = v.p * v.n * (v.n - 1) / 2, cost = v.p * v.c;
  return {rows: [["Preference pairs", Math.min(1, pairs / 50000), "o", pairs.toLocaleString()], ["Ranking cost", Math.min(1, cost / 50), "", "$" + cost.toFixed(2)]],
   msg: `${v.p} prompts × ${v.n} answers → <b>${pairs.toLocaleString()} pairs</b> for about <b>$${cost.toFixed(2)}</b> in ranking calls (one call ranks all answers for a prompt). Pairs from the same prompt are correlated, so prompt diversity matters more than pair count.`}; }},
debug: {h2: "When preference tuning disappoints", rows: [
 ["No improvement over SFT", "Preference data overlapped SFT data", "Fresh prompts and pairs"],
 ["Model gets verbose or sycophantic", "Reward hacking a biased judge", "Larger β; fix guideline; balance lengths"],
 ["Rankings inconsistent", "No written guideline", "Write one; measure agreement"],
 ["PPO unstable", "Too-large updates; weak reward model", "Smaller LR, clipping; validate reward model accuracy"],
 ["Model drifts, forgets skills", "β too small", "Increase KL weight"],
 ["Preferred answers aren't better", "Unverified LLM-generated pairs", "Judge-check and spot-check pairs"],
 ["DPO overfits quickly", "Small, repetitive dataset", "More diverse prompts; early stopping on eval"]]},
roles: [
 {own: ["Preference datasets", "DPO fine-tunes", "Evals vs SFT"], ask: ["\"Explain RLHF.\"", "\"RLHF vs DPO?\"", "\"What is reward hacking?\""], build: ["A small DPO run with a before/after judged leaderboard"], deep: "Ladder, formulas card, debug table."},
 {own: ["Alignment strategy and labelling budgets"], ask: ["\"Human vs AI feedback: when?\""], build: ["A labelling guideline and cost plan for preference data"], deep: "Chooser, calculator."},
 {own: ["Training infrastructure for PPO"], ask: ["\"What makes RLHF expensive to run?\""], build: ["A PPO pipeline with separate policy, reference and reward workers"], deep: "PPO steps, debug table."}
],
beyond: {h2: "What I'd add", items: [
 ["Length control", "Judges often favour longer answers; normalise or penalise length."],
 ["Reward model evals", "Report pairwise accuracy on held-out pairs before using it."],
 ["Variants", "IPO, KTO, ORPO and GRPO are popular alternatives worth knowing by name."],
 ["Safety preferences", "Include refusal and harmlessness pairs, not just helpfulness."],
 ["Human spot checks", "Even with RLAIF, sample and review a slice of pairs."]
]},
script: {h2: "45 minutes: \"Our fine-tuned assistant is verbose and sometimes makes things up. Improve it.\"", lead: "An alignment interview built on Session 5.", tl: [
 ["0–5", "Clarify", "What 'better' means, current SFT data, eval set, budget."],
 ["5–15", "Data", "Sample answers; guideline; rank (RLAIF with spot checks); pairs; verify; keep separate from SFT."],
 ["15–25", "Method", "DPO first (cheap); PPO + reward model if online exploration needed."],
 ["25–32", "Leash", "KL to SFT reference; tune β; watch verbosity and refusals."],
 ["32–40", "Eval", "Judge on correctness, groundedness, concision, refusal vs SFT and base."],
 ["40–45", "Ship", "Canary, monitor complaints, iterate on guideline."]],
 good: ["\"Preference pairs verified and separate from SFT.\"", "\"DPO first, PPO if needed.\"", "\"KL to the reference against reward hacking.\"", "\"Length bias is a known judge problem.\"", "\"Prove it beats SFT on the same eval.\""],
 bad: ["\"More SFT data.\"", "Reusing SFT data for DPO.", "No reference model.", "Trusting the judge blindly.", "No before/after eval."]},
homework: {h2: "This week: run DPO on a small model", weeks: [
 ["Day 1 · Guideline", "Write a ranking guideline for your task."],
 ["Day 2 · Pairs", "Generate 300–500 triplets with an LLM; dedup; judge-check."],
 ["Day 3 · DPO", "Run DPO (e.g. TRL) on a small instruct model."],
 ["Day 4 · Eval", "Judge SFT vs DPO on a held-out set."]],
 show: ["Guideline.", "Sample pairs.", "Before/after scores."],
 why: "Explaining and having run DPO is a strong differentiator for Applied AI roles."},
drills: {h2: "Scenario questions", practise: ["Name the component.", "Write the loss.", "Name the risk."], items: [
 ["Reward model scores loser higher.", "Loss −log σ(negative) is large; trains to separate them."],
 ["Model learned to write long answers to please the reward.", "Reward hacking (length bias): stronger KL, length control, better guideline."],
 ["Why not just use the reward model's best answer?", "Best-of-n works at inference but costs n samples per query; RL bakes it in."],
 ["Team has 2,000 fixed preference pairs and little GPU.", "DPO."],
 ["DPO gave zero gain.", "Pairs overlapped SFT or weren't truly better."],
 ["What does β do?", "Controls KL penalty strength (leash length)."],
 ["Human raters disagree a lot.", "Clearer guideline; measure agreement; or RLAIF with spot checks."]]},
capstone: {h2: "Lesson 05 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Ranking guideline.</li><li>Verified preference pairs.</li><li>DPO (and optionally PPO) run.</li><li>Judged comparison vs SFT.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../06-RAG-RAFT-and-Evals/index.html">Lesson 06: RAG, RAFT and evals</a>.</p></div></div>`}
};
