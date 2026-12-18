BH_DATA.push({
n: "02",
big: "STAR-L in about two minutes: a short setup, most of the time on what YOU did, a result with a number, and one honest learning.",
lead: "Structure is what makes a good experience sound like a strong answer. STAR (situation, task, action, result) is the common format; adding L (learning) is what makes it sound senior. The proportions matter as much as the letters: most people spend too long on the situation and too little on their actions and result.",
why: "A clear structure helps the interviewer take notes against their signals, keeps you within time, and leaves room for follow-ups, which is where much of the evaluation actually happens.",
an: {t: "Telling a cricket match story to a friend", s: "A good storyteller doesn't start with the toss and the pitch report for ten minutes. 'India needed 30 off 12 (situation). Pant had to finish it (task). He took a single to get strike, then hit two sixes over long-on (action). Won with a ball to spare (result). He waited for his ball instead of swinging at everything (learning).' That's STAR-L in thirty seconds."},
cheat: {t: "STAR-L in about two minutes (Lesson 02)", steps: [["Situation", "~15 s: context, scale, stakes"], ["Task", "~10 s: what YOU were responsible for"], ["Action", "~60 s: 3–5 concrete steps YOU took, with decisions and trade-offs"], ["Result", "~20 s: numbers, who benefited, what changed"], ["Learning", "~15 s: what you'd do differently, or now always do"]]},
sections: [
 {id: "starl", nav: "STAR-L", part: "The structure", h: "STAR-L, with timings",
  blocks: [{table: {cols: ["Part", "Time", "Include", "Avoid"], rows: [
   ["Situation", "~15 s (10%)", "Where, what, scale, why it mattered", "Company history, team org charts, every detail"],
   ["Task", "~10 s (10%)", "What you were responsible for or chose to take on", "The team's task without your part"],
   ["Action", "~60 s (50–60%)", "3–5 steps you took: decisions, trade-offs, how you got buy-in", "'We did…', tool lists, everything that happened"],
   ["Result", "~20 s (15%)", "Numbers, before/after, who benefited", "'It went well', unmeasured claims"],
   ["Learning", "~15 s (10%)", "What you'd change or now always do", "'I learned teamwork is important'"]]}},
   {callout: {t: "Aim for 2 to 2.5 minutes", s: "Short enough to keep attention and leave time for follow-ups; long enough to show depth. Under a minute usually lacks actions; over three loses the interviewer. Use the timer in Lesson 06 and in each theme lesson."}}]},
 {id: "ivswe", nav: "I vs we", part: "The biggest fix", h: "'I' versus 'we'",
  two: [[{p: "Interviewers are evaluating you, not your team. 'We built the pipeline' tells them nothing about your contribution. It feels boastful to say 'I' in Indian work culture, but in interviews it's expected and necessary. You can credit the team and still be specific about your part."},
         {table: {cols: ["Vague", "Specific"], rows: [["We decided to use a feature store.", "I proposed a feature store and wrote the design doc; the team agreed in review."], ["We fixed the latency.", "I profiled the service, found the N+1 query, and fixed it; a teammate handled the cache."], ["We launched successfully.", "I led the rollout plan and ran the launch-day checklist."]]}}],
        [{say: "This was a team of four. My part was the evaluation and rollout: I built the test set, I set the launch thresholds, and I made the call to stop at 10% when the error rate rose. Priya owned the retrieval index."}]]},
 {id: "numbers", nav: "Numbers", part: "Make results concrete", h: "Putting numbers in results (without inventing them)",
  blocks: [{table: {cols: ["Kind of number", "Examples"], rows: [["Scale", "2 million payments a day, 40 merchants, 6 teams"], ["Before → after", "Latency 900 → 300 ms; onboarding 5 days → 1.3"], ["Money", "₹40 lakh a month recovered; cloud bill down 30%"], ["Time", "Launched 2 weeks early; on-call pages from weekly to monthly"], ["Quality", "Errors from 11% to under 1%; incidents halved"], ["Adoption", "80% of features moved; used by 4 teams"]]}},
   {callout: {cls: "warn", t: "If you don't know the exact number", s: "Use an honest approximation and say how you know: 'roughly a third fewer tickets, from our weekly support report'. Never invent figures: interviewers often ask how you measured them."}}]},
 {id: "followups", nav: "Follow-ups", part: "Where the evaluation happens", h: "Surviving follow-ups",
  blocks: [{steps: [["Expect 2–3 levels", "Why that decision? What else did you consider? What would you do differently?"], ["Answer the question asked", "Short, direct, then stop. Don't restart the story."], ["Know your story's details", "Numbers, names of systems, dates, who disagreed: anything you mention can be probed."], ["Be honest about gaps", "'I wasn't in that meeting, but I know the outcome was…' is better than guessing."], ["Prepare for each story", "Write likely follow-ups in the story builder (Lesson 06)."]]}]}
],
cards: [
 {id: "c-02-1", q: "What's STAR-L and roughly how is time split?", a: "Situation (~10%), Task (~10%), Action (~50–60%), Result (~15%), Learning (~10%), about 2–2.5 minutes total."},
 {id: "c-02-2", q: "Why does 'we' hurt your answer?", a: "Interviewers evaluate your contribution; 'we' hides it. Credit the team, but state exactly what you did."},
 {id: "c-02-3", q: "Name four kinds of numbers you can put in results.", a: "Scale, before→after, money, time, quality, adoption."},
 {id: "c-02-4", q: "How should you handle follow-up questions?", a: "Expect 2–3 levels, answer the question asked briefly, know your story's details, and be honest about what you don't know."}]
});
