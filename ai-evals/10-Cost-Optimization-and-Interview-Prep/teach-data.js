window.TEACH = {
h1: "\"Our AI is accurate but too expensive\" and \"our AI is cheap but not accurate enough\" are the two most common real-world asks. Both answers start with evals.",
lead: "I'd teach the final lesson as <b>two ladders sharing one rule</b>: change one thing, re-run your evaluators, keep what helps. The accuracy ladder goes from wording to decomposition to fine-tuning; the cost ladder from routing to caching to cascades.",
memo: {h4: "The questions to memorize", html: "What's the <b>cheapest</b> change that might fix it?<br>Did the <b>evaluators</b> confirm it?<br>What accuracy must a cheaper setup <b>still hit</b>?", note: "No eval, no improvement claim."},
meters: ["Accuracy", "Cost efficiency"],
nextLabel: "Next improvement →",
chips: [["WORD", "Clearer wording"], ["SHOTS", "Targeted examples"], ["COT", "Step-by-step"], ["DECOMP", "Decomposition"], ["ROUTE", "Model routing"], ["TOKENS", "Fewer tokens"], ["CACHE", "Prompt caching"], ["CASCADE", "Model cascade"]],
ladder: [
 {name: "Clearer wording", add: ["WORD"], q: 30, c: 20, complaint: "Specification failures dropped. Some generalization failures remain.", why: "Wording only goes so far.", fix: "Remove ambiguity; add missing rules.", cost: "Minutes.", measure: "Prevalence per failure mode."},
 {name: "Targeted examples", add: ["SHOTS"], q: 45, c: 18, complaint: "Examples fixed tone failures. Multi-step logic still wrong.", why: "Reasoning needed.", fix: "2–3 few-shots aimed at specific failures.", cost: "An hour.", measure: "Targeted mode prevalence."},
 {name: "Step-by-step", add: ["COT"], q: 58, c: 15, complaint: "Logic better. One giant prompt is hard to debug.", why: "Monolithic call.", fix: "Show an example of step-by-step reasoning.", cost: "More output tokens.", measure: "Accuracy on reasoning cases."},
 {name: "Decomposition", add: ["DECOMP"], q: 75, c: 14, complaint: "Intent → tool → summary chain: each step evaluable. Cost is high.", why: "Accurate now; time for cost.", fix: "Chain of focused calls; tune RAG and tool descriptions.", cost: "Engineering.", measure: "Per-step evals."},
 {name: "Model routing", add: ["ROUTE"], q: 75, c: 40, complaint: "Easy steps on a small model; accuracy held.", why: "Cheaper per step.", fix: "Small models for easy steps (intent extraction, formatting).", cost: "Per-step evals to verify.", measure: "Cost per task; accuracy unchanged."},
 {name: "Fewer tokens", add: ["TOKENS"], q: 75, c: 55, complaint: "Summaries replace long docs; compact outputs.", why: "Still paying for repeated prefixes.", fix: "Summarise once; concise/YAML outputs.", cost: "Low.", measure: "Tokens per task."},
 {name: "Prompt caching", add: ["CACHE"], q: 75, c: 70, complaint: "Static prefix cached: big discount on input.", why: "Hard queries still hit the big model.", fix: "Static instructions first, dynamic content last.", cost: "Re-ordering prompts.", measure: "Cache hit rate."},
 {name: "Model cascade", add: ["CASCADE"], q: 74, c: 92, complaint: "80% answered by the proxy; 95% agreement with the oracle.", why: "Where you land.", fix: "Logprob confidence; threshold tuned on labelled dev set.", cost: "Labelled data + tuning.", measure: "Agreement vs oracle; cost per query."}
],
principles: {h2: "Five rules for the Improve phase", items: [
 ["Cheapest fix first", "Wording and examples before decomposition before fine-tuning."],
 ["One change, re-measure", "Your evaluators decide whether it helped."],
 ["Decompose when stuck", "Smaller steps are easier to prompt, route and evaluate."],
 ["Accuracy first, then cost", "Cascades and routing assume a good accuracy baseline."],
 ["Static first in prompts", "Cache-friendly ordering is free money."]
]},
extra: [{id: "story", nav: "Improvement log", part: "An improvement log interviewers love", h2: "One row per change",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Change</h4><p>"Added rule: ask clarifying question when budget is missing."</p></div><div class="card"><h4>Target failure</h4><p>Unhelpful response to ambiguous query.</p></div><div class="card"><h4>Before → after</h4><p>θ̂ 0.81 [0.77, 0.85] → 0.92 [0.89, 0.95]; no regression in CI.</p></div><div class="card good"><h4>Cost impact</h4><p>+3% tokens; cached prefix keeps cost flat.</p></div></div>`}],
chooser: {h2: "Accuracy or cost: what to try next?", lead: "Tick what's true.", qs: [
 ["acc", "Accuracy is below your target", true], ["spec", "Failures trace back to missing or unclear instructions", false], ["complex", "One prompt does many things at once", false], ["labels", "You have hundreds of labelled examples of one recurring failure", false], ["expensive", "Accuracy is fine but cost is too high", false], ["classify", "The expensive step is a classification (pass/fail, label)", false]],
 rec: a => { const c = [], w = [];
  if (a.acc) { if (a.spec) { c.push("Rewrite the prompt"); w.push("Specification failures: say the rule."); }
   if (a.complex) { c.push("Decompose the task"); w.push("Chain focused calls; evaluate each."); }
   if (a.labels) { c.push("Consider fine-tuning or DSPy"); w.push("Only after prompt and structure fixes."); }
   if (!a.spec && !a.complex && !a.labels) { c.push("Targeted few-shots + reasoning"); w.push("Quick wins first."); } }
  if (a.expensive) { c.push("Route + cache"); w.push("Small models for easy steps; static prompt prefix first.");
   if (a.classify) { c.push("Model cascade"); w.push("Logprob confidence with a tuned threshold."); } }
  return {chips: c, why: w}; }},
calc: {h2: "Will a cascade pay off?", lead: "Every query pays for the proxy; uncertain ones also pay for the oracle.", fields: [
 {id: "h", label: "Share handled confidently by the proxy (%)", min: 0, max: 100, value: 80},
 {id: "x", label: "Oracle cost ÷ proxy cost", min: 2, max: 100, value: 20},
 {id: "q", label: "Queries per day", min: 1000, max: 1000000, step: 1000, value: 100000},
 {id: "oc", label: "Oracle cost per query ($)", min: 0.001, max: 0.1, step: 0.001, value: 0.02, fmt: v => "$" + v.toFixed(3)}],
 compute: v => { const h = v.h / 100, rel = (1 + (1 - h) * v.x) / v.x, base = v.q * v.oc * 30, cas = base * rel;
  return {rows: [["Oracle-only cost/month", 1, "", "$" + base.toFixed(0)], ["Cascade cost/month", Math.min(1.5, rel), "o", "$" + cas.toFixed(0)]],
   msg: `With the proxy confidently handling ${v.h}% and the oracle ${v.x}× pricier, the cascade costs <b>${(rel * 100).toFixed(0)}%</b> of oracle-only: about <b>$${(base - cas).toFixed(0)}</b> ${base >= cas ? "saved" : "extra"} a month. Then check the cascade still meets your accuracy target against the oracle on held-out data.`}; }},
debug: {h2: "When improvements don't improve", rows: [
 ["Prompt fix helped one mode, broke another", "No regression check", "Run the full eval suite / CI after every change"],
 ["Prompt keeps growing, accuracy flat", "Monolithic task", "Decompose into focused steps"],
 ["Fine-tuned model already outdated", "Base models moved on", "Re-evaluate the new base model with prompts first"],
 ["Caching saves nothing", "Dynamic content at the start", "Move static instructions to the front"],
 ["Cascade costs more than before", "Too many escalations", "Raise proxy quality or only cascade easy classes"],
 ["Cascade accuracy dropped in production", "Threshold tuned on unrepresentative data", "Re-tune on a representative labelled set; monitor agreement"],
 ["Can't tell if a change helped", "No evaluators", "Back to Analyze → Measure"]]},
roles: [
 {own: ["Prompt and pipeline changes", "Decomposition", "Cascades and routing"], ask: ["\"How would you improve accuracy from 80% to 90%?\"", "\"How would you cut LLM costs by 10×?\""], build: ["An improvement log with before/after evals and a cascade with tuned threshold"], deep: "Both ladders, cascade calculator, debug table."},
 {own: ["Accuracy vs cost targets", "When to fine-tune", "Vendor/model choice"], ask: ["\"Is fine-tuning worth it here?\"", "\"How do you trade accuracy against cost?\""], build: ["A decision memo: options, eval results, cost per successful outcome"], deep: "Chooser, principles."},
 {own: ["Serving costs and caching", "Self-hosted models", "Routing infrastructure"], ask: ["\"How does prompt caching work?\"", "\"What does it take to serve a fine-tuned model?\""], build: ["A router service with per-step model choice and cache metrics"], deep: "Caching section, cascade demo."}
],
beyond: {h2: "What I'd add", items: [
 ["Cost per correct answer", "Divide spend by corrected success, not by requests."],
 ["Batch APIs", "Many providers discount non-urgent batch jobs (e.g., offline evals)."],
 ["Latency as part of the trade-off", "Cascades add latency for escalated queries."],
 ["Monitor the cascade", "Track escalation rate and spot-check proxy answers against the oracle."],
 ["Re-test after model releases", "A newer small model may replace the oracle entirely."]
]},
script: {h2: "45 minutes: \"Our LLM classifier costs $40k a month. Cut it without losing quality.\"", lead: "A cost-optimisation interview built on this lesson.", tl: [
 ["0–5", "Clarify", "Task, volume, current model, quality definition, eval set available?"],
 ["5–12", "Baseline", "Labelled representative set; current accuracy and cost per query."],
 ["12–20", "Quick wins", "Static-first prompt for caching; shorter outputs (a single label); smaller model trial."],
 ["20–32", "Cascade", "Proxy logprob confidence; simulate thresholds on dev; lowest t meeting 95% agreement; per-class fallback."],
 ["32–40", "Validate", "Held-out test; cost and accuracy; latency of escalations."],
 ["40–45", "Operate", "Monitor escalation rate and agreement; re-tune when models change."]],
 good: ["\"First a labelled set and baseline.\"", "\"Static prompt prefix for caching.\"", "\"Logprob-based cascade with a tuned threshold.\"", "\"Agreement with the oracle on held-out data.\"", "\"Monitor escalation rate.\""],
 bad: ["\"Just switch to the cheapest model.\"", "No accuracy check after cost changes.", "Fine-tuning as the first move.", "Ignoring caching.", "A cascade without a labelled threshold."]},
homework: {h2: "This week: improve and save", weeks: [
 ["Day 1 · Fix", "Pick your top failure mode; try a prompt fix; re-measure."],
 ["Day 2 · Decompose", "Split one complex call; evaluate each step."],
 ["Day 3 · Cache + route", "Reorder prompts static-first; move one step to a smaller model; measure cost and accuracy."],
 ["Day 4 · Cascade", "For a pass/fail judge, build a proxy→oracle cascade with a threshold from dev data."]],
 show: ["Improvement log.", "Cost before/after.", "Cascade accuracy vs oracle."],
 why: "\"How did you make it better and cheaper, and how do you know?\" is exactly what hiring managers want to hear."},
drills: {h2: "Scenario questions: fix, prove, save", practise: ["Name the cheapest fix.", "Say how you'd prove it.", "Say how you'd save."], items: [
 ["The bot ignores budget constraints.", "Add the rule (spec fix), re-measure that failure mode."],
 ["One prompt does intent, search and summary.", "Decompose into three calls."],
 ["Team wants to fine-tune now.", "Prompt and structural fixes first; fine-tune only with hundreds of examples for a stubborn failure."],
 ["Cache hit rate is near zero.", "Dynamic content is first; move static instructions to the front."],
 ["Judge runs cost too much.", "Cascade: small model with logprob confidence, escalate uncertain cases."],
 ["Cascade sends 60% to the oracle.", "May cost more than oracle-only; improve proxy or restrict to easy classes."],
 ["Open-ended generation cascade?", "Experimental; score proxy outputs pass/fail with a judge against gold answers."]]},
capstone: {h2: "Course capstone", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build, end to end</h4><ol class="steps"><li>Error analysis → taxonomy.</li><li>Code checks + one aligned judge.</li><li>Corrected rates with CI.</li><li>Golden-set CI + async monitoring.</li><li>One accuracy fix and one cost cut, both proven by evals.</li></ol></div><div class="card good"><h4>Revise</h4><p><a href="../concepts.html">All concepts across the course</a> · <a href="../01-What-Evals-Are-and-the-Lifecycle/index.html">Back to Lesson 01</a>.</p></div></div>`}
};
