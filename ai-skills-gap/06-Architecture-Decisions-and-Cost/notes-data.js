window.NOTES = {
brand: "Lesson 06 · Decisions + cost",
footer: "Lesson 6 of the AI Skills Gap course, written for this site. It is the first Architect-track lesson: how senior engineers make and record AI architecture decisions, covering prompt vs RAG vs fine-tuning vs long context, model selection, build vs buy, unit economics, API vs self-hosting break-even, non-functional requirements and architecture decision records. All prices in widgets are examples; plug in current numbers.",
hero: {
 h1: "Senior engineers aren't paid to know tools. They're paid to choose between options, explain the trade-offs in numbers, and write the decision down.",
 lead: "Architect and staff interviews keep asking variations of one question: <b>\"what would you choose, and why?\"</b> This lesson gives you the frameworks: the <b>solution ladder</b> (prompt → RAG → fine-tune → train), <b>model selection</b> on your own evals, <b>build vs buy</b> with a weighted matrix, <b>unit economics</b> per successful task, <b>API vs self-hosting</b> break-even, <b>non-functional requirements</b> and <b>architecture decision records</b>.",
 three: "Start every AI decision from the requirement and an eval set, not from a tool. Climb the solution ladder only as far as evals force you (prompting, then RAG, then fine-tuning), choose models by measured quality, latency and cost per successful task, and buy commodity parts while building what differentiates you. Compute unit economics and break-even before self-hosting, write down non-functional requirements, and record each significant choice in a one-page decision record with options, trade-offs and what would change your mind.",
 stations: [["senior", "Senior decisions", "Options, criteria, doors"], ["ladder", "Solution ladder", "Prompt → RAG → tune"], ["models", "Model selection", "On your own evals"], ["buy", "Build vs buy", "Weighted matrix", 1], ["cost", "Unit economics", "Cost per successful task"], ["tco", "API vs self-host", "Break-even", 1], ["nfr", "Non-functional needs", "Latency, uptime, residency"], ["adr", "Decision records", "Write it down"]]
},
sections: [
{id: "senior", nav: "Senior", part: "What makes a decision senior", h2: "Name the options, the criteria, the trade-offs and how reversible the choice is",
 html: `<div class="two"><div>
 <ol class="steps"><li><b>Requirement</b>: what problem, for whom, with what quality, latency and cost bar.</li><li><b>Options</b>: at least three, including "do nothing" or "the simple thing".</li><li><b>Criteria</b>: weighted (quality, cost, latency, time to market, risk, team skills).</li><li><b>Evidence</b>: an eval run, a benchmark, a cost model, not opinions.</li><li><b>Decision + consequences</b>: what you gain, what you give up, what would make you revisit.</li></ol>
 </div><div>
 <div class="card"><h4>One-way and two-way doors</h4><p>A <b>two-way door</b> (switching prompts, trying another model behind an interface) is cheap to undo: decide fast. A <b>one-way door</b> (a multi-year vendor contract, a data platform, training your own model) is expensive to reverse: slow down and gather evidence.</p></div>
 <div class="analogy"><h4>Analogy: choosing a house</h4><p>Renting a flat for a year is a two-way door; buying one with a 20-year loan is a one-way door. You'd visit many more flats, check the builder and do the maths before buying.</p></div>
 </div></div>`},
{id: "ladder", nav: "Ladder", part: "The solution ladder", h2: "Climb only as far as your evals force you: prompt, then RAG, then fine-tune, rarely train",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Rung</th><th>Use when</th><th>Cost and effort</th><th>Watch for</th></tr></thead><tbody>
 <tr><td data-l="Rung"><b>Prompting</b> (+ few-shot, structured outputs)</td><td data-l="Use when">The model already knows how; you need format and behaviour</td><td data-l="Cost">Hours; per-token cost only</td><td data-l="Watch for">Long prompts get expensive at volume</td></tr>
 <tr><td data-l="Rung"><b>Long context</b></td><td data-l="Use when">Small, changing document sets that fit in the window</td><td data-l="Cost">Simple; cost grows with every token sent per call</td><td data-l="Watch for">Quality drop in very long contexts; latency</td></tr>
 <tr><td data-l="Rung"><b>RAG</b></td><td data-l="Use when">Knowledge is large, private, changing, or needs citations and permissions</td><td data-l="Cost">Days to weeks; retrieval infrastructure</td><td data-l="Watch for">Retrieval quality is now your bottleneck</td></tr>
 <tr><td data-l="Rung"><b>Fine-tuning</b> (LoRA, SFT, DPO)</td><td data-l="Use when">Consistent style or format, narrow tasks, cheaper smaller model, lower latency</td><td data-l="Cost">Weeks; data curation is the real cost</td><td data-l="Watch for">Doesn't reliably add facts; needs re-tuning as base models change</td></tr>
 <tr><td data-l="Rung"><b>Pretraining</b></td><td data-l="Use when">Rare: new languages or domains at huge scale with big budgets</td><td data-l="Cost">Months; very high</td><td data-l="Watch for">Almost always the wrong answer in interviews unless justified</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Combine rungs</h4><p>RAG for knowledge plus a small fine-tune for format is common. Fine-tuning a small model to imitate a large one on your task (<b>distillation</b>) is a classic cost play once volume is high.</p></div>
 <div class="say"><h4>Interview line</h4><p>"Fine-tuning teaches behaviour, RAG supplies knowledge. I'd start with prompting plus RAG, measure, and fine-tune only if evals show a format or latency gap that prompting can't close."</p></div></div>`},
{id: "models", nav: "Models", part: "Model selection", h2: "Choose models on your own eval set, by quality, latency and cost per successful task",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Option</th><th>Strengths</th><th>Weaknesses</th></tr></thead><tbody>
 <tr><td data-l="Option"><b>Frontier API models</b></td><td data-l="Strengths">Best quality, no infrastructure, fast to start</td><td data-l="Weaknesses">Per-token cost at scale, data residency, vendor dependence</td></tr>
 <tr><td data-l="Option"><b>Smaller API models</b></td><td data-l="Strengths">Much cheaper and faster; good for simple tasks</td><td data-l="Weaknesses">Lower quality on hard reasoning</td></tr>
 <tr><td data-l="Option"><b>Open-weight, self-hosted</b></td><td data-l="Strengths">Data stays with you, customisable, cheap at high steady volume</td><td data-l="Weaknesses">GPU operations, utilisation risk, licence terms</td></tr>
 <tr><td data-l="Option"><b>Small fine-tuned models</b></td><td data-l="Strengths">Lowest cost and latency for narrow tasks; can run on-device</td><td data-l="Weaknesses">Narrow; training pipeline to maintain</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>The selection process</h4><ol class="steps"><li>Build an eval set from real traffic (Course 5).</li><li>Shortlist 3–5 models from leaderboards and price lists.</li><li>Run them all: quality, p95 latency, cost per request.</li><li>Compute <b>cost per successful task</b>, not cost per token.</li><li>Put the model behind an interface; re-run evals when new models ship.</li></ol></div>
 <div class="card"><h4>Routing and cascades</h4><p>Send easy requests to a small model and hard ones to a large one (a classifier or rules decide), or try the small model first and escalate on low confidence. Often cuts cost by half or more; measure that quality holds.</p></div>
 </div></div>`},
{id: "buy", nav: "Build vs buy", part: "Build vs buy", h2: "Buy what's commodity, build what differentiates you, and keep an exit",
 html: `<div class="two"><div data-w="matrix"></div>
 <div><div class="card"><h4>Usually buy</h4><p>Model APIs, OCR and ASR, observability tools, vector database hosting, guard models: commodity, improving fast, not your edge.</p></div>
 <div class="card"><h4>Usually build</h4><p>Domain-specific retrieval, your evals and test sets, workflow logic, integrations with your systems, and data pipelines: this is where your product is different.</p></div>
 <div class="card"><h4>Keep an exit</h4><p>Thin internal interfaces, your own copies of prompts, eval sets and data, and contracts that let you export. Vendor lock-in in AI is costly because the market changes every few months.</p></div></div></div>`},
{id: "cost", nav: "Unit economics", part: "Unit economics", h2: "Know the cost of one successful task, and which lever moves it most",
 html: `<div class="two"><div>
 <p><b>Cost per request</b> = input tokens × input price + output tokens × output price (+ retrieval, reranker, tool calls). <b>Cost per successful task</b> = cost per request × requests per task ÷ success rate. An agent that takes 12 steps and succeeds 70% of the time costs far more than its per-call price suggests.</p>
 <div class="scroll"><table class="stack"><thead><tr><th>Lever</th><th>Typical effect</th></tr></thead><tbody>
 <tr><td data-l="Lever">Prompt caching</td><td data-l="Typical effect">Large input-cost cut for static prefixes</td></tr>
 <tr><td data-l="Lever">Routing to smaller models</td><td data-l="Typical effect">Often 2–10× cheaper on easy traffic</td></tr>
 <tr><td data-l="Lever">Shorter context (better retrieval, summarised history)</td><td data-l="Typical effect">Proportional input savings</td></tr>
 <tr><td data-l="Lever">Limit output (max tokens, concise formats)</td><td data-l="Typical effect">Output tokens cost several times input</td></tr>
 <tr><td data-l="Lever">Batch APIs for offline work</td><td data-l="Typical effect">Often about half price</td></tr>
 <tr><td data-l="Lever">Fewer agent steps, better tools</td><td data-l="Typical effect">Fewer calls per task</td></tr>
 <tr><td data-l="Lever">Distil to a small fine-tuned model</td><td data-l="Typical effect">Big cuts at high volume</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a restaurant's food cost</h4><p>A good owner knows the cost of one plate of biryani, not just the monthly grocery bill, and knows wasted plates (failed tasks) count too. Then they know whether to change the recipe, the supplier or the portion.</p></div>
 <div class="card"><h4>Tie cost to value</h4><p>₹4 per resolved support ticket is cheap if a human resolution costs ₹80; ₹4 per autocomplete suggestion is ruinous. Always compare with the value or the human alternative.</p></div>
 </div></div>`},
{id: "tco", nav: "Self-host?", part: "API vs self-hosting", h2: "Self-hosting wins only with high, steady volume and good GPU utilisation",
 lead: "The break-even depends on volume, GPU price, achieved throughput and how busy you keep the GPUs. Idle GPUs cost the same as busy ones.",
 html: `<div class="two"><div data-w="breakeven"></div>
 <div><div class="card"><h4>Hidden costs of self-hosting</h4><ul class="clean"><li>Engineers to run the serving stack and on-call (often the biggest cost).</li><li>Peak capacity: you pay for the GPUs needed at peak, not the average.</li><li>Redundancy across zones; upgrades when better models arrive.</li><li>Evals to prove the open model is good enough.</li></ul></div>
 <div class="card"><h4>Good reasons beyond cost</h4><p>Data must not leave your network, strict latency, customisation (fine-tuned models, multi-LoRA), or predictable cost at very high volume.</p></div></div></div>`},
{id: "nfr", nav: "NFRs", part: "Non-functional requirements", h2: "Write down the numbers the system must meet, besides 'it answers correctly'",
 html: `<div class="grid2"><div class="card"><h4>Latency</h4><p>TTFT and total time targets at p50 and p95 per feature; voice and autocomplete are much stricter than reports.</p></div>
 <div class="card"><h4>Availability</h4><p>Target uptime; provider outages happen, so plan fallbacks (second provider or model), graceful degradation and timeouts.</p></div>
 <div class="card"><h4>Quality</h4><p>Eval thresholds that block release: faithfulness, task success, safety, per segment.</p></div>
 <div class="card"><h4>Cost</h4><p>Budget per request, per tenant and per month, with alerts.</p></div>
 <div class="card"><h4>Data and compliance</h4><p>Residency (data stays in India?), retention, PII handling, audit logs, provider terms (Lesson 07).</p></div>
 <div class="card"><h4>Scale</h4><p>Peak requests per second, tokens per minute against provider limits, growth over 12 months.</p></div></div>`},
{id: "adr", nav: "ADRs", part: "Architecture decision records", h2: "A one-page record per significant decision: future you and new teammates will thank you",
 html: `<div class="two"><div>
 <pre><code>ADR-014: Model for support-ticket triage
Status: Accepted (2026-11-20)

Context
  40k tickets/day, p95 &lt; 2 s, 6 categories,
  current frontier model costs $X/month.

Options
  A. Keep frontier model
  B. Smaller API model
  C. Fine-tuned 8B open model, self-hosted

Evidence (500 labelled tickets)
  A: 94% acc, p95 1.6 s, $1.00 per 1k
  B: 92% acc, p95 0.7 s, $0.12 per 1k
  C: 95% acc, p95 0.4 s, ~$0.30 per 1k + ops

Decision
  B now, behind our LLM interface.

Consequences
  -2 pts accuracy on 'billing vs refund';
  revisit C if volume passes 200k/day.</code></pre>
 </div><div>
 <div class="card"><h4>Why it matters</h4><ul class="clean"><li>Stops the same debate from happening every quarter.</li><li>Shows the evidence, so a new model can be compared fairly.</li><li>Is the best artefact for Architect interviews: bring two.</li></ul></div>
 <div class="analogy"><h4>Analogy: minutes of a society meeting</h4><p>Without minutes, the same parking argument repeats every month. With them, you can say "we decided this in March for these reasons; has anything changed?".</p></div>
 <div class="card"><h4>Numbers above are illustrative</h4><p>The point is the shape: context, options, evidence, decision, consequences, and the trigger to revisit.</p></div>
 </div></div>`}
],
widgets: {
 matrix: {type: "custom", render: el => {
  el.classList.add("demo");
  const CR = [["Quality on our evals", 5], ["Time to market", 4], ["Cost at 12 months", 3], ["Control and customisation", 2], ["Data residency and compliance", 3], ["Team skills to run it", 3]];
  const OP = ["Buy (vendor platform)", "Build on APIs", "Build + self-host"];
  const DEF = [[4, 4, 4], [5, 3, 1], [3, 4, 3], [2, 4, 5], [3, 3, 5], [5, 4, 2]];
  el.innerHTML = `<h4>Weighted decision matrix (edit scores 1–5)</h4><div class="scroll"><table class="stack"><thead><tr><th>Criterion (weight)</th>${OP.map(o => `<th>${o}</th>`).join("")}</tr></thead><tbody>${CR.map(([c, w], i) => `<tr><td data-l="Weight (0–5)"><b>${c}</b> <input type="number" min="0" max="5" value="${w}" data-wt="${i}" style="width:3.2em" aria-label="weight for ${c}"></td>${OP.map((o, j) => `<td data-l="${o}"><input type="number" min="1" max="5" value="${DEF[i][j]}" data-s="${i}-${j}" style="width:3.2em" aria-label="${o} score for ${c}"></td>`).join("")}</tr>`).join("")}</tbody></table></div><div class="ctx" id="mout" style="margin-top:10px"></div>`;
  const draw = () => { const W = CR.map((c, i) => +el.querySelector(`[data-wt="${i}"]`).value || 0); const tot = OP.map((o, j) => CR.reduce((a, c, i) => a + W[i] * (+el.querySelector(`[data-s="${i}-${j}"]`).value || 0), 0)); const mx = Math.max(...tot), max = W.reduce((a, b) => a + b, 0) * 5 || 1;
   el.querySelector("#mout").innerHTML = OP.map((o, j) => `<div class="ctxrow"><span>${o}</span><div class="t"><i class="${tot[j] === mx ? "o" : ""}" style="width:${tot[j] / max * 100}%"></i></div><span class="v">${tot[j]}</span></div>`).join("") + `<p style="margin:8px 0 0">The matrix doesn't decide for you; it makes the trade-off visible. If two options are close, prefer the more reversible one.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 breakeven: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>API vs self-host: monthly cost (illustrative)</h4>
  <label class="field"><span>Tokens per month: <b id="vt">2,000</b> million</span><input type="range" id="t" min="50" max="50000" step="50" value="2000"></label>
  <label class="field"><span>API blended price: $<b id="vp">1.00</b> per million tokens</span><input type="range" id="p" min="0.1" max="10" step="0.05" value="1"></label>
  <label class="field"><span>GPU price: $<b id="vg">3.0</b> per GPU-hour</span><input type="range" id="g" min="0.5" max="8" step="0.1" value="3"></label>
  <label class="field"><span>Throughput per GPU: <b id="vr">2,500</b> tokens/s (model and engine dependent)</span><input type="range" id="r" min="200" max="10000" step="100" value="2500"></label>
  <label class="field"><span>Average utilisation: <b id="vu">40</b>%</span><input type="range" id="u" min="10" max="90" step="5" value="40"></label>
  <label class="field"><span>Ops cost (engineer time etc.): $<b id="vo">8,000</b> per month</span><input type="range" id="o" min="0" max="40000" step="500" value="8000"></label>
  <div class="ctx" id="bout"></div>`;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const T = g("t") * 1e6, P = g("p"), G = g("g"), R = g("r"), U = g("u") / 100, O = g("o");
   el.querySelector("#vt").textContent = g("t").toLocaleString("en-IN"); el.querySelector("#vp").textContent = P.toFixed(2); el.querySelector("#vg").textContent = G.toFixed(1); el.querySelector("#vr").textContent = R.toLocaleString("en-IN"); el.querySelector("#vu").textContent = g("u"); el.querySelector("#vo").textContent = O.toLocaleString("en-IN");
   const api = T / 1e6 * P, gpus = Math.max(2, Math.ceil(T / (R * 3600 * 730 * U))), self = gpus * G * 730 + O, mx = Math.max(api, self);
   el.querySelector("#bout").innerHTML = [["API", api, ""], [`Self-host (${gpus} GPUs, min 2 for redundancy)`, self, "o"]].map(([t, v, o]) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${o}" style="width:${v / mx * 100}%"></i></div><span class="v">$${Math.round(v).toLocaleString("en-IN")}</span></div>`).join("") + `<p style="margin:8px 0 0">${api < self ? "The API is cheaper at this volume. Self-hosting needs more volume, higher utilisation or a non-cost reason (data, latency, customisation)." : "Self-hosting is cheaper here, if you really achieve this throughput and utilisation. Check quality on your evals and peak capacity first."}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "Senior AI decisions start from requirements and evals, list several options with weighted criteria and evidence, and note reversibility; climb the solution ladder (prompting, long context, RAG, fine-tuning, rarely pretraining) only as far as evals require; choose models by quality, latency and cost per successful task with routing; buy commodity and build differentiators with an exit; compute unit economics and API vs self-host break-even including utilisation and ops; write NFRs; and record significant choices in one-page decision records.",
qa: [
 ["Prompting vs RAG vs fine-tuning?", "Prompting for behaviour the model already has; RAG for large, private or changing knowledge with citations; fine-tuning for consistent format, narrow tasks, or cheaper and faster small models.", ""],
 ["Does fine-tuning add knowledge?", "Not reliably; it mostly teaches behaviour and format. Use RAG for facts.", ""],
 ["When is long context better than RAG?", "Small, changing document sets that fit comfortably; otherwise RAG is cheaper and scales better.", ""],
 ["How do you choose a model?", "Run a shortlist on your own eval set; compare quality, p95 latency and cost per successful task; keep it behind an interface.", ""],
 ["What is cost per successful task?", "Cost per request × requests per task ÷ success rate.", ""],
 ["Name four cost levers.", "Prompt caching, routing to smaller models, shorter context, batch APIs (also output limits, fewer agent steps, distillation).", ""],
 ["When does self-hosting beat APIs?", "High, steady volume with good GPU utilisation, or non-cost needs like data residency, latency or customisation.", ""],
 ["Hidden costs of self-hosting?", "Ops engineers, peak capacity, redundancy, upgrades and evals.", ""],
 ["What goes into an ADR?", "Context, options, evidence, decision, consequences, and when to revisit.", ""],
 ["One-way vs two-way door decisions?", "Two-way are cheap to reverse (decide fast); one-way are costly to reverse (gather evidence).", ""],
 ["What should you buy vs build?", "Buy commodity (model APIs, OCR, observability); build differentiators (domain retrieval, evals, workflows, integrations).", ""],
 ["Name AI-specific NFRs.", "TTFT and total latency, eval quality thresholds, cost budgets, provider fallback, data residency.", ""]
],
gloss: [
 ["ADR", "Architecture decision record: a short document of one decision."],
 ["Two-way door", "A decision that's cheap to reverse."],
 ["Solution ladder", "Prompt → long context → RAG → fine-tune → pretrain."],
 ["Distillation", "Training a small model to imitate a large one on a task."],
 ["Routing", "Sending each request to the cheapest model that can handle it."],
 ["Unit economics", "Cost and value per unit, such as per task or per user."],
 ["Cost per successful task", "Total cost divided by tasks completed successfully."],
 ["TCO", "Total cost of ownership, including people and operations."],
 ["Break-even", "The volume where two options cost the same."],
 ["Utilisation", "Share of time GPUs are doing useful work."],
 ["NFR", "Non-functional requirement: latency, uptime, cost, compliance."],
 ["Vendor lock-in", "Being stuck with a supplier because switching is costly."]
]
};
