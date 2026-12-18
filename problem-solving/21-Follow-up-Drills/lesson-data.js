PS_DATA.push({
n: "21",
big: "The follow-up is where strong candidates separate from good ones. Most follow-ups are one of six types: learn the type and you have a starting move for any of them.",
lead: "Getting a working solution is often only the first half of a Google-style round. Then come the follow-ups: can you do better, what if it's a stream, what if it doesn't fit in memory, what if there are many queries, how would you test it? They're predictable in type, so you can rehearse the moves.",
why: "Follow-ups test depth: whether you understand why your solution works and how it behaves when the world changes. Senior candidates are expected to discuss trade-offs here, not just code. Having a ready first move keeps you calm.",
an: {t: "The second question at the bank counter", s: "You ask the bank clerk how to send money. They explain NEFT. Then you ask, 'what if it's urgent?', 'what if it's abroad?', 'what if it's a very large amount?'. A good clerk doesn't start over each time; they know the categories (speed, distance, limits) and adjust the same process. Follow-ups work the same way."},
sections: [
 {id: "types", nav: "The six types", part: "Know the types", h: "The six types of follow-up, and your first move for each",
  blocks: [{table: {cols: ["Type", "Sounds like", "First move"], rows: [
   ["1 · Better complexity", "\"Can you do better?\" \"Can you avoid extra memory?\"", "Name the current bottleneck (the sort, the map, the nested loop) and ask what information you're not using: sortedness, small value range, monotonicity."],
   ["2 · Streaming / online", "\"Numbers arrive one at a time.\" \"Answer after each update.\"", "What must you keep? Usually a bounded summary: a heap of k, a window, two heaps, a counter, a running prefix."],
   ["3 · Too big for memory", "\"The input is 1 TB.\" \"Billions of items.\"", "Partition (by hash or range) into chunks that fit; solve each; merge. Or external sort then a streaming pass. Or approximate sketches."],
   ["4 · Many queries", "\"Now answer 10⁶ queries.\"", "Precompute once (prefix sums, sorted index, trie, sparse table) so each query is O(1) or O(log n)."],
   ["5 · Changed input", "\"What if there are duplicates / negatives / it's unsorted / it's a linked list?\"", "Check which assumption your algorithm relies on (invariant) and what breaks. Adjust or switch pattern."],
   ["6 · Testing and robustness", "\"How would you test this?\" \"What could go wrong in production?\"", "Edge cases list, a brute-force oracle for random tests, invariants to assert, input validation, performance tests at max n."]]}}]},
 {id: "drills1", nav: "Better + streaming", part: "Drills", h: "Drills: better complexity and streaming",
  lead: "Answer out loud before opening.",
  blocks: [{pairs: [
   ["You solved 'kth largest' by sorting. Can you do better?", "Min-heap of size k: O(n log k), and it works on streams. Or quickselect for O(n) average on a fixed array (but it reorders the data and is O(n²) worst case)."],
   ["Your Two Sum uses O(n) memory. Can you use O(1)?", "Only by changing time or input: sort (O(n log n)) and use two pointers, keeping (value, index) pairs if indices are needed."],
   ["Your 'longest substring without repeats' checks the window with a set. Can you avoid moving L one step at a time?", "Store each character's last index; jump L straight to last[ch] + 1 when needed. Same O(n), fewer steps."],
   ["Merge intervals, but intervals arrive one at a time and you must keep the merged set.", "Keep merged intervals in a sorted structure keyed by start; on insert, find neighbours by binary search and merge with the ones that overlap. O(log n + merges) per insert."],
   ["Median of a stream.", "Two heaps: a max-heap for the lower half and a min-heap for the upper half, sizes within one. O(log n) per insert, O(1) per median."],
   ["Moving average of the last k values in a stream.", "A queue of the last k values and a running sum: add the new value, subtract the one leaving. O(1) per value."]]}]},
 {id: "drills2", nav: "Big data + queries", part: "Drills", h: "Drills: too big for memory, and many queries",
  blocks: [{pairs: [
   ["Find duplicates in a 500 GB file of user IDs on a machine with 16 GB RAM.", "Hash-partition IDs into ~64 files so each fits in memory (same ID → same file). Process each file with a hash set. Alternatively an external sort followed by a scan for equal neighbours."],
   ["Top 10 most frequent words across 1 TB of logs.", "Partition by hash(word) so each word's counts land in one partition; count each partition with a dictionary; keep a size-10 heap per partition; merge the partial top-10 lists. For an approximate answer in one pass: count-min sketch + heap."],
   ["Range sum queries on a fixed array, 10⁶ of them.", "Prefix sums: O(n) to build, O(1) per query. If the array also changes, use a Fenwick tree or segment tree for O(log n) updates and queries."],
   ["'Is this word in the dictionary?' for millions of queries, and autocomplete.", "A hash set for exact lookups; a trie (with top suggestions stored per node) for prefixes."],
   ["Shortest path queries between many pairs in a fixed graph.", "If the graph is small (V ≤ a few hundred), precompute all pairs with Floyd–Warshall; otherwise run BFS/Dijkstra per query, possibly bidirectional, and cache frequent pairs."],
   ["Count islands in a grid too large for memory, streamed row by row.", "Keep only the previous row's component labels; use union-find to merge labels when components touch across rows; count finished components as they stop continuing."]]}]},
 {id: "drills3", nav: "Changed input + testing", part: "Drills", h: "Drills: changed input, and testing",
  blocks: [{pairs: [
   ["Your sliding-window solution for 'subarray sum ≥ k': what if numbers can be negative?", "The window breaks because adding can decrease the sum. Use prefix sums with a monotonic deque (shortest) or prefix sums + map (exact sum)."],
   ["Your binary search: what if the array has duplicates and you need the first occurrence?", "Use the first-true template with nums[i] >= target; don't stop at the first equal element."],
   ["3Sum: what if the input has many duplicates?", "Sort, skip equal values for the first number, and after each hit move both pointers past equal values."],
   ["Your tree solution is recursive. The tree is a 10⁶-node chain.", "Recursion depth 10⁶ breaks Python; switch to an explicit stack or BFS."],
   ["How would you test your interval-merging function?", "Edge cases (empty, one interval, touching endpoints, fully nested, unsorted input), plus random tests comparing against a simple O(n²) brute-force merge, plus asserting the output is sorted and non-overlapping."],
   ["What could go wrong if this function ran in production?", "Huge inputs (time/memory), malformed input (validate), concurrency if shared state is mutated, and recursion limits. Add input checks, limits and tests at maximum size."]]}]},
 {id: "say", nav: "How to answer", part: "Delivery", h: "How to answer a follow-up well",
  two: [[{steps: [["Classify it", "\"This is a streaming version of the same problem.\""], ["Name what breaks", "\"Sorting needs all the data, so it doesn't work online.\""], ["Propose the change", "\"Keep a heap of the k largest instead.\""], ["Give the new cost", "\"O(log k) per item, O(k) memory.\""], ["Mention a trade-off", "\"If we only need an approximate answer at huge scale, a sketch uses even less memory.\""]]}],
        [{say: "So the change is that data arrives continuously and I can't sort it all. What I really need to keep is just the k largest values seen so far, so I'll maintain a min-heap of size k: each new value costs O(log k), memory stays O(k), and the answer is always the top of the heap."}]]}
],
cards: [
 {id: "c-21-1", q: "Name the six types of follow-up.", a: "Better complexity; streaming/online; too big for memory; many queries; changed input assumptions; testing and robustness."},
 {id: "c-21-2", q: "First move when the input doesn't fit in memory?", a: "Partition by hash or range into chunks that fit (same key → same chunk), solve each, merge; or external sort and a streaming pass; or approximate sketches."},
 {id: "c-21-3", q: "First move for 'now there are a million queries'?", a: "Precompute once so each query is O(1) or O(log n): prefix sums, sorted index + binary search, trie, or a tree structure for updates."},
 {id: "c-21-4", q: "How do you structure the answer to any follow-up?", a: "Classify it → say what breaks in the current solution → propose the change → give the new complexity → mention a trade-off."}]
});
