EN_DATA.push({
n: "09",
big: "A good story has signposts: 'The situation was… My job was to… What I did was… As a result… Looking back…'. Use 'I' for your actions and numbers for your results.",
lead: "Behavioural answers (Course 13) are short stories. The content comes from your experience; the English is a small set of transitions that move the listener through the story, plus a few habits: 'I' instead of 'we' for your own actions, past tense, numbers for results, and a reflection at the end.",
why: "Senior offers often depend on behavioural rounds, and a well-told story sounds senior even in simple English. Clear transitions also stop you from rambling, the most common problem in these rounds.",
an: {t: "Telling a story at the dinner table", s: "When you tell your family how you caught a missed train, you naturally say: 'So we reached the station at 6:05. The train was supposed to leave at 6. But then I saw it was delayed, so I ran to platform 4, and we made it!' Setting, problem, action, result. Interview stories are the same, with clearer signposts."},
sections: [
 {id: "star", nav: "STAR transitions", part: "Phrase bank", h: "Transitions for each part of the story",
  blocks: [{phrases: [
   {h: "Situation (15–20 seconds)", items: ["This was at [company], about [two years] ago.", "I was working on [project], which [what it did, with scale].", "The problem was that [what went wrong / what was at stake]."]},
   {h: "Task (one sentence)", items: ["My job was to [goal].", "I was responsible for [area].", "The challenge for me was [specific difficulty]."]},
   {h: "Action (the longest part)", items: ["The first thing I did was [step].", "Then I [step], because [reason].", "I decided to [choice] instead of [alternative], because [reason].", "I spoke with [person / team] to [align / unblock].", "When [obstacle] happened, I [response]."]},
   {h: "Result (with numbers)", items: ["As a result, [metric] went from [X] to [Y].", "We shipped it [on time / two weeks early], and [impact].", "This saved about [amount / hours] every [month].", "The team later [adopted / reused] it for [other work]."]},
   {h: "Reflection (one or two sentences)", items: ["Looking back, I'd [do X earlier].", "What I learned was [lesson], and I've applied it since when [situation].", "If I did it again, I'd [improvement]."]}]}]},
 {id: "habits", nav: "Language habits", part: "Fixes", h: "Language habits that make stories stronger",
  blocks: [{fixes: [
   ["\"We decided to migrate the system and we did the testing and we released it.\"", "\"I proposed the migration. I wrote the test plan, and I led the release.\"", "Use 'I' for your own actions; 'we' hides your contribution."],
   ["\"I am doing the analysis and I find the bug.\"", "\"I did the analysis and found the bug.\"", "Stories happened in the past: use the past tense consistently."],
   ["\"The performance improved a lot.\"", "\"Latency dropped from 800 to 200 milliseconds.\"", "Numbers are concrete and memorable."],
   ["\"It was a very very challenging situation.\"", "\"It was difficult because we had two weeks and no test environment.\"", "Show why it was hard instead of adding 'very'."],
   ["\"So… that's it.\" / \"So yeah.\"", "\"Looking back, I'd involve the other team earlier.\"", "End with a reflection, not a trail-off."]]},
   {callout: {t: "'We' is fine for the context", s: "Use 'we' for the team's situation ('We had a deadline in two weeks') and 'I' for what you did ('I split the work into three parts'). Interviewers are listening for your part."}}]},
 {id: "verbs", nav: "Strong verbs", part: "Vocabulary", h: "Strong action verbs (past tense)",
  blocks: [{grid: [["Leading", "led, drove, owned, coordinated, mentored, aligned, delegated"], ["Building", "built, designed, implemented, migrated, automated, shipped, launched"], ["Improving", "reduced, improved, optimised, simplified, cut, sped up, scaled"], ["Problem-solving", "investigated, diagnosed, traced, found, fixed, prevented"], ["Influencing", "proposed, convinced, negotiated, pushed back, escalated, presented"], ["Learning", "learned, adapted, changed my approach, asked for feedback"]], cols: 3}]},
 {id: "example", nav: "Example story", part: "Example", h: "An example told with these phrases",
  blocks: [{dialogue: [["Interviewer", "Tell me about a time you improved the performance of a system."], ["You", "Sure. This was about two years ago. I was working on a search API that served around two million requests a day. The problem was that p99 latency had grown to about 800 milliseconds, and customers were complaining."], ["You", "My job was to bring it under 300 milliseconds without a big rewrite."], ["You", "The first thing I did was add tracing to see where the time went. I found that most of it was three database calls made one after another. I decided to run them in parallel and add a small cache for the most common query, instead of redesigning the schema, because that was much faster to ship."], ["You", "As a result, p99 latency dropped from 800 to about 220 milliseconds, and complaints about speed stopped."], ["You", "Looking back, I'd add tracing from the start of a project. Since then, I've made it part of every new service I build."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Take one story from your Course 13 story bank", "Write only keywords for each STAR part."], ["Tell it out loud with the transitions from this lesson", "Aim for about 2 minutes."], ["Record and check", "Did you use 'I' for actions? Past tense? A number in the result? A reflection at the end?"], ["Repeat with a new story each day", "Aim to have 6–8 stories ready."]]},
   {prompt: "Act as a hiring manager at a large tech company doing a behavioural interview. Ask me one behavioural question at a time (for example about conflict, failure, leadership, or a difficult technical decision). After my answer, ask one follow-up question like a real interviewer. Then give me brief feedback: did I follow Situation, Task, Action, Result, Reflection? Did I say 'I' for my own actions? Did I include numbers? Any phrases that sounded unnatural? Then ask the next question."}]}
],
cards: [
 {id: "c-09-1", q: "A transition phrase for each STAR part plus reflection?", a: "'This was at… The problem was…' / 'My job was to…' / 'The first thing I did was… Then I…' / 'As a result, X went from… to…' / 'Looking back, I'd…'."},
 {id: "c-09-2", q: "When do you use 'we' vs 'I' in a story?", a: "'We' for the team's context; 'I' for what you personally did."},
 {id: "c-09-3", q: "Three habits that make stories stronger?", a: "Consistent past tense, numbers in results, and ending with a reflection instead of 'so yeah'."}]
});
