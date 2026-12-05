window.CONCEPTS = [
{
 id: "tpr-tnr", emoji: "🎯", name: "TPR and TNR for judges",
 lead: "TPR (true positive rate) is how often the judge says pass when a human said pass. TNR (true negative rate) is how often it says fail when a human said fail. Report both, never just accuracy.",
 analogy: {emoji: "💂", title: "a security guard at the office gate", paras: [
  "TPR: how often staff with valid badges get in. TNR: how often strangers get stopped. A guard who waves everyone in has perfect TPR and zero TNR, and still looks '90% accurate' if 90% of visitors are staff."],
  punch: "Let the right ones in, stop the wrong ones."},
 why: {compare: {head: ["Judge", "Accuracy (90% pass data)", "TPR", "TNR"], rows: [["Always says pass", "90%", "100%", "0%"], ["Aligned judge", "91%", "92%", "85%"]]}},
 steps: ["Get human labels with both passes and fails.", "Run the judge on them.", "TPR = judge passes among human passes.", "TNR = judge fails among human fails.", "Set targets for each by the cost of each mistake."],
 uses: [
  {t: "Helpful-response judge", rows: [["Dev", "TPR 0.91, TNR 0.88"]]}],
 tools: "A confusion matrix in pandas or a spreadsheet.",
 helps: ["Exposing lazy or overly strict judges"],
 hurts: ["Tiny or unbalanced label sets (noisy rates)"],
 oneliner: "I report a judge's TPR and TNR separately rather than accuracy, because with mostly-passing data a judge that never flags failures can still look 90% accurate.",
 hook: "Let the right ones in, stop the wrong ones."
},
{
 id: "judge-refinement-loop", emoji: "🔁", name: "Judge refinement loop",
 lead: "Hill-climb the judge prompt on the dev set: run it, compute TPR and TNR, read the disagreements, sharpen wording or swap examples, repeat. If it stalls, split the criterion, use a stronger model, or fix your labels.",
 analogy: {emoji: "🎻", title: "tuning a violin", paras: [
  "Play a note, listen against the tuner, adjust the peg a little, play again. A few rounds and it's in tune. If a string just won't hold, you replace the string rather than turning forever."],
  punch: "Play, listen, adjust; replace if it won't hold."},
 why: {paras: ["A first-draft judge is rarely aligned with your experts. A few rounds on dev (usually 3–4) closes most of the gap, and reading disagreements often shows that your own definition needed work."]},
 steps: ["Baseline prompt with train examples.", "Run on dev; compute TPR/TNR.", "Read false passes and false fails.", "Refine definitions or swap examples.", "Repeat until both rates are high; else split/upgrade/relabel."],
 uses: [
  {t: "\"Unhelpful response\"", rows: [["Stalled at", "TNR 0.72"], ["Fix", "Split into relevance + proactivity"]]}],
 tools: "Notebook, judge runner; DSPy later.",
 helps: ["Aligning judges with experts"],
 hurts: ["Tuning on test; endless rounds on a fuzzy criterion"],
 oneliner: "I hill-climb the judge prompt on dev by reading false passes and false fails and refining definitions and examples, and if TPR/TNR stall I split the criterion, try a stronger model or fix the labels.",
 hook: "Play, listen, adjust; replace if it won't hold."
},
{
 id: "corrected-success-rate", emoji: "🧮", name: "Correcting the judge's pass rate",
 lead: "A judge's raw pass rate on new traces is biased by its mistakes. Using its test-set TPR and TNR, estimate the true rate: θ̂ = (p_obs + TNR − 1) / (TPR + TNR − 1), clipped to 0–1.",
 analogy: {emoji: "⚖️", title: "a bathroom scale that reads 2 kg heavy", paras: [
  "You don't throw the scale away. You know it adds 2 kg, so you subtract 2 kg. Knowing the judge's error rates lets you subtract its bias the same way."],
  punch: "Know the error, subtract the error."},
 why: {compare: {head: ["Raw rate", "TPR", "TNR", "Corrected θ̂"], rows: [["85%", "0.90", "0.85", "≈ 93% (raw understated)"], ["80%", "0.95", "0.70", "≈ 77% (raw overstated)"], ["80%", "0.90", "0.95", "≈ 88%"]]}},
 steps: ["Measure final TPR and TNR on the held-out test set.", "Run the judge on m new traces; k pass; p_obs = k/m.", "Apply θ̂ = (p_obs + TNR − 1) / (TPR + TNR − 1).", "Clip to [0, 1].", "Don't use it if TPR + TNR − 1 ≈ 0."],
 uses: [
  {t: "Weekly quality report", rows: [["Report", "Corrected rate, not raw"]]}],
 tools: "judgy (pip install judgy), numpy.",
 helps: ["Honest production quality numbers"],
 hurts: ["Judges near chance; test sets unlike production"],
 oneliner: "I never report a judge's raw pass rate; I correct it with the judge's held-out TPR and TNR using θ̂ = (p_obs + TNR − 1)/(TPR + TNR − 1).",
 hook: "Know the error, subtract the error."
},
{
 id: "bootstrap-ci", emoji: "📏", name: "Bootstrap confidence interval",
 lead: "To show how sure you are, resample the test set's (human label, judge verdict) pairs thousands of times, recompute the corrected rate each time, and take the middle 95% as the interval.",
 analogy: {emoji: "📺", title: "an exit poll", paras: [
  "News channels say \"Party A: 52% ± 3%\", not \"exactly 52%\". The range tells you whether it's a clear win or too close to call."],
  punch: "Say the range, not just the number."},
 why: {paras: ["A point estimate of 0.92 means little against an SLO of 0.90 unless you know the range. If the lower bound is below target, you can't claim you meet it."]},
 steps: ["Take the N test pairs.", "Sample N pairs with replacement.", "Recompute TPR*, TNR*, θ̂* (same p_obs).", "Repeat B times (e.g., 20,000).", "2.5th and 97.5th percentiles = 95% CI."],
 uses: [
  {t: "SLO check", rows: [["Result", "0.85 [0.83, 0.87]"], ["SLO", "0.90 → not met"]]}],
 tools: "judgy, numpy.",
 helps: ["Decision-ready numbers", "Knowing when to label more"],
 hurts: ["Very small test sets (wide, unstable intervals)"],
 oneliner: "I bootstrap the test set's label/verdict pairs to put a 95% confidence interval on the corrected rate, and compare the interval, not the point, with our SLO.",
 hook: "Say the range, not just the number."
},
{
 id: "group-metrics", emoji: "🍱", name: "Group-wise metrics",
 lead: "When a system returns several outputs, judge the group: Pass@k (at least one of k succeeds), precision@k and recall@k (how many are right, how many right ones were found), semantic similarity, and diversity (average pairwise similarity).",
 analogy: {emoji: "🍛", title: "judging a thali", paras: [
  "Is at least one dish excellent (Pass@k)? How many of the dishes are good (precision)? Did they include all the dishes you wanted (recall)? Or is it five kinds of dal (diversity)?"],
  punch: "Judge the plate, not just one dish."},
 why: {compare: {head: ["Metric", "Question"], rows: [["Pass@k", "Any of the k good?"], ["Precision@k", "Share of the k that are good"], ["Recall@k", "Share of all good ones in the k"], ["Avg pairwise similarity", "Are they all the same?"]]}},
 steps: ["Decide what success means per item.", "Pick group metrics for your use (correctness, coverage, diversity).", "For diversity, choose which pairs matter (e.g., last 7 days).", "Compute with embeddings where needed.", "Track alongside per-item metrics."],
 uses: [
  {t: "Code generation", rows: [["Metric", "Pass@5"]]},
  {t: "Outfit recommender", rows: [["Metric", "Similarity to last 7 days' suggestions"]]}],
 tools: "Embeddings + cosine similarity (scikit-learn), test runners.",
 helps: ["Multi-candidate systems, recommenders"],
 hurts: ["Averaging over all pairs dilutes repetition you care about"],
 oneliner: "For multi-output systems I use group metrics such as Pass@k, precision@k, recall@k and average pairwise similarity for diversity, choosing the comparison pairs that match the product's real concern.",
 hook: "Judge the plate, not just one dish."
},
{
 id: "evaluator-drift", emoji: "🌊", name: "Evaluator drift and re-alignment",
 lead: "A judge that was aligned last month can drift: providers update models, production data shifts, your definition of quality changes, and output formats break code checks. Re-label a handful of traces regularly and recompute TPR/TNR.",
 analogy: {emoji: "⌚", title: "a wall clock that slowly runs fast", paras: [
  "It was right when you set it. Nobody notices it gaining a minute a week until people start missing trains. Check it against your phone every Sunday."],
  punch: "Right once isn't right forever."},
 why: {paras: ["Silent judge changes make quality look like it moved when it didn't (or hide a real drop). Without regular re-checks, the trust you built in Lesson 5 quietly expires."]},
 steps: ["Pin judge model versions.", "Log prompt version and model with every result.", "Each week, label a small fresh sample.", "Recompute TPR/TNR and the CI.", "Retrain the judge and add new failure types to all splits if needed."],
 uses: [
  {t: "Weekly job", rows: [["Sample", "20 traces"], ["Alert if", "TPR or TNR drops > 5 points"]]}],
 tools: "Scheduled jobs, label queues, version pinning.",
 helps: ["Long-lived, trustworthy metrics"],
 hurts: ["Set-and-forget judges"],
 oneliner: "I treat judge alignment as ongoing: pinned versions, logged config, and a weekly small labelling sample to recompute TPR/TNR and catch drift.",
 hook: "Right once isn't right forever."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "tpr-tnr": {
  alt: "A gate with a guard; people with badges walk through on the left (ticks), a stranger is stopped on the right (cross).",
  key: [["Badge holders let in", "TPR"], ["Stranger stopped", "TNR"]],
  draw: I => [
   I.box(250, 60, 100, 170, "gate"), I.person(300, 170, {c: "orange", label: "judge"}),
   I.person(80, 150, {c: "sky"}), I.person(150, 150, {c: "sky"}), I.tick(80, 210), I.tick(150, 210),
   I.person(450, 150, {c: "ink"}), I.cross(450, 210),
   I.tag(115, 262, "TPR: staff in", {w: 120}), I.tag(450, 262, "TNR: stranger out", {w: 150})
  ]},
 "judge-refinement-loop": {
  alt: "A loop of four steps around a violin: run on dev, measure TPR/TNR, read disagreements, refine.",
  key: [["Loop", "refine on dev until aligned"]],
  draw: I => [
   I.text(300, 150, "🎻", {size: 40}),
   I.box(225, 20, 150, 46, "run on dev"), I.box(430, 125, 150, 46, "TPR / TNR", {accent: true}), I.box(225, 230, 150, 46, "read misses"), I.box(20, 125, 150, 46, "refine"),
   I.arrow(378, 50, 480, 120, {curve: [460, 50]}), I.arrow(480, 175, 378, 250, {curve: [460, 250]}), I.arrow(222, 250, 120, 175, {curve: [140, 250]}), I.arrow(120, 120, 222, 50, {curve: [140, 50]})
  ]},
 "corrected-success-rate": {
  alt: "A bathroom scale showing 80% with an arrow and minus sign leading to a corrected reading.",
  key: [["Scale reading", "raw judge rate"], ["Adjustment", "correction using TPR/TNR"], ["Second reading", "corrected estimate"]],
  draw: I => [
   I.box(60, 70, 170, 150, "judge says"), I.text(145, 160, "80%", {size: 30, weight: 700}),
   I.arrow(240, 145, 350, 145, {accent: true, label: "TPR, TNR", lx: 295, ly: 125}),
   I.box(360, 70, 180, 150, "true rate ≈", {accent: true}), I.text(450, 160, "θ̂", {size: 30, weight: 700}),
   I.tag(300, 262, "know the error, subtract it", {w: 220})
  ]},
 "bootstrap-ci": {
  alt: "A number line from 0.80 to 0.95 with a shaded interval from 0.83 to 0.87, a dot at 0.85, and a dashed SLO line at 0.90 outside the interval.",
  key: [["Shaded band", "95% confidence interval"], ["Dot", "corrected estimate"], ["Dashed line", "SLO target"]],
  draw: I => [
   `<path d="M60 170 H540" class="ar" fill="none"/>`,
   ...[0.80, 0.85, 0.90, 0.95].map((v, i) => I.text(60 + i * 160, 195, v.toFixed(2), {size: 13})),
   `<rect x="156" y="150" width="128" height="40" rx="8" class="f-sky" opacity="0.6"/>`, `<circle cx="220" cy="170" r="9" class="f-orange"/>`,
   `<path d="M380 100 V220" class="ar-o dash" fill="none"/>`, I.text(380, 88, "SLO 0.90", {size: 13, weight: 600}),
   I.tag(220, 120, "0.85 [0.83, 0.87]", {w: 150}), I.tag(300, 262, "range, not just a number", {w: 210})
  ]},
 "group-metrics": {
  alt: "A thali plate with five bowls; one starred as excellent, three ticked, and two bowls showing the same dal marked as repeats.",
  key: [["Star", "Pass@k"], ["Ticks", "precision@k"], ["Repeated dal", "low diversity"]],
  draw: I => [
   `<circle cx="300" cy="150" r="125" class="box"/>`,
   ...[[230, 90, "⭐"], [370, 90, "✓"], [400, 175, "✓"], [300, 225, "dal"], [200, 175, "dal"]].map(([x, y, t]) => [`<circle cx="${x}" cy="${y}" r="34" class="${t === "dal" ? "box-d" : "box-o"}"/>`, I.text(x, y, t, {size: 15, weight: 600})]),
   I.tag(520, 60, "Pass@k", {w: 80}), I.tag(520, 140, "precision", {w: 90}), I.tag(520, 220, "diversity?", {w: 100})
  ]},
 "evaluator-drift": {
  alt: "A wall clock slightly ahead of a phone showing the correct time, with a calendar marked 'check every Sunday'.",
  key: [["Clock running fast", "drifting judge"], ["Phone", "fresh human labels"], ["Calendar", "regular re-alignment"]],
  draw: I => [
   `<circle cx="160" cy="140" r="80" class="box"/>`, `<path d="M160 140 L160 85 M160 140 L205 160" class="thick" fill="none"/>`, I.text(160, 245, "judge: 10:07", {size: 14, weight: 600}),
   I.phone(360, 140, "10:00"), I.text(360, 230, "humans", {size: 13}),
   I.box(450, 80, 120, 110, "📅"), I.text(510, 150, "weekly", {size: 13, weight: 600}),
   I.tag(300, 275, "right once isn't right forever", {w: 240})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
