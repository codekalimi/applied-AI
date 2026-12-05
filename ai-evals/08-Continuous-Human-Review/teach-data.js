window.TEACH = {
h1: "\"How does your team keep looking at real outputs after launch?\" The honest answer at most companies: they don't, because it's painful. Fix the pain and the habit follows.",
lead: "I'd teach this lesson as <b>a ladder from 'export to a spreadsheet once a quarter' to a review habit wired into engineering</b>. The surprising part for engineers: the biggest win is a boring internal web app.",
memo: {h4: "The questions to memorize", html: "How many traces can a reviewer do <b>per hour</b>?<br>Which traces <b>deserve</b> human eyes?<br>Where do labels <b>go</b> afterwards?", note: "Fast review → more review → better product."},
meters: ["Review throughput", "Tooling effort"],
nextLabel: "Next step →",
chips: [["SHEET", "Spreadsheet export"], ["VIEWER", "Vendor log viewer"], ["APP", "Custom review app"], ["KEYS", "Hotkeys + tags"], ["SAMPLE", "Smart sampling"], ["CLUSTER", "Clusters + search"], ["DRIFT", "Editable criteria"], ["LOOP", "Wired into CI/judges"]],
ladder: [
 {name: "Spreadsheet export", add: ["SHEET"], q: 10, c: 4, complaint: "Reviewed 15 traces, gave up. Rows are unreadable.", why: "Traces don't fit in cells.", fix: "Export logs to Google Sheets.", cost: "Free.", measure: "~20 traces/hour."},
 {name: "Vendor log viewer", add: ["VIEWER"], q: 25, c: 8, complaint: "Easier to read, but labelling is slow and generic.", why: "Not tailored to your data.", fix: "Read traces in Braintrust/Phoenix/LangSmith.", cost: "Subscription.", measure: "~40 traces/hour."},
 {name: "Custom review app", add: ["APP"], q: 50, c: 16, complaint: "Emails look like emails. Labelling still needs the mouse.", why: "No flow.", fix: "Vibe-code a single-trace view in native form, reading/writing via the vendor API.", cost: "An afternoon.", measure: "~100 traces/hour."},
 {name: "Hotkeys + tags", add: ["KEYS"], q: 66, c: 20, complaint: "200 traces an hour. But we read random easy ones.", why: "Attention not targeted.", fix: "Failure-mode buttons, hotkeys, defer, collapsed system prompt.", cost: "A few hours.", measure: "200+ traces/hour."},
 {name: "Smart sampling", add: ["SAMPLE"], q: 78, c: 26, complaint: "We now see judge disagreements and failures first.", why: "Still one trace at a time.", fix: "Random + uncertainty + failure-driven batches.", cost: "Sampling job.", measure: "New failure modes found per hour."},
 {name: "Clusters + search", add: ["CLUSTER"], q: 86, c: 32, complaint: "Found a systematic issue in the 'investor' persona.", why: "Patterns visible.", fix: "Metadata and semantic clustering, keyword/semantic search.", cost: "Embeddings + UI.", measure: "Systematic issues found."},
 {name: "Editable criteria", add: ["DRIFT"], q: 91, c: 36, complaint: "We refine definitions and relabel easily.", why: "Criteria drift handled.", fix: "Create tags on the fly; edit past labels.", cost: "Small.", measure: "Label consistency over time."},
 {name: "Wired into CI/judges", add: ["LOOP"], q: 96, c: 42, complaint: "One click adds a trace to the golden set; judge disagreements show on a dashboard.", why: "Where you land.", fix: "Scheduled batches, urgent routing, add-to-golden, file-bug buttons.", cost: "Integration work.", measure: "Weekly review volume; time to fix."}
],
principles: {h2: "Five rules for human review systems", items: [
 ["Build, don't just buy", "Vendor UIs are a starting point; your data deserves a tailored view."],
 ["Native form, one trace at a time", "Show outputs as users see them; hide the noise."],
 ["Recognition over recall", "Failure-mode buttons, not memory."],
 ["Random first, clever later", "Learn failure modes before optimising sampling."],
 ["Every label goes somewhere", "Golden set, judge monitoring, or the backlog."]
]},
extra: [{id: "spec", nav: "App spec", part: "A one-afternoon review app spec", h2: "Prompt you could give a coding agent",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Layout</h4><p>Left: user context and metadata. Centre: the output rendered natively (email, chat). Collapsed: system prompt, tool calls.</p></div><div class="card"><h4>Controls</h4><p>Pass (1), Fail (2), Defer (3), failure-mode tags (4–9), notes box, next/prev (j/k), undo.</p></div><div class="card"><h4>Data</h4><p>Read a batch from the tracing API; write labels and notes back by trace ID.</p></div><div class="card good"><h4>Extras later</h4><p>Filters, progress, search, clusters, "add to golden set".</p></div></div>`}],
chooser: {h2: "What should you improve in your review process?", lead: "Tick what's true.", qs: [
 ["sheet", "You review in spreadsheets or raw logs", true], ["slow", "Reviewers manage fewer than 50 traces an hour", true], ["random", "You only review random samples", false], ["judges", "You run LLM judges in production", false], ["unused", "Reviews happen rarely or never", false]],
 rec: a => { const c = [], w = [];
  if (a.sheet || a.slow) { c.push("Custom review app"); w.push("Native form, single-trace view, hotkeys, failure-mode buttons."); }
  if (a.random && a.judges) { c.push("Uncertainty sampling"); w.push("Show traces where judges disagree or waver."); }
  if (a.random) { c.push("Failure-driven batches"); w.push("Guardrail failures, timeouts, thumbs-down."); }
  if (a.unused) { c.push("Schedule + reduce friction"); w.push("Daily/weekly batches with notifications; if nobody uses it, it's still too hard."); }
  c.push("Add-to-golden-set button"); return {chips: c, why: w}; }},
calc: {h2: "What faster review buys you", lead: "More traces read per week means more failure modes found and better judges.", fields: [
 {id: "h", label: "Reviewer hours per week", min: 1, max: 20, value: 3},
 {id: "before", label: "Traces/hour today", min: 5, max: 100, value: 20},
 {id: "after", label: "Traces/hour with a custom app", min: 20, max: 400, step: 10, value: 200}],
 compute: v => { const b = v.h * v.before, a = v.h * v.after;
  return {rows: [["Traces reviewed/week today", b / Math.max(a, 1), "", b.toLocaleString()], ["With a custom app", 1, "o", a.toLocaleString()]],
   msg: `Same ${v.h} hours a week: <b>${b.toLocaleString()}</b> traces today vs <b>${a.toLocaleString()}</b> with a tailored app, ${(a / b).toFixed(0)}× more data seen. That's why Hamel calls the review app one of the highest-leverage things you can build.`}; }},
debug: {h2: "When human review isn't happening or isn't useful", rows: [
 ["Nobody reviews", "Too much friction", "Custom app, scheduled batches, notifications"],
 ["Reviewers get tired fast", "Long traces, noise, mouse-heavy", "Collapse system prompt, hotkeys, one trace at a time"],
 ["Labels inconsistent", "Remembering failure modes", "Tag buttons with definitions; templates"],
 ["Wrong labels left in", "Hard to undo", "Back/undo; editable labels"],
 ["Only obvious failures found", "Failure-driven sampling only", "Add random and uncertainty samples"],
 ["Same bug found one trace at a time", "No grouping", "Clusters and search"],
 ["Labels never change anything", "No path to engineering", "Add-to-golden, file-bug, judge-disagreement dashboard"]]},
roles: [
 {own: ["Review apps", "Sampling jobs", "Label storage via tracing APIs"], ask: ["\"How do you get humans to review AI outputs at scale?\"", "\"How would you choose which outputs to review?\""], build: ["A review app with hotkeys and uncertainty sampling"], deep: "Ladder, app spec, sampling tabs."},
 {own: ["Review routines and ownership", "Who reviews what", "Turning findings into roadmap"], ask: ["\"How does your team keep quality high after launch?\""], build: ["A weekly review ritual with dashboards"], deep: "Workflow steps, principles."},
 {own: ["Trace pipelines and APIs", "Embeddings for clustering", "Access control for reviewers"], ask: ["\"How do you store and query millions of traces for review?\""], build: ["A trace store with metadata filters and semantic search"], deep: "Clusters section, debug table."}
],
beyond: {h2: "What I'd add", items: [
 ["Reviewer agreement checks", "Occasionally give two reviewers the same trace; track kappa."],
 ["Time-per-trace metric", "Measure it to see whether UI changes help."],
 ["Privacy by default", "Redact PII before traces reach the review app."],
 ["Reviewer onboarding set", "New reviewers calibrate on gold traces first."],
 ["Feedback to users", "Close the loop when a reviewed issue gets fixed."]
]},
script: {h2: "45 minutes: \"Design a human-in-the-loop review system for an AI email assistant.\"", lead: "A product/infra interview built on this lesson.", tl: [
 ["0–5", "Clarify", "Volume, who reviews (SMEs?), what failures matter, judges in use."],
 ["5–15", "Interface", "Email rendered natively beside client context; pass/fail/defer; failure tags; hotkeys; collapsed prompt."],
 ["15–25", "Sampling", "Random baseline; judge-disagreement and failure-driven batches; volumes per day."],
 ["25–32", "Patterns", "Metadata and semantic clusters; search; drill-down."],
 ["32–40", "Loop", "Labels → golden set, judge monitoring, bug tickets; dashboards."],
 ["40–45", "Ops", "Scheduling, urgent routing, PII redaction, reviewer calibration."]],
 good: ["\"I'd build a small custom review app.\"", "\"Native rendering and recognition over recall.\"", "\"Random first, then uncertainty sampling.\"", "\"Clusters to find systematic issues.\"", "\"Every label feeds CI or judges.\""],
 bad: ["\"We export to a spreadsheet.\"", "Reviewing only thumbs-down.", "No way to edit labels.", "Labels that go nowhere.", "Assuming criteria never change."]},
homework: {h2: "This week: build your review app", weeks: [
 ["Day 1 · Spec", "Write the layout and controls for your bot's traces."],
 ["Day 2 · Build", "Vibe-code it (Streamlit, FastAPI + HTML, anything)."],
 ["Day 3 · Use it", "Review 100 traces; time yourself."],
 ["Day 4 · Improve", "Add one sampling strategy and one 'add to golden set' action."]],
 show: ["Screenshots.", "Traces/hour before and after.", "Failure modes found."],
 why: "A working internal review tool is a great portfolio piece: it shows you take data quality seriously."},
drills: {h2: "Scenario questions: speed, sample, loop", practise: ["Make it faster.", "Pick the traces.", "Route the labels."], items: [
 ["Reviewers say traces are too long to read.", "Collapse system prompt and tool calls; native rendering; one trace at a time."],
 ["You run two judges that often disagree.", "Uncertainty sampling: send disagreements to humans."],
 ["Only obvious failures ever get reviewed.", "Add random samples for coverage."],
 ["Same bug appears in many traces.", "Cluster or search to find all of them."],
 ["A reviewer changed their mind about a criterion.", "Criteria drift: allow relabelling and new tags."],
 ["Labels sit in a spreadsheet nobody reads.", "Add-to-golden and file-bug actions; dashboards."],
 ["Nobody uses the review tool.", "Friction is still too high; simplify and schedule."]]},
capstone: {h2: "Lesson 08 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>A custom review app.</li><li>Random + one smart sampler.</li><li>Clusters or search.</li><li>One action that feeds CI.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../09-Production-Monitoring-and-Impact/index.html">Lesson 09: production, CI/CD and business impact</a>.</p></div></div>`}
};
