window.CONCEPTS = [
{
 id: "accuracy-ladder", emoji: "🪜", name: "The accuracy-improvement ladder",
 lead: "Fix accuracy in order of effort: clearer wording and targeted examples, step-by-step reasoning, then structural changes (decomposition, RAG tuning, tool descriptions), and only then fine-tuning or automated prompt optimisation. Re-measure after each step.",
 analogy: {emoji: "🍳", title: "fixing a slow restaurant kitchen", paras: [
  "First give clearer orders and show a sample plate. Then split the work into stations. Only if that fails, send the chef for months of retraining."],
  punch: "Clear orders, then stations, then retraining."},
 why: {compare: {head: ["Rung", "Effort", "Example"], rows: [["Quick wins", "Minutes–hours", "Clarify rule, 2–3 targeted examples"], ["Structural", "Days", "Decompose, tune RAG, fix tool docs"], ["Advanced", "Weeks + ongoing", "Fine-tuning, DSPy, review loops"]]}},
 steps: ["Pick the most common or harmful failure mode.", "Try the cheapest plausible fix.", "Re-run evaluators and CI.", "Keep it if it helps without regressions.", "Climb only when the cheaper rung stalls."],
 uses: [
  {t: "Leasing agent", rows: [["Fix", "Rule: ask about budget when missing"], ["Result", "Unhelpful-response rate halved"]]}],
 tools: "Your eval suite, CI, DSPy (later).",
 helps: ["Fast, cheap wins", "Avoiding premature fine-tuning"],
 hurts: ["Changing several things at once"],
 oneliner: "I improve accuracy cheapest-first (prompt wording and targeted examples, then decomposition, RAG and tool fixes, then fine-tuning or prompt optimisation) and let the evaluators confirm each step.",
 hook: "Clear orders, then stations, then retraining."
},
{
 id: "task-decomposition", emoji: "🧩", name: "Task decomposition",
 lead: "Break one complex LLM call into a chain of smaller, focused calls (e.g., extract intent → call tool → summarise). Each step is easier to prompt, route to the right model, and evaluate.",
 analogy: {emoji: "🍛", title: "a restaurant's kitchen stations", paras: [
  "One cook doing everything for a 200-cover dinner makes mistakes. Separate stations for chopping, cooking and plating each do one job well, and you can see which station slowed down."],
  punch: "One job per station."},
 why: {paras: ["When naive prompt fixes stop working, the task is usually too big for one call. Decomposition also enables routing (small models for easy steps) and per-step evaluation."]},
 steps: ["List the sub-tasks hidden in the big prompt.", "Give each its own focused call.", "Pass structured outputs between steps.", "Evaluate each step.", "Route easy steps to cheaper models."],
 uses: [
  {t: "Support agent", rows: [["Chain", "intent → tool → summary"]]},
  {t: "Document pipeline", rows: [["Chain", "extract → classify → write"]]}],
 tools: "Structured outputs, orchestration code, per-step evals.",
 helps: ["Accuracy", "Debuggability", "Cost (via routing)"],
 hurts: ["Latency and errors that cascade across steps"],
 oneliner: "When prompt fixes stall I decompose the task into a chain of focused calls, which makes each step easier to get right, to evaluate and to route to a cheaper model.",
 hook: "One job per station."
},
{
 id: "prompt-caching", emoji: "💾", name: "Prompt caching (static prefix first)",
 lead: "Providers reuse stored key/value computations when a prompt starts with exactly the same tokens as before, and charge much less (often 50–90% off) for them. So put static instructions first and dynamic content last.",
 analogy: {emoji: "🧵", title: "a tailor's saved measurements", paras: [
  "The first visit takes time to measure you. Next time the tailor reuses your saved measurements and only asks what changed. Insist on starting from scratch and nothing is saved."],
  punch: "Unchanging part first."},
 why: {compare: {head: ["Prompt order", "Cache hits"], rows: [["System + instructions + examples → user message", "High"], ["User message / date → instructions", "Near zero"]]}},
 steps: ["Identify the static parts (system prompt, task, examples).", "Put them at the very start.", "Put retrieved docs and user input after.", "Avoid timestamps or IDs in the prefix.", "Monitor cache hit rate and cost."],
 uses: [
  {t: "Support bot", rows: [["Static", "3,000-token policy prompt"], ["Saving", "Large share of input cost"]]}],
 tools: "Provider prompt-caching features, cost dashboards.",
 helps: ["Cheaper and often faster repeated calls"],
 hurts: ["Prompts whose beginnings change every time"],
 oneliner: "I order prompts static-first (system prompt, task, examples) and dynamic content last so providers can reuse the cached prefix, which can cut input costs dramatically.",
 hook: "Unchanging part first."
},
{
 id: "model-cascade", emoji: "🌊", name: "Model cascades",
 lead: "Send each query to a cheap proxy model first; if it's confident, use its answer; if not, escalate to an expensive oracle. The threshold is tuned so the cascade still agrees with the oracle at a target rate.",
 analogy: {emoji: "🏥", title: "hospital triage", paras: [
  "A nurse handles routine cases she's sure about. Anything unusual goes to the senior doctor. The senior doctor's time is saved for the cases that need it, without worse outcomes."],
  punch: "Easy cases cheap, hard cases expert."},
 why: {compare: {head: ["Proxy handles", "Oracle 20× pricier: cost vs oracle-only"], rows: [["90%", "≈ 15%"], ["80%", "≈ 25%"], ["40%", "≈ 65%"], ["5%", "≈ 100% (no saving)"]]}},
 steps: ["Have good accuracy with the oracle first.", "Get proxy confidence (logprobs).", "Tune the threshold on labelled dev data.", "Validate agreement on held-out data.", "Monitor escalation rate in production."],
 uses: [
  {t: "LLM judge (pass/fail)", rows: [["Proxy", "Small model"], ["Oracle", "Frontier model"]]}],
 tools: "APIs with logprobs, a labelled dev set, a threshold script.",
 helps: ["10–100× cost cuts on classification-like tasks"],
 hurts: ["Open-ended generation (experimental); low proxy coverage"],
 oneliner: "Once accuracy is good, I cut cost with a model cascade: a cheap proxy answers when its logprob confidence clears a threshold tuned to keep agreement with the expensive oracle, and uncertain cases escalate.",
 hook: "Easy cases cheap, hard cases expert."
},
{
 id: "logprob-confidence", emoji: "📉", name: "Confidence from log probabilities",
 lead: "Many LLM APIs return the log probability of each generated token. For classification, exponentiate and normalise the logprobs of the possible answers to get a confidence score (e.g., True 0.90 vs False 0.10 → 90% confident).",
 analogy: {emoji: "🙋", title: "a student's raised hand", paras: [
  "A student who shoots a hand up instantly is confident; one who half-raises it is unsure. Logprobs let you see how high the model's hand went."],
  punch: "How high did the hand go?"},
 why: {compare: {head: ["Logprob", "Probability"], rows: [["−0.1", "≈ 0.90"], ["−0.7", "≈ 0.50"], ["−2.3", "≈ 0.10"]]}},
 steps: ["Request logprobs for the answer token(s).", "Convert: p = e^logprob.", "Normalise across the allowed answers.", "Use the top answer's share as confidence.", "Compare with a tuned threshold."],
 uses: [
  {t: "True/False judge", rows: [["logprob True", "−0.1"], ["Confidence", "90%"]]}],
 tools: "Provider logprob options.",
 helps: ["Routing and cascades", "Flagging uncertain judge calls for human review"],
 hurts: ["Long generated text (less reliable heuristics)"],
 oneliner: "For classification outputs I turn token logprobs into a normalised confidence score and use it to decide whether to trust a cheap model or escalate.",
 hook: "How high did the hand go?"
},
{
 id: "cascade-threshold", emoji: "🎚️", name: "Tuning the cascade threshold",
 lead: "On a labelled dev set, sort the proxy's predictions by confidence, simulate every threshold (keep above, escalate below), and pick the lowest threshold that meets your accuracy target, per class; if none does, always escalate that class.",
 analogy: {emoji: "🚪", title: "a bouncer setting the ID rule", paras: [
  "If the bouncer checks IDs for everyone, the queue crawls. If he checks nobody, trouble gets in. He finds the lowest-effort rule that still keeps the club safe, and a stricter rule for the riskier crowd."],
  punch: "The loosest rule that still keeps you safe."},
 why: {paras: ["A threshold picked by gut either wastes money (too strict) or lowers quality (too loose). Tuning on labelled data makes the trade-off explicit and meets a stated target."]},
 steps: ["Run proxy on labelled dev data.", "Group by predicted class.", "Sort by confidence; simulate thresholds.", "Choose lowest t meeting the target.", "Fallback to always-escalate if none; validate on test."],
 uses: [
  {t: "Pass class", rows: [["Target", "95% agreement"], ["t", "0.82"]]},
  {t: "Fail class", rows: [["Result", "No t works → always escalate"]]}],
 tools: "A short script over dev predictions.",
 helps: ["Explicit accuracy–cost trade-off"],
 hurts: ["Unrepresentative dev data"],
 oneliner: "I tune cascade thresholds per class on labelled dev data, choosing the lowest confidence that still meets the accuracy target versus the oracle, and always escalate classes where no threshold works.",
 hook: "The loosest rule that still keeps you safe."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "accuracy-ladder": {
  alt: "A ladder with three rungs labelled quick wins, structural, advanced; a person on the lowest rung; each rung shows a small example.",
  key: [["Bottom rung", "prompt quick wins"], ["Middle rung", "structural changes"], ["Top rung", "fine-tuning / optimisation"]],
  draw: I => [
   `<path d="M200 270 L200 30 M320 270 L320 30" class="thick" fill="none"/>`,
   ...[["advanced", 60], ["structural", 140], ["quick wins", 220]].map(([t, y]) => [`<path d="M200 ${y} H320" class="thick" fill="none"/>`, I.tag(450, y, t, {w: 120, soft: t !== "quick wins"})]),
   I.person(260, 210, {c: "orange"}),
   I.text(90, 60, "fine-tune", {size: 13}), I.text(90, 140, "decompose", {size: 13}), I.text(90, 220, "clarify rule", {size: 13})
  ]},
 "task-decomposition": {
  alt: "One big box labelled 'do everything' splits into three smaller boxes in a row: intent, tool, summary, each with a tick.",
  key: [["Big box", "monolithic prompt"], ["Three boxes", "focused calls"], ["Ticks", "per-step evals"]],
  draw: I => [
   I.box(200, 20, 200, 60, "do everything", {dim: true}),
   I.arrow(300, 84, 300, 120),
   ...[["intent", 0], ["tool", 1], ["summary", 2]].map(([t, i]) => [I.box(60 + i * 180, 130, 140, 60, t, {titleY: 34, accent: i === 1}), I.tick(130 + i * 180, 220)]),
   I.arrow(204, 160, 236, 160), I.arrow(384, 160, 416, 160),
   I.tag(300, 270, "one job per station", {w: 160})
  ]},
 "prompt-caching": {
  alt: "Two prompt bars: the top has a long orange 'static' segment first then a short 'dynamic' segment, marked cached; the bottom starts with 'date/user' and has no cache.",
  key: [["Orange block first", "cacheable static prefix"], ["Grey block first", "changing prefix, no cache"]],
  draw: I => [
   `<rect x="40" y="60" width="360" height="50" rx="8" class="f-orange"/>`, `<rect x="400" y="60" width="160" height="50" rx="8" class="box"/>`,
   I.text(220, 85, "system + task + examples", {size: 14, weight: 600}), I.text(480, 85, "user msg", {size: 13}), I.tick(575, 50),
   `<rect x="40" y="170" width="160" height="50" rx="8" class="box"/>`, `<rect x="200" y="170" width="360" height="50" rx="8" class="box-d"/>`,
   I.text(120, 195, "date + user", {size: 13}), I.text(380, 195, "system + task", {size: 14}), I.cross(575, 160),
   I.tag(220, 135, "cached: 50–90% off", {w: 170}), I.tag(300, 255, "unchanging part first", {w: 180})
  ]},
 "model-cascade": {
  alt: "Queries enter a small 'proxy' box; most exit right as answers; a few go down a dashed arrow to a big 'oracle' box.",
  key: [["Small box", "cheap proxy model"], ["Big box", "expensive oracle"], ["Dashed arrow", "uncertain queries escalate"]],
  draw: I => [
   I.stack(20, 150, 3, {w: 40, h: 50}), I.arrow(70, 125, 150, 125),
   I.box(155, 85, 130, 80, "proxy"), I.text(220, 145, "cheap", {size: 12}),
   I.arrow(289, 115, 470, 115, {accent: true, label: "confident (80%)", lx: 380, ly: 98}), I.box(475, 90, 100, 50, "answer"),
   I.arrow(220, 169, 220, 205, {dash: true}), I.box(130, 210, 180, 70, "oracle", {accent: true}), I.text(220, 260, "expensive", {size: 12}),
   I.arrow(314, 245, 525, 145, {curve: [470, 250]})
  ]},
 "logprob-confidence": {
  alt: "Two bars for True and False: True 0.90 tall, False 0.10 short, with logprob labels −0.1 and −2.3.",
  key: [["Tall bar", "high-probability answer"], ["Labels", "logprob → probability"]],
  draw: I => [
   `<path d="M120 240 H480" class="ar" fill="none"/>`,
   `<rect x="170" y="60" width="90" height="180" rx="8" class="f-orange"/>`, `<rect x="340" y="220" width="90" height="20" rx="6" class="f-soft"/>`,
   I.text(215, 260, "True", {size: 14, weight: 600}), I.text(385, 260, "False", {size: 14, weight: 600}),
   I.text(215, 45, "−0.1 → 0.90", {size: 13}), I.text(385, 200, "−2.3 → 0.10", {size: 13}),
   I.tag(520, 120, "90% sure", {w: 100})
  ]},
 "cascade-threshold": {
  alt: "A horizontal confidence scale from 0 to 1 with dots coloured by correct/incorrect; a vertical slider line at 0.82 splits 'escalate' (left) from 'keep' (right).",
  key: [["Dots", "proxy predictions on dev set"], ["Slider line", "chosen threshold"], ["Left / right", "escalate / keep"]],
  draw: I => [
   `<path d="M40 170 H560" class="ar" fill="none"/>`,
   ...[[70, 0], [120, 0], [170, 1], [220, 0], [270, 1], [330, 1], [380, 0], [430, 1], [470, 1], [510, 1], [545, 1]].map(([x, ok]) => `<circle cx="${x}" cy="150" r="9" class="${ok ? "f-good" : "f-bad"}"/>`),
   `<path d="M405 80 V200" class="ar-o" fill="none"/>`, I.text(405, 70, "t = 0.82", {size: 13, weight: 700}),
   I.tag(200, 230, "escalate to oracle", {w: 160, soft: true}), I.tag(490, 230, "keep proxy", {w: 110}),
   I.text(40, 195, "0", {size: 12}), I.text(560, 195, "1", {size: 12})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
