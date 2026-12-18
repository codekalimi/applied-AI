BH_DATA.push({
n: "06",
big: "Write each story once in STAR-L with real numbers, cut it to two minutes, prepare its follow-ups, then tell it out loud until it sounds natural, not memorised.",
lead: "This is your workshop. The story builder keeps each story in STAR-L form, checks it as you type (numbers in the result, 'I' vs 'we', length, a learning, theme tags), and saves everything only in your browser. Then you rehearse with the timer.",
why: "A written story you've told out loud five times comes out clear and calm in the interview. An unwritten one comes out as a 5-minute ramble. Writing also surfaces missing numbers and weak spots before an interviewer finds them.",
an: {t: "A wedding speech", s: "Nobody gives a good wedding speech by improvising. You write it, cut it so it's short, say it aloud to a friend, notice where you stumble, and practise until it sounds like you're talking, not reading. Your interview stories deserve the same care: written, trimmed, rehearsed, natural."},
sections: [
 {id: "builder", nav: "Story builder", part: "Your workshop", h: "Your story builder",
  lead: "🔒 Everything here is saved only in this browser. Use 'Download backup' regularly, and 'Export as Markdown' to keep a readable copy somewhere private.",
  blocks: [{builder: true}]},
 {id: "polish", nav: "Polish checklist", part: "Polish", h: "Polish checklist for each story",
  two: [[{steps: [["First sentence hooks", "Start with the stakes: 'Our fraud model scored two million payments a day, and nobody owned it in production.'"], ["Situation under 20 seconds", "Cut history, org charts, extra names."], ["Actions are verbs you did", "Proposed, built, measured, negotiated, decided."], ["At least one decision or trade-off", "What you chose not to do and why."], ["Result has a number", "Before → after, scale, money, time."], ["Learning is specific", "A habit you changed, not a platitude."], ["Follow-ups prepared", "Three likely probes and your short answers."]]}],
        [{h: '', html: '<h3 style="margin-top:0">Rehearse with the timer</h3>'}, {timer: true},
         {callout: {t: "Practise out loud, not in your head", s: "Tell each story aloud three to five times on different days, ideally recording one on your phone. Use bullet points, not a script, so it stays natural. The Review page brings your stories back on a spaced schedule."}}]]},
 {id: "flex", nav: "Flexing a story", part: "One story, many questions", h: "Flexing one story to different questions",
  lead: "The same project can answer different themes. Keep the facts; change which part you spend the most time on.",
  blocks: [{table: {cols: ["Question theme", "Emphasise", "Shrink"], rows: [
   ["Ownership", "Why nobody owned it, your decision to step in, making it last", "The technical details"],
   ["Ambiguity", "How you framed the vague goal, assumptions tested", "The final rollout"],
   ["Influence", "The team you had to convince and how", "Your own coding work"],
   ["Conflict", "The disagreement, both views, how it was resolved", "Everything before and after"],
   ["Customer focus", "The user pain and the outcome metric", "Internal process"]]}}]}
],
cards: [
 {id: "c-06-1", q: "What does the story builder check?", a: "A number in the result, more 'I' than 'we' in the actions, spoken length (aim ≤ 2.5 min), a learning, and theme tags."},
 {id: "c-06-2", q: "How do you rehearse without sounding memorised?", a: "Bullet points not scripts, tell it aloud 3–5 times on different days, record once, use the timer."},
 {id: "c-06-3", q: "How do you reuse one story for different questions?", a: "Keep the facts; emphasise the part matching the theme (ownership: stepping in; ambiguity: framing; influence: convincing; conflict: the disagreement) and shrink the rest."}]
});
