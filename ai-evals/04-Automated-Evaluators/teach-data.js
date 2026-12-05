window.TEACH = {
h1: "\"How would you build an LLM judge?\" The weak answer is a prompt. The strong answer is: narrow criterion, labelled data, a split, and two numbers.",
lead: "I'd teach Lesson 4 as <b>a ladder from 'ask GPT if it's good' to evaluators you can trust</b>. The first rung most people skip: is this even worth an evaluator, or should the prompt just say the rule? Then cheapest-first: code, then judge, then judge done properly.",
memo: {h4: "The questions to memorize", html: "Did the prompt even <b>say</b> the rule?<br>Can <b>code</b> check this?<br>Is the judge checking <b>one</b> thing, and was it <b>validated</b>?", note: "Cheapest evaluator that works, one criterion each."},
meters: ["Trust in the metric", "Engineering effort"],
nextLabel: "Next step →",
chips: [["ASK", "\"Is this good?\" judge"], ["SPEC", "Fix spec failures"], ["CODE", "Code checks"], ["NARROW", "One-criterion judges"], ["DEF", "Pass/fail definitions"], ["SHOTS", "Train-split examples"], ["SPLIT", "Dev tuning"], ["TEST", "Held-out test"]],
ladder: [
 {name: "\"Is this good?\" judge", add: ["ASK"], q: 10, c: 5, complaint: "GPT says 92% good. Users disagree.", why: "Vague criterion, no validation.", fix: "One generic judge prompt.", cost: "Minutes.", measure: "A number nobody trusts."},
 {name: "Fix spec failures", add: ["SPEC"], q: 25, c: 8, complaint: "Photo links now appear. Other failures remain.", why: "Only the obvious ones fixed.", fix: "Add missing rules to the prompt; no evaluator needed.", cost: "An hour.", measure: "Prevalence of fixed modes."},
 {name: "Code checks", add: ["CODE"], q: 42, c: 14, complaint: "Hallucinated tools caught instantly. Helpfulness still unmeasured.", why: "Subjective modes remain.", fix: "Whitelist, regex, JSON/SQL validity, structure checks.", cost: "A few functions.", measure: "Deterministic pass rates."},
 {name: "One-criterion judges", add: ["NARROW"], q: 55, c: 20, complaint: "A judge per mode. Verdicts still feel random.", why: "Definitions vague.", fix: "Split 'good' into one judge per failure mode, binary.", cost: "A prompt each.", measure: "Judge outputs per mode."},
 {name: "Pass/fail definitions", add: ["DEF"], q: 66, c: 24, complaint: "Clearer. But edge cases flip.", why: "No calibration examples.", fix: "Precise pass/fail definitions from open codes; JSON with reasoning first.", cost: "An hour.", measure: "Spot checks."},
 {name: "Train-split examples", add: ["SHOTS"], q: 75, c: 30, complaint: "Examples help. Are we fooling ourselves?", why: "No held-out measurement.", fix: "2–3 hard passes + 2–3 hard fails from a train split.", cost: "Labelling ~100 traces.", measure: "Labelled set size."},
 {name: "Dev tuning", add: ["SPLIT"], q: 86, c: 38, complaint: "TPR 0.91, TNR 0.88 on dev. Real accuracy?", why: "Dev was used to tune.", fix: "Measure TPR/TNR on dev; refine wording and examples.", cost: "3–4 rounds.", measure: "Dev TPR/TNR."},
 {name: "Held-out test", add: ["TEST"], q: 94, c: 42, complaint: "Test TPR 0.89, TNR 0.86: a judge we can trust (and correct, Lesson 5).", why: "Where you land.", fix: "Run once on untouched test labels.", cost: "One run.", measure: "Final TPR/TNR."}
],
principles: {h2: "Five rules for automated evaluators", items: [
 ["Fix the prompt before measuring", "Specification failures need an instruction, not an evaluator."],
 ["Code first", "If a function can check it, don't pay a judge."],
 ["One criterion per judge", "Narrow, binary, defined from your open codes."],
 ["Examples from train only", "Dev for tuning, test for the final number."],
 ["Two numbers", "Report TPR and TNR, never just 'accuracy'."]
]},
extra: [{id: "plan", nav: "Evaluator plan", part: "An evaluator plan per failure mode", h2: "One row per failure mode",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Failure mode</h4><p>Title + definition from axial coding.</p></div><div class="card"><h4>Type</h4><p>Specification (fix prompt) or generalization (evaluate).</p></div><div class="card"><h4>Evaluator</h4><p>Code (what function?) or judge (which criterion?). Online guardrail or offline only?</p></div><div class="card good"><h4>Validation</h4><p>Labels needed, split, target TPR/TNR, owner.</p></div></div>`}],
chooser: {h2: "Which evaluator for this failure mode?", lead: "Tick what's true.", qs: [
 ["missing", "The prompt never stated this rule", false], ["objective", "A clear rule could check it (format, keyword, allowed list)", true], ["subjective", "It needs judgement (helpful, tone, faithful)", false], ["online", "It must be blocked before users see it", false], ["broad", "It bundles several qualities", false]],
 rec: a => { const c = [], w = [];
  if (a.missing) { c.push("Edit the prompt first"); w.push("Specification failure: add the rule, then just track prevalence."); }
  if (a.objective) { c.push("Code-based evaluator"); w.push("Fast, cheap, deterministic, explainable."); if (a.online) { c.push("Run as guardrail"); w.push("Block or re-prompt in the critical path."); } }
  if (a.subjective) { c.push("LLM judge (binary)"); w.push("Four-part prompt; labelled data; train/dev/test."); }
  if (a.broad) { c.push("Split into several judges"); w.push("One criterion per judge keeps verdicts clear."); }
  return {chips: c, why: w}; }},
calc: {h2: "Is a judge worth it? Labelling once vs reviewing forever", lead: "A judge costs labelling time up front and a little per run; human review costs every time.", fields: [
 {id: "labels", label: "Traces you label to build the judge", min: 50, max: 400, step: 10, value: 100},
 {id: "sec", label: "Seconds per human label", min: 10, max: 180, step: 5, value: 45},
 {id: "runs", label: "Traces you need evaluated per month", min: 100, max: 100000, step: 100, value: 5000},
 {id: "cost", label: "Judge cost per trace ($)", min: 0.0005, max: 0.05, step: 0.0005, value: 0.002, fmt: v => "$" + v.toFixed(4)}],
 compute: v => { const build = v.labels * v.sec / 3600, human = v.runs * v.sec / 3600, judge = v.runs * v.cost;
  return {rows: [["Hours to build (labelling)", build, "", build.toFixed(1) + " h"], ["Human hours/month instead", human, "o", human.toFixed(0) + " h"], ["Judge cost/month", judge, "", "$" + judge.toFixed(2)]],
   msg: `About <b>${build.toFixed(1)} hours</b> of labelling builds a judge. Reviewing ${v.runs.toLocaleString()} traces a month by hand would take <b>${human.toFixed(0)} hours</b>; the judge costs about <b>$${judge.toFixed(2)}</b>. That's why a validated judge is "a one-time cost with an enormous payoff", provided you validated it.`}; }},
debug: {h2: "When automated evaluators mislead", rows: [
 ["Judge says 95% pass, users unhappy", "Misaligned metric or unvalidated judge", "Check judge against human labels; does the criterion match what users care about?"],
 ["Judge accuracy looks amazing", "Dev/test examples leaked into the prompt", "Few-shots from train only; re-measure on clean test"],
 ["Same trace, different verdicts", "LLM non-determinism", "Lower temperature; majority of several runs for key checks"],
 ["Judge verdicts hard to act on", "Several criteria in one judge", "Split into one judge per failure mode"],
 ["Judge flips on edge cases", "Missing hard examples / vague definitions", "Add borderline examples; sharpen definitions from open codes"],
 ["Scores changed with no code change", "Provider updated the judge model (evaluator drift)", "Pin model versions; re-validate periodically"],
 ["Built a judge for missing photo links", "It was a specification failure", "Fix the prompt; a code check is enough to track it"]]},
roles: [
 {own: ["Code evaluators and guardrails", "Judge prompts and labelled splits", "Eval runners"], ask: ["\"How do you build an LLM judge?\"", "\"How do you know your judge is right?\"", "\"When would you use code instead?\""], build: ["A judge with train/dev/test split and reported TPR/TNR"], deep: "Ladder, judge parts, debug table."},
 {own: ["Which failure modes get evaluators", "Release thresholds and SLOs", "Metric coverage"], ask: ["\"Which metrics would you track for this product?\"", "\"How do you set a launch bar?\""], build: ["A metric plan mapped to the taxonomy, with SLO-based gates"], deep: "Metric tabs, Tutor Bot plan, gates."},
 {own: ["Running judges at scale", "Model version pinning", "Cost tracking for evals"], ask: ["\"How do you run judges cheaply on all traffic?\"", "\"How do you handle judge model updates?\""], build: ["Batch judge runner with pinned models and cost dashboard"], deep: "Calculator, debug table."}
],
beyond: {h2: "What I'd add to Lesson 4", items: [
 ["Pin judge model versions", "And re-run the test set whenever you change them."],
 ["Log judge reasoning", "Disagreements are easy to diagnose when you can read why."],
 ["Cache judge calls", "Same output + same prompt version → reuse the verdict."],
 ["Guardrails need latency budgets", "An online check must be fast; prefer code there."],
 ["Treat the judge prompt as code", "Version it, review it, test it."]
]},
script: {h2: "45 minutes: \"Build an evaluator for 'the agent gives unhelpful answers'.\"", lead: "A hands-on eval interview built on Lesson 4.", tl: [
 ["0–5", "Clarify", "What 'unhelpful' looked like in traces; is it a missing instruction (spec) or a generalization failure?"],
 ["5–12", "Cheapest check", "Anything code can catch (empty reply, apology-only)? Do that first."],
 ["12–22", "Judge prompt", "One narrow criterion; pass/fail definitions from open codes; JSON reasoning → answer."],
 ["22–30", "Data", "Label 100–200 traces; split ~20/40/40; few-shots from train only."],
 ["30–38", "Validate", "Dev TPR/TNR; refine wording and examples 3–4 rounds; split the criterion if stuck; final test numbers."],
 ["38–45", "Use", "Run on new traces; correct the rate for judge error (Lesson 5); pin versions; monitor drift."]],
 good: ["\"First: is this a spec failure?\"", "\"Code if possible.\"", "\"One binary criterion per judge.\"", "\"Train/dev/test, no leakage.\"", "\"I report TPR and TNR.\""],
 bad: ["\"Rate helpfulness 1–10.\"", "One judge checking everything.", "Examples from the test set.", "Reporting raw judge pass rate as truth.", "Never comparing with humans."]},
homework: {h2: "This week: build and validate one judge", weeks: [
 ["Day 1 · Pick", "Choose one generalization failure from your taxonomy (e.g., dietary adherence)."],
 ["Day 2 · Label", "Label 100–150 traces pass/fail; split 20/40/40."],
 ["Day 3 · Prompt", "Write the four-part judge prompt with train examples; run on dev."],
 ["Day 4 · Refine", "Iterate to >85% TPR and TNR on dev; report test numbers once."]],
 show: ["Your judge prompt.", "Dev and test TPR/TNR.", "Two disagreements and what you changed."],
 why: "A validated judge with real TPR/TNR numbers is one of the most convincing things you can show in an Applied AI interview."},
drills: {h2: "Scenario questions: spec, code, judge", practise: ["Say if it's spec or generalization.", "Say if code can check it.", "Say how you'd validate."], items: [
 ["The bot never mentions the cancellation fee.", "Check the prompt: if it's not there, it's a spec failure; add it."],
 ["Agent calls a 'reschedule' tool that doesn't exist.", "Code check: tool whitelist, possibly online with re-prompt."],
 ["Your judge checks tone, accuracy and format at once.", "Split into three judges."],
 ["Judge accuracy is 98% on the examples in its prompt.", "Leakage: measure on held-out test."],
 ["Judge verdicts change between runs.", "Lower temperature, majority vote for key checks, pin model."],
 ["Leadership asks if 0.87 is good enough to ship.", "Tie it to an SLO on a representative test set."],
 ["Output must be valid JSON with three fields.", "Code: parse + schema validation (Pydantic/Zod)."]]},
capstone: {h2: "Lesson 04 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Evaluator plan per failure mode.</li><li>At least one code check.</li><li>One four-part judge.</li><li>Labelled data split train/dev/test.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../05-Aligning-LLM-Judges/index.html">Lesson 05: aligning the judge and correcting its numbers</a>.</p></div></div>`}
};
