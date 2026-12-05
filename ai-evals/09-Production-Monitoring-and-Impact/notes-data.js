window.NOTES = {
brand: "Lesson 09 · Production",
footer: "A visual explanation of Modules 6–7 of Stella Liu and Amy Chen's AI Evals Certification (experiments and pilots, what goes wrong in production, evals vs analytics, what to monitor, the Tutor Bot monitoring plan, evals to business impact), combined with the CI/CD half of Lesson 6 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (golden-set CI, online monitoring, async evals, guardrails, keeping judges aligned), from the slides. Written from the recordings (transcribed) and slides.",
hero: {
 h1: "Offline evals tell you whether you built the product right. Production tells you whether you built the right product, and whether it's still right next month.",
 lead: "Before launch: <b>CI</b> runs a hand-curated <b>golden set</b> on every change to guard against <i>known</i> failures (it doesn't predict production accuracy). For big launches, a <b>pilot or experiment</b> checks business metrics against a baseline. After launch: <b>log everything</b>, run <b>async evals</b> on a small sample with corrected rates, and put fast <b>guardrails</b> in the critical path. Monitor three layers (<b>system health, product behaviour, business impact</b>), with leading and lagging indicators, and give every metric an action (alert, optimise, insight). Finally, close the <b>translation gap</b>: evals → product → business, or leadership will ask what the ROI was.",
 three: "Use a golden set in CI to block regressions on known failures, pilots to test real-world business impact before big launches, and production monitoring for unknown unknowns: comprehensive traces, async judges on a 1–5% sample with corrected rates, and code guardrails that reject, retry or fall back. Track system health, behaviour and business metrics together, each tied to an action, and report all three layers when you ship.",
 stations: [["cicd", "CI vs CD", "Known vs unknown unknowns", 1], ["golden", "CI golden set", "Regression net"], ["pilot", "Experiments and pilots", "Business metrics, baseline"], ["wrong", "What goes wrong live", "Gaps, edge cases, behaviour shifts"], ["log", "Log everything", "Traces, spans, sessions"], ["async", "Async evals + guardrails", "Sample vs block", 1], ["monitor", "What to monitor", "Three layers, leading/lagging"], ["evalsvs", "Evals vs analytics", "Built right vs right product"], ["impact", "Evals → business impact", "Three-layer stack", 1]]
},
sections: [
{id: "cicd", nav: "CI vs CD", part: "CI/CD for LLM products", h2: "Not a lift-and-shift from normal software: outputs vary, models change under you, quality is subjective, labels are scarce",
 html: `<div class="two"><div>
 <div class="card"><h4>CI: unit tests for "known unknowns"</h4><p>Guard against failures you've already seen. Run on every change (prompt tweak, model swap). Goal: <b>no regressions</b>, not predicting overall accuracy.</p></div>
 <div class="card"><h4>CD and monitoring: tracking "unknown unknowns"</h4><p>Surface new problems in live traffic, estimate true performance, catch drift.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a school's practice tests vs the real year</h4><p>Weekly practice tests (CI) catch topics students already struggled with. But only watching how they do across the actual year (monitoring) shows new weaknesses: a new syllabus, a tougher examiner.</p></div>
 </div></div>`},
{id: "golden", nav: "CI golden set", part: "CI: the golden dataset", h2: "A hand-curated set of inputs with reference outputs, deliberately not a random production sample",
 html: `<div class="two"><div>
 <h4>What goes in (typically 100+ examples)</h4><ul class="clean"><li>Core features and capabilities.</li><li><b>Past critical failures</b> (regression tests).</li><li>Challenging edge cases.</li><li>Examples exercising each pipeline path (tool calls, RAG).</li></ul>
 <h4>How it runs</h4><ul class="clean"><li>On every proposed change, with a suite of code checks and LLM judges.</li><li><b>Pin judge model versions</b> so CI results are consistent.</li><li>Keep adding new failure modes found in monitoring.</li></ul>
 </div><div>
 <div class="card"><h4>Example CI checks (real-estate assistant)</h4><ul class="clean"><li><b>Factual consistency</b> (judge): given the golden listing data for "456 Oak Avenue" and the generated answer, does the answer contradict or go beyond the data?</li><li><b>Tool-argument schema validation</b> (code).</li><li><b>Email address existence</b> (code): "Email client John B." must resolve to the right address, or the build fails.</li></ul></div>
 <div class="card bad"><h4>Common mistakes</h4><ul class="clean"><li>Assuming CI pass rate predicts production. It shows stability against known issues, not generalisation.</li><li>Leakage: golden examples in pipeline or judge prompts inflate CI scores.</li><li>A stagnant golden set.</li></ul></div>
 </div></div>`},
{id: "pilot", nav: "Pilots", part: "Certification: experiments and pilots", h2: "Evals ask 'does it do what it's designed to?'; pilots ask 'do people use it as intended, and does it drive impact?'",
 html: `<div class="two"><div>
 <p>Pilots are the most resource-hungry step. Low-risk launches (internal tools) can skip them; reserve them for major deployments and key features. They often reveal <b>missing guardrails</b> that offline evals didn't.</p>
 <div class="card"><h4>What good looks like</h4><ol class="steps"><li>Focus on <b>business metrics and guardrails</b>: impact, safely.</li><li>A clear <b>baseline</b> to compare against.</li><li><b>Clean, analysable data</b>.</li></ol></div>
 </div><div>
 <div class="card"><h4>How industry does it (from Stella's conversations)</h4><ul class="clean"><li><b>OpenAI</b> (model evals): strong emphasis on experimentation and causality, why something changed.</li><li><b>Stability AI</b> (vision): experiments validate real-world performance.</li><li><b>Instacart</b>: experiments connect offline evals to real-world impact.</li></ul><p>Pattern: offline evals first, then experiments to see whether improvements translate. Pilots get close to production but are never identical.</p></div>
 </div></div>`},
{id: "wrong", nav: "What goes wrong", part: "Certification: what can go wrong in production", h2: "No matter how good the evals, production will surprise you; the job is to catch it early",
 html: `<div class="grid2">
 <div class="card bad"><h4>Nobody needs it</h4><p>The worst case: after all the work, users don't need the product.</p></div>
 <div class="card"><h4>Eval–production gap</h4><p>The test set didn't reflect real usage (Lesson 7's operational profile).</p></div>
 <div class="card"><h4>New edge cases</h4><p>Real users find cases no eval or pilot imagined.</p></div>
 <div class="card"><h4>Behaviour shifts</h4><p>Some users game the system; others get more advanced, e.g., turning a simple Q&A bot into long multi-turn conversations.</p></div>
 </div>`},
{id: "log", nav: "Logging", part: "CD: log everything", h2: "You can't monitor or debug what you didn't record",
 html: `<div class="two"><div>
 <h4>Per request, log</h4><ul class="clean"><li>Input and metadata (user ID, flags, channel).</li><li>Every intermediate LLM call: prompt, response, reasoning.</li><li>Tool calls: name, arguments, responses, errors.</li><li>Retrieved RAG documents.</li><li>Final user-facing output.</li><li>User feedback (thumbs, edits).</li><li>Evaluator outputs.</li></ul>
 </div><div>
 <div class="card"><h4>Organise as traces, spans, sessions</h4><p>A <b>span</b> is one step, a <b>trace</b> is one request end to end, a <b>session</b> is a whole conversation. Tools: LangSmith, Arize Phoenix, W&amp;B Weave, OpenTelemetry. (Hamel's homework had an optional Phoenix integration.)</p></div>
 <div class="card"><h4>Pre-process before analysing</h4><p>Redact PII and sensitive content (Lesson 7) before people browse logs.</p></div>
 </div></div>`},
{id: "async", nav: "Async + guardrails", part: "Operationalising evals in production", h2: "Two modes: async evals estimate quality on a sample; guardrails block known failures in real time",
 html: `<div class="two"><div>
 <div class="card"><h4>Async evals</h4><ul class="clean"><li>Typically <b>5–7 key evaluators</b>, a mix of code and LLM judges.</li><li>Run on a small, <b>stratified sample (1–5%)</b> asynchronously, because judges add latency and cost.</li><li>Compute the <b>corrected success rate θ̂ and 95% CI</b> from each judge's TPR/TNR (Lesson 5).</li><li>Dashboard θ̂ and alert on deviations.</li></ul></div>
 </div><div>
 <div class="card"><h4>Guardrails (synchronous)</h4><ul class="clean"><li>Must be <b>fast, reliable, with very few false failures</b>, so usually lightweight code: regex, schema validation, blocklists.</li><li>Use for critical safety (PII, toxicity), essential constraints (valid SQL), output format.</li><li>On failure: <b>reject</b> (safe response), <b>retry</b> (LLMs are non-deterministic), or <b>fall back</b> (other logic or model).</li><li>Example: regex detects an SSN in an outgoing email → reject → retry or fall back.</li></ul></div>
 </div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: a factory's quality control</h4><p>A metal detector on every item on the belt (guardrail: fast, simple, blocks). A lab that tests a sample of items each hour for subtler defects and reports a defect rate with error bars (async evals).</p></div>
 <div class="card" style="margin-top:14px"><h4>Keeping judges honest in production</h4><p>Pin exact model versions. Every few weeks for subjective criteria: sample recent traces, get fresh human labels, recompute TPR/TNR; if they drop, update the judge prompt or examples, revalidate, redeploy. Re-evaluate whenever the judge's underlying model changes.</p></div>`},
{id: "monitor", nav: "What to monitor", part: "Certification: what to monitor after release", h2: "Three layers of metrics, each with a level, a timing and an action",
 html: `<div class="two"><div>
 <div class="card"><h4>Why monitoring AI is harder</h4><ul class="clean"><li><b>Non-deterministic</b>: same input, different outputs; unpredictable paths.</li><li><b>No ground truth</b> in production: no labels, human feedback is expensive. It looks like an unsupervised problem.</li><li><b>No clear event boundaries</b>: free-form chat doesn't map to clicks and page views.</li></ul></div>
 <div class="card"><h4>Three questions per metric</h4><ol class="steps"><li><b>What</b> are we measuring? (health, behaviour, business)</li><li><b>When</b> does it show up? (leading vs lagging)</li><li><b>What action</b> does it drive? (alert, optimise, insight). "A metric without an action is just noise."</li></ol></div>
 </div><div data-w="tutormon"></div></div>`},
{id: "evalsvs", nav: "Evals vs analytics", part: "Certification: evals vs analytics", h2: "Offline evals: are we building it right? Analytics: are we building the right thing?",
 html: `<div class="two"><div>
 <p>Evals are like <b>standardised tests</b>: capability in a controlled setting. Analytics are like <b>job performance reviews</b>: real-world impact.</p>
 <div class="scroll"><table class="stack"><thead><tr><th></th><th>ChatGPT (what Sam Altman wants)</th><th>Amazon support bot (what Jeff Bezos wants)</th></tr></thead><tbody>
 <tr><td data-l=""><b>Goal</b></td><td data-l="ChatGPT">Everyone subscribes, spends more time, stays happy</td><td data-l="Support bot">Offload call-centre work, quick accurate answers, repeat buyers</td></tr>
 <tr><td data-l=""><b>Metrics</b></td><td data-l="ChatGPT">Subscriptions, time per user, turns per chat (↑), thumbs, CSAT, sentiment</td><td data-l="Support bot">Agent hours saved, turns per conversation (↓), resolution, CSAT, repeat purchase</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>The same metric can mean opposite things</h4><p>More turns per conversation is good for ChatGPT (engagement) and bad for a support bot (the customer couldn't get an answer quickly). Metrics only make sense against the product's goal.</p></div>
 <div class="card"><h4>The full lifecycle</h4><p>Development: evals give fast feedback. Release: evals are a gate. Production: real-time monitoring + background batch analytics. Analytics feed back into better test sets and evals. A continuous loop.</p></div>
 </div></div>`},
{id: "impact", nav: "Business impact", part: "Certification: from evals to business impact", h2: "Leadership asks about revenue, cost, risk and retention. Nobody will translate your eval scores for you",
 html: `<div class="two"><div data-w="stack"></div>
 <div><div class="card bad"><h4>The translation gap</h4><p>Teams get fluent in eval metrics, some reach product metrics after launch, and almost nobody reaches business metrics, which is the layer leadership reads. With most enterprise AI initiatives reportedly showing no measurable return, expect the ROI question.</p></div>
 <div class="card good"><h4>Three moves</h4><ol class="steps"><li>Before designing evals, pick <b>1–2 business north-star metrics</b> (what success looks like in 90 days) and work backwards to the behaviours and evals that predict them.</li><li><b>Track all three layers together</b>, not as separate dashboards owned by different teams.</li><li>Make business impact part of your <b>release narrative</b>: share all three layers when you ship, even if impact is still early.</li></ol></div></div></div>`},
{id: "mistakes", nav: "Mistakes", part: "Common production mistakes (Hamel and Shreya)", h2: "Five ways teams let production quality slip",
 html: `<div class="grid2">
 <div class="card"><h4>Stagnant golden set</h4><p>Must stay diverse and keep absorbing new phenomena.</p></div>
 <div class="card"><h4>Only automated monitoring</h4><p>Regular human "failure hunting" is vital for subtle or new issues. Product metrics are early signals: if engagement moves, do more error analysis.</p></div>
 <div class="card"><h4>Stale judge alignment</h4><p>Outdated TPR/TNR gives wrong θ̂.</p></div>
 <div class="card"><h4>Poor traceability</h4><p>Without comprehensive logs you can't debug.</p></div>
 <div class="card good"><h4>The ROI ranking</h4><p>Error analysis is the highest-ROI activity. Second: good interfaces to collect lots of high-quality human feedback, which builds judges and can fine-tune agents. "Your product's taste is only as good as the human effort you put into it."</p></div>
 </div>`}
],
widgets: {
 tutormon: {type: "tabs", title: "Tutor Bot monitoring plan (certification)", items: [
  ["System health", "<h4>Is it running reliably?</h4><p>Token usage, cost, error rate, latency. Mostly <b>turn-level</b>.</p>", ''],
  ["Behaviour", "<h4>How are students using it?</h4><p>Escalation rate (session-level), user sentiment, topic distribution, guardrail violations (usually turn-level), resolution rate.</p>", ''],
  ["Business impact", "<h4>Is it delivering value?</h4><p>Weekly active users, retention, CSAT, TA hours saved per week. Session, user or system level, aggregated over time.</p>", ''],
  ["Leading vs lagging", "<h4>Fast signals and real impact</h4><p>Leading indicators (latency, sentiment, escalations) change early; lagging ones (retention, TA hours saved) show real impact later. You need both.</p>", ''],
  ["Sampling", "<h4>Judges on a sample</h4><p>If any metric uses an LLM judge, evaluate a representative sample, not every message: costs add up. \"Evaluate smartly, not everything.\"</p>", ''],
  ["Actions", "<h4>Begin with the end in mind</h4><p><b>Alert</b> metrics: immediate attention, mitigation or rollback, real-time. <b>Optimisation</b> metrics: tune performance and cost over time. <b>Insight</b> metrics: patterns, unmet needs, roadmap.</p>", '']]},
 stack: {type: "steps", title: "The eval → product → impact stack (Tutor Bot)", items: [
  ["Layer 1 · Eval metrics", "<p>How the AI behaves: faithfulness, direct-answer rate, escalation correctness, precision@k.</p>"],
  ["Layer 2 · Product metrics", "<p>How users interact: resolution rate, escalation rate, sentiment, engagement depth.</p>"],
  ["Layer 3 · Business metrics", "<p>What the business cares about: TA hours saved per week, student retention, course completion.</p>"],
  ["Connect them", "<p>Show that eval improvements move product behaviour, and product behaviour moves the business metric.</p>"]]}
},
oneline: "Guard known failures with a curated golden set in CI (pinned judges, no leakage, constantly updated), test big launches with baseline-backed pilots, and in production log full traces, run async judges on a small sample with corrected rates, block critical issues with fast code guardrails (reject, retry, fall back), monitor health, behaviour and business metrics with leading and lagging indicators tied to actions, and report the eval → product → business stack to close the ROI gap.",
qa: [
 ["How does CI differ from CD/monitoring for LLM apps?", "CI guards known failures on a curated golden set; monitoring finds unknown unknowns in live traffic.", ""],
 ["What goes in a CI golden set?", "Core features, past critical failures, edge cases and each pipeline path; 100+ hand-curated cases, not a random sample.", ""],
 ["Does a high CI pass rate mean production is good?", "No: it shows stability against known issues, not generalisation.", ""],
 ["Why pin judge model versions?", "So results don't shift when providers update models; re-validate on any change.", ""],
 ["When do you run a pilot?", "For major launches; it tests business metrics and guardrails against a baseline with clean data.", ""],
 ["What should you log in production?", "Inputs and metadata, all LLM calls, tool calls, retrieved docs, outputs, user feedback and eval results, as traces/spans/sessions.", ""],
 ["Async evals vs guardrails?", "Async: judges on a 1–5% sample, corrected rates, dashboards. Guardrails: fast code checks in the critical path that reject, retry or fall back.", ""],
 ["Why is monitoring AI harder than normal software?", "Non-determinism, no ground truth in production, and no clear event boundaries.", ""],
 ["What three metric layers should you monitor?", "System health, product behaviour, business impact.", ""],
 ["What are leading and lagging indicators?", "Leading change early (latency, sentiment); lagging reflect real impact later (retention, hours saved).", ""],
 ["Evals vs analytics?", "Evals check you built it right (before launch); analytics check you built the right thing (real usage).", ""],
 ["How do you show business impact of evals?", "Pick business north-star metrics first, track eval, product and business layers together, report all three at release.", ""]
],
gloss: [
 ["CI (continuous integration)", "Running tests on every change; here, a golden set for regressions."],
 ["Golden dataset (CI)", "Hand-curated inputs with references covering known failures."],
 ["Pilot / experiment", "A limited real-world launch measuring business impact against a baseline."],
 ["Async eval", "Evaluating a sample of production traffic after the fact."],
 ["Guardrail", "A fast synchronous check that blocks, retries or falls back."],
 ["Span / trace / session", "One step / one request / one conversation."],
 ["Stratified sample", "A sample that keeps the mix of important segments."],
 ["System health metrics", "Latency, cost, error rate, tokens."],
 ["Behaviour metrics", "How users interact: escalation, sentiment, topics, resolution."],
 ["Business metrics", "Revenue, cost, retention, hours saved."],
 ["Leading / lagging indicator", "Early signal vs later real impact."],
 ["North-star metric", "The one business outcome success is judged by."],
 ["Translation gap", "The disconnect between eval scores and business outcomes."]
]
};
