EN_DATA.push({
n: "02",
big: "Silence while you think is fine if you announce it. 'Let me think about that for a moment' sounds confident; three seconds of 'umm…' doesn't.",
lead: "The hardest moment in spoken English is the gap between a question and your answer, when your brain is busy with the content. This lesson gives you phrases that buy time naturally, replace 'umm', let you restart a sentence without embarrassment, and ask for a repeat when you didn't catch something.",
why: "These are the phrases you'll use most, in every round. Once they're automatic, the panic of 'I must say something right now' disappears, and that alone makes your English sound much more fluent.",
an: {t: "The pause before a cricket shot", s: "A good batsman doesn't swing the moment the ball leaves the bowler's hand. There's a tiny, calm moment to judge it. Nobody calls that slow; it's composure. A phrase like 'Good question, let me think' is your moment to judge the ball."},
sections: [
 {id: "buy", nav: "Buying time", part: "Phrase bank", h: "Phrases that buy you time",
  blocks: [{phrases: [
   {h: "Before answering", items: ["That's a good question. Let me think about it for a moment.", "Let me take a few seconds to think this through.", "Give me a second to organise my thoughts.", "Hmm, interesting. Let me think about the best example.", "Can I take a moment to write this down first?"]},
   {h: "While you're thinking", items: ["I'm just thinking through the edge cases.", "Let me check my reasoning here.", "I'm considering two options: [option A] and [option B].", "One way to look at it is [idea]. Let me see if that works.", "I want to make sure I get this right."]},
   {h: "Before a story (behavioural)", items: ["Let me think of the best example for that.", "A good example is from my time at [company / project].", "There's one situation that comes to mind."]}]},
   {callout: {t: "Silence is allowed", s: "After saying one of these, 3–10 seconds of silence is completely normal. Interviewers expect it. The phrase tells them you're thinking, not stuck."}}]},
 {id: "fillers", nav: "Replacing 'umm'", part: "Habit change", h: "Replacing 'umm', 'basically' and 'actually'",
  blocks: [{fixes: [
   ["\"Umm… umm… so… umm…\"", "(a short silent pause) \"So…\"", "A silent pause sounds thoughtful; repeated 'umm' sounds nervous."],
   ["\"Basically, actually, the thing is…\"", "Start directly: \"The main idea is…\"", "Fillers delay the point and add no meaning."],
   ["\"Like, you know, kind of…\"", "Just the noun or verb you mean", "Vague words make technical answers sound unsure."],
   ["\"Correct, correct, correct.\"", "\"Yes, that's right.\" (once)", "Repetition sounds anxious."]]},
   {p: "Practical trick: when you feel an 'umm' coming, close your mouth and breathe once instead. It feels long to you but sounds like a natural pause to the listener."}]},
 {id: "restart", nav: "Restarting", part: "Phrase bank", h: "Restarting a sentence gracefully",
  blocks: [{phrases: [
   {h: "When a sentence goes wrong", items: ["Let me say that again more clearly.", "Sorry, let me rephrase that.", "What I mean is [simpler version].", "In other words, [short summary].", "Let me start that again."]},
   {h: "When you realise a mistake", items: ["Actually, I made a mistake there. It should be [correction].", "Wait, that's not right. Let me fix it.", "Good catch, thank you. Let me correct that."]}]},
   {say: "We store the result in the cache before the... sorry, let me rephrase that. We check the cache first. If the key is missing, we read from the database and then store the result in the cache."}]},
 {id: "repeat", nav: "Asking to repeat", part: "Phrase bank", h: "When you didn't catch or understand the question",
  blocks: [{phrases: [
   {h: "Asking for a repeat", items: ["Sorry, could you repeat the last part?", "Sorry, the audio cut out for a second. Could you say that again?", "Could you say that a bit more slowly, please?", "Sorry, I didn't catch the word after [word]."]},
   {h: "Checking you understood", items: ["Just to make sure I understand, you're asking [restate the question]?", "Do you mean [interpretation A] or [interpretation B]?", "So the question is about [topic], right?"]}]},
   {callout: {cls: "warn", t: "Never guess the question", s: "Answering the wrong question is far worse than asking once. Restating the question also gives you thinking time."}}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Pick 5 phrases from this lesson", "Write them on a sticky note."], ["Say each 5 times out loud", "Natural speed, not robotic."], ["Use them in a fake answer", "Answer 'Tell me about a challenging project' starting with a time-buying phrase."], ["Repeat tomorrow with 5 new phrases", "In a week they'll come automatically."]]},
   {prompt: "Act as an interviewer. Ask me difficult interview questions one at a time (technical and behavioural). I will practise starting every answer with a phrase that buys thinking time, like 'Let me think about that for a moment'. After each answer, tell me in one or two sentences whether my opening sounded natural and whether I used filler words like 'umm', 'basically' or 'actually'. Keep your turns short."}]}
],
cards: [
 {id: "c-02-1", q: "Give three phrases that buy thinking time.", a: "'That's a good question, let me think about it for a moment.' 'Give me a second to organise my thoughts.' 'Let me think of the best example for that.'"},
 {id: "c-02-2", q: "How do you restart a sentence that went wrong?", a: "'Sorry, let me rephrase that.' / 'What I mean is…' / 'Let me say that again more clearly.'"},
 {id: "c-02-3", q: "What do you do when you didn't understand the question?", a: "Ask for a repeat or restate it: 'Just to make sure I understand, you're asking…?' Never guess."}]
});
