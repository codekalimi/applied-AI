window.TEACH = {
h1: "Bigger context windows didn't end context engineering; they made it more important. More room means more ways to drown the answer.",
lead: "Day 5 closes the RAG week and opens the agent weeks. I'd teach context engineering as a <b>token budget exercise</b>: given a fixed window and a full agent's worth of ingredients, decide what goes in, how much, and where. That's the skill behind every good agent, and a favourite interview topic.",
memo: {h4: "The questions to memorize", html: "What's the <b>token budget</b> per ingredient?<br>What can be <b>compressed or pruned</b>?<br>Is the key information at the <b>edges</b>?", note: "Every context decision is a trade between completeness, cost and attention."},
meters: ["Answer quality", "Tokens per call"],
nextLabel: "Engineer it further →",
chips: [["DUMP", "Dump everything"], ["SELECT", "Select top-k"], ["RERANK", "Re-rank"], ["PRUNE", "Prune duplicates/stale"], ["COMPRESS", "Compress history"], ["ORDER", "Order for attention"], ["BUDGET", "Token budget per part"], ["MEASURE", "Measure quality vs tokens"]],
ladder: [
 {name: "Dump everything", add: ["DUMP"], q: 30, c: 95, complaint: "40,000 tokens per call, slow, expensive, and it still misses facts in the middle.", why: "No selection; lost in the middle.", fix: "Whole history + all retrieved chunks + full tool outputs.", cost: "Huge token bills.", measure: "Tokens per call; accuracy."},
 {name: "Select top-k", add: ["SELECT"], q: 50, c: 50, complaint: "Smaller, but the most relevant chunk is often 6th of 10.", why: "Ordering by fused score isn't precise.", fix: "Retrieve only the top-k relevant chunks and memories.", cost: "Risk of missing context.", measure: "Recall@k."},
 {name: "Re-rank", add: ["RERANK"], q: 62, c: 44, complaint: "Best chunks on top. Duplicates and old tool attempts still pad the context.", why: "No pruning.", fix: "Cross-encoder re-ranking of the fused shortlist; keep top 5.", cost: "Extra model latency.", measure: "MRR / nDCG."},
 {name: "Prune", add: ["PRUNE"], q: 70, c: 38, complaint: "Cleaner. Long conversations still blow the budget.", why: "History grows every turn.", fix: "Deduplicate chunks, drop stale memories and failed tool outputs.", cost: "Rules to maintain.", measure: "Duplicate rate; tokens saved."},
 {name: "Compress history", add: ["COMPRESS"], q: 78, c: 30, complaint: "Flat token use per turn. But instructions get ignored in long prompts.", why: "Ordering ignores attention patterns.", fix: "Summarise old turns; keep the last few verbatim; condense big tool outputs.", cost: "Summaries can drop details.", measure: "Answer quality on long chats."},
 {name: "Order for attention", add: ["ORDER"], q: 86, c: 30, complaint: "Instructions followed again. Costs still spike on some requests.", why: "No per-ingredient limits.", fix: "System prompt first, best evidence at edges, question last.", cost: "Free.", measure: "Instruction-following rate."},
 {name: "Token budget per part", add: ["BUDGET"], q: 90, c: 26, complaint: "Predictable cost. Is quality actually holding?", why: "No measurement of the trade-off.", fix: "Caps: system 1k, memory 2k, retrieval 4k, tools 2k, query + answer reserve.", cost: "Occasional truncation.", measure: "Budget breaches."},
 {name: "Measure quality vs tokens", add: ["MEASURE"], q: 95, c: 26, complaint: "Every context change is evaluated for quality and cost.", why: "Where you land.", fix: "Golden-set evals per context strategy, with tokens per call.", cost: "Eval runs.", measure: "Quality per 1k tokens."}
],
principles: {h2: "Five rules for context engineering", items: [
 ["Less, but relevant", "A focused 5k-token context usually beats a padded 40k one."],
 ["Edges get attention", "Instructions first, question last, key evidence near either end."],
 ["Every ingredient has a budget", "System prompt, memory, retrieval and tools each get a cap."],
 ["Compress old, keep recent", "Summarise distant history; keep the last turns verbatim."],
 ["Measure the trade-off", "Track quality and tokens together for every context change."]
]},
extra: [{id: "budget", nav: "Budget template", part: "A token budget you can draw in interviews", h2: "Example budget for a 16k-token call",
 html: `<div class="scroll" style="margin-top:16px"><table class="stack"><thead><tr><th>Ingredient</th><th>Budget</th><th>Strategy when over</th></tr></thead><tbody>
 <tr><td data-l="Ingredient"><b>System prompt</b></td><td data-l="Budget">1,000</td><td data-l="Strategy">Tighten wording; move examples to retrieval</td></tr>
 <tr><td data-l="Ingredient"><b>Long-term memory</b></td><td data-l="Budget">800</td><td data-l="Strategy">Select relevant preferences only</td></tr>
 <tr><td data-l="Ingredient"><b>Conversation history</b></td><td data-l="Budget">2,500</td><td data-l="Strategy">Summarise older turns</td></tr>
 <tr><td data-l="Ingredient"><b>Retrieved context</b></td><td data-l="Budget">6,000</td><td data-l="Strategy">Re-rank, keep top 5, prune duplicates</td></tr>
 <tr><td data-l="Ingredient"><b>Tool outputs</b></td><td data-l="Budget">2,500</td><td data-l="Strategy">Compress; keep only fields used</td></tr>
 <tr><td data-l="Ingredient"><b>User query</b></td><td data-l="Budget">200</td><td data-l="Strategy">-</td></tr>
 <tr><td data-l="Ingredient"><b>Answer reserve</b></td><td data-l="Budget">3,000</td><td data-l="Strategy">Cap max output tokens</td></tr>
 </tbody></table></div>`}],
chooser: {h2: "Which context strategy does this situation need?", lead: "Tick what you see.", qs: [
 ["missing", "Answers lack needed background", false], ["bloat", "Calls are very long and expensive", true], ["dupes", "Context has duplicates or outdated items", false], ["longchat", "Conversations run for dozens of turns", true], ["ignored", "Instructions or key facts get ignored", false]],
 rec: a => { const c = [], w = [];
  if (a.missing) { c.push("Expansion"); w.push("Retrieve more, include parent/neighbour chunks, or ask a clarifying question."); }
  if (a.bloat) { c.push("Selection + token budgets"); w.push("Top-k with re-ranking; caps per ingredient."); }
  if (a.dupes) { c.push("Pruning"); w.push("Deduplicate and drop stale or failed items."); }
  if (a.longchat) { c.push("Compression"); w.push("Summarise older turns; keep recent ones verbatim."); }
  if (a.ignored) { c.push("Ordering"); w.push("Instructions first, question last, key facts at the edges."); }
  if (!c.length) { c.push("Keep it as is"); w.push("No symptom calls for a change; measure first."); }
  return {chips: c, why: w}; }},
calc: {h2: "How fast does conversation history eat the budget?", lead: "Compare sending full history with summarising older turns.", fields: [
 {id: "turns", label: "Turns in the conversation", min: 1, max: 100, value: 30},
 {id: "tpt", label: "Tokens per turn (user + assistant)", min: 50, max: 2000, step: 50, value: 400},
 {id: "keep", label: "Recent turns kept verbatim", min: 1, max: 20, value: 4},
 {id: "sum", label: "Summary size (tokens)", min: 100, max: 2000, step: 50, value: 400}],
 compute: v => { const full = v.turns * v.tpt, comp = Math.min(v.turns, v.keep) * v.tpt + (v.turns > v.keep ? v.sum : 0);
  return {rows: [["Full history", full, "o", full.toLocaleString() + " tok"], ["Summary + recent", comp, "", comp.toLocaleString() + " tok"]],
   msg: `At turn ${v.turns}, full history costs <b>${full.toLocaleString()}</b> tokens per call; summarising older turns and keeping the last ${v.keep} verbatim costs <b>${comp.toLocaleString()}</b> (${full ? Math.round((1 - comp / full) * 100) : 0}% less), and stays flat as the chat grows. The risk: details lost in the summary, so keep important facts as structured memory.` }; }},
debug: {h2: "When context goes wrong", rows: [
 ["Model ignores system instructions in long prompts", "Instructions buried or diluted", "Put them first; restate key rules near the end; shorten context"],
 ["Key fact retrieved but not used", "Placed in the middle", "Move top chunks to edges; reduce k; re-rank"],
 ["Costs spike on long chats", "Full history every turn", "Summarise old turns; budget memory"],
 ["Answers repeat old, wrong info", "Stale memories or tool outputs kept", "Prune stale items; timestamp memories"],
 ["Contradictory chunks confuse the model", "Duplicates/versions both retrieved", "Deduplicate; prefer latest versions; metadata filters"],
 ["Summaries lose critical details", "Over-compression", "Keep structured facts (IDs, decisions) outside summaries"],
 ["RAPTOR answers outdated", "Summaries not rebuilt after data changes", "Rebuild affected branches on update"]]},
roles: [
 {own: ["Prompt and context assembly code", "Re-ranking and pruning", "History compression", "Token tracking"], ask: ["\"What is context engineering?\"", "\"How do you handle long conversations?\"", "\"What's lost in the middle?\"", "\"How do you cut tokens without losing quality?\""], build: ["A context builder with budgets per ingredient and token logging", "An eval of quality vs tokens across strategies"], deep: "Ladder, budget template, debug table."},
 {own: ["Context architecture for agents", "Memory strategy", "Choosing RAPTOR/vectorless/hierarchical approaches"], ask: ["\"Design context management for a long-running assistant.\"", "\"When would you use vectorless RAG?\"", "\"How do you budget a 128k window?\""], build: ["A design doc with a token budget and strategy per ingredient"], deep: "Chooser, principles, patterns."},
 {own: ["Caching stable prefixes", "Token cost monitoring", "Summarisation jobs"], ask: ["\"How do prompt caching and context ordering interact?\"", "\"Where do summaries get computed?\"", "\"How do you monitor tokens per feature?\""], build: ["Token dashboards per ingredient", "Background summarisation worker"], deep: "Calculator, caching (lesson 09)."}
],
beyond: {h2: "What I'd add to Day 5", items: [
 ["Prompt caching alignment", "Put stable parts (system prompt, tool schemas) first so they can be cached; the variable part last."],
 ["Structured memory", "Keep key facts (IDs, decisions, preferences) as structured fields that are never summarised away."],
 ["Context provenance", "Tag each chunk with source and timestamp so the model and you can judge freshness."],
 ["Clarifying questions", "Sometimes the best expansion is asking the user."],
 ["Per-model limits", "Different models handle long context differently; test your ordering on your model."],
 ["Evaluate long-context tasks", "Add long-conversation and many-document cases to the golden set."]
]},
script: {h2: "45 minutes: \"Design context management for an assistant that chats with users for hours and uses many tools.\"", lead: "A context-engineering design interview built on Day 5.", tl: [
 ["0–5", "Clarify", "Session length, tools and their output sizes, data sources, model context limit, latency and cost targets."],
 ["5–12", "Ingredients", "System prompt, long-term memory, history, retrieved context, tool outputs, query, answer reserve."],
 ["12–20", "Budget", "Token caps per ingredient; what happens when each is exceeded."],
 ["20–28", "Strategies", "Selection with re-ranking; pruning of duplicates/stale; compression of old turns and big tool outputs; expansion when needed."],
 ["28–35", "Ordering", "Instructions first (cacheable), evidence at edges, question last."],
 ["35–41", "Memory", "Structured long-term facts vs summarised history; refresh and expiry rules."],
 ["41–45", "Measure", "Quality vs tokens on long-conversation evals; dashboards for budget breaches."]],
 good: ["\"Each ingredient has a token budget and an overflow strategy.\"", "\"Old turns are summarised; recent ones kept verbatim; key facts stored as structure.\"", "\"Instructions first, question last, to avoid lost-in-the-middle.\"", "\"I re-rank and prune before anything enters the context.\"", "\"I measure quality per token, not just quality.\""],
 bad: ["'Just use a 1M-token model.'", "Sending full history forever.", "Ignoring tool output size.", "No ordering strategy.", "No measurement."]},
homework: {h2: "This week: engineer your agent's context", weeks: [
 ["Day 1 · Measure", "Log tokens per ingredient for 20 calls."],
 ["Day 2 · Select + re-rank", "Add a re-ranker; keep top 5; measure MRR and tokens."],
 ["Day 3 · Compress + prune", "Summarise old turns; dedupe chunks; drop failed tool outputs."],
 ["Day 4 · Order + budget", "Apply ordering rules and per-ingredient caps; compare quality and tokens."]],
 show: ["Tokens per ingredient before/after.", "Quality on long-conversation evals.", "Your budget table."],
 why: "Context engineering is what separates working agents from flaky ones, and interviewers increasingly ask about it by name."},
drills: {h2: "Scenario questions: budget, compress, edges", practise: ["State the budget.", "Say what to compress or prune.", "Check where key info sits."], items: [
 ["After 40 turns the assistant forgets the user's name.", "History was truncated; store the name as structured memory, summarise older turns."],
 ["The model ignores 'answer in JSON' in long prompts.", "Instruction diluted; put it first and restate at the end; use structured outputs."],
 ["A tool returns a 20,000-token JSON.", "Compress: extract only needed fields; summarise; cap tool output budget."],
 ["The right chunk is retrieved but the answer misses it.", "Lost in the middle: re-rank, reduce k, put it at an edge."],
 ["Leadership asks why costs doubled after adding memory.", "Memory added to every call; select only relevant memories; budget it."],
 ["Two versions of a policy are both retrieved.", "Prune by version/date metadata; keep the latest."],
 ["Questions about 'the whole system' fail.", "Expansion via hierarchical/RAPTOR summaries rather than more leaf chunks."]]},
capstone: {h2: "Lesson 04 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Fusion + re-ranking pipeline.</li><li>A context builder with budgets.</li><li>Compression and pruning.</li><li>Ordering rules, measured.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../05-Memory-in-Agentic-Apps/index.html">Lesson 05: memory in agentic apps</a>.</p></div></div>`}
};
