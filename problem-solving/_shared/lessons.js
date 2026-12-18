/* Course 12 · Problem Solving the Google Way: lesson list used by every page */
window.PS_LESSONS = [
 {n:"01", dir:"01-Inside-a-Google-Style-Coding-Round", t:"Inside a Google-style coding round", part:"A", d:"How the 45 minutes usually go, the four things interviewers score, and what strong and weak sound like."},
 {n:"02", dir:"02-The-Problem-Solving-Framework", t:"The problem-solving framework", part:"A", d:"Clarify → examples → brute force → find the waste → optimise → plan → code → dry-run → complexity, with what to say at each step."},
 {n:"03", dir:"03-Thinking-Tools-When-Stuck", t:"Thinking tools for when you're stuck", part:"A", d:"Shrink it, solve by hand, find what brute force repeats, look for an invariant, work backwards, reduce to a known problem."},
 {n:"04", dir:"04-Constraints-and-Complexity", t:"Constraints and complexity", part:"A", d:"Let input size tell you the target complexity; Big-O without guessing; space, recursion and amortised cost."},
 {n:"05", dir:"05-Coding-Without-an-IDE", t:"Coding without an IDE", part:"A", d:"Clean structure, naming and edge cases, tracing your own code by hand, and finding your bugs before the interviewer does."},
 {n:"06", dir:"06-Hashing-and-Prefix-Sums", t:"Hashing and prefix sums", part:"B", d:"Trade memory for time: remember what you've seen, and turn range sums into one subtraction."},
 {n:"07", dir:"07-Two-Pointers", t:"Two pointers", part:"B", d:"Two indices moving with a rule, so one pass replaces a double loop on sorted or symmetric data."},
 {n:"08", dir:"08-Sliding-Window", t:"Sliding window", part:"B", d:"A window that grows and shrinks over contiguous data, keeping a summary instead of recomputing."},
 {n:"09", dir:"09-Binary-Search", t:"Binary search (and on the answer)", part:"B", d:"Halve the search space with a yes/no question, including searching over possible answers."},
 {n:"10", dir:"10-Stacks-and-Monotonic-Stacks", t:"Stacks and monotonic stacks", part:"B", d:"Matching, undo and 'next greater' problems, where the most recent unresolved item matters."},
 {n:"11", dir:"11-Linked-Lists", t:"Linked lists", part:"B", d:"Pointer rewiring, dummy heads, fast and slow pointers, merging and reversing safely."},
 {n:"12", dir:"12-Trees", t:"Trees", part:"B", d:"Recursion that returns information upward, BFS by level, and BST order."},
 {n:"13", dir:"13-Heaps-and-Top-K", t:"Heaps and top-K", part:"B", d:"Keep the best K, merge sorted streams, and track medians with priority queues."},
 {n:"14", dir:"14-Intervals-and-Greedy", t:"Intervals and greedy", part:"B", d:"Sort, sweep and make the locally best choice when you can prove it's safe."},
 {n:"15", dir:"15-Graphs", t:"Graphs", part:"B", d:"BFS for shortest steps, DFS for reachability, topological order, union-find and Dijkstra."},
 {n:"16", dir:"16-Backtracking", t:"Backtracking", part:"B", d:"Choose, explore, un-choose: generate subsets, permutations and constrained searches with pruning."},
 {n:"17", dir:"17-Dynamic-Programming-1", t:"Dynamic programming 1", part:"B", d:"Define the state, write the recurrence, fill the table: 1D problems from stairs to word break."},
 {n:"18", dir:"18-Dynamic-Programming-2", t:"Dynamic programming 2", part:"B", d:"Grids, two strings, knapsack and intervals: 2D states and how to shrink their memory."},
 {n:"19", dir:"19-Tries-Bits-and-Math", t:"Tries, bits and maths", part:"B", d:"Prefix trees for word problems, XOR and bit tricks, and the matrix and number problems that show up."},
 {n:"20", dir:"20-Spot-the-Pattern", t:"Spot the pattern", part:"C", d:"Problems without labels: pick the pattern, see why, and train the recognition that interviews really test."},
 {n:"21", dir:"21-Follow-up-Drills", t:"Follow-up drills", part:"C", d:"'Can you do better?', 'what if it's a stream?', 'what if it doesn't fit in memory?': answers to rehearse."},
 {n:"22", dir:"22-Mock-Rounds", t:"Mock rounds", part:"C", d:"A 45-minute timer, a plain text box, phase guidance and a scoring sheet, with your history saved."},
 {n:"23", dir:"23-The-10-Week-Plan", t:"The 10-week plan and tracker", part:"C", d:"Why earlier attempts stall, the daily routine, a week-by-week tracker and an error log with re-solve dates."}
];
window.PS_PARTS = {A:"Part A · How to think", B:"Part B · The patterns", C:"Part C · Practice and the plan"};
window.PS_DATA = window.PS_DATA || [];
