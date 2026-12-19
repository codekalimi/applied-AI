EN_DATA.push({
n: "03",
big: "Indian English is a real, valid English. For global interviews, adjust only the handful of phrases that make listeners pause to decode them.",
lead: "Some phrasings that are completely normal in Indian offices sound unusual, or mean something different, to interviewers from other countries. None of them are 'wrong' in India. But each one makes a global listener pause for half a second, and in a 45-minute interview those pauses add up. Here are the most common ones, what to say instead, and why.",
why: "These are small, easy fixes with a big effect: your English instantly sounds more natural to international interviewers, and you avoid the rare phrase that genuinely confuses (like 'passed out', which means 'fainted' in the US and UK).",
an: {t: "Switching from Hindi to English with a visitor", s: "At home you might say 'Wo kal aayega na?', but with a visitor from another state you'd switch to a version everyone understands. You're not changing who you are; you're making yourself easy to follow for this listener. Same here: keep your style, adjust the few phrases a global interviewer won't decode instantly."},
sections: [
 {id: "intro", nav: "Introducing yourself", part: "Fixes", h: "Introducing yourself and your experience",
  blocks: [{fixes: [
   ["\"Myself Rahul.\"", "\"I'm Rahul.\" / \"My name is Rahul.\"", "'Myself' isn't used as a subject in global English."],
   ["\"I am having 8 years of experience.\"", "\"I have 8 years of experience.\"", "'Have' (possession) isn't used in the -ing form."],
   ["\"I am working here since 3 years.\"", "\"I've been working here for 3 years.\" / \"since 2023\"", "'For' + a duration; 'since' + a starting point."],
   ["\"I did my graduation from IIT.\"", "\"I graduated from IIT.\" / \"I studied at IIT.\"", "More natural, shorter."],
   ["\"I passed out in 2016.\"", "\"I graduated in 2016.\"", "'Passed out' means 'fainted' outside South Asia."],
   ["\"Currently I am handling a team of 5 members.\"", "\"I currently lead a team of five engineers.\"", "'Lead' is the usual verb; 'members' is vague."]]}]},
 {id: "work", nav: "Talking about work", part: "Fixes", h: "Talking about work and projects",
  blocks: [{fixes: [
   ["\"We have done this project last year.\"", "\"We built this project last year.\"", "Finished past events with a time ('last year') use the simple past."],
   ["\"I have a doubt.\"", "\"I have a question.\"", "'Doubt' means suspicion or disbelief outside South Asia."],
   ["\"Let's discuss about the design.\"", "\"Let's discuss the design.\"", "'Discuss' doesn't take 'about'."],
   ["\"Can you explain me the requirement?\"", "\"Can you explain the requirement to me?\"", "'Explain something to someone'."],
   ["\"We had to cope up with the load.\"", "\"We had to cope with the load.\" / \"handle the load\"", "'Cope with', no 'up'."],
   ["\"The updation of records…\"", "\"Updating records…\" / \"The update to records…\"", "'Updation' isn't used outside India."],
   ["\"Do the needful.\"", "Say the exact action: \"Please update the config.\"", "Vague outside India; specific is clearer everywhere."],
   ["\"I will revert back to you.\"", "\"I'll get back to you.\" / \"I'll reply by Friday.\"", "'Revert' means 'go back to a previous state' in global English."],
   ["\"Can we prepone the meeting?\"", "\"Can we move the meeting earlier?\" / \"bring it forward\"", "'Prepone' isn't widely known outside India."]]}]},
 {id: "small", nav: "Small words", part: "Fixes", h: "Small words that change how you sound",
  blocks: [{fixes: [
   ["\"It's O(n), isn't it?\"", "\"It's O(n), right?\"", "'Isn't it' doesn't fit every sentence; 'right?' always works."],
   ["\"Please find the same attached.\"", "\"I've attached it.\" / \"Please find it attached.\"", "'The same' as a pronoun sounds very formal."],
   ["\"I will do it today itself.\" / \"I only wrote that code.\"", "\"I'll do it today.\" / \"I wrote that code myself.\"", "'Itself' and 'only' for emphasis can change meaning ('only' = nothing else)."],
   ["\"I worked on project where we built API.\"", "\"I worked on a project where we built an API.\"", "Articles (a, an, the) are the most common small gap; listeners notice them but understand. Practise them in your prepared phrases."],
   ["\"We have 10 lakh users.\"", "\"We have one million users.\"", "Global listeners don't convert lakh and crore; use thousand, million, billion."],
   ["\"Out of station next week.\"", "\"I'm travelling next week.\" / \"out of town\"", "More widely understood."]]},
   {table: {cols: ["Indian number", "Say in global English"], rows: [["1 lakh", "100 thousand"], ["10 lakh", "1 million"], ["1 crore", "10 million"], ["10 crore", "100 million"], ["₹1.2 crore (salary)", "12 million rupees (about 140 thousand US dollars; check the current rate)"]]}}]},
 {id: "drill", nav: "Speaking drill", part: "Practise", h: "Speaking drill and Claude practice",
  blocks: [{steps: [["Read each 'Say' column aloud 3 times", "Your mouth needs to get used to the new versions."], ["Record your introduction", "60 seconds about your experience; check it against this lesson's first table."], ["Pick your top 5 habits", "The ones you noticed in your own recording."], ["Practise only those 5 this week", "Then the next 5."]]},
   {prompt: "I'm an Indian software engineer preparing for interviews with global tech companies. Act as an interviewer and ask me about my background, experience and projects. After each of my answers, point out any phrasing that would sound unusual or unclear to an international listener (for example 'I am having 7 years', 'since 3 years', 'revert', 'do the needful', 'passed out', lakh/crore numbers), and give me the natural version. Be encouraging and brief."}]}
],
cards: [
 {id: "c-03-1", q: "Natural versions of: 'I am having 7 years', 'since 3 years', 'passed out in 2016'?", a: "'I have 7 years of experience', 'for 3 years' (or 'since 2023'), 'I graduated in 2016'."},
 {id: "c-03-2", q: "Natural versions of: 'I have a doubt', 'revert back', 'do the needful', 'prepone'?", a: "'I have a question', 'I'll get back to you', the specific action ('please update the config'), 'move it earlier / bring it forward'."},
 {id: "c-03-3", q: "How do you say 10 lakh users and 1 crore in global English?", a: "One million users; ten million."}]
});
