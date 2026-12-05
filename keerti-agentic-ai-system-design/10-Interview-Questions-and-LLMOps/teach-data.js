window.TEACH = {
h1: "The last lesson is the job: answer 'why is it failing, slow, or wrong?' calmly, and show you can change an LLM system without breaking it.",
lead: "Day 14 is the interview toolkit. I'd teach it as <b>a set of diagnosis patterns</b> plus <b>a release process</b>. Each interview question has the same shape: name the likely causes, say how you'd measure which one it is, then fix the biggest one first.",
memo: {h4: "The questions to memorize", html: "What are the <b>possible causes</b>?<br>How do I <b>measure</b> which one it is?<br>How do I <b>ship the fix safely</b>?", note: "Causes, measurement, safe release: the shape of every good answer."},
meters: ["Production readiness", "Process overhead"],
nextLabel: "Operate →",
chips: [["SHORT", "Shorter chains"], ["RETRY", "Retries + backoff"], ["FALL", "Fallbacks"], ["PROF", "Profiling"], ["VER", "Version everything"], ["OFF", "Offline eval gate"], ["ROLL", "Gradual rollout"], ["ON", "Online evals"]],
ladder: [
 {name: "Shorter chains", add: ["SHORT"], q: 25, c: 8, complaint: "Fewer steps, fewer failures. Rate limits still kill runs.", why: "No retries.", fix: "Deterministic code where possible; fewer LLM steps.", cost: "Redesign.", measure: "Task success rate."},
 {name: "Retries + backoff", add: ["RETRY"], q: 40, c: 10, complaint: "429s survive. When the search API is down, everything fails.", why: "No fallback.", fix: "Retry retryable errors with exponential backoff + cap; not 4xx auth/body.", cost: "Added latency on retries.", measure: "Errors recovered."},
 {name: "Fallbacks", add: ["FALL"], q: 50, c: 14, complaint: "Graceful degradation. Users say it's slow but nobody knows why.", why: "No profiling.", fix: "Fallback tools/models; fail gracefully; tool output middleware.", cost: "Second providers.", measure: "Graceful vs hard failures."},
 {name: "Profiling", add: ["PROF"], q: 60, c: 16, complaint: "Bottleneck found and fixed. A prompt tweak last week broke answers and nobody can tell which change.", why: "Nothing versioned.", fix: "Trace each stage; traffic vs per-request fixes.", cost: "Tracing setup.", measure: "p95 per stage."},
 {name: "Version everything", add: ["VER"], q: 70, c: 20, complaint: "Changes traceable. Bad changes still reach users before anyone notices.", why: "No gate.", fix: "Prompts, workflows, tools in git; model in config; KB versions.", cost: "Discipline.", measure: "Time to identify cause."},
 {name: "Offline eval gate", add: ["OFF"], q: 82, c: 28, complaint: "Regressions caught pre-deploy. A change that passed evals still upset real users.", why: "Golden set ≠ real traffic.", fix: "Golden dataset; RAGAS/DeepEval; threshold in CI.", cost: "Eval runtime and judge cost.", measure: "Regressions blocked."},
 {name: "Gradual rollout", add: ["ROLL"], q: 90, c: 32, complaint: "Blast radius small. Quality drift over weeks goes unnoticed.", why: "No production monitoring.", fix: "Canary 5→25→50→100, blue-green, A/B, shadow.", cost: "Infra for two versions.", measure: "Canary metrics vs baseline."},
 {name: "Online evals", add: ["ON"], q: 96, c: 36, complaint: "Reliable, measured, safely changed.", why: "Where you land.", fix: "Sampled LLM-judge scores, feedback, latency, cost; failures feed the golden set.", cost: "Monitoring spend.", measure: "Quality trend over time."}
],
principles: {h2: "Five rules for running LLM systems", items: [
 ["Reliability multiplies", "Every step costs reliability: shorten, validate, retry, fall back."],
 ["Diagnose before fixing", "Traffic or per-request? Which stage? Measure first."],
 ["Metadata settles conflicts", "Version, timestamp, source, authority."],
 ["Version every input to behaviour", "Prompt, model, KB, workflow, tools."],
 ["Gate, roll out, watch", "Offline evals, gradual rollout, online evals."]
]},
extra: [{id: "answer", nav: "Answer shape", part: "How to answer any 'why is it…' question", h2: "Causes → measure → fix → prevent",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Example: \"Answers got worse last week\"</h4><ol class="steps"><li><b>Causes</b>: prompt change, model update, KB change, retrieval change, traffic shift.</li><li><b>Measure</b>: compare versions; re-run golden set on old vs new; check traces of bad answers.</li><li><b>Fix</b>: roll back the guilty change.</li><li><b>Prevent</b>: eval gate in CI; canary; add the failures to the golden set.</li></ol></div><div class="card good"><h4>Why this works</h4><p>It shows judgment (you don't guess), production habits (versioning, traces), and safety (rollback, gates), which is what senior interviewers look for.</p></div></div>`}],
chooser: {h2: "Which rollout strategy fits this change?", lead: "Tick what's true.", qs: [
 ["risky", "The change could badly hurt users if wrong", true], ["compare", "You want to measure which variant is better", false], ["instant", "You need instant rollback", false], ["nouser", "You want zero user exposure while testing", false]],
 rec: a => { const c = ["Offline eval gate"], w = ["Always first."];
  if (a.nouser) { c.push("Shadow deployment"); w.push("Copied traffic, hidden answers."); }
  if (a.risky) { c.push("Canary 5→25→50→100%"); w.push("Small blast radius with checkpoints."); }
  if (a.compare) { c.push("A/B test"); w.push("Split traffic and compare metrics."); }
  if (a.instant) { c.push("Blue-green"); w.push("Flip back in one step."); }
  c.push("Online evals"); return {chips: c, why: w}; }},
calc: {h2: "How reliable is your agent chain, with and without retries?", lead: "Each step can be retried; a retry succeeds with the same probability.", fields: [
 {id: "p", label: "Per-step success (%)", min: 80, max: 100, step: 0.5, value: 95, fmt: v => v.toFixed(1) + "%"},
 {id: "n", label: "Steps in the chain", min: 1, max: 40, value: 10},
 {id: "r", label: "Retries per step", min: 0, max: 3, value: 1}],
 compute: v => { const p = v.p / 100, pr = 1 - Math.pow(1 - p, v.r + 1), a = Math.pow(p, v.n), b = Math.pow(pr, v.n);
  return {rows: [["No retries", a, "", (a * 100).toFixed(1) + "%"], ["With retries", b, "o", (b * 100).toFixed(1) + "%"]],
   msg: `A ${v.n}-step chain at ${v.p.toFixed(1)}% per step succeeds <b>${(a * 100).toFixed(1)}%</b> of the time; with ${v.r} retr${v.r === 1 ? "y" : "ies"} per step, <b>${(b * 100).toFixed(1)}%</b>. Retries help only for transient failures; for systematic errors (wrong tool, bad prompt), retrying the same thing fails the same way.` }; }},
debug: {h2: "Interview scenarios and first moves", rows: [
 ["Agent fails one run in three", "Long chain compounding", "Shorten; validate; retry transient errors"],
 ["Rate-limit errors", "Bursty traffic", "Backoff + jitter; queue; quota increase"],
 ["Search provider outage", "Single dependency", "Fallback tool; graceful message"],
 ["Wrong tool chosen", "Weak descriptions", "Docstrings; priority; fewer tools; evals"],
 ["Slow at peak only", "Traffic", "Caching, replicas, queuing"],
 ["Slow always", "Per-request stages", "Profile; parallelise; fewer calls; streaming"],
 ["Old policy quoted", "Conflicting docs", "Version/timestamp metadata; filter latest"],
 ["Quality dropped after deploy", "Unversioned/ungated change", "Roll back; eval gate; canary"]]},
roles: [
 {own: ["Retries, fallbacks, tool descriptions", "Golden sets and offline evals", "Tracing"], ask: ["\"Why does your agent fail sometimes?\"", "\"How do you handle tool errors?\"", "\"How do you test a prompt change?\""], build: ["An eval-gated CI pipeline for your agent", "A retry/fallback wrapper with tests"], deep: "Ladder, debug table, answer shape."},
 {own: ["Reliability targets", "Release process", "Model strategy (quantize, fine-tune, prompt)"], ask: ["\"How do you ship LLM changes safely?\"", "\"When would you fine-tune?\"", "\"How do you resolve conflicting sources?\""], build: ["An LLMOps process doc: versioning, gates, rollout, monitoring"], deep: "Chooser, principles, script."},
 {own: ["Deploy infra (canary, blue-green, shadow)", "Scaling and queuing", "Monitoring"], ask: ["\"How do you canary a model change?\"", "\"How do you handle traffic spikes?\"", "\"What do you monitor?\""], build: ["A canary deployment with automatic rollback on metric regressions"], deep: "Rollout section, calculator."}
],
beyond: {h2: "What I'd add to Days 14 and 15", items: [
 ["Prompt registries", "Langfuse/LangSmith prompt management with versions and labels."],
 ["Automatic rollback", "Roll back canaries when online eval scores drop."],
 ["Cost SLOs", "Treat cost per task as a monitored objective."],
 ["Incident reviews", "Postmortems for agent failures feed the golden set."],
 ["Model routing", "Small models for easy steps, large for hard ones."],
 ["Mock interviews", "Practise these scenarios out loud with a timer."]
]},
script: {h2: "45 minutes: \"Our agent is unreliable, slow and we're scared to change it. Fix it.\"", lead: "An operations interview combining Day 14's questions.", tl: [
 ["0–5", "Clarify", "Failure rate, latency targets, traffic pattern, how changes are made today."],
 ["5–12", "Reliability", "Chain length and compounding; retries for transient errors; fallbacks; output validation."],
 ["12–19", "Latency", "Traffic vs per-request; profile stages; caching, replicas, queues; fewer calls; streaming; TTFT."],
 ["19–25", "Quality", "Tool descriptions; conflicting docs metadata; recall then precision; citations."],
 ["25–33", "Versioning", "Prompts, models, KB, workflows, tools; traces tied to versions."],
 ["33–40", "Release", "Golden set; offline gate; staging; canary/shadow; online evals."],
 ["40–45", "Close", "Metrics dashboard: success, p95, cost, quality; incident loop."]],
 good: ["\"10 steps at 95% is only 60%, so we shorten and retry.\"", "\"We retry 429s with backoff, not 401s.\"", "\"First: traffic or per-request?\"", "\"Every prompt and tool definition is versioned in git.\"", "\"Changes pass an offline eval gate, then canary.\""],
 bad: ["\"Use a bigger model.\"", "Retrying everything.", "Guessing the bottleneck.", "Editing prompts in production.", "No rollback plan."]},
homework: {h2: "This week: interview-ready", weeks: [
 ["Day 1 · Reliability", "Add retries, backoff, fallbacks and output validation to your agent."],
 ["Day 2 · Profiling", "Trace each stage; write a one-page latency analysis."],
 ["Day 3 · LLMOps", "Version prompts/tools; eval-gated CI with a threshold."],
 ["Day 4 · Practise", "Answer the drills below out loud in under 2 minutes each."]],
 show: ["Your CI eval gate.", "A latency breakdown.", "Recorded answers to five drills."],
 why: "This is the layer interviewers use to separate people who built a demo from people who can run a system."},
drills: {h2: "Scenario questions: causes, measure, ship", practise: ["List causes.", "Say what you measure.", "Say how you ship the fix."], items: [
 ["The agent works in testing but fails 40% in production.", "Longer chains, real errors, traffic; traces; retries/fallbacks; canary."],
 ["Users wait 8 seconds before seeing anything.", "TTFT; streaming; shorter prompt; prompt caching."],
 ["It quotes the 2023 refund policy.", "Conflicting docs; timestamp/version metadata; filter latest."],
 ["Leadership wants to switch models next week.", "Config change; offline evals; shadow/canary; online evals."],
 ["A prompt edit broke JSON output.", "Version prompts; schema tests in offline evals; rollback."],
 ["Self-hosted model too expensive.", "Quantization; smaller model; routing; caching."],
 ["Which is better, prompt A or B?", "A/B test with online metrics after offline gate."]]},
capstone: {h2: "Course wrap-up", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>You can now</h4><ol class="steps"><li>Build and evaluate RAG (lessons 01–04).</li><li>Add memory, tools, MCP and skills (05–07).</li><li>Make agents safe and durable (08).</li><li>Run them in production (09–10).</li></ol></div><div class="card good"><h4>Next</h4><p>Go back to the <a href="../index.html">course home</a>, or open the <a href="../concepts.html">course concept cards</a> to revise.</p></div></div>`}
};
