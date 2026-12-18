PS_DATA.push({
n: "03",
big: "Being stuck is normal. What matters is having moves to make next: shrink it, do it by hand, find the repeated work, look for what stays true, change the representation.",
lead: "Patterns help when you recognise the problem. These tools help when you don't. They are the questions experienced problem-solvers ask themselves automatically; written down, you can practise them on purpose until they become automatic for you too.",
why: "Google-style interviewers deliberately pick problems you may not have seen. What they watch for is how you move forward from 'I don't know yet'. Naming the tool you're using ('let me try a smaller case', 'what does the brute force repeat?') is visible problem solving, even before you find the answer.",
an: {t: "A mechanic with a toolbox", s: "A good mechanic facing an unknown noise doesn't stare at the engine. They have a routine: listen at idle, rev it, check one part at a time, compare with a car that works. Each step is a known tool, used in order, until the cause appears. You need the same toolbox for problems."},
sections: [
 {id: "tools", nav: "The 10 tools", part: "The toolbox", h: "Ten thinking tools, and the question each one asks",
  blocks: [{table: {cols: ["Tool", "Ask yourself", "Often leads to"], rows: [
   ["1 · Shrink it", "What's the answer for n = 1, 2, 3? Do I see a pattern?", "Recurrences (DP), base cases, formulas"],
   ["2 · Solve it by hand", "If I did this on paper with 8 numbers, what would I naturally do?", "Greedy rules, two pointers, the order to process items"],
   ["3 · What does brute force repeat?", "Which work is done more than once?", "Hash maps, prefix sums, memoisation, sliding windows"],
   ["4 · What does brute force ignore?", "Is there information (sortedness, positivity, small range) it doesn't use?", "Binary search, two pointers, counting arrays"],
   ["5 · Find an invariant", "What stays true after every step of a correct process?", "Window conditions, monotonic stacks, loop correctness"],
   ["6 · Work backwards", "What must be true just before the end? What was the last step?", "DP transitions, greedy from the right, reverse simulation"],
   ["7 · Reduce to a known problem", "Is this a disguised version of something I know?", "Two Sum, shortest path, intervals, subset sum"],
   ["8 · Change the representation", "Would sorting, a graph, a prefix array, a bitmask or 0 → −1 make it easier?", "A different, simpler problem"],
   ["9 · Precompute", "Is there something I can compute once to answer many questions fast?", "Prefix sums, left/right max arrays, indexes, tries"],
   ["10 · Test the extremes", "What happens with all equal, all negative, sorted, reverse sorted, one huge value?", "Bugs, special cases, counterexamples to a wrong idea"]]}}]},
 {id: "demos", nav: "Tools in action", part: "Watch the tools work", h: "Each tool in action on a real problem",
  lead: "Read the problem, try the tool yourself, then open it.",
  blocks: [{pairs: [
   ["Shrink it: how many ways to climb n stairs, 1 or 2 steps at a time?", "n = 1: 1 way. n = 2: 2. n = 3: 3. n = 4: 5. Each answer is the sum of the previous two, because the last step came from n − 1 or n − 2. Shrinking revealed the recurrence (Lesson 17)."],
   ["Solve it by hand: most water between two vertical lines (container with most water).", "By hand you'd start with the widest pair, then you'd never keep the shorter line, because it limits the height while the width shrinks. That instinct is the two-pointer rule (Lesson 07)."],
   ["What does brute force repeat? Count subarrays with sum k.", "Brute force re-adds the same elements for every start. Running sums remove the repetition, and 'earlier prefix = current − k' turns counting into a hash-map lookup (Lesson 06)."],
   ["What does brute force ignore? Find a number in a rotated sorted array.", "A linear scan ignores that each half is mostly sorted. Using that information gives O(log n) binary search (Lesson 09)."],
   ["Find an invariant: next greater element for each item.", "Keep a stack where values decrease from bottom to top, holding items still waiting. That invariant makes each push/pop meaningful and proves O(n) (Lesson 10)."],
   ["Work backwards: minimum coins to make amount a.", "What was the last coin? Any coin c, after making a − c optimally. Thinking about the last step gives dp[a] = 1 + min dp[a − c] (Lesson 17)."],
   ["Reduce to a known problem: equal number of 0s and 1s in a subarray.", "Replace 0 with −1: now it's 'longest subarray with sum 0', a prefix-sum problem you know (Lesson 06)."],
   ["Change the representation: word ladder (hit → cog changing one letter at a time).", "Treat words as nodes and one-letter differences as edges: it's shortest path in an unweighted graph, i.e. BFS (Lesson 15)."],
   ["Precompute: trapping rain water.", "Water at i needs the highest bar to the left and to the right. Precompute left_max and right_max arrays once (then optimise to two pointers) instead of scanning both sides for every i."],
   ["Test the extremes: 'sliding window for subarray sum = k'.", "Try negatives: [1, −1, 1] with k = 1. Adding an element can lower the sum, so 'shrink when too big' fails. The extreme case killed a wrong idea quickly."]]}]},
 {id: "protocol", nav: "Stuck protocol", part: "In the interview", h: "The 'I'm stuck' protocol",
  two: [[{steps: [["Say it calmly", "\"I'm not seeing the optimal approach yet; let me think out loud.\""], ["Go back to the example", "Solve it by hand again, slowly, narrating what you notice."], ["Bank the brute force", "If you haven't, state it and its complexity: you now have a correct answer."], ["Run the toolbox", "Pick 2–3 tools explicitly: 'What does this repeat? Would sorting help?'"], ["Use the constraints", "n tells you the target complexity (Lesson 04), which narrows the patterns."], ["Invite a hint, gracefully", "\"I'm deciding between a heap and sorting. Am I on the right track?\""]]}],
        [{callout: {cls: "warn", t: "Silence is the real failure mode", s: "Five quiet minutes looks like being lost even if you're thinking well. Narrate in short sentences: 'Trying a smaller case… with three elements the answer is… I notice…'. It also lets the interviewer give a well-timed hint."}},
         {say: "Let me try the tools I know. The brute force re-scans the right side for every element. What if I precompute something from the right once? Then each element would only need an O(1) lookup…"}]]},
 {id: "practice", nav: "Practise the tools", part: "Make it a habit", h: "How to practise thinking, not just solving",
  blocks: [{list: [
   "Before opening a hint, write which tools you tried. The hint ladder in each lesson is designed to point you to a tool, not to give the answer.",
   "After solving, write in your error log which tool unlocked it. Over weeks you'll see your personal favourites (and your blind spots).",
   "Once a week, take a solved problem and explain it using only the tool sentences: 'the brute force repeated X, so I remembered Y'. If you can't, you memorised rather than understood.",
   "When reading someone else's solution, ask 'which tool would have led me here?' and add that trigger to your notes."]}]}
],
cards: [
 {id: "c-03-1", q: "Name five thinking tools from memory.", a: "Any five of: shrink it, solve by hand, what does brute force repeat, what does it ignore, find an invariant, work backwards, reduce to a known problem, change the representation, precompute, test the extremes."},
 {id: "c-03-2", q: "Which tool turns 'equal 0s and 1s' into a known problem, and how?", a: "Change the representation / reduce: map 0 → −1, then find the longest subarray with sum 0 using prefix sums."},
 {id: "c-03-3", q: "Say the stuck protocol.", a: "Say you're thinking; go back to the example by hand; bank the brute force; run 2–3 tools out loud; use the constraints; invite a hint gracefully."},
 {id: "c-03-4", q: "What does 'what does the brute force ignore?' usually find?", a: "Unused information like sortedness, positivity or a small value range, which enables binary search, two pointers, windows or counting arrays."}]
});
