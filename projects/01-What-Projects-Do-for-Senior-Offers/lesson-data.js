PJ_DATA.push({
n: "01",
big: "At senior level, a project isn't proof you can code. It's proof you can make and measure engineering decisions in a domain the company cares about.",
lead: "Before building anything, be clear about what side projects can and can't do for a senior candidate at companies like Google, Databricks or Stripe. Used well, they open doors your job title doesn't, and they give you better material for every round. Used badly, they're a GitHub graveyard nobody opens.",
why: "Your time is limited: you're also doing the coding plan and behavioural prep. Knowing exactly where projects pay off tells you how deep to go, what to measure, and how to present them.",
an: {t: "A chef's signature dishes", s: "An experienced chef applying to a five-star hotel isn't hired for listing 40 dishes. They bring three signature dishes, cooked perfectly, and can explain every choice: why this spice, what went wrong the first time, how they'd serve 500 people. The tasting panel remembers those three dishes. Your projects are your signature dishes."},
sections: [
 {id: "where", nav: "Where they help", part: "Honest view", h: "Where projects move the needle for senior roles",
  blocks: [{table: {cols: ["Stage", "What projects do", "How much they matter"], rows: [
   ["Resume screen and recruiter", "Fill gaps your job doesn't show (LLMs in production, streaming, inference); add keywords backed by real work", "Medium: high if your day job is in a different area"],
   ["Hiring manager / team match", "Show you already think in their domain; great conversation starter", "High at Google, Databricks, Microsoft-style team matching"],
   ["System design", "Real numbers and failures from something you built: 'my gateway added 4 ms at p99'", "High: rare first-hand evidence"],
   ["Behavioural", "Ownership, ambiguity, failure and trade-off stories you can defend in detail", "Medium-high, especially where work stories are thin"],
   ["Project deep-dive round", "Some companies ask you to present or discuss a past project in depth", "Very high when it happens"],
   ["Coding rounds", "Little direct effect", "Low: the coding plan (Course 12) covers this"],
   ["Level and offer", "Indirectly: stronger design and behavioural evidence supports a senior level", "Medium"]]}},
   {callout: {cls: "warn", t: "What projects can't do", s: "They don't replace years of experience or a strong coding round, and interviewers will discount anything that looks like a tutorial clone. They work when they're deep, measured, finished and clearly yours."}}]},
 {id: "depth", nav: "Depth beats breadth", part: "The strategy", h: "Why four deep projects beat twenty tutorials",
  two: [[{list: ["Interviewers probe 2–3 levels deep. A tutorial project collapses at the second 'why?'; a deep one gets better.", "Numbers need real work: an eval set, a load test, a crash drill. You can't fake those in a weekend.", "Each project covers several interview themes at once (design, failure, trade-offs, impact).", "Finished projects with a strong README get opened; half-finished ones hurt more than they help."]}],
        [{grid: [["Tutorial clone", "Followed a video, default dataset, no measurements, README is setup steps.", "bad"], ["Senior signal", "Messy real data, decisions recorded, numbers before/after, failures documented, deployed or load-tested.", "good"]], cols: 1}]]},
 {id: "bar", nav: "What 'senior' looks like", part: "The bar", h: "What makes a project read as senior",
  blocks: [{grid: [["Real constraints", "Messy data, latency budgets, cost limits, failure modes, permissions."], ["Recorded decisions", "Options considered and why one was chosen (decision log)."], ["Measured outcomes", "Eval scores, p99, throughput, cost, before → after."], ["Failure drills", "You broke it on purpose and fixed it: crashes, duplicates, injections."], ["Production habits", "Tests, CI, observability, config, a one-command run."], ["Clear story", "A README that explains the problem and results in 30 seconds."]], cols: 3}]},
 {id: "traps", nav: "Common traps", part: "Avoid", h: "Traps that waste months",
  blocks: [{table: {cols: ["Trap", "Better"], rows: [
   ["Starting five projects, finishing none", "One at a time, to a 'minimum showable version' first (Lesson 16)"],
   ["Chasing the newest framework", "Choose boring, well-known tools; spend effort on measurement and reliability"],
   ["Polishing UI", "A simple UI or API + a great README and numbers; most interviewers never run it"],
   ["No numbers", "Every milestone ends with one measured number in the README"],
   ["Copying code", "Build by hand (your CLAUDE.md rules), so you can defend every line in interviews"],
   ["Presenting side projects as work projects", "Label them clearly as personal projects; be precise about scale (synthetic vs real data)"]]}}]}
],
cards: [
 {id: "c-01-1", q: "In which interview stages do projects matter most for senior roles?", a: "Hiring-manager/team-match conversations, system design (first-hand numbers), project deep-dives, and behavioural stories; less in coding rounds."},
 {id: "c-01-2", q: "What makes a project read as senior rather than a tutorial?", a: "Real constraints, recorded decisions, measured outcomes, failure drills, production habits and a clear README."},
 {id: "c-01-3", q: "Why four deep projects instead of many small ones?", a: "Interviewers probe deeply; only deep, measured, finished projects survive follow-ups and supply strong design and behavioural material."}]
});
