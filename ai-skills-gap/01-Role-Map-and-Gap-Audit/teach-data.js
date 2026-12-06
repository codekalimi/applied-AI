window.TEACH = {
h1: "\"Why should we hire you for a senior AI role?\" Answer with a role, a depth area, and proof, not a list of courses.",
lead: "I'd teach this lesson as <b>a ladder from a strong backend engineer to an offer-ready senior AI engineer</b>. Each rung closes one gap that interviewers actually probe, and each rung leaves behind something you can show.",
memo: {h4: "The questions to memorize", html: "Which <b>role</b> am I targeting?<br>Where is my <b>depth</b>?<br>What <b>proof</b> can I show for it?", note: "Breadth gets you through the screen; depth and proof get the offer."},
meters: ["Offer readiness", "Effort so far"],
nextLabel: "Climb a rung →",
chips: [["BE", "Backend base"], ["API", "LLM APIs"], ["RAG", "RAG + evals"], ["SEC", "Security"], ["ARCH", "Decisions + cost"], ["PLAT", "Platform"], ["GPU", "Infra literacy"], ["SD", "AI system design"]],
ladder: [
 {name: "Backend engineer", add: ["BE"], q: 15, c: 5, complaint: "Strong systems skills, but no AI work on the resume.", why: "Recruiters filter on AI keywords and projects.", fix: "Keep the base; start adding AI on top.", cost: "None yet.", measure: "Count of AI items on your resume."},
 {name: "LLM API fluent", add: ["API"], q: 30, c: 15, complaint: "You can call models reliably: structured outputs, streaming, retries.", why: "Practical coding rounds test exactly this.", fix: "Lesson 02; build a small FastAPI LLM service.", cost: "One week.", measure: "Error rate and p95 latency of your service."},
 {name: "RAG + evals shipped", add: ["RAG"], q: 48, c: 32, complaint: "A deployed RAG project with measured quality.", why: "The single most asked-about project type.", fix: "Courses 4–5 plus Lesson 03; deploy it.", cost: "Two to three weeks.", measure: "Recall@k, faithfulness, cost per query."},
 {name: "Secure and multimodal", add: ["SEC"], q: 58, c: 42, complaint: "You can explain prompt injection defences and handle documents and voice.", why: "Security comes up in every senior design round.", fix: "Lessons 04–05.", cost: "One week.", measure: "Red-team cases passed."},
 {name: "Decisions + cost", add: ["ARCH"], q: 70, c: 52, complaint: "You can defend model choice and cost with numbers.", why: "Senior means trade-offs, not tools.", fix: "Lesson 06; write two decision records.", cost: "Four days.", measure: "A cost model per project."},
 {name: "Platform view", add: ["PLAT"], q: 78, c: 60, complaint: "You can design a gateway and governance for many teams.", why: "Staff and Architect loops ask for platforms.", fix: "Lesson 07.", cost: "Four days.", measure: "A reference architecture diagram."},
 {name: "Infra literacy", add: ["GPU"], q: 86, c: 72, complaint: "You can size GPUs and explain serving at scale.", why: "Even Applied roles get KV cache and batching questions.", fix: "Lessons 08–10 (go deep if targeting Infra).", cost: "One to three weeks.", measure: "A capacity plan you can explain."},
 {name: "Offer-ready", add: ["SD"], q: 95, c: 82, complaint: "Mock AI system design rounds feel routine.", why: "Where you land.", fix: "Ten timed mocks using the scripts in each lesson.", cost: "Two weeks of mocks.", measure: "Mock scores; onsite conversion."}
],
principles: {h2: "Five rules for closing gaps", items: [
 ["Pick the role first", "The same skill list ordered differently gives three different plans."],
 ["Depth beats breadth after the screen", "One area you can defend for 30 minutes wins the deep dive."],
 ["Every gap becomes proof", "Close it with something visible: code, a number, a write-up."],
 ["Your base is an asset", "Reliability, scale and on-call experience are rare among AI builders."],
 ["Interview with numbers", "Latency, cost, quality metrics and GPU counts make answers senior."]
]},
extra: [{id: "jd", nav: "Reading a JD", part: "Worked example: decoding a job description", h2: "Underline the verbs, map them to roles and lessons",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>"Build and ship LLM features end to end"</h4><p>Applied AI. Expect a practical LLM coding round and RAG or agent design. Lessons 02–05.</p></div><div class="card"><h4>"Define reference architectures and standards"</h4><p>Architect. Expect trade-off questions and governance. Lessons 06–07.</p></div><div class="card"><h4>"Optimise inference throughput and GPU utilisation"</h4><p>Infra. Expect GPU memory maths and serving design. Lessons 08–10.</p></div><div class="card good"><h4>"Work directly with customers to deploy AI"</h4><p>Forward Deployed. Applied skills plus communication; practise explaining trade-offs to non-engineers.</p></div></div>`}],
chooser: {h2: "Which role should you target first?", lead: "Tick what's true for you.", qs: [
 ["ship", "I enjoy shipping user-facing features fast", true], ["design", "I like writing design docs and reviewing other teams' designs", false], ["perf", "I enjoy profiling, performance and hardware", false], ["scale", "I've run large distributed systems in production", true], ["people", "I'm comfortable influencing many teams and leaders", false]],
 rec: a => { const c = [], w = [];
  if (a.ship) { c.push("Applied AI Engineer"); w.push("Most openings; fastest route to an offer with a deployed RAG + evals project."); }
  if (a.design && a.people) { c.push("AI Architect"); w.push("Lean on design docs and decision records; Lessons 06–07 are your core."); }
  if (a.perf) { c.push("AI Infrastructure"); w.push("Fewer candidates, high pay; Lessons 08–10 plus a measured serving benchmark."); }
  if (a.scale && !a.perf) w.push("Your scale experience transfers directly to AI platform work; mention it in every design round.");
  if (!c.length) { c.push("Applied AI Engineer"); w.push("Default starting point: the most roles and the shortest path from backend."); }
  return {chips: c, why: w}; }},
calc: {h2: "How long will the gaps take?", lead: "Rough planning: hours per day you give this course, beside DSA and system design.", fields: [
 {id: "h", label: "Hours per day on gap lessons", min: 1, max: 6, step: 0.5, value: 3},
 {id: "l", label: "Gap lessons left (of 10)", min: 1, max: 10, step: 1, value: 9},
 {id: "p", label: "Hours per lesson (read + build)", min: 4, max: 20, step: 1, value: 9},
 {id: "m", label: "Mock interviews planned", min: 0, max: 20, step: 1, value: 10}],
 compute: v => { const study = v.l * v.p, mocks = v.m * 2, total = study + mocks, days = Math.ceil(total / v.h);
  return {rows: [["Lessons (hours)", study / Math.max(total, 1), "", study + " h"], ["Mocks incl. review (hours)", mocks / Math.max(total, 1), "o", mocks + " h"]],
   msg: `About <b>${total} hours</b>, so roughly <b>${days} days</b> (${(days / 7).toFixed(1)} weeks) at ${v.h} h/day. Start applying once you're about halfway; interviews themselves teach you what to fix.`}; }},
debug: {h2: "When the job hunt stalls", rows: [
 ["No interview calls", "Resume reads as backend-only", "Put AI projects with numbers at the top; mirror the JD's verbs"],
 ["Fail the practical LLM round", "Never built with real APIs under time pressure", "Lesson 02 build; timed practice"],
 ["AI system design feels vague", "No framework, no numbers", "Use the framework in Lesson 07; add latency, cost and eval numbers"],
 ["Deep dive goes badly", "Breadth without depth", "Pick one area and go three levels deeper"],
 ["Down-levelled at offer", "No evidence of senior judgement", "Show decision records, trade-offs and incidents handled"],
 ["Infra interviews lost on GPU questions", "No hardware intuition", "Lesson 08 roofline and memory maths"]]},
roles: [
 {own: ["LLM features end to end", "Retrieval quality and evals", "Guardrails for one product"], ask: ["\"Walk me through a RAG system you shipped.\"", "\"How do you know it got better?\""], build: ["Deployed RAG + evals with a dashboard of numbers"], deep: "Lessons 02–05, Courses 4–5."},
 {own: ["Model and vendor choices", "Reference architectures", "Cost and governance"], ask: ["\"Build or buy for our support bot?\"", "\"How would you roll out LLMs across 20 teams?\""], build: ["Two decision records and a platform diagram"], deep: "Lessons 06–07."},
 {own: ["Training and serving clusters", "GPU utilisation and cost", "SLOs and autoscaling"], ask: ["\"How many GPUs for 50 requests per second?\"", "\"Why is our GPU utilisation 30%?\""], build: ["A vLLM benchmark and capacity plan"], deep: "Lessons 08–10."}
],
beyond: {h2: "What I'd add", items: [
 ["Track the market monthly", "Read 20 job descriptions a month; note recurring skills and update your audit."],
 ["Find two mock partners", "One AI engineer, one systems person. Swap mocks weekly."],
 ["Referrals beat applications", "A short message with a project link to an engineer at the company works better than cold applying."],
 ["Prepare the 'why AI now' story", "Two sentences connecting your backend past to the AI role."],
 ["Know your numbers", "Every project: scale, latency, quality metric, cost. Memorise them."]
]},
script: {h2: "45 minutes: \"Tell me about yourself and why this AI role.\" (the opening that frames the whole loop)", lead: "Not a design question, but it decides how every later round reads you.", tl: [
 ["0–2", "Headline", "\"Senior backend engineer who now builds production LLM systems.\" One line."],
 ["2–5", "Base", "Scale you've run: requests, data, teams, incidents."],
 ["5–10", "AI proof", "One project with numbers: what, why, metric moved, cost."],
 ["10–20", "Depth", "Invite the deep dive in your strongest area: retrieval, evals or serving."],
 ["20–35", "Judgement", "A trade-off you made and what you'd change."],
 ["35–45", "Fit", "Why this company's AI problems match what you've built; ask sharp questions."]],
 good: ["\"I measured it: recall@10 went from 0.71 to 0.86.\"", "\"LLM calls are unreliable remote calls; I design for that.\"", "\"Here's what I'd do differently.\"", "\"Cost per query was ₹0.40, and here's how I cut it.\"", "\"I chose X over Y because…\""],
 bad: ["Listing courses and certificates.", "Naming tools without outcomes.", "No numbers anywhere.", "Claiming expertise in all three roles.", "Hiding the backend background instead of using it."]},
homework: {h2: "This week: know your target", weeks: [
 ["Day 1 · Audit", "Fill the self-audit on the notes page honestly."],
 ["Day 2 · Market", "Read 15 job descriptions for your target role; tally the skills."],
 ["Day 3 · Plan", "Order the gap lessons for your role; put them in the career-plan page."],
 ["Day 4 · Story", "Write your two-minute intro with one project and three numbers."]],
 show: ["Audit scores and top three gaps.", "Skill tally from real job posts.", "A two-minute intro you can say without notes."],
 why: "Without a target role, preparation spreads thin and every interview feels like a different exam."},
drills: {h2: "Scenario questions", practise: ["Name the role.", "Name the depth area.", "Name the proof."], items: [
 ["A JD says 'optimise inference cost and latency at scale'.", "Infra-leaning. Prepare GPU memory maths, batching, autoscaling and a benchmark."],
 ["A JD says 'partner with product to ship GenAI features'.", "Applied AI. Prepare a deployed RAG or agent project with evals."],
 ["A JD says 'define the company's GenAI platform strategy'.", "Architect. Prepare decision records, a gateway design and governance."],
 ["Interviewer: 'You've only done backend.'", "Show the AI projects and frame backend skills as the reliability half of AI systems."],
 ["You have two weeks before an onsite.", "Drill the AI system design round with numbers; polish one project story."],
 ["You can't answer a GPU question in an Applied interview.", "Give the intuition (memory-bound decoding, KV cache) and say how you'd measure it."]]},
capstone: {h2: "Lesson 01 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Self-audit scores.</li><li>A tally of 15 job posts.</li><li>An ordered gap plan.</li><li>A two-minute intro.</li></ol></div><div class="card good"><h4>Next</h4><p>Start the gaps with <a href="../02-Python-and-LLM-API-Engineering/index.html">Lesson 02: Python and LLM API engineering</a>, the skill every practical round tests.</p></div></div>`}
};
