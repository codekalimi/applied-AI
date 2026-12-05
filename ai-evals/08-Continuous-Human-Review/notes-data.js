window.NOTES = {
brand: "Lesson 08 · Human review",
footer: "A visual explanation of Lesson 7 of Hamel Husain and Shreya Shankar's AI Evals For Engineers & PMs (\"Efficient Continuous Human Review Systems\"), written from the class recording (transcribed) and the course reader's chapter on review interfaces (the Lesson 7 slide file was unreadable). Includes the EvalGen and DocWrangler case studies.",
hero: {
 h1: "The speed at which you can look at data sets the speed of your whole AI project. A custom review screen took Hamel from 20 traces an hour to over 200.",
 lead: "Error analysis and judge alignment both need humans reading traces, forever. Spreadsheets and generic log viewers make that slow and painful, so people stop doing it. Lesson 7 of the course (this site's Lesson 8) shows how to <b>build your own review interface</b> (vibe-coded in an afternoon) using <b>HCI principles</b>: show data in its <b>native form</b>, <b>recognition over recall</b>, <b>flow state</b> with hotkeys, hide noise, defer when unsure. Then <b>which traces to show</b> (random first; later uncertainty and failure-driven sampling), <b>clustering and search</b> to find patterns, <b>criteria drift</b> (from the EvalGen study), and wiring review into the engineering loop. DocWrangler shows open codes turning straight into prompt fixes.",
 three: "Build a custom review app because reading data fast is the highest-leverage habit in AI engineering: one trace at a time, rendered in its native form, failure-mode buttons instead of memory, hotkeys, defer, and the noise (like long system prompts) collapsed. Sample randomly at first, then prioritise traces where automated judges disagree or something visibly failed. Expect your own criteria to drift, and make every review action feed back into the golden set, the judges and the backlog.",
 stations: [["why", "Why custom interfaces", "20 → 200 traces/hour", 1], ["principles", "HCI principles", "Native form, recognition, flow", 1], ["features", "Features that help", "Hotkeys, defer, templates"], ["sampling", "Which traces to review", "Random, uncertainty, failures", 1], ["patterns", "Clusters and search", "Find systematic failures"], ["evalgen", "EvalGen", "Criteria drift"], ["docwrangler", "DocWrangler", "Open codes → prompt fixes"], ["loop", "Into the workflow", "Review → golden set → judges"]]
},
sections: [
{id: "why", nav: "Why custom", part: "The case for custom review interfaces", h2: "Spreadsheets and log viewers make reviewing so slow that the feedback loop breaks",
 html: `<div class="two"><div>
 <p>A trace may contain a long prompt, reasoning steps, tool calls with arguments, retrieved context and a final output. Squeeze that into spreadsheet rows and:</p>
 <ul class="clean"><li>A trace with 50–80 turns becomes one unreadable row.</li><li>You can't get into a flow; you keep switching windows.</li><li>Feedback is one free-text cell mixing every kind of note.</li></ul>
 <div class="card good"><h4>Hamel's story</h4><p>Reviewing even two or three traces in a generic tool felt hard. A simple <b>Streamlit</b> app for AI-generated e-commerce product descriptions took him to <b>over 200 traces an hour</b>: 400 in two hours, up from about 20.</p></div>
 </div><div>
 <div class="card"><h4>"Building a data annotation app is one of the highest-leverage things you can do"</h4><p>There's a direct link between how fast you can look at data and the engineering speed of your AI app. AI-assisted coding is excellent at exactly this kind of data-display web app.</p></div>
 <div class="card"><h4>Use your observability tool as a database</h4><p>Braintrust, Phoenix and LangSmith have good APIs: read traces from them and write labels back, while your custom UI handles the reviewing. Look at your data there first to see what you'd want customised.</p></div>
 <div class="analogy"><h4>Analogy: a doctor's patient chart</h4><p>A good hospital chart shows vitals as a graph, allergies in red at the top, and history collapsed below. Nobody makes doctors read a CSV dump of every measurement.</p></div>
 </div></div>`},
{id: "principles", nav: "HCI principles", part: "Principles of effective review interfaces", h2: "Borrowed from usability research (Nielsen's heuristics), applied to reading traces",
 html: `<div data-w="principles"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>The essentials every review tool needs</h4><ul class="clean"><li>The <b>full trace</b> (inputs, tool calls, retrievals, reasoning, output), with less important parts collapsed but reachable.</li><li><b>Structured feedback</b>: binary buttons for known failure modes from error analysis.</li><li>A quick <b>overall verdict</b> (pass/fail).</li><li>An <b>open notes</b> field for the unexpected.</li></ul></div>
 <div class="card"><h4>Single-trace view</h4><p>Show one trace at a time so reviewers don't split attention. If relabelling means restarting the app, people just leave wrong labels: make undo and going back trivial.</p></div></div>`},
{id: "features", nav: "Features", part: "Features that improve speed and quality", h2: "Small UI choices that cut fatigue and raise label quality",
 html: `<div class="grid2">
 <div class="card"><h4>Hotkeys</h4><p>Pass, fail, defer, next, previous, tag a failure mode: all on the keyboard. Press "2" to tag "made-up policy".</p></div>
 <div class="card"><h4>Defer</h4><p>A prominent "not sure" button. Low-confidence labels are worse than none.</p></div>
 <div class="card"><h4>Inline annotation</h4><p>Highlight the bad sentence or mark the faulty turn, not just the whole trace.</p></div>
 <div class="card"><h4>Visual hierarchy</h4><p>Emphasise what usually matters (the final email); hide the rest by default. Domain specific.</p></div>
 <div class="card"><h4>Progressive disclosure</h4><p>Show pass/fail/defer first; reveal detailed tags only when needed.</p></div>
 <div class="card"><h4>Feedback templates</h4><p>Quick-select comments: "Tone too casual", "Missing key fact".</p></div>
 <div class="card"><h4>Context and filters</h4><p>Show user segment, pipeline version and automated eval results. Filter by channel (text, app, website) and other key fields.</p></div>
 <div class="card"><h4>Progress</h4><p>"38 of 120 reviewed", grouped by key dimensions.</p></div>
 <div class="card bad"><h4>Bulk actions, with care</h4><p>Labelling a cluster at once is fast but risky. Shreya: only once you're expert in your product's failure modes (around "V5" of your error analysis).</p></div>
 </div>`},
{id: "sampling", nav: "Sampling", part: "Which traces should humans see?", h2: "You can't review the firehose. Start random; then aim attention where it teaches the most",
 html: `<div class="two"><div>
 <div class="card bad"><h4>Don't jump the gun</h4><p>Hamel: people ask "how do I sample traces?" before doing any error analysis. Sample randomly, build v1 of your review app, learn your failure modes, then get clever.</p></div>
 </div><div data-w="sampling"></div></div>`},
{id: "patterns", nav: "Clusters & search", part: "Navigating groups of traces", h2: "Some failures only show up when you look at many similar traces together",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Metadata clustering</b>: group by persona ("investor", "first-time buyer") or feature (email vs search). The investor cluster might show emails that are too casual and lack numbers.</li><li><b>Semantic clustering</b>: embed queries or outputs and group (e.g., k-means). A cluster like "affordable condos near good schools" might reveal the model ignoring HOA fees.</li><li><b>Search</b>: keyword, metadata filters (pipeline_version, user_segment, failure tag), and semantic search to find conceptually similar traces.</li></ul>
 </div><div>
 <div class="card"><h4>Hamel's "go down the trail" habit</h4><p>When he spots an odd error, he doesn't move to the next trace. He searches by keyword and meaning, clusters, and digs out every similar case before continuing.</p></div>
 <div class="analogy"><h4>Analogy: a mechanic noticing a pattern</h4><p>One car with a squeaky brake is a fix. Five cars of the same model, all from one batch, is a recall. Grouping turns one-offs into systematic findings.</p></div>
 </div></div>`},
{id: "evalgen", nav: "EvalGen", part: "Case study: EvalGen (\"Who validates the validators?\")", h2: "A simple review UI that proposes evaluators, and the surprise that humans' criteria drift too",
 html: `<div class="two"><div>
 <p>Shreya's research interface: one output at a time, thumbs up/down, open comments, editable past labels, and a rubric builder that extracts candidate criteria from your prompt. From your labels it generated evaluator implementations (both <b>code-based and LLM-based</b>, since you really want both) and showed how well each aligned with you. It surfaced traces where automated judges <b>disagreed</b>.</p>
 <p class="note">A version is available in ChainForge, an open-source LLM chain builder.</p>
 </div><div>
 <div class="card"><h4>Criteria drift</h4><p>Reviewers kept refining what "correct" or "polished" meant as they saw more outputs, revised old labels, and invented new failure categories. Example: a prompt said "don't extract hashtags as entities"; after seeing it often, some reviewers decided certain hashtags <i>should</i> count. Evaluation is <b>evolving sensemaking</b>, not static labelling, so tools must let you create axial codes on the fly and edit past labels.</p></div>
 <div class="analogy"><h4>Analogy: grading the first exam paper vs the fiftieth</h4><p>A teacher's idea of a "good answer" sharpens by paper 50. Good teachers go back and re-mark the first ten.</p></div>
 </div></div>`},
{id: "docwrangler", nav: "DocWrangler", part: "Case study: DocWrangler", h2: "An IDE for document-processing pipelines where open codes become prompt improvements",
 html: `<div class="two"><div>
 <p>A domain-specific interface (Shreya's research) for building LLM pipelines that analyse documents. Demo: airline customer-support transcripts. While reading outputs she wrote open codes; many were <b>Gulf of specification</b> issues, e.g., she wanted quotes extracted but never said so in the prompt.</p>
 <p>An <b>"improve prompt"</b> tool gathers the open codes related to a prompt and proposes a revision. She usually gives feedback on the suggestion rather than editing it directly, because she needs to add application context.</p>
 </div><div>
 <div class="card"><h4>Why skip a judge here?</h4><p>This early-stage loop targets specification problems: you discover what you actually want and update the prompt. No formal measurement step yet. That matches Lesson 4: fix spec failures in the prompt before building evaluators.</p></div>
 <div class="card"><h4>Takeaway from both case studies</h4><p>Close the loop as tightly as possible: reading → notes → criteria/evaluators or prompt fixes, inside one tool, while staying in flow.</p></div>
 </div></div>`},
{id: "loop", nav: "Into the workflow", part: "Integrating review into engineering", h2: "If people don't use your review tool regularly, it isn't low-friction enough yet",
 html: `<div class="two"><div data-w="loopsteps"></div>
 <div><div class="card"><h4>Buttons that turn insight into action</h4><ul class="clean"><li>"Add to golden set" → straight into the CI regression set.</li><li>"File bug" → ticket pre-filled with trace details.</li><li>Dashboards: most frequent failure types this week, where reviewers disagree with judges.</li></ul></div>
 <div class="card"><h4>Evolution of one review UI (reader's real-estate example)</h4><p>Spreadsheet (scrolling, raw text, one comment column) → simple custom UI (client info and email side by side, Good/Bad buttons, comment box) → richer UI with failure-mode tags, hotkeys, highlighted sentences and metadata.</p></div>
 <div class="card"><h4>From the class Q&A</h4><p>Ambiguous user intent is one of the top RAG errors Shreya sees; clarifying intent is "here to stay". Reading traces is how you notice it.</p></div></div></div>`}
],
widgets: {
 principles: {type: "tabs", title: "Review-UI principles (with Hamel's examples)", items: [
  ["Native form", "<h4>Show it how users see it</h4><p>Humans are visual. Render an email like an email, tags as coloured chips, a product description beside its attributes, not a JSON blob in a cell.</p>", ''],
  ["Recognition over recall", "<h4>Don't make reviewers remember</h4><p>There are too many failure modes, with a long tail, to keep in your head. Show existing failure-mode tags as buttons, with short definitions.</p>", ''],
  ["Flow state", "<h4>Minimise movement</h4><p>Hotkeys, no window switching, no mouse hunting. One trace, decide, next.</p>", ''],
  ["Hide the noise", "<h4>Collapse what's always the same</h4><p>NurtureBoss's long system prompt should be tucked away on every trace (still reachable). Each domain has its own idiosyncrasy.</p>", ''],
  ["Visibility of status", "<h4>Where am I?</h4><p>Which trace, how many left, what's labelled.</p>", ''],
  ["Control + error prevention", "<h4>Undo, back, defer</h4><p>Easy to fix a wrong label; require a reason for 'fail'; distinct controls so you don't misclick.</p>", '']]},
 sampling: {type: "tabs", title: "Sampling strategies", items: [
  ["Random", "<h4>Unbiased baseline</h4><p>A fair picture of overall quality. Inefficient when most outputs are fine and misses rare failures. Start here.</p>", ''],
  ["Uncertainty", "<h4>Where automation is unsure</h4><p>Like active learning. Traces that fail some criteria but not others; a judge that flips across runs at temperature &gt; 0; a code check and a judge that disagree (what EvalGen used).</p>", ''],
  ["Failure-driven", "<h4>Known problems</h4><p>Guardrail failures, timeouts, thumbs-down. High precision, lower recall: catches known errors fast, misses subtle new ones.</p>", ''],
  ["Mix", "<h4>Combine</h4><p>Random for coverage + uncertainty for judge improvement + failures for urgent fixes. Use clusters and search to expand on whatever you find.</p>", '']]},
 loopsteps: {type: "steps", title: "Human review as a routine", items: [
  ["Scheduled batches", "<p>A daily or weekly job samples traces and pings reviewers on Slack or email: \"Your review set is ready.\"</p>"],
  ["Urgent routing", "<p>Safety violations, broken tool calls, regressions from monitoring go straight to on-call reviewers.</p>"],
  ["Back into the golden set", "<p>Failed traces become CI regression cases.</p>"],
  ["Back into the judges", "<p>Human labels keep checking judge accuracy; repeated disagreements trigger a judge revision.</p>"],
  ["Back into the backlog", "<p>Patterns become bugs and prompt changes.</p>"]]}
},
oneline: "Build your own review interface (vibe-coded, native-form rendering, recognition over recall, hotkeys, defer, noise hidden) because fast data review drives engineering speed; sample randomly first, then by uncertainty and failures; use clustering and search for systematic issues; expect criteria drift (EvalGen); and wire every review action back into golden sets, judges and the backlog.",
qa: [
 ["Why build a custom review interface?", "Spreadsheets and generic viewers are slow and break flow; a custom UI can raise throughput tenfold (Hamel: ~20 → 200+ traces/hour), and review speed drives engineering speed.", ""],
 ["What must every review tool include?", "The full trace (collapsible), binary failure-mode tags, an overall verdict, open notes.", ""],
 ["What is 'recognition over recall'?", "Showing existing failure modes as buttons so reviewers don't have to remember the long tail.", ""],
 ["Name features that speed up review.", "Hotkeys, defer, inline annotation, visual hierarchy, progressive disclosure, templates, metadata and filters, progress indicators.", ""],
 ["How do you choose which traces to review?", "Random first; then uncertainty sampling (judges disagree or flip) and failure-driven sampling (guardrails, timeouts, thumbs-down).", ""],
 ["What is uncertainty sampling?", "Prioritising traces where automated evaluators disagree or are inconsistent, like active learning.", ""],
 ["How do clustering and search help?", "They group similar traces (by metadata or embeddings) to reveal systematic failures beyond one-off examples.", ""],
 ["What is criteria drift?", "Reviewers' definitions of quality change as they see more outputs; tools must allow new categories and relabelling.", ""],
 ["What did EvalGen do?", "Collected binary labels and comments, proposed code and LLM evaluators, measured their alignment, and surfaced traces where judges disagreed.", ""],
 ["What's DocWrangler's improve-prompt idea?", "Use open codes about outputs to propose prompt revisions, targeting specification failures.", ""],
 ["How does review feed engineering?", "Labelled failures join the golden set, labels monitor judge accuracy, patterns become bugs; via one-click actions and dashboards.", ""],
 ["Should you use bulk labelling?", "Only with real expertise in your failure modes; it's fast but risky.", ""]
],
gloss: [
 ["Review interface", "A tool for humans to read traces and record labels."],
 ["Native form", "Displaying an output as users would see it."],
 ["Recognition over recall", "Show options rather than make people remember them."],
 ["Flow state", "Focused, uninterrupted work with minimal friction."],
 ["Progressive disclosure", "Showing advanced options only when needed."],
 ["Defer", "A label for 'unsure', instead of guessing."],
 ["Uncertainty sampling", "Reviewing traces where automated judges disagree or waver."],
 ["Failure-driven sampling", "Reviewing traces with known problem signals."],
 ["Semantic clustering", "Grouping traces by embedding similarity."],
 ["Criteria drift", "Evaluators' standards changing as they review more outputs."],
 ["EvalGen", "Research interface for aligning evaluators with human labels."],
 ["DocWrangler", "Research IDE for document pipelines with prompt-improvement tools."],
 ["Vibe coding", "Generating lightweight apps quickly with an AI coding assistant."]
]
};
