window.NOTES = {
brand: "Lesson 05 · Aligning judges",
footer: "A visual explanation of Lesson 5 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (\"Automated Evaluators++\"). The downloaded Lesson 5 recording turned out to be a Braintrust homework walkthrough, so this page is written from the lesson slides and the course reader's chapter on implementing automated evaluators (data splits, iterative judge refinement, estimating true success rates, group-wise metrics, pitfalls), in my own words.",
hero: {
 h1: "Your judge says 95% of answers pass. The judge is wrong sometimes. So what's the real pass rate, and how sure are you? Lesson 5 answers both with two numbers and one formula.",
 lead: "Lesson 4 built an LLM judge. Lesson 5 makes it <b>trustworthy</b>. Tune the prompt on the <b>dev set</b> until both <b>TPR</b> (catches real passes) and <b>TNR</b> (catches real failures) are high, and split the criterion if you can't get there. Measure the final TPR and TNR <b>once</b> on the test set. Then, when you run the judge on thousands of new traces, <b>correct</b> its raw pass rate for its known mistakes (θ̂ = (p_obs + TNR − 1) / (TPR + TNR − 1)) and put a <b>bootstrap confidence interval</b> around it. Plus: metrics for <b>groups of outputs</b> (Pass@k, diversity) and the pitfalls that make judges lie.",
 three: "Refine the judge prompt on dev until TPR and TNR are both above about 85–90%, splitting the criterion if it stalls; then measure them once on the held-out test set. On new traces, never report the judge's raw pass rate: correct it with the TPR/TNR formula and bootstrap a 95% confidence interval. Re-check alignment regularly because models, data and definitions drift.",
 stations: [["recap", "Recap: the judge so far", "Prompt + split"], ["loop", "The refinement loop", "Hill-climb on dev", 1], ["rates", "TPR and TNR", "Two numbers, not accuracy", 1], ["problem", "Why raw rates lie", "The judge makes mistakes"], ["correct", "Correcting the rate", "θ̂ formula", 1], ["ci", "Confidence interval", "Bootstrap the test set"], ["intuition", "What matters most", "TPR narrows the interval"], ["group", "Group-wise metrics", "Pass@k, diversity"], ["pitfalls", "Pitfalls", "How judges lie"]]
},
sections: [
{id: "recap", nav: "Recap", part: "Where we are", h2: "Still in Analyze → Measure: we have a judge prompt and labelled data split three ways",
 html: `<div class="two"><div>
 <ul class="clean"><li>A four-part judge prompt: one criterion, pass/fail definitions, few-shot examples, JSON output.</li><li>~100–200 human labels for one failure mode, split <b>train 10–20%</b> (few-shots only), <b>dev ~40%</b> (tuning), <b>test ~40%</b> (final measurement).</li><li>Dev and test should each have a <b>balanced</b> mix: ideally 30–50 passes and 30–50 fails, even if real failures are rarer. That imbalance is deliberate; the correction later handles it.</li><li>You don't need a big train set: few-shot benefit usually plateaus after a handful of examples.</li></ul>
 </div><div>
 <div class="card"><h4>Homework lessons from students</h4><ul class="clean"><li><b>"Just use programmatic evals instead of LLM judges if you can."</b></li><li><b>"I didn't know the prompt being sent nor the model used."</b> Log the exact judge prompt, model and version with every result, or you can't reproduce or debug it.</li></ul></div>
 <div class="analogy"><h4>Analogy: training a new quality inspector</h4><p>You show them a few good and bad parts (train), test them on a practice batch and correct their mistakes (dev), then certify them on a batch they've never seen (test). Only then do you let them inspect the factory's output alone.</p></div>
 </div></div>`},
{id: "loop", nav: "Refinement loop", part: "Iterative judge refinement", h2: "Like tuning a classifier, except you edit words and examples instead of weights",
 html: `<div class="two"><div data-w="loop"></div>
 <div><div class="card"><h4>When to stop</h4><p>When TPR and TNR are both satisfactory: the slides say keep refining below <b>85%</b>; the reader suggests aiming for <b>&gt;90%</b>. Set the bar by cost: if missing a real failure is worse than a false alarm, push TNR higher. Two targets are more actionable than one combined F1 score.</p></div>
 <div class="card"><h4>If alignment stalls</h4><ul class="clean"><li><b>Split the criterion</b> into smaller, atomic checks, each with its own judge.</li><li>Try a <b>more capable model</b>.</li><li><b>Improve your labels</b> or add diverse, hard training examples. Hamel: make sure you trust your labels; outsourcing them to people (or LLMs) without product context is a common mistake.</li></ul></div>
 <div class="card"><h4>Manual first, tools later</h4><p>DSPy and other prompt optimisers can automate the loop over a dev set. Do it by hand first: you build intuition, and you'll sometimes realise a label itself was wrong and change your definition.</p></div></div></div>`},
{id: "rates", nav: "TPR & TNR", part: "Measuring agreement", h2: "Two numbers: how well the judge recognises passes, and how well it recognises failures",
 html: `<div class="two"><div>
 <p>Call a human "pass" a <b>positive</b> and a human "fail" a <b>negative</b>.</p>
 <ul class="clean"><li><b>TPR</b> (true positive rate) = judge-said-pass ÷ all human passes. High TPR: good at recognising success.</li><li><b>TNR</b> (true negative rate) = judge-said-fail ÷ all human fails. High TNR: good at catching failures.</li></ul>
 <div class="card bad"><h4>Why not plain accuracy?</h4><p>If 90% of traces pass, a lazy judge that always says "pass" scores 90% accuracy and catches zero failures. Its TNR is 0%. TPR and TNR expose that instantly.</p></div>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th></th><th>Judge: Pass</th><th>Judge: Fail</th></tr></thead><tbody>
 <tr><td data-l=""><b>Human: Pass</b></td><td data-l="Judge pass">✓ true pass (counts toward TPR)</td><td data-l="Judge fail">false fail</td></tr>
 <tr><td data-l=""><b>Human: Fail</b></td><td data-l="Judge pass">false pass (a missed failure)</td><td data-l="Judge fail">✓ true fail (counts toward TNR)</td></tr>
 </tbody></table></div>
 <div class="analogy"><h4>Analogy: a security guard at the gate</h4><p>TPR: how often staff with valid badges get in. TNR: how often strangers get stopped. A guard who waves everyone through has perfect TPR and useless TNR.</p></div>
 </div></div>`},
{id: "problem", nav: "Why raw rates lie", part: "The judge is good, but not perfect", h2: "If the judge says 950 of 1,000 new traces pass, the true pass rate is not simply 95%",
 html: `<div class="two"><div>
 <p>θ (theta) is the <b>true success rate</b>: the share a perfect human would pass. You can't label every trace, so you run the judge. But the judge has known error rates, so its raw count is <b>biased</b>.</p>
 <ul class="clean"><li>A judge with many <b>false passes</b> (low TNR) makes things look <b>better</b> than they are.</li><li>A judge with many <b>false fails</b> (low TPR) makes things look <b>worse</b>.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a weighing scale that reads 2 kg heavy</h4><p>If you know your bathroom scale adds 2 kg, you don't throw it away; you subtract 2 kg. Knowing the judge's TPR and TNR lets you subtract its bias the same way.</p></div>
 <div class="card"><h4>Hamel's warning</h4><p>Many LLM-as-judge guides imply prompt tuning alone is enough. It isn't. Correcting the rate and showing its uncertainty is what makes others trust your numbers, and your product.</p></div>
 </div></div>`},
{id: "correct", nav: "Correct the rate", part: "Estimating the true success rate", h2: "Four steps: test-set accuracy, raw rate on new data, bias correction, confidence interval",
 html: `<div class="two"><div data-w="steps4"></div>
 <div data-w="corrector"></div></div>
 <div class="term" style="margin-top:14px"><span class="d"># judgy (pip install judgy) does all four steps; the core idea:</span>
p_obs = judge_passes_on_new / n_new                 <span class="d"># step 2</span>
theta_hat = (p_obs + TNR - <span class="y">1</span>) / (TPR + TNR - <span class="y">1</span>)       <span class="d"># step 3 (Rogan-Gladen)</span>
theta_hat = clip(theta_hat, <span class="y">0</span>, <span class="y">1</span>)
<span class="d"># invalid if TPR + TNR - 1 ≈ 0: the judge is no better than a coin flip</span></div>`},
{id: "ci", nav: "Confidence interval", part: "Quantifying uncertainty", h2: "A point estimate isn't enough; bootstrap the test set to get a 95% range",
 html: `<div class="two"><div>
 <ol class="steps"><li>Resample your test set's (human label, judge verdict) pairs <b>with replacement</b>, same size.</li><li>Recompute TPR* and TNR* on that resample.</li><li>Recompute θ̂* using the <b>same</b> p_obs.</li><li>Repeat thousands of times.</li><li>The 2.5th and 97.5th percentiles of all θ̂* form the <b>95% confidence interval</b>.</li></ol>
 <div class="card"><h4>Using it</h4><p>θ̂ = 0.85 with CI [0.83, 0.87]. If your SLO is "&gt;90% helpful", even the top of the range misses it: you're not meeting target. If the interval is wide, label more test examples or improve the judge.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: an exit poll</h4><p>A channel doesn't say "Party A gets exactly 52%". It says 52% ± 3%. The range tells you whether the result is a clear win or too close to call. Same for your pass rate against an SLO.</p></div>
 <div class="card"><h4>What the 95% means</h4><p>If you repeated the whole process (new samples, new test labels) many times, about 95% of the intervals you built would contain the true rate.</p></div>
 </div></div>`},
{id: "intuition", nav: "What matters", part: "Building intuition (the course's thought experiment)", h2: "Correction removes bias; judge errors mostly widen the interval; TPR matters most for tightness",
 html: `<div class="grid2">
 <div class="card"><h4>Setup</h4><p>Pretend the true rate is 80%, and you have 100 labels (50 pass, 50 fail). Vary one error rate while holding the other perfect.</p></div>
 <div class="card"><h4>Judge misses real passes (low TPR)</h4><p>The raw rate starts far <b>below</b> 80% with a huge interval. As TPR improves, raw rises to 80% and the interval narrows. The corrected estimate stays near 80% throughout.</p></div>
 <div class="card"><h4>Judge lets failures through (low TNR)</h4><p>The raw rate sits <b>above</b> 80%. As TNR improves it falls back. Corrected stays on 80%. The interval narrows, but less than with TPR.</p></div>
 <div class="card good"><h4>Takeaways</h4><ul class="clean"><li>Always correct: it removes bias in both directions.</li><li>Judge errors mostly <b>inflate uncertainty</b> rather than shift the corrected value.</li><li>Improving <b>TPR</b> narrows the interval the most (when most traces pass, small changes in TPR swing the correction a lot).</li><li>~100 labels (50/50) is a sweet spot of effort vs tight interval.</li></ul></div>
 </div>`},
{id: "group", nav: "Group metrics", part: "Optional: metrics for groups of outputs", h2: "When the system returns several candidates, judge the group, not just each item",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Success@k / Pass@k</b>: did at least one of the top k outputs succeed? (Pass@5 for code: does any of 5 versions pass the tests?)</li><li><b>Precision@k</b>: share of the top k that are correct. 5 API calls proposed, 3 valid → 0.6.</li><li><b>Recall@k</b>: share of all correct items that appear in the top k. 3 of 10 correct answers in the top 3 → 0.3.</li><li><b>Semantic similarity</b>: cosine similarity of embeddings to a reference, for meaning-level closeness.</li><li><b>Diversity</b>: average pairwise similarity between outputs (lower = more diverse).</li></ul>
 </div><div>
 <div class="card"><h4>Choose which pairs to compare</h4><p>A fashion-stylist bot shouldn't repeat itself. Comparing today's outfit only with the past 7 days targets short-term repetition; averaging over all history dilutes it and misses near-duplicates.</p></div>
 <div class="analogy"><h4>Analogy: a thali</h4><p>You don't judge a thali by one dish. Is at least one dish great (Pass@k)? How many are good (precision)? Is it all just five kinds of dal (diversity)?</p></div>
 </div></div>`},
{id: "pitfalls", nav: "Pitfalls", part: "Pitfalls in automated evaluation", h2: "Six ways judges and metrics mislead",
 html: `<div data-w="pitfalls"></div>`}
],
widgets: {
 loop: {type: "steps", title: "The judge refinement loop", items: [
  ["1 · Baseline prompt", "<p>Task, definitions, structured output, a few examples from train.</p>"],
  ["2 · Run on dev", "<p>Judge every dev example; compare with human labels.</p>"],
  ["3 · Compute TPR and TNR", "<p>p of P human passes judged pass → TPR = p/P. f of F human fails judged fail → TNR = f/F.</p>"],
  ["4 · Inspect disagreements", "<p>False passes and false fails: which criteria are ambiguous, which edge cases are missing?</p>"],
  ["5 · Refine", "<p>Tighten wording or definitions; swap in better train examples; if dev shows a failure type that train lacks, add such traces to train.</p>"],
  ["6 · Repeat on the same dev set", "<p>Usually 3–4 rounds. Stop when both rates are high enough for your use.</p>"]]},
 steps4: {type: "steps", title: "Estimating the true success rate", items: [
  ["1 · Judge accuracy on test", "<p>Run the finished prompt once on the held-out test set. Compute final TPR and TNR.</p>"],
  ["2 · Raw rate on new traces", "<p>Run the judge on m new, unlabelled traces; k pass. p_obs = k / m (biased).</p>"],
  ["3 · Correct for judge bias", "<p>θ̂ = (p_obs + TNR − 1) / (TPR + TNR − 1), clipped to [0, 1]. Valid only if the judge beats chance.</p>"],
  ["4 · Bootstrap a 95% CI", "<p>Resample test pairs, recompute TPR*/TNR*, recompute θ̂*; take the 2.5th and 97.5th percentiles.</p>"]]},
 corrector: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Correct a judge's raw pass rate</h4>
  <label class="field"><span>Judge's raw pass rate on new traces: <b id="vp">80</b>%</span><input type="range" id="p" min="1" max="99" value="80"></label>
  <label class="field"><span>Judge TPR (catches real passes): <b id="vt">95</b>%</span><input type="range" id="t" min="51" max="100" value="95"></label>
  <label class="field"><span>Judge TNR (catches real failures): <b id="vn">70</b>%</span><input type="range" id="n" min="51" max="100" value="70"></label>
  <div class="ctx" id="cout"></div>`;
  const draw = () => { const p = +el.querySelector("#p").value / 100, t = +el.querySelector("#t").value / 100, n = +el.querySelector("#n").value / 100;
   el.querySelector("#vp").textContent = Math.round(p * 100); el.querySelector("#vt").textContent = Math.round(t * 100); el.querySelector("#vn").textContent = Math.round(n * 100);
   const d = t + n - 1, th = Math.min(1, Math.max(0, (p + n - 1) / d));
   el.querySelector("#cout").innerHTML = [["Raw judge pass rate", p, ""], ["Corrected true rate θ̂", th, "o"]].map(([l, v, c]) => `<div class="ctxrow"><span>${l}</span><div class="t"><i class="${c}" style="width:${v * 100}%"></i></div><span class="v">${(v * 100).toFixed(1)}%</span></div>`).join("") +
    `<p style="margin:8px 0 0">${d < 0.15 ? "<b>Warning:</b> TPR + TNR − 1 is close to 0, so the judge is barely better than chance and the correction is unreliable." : th < p ? `The judge lets failures through (TNR ${Math.round(n * 100)}%), so the raw rate <b>overstates</b> quality by ${((p - th) * 100).toFixed(1)} points.` : `The judge wrongly fails some good answers (TPR ${Math.round(t * 100)}%), so the raw rate <b>understates</b> quality.`}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 pitfalls: {type: "tabs", title: "Pitfalls (slides + reader)", items: [
  ["No examples", "<h4>Omitting few-shots</h4><p>The most common mistake. Without concrete pass/fail examples, the judge has no grounding in what failure means for your task.</p>", ''],
  ["Too much at once", "<h4>Several criteria, one verdict</h4><p>Tone + correctness + next steps in one pass/fail is ambiguous and undiagnosable. Narrow judges align better.</p>", ''],
  ["Skipping alignment", "<h4>Assuming it just works</h4><p>True for generic things like sentiment. False for product-specific vibes: tone for luxury clients, completeness of a listing summary, whether a tool call was justified. Judges don't come pre-trained on your values.</p>", ''],
  ["Leakage / overfitting", "<h4>Grading on the examples it saw</h4><p>Using the same traces as few-shots and in the evaluation set makes TPR/TNR look great because the judge memorised them. Shreya sees teams report dev-set accuracy as if it were real.</p>", ''],
  ["Misaligned metrics", "<h4>Measuring the wrong thing</h4><p>An eval can pass while users are unhappy if it doesn't capture what they care about. High offline scores give false confidence; CI pass rates often don't predict production.</p>", ''],
  ["Drift", "<h4>Set and forget</h4><p>Providers update models, production data shifts, your definition of quality evolves, and pipeline output formats change (breaking code checks). Re-label a handful of traces regularly (e.g., weekly), recompute TPR/TNR, re-check the interval, and add new failure types to all three splits.</p>", '']]}
},
oneline: "Align an LLM judge by hill-climbing its prompt on a dev set until both TPR and TNR are high (splitting the criterion or upgrading the model if stuck), measure them once on a held-out test set, then correct the judge's raw pass rate on new traces with θ̂ = (p_obs + TNR − 1)/(TPR + TNR − 1) and bootstrap a 95% confidence interval, re-checking alignment regularly as things drift.",
qa: [
 ["What are TPR and TNR for an LLM judge?", "TPR: share of human-labelled passes the judge calls pass. TNR: share of human-labelled fails the judge calls fail.", ""],
 ["Why not report accuracy?", "With unbalanced data a judge that always says pass gets high accuracy and zero TNR.", ""],
 ["Describe the judge refinement loop.", "Baseline prompt → run on dev → TPR/TNR → inspect false passes/fails → refine wording and examples → repeat until both are high.", ""],
 ["What if you can't get TPR/TNR high enough?", "Split the criterion into atomic judges, try a more capable model, or improve labels and training examples.", ""],
 ["Why is the judge's raw pass rate biased?", "The judge makes known errors: false passes inflate the rate, false fails deflate it.", ""],
 ["How do you correct it?", "θ̂ = (p_obs + TNR − 1)/(TPR + TNR − 1), clipped to [0, 1], using TPR/TNR from the test set.", ""],
 ["When is the correction invalid?", "When TPR + TNR − 1 is near zero, i.e. the judge is no better than chance.", ""],
 ["How do you get a confidence interval?", "Bootstrap the test set's label/verdict pairs, recompute TPR*, TNR* and θ̂* thousands of times, take the 2.5th and 97.5th percentiles.", ""],
 ["Which matters more for a tight interval, TPR or TNR?", "Improving TPR narrows the interval the most.", ""],
 ["How many labels do you need?", "Around 100 (50 pass, 50 fail) is a sweet spot; dev and test each ideally 30–50 of each.", ""],
 ["What is Pass@k?", "Whether at least one of the top k outputs succeeds.", ""],
 ["How do you keep a judge reliable over time?", "Re-label a few traces regularly, recompute TPR/TNR and the interval, pin model versions, and add new failure types to all splits.", ""]
],
gloss: [
 ["TPR (true positive rate)", "Share of real passes the judge calls pass."],
 ["TNR (true negative rate)", "Share of real fails the judge calls fail."],
 ["False pass", "Judge says pass on a real failure."],
 ["False fail", "Judge says fail on a real pass."],
 ["θ (true success rate)", "The share of traces a perfect human would pass."],
 ["p_obs", "The judge's raw pass rate on new traces."],
 ["θ̂ (theta-hat)", "Bias-corrected estimate of the true success rate."],
 ["Rogan–Gladen correction", "The formula that corrects a rate for a test's known error rates."],
 ["Bootstrap", "Resampling with replacement to estimate uncertainty."],
 ["95% confidence interval", "A range built so 95% of such ranges contain the true value."],
 ["judgy", "The course's open-source library for corrected success rates."],
 ["Pass@k / Success@k", "At least one of the top k outputs succeeds."],
 ["Evaluator drift", "A judge or check changing behaviour over time."]
]
};
