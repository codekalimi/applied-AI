EN_DATA.push({
n: "06",
big: "Clarifying questions follow a few fixed shapes: 'Can the input…?', 'Should I assume…?', 'What should happen if…?', then 'So to confirm…'. Learn the shapes; swap in the details.",
lead: "Coding and design rounds start with questions from you. They show you think about requirements and edge cases, and they buy you time. The good news: almost every clarifying question fits one of a handful of sentence shapes.",
why: "Strong candidates clarify before coding; interviewers note it under problem solving and communication. Having the shapes ready means you ask good questions calmly instead of jumping into code.",
an: {t: "Taking a tailoring order", s: "A good tailor asks a set of standard questions before cutting cloth: 'Slim fit or regular?', 'Should I leave margin for alterations?', 'When do you need it?' Then confirms: 'So, slim fit shirt, full sleeves, ready by Friday.' Same questions for every customer, different answers."},
sections: [
 {id: "coding", nav: "Coding round", part: "Phrase bank", h: "Clarifying in a coding round",
  blocks: [{phrases: [
   {h: "Input", items: ["Can the input be empty?", "Can the array contain [negative numbers / duplicates]?", "Is the input sorted?", "How large can [n] be, roughly?", "Are the values integers, or could they be [floats / strings]?"]},
   {h: "Output", items: ["Should I return [the indices / the values / a count]?", "If there are several valid answers, can I return any of them?", "What should I return if there's no answer: [-1 / an empty list / None]?"]},
   {h: "Constraints", items: ["Is there a time or memory limit I should aim for?", "Can I modify the input, or should I keep it unchanged?", "Should I optimise for time or for memory?"]},
   {h: "Confirming", items: ["So to confirm: [restate the problem in one sentence].", "Let me check with an example: for [input], the answer would be [output]. Is that right?", "Great, I'll start with a simple approach and then improve it."]}]},
   {dialogue: [["Interviewer", "Given an array of integers and a target, return two indices whose values add up to the target."], ["You", "Okay. Can the array contain negative numbers or duplicates?"], ["Interviewer", "Yes, both."], ["You", "Is there always exactly one answer, or could there be none?"], ["Interviewer", "Assume exactly one."], ["You", "And can I use the same element twice?"], ["Interviewer", "No."], ["You", "Got it. So to confirm: I return two different indices whose values sum to the target, and there's exactly one such pair. Let me check with an example: for 2, 7, 11, 15 and target 9, I'd return 0 and 1. Is that right?"], ["Interviewer", "Yes, that's right."]]}]},
 {id: "design", nav: "Design round", part: "Phrase bank", h: "Clarifying in a system design round",
  blocks: [{phrases: [
   {h: "Scope", items: ["What are the most important features for this design?", "Should I focus on [feature A] or also cover [feature B]?", "Is [feature] in scope, or can I leave it out for now?"]},
   {h: "Scale", items: ["Roughly how many users do we expect? Daily active users?", "What's the expected read-to-write ratio?", "How much data are we talking about: gigabytes or terabytes?"]},
   {h: "Quality goals", items: ["What latency are we aiming for, for example under [200 milliseconds]?", "Is it more important to be always available, or always consistent?", "Are there any compliance or privacy requirements?"]},
   {h: "Summarising", items: ["Let me summarise the requirements before I start.", "So the core features are [X, Y, Z], at about [scale], and [latency] matters most. Does that sound right?"]}]}]},
 {id: "fixes", nav: "Natural versions", part: "Fixes", h: "Natural versions of common phrasings",
  blocks: [{fixes: [
   ["\"I have one doubt, the array will be sorted or not?\"", "\"Quick question: is the array sorted?\"", "'Question' instead of 'doubt'; question word order."],
   ["\"What is the size of n?\"", "\"Roughly how large can n be?\"", "More natural; 'roughly' invites an estimate."],
   ["\"Shall I start coding?\" (immediately)", "\"Can I walk you through my approach first?\"", "Shows you plan before coding."],
   ["\"Okay okay, understood.\"", "\"Got it. So to confirm…\"", "Restating shows real understanding."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Take any problem from Course 12", "Read only the title and first line."], ["Ask 4 clarifying questions out loud", "One about input, one about output, one about constraints, then confirm."], ["Repeat with a design prompt from Course 10", "Scope, scale, quality goals, summary."]]},
   {prompt: "Act as an interviewer for a coding round. Give me a short, slightly vague problem statement (don't give all the details). I will practise asking clarifying questions before solving it. Answer my questions briefly like a real interviewer. After I confirm my understanding, tell me which good clarifying questions I asked, which important ones I missed, and whether my phrasing sounded natural. Then give me a new problem."}]}
],
cards: [
 {id: "c-06-1", q: "Four shapes of clarifying questions in coding?", a: "Input ('Can the input be empty / contain duplicates? How large?'), output ('Should I return indices or values?'), constraints ('Time or memory limit? Can I modify the input?'), confirming ('So to confirm…')."},
 {id: "c-06-2", q: "Three design-round clarifying areas?", a: "Scope (core features), scale (users, read:write, data size), quality goals (latency, availability vs consistency, compliance)."},
 {id: "c-06-3", q: "Natural version of 'I have one doubt, the array will be sorted or not?'", a: "'Quick question: is the array sorted?'"}]
});
