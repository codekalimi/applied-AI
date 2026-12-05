window.NOTES = {
brand: "Lesson 05 · RLHF, RLAIF, DPO",
footer: "A visual explanation of Session 5 of Vizuara's SLM Engineering bootcamp (Dr. Sreedath Panat) on preference fine-tuning, with the standalone lectures on RLHF/RLAIF and preference-data preparation. Written from the transcripts, the shared training instructions and the course's interactive explainers.",
hero: {
 h1: "Supervised fine-tuning shows the model good answers. Preference tuning shows it which of two answers is better, and pushes it toward the better one without letting it drift too far.",
 lead: "Start from the QA-fine-tuned model (the frozen <b>reference</b>). Sample several answers per prompt and <b>rank</b> them: by humans with clear guidelines (RLHF) or by a strong LLM (<b>RLAIF</b>). Classic RLHF trains a <b>reward model</b> (the fine-tuned model with its last layer swapped for a single score) using the pairwise loss −log σ(r<sub>winner</sub> − r<sub>loser</sub>), then optimises the policy with <b>PPO</b> to maximise reward <b>minus β × KL divergence</b> from the reference, to avoid <b>reward hacking</b>. <b>DPO</b> skips the reward model and sampling: it raises the probability of preferred answers relative to the reference and lowers it for rejected ones, with the KL leash built into the formula. In class, a coding agent built 500 preference triplets with Gemini Flash and ran both RLAIF and DPO.",
 three: "Collect pairs of a better and worse answer for the same prompt. RLHF/RLAIF learns a reward model from those pairs and then uses PPO to push the model toward high-reward answers while a KL penalty keeps it near the reference; DPO gets a similar result in one simple supervised-style loss. Both depend on clean, distinct preference data that was not already used for SFT.",
 stations: [["why", "Why preference tuning", "After SFT"], ["data", "Building preference data", "Sample, rank, pair", 1], ["reward", "The reward model", "Score head + pairwise loss", 1], ["rl", "The RL objective", "Reward − β·KL"], ["hack", "Reward hacking", "Why the leash matters"], ["ppo", "PPO and RLAIF", "Expensive, on-policy"], ["dpo", "DPO", "No reward model", 1], ["extras", "Lecture extras", "Worked numbers, costs"], ["live", "The live build", "500 triplets, two methods"]]
},
sections: [
{id: "why", nav: "Why", part: "Where preference tuning fits", h2: "SFT teaches the format; preference tuning teaches which answers people (or a judge) prefer",
 html: `<div class="two"><div>
 <p>After QA supervised fine-tuning (prompt → response pairs written by a strong model), the SLM answers questions, but its answers vary: some grounded and concise, some grounded but verbose, some refusals, some hallucinated. SFT never told it which of these is <i>better</i>.</p>
 <div class="card"><h4>The course's model levels</h4><ol class="steps"><li>Base (pretrained) models: 125M and 518M trained in class, Gemma 2B used as-is.</li><li>Instruction tuning.</li><li>QA-SFT (narrow instruction: answer questions).</li><li>4A RLAIF · 4B DPO.</li><li>RAFT, then RLAIF or DPO on top.</li></ol><p>Each level should beat the one before on evals (Lesson 6).</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: learning to cook from a chef</h4><p>SFT is copying the chef's recipes. Preference tuning is the chef tasting two of your versions and saying "this one's better", over and over, until your instincts match theirs.</p></div>
 </div></div>`},
{id: "data", nav: "Preference data", part: "Building preference data", h2: "Sample several answers per prompt, rank them, turn rankings into winner/loser pairs",
 html: `<div class="two"><div data-w="datasteps"></div>
 <div><div class="card"><h4>Clear guidelines make rankings agree</h4><p>Without a written guideline, different humans rank the same answers differently. With one, rankings converge (the same idea as Cohen's kappa in the AI Evals course).</p></div>
 <div class="card"><h4>Pairs from rankings</h4><p>n ranked answers give n(n−1)/2 winner–loser pairs: 4 answers → 6 pairs.</p></div>
 <div class="card"><h4>RLAIF: an LLM does the ranking</h4><p>Instead of humans, a powerful model ranks or writes the preferred and rejected answers. Humans write the guideline and check samples.</p></div></div></div>`},
{id: "reward", nav: "Reward model", part: "The reward model", h2: "Same network, new head: output one number that says how good a (prompt, answer) pair is",
 html: `<div class="two"><div>
 <ul class="clean"><li>Take the fine-tuned SLM. Replace the final projection (768 → vocabulary) with a projection to <b>one value</b>: the reward score.</li><li>Train mostly the new head; earlier layers get much smaller updates so they change only slightly.</li><li><b>Loss</b> for each pair: <b>−log σ(r(x, y<sub>w</sub>) − r(x, y<sub>l</sub>))</b>. If the winner already scores much higher, σ ≈ 1 and loss ≈ 0; if not, the loss is large and pushes the scores apart.</li></ul>
 <p>This trains the reward model only. RL comes next.</p>
 </div><div data-w="rmloss"></div></div>`},
{id: "rl", nav: "Objective", part: "The RLHF objective", h2: "Maximise expected reward, minus a penalty for drifting from the reference model",
 html: `<div class="two"><div>
 <div class="term"><span class="d"># what PPO optimises (conceptually)</span>
J = E[ reward(x, y) ]  -  β · KL( π_policy || π_reference )
<span class="d"># y is sampled from the policy (the SLM being trained)
# reference = frozen QA-SFT model
# larger β = stronger leash</span></div>
 <ul class="clean"><li>Expected reward = Σ p<sub>i</sub> r<sub>i</sub>: probability of each response times its reward.</li><li>A response's probability is the <b>product of its token probabilities</b> (0.6 × 0.95 × …).</li><li><b>KL divergence</b> is 0 when the two distributions match and grows as they differ (shown with two normal distributions in class).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a student chasing marks</h4><p>Maximising marks alone, a student learns to game the marking scheme. Adding "don't stray far from how your good teacher taught you" keeps the answers genuinely good.</p></div>
 </div></div>`},
{id: "hack", nav: "Reward hacking", part: "Reward hacking", h2: "Optimise any imperfect reward hard enough and the model finds loopholes",
 html: `<div class="two"><div>
 <p>Class example: a simulated race car rewarded for staying near the track centre and slowing at corners learned weird paths that racked up reward without racing well. An SLM can do the same to a reward model: exploit its blind spots (e.g. always verbose if verbose answers score higher).</p>
 </div><div>
 <div class="card good"><h4>The fix: the KL leash</h4><p>Penalising divergence from the reference stops the policy from wandering into strange regions where the reward model is wrong. It's the same leash as in Lesson 6's QA-SFT experiments.</p></div>
 </div></div>`},
{id: "ppo", nav: "PPO + RLAIF", part: "PPO and RLAIF in practice", h2: "Every PPO update samples the policy many times, scores with the reward model, and computes KL: expensive",
 html: `<div class="two"><div data-w="pposteps"></div>
 <div><div class="card"><h4>Why it's slow</h4><p>Each update needs fresh samples from the current policy (on-policy), reward-model scores for each, and reference-model probabilities for KL. It's as expensive as many inference runs per step.</p></div>
 <div class="card"><h4>Confidential data?</h4><p>Gemma is an open model: you can host it yourself, so private data never leaves your servers.</p></div></div></div>`},
{id: "dpo", nav: "DPO", part: "Direct Preference Optimisation (DPO)", h2: "No reward model, no sampling: one loss directly on the policy",
 html: `<div class="two"><div>
 <div class="term"><span class="d"># DPO loss for one (prompt x, winner y_w, loser y_l)</span>
L = -log σ( β · [ log π_θ(y_w|x) - log π_ref(y_w|x)
                - ( log π_θ(y_l|x) - log π_ref(y_l|x) ) ] )
<span class="d"># π(y|x) = product of token probabilities of y given x</span></div>
 <ul class="clean"><li>Raise the policy's probability of the winner relative to the reference; lower it for the loser.</li><li>Dividing by π<sub>ref</sub> (subtracting logs) is the built-in KL leash.</li><li>No tokens are generated during training: it only scores the given answers' probabilities.</li></ul>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th></th><th>RLHF / RLAIF (PPO)</th><th>DPO</th></tr></thead><tbody>
 <tr><td data-l=""><b>Reward model</b></td><td data-l="PPO">Needed</td><td data-l="DPO">Not needed</td></tr>
 <tr><td data-l=""><b>Sampling during training</b></td><td data-l="PPO">Yes, every update</td><td data-l="DPO">No</td></tr>
 <tr><td data-l=""><b>KL control</b></td><td data-l="PPO">Explicit penalty β·KL</td><td data-l="DPO">Implicit via π_ref ratio</td></tr>
 <tr><td data-l=""><b>Cost / complexity</b></td><td data-l="PPO">High</td><td data-l="DPO">Low (like SFT)</td></tr>
 </tbody></table></div>
 <div class="analogy" style="margin-top:12px"><h4>Analogy: learning from marked pairs</h4><p>PPO is hiring an examiner (reward model) who grades endless new essays you write. DPO is studying a pile of already-marked pairs ("this essay beat that one") and adjusting directly.</p></div>
 </div></div>`},
{id: "extras", nav: "Lecture extras", part: "From the standalone lectures", h2: "A worked expected-reward example, what good prompts look like, and what human labels cost",
 html: `<div class="grid2">
 <div class="card"><h4>Expected reward, worked</h4><p>If the policy gives a grounded answer (reward 2) with probability 0.57 and a hallucinated one (reward 0) with 0.43, expected reward = 0.57 × 2 + 0.43 × 0 ≈ <b>1.14</b>. Training shifts probability toward the grounded answer, minus the KL cost of moving away from the SFT anchor.</p></div>
 <div class="card"><h4>The reward-hacking zone</h4><p>Plot reward vs real quality as the policy drifts: at first both rise; past a point, reward keeps rising while quality falls. Keep β high enough to stay out of that zone.</p></div>
 <div class="card"><h4>Diverse prompts</h4><p>Mix instruction-style prompts with adversarial ones, e.g. questions whose answers aren't in the documents, so the data teaches refusals too.</p></div>
 <div class="card"><h4>Response types to rank</h4><p>For an SEC risk-factor question: grounded concise, grounded verbose (same facts, filler words), refusal, and hallucinated ("43% from one customer; $12.4M receivable is secured" vs the true "unsecured"). Near-identical wrong answers make the most useful losers.</p></div>
 <div class="card"><h4>What human labelling costs</h4><p>A fast labeller might rank about 1,000 pairs an hour. At about $0.20 per pair, 1,000 pairs ≈ $200. That's why RLAIF (an LLM ranking against the same written guideline) is popular, with humans spot-checking.</p></div>
 </div>`},
{id: "live", nav: "Live build", part: "The live build", h2: "A coding agent builds 500 preference triplets and runs RLAIF and DPO in one lecture",
 html: `<div class="two"><div>
 <div class="card"><h4>The instructions given to the agent (summary)</h4><ul class="clean"><li>Starting models: Gemma 2B and the 125M model, both QA-SFT (frozen references).</li><li>Build ~500 (prompt, preferred, rejected) triplets with Gemini 2.5 Flash or an OpenAI mini model, using several API keys in parallel.</li><li>Clean and deduplicate; run an LLM judge to confirm the preferred answer really is better.</li><li>Reward model: the fine-tuned SLM with a modified reward head.</li><li>Plan cost and time first; whole run under ~15 minutes.</li></ul></div>
 </div><div>
 <div class="card"><h4>Judging the results</h4><p>An LLM judge scored accuracy, helpfulness and specificity with written reasoning. The 518M model sometimes reached 6/10, which the instructor found encouraging enough to push it further.</p></div>
 <div class="card"><h4>Industry reality</h4><p>Companies fine-tune foundational small models (Gemma, Qwen and others) rather than pretraining; pretraining only makes sense for very unusual data.</p></div>
 <div class="card"><h4>Interactive explainers</h4><p><a href="https://slm-rlhf.vercel.app/">RLHF</a> · <a href="https://slm-dpo.vercel.app/">DPO</a> · <a href="https://slm-rlhf-data.vercel.app/">RLHF data</a> · <a href="https://slm-dpo-data.vercel.app/">DPO data</a></p></div>
 </div></div>`}
],
widgets: {
 datasteps: {type: "steps", title: "Preference data pipeline", items: [
  ["1 · Prompts", "<p>Representative questions for your task.</p>"],
  ["2 · Sample several answers", "<p>From the SFT model at a higher temperature to get variety: concise, verbose, refusal, hallucinated.</p>"],
  ["3 · Rank with a guideline", "<p>Humans (RLHF) or a strong LLM (RLAIF) rank answers using a written guideline.</p>"],
  ["4 · Make pairs", "<p>Every (better, worse) pair: n answers → n(n−1)/2 pairs.</p>"],
  ["5 · Clean and verify", "<p>Deduplicate; an LLM judge confirms the preferred answer is really better; keep it separate from SFT data.</p>"]]},
 rmloss: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Reward-model pairwise loss</h4><label class="field"><span>Winner score − loser score: <b id="vd">1.0</b></span><input type="range" id="d" min="-5" max="5" step="0.1" value="1"></label><div class="ctx" id="dout"></div>`;
  const draw = () => { const d = +el.querySelector("#d").value; el.querySelector("#vd").textContent = d.toFixed(1);
   const s = 1 / (1 + Math.exp(-d)), loss = -Math.log(s);
   el.querySelector("#dout").innerHTML = `<div class="ctxrow"><span>σ(difference) = P(winner ranked higher)</span><div class="t"><i style="width:${s * 100}%"></i></div><span class="v">${s.toFixed(2)}</span></div><div class="ctxrow"><span>Loss −log σ</span><div class="t"><i class="o" style="width:${Math.min(100, loss / 5 * 100)}%"></i></div><span class="v">${loss.toFixed(2)}</span></div><p style="margin:8px 0 0">${d > 0 ? "The reward model already prefers the winner; small loss." : "The reward model prefers the loser (or can't tell): large loss pushes the scores apart."}</p>`; };
  el.querySelector("input").addEventListener("input", draw); draw(); }},
 pposteps: {type: "steps", title: "One PPO update (RLHF/RLAIF)", items: [
  ["1 · Sample", "<p>The policy (SLM being trained) generates responses for a batch of prompts.</p>"],
  ["2 · Reward", "<p>The reward model scores each (prompt, response).</p>"],
  ["3 · KL", "<p>Compare the policy's token probabilities with the frozen reference's for the same response.</p>"],
  ["4 · Update", "<p>Adjust the policy to increase reward − β·KL, with PPO's clipping keeping each step small.</p>"],
  ["5 · Repeat", "<p>Many updates, each requiring fresh samples.</p>"]]}
},
oneline: "Preference tuning starts from a frozen SFT reference: build (prompt, preferred, rejected) data by sampling and ranking (humans for RLHF, a strong LLM for RLAIF), then either train a reward model with −log σ(r_w − r_l) and run PPO to maximise reward − β·KL (guarding against reward hacking), or use DPO to directly raise the preferred answer's probability relative to the reference with no reward model or sampling.",
qa: [
 ["Why preference-tune after SFT?", "SFT teaches the format but not which of several plausible answers is better; preference tuning optimises for that.", ""],
 ["How is preference data built?", "Sample several answers per prompt, rank them with a guideline (humans or an LLM), form winner/loser pairs, clean and verify.", ""],
 ["RLHF vs RLAIF?", "RLHF uses human rankings; RLAIF uses a strong LLM to rank or generate preferred/rejected answers.", ""],
 ["What is a reward model?", "The fine-tuned model with its output head replaced by a single scalar score for a (prompt, response) pair.", ""],
 ["What is the reward model's loss?", "−log σ(r(x, y_w) − r(x, y_l)) over preference pairs.", ""],
 ["What does PPO optimise in RLHF?", "Expected reward minus β times the KL divergence from the frozen reference model.", ""],
 ["What is reward hacking?", "The policy exploiting flaws in the reward model to score high without being genuinely better.", ""],
 ["Why is PPO expensive?", "Each update needs fresh samples from the policy, reward scores and reference probabilities.", ""],
 ["What is DPO?", "A loss that raises the policy's log-probability of preferred answers relative to the reference and lowers it for rejected ones, with no reward model or sampling.", ""],
 ["Where is the KL constraint in DPO?", "Implicitly, through the ratio of policy to reference probabilities.", ""],
 ["How do you compute a response's probability?", "Multiply the probabilities of each of its tokens given the prompt (sum of log-probs).", ""],
 ["Why did DPO fail to help in the course?", "Its preference data had already been used for SFT (Lesson 6), so it added nothing new.", ""]
],
gloss: [
 ["Preference data", "Prompts with a preferred and a rejected response."],
 ["RLHF", "Reinforcement learning from human feedback."],
 ["RLAIF", "Reinforcement learning from AI feedback."],
 ["Reference model", "The frozen SFT model the policy is kept close to."],
 ["Policy", "The model being trained by RL."],
 ["Reward model", "A model that scores (prompt, response) pairs."],
 ["Bradley–Terry loss", "−log σ(r_w − r_l), the pairwise preference loss."],
 ["PPO", "Proximal Policy Optimisation: a stable RL update method."],
 ["KL divergence", "How much two probability distributions differ."],
 ["β (beta)", "Weight of the KL penalty: the leash length."],
 ["Reward hacking", "Exploiting reward-model flaws."],
 ["DPO", "Direct Preference Optimisation."],
 ["On-policy", "Training on samples from the current policy."]
]
};
