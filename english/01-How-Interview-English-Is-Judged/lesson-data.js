EN_DATA.push({
n: "01",
big: "Interviewers aren't grading your grammar. They're asking: can I follow this person's thinking easily? Clear structure, short sentences and calm pacing win.",
lead: "Many strong engineers worry their English isn't 'good enough'. In reality, interviewers at global companies talk to people with every kind of accent all day. What they notice is whether your ideas are easy to follow. This lesson explains what is judged, what isn't, and the three changes that make the biggest difference.",
why: "Knowing what actually matters lowers the pressure. You stop trying to sound impressive and start trying to be clear, which, ironically, is what sounds impressive.",
an: {t: "A good railway announcement", s: "A clear railway announcement isn't poetic: 'Train number 12127, Intercity Express, will arrive on platform 3 in five minutes.' Short, ordered, the key facts stressed, a small pause between parts. Everyone understands it despite the noise. That's the target for interview English: clear, ordered, calm, not fancy."},
sections: [
 {id: "judged", nav: "What's judged", part: "The truth", h: "What interviewers actually notice",
  blocks: [{table: {cols: ["They notice", "They mostly don't care about"], rows: [
   ["Whether they can follow your reasoning step by step", "Perfect grammar or rare vocabulary"],
   ["Structure: first, then, finally; a clear answer before details", "Your accent (as long as words are clear)"],
   ["Pace: not rushed, with pauses between ideas", "Small mistakes like a missing 'the'"],
   ["Confidence: complete sentences, no endless 'umm'", "Whether you sound 'native'"],
   ["Listening: answering the question that was asked", "Long, sophisticated sentences"]]}},
   {callout: {t: "Communication is scored, English is not", s: "In coding and design rounds, 'communication' is one of the scored areas (Course 12, Lesson 01). It means: explaining your thinking, checking assumptions and responding to hints, all of which you can do with simple, clear English."}}]},
 {id: "fixes", nav: "The three fixes", part: "Priorities", h: "The three fixes that matter most",
  blocks: [{grid: [["1 · Have phrases ready", "Most hesitation comes from building sentences on the spot. Ready-made phrases ('Let me think about that for a moment', 'The trade-off here is…') remove that load. Lessons 02 and 05–12.", "good"], ["2 · Short sentences, one idea each", "Long sentences collapse under pressure. Say one idea, pause, say the next. 'I'll use a hash map. It gives O(1) lookups. That makes the whole thing O(n).'", "good"], ["3 · Slow down and pause", "Nervous speakers rush, and rushed speech is hard to follow in any accent. Aim for about 130–150 words a minute with small pauses between ideas. Lesson 04.", "good"]], cols: 3}]},
 {id: "simple", nav: "Simple beats fancy", part: "Mindset", h: "Simple beats fancy",
  blocks: [{fixes: [
   ["\"So basically what I was thinking is that maybe we can actually leverage a hash map kind of thing here.\"", "\"I'll use a hash map here.\"", "Filler words hide the idea; the short version sounds more confident."],
   ["\"I would like to humbly submit that the optimal approach would be…\"", "\"I think the best approach is…\"", "Overly formal English sounds rehearsed and unnatural."],
   ["\"Yes yes, correct, correct, I got it, I got it.\"", "\"Got it. So the input can have duplicates.\"", "Confirm by restating the key point once."],
   ["One 40-second sentence joined with 'and… and… and…'", "Three short sentences with a pause between each", "Short sentences are easier to follow and easier for you to finish correctly."]]},
   {say: "Let me make sure I understand. The input is a list of transactions, and I need the top three merchants by volume. Can the list be empty?"}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Record yourself (phone voice memo)", "Explain any project from your work in 60 seconds."], ["Listen back once", "Count 'umm', 'basically', 'actually'. Note any sentence longer than 15 seconds."], ["Redo it", "Same content, short sentences, a pause between each idea."], ["Compare", "The second version is almost always clearer and calmer."]]},
   {prompt: "Act as a friendly interviewer at a large tech company. Ask me to explain one project I worked on. Let me answer, then give me feedback ONLY on clarity: were my sentences short and easy to follow, did I use filler words, did I answer the question first before details? Then ask me to try again. Keep your turns short."}]}
],
cards: [
 {id: "c-01-1", q: "What do interviewers mostly judge in your English?", a: "Whether they can follow your reasoning: structure, short clear sentences, calm pace, confidence and listening, not perfect grammar or accent."},
 {id: "c-01-2", q: "The three fixes that matter most?", a: "Have phrases ready; use short sentences with one idea each; slow down and pause between ideas."},
 {id: "c-01-3", q: "Why avoid fillers like 'basically' and 'actually'?", a: "They hide the idea and make you sound unsure; the short direct sentence sounds more confident."}]
});
