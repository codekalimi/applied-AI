PS_DATA.push({
n: "01",
big: "They're not checking whether you've seen the problem. They're watching how you think when you haven't, so make your thinking visible.",
lead: "Before learning a single pattern, know what the room rewards. A Google-style coding round is about 45 minutes, usually one or two problems, often in a plain document without running code. The interviewer writes notes on four things, and a committee that never met you decides from those notes.",
why: "Many strong engineers fail these rounds not because they can't code, but because they jump straight to code, go silent, or never test. Knowing the scoring turns habits you can control (clarify, explain, test) into points.",
an: {t: "The RTO driving test", s: "At the driving test, the inspector isn't only checking that you reach the end of the track. They watch whether you check mirrors, signal before turning, keep a safe speed and handle a surprise. Two people can both finish the track; the one who signalled and checked mirrors passes. A coding round works the same way: reaching an answer matters, but so does how you got there, out loud."},
sections: [
 {id: "timeline", nav: "The 45 minutes", part: "The shape of the round", h: "How the 45 minutes usually go",
  lead: "Candidates commonly report a shape like this. Exact formats vary by company and year; the habits that score well don't.",
  blocks: [{table: {cols: ["Minutes", "What happens", "What you should be doing"], rows: [
   ["0–3", "Short intro; the problem is pasted into a shared doc", "Read it twice. Don't start coding."],
   ["3–8", "Clarifying the problem", "Ask about input size, ranges, duplicates, empty input, output format. Write 1–2 examples, including an edge case."],
   ["8–15", "Approach", "Say the brute force and its complexity. Find what it wastes. Propose a better approach and agree on it with the interviewer before coding."],
   ["15–35", "Coding", "Write clean code in the doc, talking as you go. Use helper functions with clear names."],
   ["35–42", "Testing", "Dry-run your code on your example line by line. Check edge cases. Fix bugs yourself."],
   ["42–45", "Follow-ups and your questions", "Complexity, 'what if it's a stream / huge / many queries?'. Then ask one real question."]]}},
   {callout: {t: "No compiler, often no autocomplete", s: "Many rounds use a shared doc or a simple editor where you can't run the code. That's why Lesson 05 (coding without an IDE) and dry-running matter so much. Python is generally accepted and keeps code short."}}]},
 {id: "rubric", nav: "What's scored", part: "The rubric", h: "The four things interviewers write notes on",
  blocks: [{grid: [
   ["1 · Problem solving", "Do you understand the problem, explore it with examples, find an approach through reasoning, and improve it? Do you use hints well? Strong: 'The brute force repeats this work; if I remember X, I can skip it.'", "good"],
   ["2 · Algorithms and data structures", "Do you pick suitable structures (hash map, heap, queue…), know their costs, and state time and space complexity correctly?", "good"],
   ["3 · Coding", "Is the code correct, clean and readable without running it? Sensible names, no copy-paste blocks, edge cases handled, language used idiomatically.", "good"],
   ["4 · Communication", "Do you think out loud, check assumptions, explain trade-offs, listen to the interviewer, and test your own code?", "good"]], cols: 2},
   {p: "Hiring decisions at large companies are often made by people who read the interviewer's notes. Anything you don't say can't be written down. A correct solution delivered in silence scores worse than a slightly slower one explained clearly."}]},
 {id: "strongweak", nav: "Strong vs weak", part: "Calibrate", h: "What strong and weak sound like",
  blocks: [{table: {cols: ["Moment", "Weak", "Strong"], rows: [
   ["Hearing the problem", "Starts typing immediately", "Restates it, asks 2–3 questions, writes an example"],
   ["First idea", "Silent for 5 minutes looking for the perfect answer", "\"The brute force is O(n²): check every pair. Let me see what it repeats.\""],
   ["Choosing", "\"I'll use a hash map\" (no reason)", "\"A hash map gives O(1) lookups for the complement, so one pass: O(n) time, O(n) space.\""],
   ["Coding", "One long function, names like a, b, tmp2", "Small helpers, clear names, explains each block briefly"],
   ["Stuck", "Goes quiet, panics", "\"I'm stuck on X. Let me try a smaller example… I notice Y.\""],
   ["Getting a hint", "Ignores it or argues", "\"Good point, that means I don't need to re-scan; let me adjust.\""],
   ["Finishing", "\"I think it works.\"", "Traces the example line by line, checks empty input and duplicates, states complexity"]]}}]},
 {id: "hints", nav: "Hints", part: "Common worry", h: "Hints are normal: how to take them well",
  two: [[{p: "Interviewers usually give hints when you're stuck or heading the wrong way. Needing a hint doesn't fail you; ignoring it, or needing many hints for each step, costs points. A well-used hint can still produce a strong round."},
         {steps: [["Listen fully", "Don't interrupt the hint with your old idea."], ["Repeat it in your words", "\"So if the array were sorted, I could…\""], ["Connect it", "Show you understand why it helps, then continue on your own."], ["Don't wait silently for more", "Keep reasoning out loud so they can see progress."]]}],
        [{analogy: {t: "A senior colleague at your desk", s: "Think of the interviewer as a senior colleague pairing with you, not an examiner hiding the answer. When a colleague says 'have you tried sorting it?', you don't feel failed; you say 'ah, then two pointers works' and carry on. That's the tone to aim for."}},
         {say: "I'm going to start with a brute force so we have something correct, then improve it. … Checking every pair is O(n²), and for n up to 10⁵ that's too slow, so I'm looking for what the inner loop repeats."}]]},
 {id: "problems", nav: "The problems", part: "What to expect", h: "What the problems tend to look like",
  blocks: [{list: [
   "Usually solvable in 20–30 lines once you see the idea; rarely obscure algorithms.",
   "Often a familiar pattern in disguise: a 'schedule' that's really intervals, a 'word game' that's really BFS. Part B teaches the patterns; Lesson 20 trains spotting disguises.",
   "Graphs, trees, arrays/strings with hashing or two pointers, and DP are especially common at Google-style companies.",
   "A follow-up is very likely: 'can you do better?', 'what if the input is a stream / huge / sorted?', 'how would you test this?'. Lesson 21 drills these.",
   "You'll be expected to state complexity and to find bugs by reading your own code."]},
   {callout: {cls: "warn", t: "The goal of this course", s: "Not to memorise 300 solutions. To learn ~14 patterns deeply, recognise them in disguise, and follow one reliable process (Lesson 02) so that an unseen problem still feels approachable."}}]}
],
cards: [
 {id: "c-01-1", q: "Name the four areas interviewers usually score.", a: "Problem solving, algorithms/data structures, coding, and communication."},
 {id: "c-01-2", q: "Why does thinking out loud matter so much?", a: "Decisions are often made from the interviewer's written notes. Reasoning you don't say can't be credited; silence also prevents useful hints."},
 {id: "c-01-3", q: "Roughly how should you split 45 minutes?", a: "About 5 clarify + examples, 7 approach (brute force → better, agree), 20 coding, 7 testing, 3–5 follow-ups and questions."},
 {id: "c-01-4", q: "How do you take a hint well?", a: "Listen fully, restate it in your words, connect it to why it helps, and keep reasoning out loud without waiting for more."}]
});
