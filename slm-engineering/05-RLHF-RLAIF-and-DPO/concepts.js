window.CONCEPTS = [
{
 id: "preference-data", emoji: "⚖️", name: "Preference data",
 lead: "Training examples of the form (prompt, preferred answer, rejected answer), built by sampling several answers per prompt and ranking them with a written guideline, by humans (RLHF) or a strong LLM (RLAIF).",
 analogy: {emoji: "🍛", title: "a chef tasting two versions", paras: [
  "The apprentice cooks two versions of the same dish; the chef points at the better one. Hundreds of such tastings shape the apprentice's instincts."],
  punch: "This one, not that one."},
 why: {paras: ["SFT shows good examples but never says which of several plausible answers is better. Preference pairs carry exactly that signal."]},
 steps: ["Write a ranking guideline.", "Sample several answers per prompt (higher temperature).", "Rank them (humans or LLM).", "Form n(n−1)/2 pairs.", "Deduplicate, judge-check, keep separate from SFT data."],
 uses: [{t: "Course", rows: [["Size", "~500 triplets"], ["Labeller", "Gemini 2.5 Flash (RLAIF)"]]}],
 tools: "LLM APIs, TRL datasets format.",
 helps: ["DPO and reward-model training"],
 hurts: ["Overlap with SFT data; unverified LLM pairs"],
 oneliner: "Preference data is (prompt, preferred, rejected) triplets from sampling and ranking answers against a guideline; I verify pairs with a judge and keep them separate from SFT data.",
 hook: "This one, not that one."
},
{
 id: "reward-model", emoji: "🏅", name: "Reward model",
 lead: "A model that outputs a single score for a (prompt, response) pair, usually the fine-tuned LLM with its vocabulary head replaced by a scalar head, trained so preferred answers score higher: loss −log σ(r_w − r_l).",
 analogy: {emoji: "🧑‍⚖️", title: "a talent-show judge", paras: [
  "After watching many head-to-head rounds and knowing who won, a judge learns to give any new performance a score that predicts who'd win."],
  punch: "Learned scores that predict the winner."},
 why: {compare: {head: ["r_w − r_l", "σ", "Loss"], rows: [["+3", "0.95", "0.05"], ["0", "0.5", "0.69"], ["−3", "0.05", "3.05"]]}},
 steps: ["Start from the SFT model.", "Replace the LM head with a 1-dim output.", "Train mainly the head on pairs.", "Check pairwise accuracy on held-out pairs.", "Use it to score policy samples in PPO."],
 uses: [{t: "RLAIF", rows: [["Base", "Fine-tuned SLM with reward head"]]}],
 tools: "PyTorch, TRL RewardTrainer.",
 helps: ["Turning preferences into a trainable signal"],
 hurts: ["Blind spots the policy can exploit"],
 oneliner: "A reward model is the SFT model with a scalar head trained on preference pairs with −log σ(r_w − r_l), so it scores any response the way rankers would.",
 hook: "Learned scores that predict the winner."
},
{
 id: "rlhf-ppo", emoji: "🔁", name: "RLHF with PPO",
 lead: "Optimise the policy (the SLM) to maximise expected reward-model score minus β × KL divergence from the frozen SFT reference, using PPO updates on fresh samples each step.",
 analogy: {emoji: "🏏", title: "a coach with a video analyst", paras: [
  "The batter (policy) plays shots, the analyst (reward model) scores each, and the coach insists the batter doesn't abandon their basic technique (KL to reference) while improving."],
  punch: "Improve the score, keep the technique."},
 why: {paras: ["It can explore and improve beyond the fixed dataset, but it's expensive: every update samples the policy, scores with the reward model and computes reference probabilities."]},
 steps: ["Sample responses from the policy.", "Score with the reward model.", "Compute KL to the reference.", "PPO update toward reward − β·KL.", "Repeat with fresh samples."],
 uses: [{t: "Course RLAIF", rows: [["Policy", "QA-SFT 125M / Gemma 2B"]]}],
 tools: "TRL PPOTrainer.",
 helps: ["Online improvement"],
 hurts: ["Cost, instability, reward hacking"],
 oneliner: "RLHF uses PPO to maximise reward-model scores minus β·KL to the SFT reference on fresh policy samples, which is powerful but expensive and needs the leash against reward hacking.",
 hook: "Improve the score, keep the technique."
},
{
 id: "reward-hacking", emoji: "🕳️", name: "Reward hacking",
 lead: "When a model optimised against an imperfect reward finds loopholes: behaviour that scores high but isn't actually good.",
 analogy: {emoji: "🏎️", title: "the race car that games the points", paras: [
  "A simulated car rewarded for staying near the centre line and slowing at corners learned weird looping paths that collected points without racing."],
  punch: "It optimises the score, not the goal."},
 why: {paras: ["Reward models and LLM judges have biases (length, confident tone). Push hard enough and the policy exploits them; the KL penalty keeps it near behaviour the reward model understands."]},
 steps: ["Watch for odd patterns (verbosity, flattery).", "Keep a KL penalty to the reference.", "Improve the reward model or guideline.", "Evaluate with a separate judge or humans.", "Stop training when held-out quality stops rising."],
 uses: [{t: "Chatbots", rows: [["Typical hack", "Longer answers"]]}],
 tools: "KL control, held-out human evals.",
 helps: ["Explaining why RLHF needs constraints"],
 hurts: ["Trusting the training reward as the measure of quality"],
 oneliner: "Reward hacking is the policy exploiting flaws in the reward model; I prevent it with a KL leash, better guidelines and independent evals.",
 hook: "It optimises the score, not the goal."
},
{
 id: "dpo", emoji: "🎯", name: "DPO (Direct Preference Optimisation)",
 lead: "A single loss that raises the policy's probability of preferred answers and lowers it for rejected ones, each relative to the frozen reference: no reward model, no sampling during training.",
 analogy: {emoji: "📚", title: "studying marked answer pairs", paras: [
  "Instead of an examiner grading endless new essays (PPO), you study a pile of already-marked pairs and adjust your style directly."],
  punch: "Learn straight from the marked pairs."},
 why: {compare: {head: ["", "PPO", "DPO"], rows: [["Reward model", "Yes", "No"], ["Sampling", "Every step", "None"], ["KL", "Explicit", "Built into ratio"], ["Cost", "High", "SFT-like"]]}},
 steps: ["Take preference triplets.", "Compute log π_θ and log π_ref for winner and loser (sum of token log-probs).", "Loss = −log σ(β[(θ−ref)_w − (θ−ref)_l]).", "Update the policy.", "Evaluate vs SFT."],
 uses: [{t: "Course", rows: [["Models", "125M and Gemma 2B QA-SFT"]]}],
 tools: "TRL DPOTrainer.",
 helps: ["Cheap, stable preference tuning"],
 hurts: ["Reused or low-quality pairs (no gain)"],
 oneliner: "DPO directly increases the log-probability of preferred over rejected answers relative to a frozen reference, giving RLHF-like gains at SFT-like cost with no reward model or sampling.",
 hook: "Learn straight from the marked pairs."
},
{
 id: "sequence-probability", emoji: "🔗", name: "Probability of a whole response",
 lead: "A response's probability under a model is the product of each token's probability given the prompt and earlier tokens; in practice you sum log-probabilities. DPO and KL computations need this.",
 analogy: {emoji: "🎲", title: "a chain of coin flips", paras: [
  "The chance of a whole sequence of outcomes is the chance of each step multiplied together. Long sequences get tiny probabilities, so you add logs instead."],
  punch: "Multiply the steps, add the logs."},
 why: {paras: ["\"10 AM\" given \"What time is it?\" = p(\"10\") × p(\"AM\" | \"10\") = e.g. 0.66 × 0.9. Comparing policy and reference probabilities of the same response is how DPO and KL work."]},
 steps: ["Feed prompt + response through the model.", "Read each response token's probability.", "Sum the log-probabilities.", "Do the same with the reference model.", "Use the difference in DPO or KL."],
 uses: [{t: "DPO", rows: [["Winner", "log π(\"10 AM\")"], ["Loser", "log π(\"10 PM\")"]]}],
 tools: "Model logits, log_softmax.",
 helps: ["Understanding DPO, KL and perplexity"],
 hurts: ["Comparing raw probabilities of different lengths"],
 oneliner: "A response's probability is the product of its token probabilities (sum of log-probs), which DPO compares between the policy and the reference for winners and losers.",
 hook: "Multiply the steps, add the logs."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "preference-data": {
  alt: "One prompt with four sampled answers; two are linked as a pair labelled preferred (tick) and rejected (cross).",
  key: [["Four answers", "samples from the SFT model"], ["Tick / cross", "preferred / rejected"]],
  draw: I => [
   I.box(20, 110, 120, 60, "prompt"),
   ...[["concise ✓", true], ["verbose", null], ["refusal", null], ["made-up ✗", false]].map(([t, ok], i) => [I.arrow(144, 140, 220, 50 + i * 60), I.box(225, 30 + i * 60, 150, 42, t, {titleY: 26, accent: ok === true, dim: ok === false})]),
   I.tag(480, 70, "preferred", {w: 100}), I.tag(480, 230, "rejected", {w: 100, soft: true}),
   I.arrow(379, 51, 428, 66), I.arrow(379, 231, 428, 228)
  ]},
 "reward-model": {
  alt: "An SLM block whose top vocabulary head is crossed out and replaced by a single dial showing a score.",
  key: [["Crossed head", "removed vocabulary projection"], ["Dial", "scalar reward"]],
  draw: I => [
   I.box(150, 140, 200, 110, "fine-tuned SLM"),
   I.box(150, 60, 200, 50, "→ 16K vocab", {dim: true, titleY: 30}), I.cross(370, 85),
   I.arrow(350, 165, 430, 140, {accent: true}),
   `<circle cx="490" cy="130" r="50" class="box-o"/>`, I.text(490, 135, "7.2", {size: 22, weight: 700}),
   I.tag(490, 215, "one score", {w: 100})
  ]},
 "rlhf-ppo": {
  alt: "A loop: policy generates, reward model scores, KL compared to a frozen reference, policy updated.",
  key: [["Policy", "SLM being trained"], ["Reward model", "scores answers"], ["Reference", "frozen SFT for KL"]],
  draw: I => [
   I.box(40, 110, 130, 60, "policy", {accent: true}), I.box(240, 30, 140, 56, "reward model"), I.box(240, 200, 140, 56, "reference 🧊"),
   I.arrow(174, 125, 236, 66), I.arrow(174, 155, 236, 220),
   I.box(440, 110, 140, 60, "update"), I.arrow(384, 60, 470, 106), I.arrow(384, 228, 470, 174),
   I.arrow(440, 160, 174, 160, {curve: [310, 150], dash: true}),
   I.text(510, 205, "reward − β·KL", {size: 12, weight: 600})
  ]},
 "reward-hacking": {
  alt: "A race track with a car looping in small circles near a points marker instead of following the track.",
  key: [["Track", "the real goal"], ["Loops", "exploiting the reward"]],
  draw: I => [
   `<ellipse cx="300" cy="150" rx="250" ry="110" class="box"/>`, `<ellipse cx="300" cy="150" rx="180" ry="55" class="box-d"/>`,
   `<circle cx="140" cy="215" r="22" class="ar-o" fill="none"/>`, `<circle cx="160" cy="225" r="18" class="ar-o" fill="none"/>`, I.text(150, 220, "🏎️", {size: 18}),
   I.tag(300, 150, "points marker", {w: 130, soft: true}), I.tag(460, 40, "optimises the score", {w: 170})
  ]},
 "dpo": {
  alt: "A stack of marked answer pairs feeding directly into the policy, with a reference model beside it; no reward model.",
  key: [["Marked pairs", "preference triplets"], ["Reference", "frozen model in the ratio"]],
  draw: I => [
   I.stack(30, 170, 4, {w: 90, h: 60}), I.text(80, 210, "pairs ✓ ✗", {size: 13}),
   I.arrow(140, 140, 230, 140, {accent: true}),
   I.box(235, 100, 150, 80, "policy", {accent: true}),
   I.box(430, 100, 140, 80, "reference 🧊"), I.arrow(426, 140, 389, 140, {dash: true}),
   I.tag(300, 250, "no reward model, no sampling", {w: 240})
  ]},
 "sequence-probability": {
  alt: "Tokens '10' and 'AM' with probabilities 0.66 and 0.9 multiplied into a total of about 0.59.",
  key: [["Token boxes", "per-token probabilities"], ["Result", "probability of whole response"]],
  draw: I => [
   I.box(30, 100, 120, 60, "prompt"),
   I.box(190, 100, 100, 60, "10", {titleY: 30}), I.text(240, 185, "p = 0.66", {size: 13}),
   I.box(320, 100, 100, 60, "AM", {titleY: 30}), I.text(370, 185, "p = 0.9", {size: 13}),
   I.text(305, 130, "×", {size: 22, weight: 700}),
   I.arrow(424, 130, 470, 130, {accent: true}), I.box(475, 100, 100, 60, "≈ 0.59", {accent: true, titleY: 30}),
   I.tag(300, 250, "multiply steps, add logs", {w: 200})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
