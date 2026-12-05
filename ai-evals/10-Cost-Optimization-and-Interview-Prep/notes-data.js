window.NOTES = {
brand: "Lesson 10 · Improve: accuracy + cost",
footer: "A visual explanation of Lesson 8 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (course recap, live vibe-coding of an annotation app, improving accuracy, reducing cost, model cascades with log probabilities), written from the class recording (transcribed) and slides, plus an interview question bank covering the whole AI Evals path on this site.",
hero: {
 h1: "Improve comes last for a reason: now you know which failures matter and can prove a fix worked. Then, once it's accurate, make it cheap.",
 lead: "The final lesson is the <b>Improve</b> phase. <b>Accuracy</b>: start with quick wins (clearer wording, 2–3 targeted examples, step-by-step reasoning), then structural changes (<b>task decomposition</b>, tuning RAG, clearer tool descriptions), and only then advanced ones (fine-tuning, DSPy-style prompt optimisation, human review loops). <b>Cost</b>: cheap models for easy tasks, fewer tokens, and <b>prompt caching</b> by putting static instructions first. The advanced move is a <b>model cascade</b>: a cheap proxy answers when it's confident (measured with <b>log probabilities</b>), and only unsure cases go to the expensive oracle, with the threshold tuned on labelled data to hit an accuracy target. The page ends with an <b>interview question bank</b> for the whole course.",
 three: "Fix accuracy cheapest-first: prompt wording and targeted examples, then decomposition, RAG and tool-description fixes, and only then fine-tuning or automated prompt optimisation, re-measuring with your evaluators each time. Cut cost with model routing, shorter inputs and outputs, and cache-friendly prompts (static prefix first). Once accuracy is good, a confidence-based cascade from a cheap model to an expensive one can save 10–100× while meeting a target agreement with the expensive model.",
 stations: [["recap", "Course recap", "Gulfs + lifecycle"], ["vibe", "Vibe-coding an annotation app", "Live demo"], ["acc", "Improving accuracy", "Quick → structural → advanced", 1], ["cost", "Reducing cost", "Routing, tokens, caching", 1], ["cache", "How prompt caching works", "Static prefix first"], ["cascade", "Model cascades", "Proxy → oracle", 1], ["logprob", "Confidence from logprobs", "And the threshold"], ["mindset", "From guesswork to engineering", "Start small"], ["interview", "Interview question bank", "Whole course"]]
},
sections: [
{id: "recap", nav: "Recap", part: "What the course covered", h2: "Three Gulfs, one lifecycle, and the pitfalls at every step",
 html: `<div class="grid2">
 <div class="card"><h4>Analyze (Lessons 1–3 here)</h4><p>Starting dataset (real or synthetic from dimensions) → open coding → axial coding into a failure taxonomy. For subjective criteria: several annotators, Cohen's kappa, alignment sessions.</p></div>
 <div class="card"><h4>Measure (Lessons 4–5)</h4><p>Code evaluators first; LLM judges for subjective criteria, built like ML models (train/dev/test, TPR/TNR) and bias-corrected in production.</p></div>
 <div class="card"><h4>Operate (Lessons 6, 8, 9)</h4><p>Stage-by-stage evals for RAG and agents; CI golden sets for known failures; online monitoring for unknown ones; custom review interfaces (~10× throughput).</p></div>
 <div class="card good"><h4>Pragmatism</h4><p>Hamel: if you see an obvious bug, like not giving the model today's date, just fix it. This isn't an academic checklist; the goal is a better product.</p></div>
 </div>`},
{id: "vibe", nav: "Vibe coding", part: "Live: vibe-coding an annotation app", h2: "Shreya built a NurtureBoss review app with a coding agent in about 35 minutes, and kept finding new things she wanted",
 html: `<div class="two"><div>
 <ul class="clean"><li>Exported real traces (\"[object Object]\" rows and all), described the app to a coding agent, let it pick its usual stack (FastAPI/Flask backend, HTML or React frontend).</li><li>Good principles appeared quickly: progress bar, saving annotations, expand/collapse for long system prompts.</li><li>Then her wishes grew as she used it: highlight words in the agent's reply that don't appear in any tool result (possible hallucinations), flag duplicate messages in red, a separate view for axial coding. "Criteria drift, in the flesh."</li></ul>
 </div><div>
 <div class="card"><h4>Deploying it for others</h4><p>Keep it simple: a traces table and a separate axial-codes table joined by trace ID, stored somewhere shared (a shared drive, Modal, Supabase if needed).</p></div>
 <div class="card"><h4>Agent style matters</h4><p>Shreya preferred agents that work more autonomously over ones where she felt like "a human in the loop" approving every step. Use whatever keeps you in flow.</p></div>
 <div class="card"><h4>Student reflection</h4><p>"It's always super annoying for regular folks to grok through traces" and "it would be great to compare two traces and say which is better": both are reasons to build your own tool.</p></div>
 </div></div>`},
{id: "acc", nav: "Accuracy", part: "Improving accuracy", h2: "Lowest effort, highest impact first; re-measure after every change",
 html: `<div data-w="accladder"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Task decomposition, the workhorse</h4><p>When naive prompt fixes stop working, break one big call into a chain of focused calls: (1) extract the user's intent, (2) call the tool, (3) summarise the result. Each step is easier to prompt and to evaluate.</p></div>
 <div class="card bad"><h4>Fine-tuning has running costs</h4><p>You need hundreds of good labelled examples for a recurring failure prompting can't fix. You may have to serve the model yourself (someone on call), and re-tune as base models improve.</p></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: fixing a slow kitchen</h4><p>First give clearer orders and show a sample plate (prompt fixes). Then split the work into stations: chopping, cooking, plating (decomposition). Only then retrain the chef for months (fine-tuning).</p></div>`},
{id: "cost", nav: "Cost", part: "Reducing cost", h2: "Providers charge per token, so pay for fewer, cheaper tokens",
 html: `<div class="two"><div>
 <div class="card"><h4>Route by difficulty</h4><p>Cheap models for easy tasks, expensive ones for hard tasks. Done well, this can cut cost <b>10–100×</b>.</p></div>
 <div class="card"><h4>Fewer input tokens</h4><p>Summarise long documents once with a cheap model, then let other calls work on the summary.</p></div>
 <div class="card"><h4>Fewer output tokens</h4><p>Ask for concise answers; use compact formats such as YAML or XML instead of JSON when not tool-calling.</p></div>
 <div class="card"><h4>Cache-friendly prompts</h4><p>Static instructions first, dynamic content after, so repeated requests share a cached prefix.</p></div>
 </div><div data-w="costcalc"></div></div>`},
{id: "cache", nav: "Prompt caching", part: "How KV caching works (and why prompt order matters)", h2: "Providers reuse computation for an identical prompt prefix and charge less for it",
 html: `<div class="two"><div>
 <p>Transformers compute <b>Key (K)</b> and <b>Value (V)</b> vectors for every token, which is expensive. A <b>KV cache</b> stores them. Providers reuse the cache only when the <b>beginning of the prompt is identical</b>, and charge a discounted rate (often <b>50–90% off</b>) for those cached tokens.</p>
 <div class="flowbox"><span class="n o">system prompt + task instructions + examples (static, cached)</span><span class="a">→</span><span class="n">retrieved docs, user message (dynamic)</span></div>
 <p><b>Rule:</b> always put static instructions and system prompts before dynamic content. Specify the task before the data, so the whole task prompt can be cached.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: a tailor's saved measurements</h4><p>The first visit takes time to measure you. Next time, the tailor reuses your saved measurements and only asks what's new. But if you insist on being measured from the top again, nothing is saved: keep the unchanging part first.</p></div>
 <div class="card bad"><h4>Common mistake</h4><p>Putting the user's message or today's date at the top of the prompt. Every request then has a different prefix and nothing caches.</p></div>
 </div></div>`},
{id: "cascade", nav: "Model cascades", part: "Advanced cost reduction: model cascades", h2: "If you already have good accuracy: let a cheap model answer when it's sure, escalate when it isn't",
 html: `<div class="two"><div>
 <div class="flowbox"><span class="n">query</span><span class="a">→</span><span class="n">proxy (cheap, fast)</span><span class="a">→ confident? →</span><span class="n o">return answer</span></div>
 <div class="flowbox"><span class="n">proxy unsure</span><span class="a">→</span><span class="n">oracle (expensive, accurate)</span><span class="a">→</span><span class="n o">return answer</span></div>
 <p><b>Goal:</b> find a confidence threshold T such that the cascade's outputs agree with the oracle at a target rate (e.g., 90–95%), while sending as few queries as possible to the oracle.</p>
 <p>Most reliable for <b>classification</b> (pass/fail, true/false, A/B/C), which includes LLM judges. For open-ended generation it's experimental.</p>
 </div><div data-w="cascadedemo"></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: a hospital's triage</h4><p>A nurse handles routine cases she's confident about. Anything unusual goes to the senior doctor. The senior doctor's time is saved for cases that need it, and patient outcomes stay just as good.</p></div>`},
{id: "logprob", nav: "Logprobs + threshold", part: "Measuring confidence and tuning the threshold", h2: "Log probabilities tell you how sure the model was; labelled data tells you how sure is sure enough",
 html: `<div class="two"><div>
 <h4>Logprobs</h4><p>Most LLM APIs can return the log of the probability the model gave each token. Closer to 0 = more confident. Probability 0.9 ≈ logprob −0.1; probability 0.1 ≈ logprob −2.3.</p>
 <div class="term"><span class="d"># True/False judgement from the proxy</span>
logprob(<span class="y">"True"</span>)  = -0.1  →  e^-0.1 ≈ 0.90
logprob(<span class="y">"False"</span>) = -2.3  →  e^-2.3 ≈ 0.10
confidence(True) = 0.90 / (0.90 + 0.10) = <span class="a">90%</span></div>
 <p class="note">For open-ended text, heuristics like average logprob per token exist but are less reliable.</p>
 </div><div data-w="threshold"></div></div>`},
{id: "mindset", nav: "Mindset", part: "From guesswork to engineering", h2: "From prompt-and-pray to an evaluation-driven discipline",
 html: `<div class="grid2">
 <div class="card good"><h4>Start small</h4><p>No massive platform needed. Pick <b>one</b> failure mode you care about, build <b>one</b> simple evaluator, make <b>one</b> targeted improvement.</p></div>
 <div class="card"><h4>The mindset matters most</h4><p>Embrace iteration, be rigorous with data, and never lose sight of the user's definition of quality.</p></div>
 <div class="card"><h4>There's not only one way</h4><p>Hamel: even if one of your judges uses a Likert scale instead of binary, or you deviate from the course, it's fine. Commit to improving the product and you'll succeed.</p></div>
 </div>`},
{id: "interview", nav: "Interview bank", part: "Interview question bank: the whole AI Evals path", h2: "Questions an Applied AI interviewer is likely to ask, with the shape of a strong answer",
 html: `<div data-w="bank"></div>`}
],
widgets: {
 accladder: {type: "steps", title: "Accuracy improvements, cheapest first (from the slides)", items: [
  ["Quick win · Prompt refinement", "<p>Clarify ambiguous wording; add 2–3 targeted few-shot examples aimed at specific failures; role guidance (\"You are a careful tax advisor…\").</p>"],
  ["Quick win · Step-by-step reasoning", "<p>Show an example of thinking step by step; big gains on logic and planning tasks.</p>"],
  ["Structural · Task decomposition", "<p>Split one complex call into a chain of focused calls.</p>"],
  ["Structural · Tune RAG", "<p>Often the problem is retrieval: chunking, number of documents, or making retrieval agentic.</p>"],
  ["Structural · Fix tool misuse", "<p>Bad arguments? Clarify tool descriptions, parameters and formats. The Gulf of specification applies to tools too.</p>"],
  ["Advanced · Fine-tuning", "<p>Hundreds of good examples for a recurring failure prompting can't fix; locks behaviour in; ongoing cost.</p>"],
  ["Advanced · Systematic prompt optimisation", "<p>Treat the prompt as tunable: A/B tests, DSPy, against your golden eval set.</p>"],
  ["Advanced · Human review loops", "<p>For high-stakes tasks, regular human review keeps feeding new examples into eval sets.</p>"]]},
 costcalc: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Prompt caching savings (illustrative)</h4>
  <label class="field"><span>Requests per day: <b id="vr">100,000</b></span><input type="range" id="r" min="1000" max="1000000" step="1000" value="100000"></label>
  <label class="field"><span>Static prefix tokens (instructions, examples): <b id="vs">3000</b></span><input type="range" id="s" min="0" max="20000" step="100" value="3000"></label>
  <label class="field"><span>Dynamic tokens per request: <b id="vd">800</b></span><input type="range" id="d" min="50" max="10000" step="50" value="800"></label>
  <label class="field"><span>Cached-token discount: <b id="vk">90</b>%</span><input type="range" id="k" min="0" max="90" step="5" value="90"></label>
  <div class="ctx" id="cout"></div>`;
  const price = 3 / 1e6;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const r = g("r"), s = g("s"), d = g("d"), k = g("k") / 100;
   el.querySelector("#vr").textContent = r.toLocaleString(); el.querySelector("#vs").textContent = s; el.querySelector("#vd").textContent = d; el.querySelector("#vk").textContent = Math.round(k * 100);
   const noCache = r * (s + d) * price * 30, withCache = r * (s * (1 - k) + d) * price * 30;
   el.querySelector("#cout").innerHTML = [["Input cost/month, no caching", noCache, ""], ["With static prefix cached", withCache, "o"]].map(([l, v, c]) => `<div class="ctxrow"><span>${l}</span><div class="t"><i class="${c}" style="width:${noCache ? v / noCache * 100 : 0}%"></i></div><span class="v">$${v.toFixed(0)}</span></div>`).join("") + `<p style="margin:8px 0 0">At an illustrative $3 per million input tokens: caching the static prefix saves about <b>$${(noCache - withCache).toFixed(0)} a month</b> (${noCache ? ((1 - withCache / noCache) * 100).toFixed(0) : 0}%). Only works if the static part comes first.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 cascadedemo: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Cascade economics (illustrative)</h4>
  <label class="field"><span>Share the proxy handles confidently: <b id="vh">80</b>%</span><input type="range" id="h" min="0" max="100" value="80"></label>
  <label class="field"><span>Oracle cost ÷ proxy cost: <b id="vx">20</b>×</span><input type="range" id="x" min="2" max="100" value="20"></label>
  <div class="ctx" id="xout"></div>`;
  const draw = () => { const h = +el.querySelector("#h").value / 100, x = +el.querySelector("#x").value;
   el.querySelector("#vh").textContent = Math.round(h * 100); el.querySelector("#vx").textContent = x;
   const cas = 1 + (1 - h) * x, rel = cas / x;
   el.querySelector("#xout").innerHTML = `<div class="ctxrow"><span>Oracle only</span><div class="t"><i style="width:100%"></i></div><span class="v">100%</span></div><div class="ctxrow"><span>Cascade</span><div class="t"><i class="o" style="width:${Math.min(100, rel * 100)}%"></i></div><span class="v">${(rel * 100).toFixed(0)}%</span></div><p style="margin:8px 0 0">Every query pays for the proxy; ${Math.round((1 - h) * 100)}% also pay for the oracle. Cost ≈ <b>${(rel * 100).toFixed(0)}%</b> of oracle-only${rel > 1 ? ": worse! The proxy must handle enough queries to pay for itself." : "."}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 threshold: {type: "steps", title: "Tuning the cascade threshold (greedy sketch)", items: [
  ["1 · Gather data", "<p>Run the proxy on a labelled dev set. For each example predicted as class A, keep (confidence, true label).</p>"],
  ["2 · Sort", "<p>Sort class-A predictions by confidence, low to high.</p>"],
  ["3 · Simulate thresholds", "<p>For each candidate t: keep predictions with confidence ≥ t, escalate the rest (assume the oracle gets them right). Compute accuracy.</p>"],
  ["4 · Pick the lowest t that meets the target", "<p>Lowest threshold = most queries kept on the cheap model.</p>"],
  ["5 · Fallback", "<p>If no t meets the target, set it to infinity: always escalate that class.</p>"],
  ["6 · Repeat per class", "<p>For generative tasks, treat everything as one group and score proxy outputs pass/fail against a gold answer (often with an LLM judge).</p>"]]},
 bank: {type: "tabs", title: "Interview question bank", items: [
  ["Foundations", "<h4>Lessons 1–2</h4><ul class='clean'><li><b>How do you know your LLM feature works?</b> Product evals on realistic data; Analyze → Measure → Improve; not leaderboards.</li><li><b>What are the Three Gulfs?</b> Comprehension, specification, generalization; each has a different fix.</li><li><b>How do you find what's failing?</b> ~100 traces, open coding on first upstream failure, axial coding into a taxonomy, saturation.</li><li><b>How do you generate test queries with no users?</b> Dimensions → tuples → natural queries, reviewed.</li><li><b>Why pass/fail over 1–5?</b> Easier to define, agree on, act on and align judges to.</li></ul>", ''],
  ["Labels + judges", "<h4>Lessons 3–5</h4><ul class='clean'><li><b>Who defines good?</b> A benevolent dictator where possible; else a team with Cohen's kappa ≥ 0.6.</li><li><b>Spec vs generalization failure?</b> Fix the prompt vs build an evaluator.</li><li><b>How do you build an LLM judge?</b> One binary criterion, definitions, train-split examples, JSON reasoning → answer; train/dev/test.</li><li><b>How do you know the judge is right?</b> TPR and TNR on held-out test.</li><li><b>Your judge says 95%: real number?</b> θ̂ = (p_obs + TNR − 1)/(TPR + TNR − 1) with a bootstrap CI.</li></ul>", ''],
  ["RAG + agents", "<h4>Lesson 6</h4><ul class='clean'><li><b>How do you evaluate RAG?</b> Retrieval (recall@k, MRR/NDCG on adversarial synthetic sets) separately from generation (faithfulness, relevance); check coverage and sufficiency.</li><li><b>Debug an agent failing 20% of the time?</b> Traces, first failure, transition failure matrix; tool selection/args/execution/output checks.</li><li><b>Multi-turn?</b> Single-turn reproduction, N−1/N+1, simulated users.</li></ul>", ''],
  ["Data + review", "<h4>Lessons 7–8</h4><ul class='clean'><li><b>Where does your test data come from?</b> Scenarios (cold start), historical silver → golden, synthetic with care; matches the operational profile.</li><li><b>How big a test set?</b> Pilot variance, n ≈ (zσ/E)²; clearer rubric shrinks it.</li><li><b>How do humans keep reviewing at scale?</b> Custom review app, smart sampling, clusters, feed labels back.</li></ul>", ''],
  ["Production + cost", "<h4>Lessons 9–10</h4><ul class='clean'><li><b>Prevent regressions?</b> Golden-set CI with pinned judges.</li><li><b>Monitor quality live?</b> Traces, async judges on a sample with corrected rates, guardrails, three metric layers.</li><li><b>Prove ROI?</b> Eval → product → business stack, north-star metric.</li><li><b>Improve accuracy?</b> Prompt → decomposition/RAG/tools → fine-tune/optimise, re-measuring each time.</li><li><b>Cut cost 10×?</b> Routing, fewer tokens, cache-friendly prompts, confidence-based cascades.</li></ul>", ''],
  ["Answer pattern", "<h4>How to structure any eval answer</h4><ol class='steps'><li>Define good for this product (specs, failure modes).</li><li>Say where the data comes from.</li><li>Pick the cheapest trustworthy evaluator and say how you'd validate it.</li><li>Say how the number drives a decision (gate, alert, ROI).</li><li>Say how it stays fresh (drift, re-alignment, new cases).</li></ol>", '']]}
},
oneline: "Improve accuracy cheapest-first (prompt wording and targeted examples, reasoning, then decomposition, RAG and tool fixes, then fine-tuning or automated prompt optimisation), re-measuring each time; cut cost with routing, fewer tokens and cache-friendly prompts (static prefix first); and once accurate, use logprob-confidence model cascades with thresholds tuned on labelled data to answer easy cases cheaply while matching the expensive model.",
qa: [
 ["What's the order of accuracy fixes?", "Prompt wording, targeted few-shots, step-by-step reasoning; then task decomposition, RAG tuning, tool descriptions; then fine-tuning, prompt optimisation, human review loops.", ""],
 ["What is task decomposition?", "Splitting one complex LLM call into a chain of focused calls (intent → tool → summary), each easier to prompt and evaluate.", ""],
 ["When is fine-tuning justified?", "When a recurring failure can't be fixed by prompting and you have hundreds of good examples, accepting serving and re-tuning costs.", ""],
 ["Name simple cost reductions.", "Cheap models for easy tasks, summarising long inputs once, concise or compact outputs, cache-friendly prompts.", ""],
 ["How does prompt caching work?", "Providers reuse KV computations for an identical prompt prefix and discount those tokens, so static instructions must come first.", ""],
 ["What is a model cascade?", "A cheap proxy answers when confident; uncertain cases escalate to an expensive oracle.", ""],
 ["How do you measure proxy confidence?", "Log probabilities of the output tokens, normalised across the possible answers (e.g., True vs False).", ""],
 ["How do you set the cascade threshold?", "On a labelled dev set, simulate thresholds and choose the lowest that meets the accuracy target versus the oracle; fall back to always-escalate if none do.", ""],
 ["Where do cascades work best?", "Classification tasks with few output tokens, including LLM judges; open-ended generation is experimental.", ""],
 ["Why can a cascade cost more than the oracle?", "Every query pays for the proxy; if too many escalate, the total exceeds oracle-only.", ""],
 ["What's the one-line takeaway of the course?", "Move from prompt-and-pray to evaluation-driven engineering: analyze, measure, improve, repeatedly.", ""],
 ["How should you start at a new job?", "Pick one failure mode, build one evaluator, make one improvement.", ""]
],
gloss: [
 ["Improve phase", "Fixing failures after analyzing and measuring them."],
 ["Task decomposition", "Breaking one complex call into several focused calls."],
 ["Fine-tuning", "Further training a model on your examples."],
 ["DSPy", "A framework for programmatic prompt optimisation."],
 ["Model routing", "Sending tasks to cheaper or more capable models by difficulty."],
 ["KV cache", "Stored key/value computations reused for identical prompt prefixes."],
 ["Prompt caching", "Provider discounts on repeated identical prefixes."],
 ["Model cascade", "Proxy model first, oracle model when the proxy is unsure."],
 ["Proxy model", "The cheap, fast first model in a cascade."],
 ["Oracle model", "The expensive, accurate fallback model."],
 ["Log probability", "The log of the probability a model gave a token."],
 ["Confidence threshold", "The minimum confidence to accept the proxy's answer."]
]
};
