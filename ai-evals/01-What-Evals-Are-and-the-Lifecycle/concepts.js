window.CONCEPTS = [
{
 id: "product-evals", emoji: "🧪", name: "Product evals vs model benchmarks",
 lead: "A benchmark measures how good a model is at general tasks. A product eval measures whether your whole system (prompt, data, retrieval, tools, users) does your job well. You need the second.",
 analogy: {emoji: "🎓", title: "board-exam marks vs doing the job", paras: [
  "A 99% in the board exam says the student is capable. It doesn't say whether they'll handle your kirana shop's Diwali rush. For that you watch them do your actual work."],
  punch: "Marks show ability; the job shows fit."},
 why: {compare: {head: ["", "Benchmark / leaderboard", "Product eval"], rows: [["Tests", "General model ability", "Your users' tasks"], ["Data", "Public test sets", "Your traces and test set"], ["Risks", "Contamination, leaderboards disagree", "Must be built and maintained"], ["Answers", "Which model is capable?", "Does our feature work?"]]}},
 steps: ["Use leaderboards only to shortlist models.", "Write down what good means for your product.", "Build a test set from realistic queries.", "Score the whole pipeline, not the model alone.", "Re-run on every change."],
 uses: [
  {t: "Recipe Bot", rows: [["Product eval", "Respects stated allergies? Lists quantities?"]]},
  {t: "Model choice", rows: [["Leaderboard", "Shortlist 3 models, then compare on your eval"]]}],
 tools: "Your own test set; LMArena / SWE-bench only for shortlisting.",
 helps: ["Choosing between models for your task", "Proving your feature works"],
 hurts: ["Trusting a leaderboard rank as proof of product quality"],
 oneliner: "Benchmarks tell me which models are capable; product evals tell me whether my system (prompt, data, tools and users together) actually works, so I shortlist with leaderboards and decide with my own eval.",
 hook: "Marks show ability; the job shows fit."
},
{
 id: "three-gulfs", emoji: "🌉", name: "The Three Gulfs",
 lead: "Building with LLMs means crossing three gaps: understanding your data and the model's behaviour (comprehension), telling the model exactly what you want (specification), and making it work on inputs you never tried (generalization).",
 analogy: {emoji: "👨‍🍳", title: "hiring a cook from another state", paras: [
  "You don't really know what your customers order (comprehension). You say \"less spicy\" without saying how much (specification). The cook nails your five trial dishes, then fails on one they've never seen (generalization)."],
  punch: "Know the orders, say it clearly, test new dishes."},
 why: {compare: {head: ["Gulf", "Trap", "Bridge"], rows: [["Comprehension", "Blind to how users really ask", "Error analysis"], ["Specification", "Ambiguous prompt (\"easy recipe\")", "Explicit always/never rules"], ["Generalization", "Works on tests, fails on new inputs", "Diverse tests + measurement"]]}},
 steps: ["Read real traces to see the variety of requests.", "Turn vague intentions into explicit rules.", "Test on varied and unusual inputs.", "Measure which gulf a failure comes from.", "Fix that gulf specifically."],
 uses: [
  {t: "\"Easy recipe\"", rows: [["Gulf", "Specification: define easy"]]},
  {t: "\"I have chicken and culinary apathy\"", rows: [["Gulf", "Comprehension: real users are messy"]]}],
 tools: "Trace viewers, spreadsheets, your prompt.",
 helps: ["Diagnosing why a failure happened", "Explaining LLM work to stakeholders"],
 hurts: ["Treating every failure as 'needs a better model'"],
 oneliner: "I think about LLM failures as three gulfs: comprehension (I haven't understood the data), specification (my prompt is ambiguous) and generalization (it fails on new inputs), and each has a different fix.",
 hook: "Know the orders, say it clearly, test new dishes."
},
{
 id: "analyze-measure-improve", emoji: "🔁", name: "Analyze → Measure → Improve",
 lead: "The evaluation lifecycle: read real traces to find how the system fails (analyze), build evaluators that count each failure type (measure), then fix the biggest ones, simplest fix first (improve). Repeat.",
 analogy: {emoji: "🩺", title: "a doctor's visit", paras: [
  "First the doctor examines you and asks questions (analyze). Then orders blood tests to measure what's wrong and how badly (measure). Only then prescribes medicine (improve), and re-tests after a month."],
  punch: "Examine, test, then treat."},
 why: {compare: {head: ["Phase", "Trap", "Instead"], rows: [["Analyze", "Outsourcing it; too few examples", "Product owner reads till saturation"], ["Measure", "Unchecked judges; leaked examples", "Validate on held-out human labels"], ["Improve", "Fine-tuning first", "Simplest fix first, re-measure"]]}},
 steps: ["Build a reasonable first version.", "Analyze: read traces, note failures, group into modes.", "Measure: an evaluator per mode, count prevalence.", "Improve: fix the most common/harmful, simplest first.", "Re-measure and repeat."],
 uses: [
  {t: "Recipe Bot", rows: [["Analyze", "Finds 'ignores dietary constraint'"], ["Measure", "18% of traces"], ["Improve", "Prompt rule → 4%"]]}],
 tools: "Trace viewer, spreadsheet, code checks, LLM judges.",
 helps: ["Stopping whack-a-mole", "Knowing whether a fix helped"],
 hurts: ["Skipping analyze and measuring generic metrics"],
 oneliner: "I follow analyze → measure → improve: read traces to find failure modes, build evaluators to count them, fix the biggest with the simplest change, and re-measure, because improving before measuring is guessing.",
 hook: "Examine, test, then treat."
},
{
 id: "specifications", emoji: "📋", name: "Specifications with checks",
 lead: "Specifications are explicit rules for what the bot must always and never do. For each one, decide how you'd check it (code, LLM judge or human), because a rule nobody can check is only a wish.",
 analogy: {emoji: "🏗️", title: "a building inspector's checklist", paras: [
  "\"Every floor has two fire exits\" is a rule an inspector can walk in and verify. \"The building should feel safe\" isn't, until you say what that means."],
  punch: "If you can't inspect it, it isn't a rule."},
 why: {compare: {head: ["Spec", "Type", "How to check"], rows: [["Has an Ingredients section", "Always", "Code (regex)"], ["No allergen the user mentioned", "Never", "LLM judge"], ["Steps are clear", "Always", "Judge with a rubric / human"]]}},
 steps: ["List what would make users unhappy.", "Turn each into an always or never rule.", "Write 'how would I check this?' beside each.", "Put the rules in the prompt.", "Build the checks later as evaluators."],
 uses: [
  {t: "Recipe Bot", rows: [["Always", "Quantities for every ingredient"], ["Never", "Unsafe cooking methods"]]},
  {t: "Support bot", rows: [["Never", "Promise refunds outside policy"]]}],
 tools: "A spec table (rule, type, check, owner).",
 helps: ["Clear prompts", "A ready-made list of future evaluators"],
 hurts: ["Vague rules like 'be helpful'"],
 oneliner: "I write specifications as always/never rules and pair each with how I'd check it (code, judge or human), so the prompt and the future eval suite come from the same list.",
 hook: "If you can't inspect it, it isn't a rule."
},
{
 id: "agency", emoji: "🎚️", name: "Agency",
 lead: "Agency is how much freedom the bot has when a request is unclear or conflicting: decide for the user, ask a question, or follow the words literally. Choose it on purpose and write it in the prompt.",
 analogy: {emoji: "🛺", title: "an auto driver and a closed road", paras: [
  "One driver takes a detour without asking (high agency). Another asks, \"Road's closed, shall I go via the market?\" (medium). A third stops at the barrier because you said \"take MG Road\" (low)."],
  punch: "Detour, ask, or stop: decide in advance."},
 why: {compare: {head: ["Level", "\"Quick dinner, chicken + potatoes\" (roast = 1 hr)", "Risk"], rows: [["High", "Suggests a different quick recipe", "Overrides what user wanted"], ["Medium", "Asks if an hour is OK", "Extra turn"], ["Low", "Gives the roast anyway", "Ignores 'quick'"]]}},
 steps: ["Find requests with conflicts or gaps.", "Decide the agency level per situation.", "Write it in the prompt (\"if X conflicts with Y, ask\").", "Check behaviour on conflicting test cases."],
 uses: [
  {t: "Recipe Bot", rows: [["Choice", "Ask when time conflicts with dish"]]},
  {t: "Coding agent", rows: [["Choice", "Ask before deleting files"]]}],
 tools: "Prompt rules, conflict test cases.",
 helps: ["Consistent behaviour on unclear requests"],
 hurts: ["Leaving it unspecified: the model picks differently each time"],
 oneliner: "Agency, meaning whether the bot decides, asks or follows literally when a request conflicts, is a specification I set deliberately in the prompt and test with conflicting cases.",
 hook: "Detour, ask, or stop: decide in advance."
},
{
 id: "eval-vendors", emoji: "🛒", name: "Buying an eval tool",
 lead: "Eval platforms (Braintrust, Arize Phoenix, LangSmith and others) offer tracing, datasets, prompt management, pre-built judges, monitoring and annotation. They help you scale a process you already have; they can't decide what to evaluate.",
 analogy: {emoji: "🏋️", title: "a gym membership", paras: [
  "The fancy gym helps once you know your routine. Buying it before you know what you're training for means paying for machines you never use."],
  punch: "Know your routine before you buy the gym."},
 why: {compare: {head: ["Stage", "Need a tool?", "Why"], rows: [["Sniff test", "No", "Few traces, fast changes"], ["Scaling", "Often", "Volume, automation, cross-team UI"], ["Any stage", "Check its judges", "Preference leakage, who judges the judge"]]}},
 steps: ["Write your eval playbook first.", "List the features you actually need at your scale.", "Check pre-built judges against human labels.", "Watch for lock-in (tracing is hard to remove).", "Keep humans in the loop for annotation."],
 uses: [
  {t: "Early prototype", rows: [["Use", "Spreadsheet + notebook"]]},
  {t: "Many teams, big traffic", rows: [["Use", "Platform with tracing + annotation UI"]]}],
 tools: "Braintrust, Arize Phoenix, LangSmith, Langfuse.",
 helps: ["Scale, collaboration with non-engineers, debugging agents"],
 hurts: ["Buying before you know what to evaluate; trusting unvalidated judges"],
 oneliner: "I'd adopt an eval platform once we're scaling and know what we evaluate, mainly for tracing and collaborative annotation, and I'd validate any pre-built judge against our own human labels.",
 hook: "Know your routine before you buy the gym."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "product-evals": {
  alt: "Left: a student holding a 99% marksheet. Right: the same student at a shop counter serving a queue of customers, with ticks and crosses.",
  key: [["Marksheet", "benchmark score"], ["Shop counter", "your product's real task"], ["Ticks and crosses", "product eval results"]],
  draw: I => [
   I.box(30, 40, 230, 200, "Board exam"), I.person(100, 150, {c: "sky"}), I.doc(160, 110, {w: 60, h: 70}), I.text(190, 205, "99%", {size: 20, weight: 700}),
   I.box(320, 40, 250, 200, "The actual job", {accent: true}), I.person(370, 150, {c: "orange"}),
   ...[0, 1, 2].map(i => I.person(440 + i * 50, 150, {c: "soft"})), I.tick(440, 210), I.cross(490, 210), I.tick(540, 210),
   I.tag(145, 270, "benchmark", {w: 110}), I.tag(445, 270, "product eval", {w: 120})
  ]},
 "three-gulfs": {
  alt: "Three gaps between a developer on the left and a happy user on the right, labelled comprehension, specification and generalization, with a bridge over each.",
  key: [["First gap", "understanding the data"], ["Second gap", "saying exactly what you want"], ["Third gap", "working on new inputs"]],
  draw: I => [
   I.person(40, 150, {c: "sky", label: "you"}), I.person(565, 150, {c: "orange", label: "user"}),
   ...[["comprehension", 0], ["specification", 1], ["generalization", 2]].map(([t, i]) => [
    `<path d="M${100 + i * 150} 200 q60 -70 120 0" class="ar" fill="none"/>`, I.box(100 + i * 150, 200, 120, 50, null, {dim: true}), I.text(160 + i * 150, 225, t, {size: 12.5, weight: 600})]),
   I.tag(300, 80, "three different hats", {w: 170})
  ]},
 "analyze-measure-improve": {
  alt: "A circular loop of three boxes: examine (stethoscope), blood test (bars), medicine (pill), with arrows going around.",
  key: [["Examine", "analyze traces"], ["Blood test", "measure prevalence"], ["Medicine", "improve, then re-test"]],
  draw: I => [
   I.box(230, 20, 140, 60, "analyze"), I.lens(255, 60),
   I.box(420, 170, 150, 60, "measure", {accent: true}),
   I.box(30, 170, 150, 60, "improve"),
   I.arrow(372, 60, 470, 166, {curve: [460, 70]}), I.arrow(416, 210, 186, 210), I.arrow(110, 166, 226, 55, {curve: [120, 70]}),
   ...[10, 18, 7].map((h, i) => `<rect x="${532 + i * 11}" y="${224 - h}" width="8" height="${h}" class="f-orange"/>`),
   I.tag(300, 270, "examine, test, then treat", {w: 200})
  ]},
 "specifications": {
  alt: "A clipboard checklist with three rules; each rule has a small label showing how it is checked: code, judge, human.",
  key: [["Checklist rows", "always/never rules"], ["Labels on the right", "how each is checked"]],
  draw: I => [
   I.box(90, 30, 420, 230, "Spec checklist"),
   ...[["Has Ingredients section", "code"], ["No stated allergen", "judge"], ["Steps are clear", "human"]].map(([t, c], i) => [I.check(115, 90 + i * 55, i < 2), I.text(150, 90 + i * 55, t, {size: 14, anchor: "start"}), I.tag(445, 90 + i * 55, c, {w: 80, soft: i === 2})]),
   I.tag(300, 282, "how would I check this?", {w: 200})
  ]},
 "agency": {
  alt: "An auto-rickshaw reaching a 'road closed' barrier with three outcomes: a detour arrow, a speech bubble asking, and a stop sign.",
  key: [["Detour", "high agency"], ["Asking", "medium agency"], ["Stopping", "low agency"]],
  draw: I => [
   I.box(30, 120, 110, 60, "auto 🛺"), I.box(250, 110, 100, 80, "road closed", {dim: true}),
   I.arrow(144, 150, 244, 150),
   I.arrow(300, 106, 460, 50, {curve: [330, 40]}), I.tag(510, 50, "detour", {w: 80}),
   I.bubble(400, 120, 150, 50, "go via market?", {accent: true}),
   I.cross(300, 230), I.tag(390, 232, "stop", {w: 70}),
   I.tag(130, 268, "decide in advance", {w: 160})
  ]},
 "eval-vendors": {
  alt: "A gym with machines labelled tracing, datasets, judges, monitoring, annotation, and a person holding a written routine card at the entrance.",
  key: [["Machines", "platform features"], ["Routine card", "your eval playbook"]],
  draw: I => [
   I.person(70, 160, {c: "orange"}), I.doc(100, 110, {w: 44, h: 56, hl: true}), I.text(122, 185, "playbook", {size: 12, weight: 600}),
   I.box(190, 30, 390, 220, "Eval platform"),
   ...[["tracing", 0, 0], ["datasets", 1, 0], ["judges", 2, 0], ["monitoring", 0, 1], ["annotation", 1, 1], ["prompts", 2, 1]].map(([t, c, r]) => [I.box(210 + c * 122, 70 + r * 80, 110, 60, null, {dim: true}), I.text(265 + c * 122, 100 + r * 80, t, {size: 13})]),
   I.tag(300, 278, "routine first, gym second", {w: 210})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
