window.TEACH = {
h1: "\"How do you know your AI feature works?\" is the question behind every eval interview. The weak answer names a tool. The strong answer describes a loop.",
lead: "I'd teach Lesson 1 as <b>the maturity ladder of an AI team</b>, from \"it looked fine when I tried it\" to a team that reads traces, counts failure modes, and only then improves. Each rung fixes the complaint of the one below. The Three Gulfs explain <i>why</i> each rung is needed.",
memo: {h4: "The questions to memorize", html: "What does <b>good</b> mean for <i>this</i> product?<br>How would I <b>check</b> each rule?<br>Have I <b>read the traces</b> before measuring?", note: "If you can't say what good means, no tool can measure it."},
meters: ["Confidence in quality", "Team effort"],
nextLabel: "Next maturity step →",
chips: [["VIBE", "Vibe checks"], ["SPEC", "Specifications"], ["BENCH", "Product test set"], ["READ", "Read traces"], ["MODES", "Failure modes"], ["COUNT", "Automated counting"], ["FIX", "Targeted fixes"], ["LOOP", "Ongoing loop"]],
ladder: [
 {name: "Vibe checks", add: ["VIBE"], q: 10, c: 5, complaint: "It looked great in the demo. Users say it ignores allergies.", why: "Nobody defined good or looked at real use.", fix: "Try a few prompts by hand.", cost: "Free.", measure: "None."},
 {name: "Specifications", add: ["SPEC"], q: 25, c: 10, complaint: "The prompt now says what to always and never do. Is it actually followed?", why: "Rules exist but nothing checks them.", fix: "Write always/never rules, agency and output format in the prompt.", cost: "An afternoon of careful writing.", measure: "Each rule has a 'how would I check this?'."},
 {name: "Product test set", add: ["BENCH"], q: 38, c: 18, complaint: "We rerun 30 queries after each change. Real users still break it in new ways.", why: "The test set came from our heads, not real traffic.", fix: "A fixed set of realistic queries scored the same way every time.", cost: "A day to build.", measure: "Pass rate per version."},
 {name: "Read traces", add: ["READ"], q: 55, c: 28, complaint: "We see how users really talk. But it's a pile of notes.", why: "Observations aren't organised.", fix: "Product owner reads 100+ real traces and writes notes on each.", cost: "Hours of focused reading.", measure: "Notes per trace."},
 {name: "Failure modes", add: ["MODES"], q: 68, c: 34, complaint: "We have five named failure modes. Which is most common?", why: "Qualitative only.", fix: "Group notes into a taxonomy of failure modes.", cost: "An hour of grouping.", measure: "Number of distinct modes; saturation."},
 {name: "Automated counting", add: ["COUNT"], q: 80, c: 44, complaint: "We know 'ignored dietary constraint' is 18% of traces. Can we fix it?", why: "Measured, not yet improved.", fix: "Code checks and aligned LLM judges per failure mode.", cost: "Building and validating evaluators.", measure: "Prevalence of each mode."},
 {name: "Targeted fixes", add: ["FIX"], q: 90, c: 50, complaint: "The fix dropped it to 4% and nothing else got worse.", why: "Simplest fix first, re-measured.", fix: "Prompt fix → retrieval → decomposition → fine-tune, in that order.", cost: "Per fix.", measure: "Before/after prevalence."},
 {name: "Ongoing loop", add: ["LOOP"], q: 96, c: 56, complaint: "New features and models bring new failures, and we catch them first.", why: "Where you land.", fix: "Run analyze → measure → improve continuously.", cost: "A weekly habit.", measure: "Time from new failure to fix."}
],
principles: {h2: "Five rules from Lesson 1", items: [
 ["Evaluate the product, not the model", "Leaderboards measure someone else's task. Your eval measures your prompt, data, tools and users together."],
 ["Define good before measuring it", "Start from what makes users unhappy; write always/never specifications."],
 ["Every rule needs a check", "Ask 'how would I check this?'. Code, judge or human: decide now."],
 ["Analyze before you measure, measure before you improve", "Skipping ahead is the most common and most expensive mistake."],
 ["The product owner reads the data", "Don't outsource annotation to people who don't know what good looks like."]
]},
extra: [{id: "buyin", nav: "Getting buy-in", part: "Selling evals to stakeholders", h2: "What to say when someone asks why we need evals at all",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>"The model is #1 on the leaderboard"</h4><p>Leaderboards disagree, can be contaminated, and test generic tasks. Our product is a system; we have to test the system.</p></div><div class="card"><h4>"Users will tell us if it's broken"</h4><p>Most users leave silently. And we'd learn what is broken, not why, so we'd play whack-a-mole.</p></div><div class="card"><h4>"Can't we just buy a tool?"</h4><p>Tools scale a process; they don't decide what good means. And who checks the tool's judge?</p></div><div class="card good"><h4>"Do we have to?"</h4><p>Often yes: regulated domains and enterprise buyers increasingly require evaluation evidence.</p></div></div>`}],
chooser: {h2: "Where should your team start?", lead: "Tick what's true today.", qs: [
 ["prompt", "Your prompt has explicit always/never rules", false], ["traffic", "You have real user traffic or realistic logs", true], ["read", "Someone who owns the product has read 50+ traces", false], ["modes", "You have named failure modes", false], ["judge", "You use an LLM judge you haven't checked against humans", false]],
 rec: a => { const c = [], w = [];
  if (!a.prompt) { c.push("Write specifications"); w.push("Gulf of specification first: always/never rules, agency, output format."); }
  if (a.traffic && !a.read) { c.push("Error analysis"); w.push("You have data nobody has read: that's the cheapest insight available."); }
  if (!a.traffic) { c.push("Realistic test queries"); w.push("No traffic yet: write varied queries (and later, synthetic ones) to read outputs on."); }
  if (a.read && !a.modes) { c.push("Group notes into failure modes"); w.push("Turn observations into a taxonomy before measuring."); }
  if (a.modes) { c.push("Automated evaluators per mode"); w.push("Now count each mode at scale."); }
  if (a.judge) { c.push("Validate your judge"); w.push("An unchecked judge can be confidently wrong; compare with human labels."); }
  return {chips: c, why: w}; }},
calc: {h2: "Why one 'good' step isn't enough: compounding errors", lead: "Each step in an AI product succeeds with some probability. The whole chain succeeds only if every step does.", fields: [
 {id: "s", label: "Steps in the pipeline (LLM calls, retrieval, tools, agents)", min: 1, max: 15, value: 4},
 {id: "p", label: "Success rate per step (%)", min: 70, max: 99.9, step: 0.1, value: 95, fmt: v => v.toFixed(1) + "%"},
 {id: "u", label: "Requests per day", min: 100, max: 100000, step: 100, value: 5000}],
 compute: v => { const ok = Math.pow(v.p / 100, v.s), bad = Math.round(v.u * (1 - ok));
  return {rows: [["Whole-chain success", ok, "", (ok * 100).toFixed(1) + "%"], ["Failed requests per day", 1 - ok, "o", bad.toLocaleString()]],
   msg: `${v.s} steps at ${v.p.toFixed(1)}% each give <b>${(ok * 100).toFixed(1)}%</b> end-to-end success, about <b>${bad.toLocaleString()} failed requests a day</b>. Testing the model alone would never show this. You need to evaluate the product end to end and per step.`}; }},
debug: {h2: "Symptoms of a team without a real eval process", rows: [
 ["Every release fixes one thing and breaks another", "No fixed test set; whack-a-mole", "Build a test set and failure-mode evaluators; run them on every change"],
 ["Metric is up, users are unhappy", "Metric not validated against real data (edit-distance story)", "Read traces; check the metric agrees with human judgement"],
 ["Bot behaves differently on similar requests", "Ambiguous prompt (Gulf of specification)", "Explicit rules, agency and output format"],
 ["Perfect on test prompts, fails in production", "Illusion of generalization", "Test on real, varied traffic; error analysis"],
 ["Team argues whether a change helped", "No measurement", "Count failure modes before and after"],
 ["Jumped to fine-tuning, little gain", "Premature improvement", "Analyze first; try prompt and retrieval fixes"],
 ["Vendor dashboard says 0.9 'helpfulness'", "Unvalidated pre-built judge", "Define your own criteria; check judge against human labels"]]},
roles: [
 {own: ["Prompts and specifications", "Traces and test sets", "Automated evaluators"], ask: ["\"How do you evaluate an LLM feature?\"", "\"Why not just use benchmarks?\"", "\"Walk me through your eval lifecycle.\""], build: ["A small app with a spec'd prompt, a test set and one evaluator per failure mode"], deep: "Ladder, lifecycle, compounding calculator."},
 {own: ["Eval strategy and buy-in", "Build vs buy for eval tooling", "Compliance evidence"], ask: ["\"How would you convince leadership to fund evals?\"", "\"When would you buy an eval platform?\"", "\"How do evals fit into the release process?\""], build: ["An eval playbook: what to evaluate, who reviews, when to buy tools"], deep: "Buy-in section, vendor tabs, principles."},
 {own: ["Tracing and logging infrastructure", "Eval pipelines in CI", "Data retention for traces"], ask: ["\"How would you capture traces for a multi-agent system?\"", "\"How do you run evals on every deploy?\""], build: ["Trace logging with IDs across steps, exported to a review tool"], deep: "Debug table, vendor tracing notes."}
],
beyond: {h2: "What I'd add to Lesson 1", items: [
 ["Cost and latency are quality too", "Put them in the definition of good from day one."],
 ["Write the spec as a table", "Rule · type (always/never) · how to check (code/judge/human) · owner."],
 ["Log traces from day one", "You can't do error analysis on data you didn't keep."],
 ["Separate offline and online evals early", "Test sets before release; user signals after."],
 ["Version prompts like code", "Every eval result should name the prompt version it ran on."]
]},
script: {h2: "45 minutes: \"Our team shipped an LLM feature. How would you set up evaluation?\"", lead: "A common opening question for Applied AI roles.", tl: [
 ["0–5", "Clarify", "What the feature does, who uses it, what failure costs (annoying vs harmful), traffic volume, current process."],
 ["5–12", "Define good", "User unhappiness → specifications (always/never), agency, output format. For each rule: how to check."],
 ["12–22", "Analyze", "Sample 100 traces, product owner annotates, group into failure modes, stop at saturation."],
 ["22–32", "Measure", "Code checks for objective rules, LLM judges for subjective ones, validated on human labels with a held-out set."],
 ["32–40", "Improve", "Fix most common/harmful mode first with the simplest fix; re-measure; watch for regressions."],
 ["40–45", "Operate", "Run evals on every change, monitor production, feed new failures back. Tools only once the process exists."]],
 good: ["\"I'd evaluate the product end to end, not just the model.\"", "\"First I'd read real traces and name the failure modes.\"", "\"Every spec gets a check: code, judge or human.\"", "\"I'd validate any LLM judge against human labels.\"", "\"Simplest fix first, then re-measure.\""],
 bad: ["\"We'd pick the top model on the leaderboard.\"", "Naming a vendor tool as the whole answer.", "Generic metrics (BLEU, 'helpfulness') with no link to failures.", "Jumping to fine-tuning.", "No plan for real user data."]},
homework: {h2: "This week: write a prompt that already knows what good means", weeks: [
 ["Day 1 · Unhappy users", "List 10 ways a user could be unhappy with an AI feature you use or build."],
 ["Day 2 · Specs", "Turn them into always/never rules; write 'how would I check this?' next to each."],
 ["Day 3 · Prompt", "Write a system prompt with all seven parts; decide agency explicitly."],
 ["Day 4 · Try it", "Run 20 varied queries (some weird ones); note which rules break."]],
 show: ["Your spec table with checks.", "Your prompt.", "Three surprising failures from Day 4."],
 why: "Interviewers want to hear that you define quality before you measure it. A spec table with checks is concrete proof."},
drills: {h2: "Scenario questions: define, check, loop", practise: ["Say what good means.", "Say how you'd check it.", "Place it in the lifecycle."], items: [
 ["Your manager says the model is #1 on a leaderboard, so evals aren't needed.", "Leaderboards disagree, can be contaminated and don't test our system; we test the product."],
 ["Users complain but your one metric improved.", "Validate the metric on real traces (edit-distance story); read data before trusting numbers."],
 ["The bot works on your test prompts but fails in production.", "Gulf of generalization: test on real varied traffic, error analysis."],
 ["The bot answers 'easy recipe' differently each time.", "Gulf of specification: define 'easy' in the prompt."],
 ["Team wants to fine-tune immediately.", "Premature improvement: analyze and measure first, try prompt/retrieval fixes."],
 ["Leadership asks whether to buy an eval platform.", "Only when scaling; write the playbook first; check its judges."],
 ["A three-agent pipeline where each agent is 90% right.", "End to end ≈ 73%: evaluate per step and end to end."]]},
capstone: {h2: "Lesson 01 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>A spec table (rule, always/never, how to check).</li><li>A seven-part system prompt with explicit agency.</li><li>20 varied test queries and their outputs saved as traces.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../02-Error-Analysis/index.html">Lesson 02: error analysis</a>, reading those traces properly.</p></div></div>`}
};
