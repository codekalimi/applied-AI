window.TEACH = {
h1: "Memory isn't 'save everything'. It's deciding what to remember, for how long, for whom, and what to forget.",
lead: "Day 6 builds memory as a ladder of demos. I'd teach it as <b>four design decisions</b>: what scope (thread or user), what to keep when it grows (window, summary, retrieval), what's worth remembering long-term (facts, episodes, rules), and how to keep it correct and private. Interviewers ask about memory in almost every agent design.",
memo: {h4: "The questions to memorize", html: "Is this <b>thread</b> memory or <b>user</b> memory?<br>What happens when it <b>grows</b>?<br>How is it <b>corrected or deleted</b>?", note: "Scope, growth and hygiene: the three memory decisions."},
meters: ["Personalisation + continuity", "Cost + privacy risk"],
nextLabel: "Remember better →",
chips: [["NONE", "Stateless"], ["LIST", "History in RAM"], ["SQL", "Persisted threads"], ["WINDOW", "Sliding window"], ["SUMMARY", "Summary + window"], ["FACTS", "Extracted user facts"], ["RULES", "Procedural rules"], ["HYGIENE", "Edit, expire, delete"]],
ladder: [
 {name: "Stateless", add: ["NONE"], q: 5, c: 2, complaint: "'What's my name?' 'I don't know.'", why: "Nothing is sent from earlier turns.", fix: "Single message per call.", cost: "Nothing.", measure: "Follow-up questions fail."},
 {name: "History in RAM", add: ["LIST"], q: 25, c: 10, complaint: "It remembers, until the app restarts.", why: "History lives in process memory.", fix: "Append every turn to a list and resend it.", cost: "Tokens grow each turn.", measure: "Follow-ups work within a run."},
 {name: "Persisted threads", add: ["SQL"], q: 40, c: 18, complaint: "Survives restarts. After 80 turns calls are slow and expensive.", why: "Whole history resent.", fix: "SQLite table per thread_id (or a checkpointer).", cost: "A database.", measure: "Tokens per call vs turn number."},
 {name: "Sliding window", add: ["WINDOW"], q: 50, c: 14, complaint: "Cheap and fast, but it forgot the name from turn 1.", why: "Early context dropped.", fix: "@before_model keeps system + last N messages.", cost: "Lost early context.", measure: "Recall of early facts."},
 {name: "Summary + window", add: ["SUMMARY"], q: 64, c: 18, complaint: "Gist kept. New chats still start from zero about the user.", why: "Only thread-scoped memory.", fix: "Summarise older turns; keep recent ones verbatim.", cost: "Extra summarisation calls.", measure: "Long-chat quality vs tokens."},
 {name: "Extracted user facts", add: ["FACTS"], q: 78, c: 28, complaint: "It knows the user across chats. But it keeps forgetting how they like answers formatted.", why: "Facts stored, behaviour not.", fix: "Second LLM call extracts and merges durable facts into SqliteStore by user_id.", cost: "Extra call per turn; wrong facts persist.", measure: "Fact accuracy on review."},
 {name: "Procedural rules", add: ["RULES"], q: 88, c: 32, complaint: "Personalised and consistent. A user asks: 'what do you know about me, and delete it'.", why: "No memory management.", fix: "save_rule / list_rules tools; rules injected into the system prompt.", cost: "Prompt grows with rules.", measure: "Rule adherence."},
 {name: "Edit, expire, delete", add: ["HYGIENE"], q: 95, c: 36, complaint: "Remembers what matters, forgets what it should, and users stay in control.", why: "Where you land.", fix: "User-visible memory, edit/delete, expiry for stale facts, consent, access control.", cost: "UI and policy work.", measure: "Deletion requests honoured; stale-fact rate."}
],
principles: {h2: "Five rules for agent memory", items: [
 ["Scope first", "Thread memory for the conversation, user memory for the person, and never mix users."],
 ["Every remembered token costs", "Trim, summarise or retrieve; don't resend everything forever."],
 ["Remember durable things only", "Preferences, facts, rules, important events, not every sentence."],
 ["Memory can be wrong", "Merge, correct and expire; let users see and fix it."],
 ["Privacy by design", "Consent, deletion, encryption and access control for personal memory."]
]},
extra: [{id: "design", nav: "Memory design", part: "A memory design you can draw in interviews", h2: "Two stores, clear keys, explicit read and write points",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Short-term (per thread)</h4><ul class="clean"><li>Store: checkpointer / messages table.</li><li>Key: thread_id.</li><li>Read: every turn (window + summary).</li><li>Write: every turn.</li><li>Expire: archive old threads.</li></ul></div>
 <div class="card"><h4>Long-term (per user)</h4><ul class="clean"><li>Store: key-value / vector store.</li><li>Key: user_id + namespace (profile, facts, rules, episodes).</li><li>Read: at session start or when relevant.</li><li>Write: extraction call or save tool, with merge.</li><li>Expire: TTL for volatile facts; user delete.</li></ul></div></div>`}],
chooser: {h2: "Which short-term memory strategy fits?", lead: "Tick what's true.", qs: [
 ["long", "Conversations often run for many turns", true], ["early", "Details from early in the chat matter later", true], ["cheap", "Cost and latency are tight", false], ["topics", "Users jump between many topics", false]],
 rec: a => { const c = [], w = [];
  if (!a.long) { c.push("Full history"); w.push("Short chats fit easily; keep it simple."); }
  else if (a.early && !a.cheap) { c.push("Summary + recent window"); w.push("Keeps early gist and recent detail within budget."); }
  else if (a.cheap) { c.push("Sliding window"); w.push("Cheapest; store key facts separately so they aren't lost."); }
  if (a.topics) { c.push("Semantic retrieval of past messages"); w.push("Pull back the relevant earlier discussion by similarity."); }
  if (a.early) { c.push("Extract key facts to structured memory"); w.push("Names, IDs and decisions shouldn't depend on the window."); }
  return {chips: c, why: w}; }},
calc: {h2: "What does long-term fact extraction cost?", lead: "One extra LLM call per turn adds up. Illustrative prices.", fields: [
 {id: "u", label: "Active users per day", min: 100, max: 1000000, step: 100, value: 10000},
 {id: "t", label: "Turns per user per day", min: 1, max: 50, value: 8},
 {id: "tok", label: "Tokens per extraction call", min: 200, max: 4000, step: 100, value: 900},
 {id: "p", label: "Price ($ per million tokens)", min: 0.05, max: 5, step: 0.05, value: 0.3, fmt: v => "$" + v.toFixed(2)}],
 checks: [{id: "every3", label: "Extract only every 3rd turn (or on detected facts)", checked: false}],
 compute: v => { const calls = v.u * v.t * 30 / (v.every3 ? 3 : 1), cost = calls * v.tok * v.p / 1e6;
  return {rows: [["Extraction calls / month", calls, "", Math.round(calls).toLocaleString()], ["Cost / month", cost, "o", "$" + cost.toFixed(0)]],
   msg: `${Math.round(calls).toLocaleString()} extraction calls a month cost about <b>$${cost.toFixed(0)}</b>. ${v.every3 ? "Extracting less often cuts cost; a cheap classifier can decide when a turn contains a durable fact." : "Tick the option: not every turn contains something worth remembering."} Use a small model for extraction.` }; }},
debug: {h2: "When memory misbehaves", rows: [
 ["Assistant forgets the user's name mid-chat", "Sliding window dropped it", "Store key facts structurally; summary + window"],
 ["Another user's data appears", "Memory keyed wrongly", "Namespace by user_id; tests for isolation; access control"],
 ["Wrong fact keeps coming back", "Extraction error persisted", "Merge with corrections; let users edit; review extractions"],
 ["Costs climb with conversation length", "Full history resent", "Window or summary; budget memory tokens"],
 ["Rules ignored", "Rules not injected or buried", "Inject at the top of the system prompt; list_rules tool"],
 ["Summaries lose important details", "Over-compression", "Keep decisions/IDs as structured facts; tune thresholds"],
 ["Memory survives after user asks to delete", "No deletion path", "Delete across store, checkpoints, logs and traces"]]},
roles: [
 {own: ["STM persistence and trimming", "Fact extraction prompts", "Memory tools (save/list rules)", "Memory evals"], ask: ["\"How do you add memory to an agent?\"", "\"Sliding window vs summary?\"", "\"How do you extract long-term facts?\"", "\"How do you test memory?\""], build: ["The course's memory ladder on your agent", "A long-conversation eval set"], deep: "Ladder, debug table, design section."},
 {own: ["Memory architecture and scopes", "Privacy and retention policy", "Personalisation strategy"], ask: ["\"Design memory for a personal assistant used daily.\"", "\"What should never be stored?\"", "\"How do users control their memory?\""], build: ["A memory design doc with stores, keys, read/write points and retention"], deep: "Design section, principles."},
 {own: ["Stores for checkpoints and memories", "Encryption and deletion", "Scaling memory reads/writes"], ask: ["\"Where do checkpoints live at scale?\"", "\"How do you delete a user's memory everywhere?\"", "\"How do you keep memory reads fast?\""], build: ["Postgres/Redis-backed memory with deletion workflow and latency metrics"], deep: "Calculator, hygiene rung."}
],
beyond: {h2: "What I'd add to Day 6", items: [
 ["Memory UI", "Show users what's remembered and let them edit or delete it."],
 ["Confidence and source on facts", "Store where a fact came from and when, to resolve conflicts."],
 ["TTL for volatile facts", "'Travelling to Goa next week' should expire."],
 ["Retrieval over memories", "With many facts, retrieve only relevant ones instead of loading all."],
 ["Cross-agent memory", "Shared memory services (e.g. Mem0-style layers) for several agents."],
 ["Evaluate memory", "Test cases spanning sessions: does it recall, update and forget correctly?"]
]},
script: {h2: "45 minutes: \"Design memory for an AI assistant that users talk to every day.\"", lead: "A memory-design interview built on Day 6.", tl: [
 ["0–5", "Clarify", "Session lengths, what personalisation matters, privacy requirements, scale, regions."],
 ["5–12", "Short-term", "Per-thread history in a checkpointer; summary + recent window; token budget."],
 ["12–20", "Long-term", "Namespaces per user: profile, facts, rules, episodes; extraction with merge; tools for rules."],
 ["20–27", "Reads", "Load profile and rules at session start; retrieve relevant facts per query; ordering in context."],
 ["27–34", "Hygiene", "Corrections, TTLs, conflict resolution, user edit/delete, consent."],
 ["34–41", "Infra", "Stores, encryption, isolation tests, latency, cost of extraction."],
 ["41–45", "Evaluate", "Cross-session test cases; fact accuracy reviews; deletion audits."]],
 good: ["\"thread_id scopes conversation memory; user_id scopes long-term memory.\"", "\"Old turns are summarised; key facts live in structured memory.\"", "\"Extraction merges with existing facts and users can edit them.\"", "\"Volatile facts expire.\"", "\"Deletion covers stores, checkpoints and traces.\""],
 bad: ["Storing every message forever and resending it.", "No separation between users.", "No way to correct or delete memory.", "Ignoring extraction cost.", "Treating memory as always correct."]},
homework: {h2: "This week: add memory to your agent", weeks: [
 ["Day 1 · STM", "Persist threads in SQLite or a checkpointer; test follow-ups after restart."],
 ["Day 2 · Trimming", "Implement sliding window and summary + window; compare tokens and recall of early facts."],
 ["Day 3 · LTM", "SqliteStore with user namespaces; fact extraction with merge."],
 ["Day 4 · Rules + hygiene", "save_rule/list_rules tools; a delete-my-memory command."]],
 show: ["A cross-session demo.", "Tokens per call vs turn number for each strategy.", "Your memory schema."],
 why: "Memory turns a demo into a product people return to, and interviewers probe it in nearly every agent design."},
drills: {h2: "Scenario questions: scope, growth, hygiene", practise: ["Name the scope.", "Name the growth strategy.", "Name the hygiene rule."], items: [
 ["The user says 'call me Ravi' and 50 turns later it calls them 'user'.", "Window dropped it; store name in long-term profile; inject at start."],
 ["Costs triple for power users.", "Full history resent; summary + window; budget memory."],
 ["The assistant tells user A about user B's project.", "Memory isolation bug; namespace by user_id; tests; access control."],
 ["A user moved from Pune to Bengaluru; the assistant still says Pune.", "Merge logic must overwrite; timestamps; user edit."],
 ["The user says 'always answer in Hindi'.", "Procedural rule via save_rule; inject into system prompt."],
 ["Legal asks how memory deletion works.", "Delete from store, checkpoints, logs and traces; confirm and audit."],
 ["Extraction calls cost more than answers.", "Small model, extract only when a durable fact is detected, batch."]]},
capstone: {h2: "Lesson 05 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Persisted threads.</li><li>Window + summary.</li><li>User facts with extraction.</li><li>Rules and deletion.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../06-Building-a-Claude-Code-Style-Agent/index.html">Lesson 06: building a Claude-Code-style agent</a>.</p></div></div>`}
};
