window.TEACH = {
h1: "\"What are the top failure modes of your AI feature, and how often does each happen?\" If you can answer that with numbers from real traces, you've done error analysis.",
lead: "I'd teach Lesson 2 as <b>a process ladder</b>: from \"we look at a few outputs when someone complains\" to a repeatable routine that turns 100 traces into a ranked list of failure modes. Each rung fixes what's wrong with the last. The live NurtureBoss grading is the case study.",
memo: {h4: "The questions to memorize", html: "Is my data <b>representative</b>?<br>What's the <b>first</b> thing that went wrong?<br>Have I reached <b>saturation</b>?", note: "Read first, categorise second, count third."},
meters: ["Insight into failures", "Reviewer hours"],
nextLabel: "Next step →",
chips: [["ANEC", "Anecdotes"], ["SAMPLE", "Random sample"], ["DIMS", "Dimension tuples"], ["OPEN", "Open coding"], ["AXIAL", "Axial coding"], ["LABEL", "Re-label 0/1"], ["SAT", "Saturation"], ["UI", "Review tool"]],
ladder: [
 {name: "Anecdotes", add: ["ANEC"], q: 8, c: 4, complaint: "We fix whatever the loudest complaint was this week.", why: "No systematic look at data.", fix: "React to complaints.", cost: "Free.", measure: "None."},
 {name: "Random sample", add: ["SAMPLE"], q: 22, c: 10, complaint: "We read 20 traces. They're all the easy path.", why: "Too few, not diverse.", fix: "Pull a sample of logs to read.", cost: "An hour.", measure: "Traces read."},
 {name: "Dimension tuples", add: ["DIMS"], q: 38, c: 18, complaint: "Queries now cover intents, personas and hard cases. But what do we write down?", why: "No method for notes.", fix: "≥3 dimensions → tuples → natural queries (or filter production by negative signals).", cost: "Half a day.", measure: "Coverage of each dimension value."},
 {name: "Open coding", add: ["OPEN"], q: 55, c: 30, complaint: "We have 100 specific notes. It's a wall of text.", why: "Not organised.", fix: "Note the first upstream failure in plain words per trace.", cost: "2–4 focused hours.", measure: "Notes per trace."},
 {name: "Axial coding", add: ["AXIAL"], q: 70, c: 36, complaint: "We have 6 named failure modes. Which matter most?", why: "Not counted.", fix: "Cluster notes (LLM may suggest) into titled, defined modes.", cost: "An hour.", measure: "Number of modes, MECE check."},
 {name: "Re-label 0/1", add: ["LABEL"], q: 82, c: 42, complaint: "Reschedule bugs are 22% of traces, handoffs 15%. Is the list complete?", why: "Unknown coverage.", fix: "Second pass: 0/1 per mode per trace.", cost: "An hour.", measure: "Prevalence per mode."},
 {name: "Saturation", add: ["SAT"], q: 90, c: 50, complaint: "New traces show nothing new. Reviewing is slow though.", why: "Tools slow us down.", fix: "Keep reading until no new modes appear.", cost: "More traces.", measure: "New modes per 20 traces → 0."},
 {name: "Review tool", add: ["UI"], q: 95, c: 46, complaint: "A custom review screen makes the next round twice as fast.", why: "Where you land.", fix: "Vibe-code a viewer: trace, notes, pass/fail, shortcuts.", cost: "An afternoon.", measure: "Traces per hour."}
],
principles: {h2: "Five rules for error analysis", items: [
 ["Representative data first", "Production traffic, or synthetic queries from real dimensions. Never 'LLM, give me queries'."],
 ["First upstream failure", "Note where it first went wrong, then move on."],
 ["Observe, don't diagnose", "Root causes come after the taxonomy, not during reading."],
 ["Binary per failure mode", "Pass/fail beats 1–5 scales at this stage."],
 ["The expert reads", "Domain experts grade; LLMs may help cluster, never decide."]
]},
extra: [{id: "template", nav: "Spreadsheet", part: "The error-analysis sheet", h2: "One sheet carries you from raw traces to prevalence",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Columns</h4><p>Trace_ID · User_Query · Trace summary · Open code · one 0/1 column per failure mode.</p></div><div class="card"><h4>Rows</h4><p>~100 traces, sampled across dimensions or negative signals.</p></div><div class="card"><h4>Taxonomy tab</h4><p>Title · one-sentence definition · 1–2 example trace IDs.</p></div><div class="card good"><h4>Output</h4><p>Column sums = rough prevalence. The top 2–3 become your first evaluators.</p></div></div>`}],
chooser: {h2: "How should you get your traces?", lead: "Tick what's true.", qs: [
 ["prod", "Your product is live with real users", false], ["hist", "You're replacing a manual workflow with history (tickets, emails, transcripts)", false], ["signals", "You log thumbs-down, regenerations or long sessions", false], ["used", "You've personally used the product 50+ times", false]],
 rec: a => { const c = [], w = [];
  if (a.prod) { c.push("Sample production traces"); w.push("Real users are messier than anything you'd invent."); if (a.signals) { c.push("Filter by negative signals"); w.push("Start where users showed friction."); } }
  else if (a.hist) { c.push("Historical backtesting"); w.push("Turn real past cases into inputs; keep human answers as ground truth."); }
  else { c.push("Synthetic queries from dimensions"); w.push("Cold start: dimensions → tuples → natural queries, reviewed."); }
  if (!a.used) { c.push("Use it yourself first"); w.push("You need hypotheses to pick good dimensions."); }
  c.push("~100 traces, open code"); return {chips: c, why: w}; }},
calc: {h2: "How much time does error analysis take?", lead: "Plan the session before you start.", fields: [
 {id: "n", label: "Traces to review", min: 20, max: 300, step: 10, value: 100},
 {id: "s", label: "Seconds per trace (reading + note)", min: 15, max: 300, step: 5, value: 60},
 {id: "r", label: "Reviewers splitting the work", min: 1, max: 5, value: 1}],
 compute: v => { const h = v.n * v.s / 3600 / v.r, relabel = v.n * 15 / 3600 / v.r;
  return {rows: [["Open coding (hours)", h, "", h.toFixed(1) + " h"], ["Re-label pass (hours)", relabel, "o", relabel.toFixed(1) + " h"]],
   msg: `${v.n} traces at ${v.s}s each is about <b>${h.toFixed(1)} hours</b> of open coding${v.r > 1 ? " per reviewer" : ""}, plus <b>${relabel.toFixed(1)} h</b> for the 0/1 re-label pass. That's often the highest-value few hours in the whole project. If several people review, calibrate on 10 shared traces first (Lesson 3).`}; }},
debug: {h2: "When error analysis isn't working", rows: [
 ["Every trace looks fine", "Easy, generic queries", "Use dimensions with hard scenarios; read negative-signal sessions"],
 ["Notes are vague ('bad answer')", "No guidance for notes", "Write specific, observable notes; examples of good codes"],
 ["Too many categories (30+)", "Not merged", "Merge overlaps; keep a long-tail 'other'"],
 ["Categories overlap", "Not MECE", "Sharpen definitions; split or merge"],
 ["Stopped after 20 traces", "Fatigue mistaken for saturation", "Aim for ~100; track new modes per batch"],
 ["Notes are all root causes", "Diagnosing too early", "Observe first; diagnose after the taxonomy"],
 ["Engineers can't tell right from wrong", "Missing domain expertise", "Bring in experts for open coding"]]},
roles: [
 {own: ["Trace logging and export", "Synthetic data pipelines", "Error-analysis notebooks"], ask: ["\"How do you find what's failing in an LLM app?\"", "\"How do you generate test queries?\"", "\"What's open coding?\""], build: ["A trace viewer + 100-trace error analysis with a taxonomy"], deep: "Ladder, dimension steps, debug table."},
 {own: ["Owning the taxonomy", "Prioritising failure modes", "Bringing in domain experts"], ask: ["\"How do you decide what to fix first?\"", "\"Who should review AI outputs?\""], build: ["A failure-mode table with prevalence and business impact"], deep: "Taxonomy tabs, principles, Tutor Bot case."},
 {own: ["Trace storage and sampling", "Review tooling", "PII handling in traces"], ask: ["\"How do you sample traces from millions of sessions?\"", "\"How do you store traces for review safely?\""], build: ["A sampler that filters by negative signals and anonymises"], deep: "Bootstrap tabs, calculator."}
],
beyond: {h2: "What I'd add to Lesson 2", items: [
 ["Stratified sampling", "Sample production traces across intents, personas and signals, not uniformly."],
 ["Track new modes per batch", "Plot new failure modes per 20 traces; saturation is when it flattens."],
 ["Severity next to frequency", "A rare safety failure can outrank a common formatting one."],
 ["Keep the 'why' column", "After the taxonomy, add a suspected cause per mode: prompt, retrieval, tool, model."],
 ["Anonymise before review", "Traces contain personal data; strip it before sharing."]
]},
script: {h2: "45 minutes: \"Users say our support agent is 'unreliable'. Find out why.\"", lead: "A debugging/eval interview built on Lesson 2.", tl: [
 ["0–5", "Clarify", "What the agent does, tools, channels, what 'unreliable' means to users, logs available."],
 ["5–12", "Data", "Sample ~100 traces: stratify by intent and negative signals; if no logs, backtest tickets or build dimension tuples."],
 ["12–22", "Open coding", "Read system prompt; per trace note the first upstream failure; observe, don't diagnose."],
 ["22–30", "Axial coding", "Cluster into 4–8 MECE modes with titles, definitions, examples; LLM-assisted, human-decided."],
 ["30–38", "Count and rank", "0/1 labels → prevalence; weigh by severity; pick top modes."],
 ["38–45", "Next", "Evaluators per top mode, simplest fixes, re-run analysis after changes."]],
 good: ["\"I'd read about 100 traces myself before building any metric.\"", "\"I note the first upstream failure.\"", "\"Binary pass/fail per failure mode.\"", "\"I stop at saturation, not when I'm bored.\"", "\"Experts grade; LLMs only help cluster.\""],
 bad: ["Starting with a generic metrics list.", "Asking an LLM to grade everything.", "1–5 helpfulness scores.", "Reading 10 traces.", "Root-causing every trace while reading."]},
homework: {h2: "This week: error analysis on your own bot", weeks: [
 ["Day 1 · Dimensions", "Pick 3–4 dimensions with 3+ values each; generate 20 tuples; review."],
 ["Day 2 · Queries", "Turn tuples into natural queries (separate prompt); run your bot; save traces."],
 ["Day 3 · Open code", "Write one note per trace on the first failure."],
 ["Day 4 · Axial code", "Cluster into 3–6 modes with title, definition, examples; re-label 0/1."]],
 show: ["Your dimension table.", "Your taxonomy.", "Prevalence per failure mode."],
 why: "\"Walk me through how you found what was broken\" is a favourite interview question. A real taxonomy with counts is the strongest answer."},
drills: {h2: "Scenario questions: data, first failure, saturation", practise: ["Say where traces come from.", "Say what you'd note.", "Say when you'd stop."], items: [
 ["You have no production data.", "Synthetic queries from dimension tuples, or backtest historical tickets."],
 ["Your synthetic queries all look the same.", "Generate tuples first, then one query per tuple in a separate call."],
 ["A trace fails at turn 2 and again at turn 9.", "Note turn 2 (first upstream failure) and move on."],
 ["Your teammate proposes a 1–5 helpfulness score.", "Binary pass/fail per failure mode; scales later if ever."],
 ["After 30 traces you see nothing new.", "Probably fatigue; continue toward ~100 and track new modes per batch."],
 ["The agent books a second tour instead of moving the first.", "Scheduling failure; trace shows no reschedule tool: product gap."],
 ["An LLM clustered your notes into 12 categories.", "Review: merge overlaps, sharpen definitions, make it MECE yourself."]]},
capstone: {h2: "Lesson 02 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>100 traces from dimension tuples or production.</li><li>Open codes on each.</li><li>A taxonomy of 3–8 modes with definitions.</li><li>Prevalence table.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../03-Collaborative-Evaluation-and-Roles/index.html">Lesson 03: collaborative evaluation and roles</a>, when more than one person labels.</p></div></div>`}
};
