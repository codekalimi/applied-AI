EN_DATA.push({
n: "12",
big: "Recruiter calls and messages follow scripts. Prepare your 30-second pitch, your salary sentences and four message templates, and you'll sound clear and professional every time.",
lead: "Before and after the technical rounds there are recruiter calls, salary conversations and lots of writing: replies to recruiters, referral requests, thank-you notes and follow-ups. These are highly repetitive, so they're perfect for templates. This lesson gives you the spoken phrases and the written templates.",
why: "Recruiters decide whether you get into the process, and how you discuss salary can change an offer by lakhs. Clear, polite, specific messages also get more replies, especially referral requests.",
an: {t: "A wedding invitation card", s: "Every wedding card has the same structure: greeting, who's getting married, date and place, a warm request to attend. Nobody writes it from scratch; they start from a format and fill in the details. Professional messages work the same way."},
sections: [
 {id: "screen", nav: "Recruiter screen", part: "Phrase bank", h: "The recruiter screen call",
  blocks: [{phrases: [
   {h: "Your 30-second pitch", items: ["I'm a [senior software engineer] with experience in [area], currently at [company type].", "Most recently I've been [building / leading] [what], which [impact].", "I'm looking for a [role type] where I can [goal], which is why this role caught my attention."]},
   {h: "Why are you looking?", items: ["I've learned a lot in my current role, and I'm now looking for [bigger scale / AI-focused work / more ownership].", "I'm excited about [their area], and I want to work on it at your scale."]},
   {h: "Logistics", items: ["My notice period is [60 days], and it may be negotiable.", "I'm open to [Bengaluru / Hyderabad / remote].", "I'm available for interviews [on weekdays after 4 pm / anytime next week].", "Could you share how the interview process looks?"]}]}]},
 {id: "salary", nav: "Salary talk", part: "Phrase bank", h: "Salary conversations",
  lead: "General principle: delay giving a number early, research the band for the level (levels.fyi, peers), and negotiate politely with facts. Course 13 covers strategy; here are the sentences.",
  blocks: [{phrases: [
   {h: "When asked early for expectations", items: ["I'd like to learn more about the role and the level first. Could you share the budgeted range for this position?", "I'm flexible, and I'm sure we can find a number that works if it's the right fit.", "I'm looking for a competitive package for a [senior] role at this level. What range do you have in mind?"]},
   {h: "If you must give a number", items: ["Based on my research for this level and location, I'm looking at a total compensation in the range of [range].", "My expectation is around [range], depending on the overall package, including equity and bonus."]},
   {h: "Negotiating an offer", items: ["Thank you, I'm really excited about this offer.", "I'd like to discuss the compensation a little.", "I have another offer at [amount], and I'd prefer to join you. Is there flexibility on [the base / the equity / a joining bonus]?", "Could you help me understand how the equity vests?", "Is there any room to move closer to [number]?", "Could I have until [date] to decide?"]}]},
   {fixes: [
    ["\"Whatever you think is fine.\"", "\"Could you share the range for this level?\"", "Never give away your position."],
    ["\"My current CTC is very low, so please give a good hike.\"", "\"I'm looking for a package that matches the market for this level.\"", "Anchor on the role, not your current pay."],
    ["\"Please do the needful regarding the offer.\"", "\"Could you check whether there's flexibility on the base salary?\"", "Specific and polite."]]}]},
 {id: "writing", nav: "Writing templates", part: "Writing", h: "Message templates",
  lead: "Short, specific and polite wins. Replace the highlighted parts and keep each message to 4–6 sentences.",
  blocks: [{prompt: "Hi [Name],\n\nI hope you're doing well. I'm a senior software engineer working on [area, e.g. LLM applications and backend systems], and I'm very interested in the [role title] role at [company] (job ID [123]).\n\nIn my current role, I [one achievement with a number]. I've also built [relevant project] ([link]).\n\nWould you be open to referring me for this role? I've attached my resume and can send a short summary if that helps. Thanks a lot for considering it.\n\nBest regards,\n[Your name]", title: "Referral request (LinkedIn or email)"},
   {prompt: "Hi [Name],\n\nThanks for reaching out. The [role] at [company] sounds interesting, especially [specific part].\n\nI'm currently a senior engineer working on [area]. I'd be happy to have a conversation. I'm available [two or three time slots, with time zone].\n\nLooking forward to speaking with you.\n\nBest,\n[Your name]", title: "Reply to a recruiter"},
   {prompt: "Hi [Name],\n\nThank you for taking the time to interview me today. I really enjoyed our discussion about [specific topic], and it made me even more excited about the role.\n\nPlease let me know if you need anything else from me.\n\nBest regards,\n[Your name]", title: "Thank-you note after an interview"},
   {prompt: "Hi [Name],\n\nI hope you're well. I interviewed for the [role] position on [date], and I wanted to check if there's an update on the next steps.\n\nI'm still very interested in the role. Please let me know if you need anything from me.\n\nThanks,\n[Your name]", title: "Follow-up after no reply (about 1 week later)"},
   {fixes: [
    ["\"Respected Sir/Madam,\"", "\"Hi [Name],\"", "Use their name; tech companies are informal."],
    ["\"Kindly revert at the earliest.\"", "\"Looking forward to hearing from you.\"", "Natural and polite."],
    ["\"PFA my resume.\"", "\"I've attached my resume.\"", "Avoid abbreviations in first messages."],
    ["A 4-paragraph life story", "4–6 sentences with one strong achievement", "Busy people read short messages."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Write and say your 30-second pitch", "Record it; under 40 seconds?"], ["Practise the salary sentences out loud", "They feel uncomfortable at first; repetition fixes that."], ["Fill in the referral template for one real company", "From your target list."]]},
   {prompt: "Act as a recruiter from a large tech company calling me for a first screening for a senior engineer role. Ask about my background, why I'm looking, notice period, location and salary expectations. Push a little on salary expectations, like real recruiters do. At the end, give me feedback: was my pitch clear and short, did I handle the salary question well without giving away my position too early, and which phrases could sound more natural?"}]}
],
cards: [
 {id: "c-12-1", q: "How do you answer 'What are your salary expectations?' early in the process?", a: "'I'd like to learn more about the role and level first. Could you share the budgeted range for this position?'"},
 {id: "c-12-2", q: "A polite negotiation sentence?", a: "'I'm really excited about this offer. I have another offer at X and I'd prefer to join you. Is there flexibility on the base or equity?'"},
 {id: "c-12-3", q: "What makes a referral request work?", a: "Their name, the exact role and job ID, one strong achievement with a number, a clear ask, and 4–6 sentences total."}]
});
