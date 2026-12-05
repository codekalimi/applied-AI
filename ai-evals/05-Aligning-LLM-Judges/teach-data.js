window.TEACH = {
h1: "\"Your LLM judge says 95%. Why should I believe it?\" If you can answer with TPR, TNR, a corrected rate and an interval, you've won the eval interview.",
lead: "I'd teach Lesson 5 as <b>a ladder of trust in a number</b>: from a raw judge score to a corrected estimate with a confidence interval that you can compare against an SLO. Most teams stop at rung two. The maths is one line; the discipline is the split.",
memo: {h4: "The questions to memorize", html: "What are the judge's <b>TPR and TNR</b> on held-out data?<br>What's the <b>corrected</b> rate?<br>What's the <b>interval</b>, and does it clear the SLO?", note: "A judge score without these is a vibe with decimals."},
meters: ["Trust in the number", "Labelling effort"],
nextLabel: "Next step →",
chips: [["RAW", "Raw judge score"], ["ACC", "Accuracy vs humans"], ["TT", "TPR + TNR"], ["LOOP", "Dev hill-climb"], ["TEST", "Held-out test"], ["FIX", "Bias correction"], ["CI", "Bootstrap CI"], ["RECHECK", "Regular re-alignment"]],
ladder: [
 {name: "Raw judge score", add: ["RAW"], q: 10, c: 3, complaint: "Judge says 95% pass. Users complain constantly.", why: "No idea how often the judge is wrong.", fix: "Run the judge, report its pass rate.", cost: "Cheap.", measure: "A biased number."},
 {name: "Accuracy vs humans", add: ["ACC"], q: 25, c: 10, complaint: "Judge agrees with us 90% of the time. But it never catches failures.", why: "Accuracy hides imbalance.", fix: "Compare judge with a few human labels.", cost: "Some labels.", measure: "Accuracy."},
 {name: "TPR + TNR", add: ["TT"], q: 40, c: 16, complaint: "TPR 0.97, TNR 0.40: it waves failures through.", why: "Now visible, not yet fixed.", fix: "Report both rates separately.", cost: "Balanced labels.", measure: "TPR, TNR."},
 {name: "Dev hill-climb", add: ["LOOP"], q: 58, c: 26, complaint: "Dev TNR up to 0.88 after splitting the criterion. Is it real?", why: "Tuned on dev; could overfit.", fix: "Inspect disagreements, refine wording/examples, split criteria.", cost: "3–4 rounds.", measure: "Dev TPR/TNR."},
 {name: "Held-out test", add: ["TEST"], q: 70, c: 30, complaint: "Test TPR 0.90, TNR 0.85. Raw production rate 85%. True rate?", why: "Raw rate still biased.", fix: "Run once on untouched test labels.", cost: "One run.", measure: "Final TPR/TNR."},
 {name: "Bias correction", add: ["FIX"], q: 82, c: 32, complaint: "Corrected θ̂ = 0.93. How sure are we?", why: "Point estimate only.", fix: "θ̂ = (p_obs + TNR − 1)/(TPR + TNR − 1).", cost: "One line of code.", measure: "θ̂."},
 {name: "Bootstrap CI", add: ["CI"], q: 92, c: 36, complaint: "θ̂ = 0.93 [0.89, 0.96]. SLO is 0.90: not confidently met.", why: "Now decision-ready.", fix: "Bootstrap test pairs for a 95% interval (judgy).", cost: "Seconds of compute.", measure: "CI width vs SLO."},
 {name: "Regular re-alignment", add: ["RECHECK"], q: 96, c: 42, complaint: "Weekly spot labels keep TPR/TNR honest as models and data drift.", why: "Where you land.", fix: "Label a handful weekly; recompute; retrain the judge if needed.", cost: "An hour a week.", measure: "TPR/TNR trend."}
],
principles: {h2: "Five rules for trustworthy judges", items: [
 ["Two rates, never accuracy", "TPR and TNR expose a judge that waves failures through."],
 ["Tune on dev, report on test", "Test is touched once, after the prompt is final."],
 ["Correct the raw rate", "Use the judge's known errors to estimate the true rate."],
 ["Always give an interval", "Decisions compare the interval to an SLO, not a single number."],
 ["Alignment decays", "Re-label and re-measure regularly; pin model versions."]
]},
extra: [{id: "report", nav: "Reporting", part: "How to report a judged metric", h2: "One line that a stakeholder can trust",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>The line</h4><p>"Helpful-response rate: <b>0.93</b> (95% CI 0.89–0.96), corrected for judge error."</p></div><div class="card"><h4>The footnote</h4><p>Judge: model + version + prompt v7. Test set: 45 pass / 45 fail labels by the head of leasing. TPR 0.90, TNR 0.85.</p></div><div class="card"><h4>The comparison</h4><p>SLO 0.90: lower bound below target → not confidently met.</p></div><div class="card good"><h4>The next action</h4><p>Improve the pipeline, or tighten the CI by labelling more and raising judge TPR.</p></div></div>`}],
chooser: {h2: "What should you do next with your judge?", lead: "Tick what's true.", qs: [
 ["split", "You have a train/dev/test split of human labels", true], ["both", "You report TPR and TNR separately", false], ["high", "Both are above ~85% on dev", false], ["test", "You've measured them once on test", false], ["correct", "You correct production rates and show a CI", false]],
 rec: a => { const c = [], w = [];
  if (!a.split) { c.push("Label and split"); w.push("100–200 labels, ~20/40/40, balanced pass/fail in dev and test."); return {chips: c, why: w}; }
  if (!a.both) { c.push("Report TPR and TNR"); w.push("Accuracy hides a judge that misses failures."); }
  if (!a.high) { c.push("Refine on dev"); w.push("Inspect disagreements; sharpen definitions; better examples; split the criterion or upgrade the model if stuck."); }
  else if (!a.test) { c.push("Run once on test"); w.push("Final, unbiased TPR/TNR."); }
  if (a.test && !a.correct) { c.push("Correct + bootstrap CI"); w.push("θ̂ formula and a 95% interval with judgy."); }
  if (a.correct) { c.push("Schedule re-alignment"); w.push("Weekly spot labels to catch drift."); }
  return {chips: c, why: w}; }},
calc: {h2: "Correct a judge's pass rate", lead: "Plug in your judge's test-set rates and its raw pass rate on new traces.", fields: [
 {id: "p", label: "Raw judge pass rate on new traces (%)", min: 1, max: 99, value: 80},
 {id: "t", label: "Judge TPR on test (%)", min: 55, max: 100, value: 95},
 {id: "n", label: "Judge TNR on test (%)", min: 55, max: 100, value: 70},
 {id: "s", label: "Your SLO (%)", min: 50, max: 99, value: 90}],
 compute: v => { const p = v.p / 100, t = v.t / 100, n = v.n / 100, th = Math.min(1, Math.max(0, (p + n - 1) / (t + n - 1)));
  return {rows: [["Raw judge rate", p, "", (p * 100).toFixed(1) + "%"], ["Corrected θ̂", th, "o", (th * 100).toFixed(1) + "%"]],
   msg: `Raw ${v.p}% becomes <b>${(th * 100).toFixed(1)}%</b> after correcting for a judge with TPR ${v.t}% and TNR ${v.n}%. Against an SLO of ${v.s}%, the point estimate ${th * 100 >= v.s ? "meets" : "misses"} the target; check the bootstrap interval before deciding. Note how a low TNR makes raw rates look better than reality.`}; }},
debug: {h2: "When a judged metric can't be trusted", rows: [
 ["Judge accuracy 90%, catches no failures", "Unbalanced labels; accuracy hides TNR", "Report TPR and TNR; balance dev/test"],
 ["Dev scores great, production disagrees", "Overfit to dev, or leakage", "Measure on untouched test; few-shots from train only"],
 ["TPR/TNR stuck at ~70%", "Criterion too broad or labels inconsistent", "Split the criterion; check label agreement; try a stronger model"],
 ["Corrected rate swings wildly", "Small test set, low TPR", "Label more test examples; raise TPR"],
 ["Correction gives nonsense", "TPR + TNR − 1 near 0", "The judge is near chance; fix it before using it"],
 ["Numbers shifted overnight", "Provider model update", "Pin versions; re-run the test set; re-align"],
 ["Can't reproduce last month's result", "Prompt/model not logged", "Log judge prompt version, model and parameters with every result"]]},
roles: [
 {own: ["Judge alignment loop", "TPR/TNR and corrected rates", "judgy-style reporting"], ask: ["\"How do you validate an LLM judge?\"", "\"Your judge says 95%; what's the real number?\"", "\"Why TPR and TNR?\""], build: ["A judge with dev/test TPR/TNR and corrected rate + CI on production traces"], deep: "Ladder, corrector widget, debug table."},
 {own: ["SLOs and how metrics are reported", "Trust with stakeholders", "Label budgets"], ask: ["\"How would you present eval results to leadership?\"", "\"How many labels do we need?\""], build: ["A metric report template with CI and SLO comparison"], deep: "Reporting section, intuition cards."},
 {own: ["Judge version pinning", "Scheduled re-alignment jobs", "Logging judge config"], ask: ["\"How do you detect evaluator drift?\"", "\"How do you make eval results reproducible?\""], build: ["A weekly job: sample traces → label queue → recompute TPR/TNR → alert"], deep: "Pitfalls (drift), debug table."}
],
beyond: {h2: "What I'd add to Lesson 5", items: [
 ["Prevalence-weighted cost", "Decide TPR vs TNR targets by the cost of each error type."],
 ["Stratified test sets", "Make sure the test set covers each input type the judge will see."],
 ["Active selection of labels", "Label the traces where the judge is least certain or where judges disagree."],
 ["Judge ensembles", "Majority of 3 cheap judges can beat 1 expensive one; measure it."],
 ["Show uncertainty on dashboards", "Plot intervals, not just lines."]
]},
script: {h2: "45 minutes: \"We use an LLM judge for quality. Leadership wants to know if we meet our 90% target.\"", lead: "A statistics-flavoured eval interview built on Lesson 5.", tl: [
 ["0–5", "Clarify", "What the judge checks, how it was built, labels available, SLO definition."],
 ["5–15", "Validate", "Train/dev/test split; TPR and TNR on dev; refine; split criterion if stuck."],
 ["15–22", "Final accuracy", "Run once on test; report TPR/TNR; explain why not accuracy."],
 ["22–32", "Correct", "p_obs on production sample; θ̂ formula; why raw is biased (false passes inflate)."],
 ["32–40", "Uncertainty", "Bootstrap 95% CI; compare to SLO; what a wide interval means (more labels, better TPR)."],
 ["40–45", "Maintain", "Weekly re-labelling, pinned models, logged judge config."]],
 good: ["\"TPR and TNR on a held-out test set.\"", "\"I correct the raw rate for judge error.\"", "\"Here's the 95% interval vs the SLO.\"", "\"Raising TPR tightens the interval most.\"", "\"We re-align weekly.\""],
 bad: ["\"The judge says 95%, so we're fine.\"", "Reporting accuracy only.", "Tuning and reporting on the same set.", "No interval.", "Assuming the judge never drifts."]},
homework: {h2: "This week: put an honest number on your judge", weeks: [
 ["Day 1 · Rates", "Compute TPR and TNR for your Lesson 4 judge on dev; list disagreements."],
 ["Day 2 · Refine", "Two refinement rounds; split the criterion if stuck."],
 ["Day 3 · Test", "Run once on test; record final TPR/TNR."],
 ["Day 4 · Correct", "Judge 200+ new traces; use judgy for θ̂ and a 95% CI; compare to a target."]],
 show: ["TPR/TNR on dev and test.", "Raw vs corrected rate.", "The CI and your conclusion."],
 why: "Very few candidates can explain judge error correction. It signals real rigour."},
drills: {h2: "Scenario questions: rates, correct, interval", practise: ["Name TPR and TNR.", "Correct the rate.", "Compare the interval to the SLO."], items: [
 ["Judge accuracy is 92% on a set that's 90% passes.", "Could be a lazy judge; check TNR."],
 ["Judge TNR is 0.6.", "It lets 40% of failures through; raw rates will overstate quality."],
 ["Raw 95%, TPR 0.95, TNR 0.70.", "θ̂ = (0.95 + 0.70 − 1)/(0.65) ≈ 1.0 → clip; investigate, low TNR makes this unreliable; label more."],
 ["θ̂ = 0.91, CI [0.84, 0.96], SLO 0.90.", "Not confidently met; tighten CI with more labels or better TPR."],
 ["Dev TPR/TNR 0.95; test 0.78.", "Overfit to dev; revise, consider more varied train examples."],
 ["Judge model was silently updated.", "Re-run test set; pin versions."],
 ["You can only label 100 examples.", "50 pass / 50 fail in dev+test is a reasonable sweet spot."]]},
capstone: {h2: "Lesson 05 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Judge aligned on dev (TPR/TNR ≥ 85%).</li><li>Final test TPR/TNR.</li><li>Corrected production rate with 95% CI.</li><li>A re-alignment schedule.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../06-Evaluating-RAG-and-Agents/index.html">Lesson 06: evaluating RAG, agents and multi-turn chats</a>.</p></div></div>`}
};
