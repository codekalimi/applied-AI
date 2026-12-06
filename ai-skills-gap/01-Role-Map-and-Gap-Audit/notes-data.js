window.NOTES = {
brand: "Lesson 01 · Role map",
footer: "Lesson 1 of the AI Skills Gap course, written for this site. It is not built from a recorded course. It maps what Applied AI Engineer, AI Architect and AI Infrastructure roles expect, shows what Courses 1–6 already cover, and points to the lessons that fill the rest.",
hero: {
 h1: "Three AI jobs share one foundation but are hired on different proof. Know which job you want, check what you already have, and close the gaps in order.",
 lead: "Courses 1–6 already teach <b>prompting, RAG, agents, MCP, multi-agent systems, evals, fine-tuning and inference basics</b>. Interviews for senior AI roles also test things none of them cover deeply: <b>production Python and LLM API engineering</b>, <b>vector search internals</b>, <b>LLM security</b>, <b>multimodal and voice</b>, <b>architecture and cost decisions</b>, <b>platform and governance</b>, <b>GPUs</b>, <b>distributed training</b> and <b>serving at scale</b>. This lesson maps the three roles, runs a self-audit, and turns the result into a plan.",
 three: "An Applied AI Engineer ships LLM features, an AI Architect decides how AI fits the whole company's systems, and an AI Infrastructure engineer keeps models trained and served cheaply and reliably on GPUs. All three need the LLM application basics from Courses 1–6; they differ in what they must go deep on. Score yourself honestly, fix the gaps that block your target role first, and turn every gap you close into proof: a project, a number, a write-up.",
 stations: [["roles", "Three roles", "What each one does"], ["loops", "Interview loops", "Which rounds test what"], ["covered", "Covered vs missing", "Courses 1–6 against the bar"], ["tshape", "T-shaped profile", "Backend depth + AI breadth"], ["audit", "Self-audit", "Score 15 skills", 1], ["signal", "Proof signals", "What makes a resume land"], ["plan", "How to study this", "A weekly rhythm", 1]]
},
sections: [
{id: "roles", nav: "Roles", part: "The three roles", h2: "Same building, different jobs: features, blueprints and the power plant",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Role</th><th>Day to day</th><th>Goes deep on</th><th>Judged by</th></tr></thead><tbody>
 <tr><td data-l="Role"><b>Applied AI Engineer</b></td><td data-l="Day to day">Builds LLM features: RAG, agents, tool calling, evals, prompt and context design, shipping to users.</td><td data-l="Goes deep on">LLM APIs, retrieval quality, evals, guardrails, latency and cost of one product.</td><td data-l="Judged by">Quality metrics that moved, features in production, speed of iteration.</td></tr>
 <tr><td data-l="Role"><b>AI Architect</b></td><td data-l="Day to day">Decides model, vendor, build or buy, reference architecture, data flows, security and compliance across many teams.</td><td data-l="Goes deep on">Trade-offs, cost models, platform design (gateways, eval platforms), governance, integration with existing systems.</td><td data-l="Judged by">Good decisions written down, platforms other teams adopt, risks avoided.</td></tr>
 <tr><td data-l="Role"><b>AI Infrastructure</b></td><td data-l="Day to day">Runs GPUs: training and fine-tuning clusters, inference servers, autoscaling, observability, capacity and cost.</td><td data-l="Goes deep on">GPU performance, distributed training, inference engines (vLLM, SGLang, TensorRT-LLM), Kubernetes.</td><td data-l="Judged by">Throughput per GPU, latency SLOs met, utilisation, cost per million tokens.</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: building a mall</h4><p>The Applied AI Engineer fits out the shops customers walk into. The Architect draws the blueprint so the shops, parking and fire exits work together. The Infra engineer runs the power plant and lifts so nothing goes dark on a sale day.</p></div>
 <div class="card"><h4>Titles vary</h4><p>"AI Engineer", "ML Engineer (GenAI)", "LLM Engineer", "Forward Deployed Engineer", "AI Platform Engineer" and "ML Infra" overlap. Read the job description's verbs: <i>build features</i>, <i>design platforms</i> or <i>run GPUs</i>.</p></div></div>`},
{id: "loops", nav: "Loops", part: "What interviews test", h2: "Each role has a different mix of rounds; coding and system design appear in all three",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Round</th><th>Applied AI</th><th>Architect</th><th>Infra</th></tr></thead><tbody>
 <tr><td data-l="Round"><b>Coding (DSA)</b></td><td data-l="Applied AI">Yes, medium level</td><td data-l="Architect">Sometimes lighter</td><td data-l="Infra">Yes, often systems-flavoured</td></tr>
 <tr><td data-l="Round"><b>Practical LLM coding</b></td><td data-l="Applied AI">Build a small RAG or agent, structured outputs, retries</td><td data-l="Architect">Rare</td><td data-l="Infra">Sometimes: write a batching server or profile a model</td></tr>
 <tr><td data-l="Round"><b>Classic system design</b></td><td data-l="Applied AI">Yes</td><td data-l="Architect">Yes, deeper</td><td data-l="Infra">Yes</td></tr>
 <tr><td data-l="Round"><b>AI system design</b></td><td data-l="Applied AI">Design a support bot or code assistant end to end</td><td data-l="Architect">Design a company-wide AI platform or gateway</td><td data-l="Infra">Design a serving or training platform for N GPUs</td></tr>
 <tr><td data-l="Round"><b>Domain deep dive</b></td><td data-l="Applied AI">Evals, retrieval quality, hallucinations</td><td data-l="Architect">Cost, security, compliance, build vs buy</td><td data-l="Infra">GPU memory, parallelism, KV cache, autoscaling</td></tr>
 <tr><td data-l="Round"><b>Behavioural</b></td><td data-l="Applied AI">Shipping under ambiguity</td><td data-l="Architect">Influence without authority, written decisions</td><td data-l="Infra">Incidents, on-call, reliability</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>The AI system design round is the new filter</h4><p>Senior AI loops now almost always include one. Interviewers want requirements, a sketch, then <b>evals, safety, latency, cost and failure modes</b> discussed with numbers. Courses 4 and 5 teach the RAG, agent and evals parts; Lessons 06, 07 and 10 here add cost, governance and serving at scale.</p></div>`},
{id: "covered", nav: "Covered", part: "What you already have, and what's missing", h2: "Courses 1–6 cover the application layer well; the gaps are around it",
 html: `<div class="two"><div>
 <div class="card good"><h4>Already covered by Courses 1–6</h4><ul class="clean"><li>Prompting, structured prompts, context engineering</li><li>RAG: chunking, hybrid search, reranking, agentic RAG, code RAG</li><li>Agents, ReAct, LangGraph, CrewAI, MCP, A2A, multi-agent design</li><li>Memory, long-running tasks, basic safety</li><li>Evals: error analysis, LLM judges, test sets, monitoring</li><li>Transformers, tokenisation, pretraining, LoRA, RLHF, DPO</li><li>Single-model inference: KV cache, batching, quantisation, deployment</li></ul></div>
 </div><div>
 <div class="card bad"><h4>Thin or missing, so this course adds them</h4><ul class="clean"><li><a href="../02-Python-and-LLM-API-Engineering/index.html">02</a> Async Python, structured outputs, streaming, retries, rate limits, caching</li><li><a href="../03-Vector-Search-Internals/index.html">03</a> HNSW, IVF, product quantisation, filtering, choosing a vector database</li><li><a href="../04-LLM-Security-and-Guardrails/index.html">04</a> Prompt injection, OWASP LLM Top 10, guardrails, PII</li><li><a href="../05-Multimodal-and-Voice-AI/index.html">05</a> Vision models, document AI, voice agents</li><li><a href="../06-Architecture-Decisions-and-Cost/index.html">06</a> Model selection, build vs buy, cost and TCO, decision records</li><li><a href="../07-Enterprise-AI-Platform-and-Governance/index.html">07</a> LLM gateway, multi-tenancy, DPDP and EU AI Act, design framework</li><li><a href="../08-GPU-Fundamentals/index.html">08</a> GPU memory hierarchy, roofline, FlashAttention, precisions</li><li><a href="../09-Distributed-Training/index.html">09</a> DDP, ZeRO and FSDP, tensor and pipeline parallelism</li><li><a href="../10-Serving-at-Scale-on-Kubernetes/index.html">10</a> vLLM on Kubernetes, autoscaling, disaggregation, capacity planning</li></ul></div>
 </div></div>`},
{id: "tshape", nav: "T-shape", part: "The profile that gets hired", h2: "Broad across the AI stack, deep in one or two places, with backend engineering as the base",
 html: `<div class="two"><div>
 <p>Senior AI hiring rarely wants a pure researcher or a pure prompt writer. It wants a <b>T-shaped engineer</b>: the horizontal bar is working knowledge of the whole stack (LLMs, retrieval, agents, evals, serving, security); the vertical bar is real depth where your target role lives.</p>
 <ul class="clean"><li><b>Applied AI:</b> deep in retrieval and evals.</li><li><b>Architect:</b> deep in trade-offs, cost and platforms.</li><li><b>Infra:</b> deep in GPUs and serving.</li></ul>
 </div><div>
 <div class="say"><h4>The backend engineer's edge</h4><p>Most AI demo builders have never run a system at scale. If you already know queues, caching, idempotency, databases, observability and on-call, you bring the half of AI engineering that demos skip. Say it in interviews: "LLM calls are slow, flaky, expensive remote calls, and I've spent years making those reliable."</p></div>
 <div class="analogy"><h4>Analogy: a thali</h4><p>A good thali has a bit of everything (breadth) and one dish the restaurant is famous for (depth). A plate of only one dish, or ten tasteless ones, doesn't bring people back.</p></div>
 </div></div>`},
{id: "audit", nav: "Self-audit", part: "Score yourself", h2: "Rate 15 skills from 0 to 3; see readiness for each role and your top gaps",
 lead: "0 = never touched, 1 = read about it, 2 = built something, 3 = could explain trade-offs in an interview. Your scores are saved in this browser only.",
 html: `<div data-w="audit"></div>`},
{id: "signal", nav: "Proof", part: "Turning skills into proof", h2: "A closed gap only counts once someone else can see it",
 html: `<div class="grid2"><div class="card"><h4>Deployed project with numbers</h4><p>"RAG over 40k documents, recall@10 0.71 → 0.86 with hybrid search, p95 1.8 s, ₹0.40 per query." Numbers beat feature lists.</p></div>
 <div class="card"><h4>A decision you can defend</h4><p>A one-page decision record: options, trade-offs, what you chose and why, what would change your mind. Architects are hired on these.</p></div>
 <div class="card"><h4>A benchmark you ran</h4><p>"vLLM vs llama.cpp on an L4: throughput, time to first token and cost per million tokens." Infra teams love measured numbers.</p></div>
 <div class="card"><h4>Writing</h4><p>A short blog post per project. It shows you can explain clearly, which is half of every senior interview.</p></div></div>
 <div class="card bad" style="margin-top:14px"><h4>What doesn't count much</h4><p>Certificates on their own, notebook-only demos, a list of 20 tools on the resume, or "built a chatbot with LangChain" without a metric.</p></div>`},
{id: "plan", nav: "Plan", part: "How to use this course", h2: "One gap lesson every two or three days, beside DSA and system design",
 html: `<div class="two"><div data-w="rhythm"></div>
 <div><div class="card"><h4>Order by target role</h4><ul class="clean"><li><b>Applied AI first:</b> 02 → 03 → 04 → 05 → 06, then skim 07–10.</li><li><b>Architect:</b> 06 → 07 → 04 → 03 → 10, then the rest.</li><li><b>Infra:</b> 08 → 09 → 10 → 02 → 06.</li></ul></div>
 <div class="card"><h4>Link to your plan</h4><p>The <a href="../../career-plan/index.html">career-plan page</a> tracks skills and projects daily. Each lesson here ends with a build that can become part of one of those three projects.</p></div></div></div>`}
],
widgets: {
 audit: {type: "custom", render: el => {
  el.classList.add("demo");
  const SK = [
   ["LLM APIs: structured outputs, streaming, tool calling", [3, 1, 1], "02"],
   ["Async Python, retries, rate limits, caching", [3, 1, 2], "02"],
   ["RAG quality: chunking, hybrid search, reranking", [3, 2, 1], "C4"],
   ["Vector index internals: HNSW, IVF, PQ, filters", [2, 2, 2], "03"],
   ["Agents, MCP, multi-agent orchestration", [3, 2, 0], "C2–C4"],
   ["Evals: error analysis, judges, test sets", [3, 2, 1], "C5"],
   ["LLM security: prompt injection, guardrails, PII", [2, 3, 1], "04"],
   ["Multimodal and voice", [2, 1, 1], "05"],
   ["Model selection, build vs buy, cost models", [2, 3, 2], "06"],
   ["Platform: gateway, multi-tenancy, governance", [1, 3, 2], "07"],
   ["GPU fundamentals: memory, roofline, precision", [1, 1, 3], "08"],
   ["Distributed training and fine-tuning at scale", [1, 1, 3], "09"],
   ["Serving at scale: vLLM, Kubernetes, autoscaling", [1, 2, 3], "10"],
   ["Backend and distributed systems", [2, 3, 3], "your base"],
   ["AI system design interview", [3, 3, 3], "06, 07, 10"]];
  const KEY = "skills-gap-audit-v1";
  let sc = {}; try { sc = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const LV = ["0 · never", "1 · read", "2 · built", "3 · can defend"];
  el.innerHTML = `<h4>Skills self-audit</h4><div id="aRows"></div><div class="ctx" id="aOut" style="margin-top:12px"></div><div class="answer" id="aGap"></div><div class="row" style="margin-top:8px"><button class="ghost" id="aReset">Reset scores</button></div>`;
  el.querySelector("#aRows").innerHTML = SK.map((s, i) => `<label class="field"><span>${s[0]}: <b id="av${i}"></b> <span class="small muted">(${s[2]})</span></span><input type="range" min="0" max="3" step="1" data-a="${i}" value="${sc[i] ?? (i === 13 ? 3 : 0)}"></label>`).join("");
  const draw = () => {
   const v = SK.map((s, i) => +el.querySelector(`[data-a="${i}"]`).value);
   v.forEach((x, i) => el.querySelector("#av" + i).textContent = LV[x]);
   const roles = ["Applied AI Engineer", "AI Architect", "AI Infrastructure"];
   const pct = roles.map((r, k) => { let num = 0, den = 0; SK.forEach((s, i) => { num += s[1][k] * v[i]; den += s[1][k] * 3; }); return Math.round(num / den * 100); });
   el.querySelector("#aOut").innerHTML = roles.map((r, k) => `<div class="ctxrow"><span>${r}</span><div class="t"><i class="${k === pct.indexOf(Math.max(...pct)) ? "o" : ""}" style="width:${pct[k]}%"></i></div><span class="v">${pct[k]}%</span></div>`).join("");
   const best = pct.indexOf(Math.max(...pct));
   const gaps = SK.map((s, i) => [s, s[1][best] * (3 - v[i])]).filter(g => g[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
   if (v.every((x, i) => i === 13 || x === 0)) { el.querySelector("#aGap").innerHTML = "Move the sliders to score yourself; your closest role and biggest gaps will appear here."; } else el.querySelector("#aGap").innerHTML = gaps.length ? `Closest role: <b>${roles[best]}</b>. Biggest gaps for it: ${gaps.map(g => `<b>${g[0][0]}</b> (lesson ${g[0][2]})`).join("; ")}.` : `You scored yourself 3 everywhere that matters for ${roles[best]}. Go and prove it with a project.`;
   const o = {}; v.forEach((x, i) => o[i] = x); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw));
  el.querySelector("#aReset").addEventListener("click", () => { el.querySelectorAll("input").forEach((x, i) => x.value = i === 13 ? 3 : 0); draw(); });
  draw(); }},
 rhythm: {type: "steps", title: "A two-to-three-day loop per gap lesson", items: [
  ["Read", "<p>Lesson notes and concepts page (about 2 hours). Use the widgets; don't just read.</p>"],
  ["Explain", "<p>Answer the interview cards out loud. If you can't say it simply, re-read that part.</p>"],
  ["Build", "<p>Do the lesson's build task (3–6 hours). Small, but real code and real numbers.</p>"],
  ["Write", "<p>Ten lines in your notes: what you built, one number, one surprise. These become resume bullets and blog posts.</p>"],
  ["Drill", "<p>Run the 45-minute interview script from the \"How I'd teach it\" page with a friend or a timer.</p>"]]}
},
oneline: "Applied AI Engineers ship LLM features, AI Architects make cross-team AI decisions and platforms, and AI Infrastructure engineers run GPUs for training and serving. All need the application basics from Courses 1–6, then depth in their own area; score yourself, close the gaps that block your target role first, and turn each one into visible proof.",
qa: [
 ["What's the difference between an Applied AI Engineer, an AI Architect and an AI Infra engineer?", "Applied AI ships LLM features; Architects decide models, platforms, cost and governance across teams; Infra runs GPUs for training and serving.", ""],
 ["Which interview round is new in AI loops?", "AI system design: design an LLM product or platform end to end, with evals, safety, latency, cost and failure modes.", ""],
 ["What does a T-shaped AI engineer look like?", "Working knowledge across the AI stack plus real depth in the area the target role needs.", ""],
 ["Why do backend engineers have an edge in AI engineering?", "LLM calls are slow, flaky, costly remote calls; backend skills (caching, retries, queues, observability) make them reliable.", ""],
 ["What counts as strong proof on a resume?", "A deployed project with numbers, a defended decision record, a measured benchmark, and a short write-up.", ""],
 ["What's missing from typical LLM courses for senior roles?", "Production API engineering, vector index internals, security, multimodal, cost and architecture decisions, governance, GPUs, distributed training and serving at scale.", ""],
 ["How would you order study for an Infra role?", "GPU fundamentals, distributed training, serving at scale, then API engineering and cost.", ""],
 ["What does an AI Architect get judged on?", "Well-reasoned written decisions, platforms other teams adopt, and risks avoided.", ""]
],
gloss: [
 ["Applied AI Engineer", "Builds and ships LLM-powered product features."],
 ["AI Architect", "Designs how AI fits a company's systems: models, platforms, cost, security."],
 ["AI Infrastructure", "Runs the GPU systems that train and serve models."],
 ["AI system design", "An interview round to design an LLM product or platform end to end."],
 ["T-shaped", "Broad knowledge across a field plus depth in one area."],
 ["Decision record", "A short document recording a technical choice, the options and the reasons."],
 ["Forward Deployed Engineer", "An engineer who builds AI solutions on site with customers."],
 ["SLO", "Service level objective: a target like p95 latency under 2 seconds."]
]
};
