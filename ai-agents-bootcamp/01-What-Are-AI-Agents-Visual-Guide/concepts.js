window.CONCEPTS = [
{
 id: "ai-agent", emoji: "🤖", name: "AI agent",
 lead: "An AI agent is software built on an LLM that takes you from point A (a goal) to point B (the result) on its own: it plans, makes decisions, uses tools, works with its environment, and remembers what it did.",
 plain: ["A chatbot answers your question. An agent does the job: \"plan my Pune-to-Spain trip within ₹2 lakh\" becomes searching flights, comparing hotels, checking visas, and handing you an itinerary."],
 analogy: {emoji: "🧳", title: "a good travel agent", paras: [
  "You tell a travel agent: \"Spain, 10 days, December, budget ₹2 lakh.\"",
  "They don't just give advice. They check flights, call hotels, adjust when something's full, remember you're vegetarian, and come back with a booked plan, asking you before paying."],
  punch: "An AI agent is that travel agent: give a goal, get a result, with your approval at key moments."},
 why: {paras: ["The value of agents is in finishing multi-step work that used to need a person clicking through many apps."], bullets: ["Saves hours on repetitive multi-step tasks", "Reacts to what it finds, not a fixed script", "Can run around the clock"]},
 steps: ["Receive a goal (point A → point B).", "Plan the steps.", "Use tools to act (search, APIs, databases).", "Observe results and adjust the plan.", "Remember context; ask a human when needed; deliver the result."],
 uses: [
  {t: "Travel planning", rows: [["Goal", "\"10 days in Spain under ₹2 lakh\""], ["Agent does", "Searches flights and hotels, builds itinerary, asks before booking"]]},
  {t: "Sales outreach", rows: [["Goal", "\"Find 50 leads and draft emails\""], ["Agent does", "Researches companies, writes personalised drafts"]]},
  {t: "Customer support", rows: [["Goal", "\"Resolve refund requests\""], ["Agent does", "Checks order, applies policy, issues refund or escalates"]]}],
 pattern: "Notice the pattern: a goal, several steps across tools, decisions along the way, and value at the end.",
 helps: ["Multi-step tasks across several tools", "Tasks needing judgement, not just a fixed script", "Work worth automating (time or money saved)"],
 hurts: ["One-step questions: a chatbot is enough", "High-risk actions without human approval", "Tasks needing 100% predictability: a plain workflow is safer"],
 oneliner: "An AI agent is an LLM-powered system that takes a goal from point A to point B by planning, deciding, using tools on its environment and keeping memory, usually in a loop with human approval at high-stakes steps. The value is in completing multi-step work, not just answering.",
 hook: "A travel agent who books the trip, not one who just gives advice."
},
{
 id: "tools", emoji: "🛠️", name: "Tools for agents",
 lead: "Tools are the agent's hands: functions it can call to search the web, read a database, send an email or do maths. The LLM decides which tool to use; code actually runs it.",
 analogy: {emoji: "🔧", title: "a mechanic's toolbox", paras: [
  "A mechanic's knowledge is useless without spanners and a jack. And they pick the right tool for each job: you don't use a hammer on a spark plug."],
  punch: "The LLM is the mechanic's brain; tools are the toolbox."},
 why: {paras: ["Without tools an LLM can only talk from memory. Tools give it live information and the ability to change things."]},
 steps: ["Describe each tool to the model: name, what it does, inputs.", "The model chooses a tool and fills the inputs.", "Your code runs the tool.", "The result goes back to the model to continue."],
 uses: [
  {t: "Web search", rows: [["Tool", "DuckDuckGo / Serper search"], ["For", "Today's news, prices, schedules"]]},
  {t: "Calculator", rows: [["Tool", "Python maths"], ["For", "Exact currency conversion"]]},
  {t: "Company APIs", rows: [["Tool", "Order lookup, CRM, calendar"], ["For", "Real, private data and actions"]]}],
 helps: ["Live or private information", "Exact calculations", "Taking actions"],
 hurts: ["Too many overlapping tools confuse the model", "Unsafe tools without permission checks", "Slow tools making every answer slow"],
 oneliner: "Tools are functions described to the LLM that it can request, like search, calculators or APIs, which my code executes, returning results into the loop. They give agents live data and the ability to act, so they need clear descriptions and permission controls.",
 hook: "The mechanic's brain needs the toolbox."
},
{
 id: "agency-levels", emoji: "🎚️", name: "Levels of agency",
 lead: "\"Agent\" isn't yes or no. Systems range from the LLM having no control over the program flow, to choosing a branch, calling tools, looping through steps, and finally starting other agents.",
 analogy: {emoji: "👨‍🍳", title: "staff in a restaurant", paras: [
  "A trainee follows the recipe exactly (no agency). A cook chooses which dish to make next from orders (router). A senior cook decides when to taste and adjust (loop). The head chef hires extra cooks for a wedding order (multi-agent)."],
  punch: "Agency is how much the LLM decides what happens next."},
 why: {compare: {head: ["Level", "LLM decides", "Example"], rows: [["☆☆☆ Simple processor", "Nothing about flow", "Summarise this text"], ["★☆☆ Router", "Which branch to take", "Classify ticket → route"], ["★★☆ Tool caller", "Which function and arguments", "Call weather API"], ["★★★ Multi-step agent", "Whether to continue the loop", "ReAct research agent"], ["★★★ Multi-agent", "Whether to start other agents", "Manager + specialist agents"]]}, paras: ["Higher agency handles more open-ended tasks but is harder to predict, test and secure. Pick the lowest level that solves the problem."]},
 steps: ["Describe the task: can the steps be known in advance?", "If yes, use a workflow with LLM steps (low agency).", "If the path depends on what's found, add a tool loop.", "Only if sub-tasks are truly separate, consider multiple agents.", "Add limits and approvals as agency increases."],
 uses: [
  {t: "Email triage", rows: [["Level", "Router"], ["Why", "Fixed categories, predictable"]]},
  {t: "Research assistant", rows: [["Level", "Multi-step agent"], ["Why", "Can't know which searches are needed"]]},
  {t: "Travel planner with flights, hotels and guide agents", rows: [["Level", "Multi-agent"], ["Why", "Separate specialised sub-tasks"]]}],
 helps: ["Choosing the right design", "Explaining risk to stakeholders", "Interview discussions about agents"],
 hurts: ["Defaulting to multi-agent for simple tasks", "High agency without limits or tracing", "Treating agency as binary"],
 oneliner: "Agency is a spectrum of how much the LLM controls program flow: from simple processing, to routing, tool calling, multi-step loops and spawning other agents. I choose the lowest level that solves the task, because each step up adds flexibility but also cost, unpredictability and risk.",
 hook: "Trainee, cook, senior cook, head chef: how much the LLM decides what happens next."
},
{
 id: "planning", emoji: "🧭", name: "Planning and decision-making",
 lead: "Planning is breaking a goal into steps. Decision-making is choosing between options at each step based on what the agent has learned so far.",
 analogy: {emoji: "📚", title: "preparing for an exam", paras: [
  "A student plans: chapters 1–5 this week, revision next week, mock test on Sunday.",
  "After the mock test shows weak trigonometry, they decide to spend two more days on it. The plan adapts."],
  punch: "Plan the route, then decide at each turn based on what you see."},
 why: {paras: ["Real goals are too big for one step, and the world rarely matches the first plan. Agents that plan and re-decide handle surprises."]},
 steps: ["Break the goal into sub-goals.", "Choose the next action.", "Look at the result.", "Decide: continue, change plan, ask a human, or stop."],
 uses: [
  {t: "Trip planning", rows: [["Decision", "Flights too expensive → shift dates by two days"]]},
  {t: "Sales pipeline", rows: [["Decision", "Lead not a fit → skip, move to next"]]},
  {t: "Debugging", rows: [["Decision", "Error is in config, not code → check env vars"]]}],
 helps: ["Long or uncertain tasks", "Changing conditions", "Several possible paths"],
 hurts: ["Over-planning simple tasks", "Plans never revised when results disagree", "Decisions without a stop condition"],
 oneliner: "Planning decomposes a goal into steps and decision-making chooses the next action from observed results, including re-planning, asking a human or stopping. It's what lets agents handle long, uncertain tasks, and it needs explicit stop conditions.",
 hook: "Exam prep: make a timetable, then change it after the mock test."
},
{
 id: "hitl-memory", emoji: "🙋", name: "Memory and human in the loop",
 lead: "Memory lets an agent remember what happened and what it learned (within a task and across sessions). Human in the loop means a person approves or corrects the agent at important points.",
 analogy: {emoji: "🧑‍💼", title: "a new personal assistant", paras: [
  "A good assistant remembers you take your tea without sugar and that your Monday meetings run long (memory).",
  "But before paying a big bill or sending an important email, they check with you first (human in the loop)."],
  punch: "Remember the details; check with the boss on big decisions."},
 why: {paras: ["Without memory the agent repeats questions and loses progress. Without human checkpoints a mistake can cost money or reputation."]},
 steps: ["Short-term memory: keep the steps of the current task in context.", "Long-term memory: store preferences and facts in a database.", "Mark risky actions (payments, emails, deletes).", "Pause and ask a human before those actions.", "Learn from corrections."],
 uses: [
  {t: "Shopping assistant", rows: [["Memory", "Your shoe size and favourite brands"], ["Human check", "Before placing the order"]]},
  {t: "Hiring agent", rows: [["Memory", "Job requirements and past shortlists"], ["Human check", "Before rejecting any candidate"]]},
  {t: "Email agent", rows: [["Memory", "Thread history"], ["Human check", "Before sending"]]}],
 helps: ["Repeated users or long tasks", "Irreversible or sensitive actions", "Building trust in a new agent"],
 hurts: ["Remembering private things users didn't expect", "Asking for approval on everything (people stop reading)", "Stale memories never updated"],
 oneliner: "Agents need short-term memory for the current task and long-term memory for preferences and facts across sessions, plus human-in-the-loop checkpoints before irreversible or sensitive actions. Together they make agents useful and trustworthy.",
 hook: "The new assistant: remembers your tea order, checks with you before paying bills."
}
];
