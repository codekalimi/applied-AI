window.TEACH = {
h1: "\"Who decides what 'good' means for your AI product, and how do you know two reviewers would agree?\" Most teams have never asked.",
lead: "I'd teach Lesson 3 as <b>a ladder from one person's opinion to a trusted, shared definition of good</b>. The key idea: when reviewers disagree, the rubric is the problem, not the reviewers. Kappa tells you when the rubric is good enough to hand to a judge.",
memo: {h4: "The questions to memorize", html: "<b>Who</b> defines good here?<br>Would two experts <b>agree</b> on this label?<br>Is the disagreement a <b>rubric</b> problem?", note: "Fix the rubric, not the labels."},
meters: ["Label reliability", "Coordination effort"],
nextLabel: "Next step →",
chips: [["ME", "One engineer's opinion"], ["BD", "Benevolent dictator"], ["RUB", "Written rubric"], ["IND", "Independent labels"], ["KAP", "Measure kappa"], ["ALIGN", "Alignment sessions"], ["GOLD", "Gold set"], ["TEAM", "Cross-functional team"]],
ladder: [
 {name: "One engineer's opinion", add: ["ME"], q: 12, c: 5, complaint: "The engineer says it's fine. The sales lead says it loses customers.", why: "Wrong person defining good.", fix: "Engineer labels outputs.", cost: "Low.", measure: "None."},
 {name: "Benevolent dictator", add: ["BD"], q: 40, c: 12, complaint: "The head of leasing labels now. Labels are consistent, but only she can do it.", why: "Doesn't scale; criteria live in one head.", fix: "One principal domain expert defines ground truth.", cost: "Expert hours.", measure: "Labels per week."},
 {name: "Written rubric", add: ["RUB"], q: 52, c: 18, complaint: "Her rules are written down. New reviewers still read them differently.", why: "Rubric untested.", fix: "Criteria, pass/fail definitions, examples.", cost: "A few hours.", measure: "Criteria count."},
 {name: "Independent labels", add: ["IND"], q: 62, c: 26, complaint: "Three people labelled the same 40 traces. They disagree a lot.", why: "Ambiguity exposed (good!).", fix: "Shared set of 20–50 traces, no discussion.", cost: "Reviewer time.", measure: "Disagreement count."},
 {name: "Measure kappa", add: ["KAP"], q: 70, c: 30, complaint: "κ = 0.35 on 'helpful'. We know it's bad, by how much.", why: "Need to fix the rubric.", fix: "Cohen's kappa per criterion.", cost: "A spreadsheet.", measure: "κ per criterion."},
 {name: "Alignment sessions", add: ["ALIGN"], q: 82, c: 38, complaint: "We split 'helpful' into relevance and proactivity. κ = 0.68.", why: "Rubric refined.", fix: "Discuss disagreements → wording, examples, decision rules, splits.", cost: "1–2 meetings per round.", measure: "κ trend."},
 {name: "Gold set", add: ["GOLD"], q: 90, c: 42, complaint: "A consensus-labelled set to build and test judges on.", why: "Ready for automation.", fix: "Finalise rubric + gold labels.", cost: "Final pass.", measure: "Gold set size."},
 {name: "Cross-functional team", add: ["TEAM"], q: 95, c: 48, complaint: "PM, UX, data, experts and engineers each own their part.", why: "Where you land.", fix: "Clear roles and veto holders; scope from the PRD.", cost: "Process.", measure: "Decisions made from evals."}
],
principles: {h2: "Five rules for collaborative evaluation", items: [
 ["One expert if you can", "A benevolent dictator is fastest and most consistent."],
 ["Label independently first", "Discussion before labelling hides ambiguity."],
 ["Measure beyond chance", "Use Cohen's kappa, not percent agreement; aim ≥ 0.6."],
 ["Fix the rubric, not the labels", "Clarify wording, add examples and decision rules, split broad criteria."],
 ["Rubric before judge", "Don't automate a definition people can't agree on."]
]},
extra: [{id: "rubricdoc", nav: "Rubric template", part: "A rubric that people can agree on", h2: "What every criterion needs",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Name + one-line definition</h4><p>"Proactive: the agent moves the user toward booking a tour."</p></div><div class="card"><h4>Pass and fail definitions</h4><p>Pass: asks ≥1 question about the user's needs or offers a tour. Fail: neither.</p></div><div class="card"><h4>Examples</h4><p>2–3 passes, 2–3 fails, including borderline ones, with reasons.</p></div><div class="card good"><h4>Decision rules</h4><p>"If the user is clearly a current resident, proactivity doesn't apply: mark N/A."</p></div></div>`}],
chooser: {h2: "Benevolent dictator or annotation team?", lead: "Tick what's true.", qs: [
 ["small", "Small or medium company", true], ["expert", "One person clearly knows what good looks like", true], ["fuzzy", "Good is genuinely subjective (tone, creativity)", false], ["multi", "Several stakeholder groups with different needs", false], ["scale", "You need thousands of labels a week", false]],
 rec: a => { const c = [], w = [];
  if (a.expert && !a.multi) { c.push("Benevolent dictator"); w.push("One principal expert defines ground truth: fast and consistent."); }
  if (a.fuzzy || a.multi || !a.expert) { c.push("Annotation team + kappa"); w.push("Independent labels, measure κ, refine the rubric until ≥ 0.6."); }
  if (a.scale) { c.push("Rubric → LLM judge"); w.push("Once agreement is high, automate with a judge validated on gold labels."); }
  c.push("Written rubric with examples"); return {chips: c, why: w}; }},
calc: {h2: "Percent agreement vs kappa: why chance matters", lead: "Two annotators who each say PASS most of the time will agree often by luck.", fields: [
 {id: "pa", label: "Annotator A says PASS (%)", min: 50, max: 99, value: 90},
 {id: "pb", label: "Annotator B says PASS (%)", min: 50, max: 99, value: 88},
 {id: "po", label: "Observed agreement (%)", min: 50, max: 100, value: 88}],
 compute: v => { const a = v.pa / 100, b = v.pb / 100, pe = a * b + (1 - a) * (1 - b), po = v.po / 100, k = (po - pe) / (1 - pe);
  return {rows: [["Chance agreement Pe", pe, "", (pe * 100).toFixed(0) + "%"], ["Cohen's κ", Math.max(0, k), "o", k.toFixed(2)]],
   msg: `With A passing ${v.pa}% and B ${v.pb}%, they'd agree <b>${(pe * 100).toFixed(0)}%</b> by pure chance. Observed agreement of ${v.po}% gives <b>κ = ${k.toFixed(2)}</b>. ${k >= 0.6 ? "That's substantial." : "That looks impressive as a percentage but is weak once chance is removed: refine the rubric."}`}; }},
debug: {h2: "When labels can't be trusted", rows: [
 ["High percent agreement, low kappa", "Unbalanced labels; agreement by chance", "Report kappa; include more failing examples in the shared set"],
 ["Kappa stuck below 0.4", "Criterion too broad ('helpful')", "Split into sub-criteria; add decision rules"],
 ["Alignment meetings just relabel", "Arguing about cases, not rules", "Every disagreement must change the rubric or add an example"],
 ["Experts disagree on proactivity", "Unclear product stance", "Product owner decides how proactive the agent should be"],
 ["Judge built on fuzzy rubric performs badly", "Automated before agreement", "Get κ ≥ 0.6 first"],
 ["Multi-turn failure can't be reproduced", "Testing the wrong layer", "Single-turn check, then N−1 regeneration"],
 ["Off-topic misuse in production", "Scope only covered happy path", "Add out-of-scope scenarios and guardrails to the eval plan"]]},
roles: [
 {own: ["Annotation tooling", "Kappa and agreement reports", "Multi-turn reproduction scripts"], ask: ["\"How do you get reliable labels?\"", "\"What's Cohen's kappa?\"", "\"How do you debug a multi-turn failure?\""], build: ["An annotation app with independent labelling and a kappa report"], deep: "Kappa widget, multi-turn steps, debug table."},
 {own: ["Choosing the benevolent dictator", "Running alignment sessions", "Scoping from the PRD"], ask: ["\"Who should define quality for an AI product?\"", "\"How would you scope evals for a new feature?\"", "\"Who are the veto holders?\""], build: ["An eval plan mapped from a PRD with roles and release criteria"], deep: "Framework + scope, roles tabs, chooser."},
 {own: ["Storing labels and versions of rubrics", "Access control for reviewers", "Simulation environments"], ask: ["\"How would you version rubrics and labels?\"", "\"How do you simulate users for multi-turn tests?\""], build: ["A labels store keyed by trace ID and rubric version"], deep: "Methods tabs, debug table."}
],
beyond: {h2: "What I'd add to Lesson 3", items: [
 ["Fleiss' kappa or Krippendorff's alpha", "For three or more annotators."],
 ["Version the rubric", "Every label records which rubric version it used."],
 ["Calibration set for new reviewers", "New labellers must hit κ ≥ 0.6 against gold before labelling for real."],
 ["Track disagreement categories", "Which criteria cause most disagreement tells you where the rubric is weakest."],
 ["Pay for expert time explicitly", "Budget domain-expert hours as a line item."]
]},
script: {h2: "45 minutes: \"Our reviewers keep disagreeing about whether answers are 'good'. Fix it.\"", lead: "A process-design interview built on Lesson 3.", tl: [
 ["0–5", "Clarify", "Product, criteria in use, who reviews, how labels are used (judge training? release gates?)."],
 ["5–12", "Who decides", "Is there a principal domain expert? If yes, benevolent dictator; else a small team."],
 ["12–22", "Workflow", "Draft rubric with examples, 20–50 shared traces, independent labels."],
 ["22–30", "Measure", "Cohen's kappa per criterion (not percent agreement); target ≥ 0.6."],
 ["30–38", "Align", "Disagreements → clearer wording, examples, decision rules, split criteria; re-label; re-measure."],
 ["38–45", "Scale", "Gold set → LLM judge validated on it; calibration set for new reviewers; version rubrics."]],
 good: ["\"Label independently first.\"", "\"Kappa, because our labels are unbalanced.\"", "\"Alignment changes the rubric.\"", "\"Split 'helpful' into checkable parts.\"", "\"Only automate once agreement is high.\""],
 bad: ["Majority vote and move on.", "Percent agreement only.", "Training more reviewers on a fuzzy rubric.", "A 1–10 quality scale.", "Building the judge first."]},
homework: {h2: "This week: run a mini agreement study", weeks: [
 ["Day 1 · Rubric", "Write one subjective criterion for your bot with pass/fail definitions and examples."],
 ["Day 2 · Label", "You and a friend label the same 30 traces independently."],
 ["Day 3 · Kappa", "Compute percent agreement and Cohen's kappa."],
 ["Day 4 · Align", "Discuss disagreements, refine the rubric, label 20 new traces, re-measure."]],
 show: ["Rubric v1 and v2.", "Kappa before and after.", "One criterion you split."],
 why: "Showing that you measured label quality (and improved it) separates serious eval work from vibes."},
drills: {h2: "Scenario questions: who, agree, rubric", practise: ["Say who defines good.", "Say how you'd measure agreement.", "Say what changes in the rubric."], items: [
 ["Two reviewers agree 92% of the time.", "Check kappa: with mostly-pass labels, chance agreement may be ~85%."],
 ["κ = 0.3 for 'helpful'.", "Split into relevance and proactivity; add examples and decision rules."],
 ["Startup of 20 people building a legal assistant.", "Benevolent dictator: the senior lawyer defines good."],
 ["The bot forgets a preference by turn 6.", "Truncate to turn 5 context and regenerate many times to measure forgetting."],
 ["Wrong return policy at turn 4.", "Ask it in a single turn: if still wrong, it's retrieval/grounding."],
 ["Leadership thinks the PM should own all evals.", "Cross-functional: PM orchestrates, UX, data, SMEs and engineers each own parts."],
 ["Customer bot gave dangerous off-topic advice.", "Scope included only the happy path; add out-of-scope scenarios and guardrails."]]},
capstone: {h2: "Lesson 03 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>A rubric with definitions, examples, decision rules.</li><li>Independent labels from two people.</li><li>Kappa before/after alignment.</li><li>A gold set.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../04-Automated-Evaluators/index.html">Lesson 04: automated evaluators</a>, turning the rubric into code checks and LLM judges.</p></div></div>`}
};
