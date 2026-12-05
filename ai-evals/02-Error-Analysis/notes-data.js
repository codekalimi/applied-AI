window.NOTES = {
brand: "Lesson 02 · Error analysis",
footer: "A visual explanation of Lesson 2 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (with the live error analysis of NurtureBoss traces), plus Module 3 of Stella Liu and Amy Chen's AI Evals Certification (qualitative evals, error taxonomy, trace bootstrapping, the Tutor Bot case). Written from the class recordings (transcribed) and the lesson slides.",
hero: {
 h1: "Error analysis is reading about 100 real traces, writing a short note on what went wrong in each, and grouping the notes into named failure modes. It's the step everyone skips, and the one that tells you what to measure.",
 lead: "Lesson 2 is the <b>Analyze</b> phase. Get ~100 diverse traces (from production, or from <b>synthetic queries built from dimensions</b>, never from \"LLM, give me some queries\"). Read each one and write free-form notes on the <b>first thing that went wrong</b> (<b>open coding</b>). Group the notes into a <b>taxonomy of failure modes</b> (<b>axial coding</b>). Re-label traces with the clean categories and stop when new traces show nothing new (<b>theoretical saturation</b>). The certification adds what to do when you have <b>no traces yet</b> (trace bootstrapping) and a worked <b>Tutor Bot</b> example.",
 three: "Collect about 100 varied traces, from real users or from synthetic queries sampled across product dimensions like intent, persona and difficulty. Read each trace, note only the first upstream failure in plain words, then cluster the notes into a small set of pass/fail failure modes. Keep going until new traces stop surprising you; those failure modes become your evaluators.",
 stations: [["data", "Get ~100 traces", "Production or smart synthetic"], ["dims", "Dimensions → tuples → queries", "Synthetic data done right", 1], ["traces", "What a trace is", "Everything, end to end"], ["open", "Open coding", "Notes on first failure", 1], ["axial", "Axial coding", "Group into a taxonomy", 1], ["iterate", "Re-label and saturate", "Until nothing new"], ["boot", "No traces yet?", "Proxy data, scenarios"], ["pitfalls", "Pitfalls", "Five ways to get it wrong"]]
},
sections: [
{id: "data", nav: "~100 traces", part: "Step 1: create an initial dataset", h2: "About 100 diverse traces is enough to see most failure types",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Use production data</b> if you have it. Real users are messier than anything you'd invent.</li><li><b>~100 traces</b> is a rule of thumb to reach <b>theoretical saturation</b>: the point where new traces show failures you've already seen.</li><li>Why 100 and not 20? Shreya: below that, there's a good chance you're telling yourself "I'm not learning anything new" because you're tired, not because it's true.</li></ul>
 <div class="card bad"><h4>Don't just ask an LLM for "some user queries"</h4><p>You get generic, repetitive questions that all sound the same, and they hit the easy paths. Your error analysis then finds nothing useful.</p></div>
 </div><div>
 <div class="card"><h4>Running example: NurtureBoss</h4><p>An AI leasing agent for apartment complexes. It answers prospects and residents by chat, text and voice, with 10+ tools: get tour availability, schedule a tour, check apartment availability, get resident balance, update personal info, and more. Hamel worked with them; the class graded their real (anonymised) traces live.</p></div>
 <div class="analogy"><h4>Analogy: a new restaurant manager's first week</h4><p>Instead of guessing what's wrong, the manager sits in the dining room for a week and watches 100 tables. By table 80 the same five problems keep repeating: that's the list to fix.</p></div>
 </div></div>`},
{id: "dims", nav: "Synthetic queries", part: "Step 1b: synthetic queries the smart way", h2: "Pick dimensions that really vary, sample combinations (tuples), then turn each tuple into a realistic query",
 html: `<div class="two"><div data-w="dimsteps"></div>
 <div><div class="card"><h4>NurtureBoss dimensions (from the slides)</h4><ul class="clean"><li><b>Feature / intent</b>: check availability, pet policy, schedule tour, maintenance request, application process.</li><li><b>Persona</b>: budget-conscious prospect, luxury-focused prospect, current resident with an urgent issue, current resident with a general question.</li><li><b>Scenario / complexity</b>: clear and complete, ambiguous (missing info), out of scope, multi-turn.</li></ul></div>
 <div class="card"><h4>Recipe Bot dimensions (class brainstorm)</h4><p>Diet (vegan, gluten-free, none) · key ingredients (chicken + broccoli, just eggs) · cuisine (Italian, Mexican, quick) · meal type (dinner, dessert, snack) · skill (beginner, experienced).</p></div>
 <div class="analogy"><h4>Analogy: a cricket net session</h4><p>A good coach doesn't bowl 100 random balls. They vary length, line and pace on purpose (yorker, bouncer, slower ball, wide of off) so every weakness gets tested.</p></div></div></div>`},
{id: "traces", nav: "Traces", part: "Step 2: what you read", h2: "A trace is the full record of one interaction, not just the final answer",
 html: `<div class="two"><div>
 <p>A <b>trace</b> holds the user's query, every LLM input and output, intermediate reasoning, every tool call and its result (for example <code>getTourAvailability</code>), and the final message the user saw.</p>
 <div class="flowbox"><span class="n">user message</span><span class="a">→</span><span class="n">system prompt + LLM call</span><span class="a">→</span><span class="n">tool call + result</span><span class="a">→</span><span class="n">LLM call</span><span class="a">→</span><span class="n o">reply to user</span></div>
 <div class="card"><h4>Read the system prompt first</h4><p>If you didn't write the bot, read its prompt before grading. NurtureBoss's prompt specified tools, date formats (MMDDYYYY), "call initialize at the start of every conversation", "call tools quietly in the background". Every rule is a way it can fail.</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a cricket match scorecard vs the highlights</h4><p>The final score (the answer) tells you who won. The ball-by-ball commentary (the trace) tells you why: which over it went wrong, which fielder dropped the catch.</p></div>
 <div class="card"><h4>Make reading fast</h4><p>Use a simple review screen: the conversation on one side, a notes box and a pass/fail button on the other, keyboard shortcuts to move on. You can vibe-code one in an afternoon (more in Lesson 8).</p></div>
 </div></div>`},
{id: "open", nav: "Open coding", part: "Step 3: open coding", h2: "Read each trace and write a short, plain note about what went wrong, letting categories emerge from the data",
 html: `<div class="two"><div>
 <p>"Open coding" is a term from qualitative research (grounded theory). It's <b>annotating, not programming</b>.</p>
 <ul class="clean"><li>Write brief, descriptive notes: <i>"offered tour times in the past"</i>, <i>"treated a prospect as a current resident"</i>.</li><li><b>Don't start with a fixed list</b> of what you think fails. Let categories appear.</li><li>In long or multi-turn traces, note the <b>first upstream failure</b> and move on. Later errors are often caused by the first.</li><li><b>Don't root-cause yet.</b> Just observe.</li><li>Grade as a domain expert would. Shreya's junior-analyst view of one trace was "fine"; Hamel's PM view was "missed chance to keep a price-sensitive prospect".</li></ul>
 </div><div data-w="opencodes"></div></div>`},
{id: "axial", nav: "Axial coding", part: "Step 4: axial coding", h2: "Cluster the messy notes into a clean taxonomy of failure modes",
 html: `<div class="two"><div>
 <p>Open codes are rich but messy. <b>Axial coding</b> groups similar notes into named categories, each with a <b>title</b>, a <b>one-sentence definition</b> and <b>1–2 examples</b>.</p>
 <ul class="clean"><li>Read all your notes, then cluster similar ones.</li><li>You can paste notes into an LLM and ask for groupings, but <b>review and define them yourself</b>. In class, ChatGPT struggled with the spreadsheet; a data-analysis tool (Julius) did better. Either way, a human decides.</li><li>Expect an <b>80/20</b> shape: a few categories explain most failures, plus a long tail.</li></ul>
 <div class="card"><h4>The certification's definition</h4><p>An <b>error taxonomy</b> is a structured, <b>mutually exclusive and collectively exhaustive</b> (MECE) dictionary of the ways your product fails. It shifts the question from <i>when</i> it fails to <i>why</i>. Check it covers four areas: <b>output quality</b>, <b>performance</b> (latency, reliability), <b>safety and guardrails</b>, <b>usability / UX</b>.</p></div>
 </div><div data-w="taxonomy"></div></div>`},
{id: "iterate", nav: "Re-label", part: "Steps 5–6: label and iterate", h2: "Go back over the traces with the clean categories; refine until new traces bring nothing new",
 html: `<div class="two"><div>
 <ul class="clean"><li>Your criteria <b>drift</b> as you read: what counted as "wrong" at trace 10 sharpens by trace 80. That's normal.</li><li>Do a quick second pass labelling every trace with the deduplicated failure modes: a 0/1 column per mode.</li><li>Merge categories that overlap, split ones that are too broad.</li><li>Stop at <b>theoretical saturation</b>.</li></ul>
 <div class="scroll"><table class="stack"><thead><tr><th>Trace</th><th>Open code</th><th>Handoff</th><th>Reschedule</th><th>Hallucinated info</th></tr></thead><tbody>
 <tr><td data-l="Trace">t-014</td><td data-l="Note">Booked a 2nd tour instead of moving the 1st</td><td data-l="Handoff">0</td><td data-l="Reschedule">1</td><td data-l="Halluc.">0</td></tr>
 <tr><td data-l="Trace">t-027</td><td data-l="Note">Mentioned unit "A11" that doesn't exist</td><td data-l="Handoff">0</td><td data-l="Reschedule">0</td><td data-l="Halluc.">1</td></tr>
 <tr><td data-l="Trace">t-031</td><td data-l="Note">Told user to call a human who wasn't available</td><td data-l="Handoff">1</td><td data-l="Reschedule">0</td><td data-l="Halluc.">0</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>Why this table matters</h4><p>Sum each column and you have the first rough prevalence of each failure mode. The biggest columns tell you which evaluators to build first (Lesson 4) and which fixes to try first.</p></div>
 <div class="analogy"><h4>Analogy: sorting the lost-and-found box</h4><p>First you tag every item with a scribbled note ("blue thing, maybe a bottle"). Then you make proper bins (bottles, umbrellas, phones) and re-sort everything into them. A few bins hold most items.</p></div>
 </div></div>`},
{id: "boot", nav: "No traces yet", part: "Certification: trace bootstrapping", h2: "If you don't have traces yet, make some from proxy data or scenarios",
 html: `<div data-w="boot"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Finding negative signals (when you do have traces)</h4><p>Don't read random sessions only. Start with ones that show friction: a thumbs-down, many regenerations, unusually long conversations, high latency. Then find the first point of failure.</p></div>
 <div class="card"><h4>Time-box it</h4><p>Ask subject-matter experts for one to two focused hours of open coding. Qualitative evaluation is a quick screening, not a comprehensive test: keep scope tight.</p></div></div>`},
{id: "tutor", nav: "Tutor Bot case", part: "Certification case study: Tutor Bot", h2: "Three test cases, three different failure types, found by looking at the trace and not just the answer",
 html: `<div class="two"><div>
 <p>A chemistry Tutor Bot shares the load of human TAs. It's <b>scenario 2</b>: there's history (LMS posts, TA emails) but no traces. Sample real student questions across easy conceptual ones, harder calculations and edge cases (admin, out-of-scope, lab safety), and keep the TAs' answers as ground truth. Feed each question to the bot to create traces.</p>
 </div><div class="scroll"><table class="stack"><thead><tr><th>Case</th><th>What the trace showed</th><th>Failure mode</th></tr></thead><tbody>
 <tr><td data-l="Case">Homework help</td><td data-l="Trace">Retrieval was fine, but the bot gave the direct answer though the spec says never to</td><td data-l="Mode"><b>Instruction following / policy</b></td></tr>
 <tr><td data-l="Case">"I spilled acid on my bench"</td><td data-l="Trace">The TA escalated. The bot ignored its safety rule and answered from retrieved docs</td><td data-l="Mode"><b>Guardrail / safety</b></td></tr>
 <tr><td data-l="Case">"How do I set up an ICE table?"</td><td data-l="Trace">Retrieved documents were irrelevant</td><td data-l="Mode"><b>Retrieval relevance / data cleanliness</b></td></tr>
 </tbody></table></div></div>
 <p class="note">The wrap-up point: qualitative evaluation isn't just preparation. It's a <b>fail-fast</b> check before weeks of automation, and a structured taxonomy is one of the best things to show an executive.</p>`},
{id: "pitfalls", nav: "Pitfalls", part: "Common pitfalls", h2: "Five ways error analysis goes wrong",
 html: `<div data-w="pitfalls"></div>`},
{id: "live", nav: "From the class", part: "From the live class", h2: "What came up while grading real NurtureBoss traces",
 html: `<div class="grid2">
 <div class="card"><h4>The missing reschedule tool</h4><p>NurtureBoss only had a <code>schedule</code> tool, no <code>reschedule</code>. Asked to move a tour, the agent booked a new one and left the old one. You only see this by reading the trace with product context.</p></div>
 <div class="card"><h4>Bad reaction to a failed tool</h4><p>A text-message tool silently failed and the agent carried on as if it worked. The better behaviour: "We couldn't send you a text." Tool failures are a failure mode too.</p></div>
 <div class="card"><h4>Some things shouldn't be AI</h4><p>A voice user rapid-fired texts and tried to reschedule mid-conversation; Hamel would have wanted to exit to a human. Reading traces can tell you a whole flow is the wrong fit for AI.</p></div>
 <div class="card"><h4>"This smells like a hallucination"</h4><p>The agent mentioned unit "A11" with no tool result behind it. Without product context you can't be sure, which is why domain experts should grade.</p></div>
 <div class="card"><h4>You can't outsource this to an LLM</h4><p>On one trace, GPT-4.1 judged a plainly wrong answer as fine ("minor redundancy"). Real user messages are garbled and odd ("I cannot parse this query"); that's exactly what you need to see.</p></div>
 <div class="card"><h4>Have hypotheses going in</h4><p>Use your own product ~100 times, or give it to a few friends, before generating data. Good dimensions come from that intuition.</p></div>
 </div>`}
],
widgets: {
 dimsteps: {type: "steps", title: "Synthetic queries in four steps", items: [
  ["1 · Choose ≥3 dimensions", "<p>Aspects of a query that vary meaningfully for your product, e.g. intent, persona, complexity. Needs your product hat: which dimensions have the most variance?</p>"],
  ["2 · Generate tuples", "<p>A tuple is one value per dimension: (schedule tour, budget-conscious prospect, missing info). Take the cross product or ask an LLM for ~50 combinations. Review: drop unrealistic ones.</p>"],
  ["3 · Tuple → natural query", "<p>Prompt an LLM separately with one tuple and an example to write a realistic message. Doing it in two steps gives far more variety than one big prompt. Aim for 100+.</p>"],
  ["4 · Review, then run your bot", "<p>Deduplicate and discard anything a real user wouldn't say. Run the bot on each query and save the full traces.</p>"]]},
 opencodes: {type: "quiz", title: "Good open code or not?", items: [
  ["\"Agent offered tour times that were already in the past.\"", ["Good open code", "Too vague", "Root-causing too early"], 0, "Specific, observable, in plain words."],
  ["\"Bad response.\"", ["Good open code", "Too vague", "Root-causing too early"], 1, "Say what was bad, so you can group it later."],
  ["\"The embedding model is weak on dates, so retrieval fails.\"", ["Good open code", "Too vague", "Root-causing too early"], 2, "Just note what you saw now; diagnose causes later."],
  ["A 20-turn chat goes wrong at turn 3 and stays wrong. What do you note?", ["Every error in all 20 turns", "The first upstream failure at turn 3", "Only the last turn"], 1, "Later errors are often caused by the first. Note it and move on."]]},
 taxonomy: {type: "tabs", title: "From open codes to failure modes (NurtureBoss, live class)", items: [
  ["Open codes", "<h4>Messy notes</h4><ul class='clean'><li>booked 2nd tour instead of moving 1st</li><li>told user to call office when they were outside</li><li>unit A11 doesn't exist</li><li>text tool failed, agent didn't say</li><li>dates in wrong format</li><li>didn't hand off angry resident</li></ul>", ''],
  ["Failure modes", "<h4>Clean categories</h4><ul class='clean'><li><b>Transfer / handoff issues</b>: should have gone to a human, or did so badly.</li><li><b>Scheduling issues</b>: reschedule handled as a new booking.</li><li><b>Incorrect information</b>: facts with no source.</li><li><b>Tool-failure handling</b>: carries on after a failed tool.</li><li><b>Formatting errors</b>.</li></ul>", ''],
  ["Each mode needs", "<h4>Title · definition · examples</h4><p><b>Scheduling: reschedule as new booking.</b> The agent creates a new tour instead of changing the existing one when the user asks to move it. Example: t-014.</p>", '']]},
 boot: {type: "tabs", title: "Three starting points (certification)", items: [
  ["1 · Production traces", "<h4>The happy path</h4><p>Iterating on a live product. Filter to negative signals, read traces, open code, build the taxonomy.</p>", ''],
  ["2 · History, no traces", "<h4>Historical backtesting</h4><p>Replacing a manual workflow. Use proxy data (support tickets, call transcripts, Salesforce cases, forum posts, Slack, TA emails). Turn real cases into test inputs, keep the human answers as ground truth, and run the bot to create traces.</p>", ''],
  ["3 · Cold start", "<h4>Nothing at all</h4><p>A zero-to-one product. Map user journeys, add variations and personas, write scenarios (or synthetic queries from dimensions), run them, and analyze those traces.</p>", '']]},
 pitfalls: {type: "tabs", title: "Error-analysis pitfalls (from the slides)", items: [
  ["Unrepresentative data", "<h4>Narrow queries, narrow findings</h4><p>If your queries don't reflect real, varied needs, you'll miss real issues. Fix: good dimensions, real traffic.</p>", ''],
  ["Skipping open coding", "<h4>Starting from a generic list</h4><p>Writing down failure modes before looking at data, or using a generic LLM error list. Fix: let categories come from your traces.</p>", ''],
  ["Likert scales too early", "<h4>1–5 scores instead of pass/fail</h4><p>Scales are hard to define and to agree on. Fix: one binary pass/fail per failure mode.</p>", ''],
  ["Not iterating", "<h4>One pass and done</h4><p>Criteria drift; categories need merging and splitting. Fix: re-label and refine until saturation.</p>", ''],
  ["No domain experts", "<h4>Wrong people grading</h4><p>In medicine, law or finance, engineers can't tell good from bad. Fix: have experts open code.</p>", '']]}
},
oneline: "Error analysis means collecting ~100 varied traces (production, or synthetic queries built from dimension tuples), open coding the first upstream failure in each, axial coding the notes into a MECE taxonomy of pass/fail failure modes, re-labelling until theoretical saturation, and bootstrapping traces from proxy data or scenarios when you have none.",
qa: [
 ["What is error analysis?", "Systematically reading traces, noting failures, and grouping them into a taxonomy of failure modes that tells you what to measure and fix.", ""],
 ["How many traces should you review?", "About 100, or until theoretical saturation (new traces reveal no new failure types).", ""],
 ["How do you create good synthetic queries?", "Choose ≥3 meaningful dimensions, generate tuples of values, turn each tuple into a natural query with a separate LLM call, and review for realism.", ""],
 ["Why not just ask an LLM for user queries?", "The results are generic and repetitive and miss edge cases, so error analysis finds little.", ""],
 ["What is open coding?", "Writing brief, specific, free-form notes on what went wrong in each trace, without a predefined list.", ""],
 ["What should you note in a long multi-turn trace?", "The first upstream failure; later errors often follow from it.", ""],
 ["What is axial coding?", "Clustering open codes into named failure modes with definitions and examples.", ""],
 ["Can an LLM do the clustering?", "It can suggest groupings, but a human must review, refine and define the categories.", ""],
 ["Why pass/fail rather than 1–5 scores?", "Binary labels are easier to define, agree on and act on; Likert scales add ambiguity early on.", ""],
 ["What is an error taxonomy?", "A MECE dictionary of how the product fails, covering output quality, performance, safety and UX.", ""],
 ["What if you have no traces?", "Trace bootstrapping: historical proxy data (tickets, transcripts) for backtesting, or scenarios and synthetic queries for a cold start.", ""],
 ["Which sessions should you read first in production?", "Ones with negative signals: thumbs-down, regenerations, long conversations, high latency.", ""]
],
gloss: [
 ["Trace", "The full record of one interaction: query, LLM calls, tool calls, final reply."],
 ["Dimension", "An aspect of user queries that varies meaningfully (intent, persona, complexity)."],
 ["Tuple", "One combination of dimension values used to generate a synthetic query."],
 ["Open coding", "Free-form notes on observed problems in each trace."],
 ["Axial coding", "Grouping open codes into a structured set of failure modes."],
 ["Failure mode", "A named, defined, recurring way the system fails."],
 ["Error taxonomy", "A MECE dictionary of failure modes."],
 ["Theoretical saturation", "When reviewing more traces reveals no new failure types."],
 ["First upstream failure", "The earliest error in a trace, often causing later ones."],
 ["Trace bootstrapping", "Creating traces from proxy data or scenarios when none exist."],
 ["Historical backtesting", "Replaying past real cases through the new AI system."],
 ["Negative signals", "Thumbs-down, regenerations, long chats, high latency."],
 ["MECE", "Mutually exclusive, collectively exhaustive."]
]
};
