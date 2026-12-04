{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY = "appliedai-next-v1";
let st = {done: {}, role: 0, log: []};
try { const raw = localStorage.getItem(KEY); if (raw) st = Object.assign(st, JSON.parse(raw)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

/* nav highlight */
const navLinks = $$('#nav a[href^="#"]');
const navObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-40% 0px -55% 0px"});
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute("href")); if (t) navObs.observe(t); });

const LESSONS = [
  ["001", "Prompt LLMs Reliably", "001-Prompt-LLMs-Reliably-Visual-Guide", "Design a reliable LLM service that extracts fields from invoices"],
  ["002", "Tool Use and RAG", "002-Tool-Use-and-RAG-Visual-Guide", "Design a RAG system (run the 45-minute interview yourself)"],
  ["003", "Building Agents", "003-Building-Agents-Visual-Guide", "Design an agent that fixes failing CI builds"],
  ["004", "Multi-Agent and Memory", "004-Multi-Agent-and-Memory-Visual-Guide", "Design long-term memory for a support agent serving 1M users"],
  ["005", "Evals and Safety", "005-Evals-and-Safety-Visual-Guide", "Design the evaluation and safety layer for an AI refund agent"],
  ["006", "Production and Gotchas", "006-Production-and-Gotchas-Visual-Guide", "Design an internal LLM gateway for 30 product teams"]
];

/* ---------- capstone ---------- */
const MS = [
  {l: 0, t: "Structured, reliable replies", tasks: [
    "Define the reply schema in Pydantic: intent (enum), answer, citations, needs_human (bool). Use the provider's structured-output mode.",
    "Write the system prompt as task · constraint · output · edge cases; store it in prompts/ with a version number.",
    "Label 50 customer messages with the correct intent.",
    "Measure direct vs zero-shot CoT on intent accuracy, tokens and latency; pick one and write down why.",
    "Choose a temperature per call (classification vs reply) and justify it."],
   done: "Schema-valid replies in 50/50 runs, and a direct vs CoT table in the README."},
  {l: 1, t: "Tools + RAG over help docs", tasks: [
    "Write ~30 help-centre articles and a fake orders table (no real data).",
    "Tools: get_order, get_refund_eligibility, issue_refund, with clear names, enums and descriptions. The refund cap is enforced in code.",
    "Hybrid retrieval: BM25 + vectors fused with RRF; metadata filter (e.g. product, locale).",
    "Answers cite the article IDs they used; \"I don't know\" when retrieval finds nothing.",
    "Build 30 question → relevant-article pairs and measure recall@5 for hybrid vs vector-only."],
   done: "recall@5 measured for both, and every answer carries citations."},
  {l: 2, t: "Checkpointed refund workflow", tasks: [
    "Model the refund flow as ordered steps: verify customer → fetch order → eligibility → compute → apply.",
    "Persist step_execution(state, messages) after every step; resume from the last completed step.",
    "Idempotency key on issue_refund (execution + step), so a resume never refunds twice.",
    "Human approval required above a threshold (human in the loop).",
    "Budgets: max steps, max tokens and max wall time per run.",
    "Crash-injection test at every step."],
   done: "100% resume success in the crash tests, zero duplicate refunds."},
  {l: 3, t: "Memory", tasks: [
    "Working-memory budget plus a prescriptive summarization prompt (it must keep order IDs, amounts and decisions).",
    "Long-term user memory as triples with ADD / UPSERT, extracted asynchronously after each conversation.",
    "Decay for preferences; facts never decay; a delete-my-data path that really deletes.",
    "Recall test: plant 20 facts across sessions and measure how many are recalled.",
    "Optional: split into billing and tech specialists behind an orchestrator; compare quality and tokens with a single agent."],
   done: "Memory recall X/20 reported, with tokens per turn before and after summarization."},
  {l: 4, t: "Eval harness + red team", tasks: [
    "Golden set of 100 conversations, tiered must-have vs nice-to-have.",
    "Rubric judge with anchored 1–5 levels, calibrated on 50 of your own labels (report agreement).",
    "Inline tool-order check: no issue_refund without get_refund_eligibility.",
    "Red-team suite: prompt injection (including in docs), token smuggling, sycophancy pushback, system-prompt extraction.",
    "CI gate: the must-have tier runs on every prompt or model change in under 10 minutes.",
    "Regression report: prompt v1 vs v2, per-case flips, with error bars."],
   done: "Judge agreement reported; red-team table (attack × which layer stopped it); CI badge."},
  {l: 5, t: "Production hardening", tasks: [
    "Tracing with OpenTelemetry GenAI spans (Langfuse or similar): request → iteration → LLM call → tool call.",
    "Tag every call with user, feature and step; build a cost dashboard and three alerts.",
    "Pre-call budget check that returns 429.",
    "Capped retries with jitter, honouring rate-limit headers, plus a circuit breaker.",
    "A fallback provider with its own prompt version that passes the same evals.",
    "Cache-aware prompt layout (stable first, dynamic last); measure cached tokens.",
    "Streaming replies with cancellation; queue with a \"waiting\" acknowledgement when over capacity.",
    "Chaos test: provider A down → fallback serves, evals stay green."],
   done: "p50/p95 latency, cost per conversation and the outage-test result in the README."}
];
const tid = (m, i) => `c${m}-${i}`;
const renderCap = () => {
  $("#msList").innerHTML = MS.map((m, mi) => {
    const L = LESSONS[m.l], n = m.tasks.filter((_, i) => st.done[tid(mi, i)]).length, all = n === m.tasks.length;
    return `<details class="ms ${all ? "done" : ""}" ${mi === 0 ? "open" : ""}><summary><span class="tag2">M${mi + 1}</span><span>${esc(m.t)} <span class="small muted">· lesson ${L[0]}</span></span><span class="cnt">${n}/${m.tasks.length}</span></summary><div class="body">
      ${m.tasks.map((t, i) => `<label class="task ${st.done[tid(mi, i)] ? "ok" : ""}"><input type="checkbox" data-k="${tid(mi, i)}" ${st.done[tid(mi, i)] ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}
      <p class="small" style="margin:8px 0 4px"><b>Done when:</b> ${esc(m.done)}</p>
      <p class="small" style="margin:0"><a href="../${L[2]}/index.html">Re-read lesson ${L[0]} notes</a> · <a href="../${L[2]}/instructor.html#plan">its homework</a></p></div></details>`;
  }).join("");
  $$("#msList input").forEach(c => c.addEventListener("change", () => { st.done[c.dataset.k] = c.checked; save(); const open = $$("#msList details").map(d => d.open); renderCap(); $$("#msList details").forEach((d, i) => d.open = open[i]); renderProg(); }));
};

/* ---------- gap tracks ---------- */
const ROLE = [
  {n: "Applied AI Engineer", t: "RAG evaluation + fine-tuning basics",
   why: "The course taught RAG as architecture; interviews ask how you measured and improved it. And \"would you fine-tune?\" is a standard question the course didn't cover.",
   tasks: ["Build a retrieval eval set: questions → relevant document IDs (start with your capstone's 30).", "Compute recall@k, MRR and nDCG; know what each rewards.", "Run chunking experiments (size, overlap, by-heading) and report the effect on recall@5.", "Measure answer faithfulness / groundedness against retrieved context (a judge calibrated on your labels).", "Learn when to choose prompt vs RAG vs fine-tune: knowledge vs behaviour vs format vs latency and cost.", "Understand LoRA / QLoRA: what's trained, why it's cheap, what data you need.", "Fine-tune a small open model on one narrow task (e.g. intent classification) with a PEFT library.", "Know distillation: a big model labels data, a small model learns it."],
   proj: "Fine-tune a small open model on SupportPilot's intent task and compare it with your prompted frontier model: accuracy, latency, cost per 1k requests. Plus a chunking report with recall@5 for three strategies.",
   qs: ["How do you know your retriever is good? Which metrics, on which data?", "Recall@k vs MRR vs nDCG: when does each matter?", "Your RAG answers are wrong but retrieval looks fine. Where do you look?", "When would you fine-tune instead of using RAG or prompting?", "What does LoRA change in the model, and why is it cheap?"],
   read: ["Hugging Face PEFT documentation (LoRA, QLoRA)", "Ragas documentation (RAG evaluation metrics)", "BEIR benchmark paper (Thakur et al., 2021)", "\"Lost in the Middle\" (Liu et al., 2023)", "Anthropic's \"Contextual Retrieval\" article", "Eugene Yan's writing on LLM evals and RAG patterns"]},
  {n: "AI Architect", t: "Security / authorization + build-vs-buy ADRs",
   why: "Architects own the trust boundaries and the big irreversible choices. The course raised \"should the agent act as itself or as the user?\" on the last day but didn't answer it.",
   tasks: ["Learn the OWASP Top 10 for LLM applications; map each item to the layer that defends it.", "Write a threat model for SupportPilot: assets, entry points (chat, documents, tools), attacks, mitigations.", "Agent identity: on-behalf-of tokens (OAuth token exchange), scoped tool permissions, least privilege.", "Tenant isolation in RAG and memory: retrieval filters, not hopes; per-tenant caches.", "Indirect prompt injection patterns: the dual-LLM idea; keep privileged tools away from untrusted text.", "PII: redaction in traces, retention windows, deletion requests across logs and memory.", "Learn the ADR format (context, decision, consequences, alternatives).", "Practise build-vs-buy decisions: LLM gateway, vector DB, eval platform, connectors (Composio/Nango), observability."],
   proj: "Write five ADRs for SupportPilot (provider strategy, single vs multi-agent, vector store, build vs buy connectors, sync vs async), plus a one-page threat model with an attack × mitigation table.",
   qs: ["Should an agent act with its own identity or the user's? Why?", "Walk me through OWASP's top LLM risks for this product.", "How do you stop one tenant's data appearing in another tenant's answer?", "Build or buy an LLM gateway? What would change your mind?", "Where do business limits live, and why not in the prompt?"],
   read: ["OWASP Top 10 for LLM Applications (OWASP GenAI project)", "Simon Willison's writing on prompt injection and the dual-LLM pattern", "Google DeepMind's CaMeL paper on defeating prompt injection by design", "Michael Nygard's \"Documenting Architecture Decisions\" (ADR format)", "NIST AI Risk Management Framework", "OAuth 2.0 Token Exchange (RFC 8693)"]},
  {n: "AI Infrastructure Engineer", t: "Serving with vLLM + GPU capacity math",
   why: "The course used hosted APIs throughout. Infrastructure roles ask how you serve a model yourself, how many GPUs you need, and why latency spikes under load.",
   tasks: ["Learn the two phases of inference: prefill (prompt) and decode (tokens), and their metrics: TTFT, tokens/s, end-to-end latency.", "KV-cache memory math: bytes per token ≈ 2 × layers × KV heads × head dim × bytes per value; then max concurrent sequences per GPU.", "Continuous batching and PagedAttention: why vLLM gets high throughput.", "Quantization (INT8 / INT4, AWQ / GPTQ): memory vs quality trade-off.", "Serve a 7–8B open model with vLLM on one rented GPU; enable its OpenAI-compatible API.", "Load-test it: concurrency vs p95 TTFT and tokens/s; find the knee of the curve.", "Autoscaling on queue depth; a gateway in front (routing, fallbacks, per-team rate limits).", "Compare self-hosted cost per 1M tokens with API pricing at your measured utilization."],
   proj: "Serve an open model with vLLM, load-test it, and publish a capacity sheet: max concurrent users at p95 TTFT < 1 s, tokens/s, GPU memory used by the KV cache, and cost per 1M tokens vs an API.",
   qs: ["Why is time-to-first-token different from tokens per second?", "Estimate the KV-cache memory for 32 concurrent 4k-token chats on an 8B model.", "What does continuous batching change compared with static batching?", "When is self-hosting cheaper than an API?", "Latency spikes at 3× load. Walk me through your debugging."],
   read: ["vLLM documentation", "\"Efficient Memory Management for LLM Serving with PagedAttention\" (Kwon et al., 2023)", "Hugging Face Text Generation Inference docs", "NVIDIA technical blog posts on LLM inference optimization", "LiteLLM documentation (gateway)", "\"LLM Inference Performance Engineering\" articles by Databricks / Anyscale"]}
];
const gid = (r, i) => `g${r}-${i}`;
const renderGap = () => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === st.role));
  const R = ROLE[st.role];
  $("#gTitle").textContent = R.t; $("#gWhy").textContent = R.why;
  $("#gTasks").innerHTML = R.tasks.map((t, i) => `<label class="task ${st.done[gid(st.role, i)] ? "ok" : ""}"><input type="checkbox" data-k="${gid(st.role, i)}" ${st.done[gid(st.role, i)] ? "checked" : ""}><span>${esc(t)}</span></label>`).join("");
  $("#gProj").textContent = R.proj;
  $("#gQs").innerHTML = R.qs.map(q => `<li>${esc(q)}</li>`).join("");
  $("#gRead").innerHTML = R.read.map(q => `<li>${esc(q)}</li>`).join("");
  $$("#gTasks input").forEach(c => c.addEventListener("change", () => { st.done[c.dataset.k] = c.checked; save(); renderGap(); renderProg(); }));
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => { st.role = +b.dataset.r; save(); renderGap(); renderProg(); }));

/* ---------- rotation ---------- */
const ROT = LESSONS.map((L, i) => [`Day ${i + 1}`, L, `Then 10 minutes of <a href="../${L[2]}/instructor.html#drill">drills</a>`]);
$("#rot tbody").innerHTML = ROT.map(([d, L, then]) => `<tr><td data-l="Day"><b style="white-space:nowrap">${d}</b></td><td data-l="Lesson">${L[0]} · ${esc(L[1])}</td><td data-l="Script"><a href="../${L[2]}/instructor.html#script">${esc(L[3])}</a></td><td data-l="Then">${then}</td></tr>`).join("") +
  `<tr><td data-l="Day"><b style="white-space:nowrap">Day 7</b></td><td data-l="Lesson">Review</td><td data-l="Script">Redo your lowest-scoring script from the log below</td><td data-l="Then">Re-read that lesson's notes; update your capstone README</td></tr>`;

/* ---------- timer ---------- */
let tmLen = 45 * 60, tmLeft = tmLen, tmInt = null;
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const HINT = {45: "Rough split: 5 min clarify → 7 numbers → 15 design → 10 failure modes and evals → 5 trade-offs → 3 wrap-up.", 10: "Open a lesson's drill cards; answer each out loud in under 60 seconds.", 1: "One question, 60 seconds: answer, trade-off, how you'd measure it."};
const renderTm = () => { $("#tmView").textContent = fmt(tmLeft); $("#tmGo").textContent = tmInt ? "Pause" : (tmLeft < tmLen ? "Resume" : "Start"); };
$$("#tmSeg button").forEach(b => b.addEventListener("click", () => { $$("#tmSeg button").forEach(x => x.classList.toggle("on", x === b)); clearInterval(tmInt); tmInt = null; tmLen = +b.dataset.m * 60; tmLeft = tmLen; $("#tmHint").textContent = HINT[b.dataset.m]; renderTm(); }));
$("#tmGo").addEventListener("click", () => {
  if (tmInt) { clearInterval(tmInt); tmInt = null; }
  else if (tmLeft > 0) tmInt = setInterval(() => { tmLeft--; if (tmLeft <= 0) { tmLeft = 0; clearInterval(tmInt); tmInt = null; $("#tmView").textContent = "Time!"; $("#tmGo").textContent = "Start"; return; } renderTm(); }, 1000);
  renderTm();
});
$("#tmReset").addEventListener("click", () => { clearInterval(tmInt); tmInt = null; tmLeft = tmLen; renderTm(); });
$("#tmHint").textContent = HINT[45]; renderTm();

/* ---------- rubric + log ---------- */
const RUB = ["Clarified requirements before designing", "Did the numbers (scale, LLM calls, cost)", "Clear architecture, explained simply", "Named LLM-specific failure modes and fixes", "Said how it would be measured (evals)", "Explained trade-offs and alternatives", "Finished within the time"];
$("#rub").innerHTML = RUB.map((r, i) => `<label><span>${esc(r)}</span><select data-i="${i}"><option value="0">0 · missed</option><option value="1" selected>1 · partly</option><option value="2">2 · solid</option></select></label>`).join("");
$("#lgLesson").innerHTML = LESSONS.map((L, i) => `<option value="${i}">${L[0]} · ${esc(L[1])}</option>`).join("") + '<option value="9">Mixed / drills</option>';
const total = () => $$("#rub select").reduce((a, s) => a + +s.value, 0);
const renderTotal = () => { $("#lgTotal").textContent = `Score: ${total()} / ${RUB.length * 2}`; };
$$("#rub select").forEach(s => s.addEventListener("change", renderTotal)); renderTotal();
const renderLog = () => {
  const rows = st.log.slice().reverse();
  $("#lgTable tbody").innerHTML = rows.length ? rows.map((e, ri) => { const L = e.l === 9 ? "Mixed / drills" : LESSONS[e.l][0] + " · " + LESSONS[e.l][1]; const idx = st.log.length - 1 - ri; return `<tr><td>${esc(e.d)}</td><td>${esc(L)}</td><td class="n">${e.s}/${RUB.length * 2}</td><td>${esc(e.note || "")}</td><td><button class="ghost" data-del="${idx}" style="min-height:32px;padding:2px 10px">Delete</button></td></tr>`; }).join("") : '<tr><td colspan="5" class="muted">No sessions yet. Do Day 1 and save your score.</td></tr>';
  $$("#lgTable [data-del]").forEach(b => b.addEventListener("click", () => { st.log.splice(+b.dataset.del, 1); save(); renderLog(); renderProg(); }));
};
$("#lgSave").addEventListener("click", () => {
  const d = new Date(), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  st.log.push({d: ds, l: +$("#lgLesson").value, s: total(), note: $("#lgNote").value.trim().slice(0, 300)});
  save(); $("#lgNote").value = ""; renderLog(); renderProg();
  $("#lgTotal").textContent = "Saved. See you tomorrow.";
});

/* ---------- progress ---------- */
const renderProg = () => {
  const capT = MS.reduce((a, m) => a + m.tasks.length, 0), capD = MS.reduce((a, m, mi) => a + m.tasks.filter((_, i) => st.done[tid(mi, i)]).length, 0);
  const R = ROLE[st.role], gD = R.tasks.filter((_, i) => st.done[gid(st.role, i)]).length;
  const pr = st.log.length, goal = 30;
  $("#pCap").style.width = capD / capT * 100 + "%"; $("#pCapT").textContent = `${capD} of ${capT} tasks · ${MS.filter((m, mi) => m.tasks.every((_, i) => st.done[tid(mi, i)])).length} of 6 milestones`;
  $("#pRoleN").textContent = R.n; $("#pGap").style.width = gD / R.tasks.length * 100 + "%"; $("#pGapT").textContent = `${gD} of ${R.tasks.length} topics`;
  $("#pPr").style.width = Math.min(100, pr / goal * 100) + "%"; $("#pPrT").textContent = `${pr} of ${goal} sessions (about one month of daily practice)`;
};
$("#resetAll").addEventListener("click", () => { if (confirm("Reset all ticks and your practice log on this page?")) { st = {done: {}, role: 0, log: []}; save(); renderCap(); renderGap(); renderLog(); renderProg(); } });

/* copy README template */
$("#copyReadme").addEventListener("click", () => {
  const txt = $("#readmeTpl").textContent;
  const done = () => { $("#copyReadme").textContent = "Copied"; setTimeout(() => $("#copyReadme").textContent = "Copy", 1500); };
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => {});
});

renderCap(); renderGap(); renderLog(); renderProg();
}
