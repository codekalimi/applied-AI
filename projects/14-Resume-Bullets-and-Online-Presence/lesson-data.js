PJ_DATA.push({
n: "14",
big: "A project bullet = what you built + the hard part + a measured result. One line, no buzzword soup, and a link that leads to a README that backs it up.",
lead: "Projects only help if they're visible and believable in the 30 seconds a recruiter spends on your resume, and in the minute a hiring manager spends on your GitHub or LinkedIn. This lesson covers resume bullets, where projects go on a senior resume, your GitHub profile, LinkedIn posts and one strong blog post per project.",
why: "For senior candidates, the resume is dominated by work experience. A tight 'Selected projects' section with measured bullets fills specific gaps (AI in production, streaming, inference) without looking like padding.",
an: {t: "The label on a packet of masala", s: "On a crowded shop shelf, a masala packet sells by its label: what it is, what's special ('no added colour'), and one proof (a certification mark). Nobody reads the full ingredients list first. A resume bullet is that label."},
sections: [
 {id: "formula", nav: "Bullet formula", part: "Resume", h: "The bullet formula",
  two: [[{steps: [["Built…", "What it is, in plain words."], ["…with/handling…", "The hard part or key technique."], ["…achieving…", "A measured result, with the comparison."], ["(optional) …for…", "Scale or context, honestly stated (synthetic vs real data)."]]},
         {callout: {cls: "warn", t: "Honesty rules", s: "Label personal projects clearly; never imply they ran in production at an employer. Say 'synthetic 50k events/s load test', not '50k users'."}}],
        [{table: {cols: ["Project", "Example bullet (replace with your numbers)"], rows: [
          ["P1", "Built a permission-aware RAG assistant over ~5k messy enterprise documents; hybrid retrieval + reranking raised recall@5 from 0.61 to 0.84, with 0/50 permission leaks and a CI eval gate."],
          ["P2", "Built an OpenAI-compatible LLM gateway with routing, fallbacks, budgets and idempotency keys; sustained 800 req/s at 6 ms p99 overhead and 0 duplicate upstream calls under concurrent retries."],
          ["P3", "Built a Kafka + Flink anomaly pipeline with event-time windows and exactly-once results; 0 duplicates across crash drills, 20k events/s at 180 ms end-to-end p99 (synthetic load)."],
          ["P4", "Built an agentic planning copilot driving an OR-Tools solver via MCP tools, with role-based approvals and audit; 86% task success and 0 approval bypasses across 120 test requests."],
          ["Add-on", "Benchmarked an 8B open model on one rented GPU: continuous batching gave 9× throughput over a naive server; reported TTFT/ITL percentiles and cost per million tokens."]]}}]]},
 {id: "placement", nav: "Where projects go", part: "Resume", h: "Where projects go on a senior resume",
  blocks: [{list: ["Work experience stays first; projects go in a short 'Selected projects' section after it (or before it only if your work is far from the target role).", "Two to three projects, one or two bullets each, each with a GitHub link.", "Order them per company using the signal map (Lesson 02).", "Skills section lists only tools you've actually used in work or these projects.", "One page is ideal; two is acceptable at senior level if every line earns its place."]}]},
 {id: "online", nav: "GitHub and LinkedIn", part: "Online", h: "GitHub, LinkedIn and one blog post per project",
  blocks: [{table: {cols: ["Channel", "Do", "Don't"], rows: [
   ["GitHub profile", "Pin the 4 projects; a short profile README with one line + one number each; clean commit history", "Dozens of forked or tutorial repos above your real work"],
   ["Each repo", "README template from Lesson 13; docs/ folder; CI badge; licence", "Empty README, secrets in history, broken setup"],
   ["LinkedIn", "One post per finished milestone set: the problem, one chart, one lesson learned", "Daily hype posts; vague 'excited to share'"],
   ["Blog post (one per project)", "Deep dive on the hardest part: 'What I learned making a Kafka pipeline exactly-once'", "Rewriting docs or tutorials"],
   ["Resume link", "Link directly to the repo; make sure the first screen sells it", "Linking to a profile with no pinned projects"]]}},
   {callout: {t: "A good blog post is a door-opener", s: "A clear write-up of a real problem (with numbers and a failure) is shareable, gets read by engineers at your target companies, and gives recruiters something specific to mention."}}]}
],
cards: [
 {id: "c-14-1", q: "What's the project bullet formula?", a: "Built [what] + with/handling [the hard part] + achieving [measured result with comparison], with scale stated honestly."},
 {id: "c-14-2", q: "Where should projects go on a senior resume?", a: "A short 'Selected projects' section after work experience: 2–3 projects, 1–2 bullets each with links, ordered per company."},
 {id: "c-14-3", q: "One honesty rule for project bullets?", a: "Label personal projects clearly and state scale accurately (e.g. synthetic load), never implying employer production use."}]
});
