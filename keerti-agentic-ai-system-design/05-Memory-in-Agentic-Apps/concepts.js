window.CONCEPTS = [
{
 id: "stm-threads", emoji: "🧵", name: "Short-term memory and thread IDs",
 lead: "The conversation history of one session, stored per thread ID and resent (or partly resent) on each call, so the model can follow the conversation. Persisting it lets chats survive restarts.",
 analogy: {emoji: "📞", title: "a call-centre ticket number", paras: [
  "Quote your ticket number and any agent can pull up the notes from your earlier calls about this issue, instead of you explaining from scratch."],
  punch: "Quote the ticket, get the history."},
 why: {paras: ["LLMs are stateless. Without stored history, every follow-up ('show me cheaper ones') loses its meaning."]},
 steps: ["Assign a thread_id per conversation.", "Append user and assistant messages.", "Persist (SQLite, Postgres, checkpointer).", "Load the thread's history each turn.", "Trim when it grows."],
 uses: [{t: "Chatbots", rows: [["Key", "thread_id per chat window"]]}, {t: "Agents", rows: [["Key", "LangGraph checkpointer per thread"]]}],
 tools: "SQLite (course), LangGraph checkpointers, Redis.",
 helps: ["Follow-up questions", "Resuming conversations"],
 hurts: ["Unbounded growth", "Mixing threads"],
 oneliner: "Short-term memory is per-thread conversation history, persisted and keyed by thread_id, resent each turn and trimmed as it grows.",
 hook: "Quote the ticket, get the history."
},
{
 id: "window-vs-summary", emoji: "🪟", name: "Sliding window vs summarisation",
 lead: "Two ways to keep history within budget: keep only the last N messages (cheap, forgets early details), or summarise older messages and keep recent ones (keeps the gist, costs a call, may drop details).",
 analogy: {emoji: "📧", title: "replying to a long email thread", paras: [
  "You can quote only the last few emails (window), or add a short 'so far we agreed…' paragraph plus the last few emails (summary + window)."],
  punch: "Last few emails, or a recap plus the last few."},
 why: {compare: {head: ["", "Sliding window", "Summary + window"], rows: [["Cost", "Lowest", "Extra LLM call"], ["Early context", "Lost", "Gist kept"], ["Detail", "Exact (recent)", "May lose details"]]}},
 steps: ["Set a token budget for history.", "Window: keep system + last N.", "Summary: when over a threshold, summarise older turns.", "Keep key facts (names, IDs) in structured memory.", "Measure recall of early facts vs tokens."],
 uses: [{t: "Support chat", rows: [["Choice", "Summary + window"]]}, {t: "Cheap FAQ bot", rows: [["Choice", "Sliding window"]]}],
 tools: "LangChain @before_model middleware, RemoveMessage (course).",
 helps: ["Long conversations"],
 hurts: ["Relying on either for critical facts"],
 oneliner: "I keep history within budget with a sliding window (cheap, forgets early context) or summary plus recent window (keeps gist, extra call), and store critical facts separately.",
 hook: "Recap plus the last few emails."
},
{
 id: "ltm-store", emoji: "🗄️", name: "Long-term memory store",
 lead: "Durable per-user information kept across sessions in a store (e.g. LangGraph's SqliteStore) organised by namespaces, read when a conversation starts or when relevant, and written by extraction or tools.",
 analogy: {emoji: "🩺", title: "a family doctor's patient file", paras: [
  "Allergies, past surgeries and that you prefer morning appointments are read at every visit and updated when something lasting changes."],
  punch: "Read at every visit, update when it changes."},
 why: {paras: ["Without it, every new chat starts from zero about the user. With it, assistants feel personal and consistent."]},
 steps: ["Design namespaces: (users,) profile, (user_id, facts), rules, episodes.", "Write with put (upsert) after extraction or via tools.", "Read with get/search at session start or per query.", "Merge, correct and expire.", "Allow user view/delete."],
 uses: [{t: "Personal assistant", rows: [["Stored", "Projects, schedule habits, preferences"]]}, {t: "Coding agent", rows: [["Stored", "Repo conventions, preferred libraries"]]}],
 tools: "SqliteStore (course), Postgres/Redis stores, vector stores, Mem0.",
 helps: ["Personalisation across sessions"],
 hurts: ["Wrong facts persisting", "Privacy without controls"],
 oneliner: "Long-term memory lives in a namespaced per-user store, written by extraction or tools with merge semantics, read at session start or when relevant, with correction, expiry and deletion.",
 hook: "Read at every visit."
},
{
 id: "memory-types", emoji: "🧠", name: "Types of long-term memory",
 lead: "Preferences and behaviour, episodic memory (events and experiences), procedural memory (skills and rules for how to act) and semantic memory (facts).",
 analogy: {emoji: "👵", title: "how a grandmother remembers you", paras: [
  "She knows you like extra sugar in tea (preference), remembers your graduation day (episode), knows how you like your parathas made (procedure), and knows you work in Bengaluru (fact)."],
  punch: "Likes, moments, how-tos, facts."},
 why: {compare: {head: ["Type", "Example"], rows: [["Preference", "Prefers short answers"], ["Episodic", "Debugged payments together last week"], ["Procedural", "Always answer in bullet points"], ["Semantic", "Project uses a SQL database"]]}},
 steps: ["Decide which types your product needs.", "Store each in its own namespace.", "Use different write triggers (rules via tool, facts via extraction).", "Load procedures into the system prompt; retrieve facts/episodes when relevant."],
 uses: [{t: "Tutor", rows: [["Episodic", "Topics the student struggled with"]]}, {t: "Coding agent", rows: [["Procedural", "Use pytest, not unittest"]]}],
 tools: "Stores with namespaces, rule tools, retrieval.",
 helps: ["Designing what to remember"],
 hurts: ["Storing everything as one blob"],
 oneliner: "I separate long-term memory into preferences, episodic, procedural and semantic memory, each with its own namespace, write trigger and read strategy.",
 hook: "Likes, moments, how-tos, facts."
},
{
 id: "fact-extraction", emoji: "🔎", name: "Fact extraction with merge",
 lead: "After a turn, a second LLM call reads the exchange plus existing facts and returns an updated, merged set of durable facts, which is stored (upserted) for the user.",
 analogy: {emoji: "🗂️", title: "a secretary updating a client card", paras: [
  "After each meeting the secretary updates the client's card: adds the new phone number, crosses out the old address, leaves everything else as it was."],
  punch: "Update the card, don't start a new one."},
 why: {paras: ["Merging avoids duplicates and keeps facts current; asking for only durable facts avoids filling memory with chit-chat."]},
 steps: ["Pass existing facts + the latest user and assistant messages.", "Ask for a single merged JSON of durable facts only.", "Validate the JSON.", "store.put (upsert) under the user's namespace.", "Run only when a turn likely contains facts; use a small model."],
 uses: [{t: "'I moved to Bengaluru'", rows: [["Result", "city updated from Pune"]]}, {t: "'I use Postgres now'", rows: [["Result", "db fact updated"]]}],
 tools: "Any LLM with JSON output; SqliteStore.",
 helps: ["Keeping profiles current"],
 hurts: ["Cost per turn", "Persisting extraction mistakes"],
 oneliner: "I extract long-term facts with a second LLM call that merges new durable facts into the existing set and upserts them, running it selectively with a small model.",
 hook: "Update the card."
},
{
 id: "procedural-rules", emoji: "📏", name: "Procedural memory: behaviour rules",
 lead: "When a user tells the agent how to behave ('always use bullet points', 'reply in Hindi'), a tool saves the rule to long-term memory and every future session loads it into the system prompt.",
 analogy: {emoji: "☕", title: "a regular at a chai stall", paras: [
  "After you say 'less sugar, extra ginger' once, the chaiwala makes it that way every morning without being told again."],
  punch: "Say it once, it sticks."},
 why: {paras: ["Users hate repeating preferences. Rules make behaviour consistent across sessions."]},
 steps: ["Give the agent save_rule and list_rules tools.", "Describe when to save (format, tone, language, verbosity).", "Store rules per user_id.", "Inject active rules at the top of the system prompt.", "Let users list and remove rules."],
 uses: [{t: "Writing assistant", rows: [["Rule", "Use British spelling"]]}, {t: "Coding agent", rows: [["Rule", "Type hints everywhere"]]}],
 tools: "LangChain tools with ToolRuntime, SqliteStore (course).",
 helps: ["Consistent personalisation"],
 hurts: ["Conflicting rules", "Prompt growth"],
 oneliner: "Procedural memory stores user behaviour rules via a save_rule tool and injects them into the system prompt every session, keyed by user_id.",
 hook: "Say it once, it sticks."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "stm-threads": {
  alt: "Three conversation threads with ticket numbers; an agent pulls up thread #42's notes.",
  key: [["Ticket numbers", "thread IDs"], ["Notes per ticket", "stored messages"], ["Agent pulling notes", "loading history each turn"]],
  draw: I => [
   ...["#41", "#42", "#43"].map((t, i) => [I.box(30, 30 + i * 80, 200, 60, null, {accent: i === 1}), I.text(130, 60 + i * 80, "thread " + t, {size: 14, weight: i === 1 ? 700 : 600})]),
   I.arrow(234, 140, 330, 140, {accent: true}),
   I.box(334, 70, 248, 150, "Thread #42 history"), I.text(352, 118, "user: earbuds under ₹3k", {size: 12.5, anchor: "start"}), I.text(352, 144, "bot: 5 options…", {size: 12.5, anchor: "start"}), I.text(352, 170, "user: cheaper ones?", {size: 12.5, anchor: "start", weight: 700}),
   I.tag(300, 270, "load the thread every turn", {w: 210})
  ]},
 "window-vs-summary": {
  alt: "A row of messages 1 to 9: one row keeps only 6–9 (window), the other replaces 1–5 with a summary box plus 6–9.",
  key: [["Messages 6–9 only", "sliding window"], ["Summary box + 6–9", "summary + window"]],
  draw: I => [
   I.text(20, 50, "Window", {size: 14, anchor: "start", weight: 700}),
   ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect x="${90 + (i - 1) * 54}" y="34" width="44" height="34" rx="6" class="${i < 6 ? "box-d" : "box"}"/>`),
   ...[6, 7, 8, 9].map(i => I.text(112 + (i - 1) * 54, 51, "m" + i, {size: 12})),
   I.text(220, 92, "m1–m5 dropped", {size: 12, cls: "t soft"}),
   I.text(20, 170, "Summary", {size: 14, anchor: "start", weight: 700}),
   `<rect x="90" y="150" width="260" height="40" rx="8" class="box-o"/>`, I.text(220, 170, "summary of m1–m5", {size: 13, weight: 600}),
   ...[6, 7, 8, 9].map(i => [`<rect x="${360 + (i - 6) * 54}" y="153" width="44" height="34" rx="6" class="box"/>`, I.text(382 + (i - 6) * 54, 170, "m" + i, {size: 12})]),
   I.tag(300, 260, "cheap vs keeps the gist", {w: 190})
  ]},
 "ltm-store": {
  alt: "A filing cabinet with drawers labelled profile, facts, rules and episodes for one user.",
  key: [["Drawers", "namespaces"], ["One user's cabinet", "keyed by user_id"], ["Opening a drawer", "get / search"]],
  draw: I => [
   I.box(160, 20, 280, 250, "user_42"),
   ...["profile", "facts", "rules", "episodes"].map((t, i) => [`<rect x="180" y="${60 + i * 50}" width="240" height="40" rx="6" class="${i === 2 ? "box-o" : "box"}"/>`, I.text(300, 80 + i * 50, t, {size: 14, weight: 600})]),
   I.tag(80, 120, "put (upsert)", {w: 110}), I.tag(520, 120, "get / search", {w: 110})
  ]},
 "memory-types": {
  alt: "A grandmother with four thought bubbles: extra sugar (preference), graduation photo (episode), paratha recipe (procedure), works in Bengaluru (fact).",
  key: [["Extra sugar", "preference"], ["Graduation day", "episodic"], ["Paratha recipe", "procedural"], ["Works in Bengaluru", "semantic fact"]],
  draw: I => [
   I.person(300, 170, {c: "orange", label: "Grandmother = memory"}),
   I.bubble(20, 30, 170, 50, "extra sugar in tea", {size: 12.5}), I.bubble(410, 30, 170, 50, "graduation day", {size: 12.5}),
   I.bubble(20, 190, 170, 50, "paratha just so", {size: 12.5}), I.bubble(410, 190, 170, 50, "works in Bengaluru", {size: 12.5}),
   I.tag(105, 108, "preference", {w: 100}), I.tag(495, 108, "episodic", {w: 90}), I.tag(105, 278, "procedural", {w: 100}), I.tag(495, 278, "semantic", {w: 90})
  ]},
 "fact-extraction": {
  alt: "A secretary updates a client card: adds a new phone number, crosses out an old city, keeps the rest.",
  key: [["Meeting notes", "latest user + assistant turn"], ["Updated card", "merged facts JSON"], ["Crossed-out city", "overwritten old fact"]],
  draw: I => [
   I.box(18, 50, 200, 160, "This turn"), I.text(118, 110, "\"I moved to", {size: 13}), I.text(118, 132, "Bengaluru\"", {size: 13}),
   I.arrow(222, 130, 290, 130, {accent: true}), I.text(256, 110, "extract", {size: 12, cls: "t soft"}),
   I.box(294, 30, 288, 200, "Client card", {accent: true}),
   I.text(312, 80, "name: Ravi", {size: 13.5, anchor: "start"}), I.text(312, 110, "city: Pune", {size: 13.5, anchor: "start", cls: "t soft"}), `<path d="M312 106 H380" class="thick"/>`, I.text(392, 110, "Bengaluru", {size: 13.5, anchor: "start", weight: 700}),
   I.text(312, 140, "stack: Python, SQL", {size: 13.5, anchor: "start"}),
   I.tag(300, 266, "merge, don't duplicate", {w: 180})
  ]},
 "procedural-rules": {
  alt: "A chai stall: the customer says 'less sugar, extra ginger' once; the chaiwala's notebook keeps the rule; tomorrow's cup comes right.",
  key: [["Saying it once", "user instruction"], ["Notebook", "rule saved by save_rule"], ["Tomorrow's cup", "rule applied in future sessions"]],
  draw: I => [
   I.person(70, 150, {c: "sky", label: "Customer"}), I.bubble(20, 30, 180, 50, ["\"less sugar,", "extra ginger\""], {size: 13}),
   I.arrow(110, 150, 220, 150, {accent: true}),
   I.box(224, 90, 150, 110, "Notebook", {accent: true}), I.text(299, 150, "rule saved", {size: 13}),
   I.arrow(378, 150, 440, 150),
   I.cup(500, 150, {c: "orange"}), I.text(500, 200, "every morning", {size: 13, weight: 600}),
   I.tag(300, 260, "say it once, it sticks", {w: 180})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
