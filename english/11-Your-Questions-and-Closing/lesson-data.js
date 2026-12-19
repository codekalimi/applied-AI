EN_DATA.push({
n: "11",
big: "'Do you have any questions for me?' is part of the interview. Two genuine questions, asked naturally, and a warm closing line leave a strong last impression.",
lead: "The last five minutes matter: people remember endings. This lesson gives you natural ways to ask your questions (by interviewer type), follow up on their answers, and close the call. Course 13 covers what to ask; this lesson covers how to say it.",
why: "Thoughtful questions show real interest and seniority. A confident closing line ends the conversation on your terms instead of an awkward 'okay… bye'.",
an: {t: "Leaving a relative's house", s: "When you leave a relative's house, there's a familiar closing: 'Thank you for the lovely dinner, aunty. Next time you must come to our place.' It's warm, short and ends things smoothly. An interview closing works the same way."},
sections: [
 {id: "ask", nav: "Asking questions", part: "Phrase bank", h: "Asking your questions naturally",
  blocks: [{phrases: [
   {h: "Starting", items: ["Yes, I have a couple of questions, thanks.", "I'd love to know more about [the team / the role].", "I was curious about something you mentioned earlier: [topic]."]},
   {h: "To an engineer", items: ["What does a typical week look like for you on this team?", "What's the most interesting technical challenge the team is working on right now?", "How does the team decide what to build next?", "What do you enjoy most about working here?"]},
   {h: "To a hiring manager", items: ["What would success look like for this role in the first six months?", "What are the biggest challenges the team is facing right now?", "How do you support the growth of senior engineers on the team?", "Is there anything in my background you'd like me to clarify?"]},
   {h: "Following up on their answer", items: ["That's interesting. How did the team handle [that challenge]?", "That makes sense. Is that something this role would work on?", "Thanks, that's really helpful context."]}]},
   {fixes: [
    ["\"No questions, everything is clear.\"", "Ask at least one genuine question", "'No questions' can sound like low interest."],
    ["\"What is the salary?\" (to an engineer)", "Save pay questions for the recruiter (Lesson 12)", "Engineers usually don't know, and it's the wrong moment."],
    ["\"What does your company do?\"", "\"I read about [product]. How does your team contribute to it?\"", "Shows you prepared."]]}]},
 {id: "close", nav: "Closing", part: "Phrase bank", h: "Closing the interview",
  blocks: [{phrases: [
   {h: "Thanking", items: ["Thank you so much for your time. I really enjoyed the conversation.", "Thanks, this was a great discussion, especially the part about [topic].", "I appreciate you explaining [topic]. It gave me a clearer picture of the team."]},
   {h: "Showing interest", items: ["I'm even more excited about the role after talking to you.", "This sounds like exactly the kind of work I'm looking for."]},
   {h: "Next steps", items: ["What are the next steps in the process?", "When can I expect to hear back?", "Have a great rest of your day."]}]},
   {dialogue: [["Interviewer", "We're almost at time. Do you have any questions for me?"], ["You", "Yes, a couple, thanks. What's the most interesting technical challenge the team is working on right now?"], ["Interviewer", "(answers about scaling their data pipeline)"], ["You", "That's interesting. Is that something this role would work on?"], ["Interviewer", "Yes, definitely."], ["You", "Great. Thank you so much for your time. I really enjoyed the discussion, especially the part about the caching design. Have a great rest of your day."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Choose 2 questions for each interviewer type", "Write them down for your next interview."], ["Practise the closing line until automatic", "Thanks + something specific you enjoyed + good wishes."], ["Role-play the last five minutes", "Use the prompt below."]]},
   {prompt: "Act as an interviewer at the end of an interview. Say we're almost at time and ask if I have any questions. Answer my questions like a real engineer or hiring manager would (make up realistic details). Then let me close the conversation. Afterwards, give me feedback on whether my questions sounded genuine and natural, whether I followed up on your answers, and whether my closing was warm and confident."}]}
],
cards: [
 {id: "c-11-1", q: "Two good questions for an engineer and for a hiring manager?", a: "Engineer: 'What does a typical week look like?', 'What's the most interesting challenge right now?' Manager: 'What would success look like in six months?', 'What are the team's biggest challenges?'"},
 {id: "c-11-2", q: "How do you follow up on their answer?", a: "'That's interesting. How did the team handle that?' or 'Is that something this role would work on?'"},
 {id: "c-11-3", q: "A good closing line?", a: "'Thank you so much for your time. I really enjoyed the discussion, especially the part about X. Have a great rest of your day.'"}]
});
