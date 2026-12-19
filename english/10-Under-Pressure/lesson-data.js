EN_DATA.push({
n: "10",
big: "Pressure moments are where prepared phrases help most: 'That's a fair point…', 'I haven't worked with that directly, but…', 'Thanks, that helps…'. Calm words keep your brain calm.",
lead: "Every interview has hard moments: the interviewer challenges your idea, you don't know something, you're given a hint, or you notice your own mistake. Under pressure, people either freeze or speak too fast and defensively. Having ready phrases for each situation lets you respond calmly, and interviewers often judge seniority by how you handle exactly these moments.",
why: "Handling pushback and 'I don't know' gracefully is a strong positive signal; doing it badly is a common reason for rejection even when the technical answer was fine.",
an: {t: "A good umpire's review", s: "When a player challenges an umpire's decision, a good umpire doesn't argue or get upset. They say 'Let's check', look at the replay calmly, and either confirm or change the decision. Being willing to review, and being calm either way, is what earns respect."},
sections: [
 {id: "pushback", nav: "Pushback", part: "Phrase bank", h: "When the interviewer challenges your answer",
  blocks: [{phrases: [
   {h: "Acknowledge first", items: ["That's a fair point.", "Good question. Let me think about that.", "You're right that [their concern] is a risk here."]},
   {h: "Then either adjust…", items: ["You're right. In that case, I'd change it to [new approach].", "That's a better option for [this requirement]. Let me update the design.", "I hadn't considered [that case]. To handle it, I'd [change]."]},
   {h: "…or explain your choice", items: ["I still think [A] works here, because [reason]. But if [condition] were true, I'd switch to [B].", "The reason I chose [A] is [reason]. The cost is [trade-off], which I think is acceptable here.", "Both could work. I went with [A] because [requirement]."]}]},
   {dialogue: [["Interviewer", "Wouldn't a cache cause users to see stale prices?"], ["You", "That's a fair point. For most product pages, a few seconds of staleness is acceptable. But at checkout, I'd always read the price from the database, so the user is never charged a stale price."]]}]},
 {id: "dontknow", nav: "Not knowing", part: "Phrase bank", h: "When you don't know something",
  blocks: [{phrases: [
   {h: "Be honest, then reason", items: ["I haven't worked with [X] directly, but here's how I'd think about it.", "I'm not sure about the exact [number / API], but I'd expect it to be around [estimate], because [reason].", "I don't remember the exact details, but the main idea is [concept].", "I'd want to check the documentation for that, but my understanding is [best guess]."]},
   {h: "Connect to what you know", items: ["I haven't used [Cassandra], but I've used [DynamoDB], which is similar in that [way].", "In my experience with [related thing], [lesson], and I'd expect something similar here."]}]},
   {fixes: [
    ["\"I don't know.\" (and silence)", "\"I haven't worked with that directly, but here's how I'd approach it…\"", "Shows reasoning instead of stopping."],
    ["Guessing confidently and being wrong", "\"I'm not 100% sure, but I believe…\"", "Honest uncertainty is trusted; confident mistakes are not."],
    ["\"Sorry, sorry, I am not knowing this.\"", "\"That's outside my experience, but…\"", "No over-apologising; natural grammar."]]}]},
 {id: "hints", nav: "Hints and mistakes", part: "Phrase bank", h: "Taking hints and fixing mistakes",
  blocks: [{phrases: [
   {h: "Taking a hint", items: ["Thanks, that helps. So if I [use the hint], then [consequence].", "Ah, I see. That would let me [avoid the inner loop].", "Good hint. Let me rethink this with that in mind."]},
   {h: "When you find your own bug", items: ["Wait, I think there's a bug here. If [case], this would [fail]. Let me fix it.", "Actually, this misses [the empty case]. I'll add a check.", "I made a mistake in this line; it should be [correction]."]},
   {h: "When you're stuck", items: ["I'm a bit stuck on [specific part]. Let me try a small example.", "Let me step back. What I know is [facts]. What I need is [goal].", "Could I talk through where I'm stuck? I think the issue is [part]."]}]}]},
 {id: "disagree", nav: "Disagreeing politely", part: "Phrase bank", h: "Disagreeing politely (in interviews and in stories)",
  blocks: [{phrases: [
   {h: "Soft openers", items: ["I see it a little differently.", "I agree with [part], but I'm not sure about [other part].", "One concern I have is [concern].", "Could we consider [alternative]?"]},
   {h: "In behavioural stories", items: ["I disagreed with [the plan], because [reason backed by data].", "I shared my concern with [person] privately and showed [data].", "In the end, we went with [decision], and I fully supported it."]}]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Say each 'acknowledge' phrase 5 times", "These must come out automatically under stress."], ["Practise 'I don't know' answers", "Pick 3 technologies you haven't used and answer 'How does X work?' with the honest-then-reason pattern."], ["Role-play pushback", "Use the Claude prompt below."]]},
   {prompt: "Act as a tough but fair technical interviewer. Ask me a system design or technical question, and after my answer, challenge it: point out a weakness, ask about a technology I may not know, or suggest a different approach. I'm practising responding calmly: acknowledging the point, then either adjusting or explaining my reasoning, and saying 'I don't know' honestly when needed. After each exchange, tell me briefly whether my response sounded calm, confident and natural, and suggest better phrasing if needed."}]}
],
cards: [
 {id: "c-10-1", q: "How do you respond to pushback?", a: "Acknowledge ('That's a fair point'), then either adjust ('You're right, I'd change it to…') or explain your reason and when you'd switch."},
 {id: "c-10-2", q: "A good 'I don't know' answer?", a: "'I haven't worked with X directly, but here's how I'd think about it…' then reason from what you know."},
 {id: "c-10-3", q: "How do you take a hint naturally?", a: "'Thanks, that helps. So if I use that, then…', and continue reasoning out loud."}]
});
