window.TEACH = {
h1: "\"Your AI feature launched. How do you know it's still working, and that it's worth the money?\" That's the production half of every eval interview.",
lead: "I'd teach this lesson as <b>a ladder from 'we shipped it' to a closed loop</b>: regressions blocked in CI, impact proven in a pilot, quality estimated live with honest numbers, failures blocked in real time, and results told in business language.",
memo: {h4: "The questions to memorize", html: "What stops a <b>known</b> failure from shipping again?<br>How do we find <b>unknown</b> failures live?<br>Which <b>business</b> number moved?", note: "CI for the known, monitoring for the unknown, business metrics for the why."},
meters: ["Production confidence", "Ops effort"],
nextLabel: "Next step →",
chips: [["SHIP", "Ship and hope"], ["CI", "Golden-set CI"], ["PILOT", "Pilot vs baseline"], ["LOG", "Full tracing"], ["ASYNC", "Async evals"], ["GUARD", "Guardrails"], ["THREE", "Three-layer metrics"], ["ROI", "Business story"]],
ladder: [
 {name: "Ship and hope", add: ["SHIP"], q: 8, c: 3, complaint: "A prompt tweak broke refunds. We heard from Twitter.", why: "No safety net.", fix: "Manual spot checks.", cost: "None.", measure: "Complaints."},
 {name: "Golden-set CI", add: ["CI"], q: 28, c: 12, complaint: "Old bugs stay fixed. New ones appear in production.", why: "CI only covers known failures.", fix: "100+ curated cases, code + pinned judges, on every change.", cost: "Curating + CI time.", measure: "Regressions caught."},
 {name: "Pilot vs baseline", add: ["PILOT"], q: 40, c: 20, complaint: "Pilot showed 18% fewer escalations. Full launch next.", why: "Pre-launch impact proven.", fix: "Limited launch with business metrics and a baseline.", cost: "Weeks.", measure: "Business metric vs baseline."},
 {name: "Full tracing", add: ["LOG"], q: 52, c: 26, complaint: "We can debug anything, but nobody reads the traces.", why: "Data without evaluation.", fix: "Inputs, LLM calls, tools, docs, outputs, feedback as traces/spans/sessions.", cost: "Instrumentation.", measure: "Trace coverage."},
 {name: "Async evals", add: ["ASYNC"], q: 68, c: 32, complaint: "Helpfulness θ̂ 0.91 [0.88, 0.94] this week, down from 0.95.", why: "Live quality estimated honestly.", fix: "5–7 evaluators on a 1–5% stratified sample; corrected rates; alerts.", cost: "Judge spend.", measure: "θ̂ with CI per mode."},
 {name: "Guardrails", add: ["GUARD"], q: 80, c: 36, complaint: "SSNs never leave in emails now.", why: "Critical failures blocked live.", fix: "Regex/schema/blocklists in the critical path; reject/retry/fallback.", cost: "Latency budget.", measure: "Blocks per day; false-block rate."},
 {name: "Three-layer metrics", add: ["THREE"], q: 90, c: 42, complaint: "Health, behaviour and business on one view, each with an action.", why: "Signals connected.", fix: "Leading + lagging indicators; alert/optimise/insight per metric.", cost: "Dashboard work.", measure: "Actions taken from metrics."},
 {name: "Business story", add: ["ROI"], q: 96, c: 46, complaint: "Release notes show evals → resolution → TA hours saved.", why: "Where you land.", fix: "North-star metric first; report all three layers.", cost: "Discipline.", measure: "Leadership trust."}
],
principles: {h2: "Five rules for production evals", items: [
 ["CI guards the known", "Curated golden set, pinned judges, no leakage, never stagnant."],
 ["Monitoring hunts the unknown", "Full traces, sampled async judges, human failure hunting."],
 ["Guardrails must be fast and precise", "Code checks; reject, retry or fall back."],
 ["Every metric has an action", "Alert, optimise or insight; otherwise it's noise."],
 ["Speak business", "Connect eval → product → business, and say so at every release."]
]},
extra: [{id: "dash", nav: "One-page dashboard", part: "A production dashboard on one page", h2: "What leadership and engineers both need",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Health (live)</h4><p>p95 latency, error rate, cost per conversation, tokens.</p></div><div class="card"><h4>Quality (async, weekly)</h4><p>θ̂ ± CI for 5–7 failure modes; guardrail blocks.</p></div><div class="card"><h4>Behaviour</h4><p>Escalation, resolution, sentiment, topic mix vs last month.</p></div><div class="card good"><h4>Business</h4><p>The north-star metric (e.g., TA hours saved) with trend.</p></div></div>`}],
chooser: {h2: "What's missing in your production setup?", lead: "Tick what's true.", qs: [
 ["ci", "Prompt/model changes run against a test suite automatically", false], ["traces", "You log full traces including tool calls and retrieved docs", false], ["sample", "You evaluate a sample of live traffic with judges", false], ["guard", "Critical failures are blocked before users see them", false], ["biz", "You report a business metric alongside eval metrics", false]],
 rec: a => { const c = [], w = [];
  if (!a.ci) { c.push("Golden-set CI"); w.push("Curated cases incl. past failures; pin judge versions."); }
  if (!a.traces) { c.push("Full tracing"); w.push("Traces, spans, sessions with metadata and feedback."); }
  if (!a.sample) { c.push("Async evals"); w.push("1–5% stratified sample, corrected θ̂ with CI, alerts."); }
  if (!a.guard) { c.push("Guardrails"); w.push("Fast code checks for PII, format, SQL; reject/retry/fallback."); }
  if (!a.biz) { c.push("Business north star"); w.push("Pick 1–2 metrics; report all three layers at release."); }
  if (!c.length) { c.push("Re-align judges regularly"); w.push("Fresh labels every few weeks; recompute TPR/TNR."); }
  return {chips: c, why: w}; }},
calc: {h2: "What does live evaluation cost?", lead: "Async judges on a sample of production traffic.", fields: [
 {id: "conv", label: "Conversations per day", min: 1000, max: 1000000, step: 1000, value: 50000},
 {id: "pct", label: "Sample evaluated (%)", min: 0.5, max: 10, step: 0.5, value: 2},
 {id: "ev", label: "LLM judges per sampled conversation", min: 1, max: 7, value: 4},
 {id: "cost", label: "Cost per judge call ($)", min: 0.0005, max: 0.02, step: 0.0005, value: 0.003, fmt: v => "$" + v.toFixed(4)}],
 compute: v => { const n = v.conv * v.pct / 100, day = n * v.ev * v.cost, month = day * 30;
  return {rows: [["Conversations judged/day", n / v.conv, "", Math.round(n).toLocaleString()], ["Judge cost/month", Math.min(1, month / 5000), "o", "$" + month.toFixed(0)]],
   msg: `Judging ${v.pct}% of ${v.conv.toLocaleString()} daily conversations with ${v.ev} judges costs about <b>$${month.toFixed(0)} a month</b>, and ${Math.round(n).toLocaleString()} judged conversations a day is plenty for tight confidence intervals. Judging 100% would cost ${(100 / v.pct).toFixed(0)}× more for little extra insight.`}; }},
debug: {h2: "When production quality slips", rows: [
 ["A fixed bug came back", "Not in the golden set", "Add every critical failure to CI"],
 ["CI green, users unhappy", "CI only covers known failures", "Async evals + human failure hunting"],
 ["Quality numbers jumped overnight", "Judge model updated", "Pin versions; re-validate"],
 ["Guardrail blocks good answers", "High false-failure rate", "Tighten patterns; measure false blocks"],
 ["Can't explain a bad answer", "Missing traces", "Log tool calls, retrieved docs, prompts"],
 ["Dashboards nobody acts on", "Metrics without actions", "Assign alert/optimise/insight per metric"],
 ["Leadership doubts ROI", "Only eval metrics reported", "Three-layer stack with a north-star metric"]]},
roles: [
 {own: ["CI eval suites", "Async eval jobs", "Guardrails"], ask: ["\"How do you prevent regressions in an LLM app?\"", "\"How do you monitor quality in production?\""], build: ["A CI eval job + an async judge job with corrected rates"], deep: "Ladder, cost calculator, debug table."},
 {own: ["Pilots and success criteria", "Business north-star metrics", "Release narratives"], ask: ["\"How do you prove an AI feature's ROI?\"", "\"When would you run a pilot?\""], build: ["A launch plan with pilot design and a three-layer metric tree"], deep: "Impact stack, evals vs analytics."},
 {own: ["Tracing infrastructure", "Sampling pipelines", "Latency budgets for guardrails"], ask: ["\"Design the observability stack for an LLM platform.\""], build: ["OpenTelemetry traces → store → sampler → judge workers → dashboard"], deep: "Logging, async vs guardrails."}
],
beyond: {h2: "What I'd add", items: [
 ["Shadow deployments", "Run a new prompt/model on live traffic without showing users; compare offline."],
 ["Canary releases with eval gates", "Roll out to 5% while async evals watch."],
 ["Cost per successful outcome", "Divide spend by corrected success, not by requests."],
 ["Incident reviews for AI", "Treat bad AI outputs like outages: timeline, cause, new CI case."],
 ["Privacy budget for logs", "Retention limits and redaction policies by data type."]
]},
script: {h2: "45 minutes: \"Design evaluation and monitoring for an AI support bot from launch onward.\"", lead: "An LLMOps/system-design interview built on this lesson.", tl: [
 ["0–5", "Clarify", "Volume, risks (PII, wrong refunds), SLAs, business goal (deflection, CSAT)."],
 ["5–12", "CI", "Golden set (features, past failures, edge cases, tool paths), code checks + pinned judges, every PR."],
 ["12–18", "Pilot", "10% of traffic vs baseline: deflection, CSAT, escalations, guardrail hits."],
 ["18–28", "Monitoring", "Full traces; async judges on 2% stratified sample; θ̂ with CI; alerts; human failure hunting."],
 ["28–35", "Guardrails", "PII regex, refund-policy checks, schema validation; reject/retry/fallback; false-block tracking."],
 ["35–45", "Impact", "Health/behaviour/business with leading and lagging indicators; north-star: agent hours saved; release narrative."]],
 good: ["\"CI for known failures, monitoring for unknown ones.\"", "\"Pinned judge versions.\"", "\"Async judges on a sample with corrected rates.\"", "\"Guardrails are fast code checks.\"", "\"Every metric maps to an action and a business goal.\""],
 bad: ["\"Our CI pass rate is our accuracy.\"", "Judging 100% of traffic with an expensive model.", "LLM guardrails adding seconds of latency.", "No traces.", "Only eval metrics for leadership."]},
homework: {h2: "This week: production-proof your bot", weeks: [
 ["Day 1 · Golden set", "Collect 50 cases incl. 10 past failures; run in CI."],
 ["Day 2 · Tracing", "Instrument traces (Phoenix or LangSmith)."],
 ["Day 3 · Async eval", "Judge a 5% sample daily; report θ̂ with CI."],
 ["Day 4 · Guardrail + story", "Add one guardrail; write a three-layer release note."]],
 show: ["CI run.", "Trace screenshot.", "θ̂ chart.", "Release note."],
 why: "LLMOps questions are standard for Applied AI and Infra roles; a working pipeline is strong evidence."},
drills: {h2: "Scenario questions: known, unknown, business", practise: ["Name CI or monitoring.", "Name the metric layer.", "Name the action."], items: [
 ["A model upgrade reintroduced an old bug.", "Add it to the golden set; CI on model changes."],
 ["CI passes but complaints rise.", "Unknown unknowns: async evals, failure hunting, check behaviour metrics."],
 ["Judging every conversation is too expensive.", "Stratified 1–5% sample with corrected rates."],
 ["An LLM-based PII guardrail adds 2s latency.", "Use regex/code guardrails in the path; LLM checks async."],
 ["Turns per conversation went up.", "Depends on product: good for engagement, bad for support."],
 ["Leadership asks for ROI.", "Eval → product → business stack with a north-star metric."],
 ["Retention fell but evals look fine.", "Lagging signal: do error analysis; evals may miss what users care about."]]},
capstone: {h2: "Lesson 09 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Golden-set CI.</li><li>Tracing.</li><li>Async eval with θ̂ ± CI.</li><li>One guardrail.</li><li>A three-layer metric tree.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../10-Cost-Optimization-and-Interview-Prep/index.html">Lesson 10: cost optimisation and interview prep</a>.</p></div></div>`}
};
