EN_DATA.push({
n: "07",
big: "Narrate in short labels, not essays: 'First… Next… This loop… Now I'll test…'. One sentence per step keeps you talking and your hands coding.",
lead: "Thinking aloud is the hardest English skill in interviews because you're speaking and coding at the same time. The trick is to use short, repeated sentence frames for each stage: approach, coding, testing, complexity. You're not explaining everything; you're putting up signposts.",
why: "Interviewers score communication during coding. Silent coding forces them to guess your thinking and makes hints harder to give. Short narration solves both without slowing you down.",
an: {t: "A cooking show host", s: "A cooking-show host doesn't stop cooking to give a lecture. They say short lines while their hands work: 'Now the onions go in. We wait till they're golden. Next, the tomatoes.' Viewers can follow every step. Narrate your code the same way."},
sections: [
 {id: "approach", nav: "Explaining the approach", part: "Phrase bank", h: "Explaining your approach before coding",
  blocks: [{phrases: [
   {h: "Brute force first", items: ["The simplest approach is to [check every pair]. That would be [O(n squared)].", "This works, but it's too slow for [n up to 10 to the 5].", "Let me see what this brute force is repeating."]},
   {h: "The better idea", items: ["If I [remember what I've seen in a hash map], I can [avoid the inner loop].", "The key idea is [one sentence].", "This brings it down to [O(n)] time and [O(n)] space."]},
   {h: "Checking before coding", items: ["Does this approach sound good to you?", "Shall I go ahead and code this?", "I'll write it, and then test it with the example."]}]}]},
 {id: "coding", nav: "While coding", part: "Phrase bank", h: "While you're coding",
  blocks: [{phrases: [
   {h: "Signposts", items: ["First, I'll handle the edge case where [the input is empty].", "Now I'll set up [a dictionary to store values I've seen].", "This loop goes through [each element].", "Here I check whether [the complement is already in the map].", "If it is, I return [both indices]. Otherwise, I [store the current value]."]},
   {h: "Explaining a choice", items: ["I'm using [a deque] here because [popping from the front is O(1)].", "I'll write a small helper for [this], to keep the main function clean.", "I'm naming this [seen] so it's clear what it holds."]},
   {h: "When you pause to think", items: ["Let me think about this condition for a second.", "I need to be careful with the boundary here.", "I'll leave a note here and come back to it."]}]},
   {dialogue: [["You", "First, I'll handle the empty case: if the list is empty, I return an empty list."], ["You", "Now I'll create a dictionary called seen. It maps a value to its index."], ["You", "This loop goes through each number with its index."], ["You", "For each number, I compute what I need: target minus the number."], ["You", "If that's already in seen, I return both indices. Otherwise, I store the current number."], ["Interviewer", "Why store it after checking, not before?"], ["You", "Good question. If I stored it first, a number could pair with itself when the target is double that number."]]}]},
 {id: "testing", nav: "Testing and complexity", part: "Phrase bank", h: "Testing your code and stating complexity",
  blocks: [{phrases: [
   {h: "Dry-run", items: ["Let me trace through this with the example.", "At index 0, the value is [2], so I need [7]. The map is empty, so I store [2].", "At index 1, I need [2], which is in the map, so I return [0 and 1]."]},
   {h: "Edge cases", items: ["Let me check some edge cases: [an empty list, one element, duplicates].", "For [an empty input], the loop doesn't run, so I return [an empty list]. That's correct.", "One case I should double-check is [negative numbers]."]},
   {h: "Complexity", items: ["The time complexity is [O(n)], because [I go through the list once].", "The space complexity is [O(n)] for [the map].", "If memory were a concern, I could [sort and use two pointers], which is [O(n log n)] time and [O(1)] extra space."]}]}]},
 {id: "fixes", nav: "Natural versions", part: "Fixes", h: "Natural versions",
  blocks: [{fixes: [
   ["(silence for 5 minutes while typing)", "One signpost sentence per step", "The interviewer can follow and help."],
   ["\"Here I am doing the looping of the array.\"", "\"This loop goes through the array.\"", "Simpler verb; no '-ing' noun."],
   ["\"This is having O(n) complexity.\"", "\"This is O(n).\" / \"This runs in O(n) time.\"", "No '-ing' with 'have'."],
   ["\"I think it should work, probably.\"", "\"Let me test it with the example to be sure.\"", "Confident, and then actually verify."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Pick an easy problem you've already solved", "So all your attention goes to the English."], ["Solve it again, narrating every step out loud", "Approach, signposts while coding, dry-run, complexity."], ["Record it", "Check: any silence longer than 20 seconds? Any long, tangled sentences?"], ["Repeat with a medium problem", "Narration gets harder when the problem is harder: practise both."]]},
   {prompt: "Act as an interviewer in a coding round. Give me an easy-to-medium coding problem. I will explain my approach out loud and then describe my code step by step as if I'm typing it, then test it and give the complexity. Interrupt me once or twice with a short question, like a real interviewer would. At the end, give me feedback on my narration: was it clear, were my sentences short, did I go quiet too long, and did I test my code?"}]}
],
cards: [
 {id: "c-07-1", q: "Three phrase frames for explaining your approach?", a: "'The simplest approach is… That would be O(…).' 'The key idea is…' 'Shall I go ahead and code this?'"},
 {id: "c-07-2", q: "Signpost phrases while coding?", a: "'First, I'll handle…', 'Now I'll set up…', 'This loop goes through…', 'Here I check whether…', 'Otherwise, I…'."},
 {id: "c-07-3", q: "How do you state complexity naturally?", a: "'The time complexity is O(n), because I go through the list once. The space is O(n) for the map.'"}]
});
