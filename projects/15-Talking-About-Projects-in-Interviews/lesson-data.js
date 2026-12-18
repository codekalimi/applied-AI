PJ_DATA.push({
n: "15",
big: "In interviews, a project is a source of evidence: a 2-minute pitch to open doors, first-hand numbers for system design, and real failures for behavioural answers.",
lead: "Projects show up in more rounds than you'd expect: recruiter screens, hiring-manager chats, project deep-dives, system design ('have you built something like this?') and behavioural questions. This lesson shows how to use each project in each setting, and how to handle the 'is this just a side project?' doubt.",
why: "The same project can earn points in four rounds if you prepare it as a pitch, a design walkthrough, a set of numbers and a set of stories. Unprepared, it becomes a 10-minute ramble that hurts you.",
an: {t: "A cricketer's highlight reel", s: "A player has one highlight reel but uses it differently: a 30-second clip for selectors, the full innings breakdown for the coach, a specific dismissal to explain a mistake. Your project is the innings; prepare the clip, the breakdown and the specific moments."},
sections: [
 {id: "pitch", nav: "The 2-minute pitch", part: "Opening", h: "The 2-minute project pitch",
  two: [[{steps: [["Problem (15 s)", "Who has the problem and why it's hard."], ["What you built (30 s)", "Architecture in one breath; the key design choice."], ["Numbers (30 s)", "Two or three measured results with comparisons."], ["Hardest part (30 s)", "One failure or trade-off you handled."], ["Hook (15 s)", "An invitation: 'happy to go deeper on the exactly-once design'."]]}],
        [{callout: {t: "End with a hook", s: "Ending with 'I can go deeper on X' steers the follow-up questions towards the part you know best, often the most impressive part."}}]]},
 {id: "rounds", nav: "By round", part: "Use it everywhere", h: "Using projects in each round",
  blocks: [{table: {cols: ["Round", "How to use projects"], rows: [
   ["Recruiter screen", "One sentence per project that matches the role; mention the number"],
   ["Hiring manager / team match", "Lead with the project closest to their team; ask about their version of the problem"],
   ["Project deep-dive", "Diagram, decisions, numbers, failures, what you'd change; expect 30–45 minutes of probing"],
   ["System design", "Use projects as evidence, not the answer: 'In my gateway, idempotency added about 2 ms; here I'd…'. Don't turn every design into your project"],
   ["Behavioural", "Failure drills are failure stories; design decisions are ambiguity and judgement stories; add them to your Course 13 story bank"],
   ["Coding", "Rarely relevant; don't force it"]]}}]},
 {id: "deep", nav: "Deep-dive rounds", part: "Prepare", h: "Preparing for a project deep-dive",
  blocks: [{list: ["Be able to draw the architecture from memory in 2 minutes.", "Know every number in your README and how it was measured.", "Prepare 3 decisions with alternatives and why.", "Prepare 2 failures with root cause and fix.", "Know the limits: what breaks at 10× and 100× scale, and what you'd change.", "Re-read your own code the day before: you'll be asked about specific choices."]},
   {say: "If I had to rebuild it, I'd design the idempotency store first rather than adding it in milestone five, because retro-fitting it meant touching every endpoint. At 100 times the load, the Redis round trips would dominate; I'd batch the budget updates and shard by team."}]},
 {id: "doubt", nav: "'Just a side project?'", part: "Objection", h: "Handling 'isn't this just a side project?'",
  two: [[{p: "Some interviewers discount personal projects. Don't get defensive; acknowledge the difference and point to what transfers: real constraints you imposed, measurements, failure drills, and decisions you'd make the same way at work."}],
        [{say: "You're right that it didn't have real users. That's why I focused on the parts that don't need them: I built an eval set from realistic queries, load-tested with a mock provider, and ran crash drills. The decisions, like enforcing permissions inside the retrieval query, are the same ones I'd make in production, and I've applied a couple of them at work."}]]}
],
cards: [
 {id: "c-15-1", q: "Structure of the 2-minute project pitch?", a: "Problem (15 s) → what you built (30 s) → numbers (30 s) → hardest part (30 s) → a hook inviting a deeper question (15 s)."},
 {id: "c-15-2", q: "How should you use projects in system design rounds?", a: "As first-hand evidence (numbers, trade-offs you measured), not as the answer to every design question."},
 {id: "c-15-3", q: "How do you answer 'isn't this just a side project?'", a: "Acknowledge it calmly, then point to what transfers: imposed real constraints, measurements, failure drills and production-style decisions."}]
});
