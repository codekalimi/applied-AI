window.TEACH = {
h1: "\"Where did your test set come from, and why should I believe it represents real users?\" Most eval results die on that question.",
lead: "I'd teach Lesson 7 as <b>a ladder from 'a few prompts I made up' to a living, representative, right-sized test set</b>. The two ideas that unlock it: the <b>operational profile</b> (does the mix match reality?) and <b>survey-sampling size</b> (how many do we actually need?).",
memo: {h4: "The questions to memorize", html: "Where do the cases <b>come from</b>?<br>Does the mix match the <b>operational profile</b>?<br>How many do we need for <b>±E at 95%</b>?", note: "Representative beats big."},
meters: ["Test-set realism", "Building effort"],
nextLabel: "Next step →",
chips: [["MADE", "Made-up prompts"], ["BENCH", "Public benchmark"], ["SCEN", "Scenarios"], ["SILVER", "Silver from history"], ["GOLD", "Expert-reviewed golden"], ["PROFILE", "Matches profile"], ["SIZE", "Right-sized"], ["LIVE", "Kept fresh"]],
ladder: [
 {name: "Made-up prompts", add: ["MADE"], q: 10, c: 4, complaint: "Everything passes. Users still complain.", why: "Cases reflect our imagination.", fix: "A few prompts from the team.", cost: "Minutes.", measure: "None."},
 {name: "Public benchmark", add: ["BENCH"], q: 18, c: 8, complaint: "Scores look official but don't match our users.", why: "Someone else's task; contamination.", fix: "Download a Hugging Face set.", cost: "Low.", measure: "Benchmark score."},
 {name: "Scenarios", add: ["SCEN"], q: 38, c: 18, complaint: "Intents, happy paths, edge cases, guardrails covered. Are they realistic?", why: "Still invented, but structured.", fix: "PRD → intents → scenarios → cases.", cost: "A day with SMEs.", measure: "Coverage of intents and guardrails."},
 {name: "Silver from history", add: ["SILVER"], q: 55, c: 26, complaint: "Real questions from LMS threads. Some extracted answers are wrong.", why: "LLM extraction unreviewed.", fix: "LLM extracts Q&A pairs from tickets/threads.", cost: "Hours.", measure: "Silver set size."},
 {name: "Expert-reviewed golden", add: ["GOLD"], q: 70, c: 34, complaint: "Trusted cases. But 80% are concept questions; real traffic is 40%.", why: "Mix doesn't match reality.", fix: "SMEs reject/refine/approve.", cost: "Expert hours.", measure: "Approval rate."},
 {name: "Matches profile", add: ["PROFILE"], q: 82, c: 38, complaint: "Mix now mirrors real usage. Is 400 cases overkill?", why: "Size unknown.", fix: "Stratify by real intent and persona shares.", cost: "Analysis of logs.", measure: "Distance from operational profile."},
 {name: "Right-sized", add: ["SIZE"], q: 90, c: 40, complaint: "Pilot says 120 cases give ±3% at 95%.", why: "Sized on evidence.", fix: "n ≈ (zσ/E)² from a 20-case pilot; tighten rubric to cut σ.", cost: "One pilot run.", measure: "Margin of error."},
 {name: "Kept fresh", add: ["LIVE"], q: 96, c: 46, complaint: "New user behaviours are added monthly.", why: "Where you land.", fix: "Add scenarios from production; retire stale ones.", cost: "Monthly review.", measure: "Age and drift of the set."}
],
principles: {h2: "Five rules for test sets", items: [
 ["No data? Scenarios. Data? Use it", "The cold-start question picks your source."],
 ["Silver isn't gold", "LLM-extracted cases need expert review before decisions."],
 ["Match the operational profile", "A test set that doesn't look like real usage predicts nothing."],
 ["Size like a survey", "Pilot → variance → n for your margin of error."],
 ["Test sets are living", "Behaviour shifts; refresh continuously."]
]},
extra: [{id: "sheet", nav: "Test-set sheet", part: "What each test case should record", h2: "Columns that make a test set reusable",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Input</h4><p>Message(s), user context, persona.</p></div><div class="card"><h4>Tags</h4><p>Intent, scenario type (happy/edge/guardrail), source (scenario/historical/synthetic), difficulty.</p></div><div class="card"><h4>Expectation</h4><p>Reference answer or pass criteria; which metrics apply.</p></div><div class="card good"><h4>Provenance</h4><p>Reviewer, review date, version: so you know what's silver and what's gold.</p></div></div>`}],
chooser: {h2: "Which test set should you build?", lead: "Tick what's true.", qs: [
 ["cold", "Brand-new product, no history", false], ["hist", "You have tickets, threads or logs from the existing workflow", true], ["sme", "Subject-matter experts can review cases", true], ["release", "The results will gate a release", false], ["reg", "Regulated domain (health, finance, education)", false]],
 rec: a => { const c = [], w = [];
  if (a.cold) { c.push("Scenario-based set"); w.push("PRD → intents → happy paths, edge cases, guardrails."); }
  if (a.hist) { c.push("Curated from history"); w.push("LLM-extract silver Q&A pairs from real threads."); if (a.sme) { c.push("Golden via SME review"); w.push("Reject, refine, approve."); } }
  if (a.release) { c.push("Check operational profile"); w.push("Release decisions need a representative mix; don't rely on synthetic alone."); }
  if (a.reg) { c.push("Governance risk scenarios"); w.push("Privacy, misinformation, bias, autonomy → contextualised test cases."); }
  c.push("Size from a pilot"); return {chips: c, why: w}; }},
calc: {h2: "How many test cases do you need?", lead: "Survey-sampling logic: n ≈ (z·σ / E)².", fields: [
 {id: "s", label: "Std deviation of pilot scores (0–1 scale)", min: 0.02, max: 0.5, step: 0.01, value: 0.17, fmt: v => v.toFixed(2)},
 {id: "e", label: "Margin of error ± (%)", min: 1, max: 10, step: 0.5, value: 3},
 {id: "z", label: "z for confidence (1.645 = 90%, 1.96 = 95%, 2.576 = 99%)", min: 1.645, max: 2.576, step: 0.001, value: 1.96, fmt: v => v.toFixed(3)}],
 compute: v => { const n = Math.ceil(Math.pow(v.z * v.s / (v.e / 100), 2)), n2 = Math.ceil(Math.pow(v.z * (v.s * 0.6) / (v.e / 100), 2));
  return {rows: [["Test cases needed", n / 1000, "o", n.toLocaleString()], ["If a clearer rubric cut σ by 40%", n2 / 1000, "", n2.toLocaleString()]],
   msg: `With σ = ${v.s.toFixed(2)}, ±${v.e}% and z = ${v.z.toFixed(2)}, you need about <b>${n.toLocaleString()}</b> cases. A clearer rubric that reduces spread by 40% would need only <b>${n2.toLocaleString()}</b>. Rubric quality is a cost lever.`}; }},
debug: {h2: "When a test set misleads", rows: [
 ["Everything passes offline, fails in production", "Unrepresentative mix", "Compare with the operational profile; stratify by real usage"],
 ["Benchmark score high, product poor", "Public set isn't your task", "Curate from your own data"],
 ["Golden set has wrong answers", "Silver promoted without review", "SME review; track provenance"],
 ["Synthetic cases all sound alike", "Generated without real grounding", "Seed with real examples; scenarios with personas"],
 ["Scores swing between runs", "Too few cases or high variance", "Pilot-based sizing; clearer rubric"],
 ["Compliance gaps found after launch", "No governance scenarios", "Risk scenarios from policies, contextualised"],
 ["Set stale after six months", "Behaviour drift", "Monthly additions from production"]]},
roles: [
 {own: ["Test-set generation pipelines", "Pilot-based sizing", "Provenance tracking"], ask: ["\"How did you build your eval dataset?\"", "\"How many test cases do you need?\""], build: ["A scenario + historical test set with sizing from a pilot"], deep: "Ladder, size calculator, debug table."},
 {own: ["Operational profile and coverage", "SME review process", "Governance scenarios"], ask: ["\"Does your test set represent real users?\"", "\"How would you test compliance?\""], build: ["A coverage report vs real usage and a governance scenario list"], deep: "Profile section, governance steps, chooser."},
 {own: ["PII redaction pipelines", "Storing and versioning test sets", "Access control on raw logs"], ask: ["\"How do you use production data safely for evals?\""], build: ["A redaction step before logs reach analysts"], deep: "Pre-processing section."}
],
beyond: {h2: "What I'd add to Lesson 7", items: [
 ["Stratified sizing", "Size per important segment, not just overall."],
 ["Must-pass slice", "A small set of critical cases with a 100% bar."],
 ["Dedup against prompts", "Make sure test cases aren't in your few-shot examples."],
 ["Difficulty tags", "Report results by easy/medium/hard to avoid averages hiding regressions."],
 ["Retire stale cases", "Remove cases that no longer match product behaviour or policy."]
]},
script: {h2: "45 minutes: \"Build the evaluation dataset for an AI tutor launching next term.\"", lead: "A data-design interview built on Lesson 7.", tl: [
 ["0–5", "Clarify", "Course, users, intents, risks (integrity, safety, privacy), data available."],
 ["5–15", "Sources", "Historical LMS threads → silver → TA review → golden; scenarios for new features; some synthetic."],
 ["15–22", "Scenarios", "Intents → happy paths, edge cases, guardrails; governance risks contextualised."],
 ["22–30", "Representativeness", "Operational profile from last term's traffic; stratify the mix."],
 ["30–38", "Size", "20-case pilot → σ → n for ±3% at 95%; tighten rubric to cut σ."],
 ["38–45", "Maintain", "PII redaction, versioning, monthly refresh from production."]],
 good: ["\"Curated from history, reviewed into gold.\"", "\"Scenarios for edge cases and guardrails.\"", "\"Matches the operational profile.\"", "\"Sized from a pilot.\"", "\"Refreshed as behaviour shifts.\""],
 bad: ["\"We'll generate 5,000 synthetic questions.\"", "Only a public benchmark.", "No expert review.", "\"We need thousands, so we can't start.\"", "A one-time dataset."]},
homework: {h2: "This week: build a representative test set", weeks: [
 ["Day 1 · Scenarios", "From a PRD, list 3 intents with happy paths, edge cases and guardrails."],
 ["Day 2 · Silver", "Extract 30 Q&A pairs from real threads or tickets with an LLM."],
 ["Day 3 · Gold", "Review: reject, refine, approve; record provenance."],
 ["Day 4 · Size", "Run a 20-case pilot; compute σ and n for ±5% at 95%."]],
 show: ["Scenario table.", "Silver vs golden counts.", "Your size calculation."],
 why: "\"Where did your eval data come from?\" is the follow-up to every metric you quote."},
drills: {h2: "Scenario questions: source, profile, size", practise: ["Name the source.", "Check the profile.", "Size it."], items: [
 ["Brand-new product, no users.", "Scenario-based test set from the PRD."],
 ["You have 3 years of support tickets.", "Curate silver Q&A pairs, then expert review to golden."],
 ["Synthetic tests pass, real users fail.", "Not representative of the operational profile."],
 ["Team says you need 10,000 cases.", "Pilot 20, compute σ, n ≈ (zσ/E)²; often ~100."],
 ["Scores vary a lot between cases.", "High σ: clarify the rubric; that also shrinks n."],
 ["Health insurer chatbot.", "Governance scenarios: PII/PHI, knowledge boundaries, injection; contextualise."],
 ["Engineers read raw student chats.", "Pre-process: redact sensitive content first."]]},
capstone: {h2: "Lesson 07 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Scenario set (intents, edge cases, guardrails).</li><li>Golden set from history.</li><li>Profile check.</li><li>Size from a pilot.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../08-Continuous-Human-Review/index.html">Lesson 08: continuous human review</a>.</p></div></div>`}
};
