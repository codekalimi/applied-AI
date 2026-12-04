{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- ladder ---------- */
const CHIPS = [["CALL","Direct API call"],["RETRY","Capped retries + jitter"],["FALL","Fallback cascade"],["PROMPTS","Per-model prompts"],["BREAK","Circuit breaker"],["DEGRADE","Degraded UX per feature"],["CACHE","Cache-aware prompt layout"],["TRACE","OTel GenAI spans"],["TAGS","Cost tags"],["BUDGET","Pre-call budgets (429)"],["ISO","Agent pools, roles, replicas"],["CKPT","Checkpointed workflows"],["LIMITS","Turn / time / token caps"],["MASK","Masked retrieval, say vs commit"]];
const L = [
 {name: "One direct API call", add: ["CALL"], q: 10, c: 5, complaint: "The provider returned 429s for two minutes and our app showed a stack trace to 4,000 users.",
  why: "No handling at all: every provider hiccup is a user-facing error.", fix: "Nothing yet: call the SDK and hope.", cost: "Free, until the first spike.", measure: "Error rate, which you'll learn about from users."},
 {name: "Capped retries with jitter", add: ["RETRY"], q: 25, c: 10, complaint: "During last night's outage our retries tripled the traffic and the provider kept us throttled for an hour.",
  why: "Retries help transient errors and hurt real outages.", fix: "Exponential backoff with jitter, a cap of 3–6 attempts, honour Retry-After / rate-limit reset headers, plus timeouts on every call.", cost: "A little latency on the failure path.", measure: "Retry rate, the attempts-per-request histogram, 429s after retries."},
 {name: "Fallback + circuit breaker", add: ["FALL", "PROMPTS", "BREAK", "DEGRADE"], q: 45, c: 25, complaint: "The fallback works, but our token bill doubled this month and nobody knows why.",
  why: "Availability is solved; cost is invisible.", fix: "A priority list of providers, each with its own prompt in a registry and its own eval run. A breaker on the error rate opens and shows a friendly degraded message or pauses pipelines. Decide per feature: a shorter reply vs no reply.", cost: "Prompt maintenance per model; eval runs per model.", measure: "Breaker trips, fallback share, evals green on every model."},
 {name: "Cache-aware prompts", add: ["CACHE"], q: 55, c: 30, complaint: "Costs dropped, but finance asks which customer and which feature is driving spend, and we can't answer.",
  why: "Spend is down, but nothing is attributed.", fix: "Stable content first (system prompt, tool definitions, documents), dynamic content last (date-time, persona); explicit cache breakpoints; watch the cached-token counts.", cost: "Prompt restructuring; cache write/storage fees.", measure: "Cache hit ratio; input $ per request before and after."},
 {name: "Tracing + cost attribution", add: ["TRACE", "TAGS", "BUDGET"], q: 68, c: 42, complaint: "One customer's agent went into a retry loop and took down our main Postgres for everyone.",
  why: "We see the costs, but agents share infrastructure with the product.", fix: "Every LLM and tool call is a span (gen_ai.* attributes) tagged with user, feature and step. Alerts per user (24 h), per feature rate, per step. Budget check returns 429 before the call.", cost: "Trace storage (ClickHouse), 30-day retention + archive.", measure: "Cost by user/feature/step dashboards; budget 429 count; alert lead time."},
 {name: "Isolation", add: ["ISO"], q: 76, c: 52, complaint: "A worker crashed at step 4 of a 6-step workflow; the rerun emailed the customer twice and re-ran expensive steps.",
  why: "Shared resources are protected now, but long runs aren't resumable.", fix: "Agent-specific connection pools, read replicas or caches for agent reads, agent-specific DB roles, global concurrency limits, and a breaker that disables a misbehaving agent's DB user. Tag SQL with the agent ID.", cost: "More infrastructure pieces to run.", measure: "User-facing DB latency unchanged during agent spikes."},
 {name: "Checkpointed workflows", add: ["CKPT"], q: 84, c: 62, complaint: "A customer chatted for 90 minutes; the agent forgot the goal and its answers got worse and pricier every turn.",
  why: "Workflows are durable, but conversations are unbounded.", fix: "Persist step_execution(state, messages) after each step; resume from the last completed step; idempotency keys on side effects (emails, payments). Later, convert stable steps to deterministic code.", cost: "Schema and snapshot storage.", measure: "Resume success rate; zero duplicate side effects in crash tests."},
 {name: "Behavioural limits", add: ["LIMITS"], q: 91, c: 70, complaint: "A screenshot of our bot promising 20% off, and revealing a customer's tier, is trending.",
  why: "Loops are bounded, but the agent can still say what it shouldn't.", fix: "Max turns, wall time, tokens and $ per step and overall; summarize or trim tool output; sub-agents with isolated context; roll back past bad tool calls.", cost: "Some conversations end without resolution, so add a handoff.", measure: "Tokens per conversation (p95), turn-cap hits, drift evals."},
 {name: "Say vs commit + masking", add: ["MASK"], q: 97, c: 76, complaint: "Now outages, costs, crashes, loops and leaks all have an owner, a metric and a fix.",
  why: "Where you land.", fix: "Separate what the agent may say from what it may commit; hard caps in code; walk-away rules; never retrieve what must not be said (busy/free only, no tiers or strategy in context).", cost: "Less \"magic\"; more explicit rules.", measure: "Leak red-team suite passes; zero commitments above policy."}
];
let lv = 0;
$("#rungs").innerHTML = L.map((l, i) => `<button class="rung" role="tab" data-i="${i}"><span class="lv">L${i}</span><span>${esc(l.name)}</span></button>`).join("");
const renderLadder = () => {
  const active = new Set(L.slice(0, lv + 1).flatMap(l => l.add)), fresh = new Set(L[lv].add);
  $$("#rungs .rung").forEach((b, i) => { b.classList.toggle("on", i === lv); b.classList.toggle("done", i < lv); b.setAttribute("aria-selected", i === lv); });
  $("#lvTitle").textContent = `Level ${lv} of ${L.length - 1}: ${L[lv].name}${lv < L.length - 1 ? ". The next page:" : ". Where you land:"}`;
  $("#lvComplaint").textContent = L[lv].complaint;
  $("#pipe").innerHTML = CHIPS.map(([k, n]) => `<span class="chip ${active.has(k) ? (fresh.has(k) && lv > 0 ? "new" : "act") : ""}">${esc(n)}</span>`).join("");
  $("#lvKv").innerHTML = `<dt>What we added</dt><dd>${esc(L[lv].fix)}</dd><dt>Why it breaks next</dt><dd>${esc(L[lv].why)}</dd><dt>Price paid</dt><dd>${esc(L[lv].cost)}</dd>`;
  $("#mQ").style.width = L[lv].q + "%"; $("#mC").style.width = L[lv].c + "%";
  $("#lvPrev").disabled = lv === 0; $("#lvNext").disabled = lv === L.length - 1;
};
$$("#rungs .rung").forEach(b => b.addEventListener("click", () => { lv = +b.dataset.i; renderLadder(); }));
$("#lvPrev").addEventListener("click", () => { lv--; renderLadder(); });
$("#lvNext").addEventListener("click", () => { lv++; renderLadder(); });
renderLadder();
$("#levelCards").innerHTML = L.map((l, i) => `<details ${i < 2 ? "open" : ""}><summary>Level ${i}: ${esc(l.name)}</summary><div class="grid2">
 <div><h4>What we built</h4><p>${esc(l.fix)}</p><h4>Price paid</h4><p>${esc(l.cost)}</p></div>
 <div><h4>How you prove it worked</h4><p>${esc(l.measure)}</p><h4>The page that forces the next level</h4><p><i>"${esc(l.complaint)}"</i><br><span class="muted small">${esc(l.why)}</span></p></div></div></details>`).join("");

/* ---------- chooser ---------- */
const QS = [
 ["user", "A person waits for the answer (interactive)", true],
 ["long", "Runs are long or multi-step (agents, workflows)", true],
 ["shared", "The agent touches shared production systems (DB, APIs)", true],
 ["sens", "It handles data or commitments it must not reveal or over-promise", false],
 ["big", "There's a big, stable prompt prefix (system prompt, tools, documents)", true]
];
$("#q5").innerHTML = QS.map(([k, q, d]) => `<label class="chk" style="display:flex"><input type="checkbox" data-q="${k}" ${d ? "checked" : ""}> ${esc(q)}</label>`).join("");
const renderRec = () => {
  const a = {}; $$("#q5 input").forEach(i => a[i.dataset.q] = i.checked);
  const chips = ["Capped retries + jitter", "Fallback cascade (eval-gated prompts)", "OTel spans + cost tags"], why = ["Always: capped, jittered retries that honour headers; a provider fallback whose prompts pass evals; every call traced and tagged with user, feature and step."];
  if (a.user) { chips.push("Streaming + back pressure", "Degraded UX per feature", "Circuit breaker"); why.push("Someone is waiting: stream tokens, queue with a \"waiting\" ack when over capacity, decide per feature what degraded looks like, and trip a breaker rather than show errors."); }
  else { chips.push("Async or batch API"); why.push("Nobody waits: run async (retry safely) or use a batch API (~50% cheaper)."); }
  if (a.long) { chips.push("Checkpoint per step", "Turn / time / token / $ caps", "Idempotent side effects"); why.push("Long runs need a checkpoint after each step, hard caps at step and run level, and idempotency keys so resumes never duplicate emails or payments."); }
  if (a.shared) { chips.push("Agent DB roles + pools", "Read replicas / cache", "Pre-call budget 429"); why.push("Isolate agents from product traffic: their own roles, pools and replicas, global concurrency limits, and budget gates before each call."); }
  if (a.sens) { chips.push("Masked retrieval", "Say vs commit rules", "Hard caps in code"); why.push("If it must not be said, don't retrieve it. Commitments are checked by code, not the prompt."); }
  if (a.big) { chips.push("Cache-aware prompt layout"); why.push("A big stable prefix pays for itself with prompt caching: stable first, dynamic last, explicit breakpoints."); }
  $("#recChips").innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
  $("#recWhy").innerHTML = '<ul class="clean" style="margin:0">' + why.map(w => `<li>${esc(w)}</li>`).join("") + "</ul>";
};
$$("#q5 input").forEach(i => i.addEventListener("change", renderRec)); renderRec();

/* ---------- reliability math ---------- */
const mins = u => { const m = u * 30 * 24 * 60; return m >= 120 ? (m / 60).toFixed(1) + " h" : m >= 1 ? Math.round(m) + " min" : (m * 60).toFixed(0) + " s"; };
const renderCalc = () => {
  const a = Math.min(0.99999, Math.max(0.5, (+$("#cA").value || 99) / 100)), b = Math.min(0.99999, Math.max(0, (+$("#cB").value || 0) / 100)), r = Math.min(1, Math.max(0, +$("#cR").value || 0)), f = Math.min(0.99, Math.max(0, (+$("#cF").value || 0) / 100)), k = Math.max(0, Math.round(+$("#cK").value || 0)), load = Math.max(1, +$("#cL").value || 1);
  const u1 = 1 - a, indep = (1 - a) * (1 - b), u2 = r * Math.min(1 - a, 1 - b) + (1 - r) * indep;
  const amp = f >= 1 ? k + 1 : (1 - Math.pow(f, k + 1)) / (1 - f);
  $("#cD1").textContent = mins(u1); $("#cD2").textContent = mins(u2); $("#cAmp").textContent = amp.toFixed(1) + "×";
  $("#cOut").innerHTML = `A alone: ${(a * 100).toFixed(3)}% ≈ <b>${mins(u1)}</b> of downtime a month. With a fallback to B (correlation ${r}): ≈ <b>${(100 - u2 * 100).toFixed(4)}%</b>, about ${mins(u2)}. During an incident where ${Math.round(f * 100)}% of calls fail, a cap of ${k} retries turns ${load} req/s into about <b>${Math.round(load * amp)} req/s</b> hitting the struggling provider. ${amp > 2 ? "Trip the breaker and stop retrying once the error rate is that high." : "Manageable, as long as the retries are jittered."}`;
};
["#cA", "#cB", "#cR", "#cF", "#cK", "#cL"].forEach(id => $(id).addEventListener("input", renderCalc)); renderCalc();

/* ---------- debug ---------- */
const DBG = [
 ["Bursts of 429s right after an outage ends", "Synchronized retries (no jitter), no cap", "Jitter + cap + honour reset headers; a breaker", "The retry histogram flattens; 429s after retry drop"],
 ["Fallback model is on, but quality tanks", "Primary model's prompt reused on the fallback", "A per-model prompt in the registry; evals per model", "Eval scores per model in CI"],
 ["Cache hit rate near zero", "Dynamic content (timestamp, user name) early in the prompt", "Stable first, dynamic last; explicit breakpoints", "Cached-token counts in the response usage"],
 ["Spend jumped 3× for one feature", "A prompt change increased output or looping", "A per-feature rate alert; revert via the prompt registry", "Output tokens per call for that feature over time"],
 ["Main app slow while agents run", "Agents share the DB pool, replicas and roles", "Agent pools and roles, replicas, concurrency limits", "User-facing DB latency during an agent load test"],
 ["Customer got two emails after a crash", "Resume re-ran a non-idempotent step", "Idempotency key per side effect; checkpoint after each step", "A crash-injection test at every step"],
 ["Answers get worse and slower deep into a conversation", "Context bloat, drift, poisoning", "Turn and token caps; summarize; trim tool output; sub-agents", "Tokens per turn and eval scores by turn number"],
 ["The bot promised something we don't offer", "Commitments enforced only by the prompt; sycophancy", "Say-vs-commit rules + a hard cap in code", "Red-team sycophancy cases"],
 ["The bot revealed internal data (tiers, meetings)", "Sensitive fields retrieved into the context", "Mask at retrieval; least-privilege tool scopes", "A leak red-team suite with the prompt rule removed"],
 ["Streaming users see half answers", "Disconnects, no resume, no cancel", "Show partial + retry; AbortController; queue on overload", "Count of truncated streams; cost of retried streams"]
];
$("#dbgRows").innerHTML = DBG.map(r => `<tr><td data-l="Symptom"><b>${esc(r[0])}</b></td><td data-l="Cause">${esc(r[1])}</td><td data-l="Fix">${esc(r[2])}</td><td data-l="Confirm">${esc(r[3])}</td></tr>`).join("");

/* ---------- roles ---------- */
const ROLES = [
 {own: ["Prompt layout for caching; per-model prompt variants", "Behavioural limits: turns, tokens, say vs commit", "Workflow step design and minimal-change editing", "Gotcha red-team cases: negotiation, scheduling, long loops"],
  ask: ["\"Your agent's answers degrade after 30 turns. Why, and how do you fix it?\"", "\"Design a negotiation agent that can't be talked into 40%.\"", "\"How would you cut this feature's token cost in half?\"", "\"How do you stop a scheduling bot from leaking meetings?\""],
  build: ["A cache-aware prompt with measured hit rates", "A negotiation agent with a red-team suite"],
  deep: "Prompt caching, the execution loop, and all four gotcha scenarios."},
 {own: ["Sync vs async vs batch decisions per feature", "Provider strategy, fallback policy, degradation UX", "Isolation boundaries between agents and core systems", "Build vs buy: connectors (Composio/Nango), observability, gateways"],
  ask: ["\"Design a natural-language workflow engine.\"", "\"Single provider or multi-provider? Defend it.\"", "\"Where should determinism replace an agent?\"", "\"Agents need production data. How do you protect the core DB?\""],
  build: ["An ADR: sync/async/batch for 5 features, with numbers", "A blast-radius analysis for an agent platform"],
  deep: "The workflow engine design, graceful degradation, and the architecture decision framework."},
 {own: ["LLM gateway: routing, fallbacks, rate limits, budgets", "OTel GenAI tracing pipeline and ClickHouse retention", "Connector layer: /invoke, credential lifecycle, IP allowlisting", "Capacity and back pressure for streaming"],
  ask: ["\"Design an LLM gateway for 30 teams.\"", "\"Retries are amplifying an outage. Walk me through the fix.\"", "\"Build per-team cost attribution and chargeback.\"", "\"Handle 1,000 concurrent streams with capacity for 200.\""],
  build: ["A gateway with jittered retries, a breaker and budget 429s", "An OTel GenAI trace pipeline with cost dashboards"],
  deep: "Retries and breakers, cost attribution, observability, and the reliability math above."}
];
const renderRole = i => {
  $$("#roleSeg button").forEach(b => b.classList.toggle("on", +b.dataset.r === i));
  const r = ROLES[i], li = a => '<ul class="clean">' + a.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#roleBody").innerHTML = `<div class="card"><h4>You own</h4>${li(r.own)}</div><div class="card"><h4>Interviewers will ask</h4>${li(r.ask)}</div><div class="card good"><h4>Build this to prove it</h4>${li(r.build)}<p class="small"><b>Go deepest on:</b> ${esc(r.deep)}</p></div>`;
};
$$("#roleSeg button").forEach(b => b.addEventListener("click", () => renderRole(+b.dataset.r))); renderRole(0);

/* ---------- beyond ---------- */
const BEYOND = [
 ["Timeouts and hedged requests", "Every LLM call needs a timeout (and a streaming first-token timeout). For latency-critical calls, send a second \"hedged\" request after the p95 delay and take whichever returns first: better tail latency at a small extra cost."],
 ["SLOs for LLM features", "Define them in LLM terms: time-to-first-token, tokens per second, end-to-end p95/p99, error rate, and a quality SLO from sampled evals. Alert on burn rate, not single errors."],
 ["Per-tenant rate limiting (token buckets)", "Provider limits are shared across your customers. Give each tenant or team its own token bucket in requests and tokens so one noisy customer can't starve the rest."],
 ["Model routing by difficulty", "Send easy requests to small, cheap models and hard ones to frontier models, using a classifier or a confidence signal. It often cuts cost more than caching. Evaluate the router like any model."],
 ["Pin model versions", "Use dated model snapshots in production and treat upgrades like dependency upgrades: shadow traffic, eval suite, canary. \"Latest\" aliases can change behaviour under you."],
 ["Durable execution engines", "Arpit's DIY checkpoint table works. Temporal, Inngest and similar give retries, timers, resumption and visibility out of the box. Know when each is worth it: DIY for a simple linear loop, an engine for branching, waiting and long timers."],
 ["Idempotency for agent side effects", "Every tool that changes the world (email, payment, ticket) takes an idempotency key derived from execution + step + intent, so retries and resumes are safe."],
 ["PII in traces", "Traces contain prompts and outputs, so they contain user data. Redact at the SDK, restrict access, set retention, and honour deletion requests across your ClickHouse/S3 archive."],
 ["Agent identity and authorization", "Should an agent act as itself or on behalf of the user? Prefer on-behalf-of tokens with scoped permissions (OAuth token exchange), so the agent can never do more than the user could. A class participant asked for exactly this."],
 ["Semantic caching vs prompt caching", "Prompt caching reuses the input computation; semantic caching (lesson 002) skips the call entirely for similar questions. They stack, but semantic caches need invalidation and per-tenant scoping to avoid leaking answers."]
];
$("#beyondCards").innerHTML = BEYOND.map(([t, d]) => `<div class="card"><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`).join("");

/* ---------- timeline ---------- */
const TL = [
 ["0–5", "Clarify", "How many teams and requests per second? Interactive, async or batch? Which providers? What's the budget model (chargeback)? Compliance (PII, data residency)?"],
 ["5–12", "API and routing", "An OpenAI/Anthropic-compatible API; a model alias → provider + snapshot; per-model prompt variants from a registry; routing by policy (cost, latency, difficulty)."],
 ["12–20", "Reliability", "Timeouts, capped jittered retries honouring headers, fallback chains, circuit breakers per provider and model, hedged requests for latency-critical aliases."],
 ["20–27", "Quotas and budgets", "Token buckets per team and tenant (requests + tokens); budget checks before the call → 429; priority lanes for user-facing traffic over batch."],
 ["27–34", "Observability and cost", "OTel GenAI spans with team, feature and user tags → collector → ClickHouse; dashboards and alerts per team, feature and step; PII redaction and retention."],
 ["34–40", "Caching and streaming", "Prompt-cache-aware passthrough (preserve breakpoints), an optional semantic cache per tenant; SSE streaming with back pressure, cancellation and partial-failure handling."],
 ["40–45", "Rollout and evolution", "Shadow traffic for new models, eval gates before switching an alias, a batch lane at ~50% cost, and the operational runbook for provider outages."]
];
$("#tl").innerHTML = TL.map(([t, h, d]) => `<div class="tl"><b>${t}</b><div><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div></div>`).join("");

/* ---------- weeks ---------- */
const WEEKS = [
 ["Week 1 · Survive the provider", "Wrap one agent with timeouts, capped jittered retries, header-aware waiting, a two-provider fallback with separate prompts, and a breaker. Chaos-test it by forcing provider A down, and plot the retry storm with and without jitter."],
 ["Week 2 · See and pay for everything", "Add OpenTelemetry GenAI tracing (Langfuse or Jaeger). Tag user, feature and step. Build cost dashboards and three alerts. Add a pre-call budget that returns 429. Reorder the prompt for caching and measure the hit rate."],
 ["Week 3 · Durable workflows", "Build a 5-step natural-language workflow (HN → filter → summarize → email) with a per-step checkpoint table, resume, and idempotent side effects. Crash it at every step in tests."],
 ["Week 4 · Gotcha-proofing", "Add turn, time and token caps, summarization and tool-output trimming. Build a negotiation agent with say-vs-commit and walk-away rules, and a scheduler with masked retrieval. Red-team both."]
];
$("#weeks").innerHTML = WEEKS.map(([h, d]) => `<div class="week"><h4>${h}</h4><p class="small" style="margin:0">${esc(d)}</p></div>`).join("");

/* ---------- drills ---------- */
const DR = [
 ["Anthropic is down for 40 minutes. What does your user see, and what do your systems do?", "Rungs 1–2: breakers trip on the error rate, so retries stop amplifying. Traffic fails over to the next provider using its own eval-tested prompt. Features where a degraded answer is unacceptable show a friendly unavailable message or pause the pipeline. Alerts fire per provider."],
 ["Your bill doubled this month. How do you find out why in 15 minutes?", "Rung 4: cost dashboards grouped by feature, then user, then step, from span tags. Check output tokens per call (prompt regression?), retries per call (loops?) and the cache hit ratio (did someone add a timestamp to the prompt?)."],
 ["Cache hits dropped from 85% to 3% after a release.", "Rung 3: the prefix changed on every call. Look for dynamic content moved up (date-time, user name, a randomized tool order). Restore stable-first ordering and the breakpoints."],
 ["A batch of agent jobs made the checkout page slow.", "Rung 5: agents shared the DB pool and replicas with checkout. Give agents their own pools, roles and read replicas, add concurrency limits, and a breaker that disables the agent's DB user."],
 ["A workflow resumed after a crash and charged a customer twice.", "Rung 6: the side effect wasn't idempotent. Add an idempotency key per execution + step, and checkpoint after the side effect is confirmed."],
 ["Users complain the assistant gets confused after a long chat.", "Rung 7: cap turns and tokens, summarize decisions periodically, trim consumed tool output, move subtasks to sub-agents, and evaluate quality by turn number."],
 ["The scheduling bot told a guest who the user was interviewing with.", "Rung 8: mask at retrieval (busy/free only). A prompt rule isn't enough; the agent can't leak what it never sees."],
 ["1,000 users hit \"generate\" at once; capacity is 200 streams.", "Appendix: back pressure. Stream 200, queue the rest with an instant \"you're in line\" acknowledgement, and cancel in-flight requests when users leave."]
];
let di = 0;
const renderDrill = () => { $("#dQ").textContent = DR[di][0]; $("#dA").textContent = DR[di][1]; $("#dA").hidden = true; $("#dShow").textContent = "Reveal my answer"; $("#dN").textContent = `Scenario ${di + 1} of ${DR.length}`; };
$("#dShow").addEventListener("click", () => { const a = $("#dA"); a.hidden = !a.hidden; $("#dShow").textContent = a.hidden ? "Reveal my answer" : "Hide answer"; });
$("#dNext").addEventListener("click", () => { di = (di + 1) % DR.length; renderDrill(); });
renderDrill();
}
