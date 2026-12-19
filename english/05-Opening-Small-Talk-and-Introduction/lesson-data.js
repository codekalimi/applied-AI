EN_DATA.push({
n: "05",
big: "The first two minutes set the tone. Have your greeting, two lines of small talk and a 90-second introduction ready, so you start relaxed instead of searching for words.",
lead: "Every interview opens the same way: hello, a little small talk, then 'Tell me about yourself' or 'Walk me through your background'. Because it's predictable, it's the easiest part to prepare completely. A smooth start calms your nerves and gives a strong first impression.",
why: "First impressions colour everything after. A confident, well-structured introduction makes the interviewer expect a strong candidate, and makes you feel like one.",
an: {t: "Greeting guests at a family function", s: "At a family function you've greeted guests a hundred times: 'Namaste uncle, please come, have you eaten?' You don't think about the words; they're ready. The interview opening can feel just as automatic once you've said it out loud twenty times."},
sections: [
 {id: "greet", nav: "Greeting and small talk", part: "Phrase bank", h: "Greeting and small talk",
  blocks: [{phrases: [
   {h: "Greeting", items: ["Hi [name], nice to meet you. Thanks for taking the time.", "Hi, good morning. Yes, I can hear you clearly. Can you hear me okay?", "Thanks for having me. I'm looking forward to it."]},
   {h: "Answering 'How are you?'", items: ["I'm doing well, thanks. How about you?", "Good, thank you. A little excited, to be honest!", "Doing well, thanks. How's your day going so far?"]},
   {h: "Small talk (keep it short)", items: ["It's [evening] here in [city], so it's the end of my workday.", "Where are you based? … Oh nice, how's the weather there?", "I've been reading about [company product]; it's been interesting to learn about."]},
   {h: "Moving to the interview", items: ["Sure, happy to start whenever you're ready.", "Sounds good. Should I start with a quick introduction?"]}]},
   {dialogue: [["Interviewer", "Hi, can you hear me okay?"], ["You", "Yes, I can hear you clearly. Hi, nice to meet you, and thanks for taking the time."], ["Interviewer", "Of course. How's your day going?"], ["You", "Good, thanks. It's evening here in Bengaluru, so I've wrapped up work for the day. How about you?"], ["Interviewer", "Pretty good. Shall we get started?"], ["You", "Sure, happy to start whenever you're ready."]]}]},
 {id: "intro", nav: "Tell me about yourself", part: "Phrase bank", h: "'Tell me about yourself' in about 90 seconds",
  lead: "Use the present → past → bridge → future structure from Course 13, Lesson 18. Here are the sentence frames for each part.",
  blocks: [{phrases: [
   {h: "Present (where you are now)", items: ["I'm a [senior software engineer] at [company type], where I work on [area].", "Right now I lead [what] for [scale or users].", "My day-to-day is mostly [building / designing / leading] [what]."]},
   {h: "Past (2–3 highlights)", items: ["Before that, I worked on [area], where I [achievement with a number].", "One project I'm proud of is [project]: we [result].", "I started my career in [field], which is where I learned [skill]."]},
   {h: "Bridge (what's special about you)", items: ["What I bring is a mix of [skill A] and [skill B].", "That background means I think a lot about [reliability / cost / users]."]},
   {h: "Future (why this role)", items: ["I'm now looking for a role where I can [goal], which is why this position interested me.", "I'd love to work on [their area] at your scale."]}]},
   {fixes: [
    ["\"So, myself Rahul, I passed out in 2016 and from then I am working in IT field.\"", "\"I'm Rahul. I graduated in 2016 and I've been working as a software engineer since then.\"", "Lesson 03 fixes plus a clear subject and verb."],
    ["Reading your CV from college onwards", "Start with your current role and scope", "Interviewers care most about what you do now."],
    ["\"That's all about me.\"", "\"That's a quick summary. Happy to go deeper into any of it.\"", "A confident, natural close that invites questions."]]}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Write your introduction as bullet points, not sentences", "One line each for present, past (2 highlights), bridge, future."], ["Say it out loud 5 times", "Use the frames above; let the exact words change a little each time."], ["Record the fifth one", "Check: under 2 minutes? Started with your current role? Ended with why this role?"], ["Do it daily for a week", "By day 7 it will feel natural."]]},
   {prompt: "Act as an interviewer starting a video interview for a senior software engineer role. Start with a short greeting and a little small talk, then ask me to tell you about myself. After my introduction, give me feedback on: structure (present, past, bridge, future), length (should be about 90 seconds), and any phrases that sounded unnatural. Then let me try again. Keep your turns short."}]}
],
cards: [
 {id: "c-05-1", q: "How do you answer 'How are you?' naturally?", a: "'I'm doing well, thanks. How about you?' Short, positive, and returning the question."},
 {id: "c-05-2", q: "Four parts of 'Tell me about yourself' with a frame for each?", a: "Present: 'I'm a … where I work on …'; Past: 'Before that, I … (with a number)'; Bridge: 'What I bring is a mix of …'; Future: 'I'm now looking for a role where I can …'."},
 {id: "c-05-3", q: "A natural way to end your introduction?", a: "'That's a quick summary. Happy to go deeper into any of it.' (not 'That's all about me')."}]
});
