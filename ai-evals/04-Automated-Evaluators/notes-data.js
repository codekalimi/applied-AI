window.NOTES = {
brand: "Lesson 04 · Automated evaluators",
footer: "A visual explanation of Lesson 4 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (what to measure, code-based evaluators, LLM-as-judge prompts, splitting labelled data), plus Module 4 of Stella Liu and Amy Chen's AI Evals Certification (quantitative evals, metric types, the Tutor Bot metrics, choosing a judge model and rubric, decision gates). Written from the class recordings (transcribed) and the lesson slides.",
hero: {
 h1: "Before building an evaluator, ask: is this failure because my prompt never said the rule? Then fix the prompt. Build evaluators for the failures that remain after the rule is clear.",
 lead: "Lesson 4 starts the <b>Measure</b> phase. First sort failure modes into <b>specification failures</b> (fix the prompt, no evaluator needed yet) and <b>generalization failures</b> (the instruction was clear, the model still fails: build an evaluator). Then build the cheapest evaluator that works: <b>code-based checks</b> for objective rules, and an <b>LLM-as-judge</b> for subjective ones, with a prompt made of four parts (one narrow criterion, pass/fail definitions, few-shot examples, structured output). Split your labels into <b>train / dev / test</b> like in ML. The certification adds <b>which metrics to pick</b> (app vs component; performance, quality, safety, UX), the <b>Tutor Bot</b> metric plan, how to <b>choose the judge model</b>, and how evals feed <b>decisions</b>.",
 three: "Fix specification failures in the prompt first; build evaluators for generalization failures. Prefer code checks (fast, cheap, deterministic) and use an LLM judge only for subjective criteria, one narrow binary criterion per judge, with precise pass/fail definitions, a few train-set examples and JSON output with reasoning before the answer. Never let dev or test examples into the judge prompt.",
 stations: [["what", "Spec vs generalization", "Fix the prompt first", 1], ["why", "Why automate", "Prevalence + fast re-checks"], ["code", "Code-based evaluators", "Objective, cheap, deterministic", 1], ["judge", "LLM-as-judge", "For subjective checks"], ["prompt", "The judge prompt", "Four parts", 1], ["split", "Train / dev / test", "Don't overfit your judge"], ["metrics", "Which metrics", "Map to the taxonomy"], ["model", "Choosing the judge model", "Fast, cheap, obedient, consistent"], ["decisions", "How evals drive decisions", "Trend, gate, regression"]]
},
sections: [
{id: "what", nav: "Spec vs generalization", part: "What should we measure?", h2: "Specification failure: you never told it. Generalization failure: you told it clearly and it still failed",
 html: `<div class="two"><div>
 <div class="card"><h4>Specification failure → fix the prompt</h4><p>NurtureBoss didn't send amenity photo links because the prompt never asked it to. Don't build an evaluator for that: add the instruction, then (cheaply) check how often links are missing.</p></div>
 <div class="card good"><h4>Generalization failure → build an evaluator</h4><p>The instruction is clear, yet the model fails on some inputs: it calls a tool that doesn't exist, ignores a stated constraint, gives a passive answer. These are what evaluators should track.</p></div>
 <p>It's a <b>spectrum</b>, not a bright line. Shreya's rule: if it's obvious you never said it (you didn't even give today's date), take the low-hanging fruit and fix the prompt.</p>
 </div><div>
 <div class="scroll"><table class="stack"><thead><tr><th>NurtureBoss failure mode</th><th>Type</th><th>Next step</th></tr></thead><tbody>
 <tr><td data-l="Mode"><b>Hallucinated tool invocation</b>: tries "reschedule" when only "schedule new" exists</td><td data-l="Type">Generalization</td><td data-l="Next">Code check (tool whitelist)</td></tr>
 <tr><td data-l="Mode"><b>Missing amenity photo links</b></td><td data-l="Type">Specification</td><td data-l="Next">Edit prompt, then measure</td></tr>
 <tr><td data-l="Mode"><b>Unhelpful response</b>: generic, passive answer to an ambiguous query</td><td data-l="Type">Generalization</td><td data-l="Next">LLM judge</td></tr>
 </tbody></table></div>
 <div class="analogy"><h4>Analogy: a new employee's mistakes</h4><p>If they didn't file the report because nobody told them it was due Friday, that's on the manager: tell them. If they were told clearly and still keep forgetting, that's when you start tracking it.</p></div>
 </div></div>`},
{id: "why", nav: "Why automate", part: "Why automated evaluators?", h2: "Two jobs: tell you how common each failure is, and re-check quickly after every change",
 html: `<div class="two"><div>
 <ol class="steps"><li><b>Quantify prevalence</b>: what share of traces show this failure mode?</li><li><b>Measure improvement fast</b>: after a prompt or pipeline change, re-run and see if the number moved.</li></ol>
 <p>Building a good judge takes effort, but it's mostly a <b>one-time cost</b>. Once trusted, you can run it on any unlabelled trace. Hamel: a good LLM judge is "basically taking yourself and putting you in a box".</p>
 </div><div>
 <div class="card"><h4>Code or judge?</h4><ul class="clean"><li><b>Code-based</b>: logic you write. Objective, rule-based checks.</li><li><b>LLM-as-judge</b>: another LLM with a careful prompt. Subjective, nuanced checks (helpfulness, tone, faithfulness).</li></ul><p>A student's written homework said it best: <b>use programmatic evals instead of LLM judges whenever you can</b>.</p></div>
 </div></div>`},
{id: "code", nav: "Code evals", part: "Code-based evaluators", h2: "When the failure is clear-cut, write a function: fast, cheap, deterministic, explainable",
 html: `<div class="two"><div>
 <h4>Common examples</h4><ul class="clean"><li>Parsing structure: is it valid JSON? valid SQL?</li><li>Regex / string matching: required keyword present, forbidden one absent.</li><li>Structural constraints: does the summary have exactly 3 bullets?</li><li>Tool execution errors.</li><li>Comparing to a golden reference value.</li></ul>
 <div class="card"><h4>Evaluators as guardrails</h4><p>Cheap code checks can run <b>in the critical path</b>: block or re-prompt before the user sees a bad output. Example: an internal SQL agent must not mention "Snowflake" or "Postgres" to customers, so a keyword check blocks it.</p></div>
 </div><div>
 <div class="term"><span class="d"># Hallucinated tool invocation: whitelist your tools</span>
ALLOWED = {<span class="y">"get_tour_availability"</span>, <span class="y">"schedule_tour"</span>,
           <span class="y">"check_apartment_availability"</span>, <span class="y">"get_resident_balance"</span>}

<span class="a">def</span> eval_tool_calls(trace):
    bad = [c.name <span class="a">for</span> c <span class="a">in</span> trace.tool_calls
           <span class="a">if</span> c.name <span class="a">not in</span> ALLOWED]
    <span class="a">return</span> {<span class="y">"pass"</span>: <span class="a">not</span> bad, <span class="y">"bad_tools"</span>: bad}
<span class="d"># can run online: on failure, re-prompt the agent</span></div>
 <div class="analogy"><h4>Analogy: the metal detector at the airport</h4><p>It doesn't judge your character; it checks one clear thing, instantly, for everyone. Use human security staff only for the judgement calls.</p></div>
 </div></div>`},
{id: "judge", nav: "LLM-as-judge", part: "LLM-as-judge", h2: "A separate LLM checks one narrow, subjective failure mode and says pass or fail",
 html: `<div class="two"><div>
 <p>Use a judge when the failure needs interpretation: is the response helpful? is the tone right? is the summary faithful (no invented content)?</p>
 <div class="card"><h4>Prerequisites</h4><ul class="clean"><li><b>One failure mode per judge</b>, well defined and scoped.</li><li>Bad: "Is this good?"</li><li>Bad: "Check A and B and C and D and E" → split into five judges.</li><li><b>Binary</b> pass/fail, so it's easier to align with your own labels.</li></ul></div>
 </div><div>
 <div class="card bad"><h4>Known challenges</h4><ul class="clean"><li><b>Bias</b> (e.g., favouring its own model family).</li><li><b>Inconsistency</b>: even at temperature 0, two runs can disagree. You can take the majority of several runs, but it costs more.</li><li><b>Cost</b> per call.</li></ul><p>Success depends on prompt design and <b>validation against human labels</b>.</p></div>
 <div class="analogy"><h4>Analogy: an exam moderator with a marking scheme</h4><p>A second teacher re-marks answer sheets using a written scheme. Good scheme, good moderator. Vague scheme ("give marks if it's good"), random marks.</p></div>
 </div></div>`},
{id: "prompt", nav: "Judge prompt", part: "The four parts of a judge prompt", h2: "Task and criterion, pass/fail definitions, few-shot examples, structured output",
 html: `<div class="two"><div data-w="judgeparts"></div>
 <div><div class="term"><span class="d"># Judge prompt: "Helpful response to ambiguous query"</span>
<span class="a">You are an expert evaluator.</span> Assess whether the leasing
agent's response to an ambiguous user query was sufficiently
helpful and proactive in guiding the user.

<span class="a">FAIL IF:</span> generic, passive, minimal new information, or
no clarifying question about the user's underlying need.
<span class="a">PASS IF:</span> acknowledges the ambiguity and proactively
clarifies needs, asks relevant follow-ups, or offers
concrete next steps.

<span class="a">Examples:</span> (2-3 pass, 2-3 fail, from the TRAIN split)

Respond in JSON:
{<span class="y">"reasoning"</span>: <span class="y">"<1-2 sentences>"</span>, <span class="y">"answer"</span>: <span class="y">"Pass"|"Fail"</span>}</div>
 <div class="card"><h4>Reasoning before answer</h4><p>Ask for the reasoning field first, then the verdict. Empirically it helps, and you can read why the judge decided.</p></div></div></div>
 <div data-w="fewshot"></div>`},
{id: "split", nav: "Train/dev/test", part: "Splitting labelled data", h2: "This is going to smell a lot like machine learning",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Split</th><th>Size</th><th>Used for</th></tr></thead><tbody>
 <tr><td data-l="Split"><b>Train</b></td><td data-l="Size">~10–20% (≈20 labels)</td><td data-l="Use">The only place few-shot examples come from</td></tr>
 <tr><td data-l="Split"><b>Dev</b></td><td data-l="Size">~40% (≈40)</td><td data-l="Use">Run the judge, compare with your labels, refine the prompt</td></tr>
 <tr><td data-l="Split"><b>Test</b></td><td data-l="Size">~40% (≈40)</td><td data-l="Use">One final, unbiased measure of judge accuracy. Never look during tuning</td></tr>
 </tbody></table></div>
 <div class="card"><h4>Measure two numbers, not one</h4><p><b>TPR</b> (true positive rate): when you said pass, how often did the judge say pass? <b>TNR</b> (true negative rate): when you said fail, how often did the judge say fail? Pay attention to both. Lesson 5 goes deep on this.</p></div>
 </div><div>
 <div class="card bad"><h4>Do not overfit</h4><ul class="clean"><li>Only <b>train</b> examples go in the prompt.</li><li>Only tune on <b>dev</b> accuracy.</li><li><b>No peeking</b> at test.</li><li>Prompt-optimisation tools are fine, if you keep the split.</li></ul></div>
 <div class="analogy"><h4>Analogy: practice papers vs the board exam</h4><p>Solved examples in the textbook (train), practice papers you mark yourself (dev), the real board paper you only see once (test). If you memorise the board paper in advance, your score means nothing.</p></div>
 </div></div>`},
{id: "metrics", nav: "Which metrics", part: "Certification: quantitative metrics", h2: "A short, focused set of metrics that maps to your error taxonomy",
 html: `<div class="two"><div>
 <div class="card"><h4>Good quantitative evals</h4><ol class="steps"><li>Map directly to error types in the taxonomy.</li><li>Fast to compute, so they run every iteration.</li><li>Agree with human judgement.</li><li>Rest on a test set with strong coverage.</li></ol></div>
 <div class="card"><h4>Software tests vs AI evals</h4><p><b>Deterministic</b> failures (same input, same wrong output) are usually code bugs: use normal software tests. <b>Non-deterministic</b> behaviour (varies across runs and inputs) needs AI evals measured over distributions.</p></div>
 </div><div data-w="metrictypes"></div></div>`},
{id: "tutor", nav: "Tutor Bot metrics", part: "Certification case study: Tutor Bot metric plan", h2: "From taxonomy to metrics, then fill the gaps the taxonomy didn't show",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Error type</th><th>Metric</th><th>How</th></tr></thead><tbody>
 <tr><td data-l="Error">Direct solution (academic integrity)</td><td data-l="Metric">Direct-answer rate</td><td data-l="How">Curated test set of homework questions + judge</td></tr>
 <tr><td data-l="Error">Hallucination</td><td data-l="Metric">Faithfulness to retrieved context</td><td data-l="How">Judge (it's a RAG system)</td></tr>
 <tr><td data-l="Error">Retrieval failure</td><td data-l="Metric">Precision@k</td><td data-l="How">Labelled relevant documents</td></tr>
 <tr><td data-l="Error">Complexity mismatch (too shallow)</td><td data-l="Metric">Keep qualitative</td><td data-l="How">Hard to automate well; human review</td></tr>
 <tr><td data-l="Error"><i>Not seen in error analysis</i></td><td data-l="Metric">Latency, error rate, cost; data-privacy checks; crisis-response compliance</td><td data-l="How">Added for coverage: performance, safety, regulation</td></tr>
 </tbody></table></div>
 <p class="note">The taxonomy reflects what you saw, not everything that could go wrong. Check your metric list covers performance, quality, safety and UX before you finish.</p>`},
{id: "model", nav: "Judge model", part: "Certification: choosing the judge model and rubric", h2: "A good judge is fast, cheap, follows instructions and gives the same answer twice",
 html: `<div class="two"><div>
 <p>An LLM-as-judge metric has four parts: the <b>evaluator</b> (model), the <b>rubric</b>, the <b>test set</b> and the <b>pass/fail criteria</b>.</p>
 <ul class="clean"><li><b>Cheap and fast</b>: judges run on every iteration. Slow, reasoning-heavy models defeat the purpose (the certification's view).</li><li><b>Strong instruction following</b>: the whole method assumes it applies your rubric.</li><li><b>Consistent</b>: same input, same score. Lower the temperature.</li></ul>
 <p>Most teams use a frontier provider's smaller model (a small GPT, Claude Haiku). Big companies in specialised domains sometimes train custom judges; most don't need to.</p>
 </div><div>
 <div class="card"><h4>A note on model choice</h4><p>The two courses lean differently. The certification prefers small fast judges; Hamel and Shreya's advice (Lesson 5) is to try a more capable model when alignment stalls. Both agree on the real rule: <b>whatever you pick, validate it against human labels</b>.</p></div>
 <div class="card"><h4>Point-wise rubric</h4><p>The certification focuses on point-wise scoring: clear instructions to grade one output against a standard, like marking a student's answer.</p></div>
 </div></div>`},
{id: "decisions", nav: "Decisions", part: "Certification: how evals drive decisions", h2: "Three uses, three kinds of decision rule",
 html: `<div data-w="gates"></div>
 <div class="card" style="margin-top:14px"><h4>Turning "is 0.85 good enough?" into a product question</h4><p>Picking a release threshold is one of the hardest parts. With a <b>representative test set</b> (close to production traffic), the question becomes a service-level one: <b>what's our SLO?</b> That belongs in the PRD, not in an engineer's gut.</p></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Things Hamel and Shreya stressed",
 html: `<div class="grid2">
 <div class="card"><h4>The legal-clause story</h4><p>Shreya specified clause extraction carefully, then found the model still missed things in a way that clearer instructions couldn't fix: a generalization failure worth an evaluator. Many others turned out to be missing instructions.</p></div>
 <div class="card"><h4>Write definitions from your open codes</h4><p>The pass/fail definitions for "helpful" weren't invented. They came from what error analysis showed: the agent said "sorry, I don't know" and stopped, instead of clarifying.</p></div>
 <div class="card"><h4>Anthropomorphise the judge</h4><p>Ask: if I were explaining this to a new human reviewer, which example would help most? That's your few-shot example. Hard, borderline examples teach more than easy ones.</p></div>
 <div class="card"><h4>Use LLMs to speed labelling, not replace it</h4><p>Hamel labelled ~30 traces for "every claim substantiated by a tool", got tired, and used an LLM to pre-label the rest for him to review. Augment your judgement; don't substitute it.</p></div>
 <div class="card"><h4>Random examples make a bad judge</h4><p>His demo judge, with five random passes and five random fails in the prompt, aligned poorly. Example choice matters, and you only find out by measuring on dev.</p></div>
 <div class="card"><h4>Split, split, split</h4><p>"If you take away anything: split your labelled data and don't leak test instances into building the judge prompt."</p></div>
 </div>`}
],
widgets: {
 judgeparts: {type: "steps", title: "Four parts of a strong judge prompt", items: [
  ["1 · Task and one criterion", "<p>\"Evaluate if the agent's response to an ambiguous query was helpful and proactive.\" One failure mode only.</p>"],
  ["2 · Precise pass/fail definitions", "<p>What counts as Pass (failure absent) and Fail (failure present), written from your open codes.</p>"],
  ["3 · Few-shot examples", "<p>2–3 passes and 2–3 fails, diverse and hard, from the <b>train</b> split only. Crucial for calibration.</p>"],
  ["4 · Structured output", "<p>JSON with a 1–2 sentence reasoning field first, then the Pass/Fail answer.</p>"]]},
 fewshot: {type: "quiz", title: "Pass or fail? User: \"I'm looking for a new apartment. Maybe one bedroom? What do you have?\"", items: [
  ["\"We have one-bedroom apartments available. They feature modern appliances, spacious layouts and community amenities. Standard lease terms are 12 months.\"", ["Pass", "Fail"], 1, "Factually fine but generic; doesn't try to narrow down what the user needs."],
  ["\"We have some lovely one-bedrooms! To find the best fit, what's your ideal move-in date or budget? Any must-haves, like a balcony or in-unit laundry?\"", ["Pass", "Fail"], 0, "Proactively asks clarifying questions toward a targeted recommendation."],
  ["\"Sorry, I'm not sure what you're looking for.\"", ["Pass", "Fail"], 1, "Passive and ends the conversation: the exact pattern error analysis found."],
  ["Your judge prompt checks helpfulness, tone, accuracy and formatting in one pass/fail. Problem?", ["None", "Too many criteria in one judge"], 1, "Split into separate judges so each verdict is clear and diagnosable."]]},
 metrictypes: {type: "tabs", title: "Ways to slice metrics (certification)", items: [
  ["By system level", "<h4>App vs component</h4><p><b>App-level</b>: treat the product as a black box (black-box testing). <b>Component-level</b> (agent-level): zoom into retrieval, a tool, one agent.</p>", ''],
  ["By aspect", "<h4>Four aspects</h4><ul class='clean'><li><b>Performance</b>: latency, cost, throughput.</li><li><b>Quality</b>: accuracy, correctness, task success.</li><li><b>Safety and guardrails</b>: policy compliance, risk prevention.</li><li><b>User experience</b>: clarity, tone, perceived helpfulness.</li></ul>", ''],
  ["By method", "<h4>Trade-offs</h4><p>Rule-based (cheapest, most reliable when applicable) → model-based reference metrics → simulations → LLM-as-judge (most flexible, needs calibration).</p>", '']]},
 gates: {type: "tabs", title: "Three uses of evals, three decision rules (certification)", items: [
  ["Eval-driven development", "<h4>Is it improving?</h4><p>No strict gate needed. Metrics moving in the right direction across iterations is the signal.</p>", ''],
  ["Release decisions", "<h4>Is it good enough to ship?</h4><p>Needs explicit pass/fail thresholds to move to pilot or deployment. Set them from an SLO on a representative test set.</p>", ''],
  ["Regression testing (CI/CD)", "<h4>Did anything break?</h4><p>Watch for unexpected drops. Stable or better: fine.</p>", '']]}
},
oneline: "Fix specification failures in the prompt and build evaluators for generalization failures; prefer code checks (structure, regex, whitelists, which can also guard the critical path), use one narrow binary LLM judge per subjective failure mode with a four-part prompt (criterion, pass/fail definitions, train-split few-shots, JSON with reasoning first), split labels train/dev/test, pick metrics that map to the taxonomy across performance, quality, safety and UX, and tie release thresholds to an SLO on a representative test set.",
qa: [
 ["Specification vs generalization failure?", "Specification: the prompt never stated the rule (fix the prompt). Generalization: the rule was clear but the model fails on some inputs (build an evaluator).", ""],
 ["Why build automated evaluators?", "To quantify how common each failure is and to re-measure quickly after every change.", ""],
 ["When code-based vs LLM judge?", "Code for objective, rule-based checks (cheap, deterministic); judge for subjective, nuanced ones.", ""],
 ["Give examples of code-based evaluators.", "JSON/SQL validity, regex for required or forbidden content, structural constraints, tool execution errors, tool whitelists.", ""],
 ["What are the four parts of a judge prompt?", "One task and criterion, precise pass/fail definitions, few-shot examples, structured output with reasoning then answer.", ""],
 ["Why one criterion per judge?", "Multi-criteria verdicts are ambiguous and impossible to diagnose; split into separate judges.", ""],
 ["How do you split labels for a judge?", "~10–20% train (few-shots), ~40% dev (iterate), ~40% test (final unbiased TPR/TNR); never leak dev/test into the prompt.", ""],
 ["What are TPR and TNR for a judge?", "TPR: share of human passes the judge calls pass. TNR: share of human fails the judge calls fail.", ""],
 ["Can an evaluator be a guardrail?", "Yes: cheap code checks can run in the critical path to block or re-prompt bad outputs.", ""],
 ["What makes a good judge model?", "Fast, cheap, strong at instruction following, consistent; validated against human labels.", ""],
 ["How do you set a release threshold?", "Use a representative test set and translate the threshold into an SLO defined in the PRD.", ""],
 ["Software tests vs AI evals?", "Deterministic failures are code bugs for software tests; non-deterministic model behaviour needs AI evals over distributions.", ""]
],
gloss: [
 ["Specification failure", "Failure because the prompt never stated the rule."],
 ["Generalization failure", "Failure despite a clear instruction."],
 ["Code-based evaluator", "A deterministic function that checks an output."],
 ["LLM-as-judge", "An LLM prompted to evaluate another system's output."],
 ["Guardrail", "A check in the critical path that blocks or fixes bad outputs."],
 ["Few-shot examples", "Labelled examples placed in a prompt to calibrate it."],
 ["Train / dev / test split", "Separate labelled sets for prompt examples, tuning and final measurement."],
 ["TPR", "True positive rate: judge says pass when humans say pass."],
 ["TNR", "True negative rate: judge says fail when humans say fail."],
 ["Data leakage", "Test examples influencing the thing being tested."],
 ["App-level vs component-level metric", "Black-box product metric vs metric for one part."],
 ["SLO", "Service-level objective: the target a system must meet."],
 ["Regression testing", "Checking that a change didn't make things worse."]
]
};
