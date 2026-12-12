(window.BANKS = window.BANKS || []).push({
n: "01", dir: "01-Interview-Map-and-Project-Deep-Dive", title: "Interview Map and Project Deep Dive",
h1: "Know the loop before you prepare for it",
lead: "AI Engineer, Applied AI and AI Architect interviews in 2026 share one pattern: fewer definitions, more broken systems. This lesson maps what different kinds of companies ask, how answers are scored, and the project deep-dive that opens almost every loop.",
tests: [
 "Can you reason about a system you don't control (the model), not just recite terms?",
 "Do you separate retrieval problems from generation problems, and measure before you tweak?",
 "Do you raise cost, latency, permissions, versioning and rollback before being asked?",
 "Did <i>you</i> build the project on your resume, and do you know its numbers?"
],
pattern: [
 ["Clarify", "Users, scale, latency target, data sensitivity, what “good” means. Two or three questions, not ten."],
 ["Frame", "Name the metric you'd move and how you'd measure it."],
 ["Mechanism", "Explain how it works or why it broke, one level deeper than a definition."],
 ["Measure", "Say how you'd prove the fix: an eval set, an A/B test, a dashboard."],
 ["Stress-test", "Failure modes, cost at scale, security, what happens when a dependency is down."],
 ["Decide", "Commit to one option and name the trade-off you're accepting."]
],
numbers: [
 ["Typical loop", "Recruiter → coding screen → take-home or live build → AI system design → AI/ML depth → project deep dive → behavioural"],
 ["Onsite length", "4–6 hours with 4–6 interviewers (OpenAI's public guide); about five 1-hour sessions (reported for Anthropic)"],
 ["Design round", "45–60 minutes; spend ~5 clarifying, ~10 high level, ~25 deep dives, ~5 trade-offs"],
 ["Concept answer", "30 seconds headline, then 1–2 minutes of depth unless they stop you"],
 ["Your project pitch", "2 minutes: problem, users, scale, architecture, your part, one number that moved"]
],
where: [
 ["Frontier labs", "OpenAI, Anthropic, Google DeepMind: system design (chat service, serving stack, eval pipeline), ML depth (KV cache, RLHF), project presentation. AI tools usually not allowed in live rounds."],
 ["Big tech", "Meta added an AI-enabled coding round in 2025 and keeps an ML design round. Microsoft lists include function calling / MCP and extending Copilot with company data."],
 ["AI-native startups", "Databricks, Perplexity, Sierra, Glean, Harvey: take-home that builds an agent or RAG app with an eval section, then you defend the architecture."],
 ["Forward deployed / applied AI", "Anthropic, OpenAI, Google Cloud FDE roles: customer scenarios, enterprise integration, security and audit questions, 4+ years customer-facing."],
 ["Indian product companies", "Meesho: RAG data freshness (reported round 1). Flipkart: agentic workflow design, limits of LLM code generation; production experience weighed heavily. Swiggy: evals, agent quality, fault tolerance."],
 ["Indian AI labs", "Sarvam: Indic tokenization cost, a Hindi + regional-language voice agent for a citizen helpline, Indic evals, models for low-end phones."],
 ["Consulting and services", "Accenture: guardrails, prompt injection, compliance, safe text-to-SQL. Deloitte, Capgemini, Cognizant: end-to-end GenAI architecture, pilot to production, explaining to non-technical leaders."],
 ["Cloud providers", "AWS AI Architect: multi-tenant RAG with strict tenant isolation; platform-agnostic fundamentals first, Bedrock / SageMaker as a plus."]
],
extra: [
 {id: "roles", nav: "Roles", part: "Three roles, three emphases", h2: "Same topics, different depth",
  lead: "Every role gets RAG, agents and evals. What changes is which follow-up the interviewer pushes on.",
  html: `<div class="scroll"><table class="stack"><thead><tr><th>Topic</th><th>Applied AI / AI Engineer</th><th>AI Architect</th><th>AI Infra</th></tr></thead><tbody>
  <tr><td><b>RAG</b></td><td>Chunking, hybrid search, reranking, debugging bad answers</td><td>Multi-tenant isolation, ACLs, build vs buy vector store, data residency</td><td>Index size in GB, HNSW memory, p99 latency, re-index throughput</td></tr>
  <tr><td><b>Agents</b></td><td>Tool design, loops, error handling, evals</td><td>When to use agents at all, approvals, governance, blast radius</td><td>Durable execution, sandboxes, rate limits</td></tr>
  <tr><td><b>Evals</b></td><td>Building the eval set, LLM judges, regression gates</td><td>Eval platform for many teams, quality SLOs, sign-off process</td><td>Eval pipelines at scale, cost of judging</td></tr>
  <tr><td><b>Models</b></td><td>Prompt vs RAG vs fine-tune, LoRA</td><td>Model portfolio, vendor lock-in, TCO</td><td>KV cache, batching, quantisation, GPU count</td></tr>
  <tr><td><b>Security</b></td><td>Prompt injection defences in code</td><td>Threat model, compliance (DPDP, GDPR, EU AI Act), audit</td><td>Network isolation, secrets, tenant separation</td></tr>
  </tbody></table></div>`},
 {id: "scoring", nav: "Scoring", part: "How answers are scored", h2: "What a strong answer sounds like",
  html: `<div class="grid2"><div class="card good"><h4>Signals interviewers write down</h4><ul class="clean">
  <li>Asks what “good” means and how it's measured before proposing a fix.</li>
  <li>Says “first I'd check whether the right evidence reached the model” (retrieval vs generation).</li>
  <li>Puts numbers on things: tokens, GB, ms, ₹ or $ per 1,000 requests.</li>
  <li>Raises permissions, versioning, rollback and cost without being prompted.</li>
  <li>Builds a working end-to-end version first, then improves the weakest stage.</li>
  <li>Names tools with a reason and a failure story (“we used pgvector because…, it broke when…”).</li></ul></div>
  <div class="card bad"><h4>Red flags (from interviewer write-ups)</h4><ul class="clean">
  <li>“We just use a really good prompt” for a reliability problem.</li>
  <li>“You can tell when it's working” as the eval strategy.</li>
  <li>Filtering permissions <i>after</i> retrieval instead of in the query.</li>
  <li>“Use a bigger embedding model” as a reflex fix.</li>
  <li>Hand-waving cost: “we'll add more servers”.</li>
  <li>A resume full of frameworks but no incidents, costs or business outcome.</li></ul></div></div>`},
 {id: "plan", nav: "Use this bank", part: "How to use the bank", h2: "Two weeks of practice, 30 minutes a day",
  html: `<ol class="steps"><li><b>Days 1–5:</b> one lesson a day (02–06). Answer each question out loud before opening it; rate yourself.</li>
  <li><b>Days 6–9:</b> lessons 07–11. Same routine.</li>
  <li><b>Days 10–12:</b> lesson 12: do one full design a day against the 35-minute clock in the <a href="../mock.html?l=12">mock round</a>. Architect track: add lesson 13.</li>
  <li><b>Days 13–14:</b> mock round with “Only Didn't know + Shaky”. Then write your own project answers for this lesson's questions.</li></ol>`}
],
sources: "Sources: OpenAI interview guide (openai.com/interview-guide) and Google DeepMind's public interview PDF as summarised in the landedjobs “awesome-ai-engineer-interview” repo; second-hand loop reports (interviewing.io, Hello Interview); KORE1 “AI Engineer Interview Questions 2026”; AI Engineering Insider (Substack) 2026 question sets; gitGood.dev AI system design guide; Dataford company guides (Accenture, Deloitte, AWS, Flipkart) via search summaries; LinkedIn candidate posts (Meesho, Swiggy); public job postings (Anthropic FDE, GSPANN, Zensar, Capgemini, Cognizant). Company tags mean “reported publicly”, not “guaranteed”.",
qs: [
 {id: "pj-walkthrough", q: "Walk me through the most complex AI system you've built.", lvl: "screen", type: "project", role: ["eng", "arch", "infra"],
  short: "Give a 2-minute story in a fixed order: the problem and who used it, the scale, the architecture in one breath, the part <i>you</i> owned, the hardest failure, and one number that moved.",
  pts: ["<b>Problem and users:</b> “Support agents spent 6 minutes finding policy answers; 400 agents, 12,000 queries a day.”",
   "<b>Architecture in one breath:</b> ingestion → chunk + embed → hybrid search → rerank → LLM with citations → feedback loop.",
   "<b>Your part:</b> say “I”, not “we”, for the pieces you built. Interviewers check this hard.",
   "<b>Hardest failure:</b> one concrete bug and how you found it (traces, eval set, user complaints).",
   "<b>Result:</b> a business number (handle time, deflection rate, cost per query), not only an eval score.",
   "<b>What's next:</b> what you'd change, which shows you understand the limits."],
  nums: "Have ready: requests per day, p95 latency, cost per 1,000 requests, eval set size, the metric before and after.",
  fu: [["Why did you choose that vector store / model?", "Give the constraint that decided it (team skill, cost, data residency, latency) and the option you rejected."], ["What would break at 10× traffic?", "Name the first bottleneck (usually LLM rate limits or reranker latency, not the database) and the fix."], ["What was your exact contribution?", "List the components you designed or coded and one decision you made against someone else's suggestion."]],
  bad: "A list of frameworks (“LangChain, Pinecone, GPT-4…”) with no users, numbers or failure. Or “we” for everything.",
  learn: ["C7L1"]},
 {id: "pj-howknow", q: "How did you know your AI feature was actually working?", lvl: "screen", type: "project", role: ["eng", "arch"],
  short: "Name the eval set (size, where it came from), the metrics (retrieval and answer quality separately), the online signal (thumbs, escalations, task success) and one time the evals caught a regression.",
  pts: ["<b>Offline:</b> a labelled set of real queries, e.g. 300 questions from logs with expected sources and answers; recall@k for retrieval, a judge or human rubric for answers.",
   "<b>Online:</b> a behavioural signal that users can't fake: re-asks, escalation to a human, copy/accept rate, resolution without reopen.",
   "<b>Link the two:</b> show the offline metric moved in the same direction as the online one at least once.",
   "<b>Regression story:</b> “a prompt change raised tone scores but dropped citation accuracy 8 points; the CI gate blocked it.”"],
  fu: [["How big was the eval set and is that enough?", "Enough that a change you care about (say 5 points) is outside noise: a few hundred examples per important slice. Add more where failures cluster."], ["Who labelled it?", "Domain experts for the gold answers; the LLM judge was checked against them (agreement rate) before it was trusted."]],
  bad: "“Users liked it” or “we checked a few examples manually”.",
  learn: ["C5L1", "C5L7"]},
 {id: "pj-failure", q: "Tell me about the hardest production failure in your AI system and how you debugged it.", lvl: "onsite", type: "project", role: ["eng", "infra"],
  short: "Pick a real incident, then show method: how it was detected, how you narrowed it (logs and traces per stage), the root cause, the fix, and the guard you added so it can't silently come back.",
  pts: ["<b>Detection:</b> alert, eval drop, or user report, and how long it took. If users found it first, say what monitoring you added.",
   "<b>Isolation:</b> replay the failing request with its trace: was the right chunk retrieved? Was it in the prompt? Did the model ignore it?",
   "<b>Root cause:</b> examples that land well: stale index after a doc migration, a tokenizer change breaking a length limit, a provider model update, JSON truncated by max_tokens.",
   "<b>Guard:</b> a regression test built from the incident, an alert, or a schema validator."],
  fu: [["How would you have caught it earlier?", "A canary eval on every deploy plus a drift dashboard on the input mix and refusal/empty-answer rates."]],
  bad: "A story with no root cause (“we tweaked the prompt and it went away”)."},
 {id: "pj-redo", q: "If you rebuilt that project today, what would you change?", lvl: "screen", type: "project", role: ["eng", "arch"],
  short: "Pick two concrete changes with reasons: usually earlier evals and better observability, and one architecture change that newer tools make cheaper (prompt caching, hybrid search, structured outputs, a smaller model).",
  pts: ["Shows judgement and that you've kept up with the field.", "Good examples: “start with an eval set before the first prompt”, “use the provider's structured output instead of regex parsing”, “route easy queries to a small model”, “add per-tenant cost tracking from day one”.", "Avoid trashing the old team; frame as what you learned."],
  bad: "“Nothing, it was great”, or “rewrite it in a new framework” without a reason."},
 {id: "pj-cost", q: "What did your system cost to run, and how did you control it?", lvl: "onsite", type: "project", role: ["eng", "arch", "infra"],
  short: "Give cost per request and per month, the biggest cost driver (usually input tokens), and two levers you pulled: prompt caching, shorter context, model routing, or batching offline work.",
  pts: ["Cost per request ≈ (input tokens × input price + output tokens × output price) / 1M. Know your typical token counts.", "Name the driver: long system prompts and retrieved context usually dominate input; verbose answers dominate output.", "Levers: cache the stable prompt prefix, retrieve fewer but better chunks (rerank), route simple queries to a cheaper model, cap max_tokens, batch APIs for offline jobs (often ~50% cheaper).", "Track cost per tenant/feature so a spike is traceable."],
  nums: "Example: 3,000 input + 300 output tokens at $3 / $15 per 1M tokens = $0.009 + $0.0045 ≈ $0.0135 per request ≈ $13.5 per 1,000 requests.",
  fu: [["Cost tripled with no code change. Why?", "Traffic mix shifted to long documents, a retry storm, an agent loop, a tokenizer/model change, or a cache that stopped hitting (prefix changed). Check tokens per request by feature."]],
  learn: ["C7L6", "C5L10"]},
 {id: "pj-why-tool", q: "Why did you pick that framework / vector database / model over the alternatives?", lvl: "screen", type: "project", role: ["eng", "arch"],
  short: "State the constraint that decided it, the alternative you rejected and why, and what you'd watch for to revisit the choice.",
  pts: ["Example: “pgvector, because we already ran Postgres, had 2M vectors and needed row-level permissions in the same query; we'd revisit past ~50M vectors or if p95 crossed 100 ms.”", "Show you know the alternatives exist (Qdrant, Weaviate, Pinecone, OpenSearch, Elastic).", "For frameworks: say what you used the framework for and what you wrote by hand (often the retry, parsing and eval logic)."],
  bad: "“It's the most popular” or “the tutorial used it”."},
 {id: "pj-outage", q: "What happened in your system when the LLM provider went down or rate-limited you?", lvl: "onsite", type: "project", role: ["eng", "infra"],
  short: "Timeouts and retries with backoff and jitter, a circuit breaker, a fallback model or provider behind a gateway, and a graceful message. If you had none of that, say what you'd add.",
  pts: ["Retry only idempotent calls; for tool actions, use idempotency keys.", "Fallback chain: same model in another region → a second provider → a smaller model → cached answer or “try again” message.", "Test fallbacks with evals: a fallback model can change output format.", "Rate limits: queue and smooth bursts, per-tenant quotas."],
  learn: ["C7L2", "C1L6"]},
 {id: "pj-pii", q: "How did your project handle private or sensitive data?", lvl: "onsite", type: "project", role: ["eng", "arch"],
  short: "Say what data flowed to the model, what was masked or kept out, where logs lived and for how long, and what the provider contract allowed (no training on your data, region).",
  pts: ["Classify data: what's sensitive (PII, financial, health).", "Minimise: send only fields needed; redact or tokenise PII before the prompt where possible.", "Logs and traces contain prompts, so they need the same access control and retention as the source data.", "Vendor terms: zero data retention options, no-training clauses, data region.", "In India: the DPDP Act 2023 (consent, purpose limitation, deletion on request)."],
  learn: ["C7L4", "C7L7"]},
 {id: "pj-scale", q: "How would your system handle 10× or 100× more traffic?", lvl: "onsite", type: "project", role: ["eng", "infra", "arch"],
  short: "Find the first bottleneck with numbers: usually provider rate limits or GPU capacity, then reranker latency, then the vector index. Fixes: quotas, caching, routing to smaller models, batching, and horizontal scaling of stateless parts.",
  pts: ["Use Little's law: concurrent requests = requests per second × seconds per request. 50 RPS × 6 s = 300 in flight.", "Check provider tokens-per-minute limits against tokens per request × RPS.", "Stateless API and retrieval services scale horizontally; the LLM is the expensive part.", "Semantic or exact caching helps only if questions repeat; measure the hit rate first."],
  nums: "Little's law: L = λ × W. 50 requests/s × 6 s average = 300 concurrent requests."},
 {id: "pj-explain-exec", q: "Explain your system to a non-technical business leader in one minute.", lvl: "screen", type: "project", role: ["arch", "eng"],
  short: "Problem, what the system does in plain words, how you know it's right, what it costs, and the risk you're managing. No jargon.",
  pts: ["“Our agents searched 40 policy PDFs by hand. The assistant finds the right paragraph and drafts an answer with the source linked. We check it weekly on 300 real questions; it's right 92% of the time and says ‘I don't know’ otherwise. It costs about ₹1 per question and saves 4 minutes per call.”", "Architect interviews weigh this heavily (Deloitte and consulting guides say communication matters as much as coding)."],
  say: "Like describing a new clerk: what they do, how you check their work, what they cost, and what they're not allowed to do.", learn: ["C7L6"]},
 {id: "pj-takehome", q: "Defend the architecture of your take-home: why this design and this tool-calling approach?", lvl: "onsite", type: "project", role: ["eng"], co: ["Sierra"],
  short: "Start with the requirement that shaped the design, show the eval you ran, then name two things you'd do with more time. Concede weaknesses before they find them.",
  pts: ["Lead with your eval results, even a small set of 20–30 cases.", "Explain each tool's contract: inputs, outputs, errors, and why the model gets that tool and not a broader one.", "Name your known gaps: no retries on tool X, no prompt-injection handling, no load test.", "Startups (Sierra, Glean, Harvey, Perplexity) commonly use this format: build, then defend."]},
 {id: "pj-metric-claim", q: "Your resume says you “reduced hallucinations by 40%”. How exactly was that measured?", lvl: "onsite", type: "project", role: ["eng", "arch"],
  short: "Define hallucination for your case (claims not supported by retrieved sources), the eval set, who or what labelled it, the before and after numbers, and whether the change held in production.",
  pts: ["40% of what? Say “unsupported-claim rate went from 15% to 9% on 400 held-out questions”.", "Labelled by a judge that was validated against human labels (agreement %).", "Same eval set before and after; no tuning on the test set.", "Production check: complaint rate or spot-audit rate moved too."],
  bad: "Being unable to say what the denominator was. Interviewers probe every percentage on a resume.",
  learn: ["C5L5"]},
 {id: "pj-no-llm", q: "When did you decide <i>not</i> to use an LLM, and why?", lvl: "onsite", type: "tradeoff", role: ["eng", "arch"],
  short: "When rules, search or a small classifier were cheaper, faster, deterministic and good enough: e.g. exact lookups, calculations, routing with clear labels, or strict compliance flows.",
  pts: ["LLMs are slow and costly per call, and their output varies. Use them where language understanding or generation adds value.", "Good examples: a regex for order IDs instead of an LLM extractor; a gradient-boosted model for fraud scoring; SQL for totals and the LLM only for explanation.", "Hybrid is common: deterministic code for the critical path, the LLM for the fuzzy part."],
  learn: ["C3L0", "C7L6"]},
 {id: "pj-presentation", q: "You have 45 minutes to present a past project to a panel. What will they probe?", lvl: "senior", type: "project", role: ["eng", "arch", "infra"], co: ["OpenAI"],
  short: "Your decisions and their trade-offs, the measurements behind your claims, what failed, and what you personally did. Prepare 20 minutes of slides and leave 25 for questions.",
  pts: ["Slides: problem → constraints → architecture → 2–3 key decisions with alternatives → results with numbers → failures and lessons.", "They'll pick one decision and go three levels deep (“why that chunk size? how did you test it? what if the docs were tables?”).", "Have backup detail: eval set composition, cost breakdown, one trace of a failure."]},
 {id: "pj-business", q: "What business metric did your AI work move?", lvl: "screen", type: "project", role: ["eng", "arch"],
  short: "Name a metric outside the model: time saved, tickets deflected, conversion, revenue, cost reduced, and how you attributed it (A/B test or before/after with a control).",
  pts: ["Eval scores are a means; leaders care about outcomes.", "Attribution: an A/B test is best; otherwise compare against a holdout team or period and name the confounders.", "Include the cost side: savings minus run cost."],
  bad: "Only model metrics (“F1 went to 0.91”) with no outcome."}
]
});
