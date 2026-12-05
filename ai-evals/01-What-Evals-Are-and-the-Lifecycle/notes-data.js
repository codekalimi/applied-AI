window.NOTES = {
brand: "Lesson 01 · What evals are",
footer: "A visual explanation of Lesson 1 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs, plus Modules 0–1 of Stella Liu and Amy Chen's AI Evals Certification (why evals, leaderboards, product vs model, regulation, vendor tools). Written from the class recordings (transcribed) and the lesson slides.",
hero: {
 h1: "An eval is a systematic measurement of quality for <i>your</i> AI product. Without one you're playing whack-a-mole: you ship, users complain, you patch, something else breaks.",
 lead: "Lesson 1 explains <b>why building with LLMs is hard</b> (the <b>Three Gulfs</b>: comprehension, specification, generalization), introduces the <b>Analyze → Measure → Improve</b> lifecycle that the whole course follows, and shows how to write a <b>first prompt</b> that already says what good means. The certification adds the business side: <b>why leaderboards don't tell you if your product works</b>, why an <b>AI product is not an AI model</b>, why <b>regulators and buyers</b> now ask for evals, and when an <b>eval vendor tool</b> helps.",
 three: "Evaluate your application, not the model: leaderboard scores don't predict how your prompt, data, retrieval and tools behave together. Close the Three Gulfs with the lifecycle: analyze real traces to find failure modes, measure how often each happens with automated evaluators, then improve. Start by writing clear specifications (always / never) and asking for each one: how would I check this?",
 stations: [["what", "What an eval is", "Systematic, measured, your quality"], ["bench", "Leaderboards aren't enough", "Contamination, irrelevance", 1], ["product", "Product ≠ model", "Many levers, compounding errors"], ["gulfs", "The Three Gulfs", "Comprehension, spec, generalization", 1], ["lifecycle", "Analyze → Measure → Improve", "And each phase's trap", 1], ["prompt", "A good first prompt", "Seven parts"], ["good", "Defining 'good'", "Specs, agency, grading"], ["vendors", "Buy an eval tool?", "Playbook first"]]
},
sections: [
{id: "what", nav: "What an eval is", part: "What is an eval?", h2: "A systematic measurement of quality in your LLM pipeline, where 'quality' is whatever matters to your users",
 html: `<div class="two"><div>
 <p>The course's definition: evaluation is the <b>systematic measurement of quality</b> in an LLM pipeline. Three words matter:</p>
 <ul class="clean"><li><b>Systematic</b>: the same checks run the same way every time, not "I tried a few prompts and it looked fine".</li><li><b>Measurement</b>: there's a number (or a structured report) you can compare across versions.</li><li><b>Quality</b>: you decide what it means. Correctness, safety, personalisation, tone, latency, cost, or all of these.</li></ul>
 <div class="card"><h4>Model evals vs product evals</h4><p>Model providers evaluate <b>general capabilities</b> with public benchmarks (maths, coding, reasoning). You take an off-the-shelf model and repurpose it, so <b>your</b> evals test your users' tasks on your data: "does the Recipe Bot respect a stated nut allergy?", not "how good is this model at maths?".</p></div>
 </div><div>
 <div class="card bad"><h4>Life without evals</h4><ul class="clean"><li>No idea <b>what</b> is bad.</li><li>No idea <b>why</b> it's bad.</li><li>Every fix is whack-a-mole: someone says metrics are down, you patch one prompt, a different thing breaks.</li></ul></div>
 <div class="analogy"><h4>Analogy: a restaurant kitchen without tasting</h4><p>The chef sends plates out and only learns about salty dal from angry reviews. A kitchen with tasting rules (every dish checked for salt, spice, temperature before it leaves) finds problems first, and knows which station caused them.</p></div>
 <div class="card"><h4>The course project: Recipe Bot 🍳</h4><p>A chat assistant that suggests recipes from ingredients, diet and time. You write its first prompt in homework 1, then improve it all course with evals.</p></div>
 </div></div>`},
{id: "bench", nav: "Leaderboards", part: "Why leaderboards aren't your eval", h2: "Public benchmarks rank frontier models; they can't tell you whether your product works",
 html: `<div class="two"><div>
 <p>The certification opens with a problem you'll meet at work: <b>getting buy-in</b>. Stakeholders say "the model is top of the leaderboard, why spend on evals?" Three answers:</p>
 <ul class="clean"><li><b>Leaderboards disagree.</b> The same software-engineering benchmark put Claude Opus 4.1 ahead on one leaderboard and GPT-5 ahead on another.</li><li><b>Data contamination.</b> Benchmark questions leak into training data, so a model can score well by having seen the test.</li><li><b>Not your task.</b> A leaderboard ranks models on generic tasks; your product is a model plus your prompt, data, retrieval, tools and users.</li></ul>
 </div><div>
 <div class="card"><h4>How we test humans, and AI</h4><p>The instructor's maze example: to judge an AI maze-solver, build <b>test sets</b> of square, circle and heart-shaped mazes, define <b>criteria</b> (solved = 100, failed = 0), and score each shape separately. Test sets + criteria + metrics = an eval. A leaderboard is someone else's mazes.</p></div>
 <div class="analogy"><h4>Analogy: board-exam toppers and job performance</h4><p>A 99% in the board exam tells you the student is capable. It doesn't tell you if they'll handle your shop's customers on a Diwali rush. For that you watch them do your actual work.</p></div>
 </div></div>`},
{id: "product", nav: "Product ≠ model", part: "AI product vs AI model", h2: "Your product is a system of many levers, and its errors compound",
 html: `<div class="two"><div>
 <p>An AI <b>model</b> takes text in and gives text out. An AI <b>product</b> wraps it in choices, each of which changes behaviour:</p>
 <div class="flowbox"><span class="n">prompt</span><span class="n">chunking</span><span class="n">embedding model</span><span class="n">retriever</span><span class="n">re-ranker?</span><span class="n">tools</span><span class="n o">agents calling agents</span></div>
 <p>With <b>agents</b>, one agent's output is another's input, so errors multiply: if each of three agents is wrong 10% of the time, the whole chain is wrong far more than 10% of the time.</p>
 </div><div>
 <div class="card bad"><h4>Why so many AI projects stall</h4><p>The certification quotes industry reports: about <b>95% of enterprise AI initiatives</b> show no measurable return, and 70–90% of AI projects fail to scale. A big reason: teams measured the model, not the product, and couldn't prove it worked.</p></div>
 <div class="card"><h4>Regulation and compliance (Module 1)</h4><p>Evals are often <b>not optional</b>. Existing rules in education, finance and healthcare already apply to AI features, and buyers (including US federal procurement guidance on unbiased AI) now ask vendors for <b>evaluation evidence</b> as part of due diligence.</p></div>
 </div></div>`},
{id: "gulfs", nav: "Three Gulfs", part: "The Three Gulfs model", h2: "Building with LLMs is hard because you must cross three different gaps, each needing a different hat",
 html: `<div data-w="gulfs"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Switching hats is normal</h4><p>You'll move from data analyst (reading traces) to writer (precise prompts) to scientist (testing generalization). Shreya: if this feels jarring, that's expected. It's OK to move slowly; "every time I move too fast, I regret it later".</p></div>
 <div class="analogy"><h4>Analogy: hiring a new cook from another state</h4><p>You don't know what your customers really order (comprehension). You say "make it less spicy" without saying how much (specification). They nail your five test dishes, then fail on a dish they've never seen (generalization).</p></div></div>`},
{id: "lifecycle", nav: "Lifecycle", part: "Analyze → Measure → Improve", h2: "After a reasonable first version, loop: find failure modes, count them, fix them, repeat",
 html: `<div class="two"><div data-w="ami"></div>
 <div><div class="card"><h4>Analyze is the most important phase</h4><p>Hamel: it's where you learn the most, it's the step most people skip, and it has the least guidance in industry. It closes the <b>Gulf of Comprehension</b>.</p></div>
 <div class="card"><h4>Measure turns stories into numbers</h4><p>Error analysis might find three failure modes. Measurement asks: how often does each happen? Labelling every trace by hand doesn't scale, so you build <b>automated evaluators</b> (code checks, LLM judges).</p></div>
 <div class="card"><h4>Improve comes last</h4><p>Only now change prompts, models, retrieval or architecture, and you'll know whether it helped.</p></div></div></div>
 <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Phase</th><th>Common trap</th><th>Do this instead</th></tr></thead><tbody>
 <tr><td data-l="Phase"><b>Analyze</b></td><td data-l="Trap">Outsourcing annotation to someone without product context; reading too few examples</td><td data-l="Instead">The product owner reads traces until no new failure types appear</td></tr>
 <tr><td data-l="Phase"><b>Measure</b></td><td data-l="Trap">LLM judges never checked against humans; testing a judge on the same examples that are in its prompt ("overfitting")</td><td data-l="Instead">Keep judge examples and test examples separate, like train/test splits in ML</td></tr>
 <tr><td data-l="Phase"><b>Improve</b></td><td data-l="Trap">Premature improvement; jumping to the most complex fix (fine-tuning, new architecture)</td><td data-l="Instead">Fix the cheapest cause first: unclear prompt, missing instruction, bad retrieval</td></tr>
 </tbody></table></div>`},
{id: "prompt", nav: "First prompt", part: "Prompting fundamentals", h2: "Before evals, build a reasonable first version: use what LLMs are good at, guard against what they're bad at",
 html: `<div class="two"><div>
 <div class="grid2"><div class="card good"><h4>LLMs are good at</h4><ul class="clean"><li>Fluent, coherent text</li><li>Summarise, translate, answer with context</li><li>Learning from a few examples</li></ul></div>
 <div class="card bad"><h4>LLMs are bad at</h4><ul class="clean"><li>Consistency: same prompt, different outputs; tiny prompt changes, big output changes</li><li>Facts: they predict likely text, not verified truth</li></ul></div></div>
 <div class="card"><h4>A bad prompt, and why</h4><p><code>Suggest a recipe for {user_query}.</code> With "dinner tonight" or "use my potatoes" the model must guess the diet, time, skill, format and how creative to be. You'd never brief a new employee in five words.</p></div>
 </div><div data-w="parts"></div></div>`},
{id: "good", nav: "Defining good", part: "Defining 'good'", h2: "Start from what would make a user unhappy, then write specifications you can check",
 html: `<div class="two"><div>
 <h4>1 · User unhappiness = failure modes</h4><p>For Recipe Bot: rare ingredients, ignored allergies, unclear steps, too complex for "quick", unhealthy when "healthy" was asked.</p>
 <h4>2 · Specifications: always / never</h4><ul class="clean"><li><b>Always</b> list ingredients with quantities; give clear numbered steps.</li><li><b>Never</b> suggest an ingredient the user is allergic to; never invent unsafe cooking methods.</li></ul>
 <div class="card"><h4>For every rule ask: how would I check this?</h4><p>"Does the output contain an Ingredients section?" (code can check). "If the user states an allergy, is that ingredient in the recipe?" (an LLM judge can check). Rules you can't check are wishes.</p></div>
 <p>Specifications are also where you put <b>your taste</b> into the product. Even as models get smarter and need fewer obvious rules, they can't read your mind about your product's style.</p>
 </div><div><div data-w="agency"></div>
 <div class="card" style="margin-top:12px"><h4>3 · Subjective quality: grading vs comparing</h4><p><b>Direct grading</b>: "rate helpfulness 1–5". Writing what a 5-star answer looks like ("matches my ingredients and skill, very clear steps") gives you prompt rules. <b>Pairwise</b>: "which of these two recipes is better?" The reasons you give ("fewer unusual spices", "shorter cook time") become rules too.</p></div></div></div>`},
{id: "vendors", nav: "Eval tools", part: "Should we just buy an eval vendor?", h2: "Tools help you scale a process you already have; they can't decide what to evaluate",
 html: `<div class="two"><div>
 <p>The most common question practitioners ask Amy: "Which eval vendor is best?" Her answer: it depends on your stage, and your <b>playbook comes first</b>.</p>
 <ul class="clean"><li><b>Sniff-test stage</b>: spot checks, fast iteration, little data. You don't need a tool.</li><li><b>Scaling stage</b>: many traces, automated scoring, cross-team review. A tool's UI helps non-engineers join in.</li></ul>
 <div class="card bad"><h4>Risks of outsourcing evaluation</h4><ul class="clean"><li><b>Preference leakage</b>: judge models favour outputs from their own model family.</li><li><b>Who judges the judge?</b> If everything depends on a vendor judge you haven't checked, you may optimise for the judge, not users.</li><li><b>Trust</b>: business leaders ask "why should I trust these numbers?" "The tool said so" isn't an answer.</li></ul></div>
 </div><div data-w="vendorfeat"></div></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "Stories and advice from Hamel and Shreya",
 html: `<div class="grid2">
 <div class="card"><h4>The edit-distance trap</h4><p>A team measured quality by how much humans edited the AI's text: fewer edits = better. When Hamel's team read the actual data, many editors were non-native English speakers making the text <b>less</b> correct. The metric looked sensible and was wrong. Look at data before trusting a metric.</p></div>
 <div class="card"><h4>Real users don't talk like your test prompts</h4><p>In a customer-support study, developers assumed customers fully describe their problem. Real transcripts were short, terse and frustrated, so the prompt had to be rewritten to stop over-inferring.</p></div>
 <div class="card"><h4>Write the first draft yourself</h4><p>"We are very pro using LLMs, where it makes sense." Hamel drafts a prompt himself as bullet lists of do's and don'ts, then lets an LLM help polish. Having the model write the prompt is fastest, and usually skips the thinking.</p></div>
 <div class="card"><h4>Don't outsource annotation</h4><p>Treating evals as "just an engineering thing" is a big mistake. The person who knows what good looks like for users must read the traces.</p></div>
 <div class="card"><h4>Train/test leakage is back</h4><p>"You thought that was over in ML." If your LLM judge's few-shot examples are also in your test set, its accuracy is fake.</p></div>
 <div class="card"><h4>Borrowing from social science</h4><p>Error analysis uses <b>open coding</b> and <b>axial coding</b> from qualitative research: read unstructured data, write notes, group them into themes. Keep reading until you stop seeing new failure types. Next lesson does it live.</p></div>
 </div>`}
],
widgets: {
 gulfs: {type: "tabs", title: "The Three Gulfs (Recipe Bot examples)", items: [
  ["Comprehension", "<h4>Do you understand your data and how the model behaves on it?</h4><p><b>Trap:</b> you're blind to common failures because you haven't seen the variety of real requests. \"I have chicken, broccoli, and a deep sense of culinary apathy\" is very different from \"gluten-free dessert for a formal dinner\".</p><p><b>Why:</b> you can't read every query and response by hand, so patterns hide.</p><p><b>Bridge:</b> error analysis on a representative sample.</p>", ''],
  ["Specification", "<h4>Did you tell the model precisely what you want?</h4><p><b>Trap:</b> the prompt seems clear but is ambiguous. \"Give me an easy recipe\": easy = quick? few ingredients? few steps? common ingredients?</p><p><b>Why:</b> LLMs can't guess your intent. They need explicit do's and don'ts.</p><p><b>Bridge:</b> specifications in the prompt, written with care.</p>", ''],
  ["Generalization", "<h4>Does it work on inputs you never tried?</h4><p><b>Trap:</b> the <b>illusion of generalization</b>: perfect on your test queries, broken on new or unusual ones.</p><p><b>Why:</b> LLMs don't generalise like people. If it can do X and Y, you'd expect Z (no harder), but sometimes it can't.</p><p><b>Bridge:</b> diverse test sets, measurement, then targeted fixes (sometimes task decomposition, retrieval or fine-tuning).</p>", '']]},
 ami: {type: "steps", title: "The evaluation lifecycle", items: [
  ["0 · Build a reasonable first version", "<p>A clear prompt with specifications. Many teams get stuck even here.</p>"],
  ["1 · Analyze", "<p>Collect representative traces. Read them. Write down what went wrong (open coding), group notes into failure modes (axial coding). Stop when nothing new appears.</p>"],
  ["2 · Measure", "<p>Turn each failure mode into an automated evaluator (code check or LLM judge). Count how often each one happens across many traces.</p>"],
  ["3 · Improve", "<p>Fix the most common and most harmful failures first, starting with the simplest fix. Re-measure.</p>"],
  ["Repeat", "<p>New users, new features and new models bring new failures. The loop never really ends.</p>"]]},
 parts: {type: "steps", title: "Seven parts of a good prompt (course formula)", items: [
  ["1 · Role and objective", "<p>\"You are a helpful, creative recipe assistant. Your goal is…\"</p>"],
  ["2 · Instructions / response rules", "<p>What to do and not do. \"Always list ingredients before steps.\" \"Don't suggest rare ingredients unless asked.\"</p>"],
  ["3 · Context", "<p>User's ingredients, allergies, skill level, past recipes, retrieved documents.</p>"],
  ["4 · Examples (few-shot)", "<p>Input → output pairs showing format, style, detail. Use if helpful.</p>"],
  ["5 · Reasoning steps", "<p>Ask it to think step by step for complex requests. Use if helpful.</p>"],
  ["6 · Output format", "<p>\"Respond in JSON with recipe_name, ingredients, steps.\" Needed if you're not using structured output or tool calling.</p>"],
  ["7 · Delimiters", "<p>###, ``` or XML tags to separate sections so the model doesn't mix instructions with data.</p>"]]},
 agency: {type: "tabs", title: "Agency: how much freedom? \"Quick dinner with chicken and potatoes\" (roasting takes ~1 hour)", items: [
  ["High", "<h4>Bot decides</h4><p>Suggests a different, genuinely quick chicken recipe. Helpful if users trust it; risky if they wanted the roast.</p>", ''],
  ["Medium", "<h4>Bot asks</h4><p>\"Roasting takes about an hour. Is that OK, or would you like something faster?\" Safe, but adds a turn.</p>", ''],
  ["Low", "<h4>Bot obeys literally</h4><p>Gives the roast recipe, ignoring the 'quick' conflict, because nobody told it how to prioritise.</p>", ''],
  ["Lesson", "<h4>Agency is a specification</h4><p>Decide it on purpose and write it in the prompt. If you don't, the model picks for you, differently each time.</p>", '']]},
 vendorfeat: {type: "tabs", title: "What eval vendor tools offer (Braintrust, Arize, LangSmith and others)", items: [
  ["Tracing", "<h4>See every LLM call</h4><p>Inputs, outputs, intermediate steps, latency, tokens and price per call. Great for debugging agents. Amy's warning: once traces are wired in they're hard to remove (lock-in), and tracing isn't the core of evals.</p>", ''],
  ["Dataset generation", "<h4>Test sets</h4><p>Curated/open-source sets or synthetic data. Synthetic data without human review gives false confidence: it misses real edge cases. Do it at small scale yourself first.</p>", ''],
  ["Prompt management", "<h4>Versioned prompts</h4><p>Useful if prompts live in a Notion page today; many teams already have this.</p>", ''],
  ["Pre-built evaluators", "<h4>Ready-made judges</h4><p>Ask: what exactly does 'helpfulness' mean here? Was it checked against humans? Does it fit your product?</p>", ''],
  ["Monitoring", "<h4>Post-release dashboards</h4><p>Duration, quality scores, percentiles. Safety and UX metrics are often missing.</p>", ''],
  ["Annotation", "<h4>Human review UI</h4><p>Often just a comment box. Human evals deserve more than that: structured labels and reasons.</p>", ''],
  ["Verdict", "<h4>Playbook first, tool second</h4><p>Know what you're evaluating and for whom. Buy only features you need at your scale. Many tools were built for model-vs-model comparison; products are messier.</p>", '']]}
},
oneline: "Evals are systematic measurements of your product's quality (not model leaderboards); building with LLMs means crossing the Gulfs of comprehension, specification and generalization, which you do with the Analyze → Measure → Improve loop, starting from a clear prompt whose always/never specifications each come with an answer to 'how would I check this?'.",
qa: [
 ["What is an LLM eval?", "A systematic measurement of quality for an LLM pipeline, where quality is defined by your product (correctness, safety, tone, latency, cost).", ""],
 ["Why can't we rely on leaderboards?", "They disagree with each other, can be contaminated by training data, and measure general model ability, not your prompt + data + tools + users.", ""],
 ["What are the Three Gulfs?", "Comprehension (understanding your data and the model's behaviour), specification (telling the model precisely what you want), generalization (working on unseen inputs).", ""],
 ["Describe the eval lifecycle.", "Analyze (read traces, find failure modes), Measure (automated evaluators count each mode), Improve (fix, starting simple), then repeat.", ""],
 ["Which phase matters most, and why?", "Analyze: it's where you learn what actually fails; most teams skip it and measure generic things instead.", ""],
 ["Name a pitfall in each phase.", "Analyze: outsourcing annotation. Measure: unaligned judges or judge examples leaking into the test set. Improve: jumping to complex fixes like fine-tuning first.", ""],
 ["What makes a good specification?", "An explicit always/never rule plus an answer to 'how would I check this?' (code or judge).", ""],
 ["What is agency in a prompt?", "How much freedom the bot has to deviate from the literal request: decide, ask, or obey. It should be specified.", ""],
 ["Why is an AI product harder to evaluate than a model?", "Many levers (prompt, chunking, embeddings, retriever, re-ranker, tools, agents) interact and errors compound across steps.", ""],
 ["When should you buy an eval tool?", "When scaling: many traces, automated scoring, cross-team review. Not at the sniff-test stage, and never before you know what to evaluate.", ""],
 ["What is preference leakage?", "A judge model favouring outputs from its own model family, biasing evaluations.", ""],
 ["Why did edit distance fail as a metric in Hamel's story?", "Editors (often non-native speakers) sometimes made text worse, so fewer edits didn't mean better output. Always check a metric against real data.", ""]
],
gloss: [
 ["Eval", "A systematic measurement of quality for an AI product."],
 ["Benchmark", "A public test set for comparing models on general tasks."],
 ["Data contamination", "Benchmark questions appearing in a model's training data."],
 ["Gulf of comprehension", "Not understanding your data and how the model behaves on it."],
 ["Gulf of specification", "The gap between what you want and what your prompt says."],
 ["Gulf of generalization", "Working on tested inputs but failing on new ones."],
 ["Analyze–Measure–Improve", "The course's evaluation lifecycle."],
 ["Failure mode", "A recurring, named way the system goes wrong."],
 ["Specification", "An always/never rule for the system's behaviour."],
 ["Agency", "How much freedom the bot has to deviate from the literal request."],
 ["Trace", "The full record of one interaction: inputs, steps, tool calls, output."],
 ["Preference leakage", "Judge models favouring their own model family."],
 ["Open / axial coding", "Writing free notes on data, then grouping them into themes."]
]
};
