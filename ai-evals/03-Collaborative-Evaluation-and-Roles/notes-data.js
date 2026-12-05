window.NOTES = {
brand: "Lesson 03 · Collaborative evals",
footer: "A visual explanation of Lesson 3 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (more error analysis, multi-turn gotchas, collaborative evaluation), plus Module 2 of Stella Liu and Amy Chen's AI Evals Certification (the evals framework, scope, roles, human vs automated evaluation). Written from the class recordings (transcribed) and the lesson slides.",
hero: {
 h1: "When 'good' is subjective, one person's labels aren't enough, and too many people's labels are a mess. Lesson 3 is about getting everyone to the same definition of good.",
 lead: "Part 1 finishes <b>error analysis</b>: layers of <b>tool-call errors</b>, iterating axial coding into a hierarchy, and <b>multi-turn gotchas</b> (reduce to a single-turn test, truncate to N−1 turns, perturb real traces). Part 2 is <b>collaborative evaluation</b>: a <b>benevolent dictator</b> where possible, otherwise a workflow of independent labels, <b>inter-annotator agreement</b> (Cohen's kappa ≥ 0.6) and alignment sessions that fix the <b>rubric</b>, not the labels. The certification adds the <b>evals framework</b> (qualitative → quantitative → experiments → analytics), how to <b>scope</b> an eval project from the PRD, <b>who does what</b> on an evals team, and <b>human vs automated</b> methods.",
 three: "Finish error analysis in about two rounds, isolating multi-turn failures by reproducing them in a single turn or from the N−1 context. Prefer one principal domain expert who defines good; if you need several annotators, have them label the same 20–50 traces independently, measure agreement with Cohen's kappa, and refine the rubric until kappa is at least 0.6. Evals are a team sport: PM sets the destination, UX and experts say what matters, data turns it into metrics, engineers act on results.",
 stations: [["tools", "Layers of tool errors", "Called? Right type? Right value?"], ["iterate", "Iterate the taxonomy", "Two rounds, hierarchy"], ["multi", "Multi-turn gotchas", "Single-turn, N−1, perturb", 1], ["why", "Why collaborate", "Subjective 'good'"], ["dictator", "Benevolent dictator", "One expert decides", 1], ["workflow", "Rubric workflow + kappa", "Agree beyond chance", 1], ["framework", "Evals framework + scope", "PRD → eval plan"], ["roles", "Who does what", "A self-driving car"], ["methods", "Human vs automated", "Same rubric, different judge"]]
},
sections: [
{id: "tools", nav: "Tool errors", part: "Homework highlight: evaluating tool calls", h2: "A tool call can fail at several layers, and each needs its own check",
 html: `<div class="two"><div>
 <ol class="steps"><li><b>Did the agent call the tool at all?</b> (or call one when it shouldn't)</li><li><b>Did it generate the right <i>type</i> of arguments?</b> An integer where a boolean was expected is a type mismatch.</li><li><b>Did it generate the right <i>values</i>?</b> Correct type, wrong city or wrong date.</li></ol>
 <div class="card"><h4>Cheap fix for layer 2</h4><p>Use <b>Pydantic</b> (Python) or <b>Zod</b> (TypeScript) for structured outputs and write validators. Type errors then fail loudly in code instead of silently in production.</p></div>
 </div><div>
 <div class="card"><h4>Stay grounded in what you saw</h4><p>A student's reflection, quoted on the slides: keep failure modes you've seen in the outputs and drop the ones you only imagined. Shreya sees teams list "hallucination" as their top failure because the world told them AI hallucinates; error analysis often shows something else.</p></div>
 <div class="analogy"><h4>Analogy: ordering food on an app</h4><p>Did you place an order at all? Did you fill the address box with an address (not your phone number)? Is it the <i>right</i> address? Three different mistakes, three different checks.</p></div>
 </div></div>`},
{id: "iterate", nav: "Iterate", part: "Error analysis, round two", h2: "Re-code until the taxonomy stops changing, about two rounds of open and axial coding",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Why annotate the whole trace?</b> Many errors only make sense in context, and an early mistake causes later ones.</li><li><b>First failure first.</b> Fixing it often fixes everything downstream. With experience you can label all <i>independent</i> failures in one pass.</li><li>Organise modes into a <b>hierarchy</b> if it helps: <i>handoff failures</i> → missed handoff, repetitive escalation attempts.</li><li>Stay at each step until saturation. <b>~2 rounds</b> is usually enough.</li><li>Goal: a table of failure modes with <b>trace IDs</b> for each.</li></ul>
 </div><div>
 <div class="card"><h4>What NurtureBoss actually found</h4><p>Most of their errors were around two tools, <b>handoff</b> and <b>rescheduling</b>, plus <b>conversation flow</b>. The class's own labels used different words but landed on the same failure modes.</p></div>
 <div class="card"><h4>Why Shreya axial-codes by hand first</h4><p>Asking an LLM to group notes went off the rails in class (nested metadata, vague prompt). Doing a first pass yourself means you can judge the LLM's suggestions.</p></div>
 </div></div>`},
{id: "multi", nav: "Multi-turn", part: "Multi-turn gotchas", h2: "Nothing new in principle, but you need tricks to isolate and reproduce multi-turn failures",
 html: `<div class="two"><div data-w="multisteps"></div>
 <div><div class="card"><h4>Getting conversations to analyse</h4><p>Don't over-engineer synthetic multi-turn generation at first. Have your team role-play personas in a simple chat UI, 10–15 varied conversations each, until you have ~100. Later, put observed user behaviours into a system prompt for a simulated user.</p></div>
 <div class="card"><h4>Perturbation = data augmentation</h4><p>Change a real trace slightly (the user changes their mind mid-conversation, a different date, a typo) and re-run. Hamel's text-to-SQL example: rewrite the query <i>and</i> the schema together so the new pair stays valid. Works for single-turn, multi-turn, agents, anything.</p></div>
 <div class="analogy"><h4>Analogy: a mechanic chasing a noise</h4><p>The car rattles on a long drive. The mechanic first tries to reproduce it in the garage (single-turn). If it only happens after 20 minutes, they drive to minute 19 and listen repeatedly (N−1).</p></div></div></div>`},
{id: "why", nav: "Why collaborate", part: "Collaborative evaluation", h2: "'Helpful', 'tone', 'catchy': some qualities mean different things to different people",
 html: `<div class="two"><div>
 <p>So far one person (or a small team) decided what's correct. But:</p>
 <ul class="clean"><li>Subjective qualities like helpfulness, tone or creativity are read differently by different people.</li><li>One person has biases and blind spots, and may not hold all the needed expertise.</li><li>Even "everyday" products (shopping bot, recipe bot) hit this, not only medical or legal ones.</li></ul>
 <p><b>Collaborative evaluation</b> systematically involves several experts or stakeholders to define, refine and apply criteria consistently.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: judging a cooking competition</h4><p>Three judges taste the same biryani. One loves the spice, one finds it too hot, one cares about the rice. Before scoring, they agree what "excellent" means and taste a few dishes together. Then their scores mean something.</p></div>
 </div></div>`},
{id: "dictator", nav: "Benevolent dictator", part: "The benevolent dictator", h2: "Where you can, appoint one principal domain expert whose judgement defines good",
 html: `<div class="two"><div>
 <p>Hamel's term. In small and medium companies, pick a <b>principal domain expert</b>: the CEO for product vision, the lead psychologist for a mental-health AI, the lead teacher for an education tool. Their labels are ground truth.</p>
 <ul class="clean"><li><b>Why:</b> one consistent voice is fast and avoids endless debate.</li><li><b>Use a team instead</b> in large organisations, complex domains where nobody holds all perspectives, or when ground truth is genuinely fuzzy.</li><li>Even then, aim to iterate toward a small, streamlined set of annotators, ideally one.</li></ul>
 </div><div>
 <div class="card"><h4>Working with the expert</h4><p>If you're an engineer or technical PM, sit with the expert while they review, and build a mental model of how they decide. Show them the right information in a custom review screen (more in Lesson 8).</p></div>
 <div class="analogy"><h4>Analogy: the head chef tastes everything</h4><p>In a good restaurant, one head chef decides whether a dish leaves the kitchen. Not a committee vote at every plate.</p></div>
 </div></div>`},
{id: "workflow", nav: "Rubric + kappa", part: "The collaborative rubric workflow", h2: "Label independently, measure agreement, discuss disagreements to fix the rubric, repeat",
 html: `<div class="two"><div data-w="workflow"></div>
 <div data-w="kappa"></div></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Why not just percent agreement?</h4><p>If 90% of traces pass, two annotators who both say "pass" every time agree 90% by luck. Our data is usually unbalanced, so percent agreement flatters. <b>Cohen's kappa</b> subtracts the agreement expected by chance: κ = (Po − Pe) / (1 − Pe).</p></div>
 <div class="card"><h4>Reading kappa (Landis &amp; Koch)</h4><p>&lt; 0 poor · 0.21–0.40 fair · 0.41–0.60 moderate · 0.61–0.80 substantial · 0.81–1.00 almost perfect. <b>Aim for ≥ 0.6.</b> A perfect 1 is practically impossible; above 0.6 is good, especially in specialised domains.</p></div></div>`},
{id: "activity", nav: "Class activity", part: "Class activity: is this response helpful?", h2: "A simple rubric, a simple trace, and the class still disagreed",
 html: `<div class="two"><div>
 <div class="card"><h4>The trace</h4><p><b>User:</b> "I need a new place soon, maybe a 1-bed? What's good?"</p><p><b>Agent:</b> "One-bedroom apartments are very popular here! Our community is highly sought after due to its prime location and quiet environment. Many residents tell us they love the peaceful atmosphere. Do you have specific dates in mind for your move?"</p></div>
 <div class="card"><h4>Draft rubric: helpful response to ambiguous query</h4><p><b>Pass:</b> provides relevant information related to the query. <b>Fail:</b> irrelevant or no useful information.</p></div>
 </div><div>
 <div class="grid2"><div class="card good"><h4>Arguments for pass</h4><ul class="clean"><li>Mentions 1-beds</li><li>Community features</li><li>Asks about move dates</li></ul></div><div class="card bad"><h4>Arguments for fail</h4><ul class="clean"><li>No unit details or price</li><li>Doesn't answer "what's good"</li><li>No point of differentiation</li></ul></div></div>
 <div class="card"><h4>How to fix the rubric (not the label)</h4><ul class="clean"><li>Clarify wording: what counts as "relevant"?</li><li>Add pass/fail examples.</li><li>Add decision rules: "must ask at least one question about the user's apartment needs".</li><li>Agree how <b>proactive</b> the agent should be.</li><li>Split the criterion: <b>factual relevance</b> and <b>proactivity</b>.</li></ul></div>
 </div></div>
 <p class="note">Hamel, playing the property manager: "If I said this sentence to someone in person, would they feel they're about to book a tour?" That's the real definition of helpful here: moving down the sales funnel.</p>`},
{id: "framework", nav: "Framework + scope", part: "Certification: the evals framework and project scope", h2: "Qualitative → quantitative → experiments before launch; analytics after. And scope everything from the PRD",
 html: `<div class="two"><div>
 <div class="flowbox"><span class="n">qualitative evals<br>(error analysis)</span><span class="a">→</span><span class="n">quantitative evals<br>(automated, repeatable)</span><span class="a">→</span><span class="n">experiments / pilots<br>(gated)</span><span class="a">→</span><span class="n o">analytics after launch</span></div>
 <p>Before deployment this is <b>evaluation-driven development</b>. Experiments are expensive, so you only run them once the product clears a bar on qualitative and quantitative evals. After launch, monitor eval metrics <i>and</i> product and business metrics, or you'll optimise numbers that don't matter.</p>
 <div class="card"><h4>Scope: three questions</h4><ol class="steps"><li>What <b>business problem</b> does the product solve?</li><li>What's the <b>baseline</b> (status quo) you compare against?</li><li>What are the <b>pass/fail criteria</b>, and <b>who defines success</b>?</li></ol></div>
 </div><div>
 <div class="card"><h4>Tutor Bot scope (mini-PRD)</h4><ul class="clean"><li><b>Problem:</b> one TA for 200+ students; help is slow and uneven.</li><li><b>Baseline:</b> human TAs.</li><li><b>Key metric:</b> resolution rate without escalation.</li><li><b>Goals:</b> 24/7, step-by-step guidance aligned with course material, offload routine questions.</li><li><b>Veto holders:</b> a professor (teaching approach), the provost (learning outcomes), university IT (security, compliance).</li></ul></div>
 <div class="card bad"><h4>Scope out-of-scope behaviour too</h4><p>A support bot cancelled a subscription perfectly, then, asked off-topic questions, suggested NYC spots with "unobstructed views and strong winds". The team scoped only the happy path. Map the PRD to an eval plan that includes guardrails and release criteria.</p></div>
 </div></div>`},
{id: "roles", nav: "Roles", part: "Certification: who does what", h2: "Evals are cross-functional; a PM can coordinate but can't own it alone",
 html: `<div class="two"><div data-w="roles"></div>
 <div><div class="card"><h4>Google NotebookLM example (guest clip)</h4><p>For voice evals, the <b>PM</b> set the vision ("launch for Americans and Germans"). The <b>UX researcher</b> learned that Germans want more terseness and Americans more excitement. The <b>data scientist</b> made that measurable: a rubric ("too exciting? not enough?"), Gemini as an auto-rater, and raters from both groups to avoid bias.</p></div>
 <div class="analogy"><h4>Analogy: a self-driving car (from the course)</h4><p>PM in the driver's seat choosing the destination. UX as the sensors reading real conditions. Data team as the GPS making maps and signals. Experts as the local guide who knows the roads. Engineers as the mechanics who tune the car from the feedback.</p></div></div></div>`},
{id: "methods", nav: "Human vs automated", part: "Certification: evaluation methods", h2: "Human and automated evals use the same rubric; what differs is who judges",
 html: `<div data-w="methods"></div>
 <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th></th><th>Human evals</th><th>Automated evals</th></tr></thead><tbody>
 <tr><td data-l=""><b>Setup</b></td><td data-l="Human">Little technical work: rubric + reviewers</td><td data-l="Automated">Engineering to build and validate</td></tr>
 <tr><td data-l=""><b>Strengths</b></td><td data-l="Human">Nuance, context, user-perceived quality, edge cases</td><td data-l="Automated">Fast, cheap per run, repeatable, runs on every change</td></tr>
 <tr><td data-l=""><b>Weaknesses</b></td><td data-l="Human">Slow, expensive, hard to scale, varies across reviewers</td><td data-l="Automated">Misses nuance; judges need checking</td></tr>
 <tr><td data-l=""><b>Use for</b></td><td data-l="Human">Defining good, labels for judges, subjective qualities</td><td data-l="Automated">Scale, regression testing, monitoring</td></tr>
 </tbody></table></div>
 <p class="note">Human <b>evaluation</b> (judging outputs) isn't the same as <b>annotation</b> (creating training data), though the data can overlap: pairwise preferences can be eval data or DPO training data; rankings can train an RLHF reward model.</p>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Advice from Lesson 3",
 html: `<div class="grid2">
 <div class="card"><h4>Log everything in the session</h4><p>Multiple tool calls, retrieval, every turn: if it's not logged, you can't debug it.</p></div>
 <div class="card"><h4>No one-size-fits-all for multi-turn</h4><p>"Be smart about what you're doing, be judicious about when you're using the LLM, observe failures in the wild and then replicate them."</p></div>
 <div class="card"><h4>Binary helps agreement</h4><p>Every expert reads a Likert scale differently. Pass/fail criteria give two values to agree on, which makes kappa reachable.</p></div>
 <div class="card"><h4>Rubric first, judges later</h4><p>Only once the rubric gives high agreement should you build an LLM judge or hand labelling to others. A fuzzy rubric makes a fuzzy judge.</p></div>
 <div class="card"><h4>Don't jump to the prompt</h4><p>When "point of differentiation" came up as part of helpful, Shreya warned against stuffing it into the prompt immediately. You're still defining good; fixes come later.</p></div>
 <div class="card"><h4>Split broad criteria</h4><p>"Helpful" is too broad to agree on. Break it into parts (relevance, specificity, proactivity) that people can judge consistently.</p></div>
 </div>`}
],
widgets: {
 multisteps: {type: "steps", title: "Isolating a multi-turn failure", items: [
  ["1 · Collect ~100 conversations", "<p>Team role-plays personas in a chat UI, 10–15 each. Read them with normal error analysis.</p>"],
  ["2 · Try to reproduce in one turn", "<p>Shopping bot gives the wrong return policy at turn 4. Ask directly: \"Return policy for product X1000?\" Still wrong? It's a grounding/retrieval issue, not a multi-turn one.</p>"],
  ["3 · If it's truly multi-turn, truncate to N−1", "<p>Movie bot: user said \"I love sci-fi\", later bot suggests a rom-com. Cut the trace just before the failure and regenerate many times from that context. How often does it forget?</p>"],
  ["4 · Perturb real traces", "<p>User changes their mind mid-conversation, adds a typo, gives a different date. Tests robustness with realistic variations.</p>"]]},
 workflow: {type: "steps", title: "Collaborative rubric workflow (from the slides)", items: [
  ["1 · Assemble the team", "<p>2+ annotators with relevant expertise or stakeholder views.</p>"],
  ["2 · Draft the rubric", "<p>Define the criterion (\"Is the email tone appropriate?\") with initial pass/fail examples. Several criteria at once is fine.</p>"],
  ["3 · Pick a shared set", "<p>20–50 diverse traces, including tricky edge cases.</p>"],
  ["4 · Label independently", "<p>Crucial: no discussion. Disagreements surface rubric ambiguity.</p>"],
  ["5 · Measure agreement", "<p>Cohen's kappa for two raters on pass/fail.</p>"],
  ["6 · Alignment session", "<p>Discuss disagreements to refine the rubric, not just change labels.</p>"],
  ["7 · Revise and repeat", "<p>Update rubric, label new examples, re-measure until κ ≥ 0.6.</p>"],
  ["8 · Finalise", "<p>A documented rubric and a consensus-labelled gold dataset, ready for judges or other labellers.</p>"]]},
 kappa: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Cohen's kappa calculator (two annotators, pass/fail)</h4>
  <label class="field"><span>Both said PASS: <b id="ka">40</b></span><input type="range" id="a" min="0" max="100" value="40"></label>
  <label class="field"><span>Both said FAIL: <b id="kd">6</b></span><input type="range" id="d" min="0" max="100" value="6"></label>
  <label class="field"><span>A pass, B fail: <b id="kb">2</b></span><input type="range" id="b" min="0" max="50" value="2"></label>
  <label class="field"><span>A fail, B pass: <b id="kc">2</b></span><input type="range" id="c" min="0" max="50" value="2"></label>
  <div class="ctx" id="kout"></div>`;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const a = g("a"), b = g("b"), c = g("c"), d = g("d"), n = a + b + c + d || 1;
   ["a", "b", "c", "d"].forEach(k => el.querySelector("#k" + k).textContent = g(k));
   const po = (a + d) / n, pe = ((a + b) / n) * ((a + c) / n) + ((c + d) / n) * ((b + d) / n), k = pe === 1 ? 0 : (po - pe) / (1 - pe);
   const band = k < 0.21 ? "poor/slight" : k < 0.41 ? "fair" : k < 0.61 ? "moderate" : k < 0.81 ? "substantial" : "almost perfect";
   el.querySelector("#kout").innerHTML = [["Percent agreement Po", po], ["Chance agreement Pe", pe], ["Cohen's κ", Math.max(0, k)]].map(([t, v], i) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${i === 2 ? "o" : ""}" style="width:${v * 100}%"></i></div><span class="v">${(i === 2 ? k : v).toFixed(2)}</span></div>`).join("") + `<p style="margin:8px 0 0">κ = ${k.toFixed(2)}: <b>${band}</b>. ${k >= 0.6 ? "Good enough to build a judge on." : "Refine the rubric and re-label."} Try making PASS very common: Po stays high while κ drops.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 roles: {type: "tabs", title: "The evals team (certification)", items: [
  ["Product manager", "<h4>Vision and champion</h4><p>Defines what success looks like, secures resources, makes sure evals are prioritised. The orchestrator.</p>", ''],
  ["UX designer / researcher", "<h4>What matters to users</h4><p>Interviews and research turn the vision into user-centred, often qualitative, signals.</p>", ''],
  ["Data team", "<h4>Makes it measurable</h4><p>Turns qualitative goals into reproducible eval frameworks: automated evals, test sets, metrics.</p>", ''],
  ["Subject-matter experts", "<h4>Define correct</h4><p>Professors and TAs for Tutor Bot. They shape rubrics and label ground truth.</p>", ''],
  ["Engineers", "<h4>Act on results</h4><p>Often a supporting role in evals: they receive the findings and improve the system.</p>", ''],
  ["Veto holders", "<h4>Can stop the launch</h4><p>Identify them early: legal, compliance, IT security, the professor whose course it is.</p>", '']]},
 methods: {type: "tabs", title: "Evaluation methods (certification)", items: [
  ["Human: by format", "<h4>How people give feedback</h4><ul class='clean'><li><b>Point-wise</b>: rate one output (1–5 or pass/fail).</li><li><b>Pairwise</b>: which of two is better (the \"choose a response\" prompt in ChatGPT).</li><li><b>List-wise</b>: rank several options.</li></ul>", ''],
  ["Human: by objective", "<h4>What they check</h4><ul class='clean'><li><b>Task-based</b>: is the SQL query correct?</li><li><b>Rubric-based</b>: score against criteria.</li><li><b>Guardrail checks</b>: PII leakage, safety or policy violations.</li></ul>", ''],
  ["Rule-based", "<h4>Code decides</h4><p>Multiple choice (BBQ bias dataset), true/false (BoolQ), regex (does the answer contain the right IRS phone number?). Simple, cheap, very effective when the answer is clear.</p>", ''],
  ["Model-based (classic NLP)", "<h4>Compare to a reference</h4><ul class='clean'><li>Token overlap: BLEU, ROUGE, METEOR.</li><li>Semantic similarity: BERTScore, sentence-BERT.</li><li>Entailment (NLI): is the answer logically supported?</li></ul><p>All need a reference answer; fine for QA, weak for coding agents.</p>", ''],
  ["Simulation", "<h4>Pretend users or worlds</h4><p><b>User simulation</b>: an LLM plays a persona, useful for multi-turn. <b>Environment simulation</b>: fake tools and systems for agents, like self-driving car simulators.</p>", ''],
  ["LLM-as-judge", "<h4>A model applies the rubric</h4><p>The most popular method, but only one of many. Lesson 4 goes deep.</p>", '']]}
},
oneline: "Finish error analysis in about two rounds (isolating multi-turn failures via single-turn reproduction, N−1 truncation and perturbation), then make 'good' consistent: one benevolent-dictator expert where possible, otherwise independent labels, Cohen's kappa ≥ 0.6 and rubric-refining alignment sessions; scope evals from the PRD and run them as a cross-functional team using human and automated methods with the same rubric.",
qa: [
 ["What layers of tool-call errors are there?", "Whether the tool was called, whether the argument types are right, whether the argument values are right.", ""],
 ["How do you debug a failure at turn 4 of a conversation?", "Try reproducing it with a single-turn query; if it's truly multi-turn, truncate to the N−1 context and regenerate many times.", ""],
 ["What is trace perturbation?", "Slightly altering real traces (user changes mind, typos, new values) to generate realistic new test cases: data augmentation for LLM evals.", ""],
 ["What is a benevolent dictator in evals?", "A single principal domain expert whose judgement defines ground truth, used where possible for speed and consistency.", ""],
 ["Describe the collaborative rubric workflow.", "Draft rubric, shared set of 20–50 traces, independent labels, measure IAA, alignment sessions that refine the rubric, repeat until κ ≥ 0.6, finalise gold labels.", ""],
 ["Why Cohen's kappa instead of percent agreement?", "Percent agreement is inflated by chance, especially with unbalanced labels; kappa subtracts expected chance agreement.", ""],
 ["What kappa should you aim for?", "At least 0.6 (substantial).", ""],
 ["What do alignment sessions change?", "The rubric (wording, examples, decision rules, splitting criteria), not just the disputed labels.", ""],
 ["What's the certification's evals framework?", "Qualitative → quantitative → gated experiments before launch, analytics after.", ""],
 ["How do you scope an eval project?", "From the PRD: business problem, baseline, pass/fail criteria and who defines success, plus guardrails, release criteria and veto holders.", ""],
 ["Who does what on an evals team?", "PM vision and champion, UX user signals, data team metrics and test sets, SMEs define correct, engineers act on results.", ""],
 ["Human vs automated evals?", "Same rubric and dataset; humans give nuance but are slow and costly, automation is scalable and repeatable but needs validation.", ""]
],
gloss: [
 ["Inter-annotator agreement (IAA)", "How consistently different people label the same items."],
 ["Cohen's kappa", "Agreement between two raters beyond chance: (Po − Pe)/(1 − Pe)."],
 ["Benevolent dictator", "One principal domain expert who defines ground truth."],
 ["Rubric", "Written criteria with definitions, examples and decision rules."],
 ["Alignment session", "Discussion of disagreements to refine the rubric."],
 ["Gold labels", "Consensus labels used as ground truth."],
 ["N−1 truncation", "Cutting a conversation just before a failure and regenerating from there."],
 ["Perturbation", "Altering real traces to create realistic new test cases."],
 ["Point-wise / pairwise / list-wise", "Rate one, compare two, rank several."],
 ["Veto holder", "A stakeholder who can stop a launch."],
 ["Evaluation-driven development", "Using evals to steer development and release decisions."],
 ["BLEU / ROUGE", "Reference-based token-overlap metrics."],
 ["BERTScore", "Reference-based semantic similarity metric."]
]
};
