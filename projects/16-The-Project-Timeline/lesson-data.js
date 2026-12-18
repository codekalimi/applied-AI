PJ_DATA.push({
n: "16",
big: "Don't wait for four finished projects to apply. Reach two minimum showable versions, start applying, and keep deepening while interviews run.",
lead: "At 8–10 hours a week alongside the coding plan, four full projects take roughly six months. You don't need all of them before applying. This lesson gives an order that front-loads the most widely useful projects, minimum showable versions every three weeks, and a weekly rhythm that fits around a job and the coding practice.",
why: "Long plans fail when nothing is finished for months. MSVs give you something presentable early, keep motivation up, and let you start interviewing while the deeper milestones continue.",
an: {t: "Building a house you can move into early", s: "Many Indian families build the ground floor, move in, and add the first floor later. They don't wait years for the whole building. Your portfolio works the same way: make each project livable (the MSV) first, start applying, then add floors."},
sections: [
 {id: "order", nav: "Order", part: "Plan", h: "The recommended order",
  blocks: [{table: {cols: ["Order", "Project", "Why this position"], rows: [
   ["1", "P1 RAG assistant", "Most widely relevant (Google, Microsoft, Atlassian, Databricks, Snowflake); builds eval habits used everywhere"],
   ["2", "P3 Streaming pipeline", "Covers the data-platform half of your list (Confluent, Databricks, Snowflake, Rubrik) and a big gap most AI candidates have"],
   ["3", "P2 LLM gateway (+ GPU add-on)", "Stripe, NVIDIA, platform roles; P1 and P3 then route model calls through it"],
   ["4", "P4 Agentic copilot", "Your differentiator; best built once eval and reliability habits are solid"]]}},
   {callout: {t: "Adjust to your interview pipeline", s: "If a Confluent or Databricks interview is scheduled first, swap P3 to first place. If Stripe comes first, bring P2 forward. The order serves the interviews, not the other way round."}}]},
 {id: "schedule", nav: "Week by week", part: "Plan", h: "A 24-week schedule at 8–10 hours a week",
  blocks: [{table: {cols: ["Weeks", "Projects", "Milestone target", "Applications"], rows: [
   ["1–3", "P1", "M1–M4 (MSV) + README", "Update resume; tailor for 2–3 companies"],
   ["4–6", "P3", "M1–M4 (MSV) + README", "Start applying with P1 + P3 MSVs"],
   ["7–9", "P1", "M5–M8 (indexing, error analysis, judge + CI, guardrails)", "First interviews: use the pitch and numbers"],
   ["10–12", "P3", "M5–M8 (feature store, scoring, explanations, replay)", "Interviews continue; add drills to your story bank"],
   ["13–15", "P2", "M1–M5 (MSV + idempotency)", "Lead with P2 for Stripe-type interviews"],
   ["16–18", "P2 + add-on", "M6–M10 + GPU benchmark", "NVIDIA-type interviews"],
   ["19–22", "P4", "M1–M7", "Differentiator in final rounds"],
   ["23–24", "All", "M9–M10 docs, demos and blog posts; polish READMEs", "Offers and negotiation (Course 13, Lesson 21)"]]}}]},
 {id: "week", nav: "Weekly rhythm", part: "Habit", h: "A weekly rhythm that fits around work",
  two: [[{steps: [["Weekday evenings (3–4 × 1 hour)", "One milestone chunk each evening in the project's Claude session; commit and note what you learned."], ["Weekend block (4–5 hours)", "Finish the milestone: tests, measurement, update README and docs."], ["Every milestone", "One measured number into the README; one line in decisions.md or failures.md."], ["Every 3 weeks", "MSV or milestone set done; a LinkedIn post; update your resume bullet."]]}],
        [{callout: {t: "With the coding plan running", s: "The 10-week coding plan (Course 12) takes about 60–90 minutes a day. Keep coding practice daily and projects at 8–10 hours a week; total about 18–20 hours. If a week is heavy at work, protect the coding plan's review and do fewer project hours, not the other way round."}},
         {callout: {cls: "warn", t: "Avoid burnout", s: "Take one full day off each week. A steady six months beats an intense six weeks followed by a crash."}}]]},
 {id: "start", nav: "Start today", part: "First step", h: "How to start P1 today",
  blocks: [{code: "cd ~/Desktop/Projects/production-rag-assistant\ngit add . && git commit -m \"Project brief, working rules and doc templates\"\nclaude\n# first message: Read CLAUDE.md. Let's plan milestone 1.", title: "Terminal"}]}
],
cards: [
 {id: "c-16-1", q: "What's the recommended project order, and why that order?", a: "P1 RAG (broadest relevance), P3 streaming (data-platform companies), P2 gateway + GPU add-on (Stripe, NVIDIA, platform), P4 agent (differentiator); adjust to your interview schedule."},
 {id: "c-16-2", q: "When should you start applying?", a: "Once P1 and P3 reach their minimum showable versions (about week 6), then keep deepening while interviewing."},
 {id: "c-16-3", q: "How many hours a week, and how split?", a: "8–10 project hours (3–4 weekday hours + a 4–5 hour weekend block) alongside ~60–90 minutes of daily coding practice, with one day off."}]
});
