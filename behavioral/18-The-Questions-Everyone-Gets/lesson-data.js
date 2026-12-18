BH_DATA.push({
n: "18",
big: "The 'easy' questions set the tone: a crisp 90-second introduction, a positive reason for moving, a specific 'why us', an honest weakness, and sharp questions at the end.",
lead: "Some questions come up in nearly every loop, often in the first five minutes, when first impressions form. They're predictable, so there's no excuse to improvise. Draft each one below (saved privately), then rehearse.",
why: "'Tell me about yourself' frames how the interviewer hears everything after it. 'Why are you leaving?' and 'Why us?' test motivation and maturity. And your questions at the end are often the last thing they remember.",
an: {t: "The first two minutes of a rishta meeting", s: "In a family meeting for a marriage proposal, everyone forms impressions in the first few minutes: how you introduce yourself, why you're interested, what you ask. People prepare for it, not with a script, but with a clear sense of what to say about themselves. Interviews are the same; the opening and closing questions deserve preparation."},
common: [
 {q: "Tell me about yourself.", probes: ["What are you looking for in your next role?", "Why that move from your earlier field?", "What's the project you're proudest of?"]},
 {q: "Why are you looking to leave your current role?", probes: ["What would make you stay?", "What hasn't worked for you there?"]},
 {q: "Why do you want to work here?", probes: ["What do you know about our AI products?", "Which team would you want to join?"]},
 {q: "Why AI, and why now?", probes: ["What's the most interesting AI problem you've worked on?", "Where do you think AI is overhyped?"]},
 {q: "What's your biggest weakness?", probes: ["What are you doing about it?", "Give an example where it hurt you."]},
 {q: "Where do you see yourself in five years?", probes: ["Manager or individual contributor track?", "How does this role help?"]},
 {q: "What's your greatest strength? Give an example.", probes: ["How do your colleagues describe you?", "When has that strength caused problems?"]}],
sections: [
 {id: "tmay", nav: "Tell me about yourself", part: "The opener", h: "'Tell me about yourself' in about 90 seconds",
  two: [[{steps: [["Present (20 s)", "Your current role, scope and the kind of problems you solve."], ["Past (40 s)", "The 2–3 experiences that led here, each with one highlight and a number."], ["Bridge (15 s)", "What you bring that's unusual (e.g. production + modelling, a domain)."], ["Future (15 s)", "Why this role is the logical next step."]]},
         {callout: {cls: "warn", t: "Avoid", s: "Reading your CV chronologically from college; personal life details; more than two minutes; ending without a link to this role."}}],
        [{say: "I'm a senior ML engineer at a fintech, where I lead production ML for fraud and payments: models that score about two million transactions a day. I started in backend and data engineering, which is why I care so much about latency and reliability; for example, I cut our fraud-scoring latency from 180 to 40 milliseconds. For the last year I've led our LLM support assistant, from building the evaluation set to production guardrails; it now resolves about a quarter of common tickets. What I bring is that combination: I can build the model and run it in production. I'm looking for an Applied AI role where I can do that at bigger scale, which is why this team's work on AI agents for merchants interests me."}]]},
 {id: "leaving", nav: "Why leaving / why us", part: "Motivation", h: "'Why are you leaving?' and 'Why us?'",
  blocks: [{table: {cols: ["Question", "Strong shape", "Avoid"], rows: [
   ["Why are you leaving?", "Toward, not away: the scope, problems or growth you want next, which this role offers", "Complaining about your manager, pay or company; anything that sounds like escaping"],
   ["Why us?", "2–3 specific reasons: their product/problem, their AI work, the team or a public talk/blog you read, tied to your experience", "'Great brand', 'good culture', anything you could say about any company"],
   ["Why AI / why now?", "A concrete trigger and proof you've applied it (Lesson 17)", "'AI is the future', 'it's exciting'"]]}},
   {say: "I've enjoyed my current role a lot, especially taking models to production. What I'm looking for now is larger scale and more agent-style AI work, where reliability and evaluation are the hard problems. Your team is building exactly that for merchants, and I read your engineering blog on evaluating support agents; the approach to offline replays is close to what I built, and I'd like to work on it at your scale."}]},
 {id: "weakness", nav: "Weakness / strength", part: "Self-awareness", h: "Strengths and weaknesses",
  two: [[{steps: [["Pick a real weakness", "Relevant but not disqualifying for the role (e.g. delegating, saying no early, public speaking)."], ["Show impact", "One time it cost something."], ["Show the work", "What you're doing about it, specifically."], ["Show progress", "Evidence it's improving."]]}],
        [{say: "I tend to hold on to hard technical problems myself instead of delegating them. On our assistant launch, I took the evaluation work alone and became the bottleneck for a week. Since then I break big problems into pieces in the planning doc and hand at least one hard piece to someone else, with a review instead of doing it myself. Last quarter that's how a junior engineer ended up owning our retrieval tests."}]]},
 {id: "ask", nav: "Your questions", part: "The close", h: "Questions to ask them",
  blocks: [{table: {cols: ["To", "Good questions"], rows: [
   ["Engineer / peer", "What does a typical week look like? How do you evaluate AI features before launch? What's the hardest technical problem the team has right now?"],
   ["Hiring manager", "What would success look like in the first 6 months? What's the biggest challenge facing the team? How do you decide between building and buying AI components?"],
   ["Senior leader", "Where is AI heading in your product over the next two years? How do you balance speed with AI safety and trust?"],
   ["Anyone", "What surprised you most when you joined? What do the best people on this team do differently?"]]}},
   {callout: {t: "Avoid", s: "Questions answered on their website, salary/leave in technical rounds (save for the recruiter), or 'no questions'."}}]},
 {id: "draft", nav: "Draft yours", part: "Your drafts", h: "Draft your answers (private)",
  lead: "🔒 Saved only in this browser. Write bullet points, not scripts.",
  blocks: [{prompts: [
   {id: "q-tmay", q: "Tell me about yourself: present, past (2–3 highlights with numbers), bridge, future.", hint: "Aim for 90 seconds out loud."},
   {id: "q-leave", q: "Why are you leaving? (toward, not away)", hint: "What you want next that this role offers."},
   {id: "q-why", q: "Why this company? (fill in per company)", hint: "Their product, their AI work, something you read, tied to your experience."},
   {id: "q-weak", q: "Your real weakness, its impact, what you're doing, evidence of progress.", hint: "Relevant but not disqualifying."},
   {id: "q-strength", q: "Your greatest strength with one example.", hint: "Pick something the role needs."},
   {id: "q-ask", q: "Five questions you'll ask, by interviewer type.", hint: "Engineer, manager, leader."}]}]}
],
cards: [
 {id: "c-18-1", q: "Structure for 'Tell me about yourself'?", a: "Present (role, scope) → past (2–3 highlights with numbers) → bridge (what's unusual about you) → future (why this role), about 90 seconds."},
 {id: "c-18-2", q: "How should you answer 'Why are you leaving?'", a: "Toward, not away: the scope or problems you want next that this role offers; never complain about your current employer."},
 {id: "c-18-3", q: "What makes a 'why us' answer strong?", a: "2–3 specific reasons about their product, AI work or team (something you read or used), tied to your experience."},
 {id: "c-18-4", q: "Four steps of a good weakness answer?", a: "A real relevant weakness, a time it cost something, what you're doing about it, evidence it's improving."}]
});
