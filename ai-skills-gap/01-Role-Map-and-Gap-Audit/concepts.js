window.CONCEPTS = [
{
 id: "three-ai-roles", emoji: "🏬", name: "The three AI roles",
 lead: "Applied AI Engineers ship LLM features, AI Architects design how AI fits the company's systems, and AI Infrastructure engineers run the GPUs that train and serve models.",
 analogy: {emoji: "🏬", title: "building a mall", paras: [
  "One team fits out the shops customers walk into (Applied AI). One draws the blueprint so shops, parking and fire exits work together (Architect). One runs the power plant and lifts (Infra)."],
  punch: "Shops, blueprint, power plant."},
 why: {compare: {head: ["Role", "Goes deep on", "Judged by"], rows: [["Applied AI", "RAG, evals, APIs", "Quality metrics moved"], ["Architect", "Trade-offs, cost, platforms", "Decisions and adoption"], ["Infra", "GPUs, serving, training", "Throughput, SLOs, cost"]]}},
 steps: ["Read the job description's verbs.", "Map them to build, design or run.", "Pick one target role.", "Order your study for it.", "Prepare proof in that area."],
 uses: [{t: "Common titles", rows: [["Applied", "AI Engineer, LLM Engineer, FDE"], ["Architect", "AI Architect, Principal Engineer (AI)"], ["Infra", "ML Infra, AI Platform Engineer"]]}],
 tools: "Job descriptions, the self-audit on the notes page.",
 helps: ["Focused preparation"],
 hurts: ["Trying to prepare for all three equally"],
 oneliner: "Applied AI engineers ship features, architects own cross-team decisions and platforms, infra engineers own GPUs for training and serving; I target one and keep working knowledge of the others.",
 hook: "Shops, blueprint, power plant."
},
{
 id: "ai-interview-loop", emoji: "🧭", name: "The AI interview loop",
 lead: "Senior AI loops usually combine coding, classic system design, an AI system design round, a domain deep dive and behavioural interviews, weighted differently per role.",
 analogy: {emoji: "🏏", title: "a cricket selection trial", paras: [
  "Everyone bats and fields (coding, behavioural), but a bowler is judged mainly on bowling and a keeper on keeping. Know which specialist trial you're in."],
  punch: "Everyone bats; specialists are picked on their speciality."},
 why: {paras: ["Most candidates prepare DSA and classic design but walk into the AI design and deep-dive rounds without a framework or numbers. That's where senior offers are won or lost."]},
 steps: ["Ask the recruiter for the round list.", "Map each round to your prep.", "Drill AI design with numbers.", "Prepare one deep-dive area.", "Prepare stories for behavioural rounds."],
 uses: [{t: "Typical onsite", rows: [["Rounds", "4–6"], ["AI-specific", "1–2 (design + deep dive)"]]}],
 tools: "Recruiter prep docs, mock partners, timed scripts from each lesson.",
 helps: ["No surprises on the day"],
 hurts: ["Preparing only DSA"],
 oneliner: "I prepare each round separately: coding, classic and AI system design with numbers, one deep-dive area, and behavioural stories, weighted by the role.",
 hook: "Everyone bats; specialists are picked on their speciality."
},
{
 id: "ai-system-design-round", emoji: "📐", name: "The AI system design round",
 lead: "An interview where you design an LLM product or platform end to end: requirements, architecture, data and retrieval, model choice, evals, safety, latency, cost and failure modes.",
 analogy: {emoji: "🏠", title: "an architect's site visit", paras: [
  "A client asks for a house. A good architect asks how many people live there and the budget before drawing, then explains plumbing, wiring and fire safety, not just the facade."],
  punch: "Ask first, draw second, explain the plumbing."},
 why: {compare: {head: ["Weak answer", "Strong answer"], rows: [["Draws boxes immediately", "Clarifies users, scale, quality bar"], ["\"Use GPT and a vector DB\"", "Justifies model, retrieval and cost"], ["No evaluation", "Offline evals, online metrics, judges"], ["Ignores failure", "Fallbacks, guardrails, timeouts"]]}},
 steps: ["Clarify requirements and numbers.", "Sketch the high-level flow.", "Go deep on retrieval or agent loop.", "Cover evals and safety.", "Discuss latency, cost and scaling."],
 uses: [{t: "Common prompts", rows: [["Applied", "Support bot, code assistant"], ["Architect", "Company AI platform"], ["Infra", "Serving 50 requests/s on GPUs"]]}],
 tools: "The framework in Lesson 07; scripts in each lesson's teach page.",
 helps: ["Showing senior judgement"],
 hurts: ["Tool-name answers without trade-offs"],
 oneliner: "In AI design rounds I clarify scale and quality first, sketch the flow, then go deep on retrieval or agents and finish with evals, safety, latency and cost in numbers.",
 hook: "Ask first, draw second, explain the plumbing."
},
{
 id: "t-shaped-engineer", emoji: "🍛", name: "T-shaped AI engineer",
 lead: "Working knowledge across the whole AI stack (the bar of the T) plus real depth in the area your target role needs (the stem).",
 analogy: {emoji: "🍛", title: "a thali", paras: [
  "A bit of every dish, plus one dish the restaurant is famous for. Only one dish feels thin; ten bland dishes don't bring people back."],
  punch: "Taste of everything, one signature dish."},
 why: {paras: ["Screens test breadth (can you talk about RAG, agents, evals, serving?). Deep dives test depth (can you go three levels down on one?). You need both."]},
 steps: ["List the stack areas.", "Reach 'can explain' in each.", "Pick one depth area from your target role.", "Go three levels deep there.", "Build a project that proves the depth."],
 uses: [{t: "Depth by role", rows: [["Applied", "Retrieval + evals"], ["Architect", "Cost + platforms"], ["Infra", "GPUs + serving"]]}],
 tools: "This course for breadth; one project for depth.",
 helps: ["Passing both screens and deep dives"],
 hurts: ["Shallow familiarity with 30 tools"],
 oneliner: "I aim to be T-shaped: comfortable across the AI stack and genuinely deep in one area, with a project that proves the depth.",
 hook: "Taste of everything, one signature dish."
},
{
 id: "skills-gap-audit", emoji: "📋", name: "Skills gap audit",
 lead: "Score each skill honestly from 0 (never touched) to 3 (can defend trade-offs), weight by what your target role needs, and fix the biggest weighted gaps first.",
 analogy: {emoji: "🩺", title: "a full-body check-up", paras: [
  "The doctor measures everything, then treats what matters most for your age and goals first, not whatever is easiest."],
  punch: "Measure everything, treat what matters most."},
 why: {paras: ["Without a score you study what feels comfortable. Weighted scores turn a vague worry ('I'm behind on AI') into a short ordered list."]},
 steps: ["Rate 15 skills 0–3.", "Weight by role.", "Sort gaps by weight × shortfall.", "Plan the top three first.", "Re-score every two weeks."],
 uses: [{t: "Scale", rows: [["0", "Never touched"], ["1", "Read about it"], ["2", "Built something"], ["3", "Can defend in an interview"]]}],
 tools: "The self-audit widget on the notes page.",
 helps: ["Ordered, honest priorities"],
 hurts: ["Over-scoring yourself"],
 oneliner: "I score each skill 0–3, weight by my target role, fix the largest weighted gaps first and re-score every two weeks.",
 hook: "Measure everything, treat what matters most."
},
{
 id: "proof-of-work", emoji: "🏆", name: "Proof of work",
 lead: "Evidence another person can check: a deployed project with metrics, a decision record, a benchmark you ran, or a write-up. It turns 'I learned X' into 'I did X, and here's the number'.",
 analogy: {emoji: "🍲", title: "a cooking competition", paras: [
  "Judges don't read your list of recipes; they taste the dish. A plate on the table beats any number of cookbooks on the shelf."],
  punch: "Serve the dish, not the recipe list."},
 why: {compare: {head: ["Weak signal", "Strong signal"], rows: [["Certificate", "Deployed project with metrics"], ["\"Knows vLLM\"", "Benchmark: tokens/s, TTFT, cost"], ["\"Architecture skills\"", "A written decision record"]]}},
 steps: ["Close a gap with a small build.", "Measure one number.", "Write ten lines about it.", "Publish code and a short post.", "Put the number on your resume."],
 uses: [{t: "Resume bullet", rows: [["Pattern", "Did X, measured Y, improved by Z, at cost C"]]}],
 tools: "GitHub, a blog, short demo videos.",
 helps: ["Getting calls and deep dives"],
 hurts: ["Notebook demos with no metric"],
 oneliner: "I turn every skill into proof someone can check: a deployed project with a metric, a decision record, or a benchmark, each with a short write-up.",
 hook: "Serve the dish, not the recipe list."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "three-ai-roles": {
  alt: "A mall drawn as three parts: shops at the front labelled Applied, a blueprint labelled Architect, and a power plant labelled Infra.",
  key: [["Shops", "Applied AI: features users touch"], ["Blueprint", "Architect: how it fits together"], ["Power plant", "Infra: GPUs and serving"]],
  draw: I => [
   I.box(30, 60, 160, 150, "shops"), I.text(110, 150, "🛍️", {size: 34}), I.tag(110, 240, "Applied", {w: 100}),
   I.box(220, 60, 160, 150, "blueprint", {accent: true}), I.text(300, 150, "📐", {size: 34}), I.tag(300, 240, "Architect", {w: 100}),
   I.box(410, 60, 160, 150, "power plant"), I.text(490, 150, "⚡", {size: 34}), I.tag(490, 240, "Infra", {w: 100})
  ]},
 "ai-interview-loop": {
  alt: "A row of six round tiles: coding, classic design, AI design (highlighted), deep dive (highlighted), practical, behavioural.",
  key: [["Highlighted tiles", "rounds most candidates under-prepare"]],
  draw: I => [
   ...[["coding", false], ["design", false], ["AI design", true], ["deep dive", true], ["practical", false], ["stories", false]].map(([t, a], i) => I.box(12 + i * 98, 100, 86, 80, null, {accent: a})),
   ...[["coding"], ["design"], ["AI design"], ["deep dive"], ["practical"], ["stories"]].map(([t], i) => I.text(55 + i * 98, 145, t, {size: 13})),
   I.tag(300, 240, "AI design + deep dive decide seniority", {w: 290})
  ]},
 "ai-system-design-round": {
  alt: "A client speech bubble asking for a house, an architect asking questions first, then a house with labelled plumbing and wiring.",
  key: [["Bubble", "clarify requirements"], ["House", "design with the hidden parts explained"]],
  draw: I => [
   I.person(70, 150, {label: "client"}), I.bubble(110, 30, 150, 50, "a house, please"),
   I.person(300, 150, {label: "you", c: "orange"}), I.bubble(330, 30, 150, 50, "for how many?"),
   I.box(430, 120, 150, 110, "design", {accent: true}), I.text(505, 185, "evals · cost", {size: 12}), I.text(505, 205, "safety · scale", {size: 12}),
   I.arrow(340, 170, 426, 175)
  ]},
 "t-shaped-engineer": {
  alt: "A large letter T: the top bar split into small stack areas, the vertical stem labelled with one deep area.",
  key: [["Top bar", "breadth across the AI stack"], ["Stem", "depth in one area"]],
  draw: I => [
   ...["LLM", "RAG", "agents", "evals", "serving", "security"].map((t, i) => [I.box(30 + i * 90, 40, 84, 50, null, {dim: i !== 1}), I.text(72 + i * 90, 70, t, {size: 13})]),
   I.box(120, 96, 84, 170, null, {accent: true}), I.text(162, 180, "deep", {size: 14, weight: 600}),
   I.tag(450, 190, "one signature dish", {w: 160})
  ]},
 "skills-gap-audit": {
  alt: "A checklist of five skills with bars of different lengths; the two shortest bars that matter for the role are circled in orange.",
  key: [["Bars", "your 0–3 scores"], ["Orange", "largest weighted gaps"]],
  draw: I => [
   ...[["LLM APIs", 3, false], ["vector index", 1, true], ["security", 1, true], ["evals", 2, false], ["serving", 2, false]].map(([t, s, g], i) => [
    I.text(110, 62 + i * 44, t, {size: 13}),
    `<rect x="190" y="${48 + i * 44}" width="270" height="24" rx="6" class="box"/>`,
    `<rect x="190" y="${48 + i * 44}" width="${s * 90}" height="24" rx="6" class="${g ? "f-orange" : "f-sky"}"/>`]),
   I.tag(530, 120, "fix first", {w: 90})
  ]},
 "proof-of-work": {
  alt: "A plate of food on a table in front of a judge with a tick, while a shelf of recipe books behind is greyed out.",
  key: [["Plate", "a deployed project with a number"], ["Greyed books", "certificates and lists of tools"]],
  draw: I => [
   I.box(30, 90, 130, 130, "books", {dim: true}), I.text(95, 160, "📚", {size: 34}), I.cross(95, 250),
   I.box(220, 110, 180, 100, "project + metric", {accent: true}), I.text(310, 175, "recall 0.71 → 0.86", {size: 12}), I.tick(310, 250),
   I.person(500, 150, {label: "judge"}), I.arrow(470, 160, 404, 160)
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
