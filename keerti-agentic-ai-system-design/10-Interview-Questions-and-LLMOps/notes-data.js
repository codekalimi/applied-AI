window.NOTES = {
brand: "Lesson 10 · Interviews + LLMOps",
footer: "A visual explanation of Days 14 and 15 of Keerti Purswani's Agentic AI System Design course (Educosys), written from the class recordings and the Day 14 whiteboard. Day 15 was project demos and an interview discussion.",
hero: {
 h1: "Interviewers test whether you can run an agent, not just build one: why it fails, why it's slow, which document wins, how you ship a prompt change safely. Day 14 answers the common questions and introduces LLMOps.",
 lead: "The interview half covers <b>harness reliability</b> (95% per step compounds: <b>0.95ⁿ</b>), <b>error handling</b> (retryable vs non-retryable, backoff, fallbacks), <b>tool selection</b>, a <b>slow system</b> (traffic vs per-request bottlenecks), <b>conflicting documents</b>, <b>precision vs recall</b>, <b>latency metrics</b> (TTFT, tokens per second), <b>harness engineering</b>, <b>quantization vs fine-tuning</b>, and <b>citations</b>. The LLMOps half: what's different from DevOps and MLOps, the thumb rule <b>version everything</b>, <b>offline and online evals</b>, an <b>eval-gated pipeline</b>, and <b>rollout strategies</b> (canary, blue-green, A/B, shadow).",
 three: "Agents fail by compounding: every extra step multiplies the chance of failure, so shorten chains, retry only retryable errors with backoff, and fall back gracefully. Diagnose slowness by separating traffic from per-request work and profiling each stage. In production, version prompts, models, knowledge bases, workflows and tool definitions; gate every change on offline evals against a golden set; roll out gradually with canary or shadow deployments; and keep watching online evals.",
 stations: [["cascade", "Cascading failure", "0.95ⁿ", 1], ["errors", "Errors + fallbacks", "Retry or not"], ["tools", "Tool selection", "Descriptions, priority"], ["slow", "Slow system", "Find the bottleneck", 1], ["rag", "RAG questions", "Conflicts, P/R, citations"], ["latency", "Latency + models", "TTFT, quantization"], ["llmops", "LLMOps", "Version everything", 1], ["rollout", "Evals + rollout", "Gate, canary, shadow", 1]]
},
sections: [
{id: "live", nav: "From the class", part: "From the live classes", h2: "Clarifications from the Day 14 and Day 15 sessions",
 html: `<div class="grid2">
 <div class="card"><h4>Keep answers generic first</h4><p>"Try to keep your answers more generic and then say: in this particular case, this makes sense." E.g. for conflicts, list metadata options (version, timestamp, source, authority), then pick one for the scenario.</p></div>
 <div class="card"><h4>Use the vocabulary</h4><p>When asked about latency, say TTFT and tokens per second; when asked about the agent's scaffolding, say "harness". "If you want to sound smart, use these terms", but only with the reasoning behind them.</p></div>
 <div class="card"><h4>Same deployment process, new gates</h4><p>"The deployment process is the same; it's just that before pushing you have offline evals and after pushing you have online evals." Dev makes a change → offline evals → staging → rollout.</p></div>
 <div class="card"><h4>RAGAS and DeepEval together</h4><p>"In most production systems both are used": RAGAS for retrieval, DeepEval for end-to-end tests. The demo ran test files (RAG pipeline, codebase agent) in CI; the golden dataset's quality decides how much the tests tell you.</p></div>
 <div class="card"><h4>Day 15: structured thinking wins</h4><p>For "summarise a huge PDF", don't jump to a solution: ask cross-questions first (size, structure, what output), then propose e.g. chunked summaries by heading and topic combined into a short summary. "Structured thought process is the key thing."</p></div>
 <div class="card"><h4>Read your production logs</h4><p>Quality can drift with no code change because users start asking about new topics or products. Watch query patterns in logs and add those queries to the golden set. Projects also showed memory separation per user and saying "I don't know" instead of confidently guessing.</p></div>
 </div>`},
{id: "cascade", nav: "Cascading", part: "Interview: reliability of the harness", h2: "Each step 95% reliable sounds good, until you chain them",
 html: `<div class="two"><div>
 <p>If tool 1, tool 2 and tool 3 are each 95% reliable, the chain is 0.95 × 0.95 × 0.95 ≈ <b>86%</b>. Ten steps: <b>60%</b>. Twenty: <b>36%</b>. This <b>cascading effect</b> is why long agent chains feel flaky even when every part tests well.</p>
 <div data-w="cascade"></div>
 </div><div>
 <div class="analogy"><h4>Analogy: a relay race</h4><p>Even if each runner drops the baton only 1 time in 20, a race with 10 handovers fails far more often. Fewer handovers, or catching the baton when it drops (retries, fallbacks), wins races.</p></div>
 <ul class="clean"><li>Shorten chains; prefer deterministic code for steps that don't need an LLM.</li><li>Validate outputs between steps.</li><li>Retry and fall back at each step.</li></ul>
 </div></div>`},
{id: "errors", nav: "Errors", part: "Interview: error handling", h2: "Retry what might succeed next time; don't retry what never will",
 html: `<div class="grid2"><div class="card"><h4>Retryable</h4><ul class="clean"><li>429 too many requests, timeouts, 5xx.</li><li>Retry with <b>exponential backoff</b> (1 s, 2 s, 4 s…) plus jitter, and a cap ("till max retries").</li></ul></div>
 <div class="card bad"><h4>Non-retryable</h4><ul class="clean"><li>Auth errors (401/403), bad request headers or body (400).</li><li>Retrying wastes time and money; fix or report.</li></ul></div></div>
 <div class="grid2" style="margin-top:12px"><div class="card good"><h4>Fallbacks</h4><p><b>Fallback tools</b> (a second search provider), fallback models, and <b>fail gracefully</b> with a clear message instead of a crash.</p></div>
 <div class="card"><h4>Tool output middleware</h4><p>Check and clean tool outputs (size, errors, format) before they reach the model, so one bad response doesn't derail the run.</p></div></div>`},
{id: "tools", nav: "Tool selection", part: "Interview: the agent picks the wrong tool", h2: "The LLM picks tools from natural-language descriptions, so fix the descriptions",
 html: `<div class="two"><div>
 <p>The model sees the query plus a list of tools (name, description, arguments) and chooses in "natural language". If it picks wrong:</p>
 <ul class="clean"><li>Improve the <b>main tool's docstring</b> and the <b>fallback tool's docstring</b> (when to use, when not to).</li><li>State <b>priority</b> in the prompt ("use search_codebase first; use web_search only if…").</li><li>Reduce the number of tools shown (lesson 07).</li><li>Add examples; test tool-selection accuracy in evals.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: labelled switches</h4><p>If the switchboard labels say "switch 1, switch 2", guests turn on the wrong fan. Label them "bedroom fan" and "balcony light" and they get it right.</p></div>
 </div></div>`},
{id: "slow", nav: "Slow system", part: "Interview: the system is slow", h2: "First ask: too much traffic, or each request too slow?",
 html: `<div class="grid2"><div class="card"><h4>1 · Traffic</h4><p>Throughput problem (queries per second). <b>Profile</b>, then: <b>caching</b>, <b>replicas</b>, <b>queuing</b> for spikes, rate limits.</p></div>
 <div class="card"><h4>2 · Each request takes too long</h4><p>Profile the stages: slow <b>retrieval</b>, <b>too many tool calls</b>, <b>too many model calls</b>, long prompts, big models. Fix the slowest stage first: parallel tool calls, fewer steps, smaller models for simple steps, streaming.</p></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: a slow restaurant</h4><p>Is the restaurant overcrowded (add tables, staff, a waiting list) or is each dish taking too long (find which station: chopping, cooking, plating)? The fixes are completely different.</p></div>`},
{id: "rag", nav: "RAG questions", part: "Interview: RAG questions", h2: "Conflicting documents, precision vs recall, and citations",
 html: `<div class="grid2"><div class="card"><h4>Conflicting documents</h4><p>Two documents disagree (old vs new policy). Use <b>metadata</b>: <b>version</b>, <b>timestamp</b>, <b>source</b>, <b>authority level</b>. Filter to the latest/most authoritative, or show both with dates.</p></div>
 <div class="card"><h4>Precision vs recall</h4><p>Precision ≈ accuracy of what you return; recall ≈ completeness (fetch everything relevant). RAG pattern: <b>high recall</b> first (retrieve wide), then <b>re-rank</b> for <b>high precision</b>, then send to the LLM.</p></div>
 <div class="card"><h4>Citations</h4><p>Store <code>document_id</code>, document name and <b>version</b> as chunk metadata, and ask the model to cite them so users can verify answers.</p></div>
 <div class="card"><h4>Freshness</h4><p>Re-indexing with <b>debouncing</b> (lesson 09) so updates don't thrash the index.</p></div></div>`},
{id: "latency", nav: "Latency + models", part: "Interview: latency, harness engineering, model choices", h2: "TTFT and tokens per second; harness engineering; quantization vs fine-tuning",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>TTFT</b> (time to first token): how long until the user sees something; improved by <b>streaming</b>, shorter prompts, prompt caching.</li><li><b>TPS</b> (tokens per second): generation speed; total time ≈ TTFT + output tokens ÷ TPS.</li><li><b>Harness engineering</b>: everything around the LLM in an agent: prompt, context, memory (STM/LTM), tool definitions, loops, retries, guardrails. Most quality gains come from the harness, not the model.</li></ul>
 </div><div>
 <div class="grid2"><div class="card"><h4>Quantization</h4><p>32-bit → 8-bit (or 4-bit) weights: less space, cost and compute, slightly lower accuracy. For self-hosting.</p></div><div class="card"><h4>Fine-tuning</h4><p>Train the model on your data to change behaviour or style. Costs data, compute and maintenance; try prompting and RAG first.</p></div></div>
 </div></div>`},
{id: "llmops", nav: "LLMOps", part: "LLMOps", h2: "DevOps + MLOps + probabilistic behaviour: prompts, models, context, tools and knowledge all change outputs",
 html: `<div class="two"><div>
 <table class="stack"><tr><th></th><th>Focus</th></tr><tr><td>DevOps</td><td>Scaling, sharding, rollback; same input → same output</td></tr><tr><td>MLOps</td><td>Model lifecycle: train, deploy, monitor, retrain</td></tr><tr><td>LLMOps</td><td>DevOps + probabilistic outputs; prompt, model, context, tools, knowledge base</td></tr></table>
 <p style="margin-top:10px">Changing "You are an assistant" to "You are a software architect", or a model from 4.0 to 5.5, changes behaviour. Plus non-determinism, tool orchestration, long-running tasks, and cost.</p>
 </div><div>
 <div class="card good"><h4>Thumb rule: version everything</h4><ul class="clean"><li><b>Prompts</b> → git.</li><li><b>Model</b> name/version → config.</li><li><b>Knowledge base</b> → versioned (often a third-party store).</li><li><b>Agent workflow</b> and <b>tool definitions</b> → git.</li><li>DB schema → migrations.</li></ul></div>
 <div class="analogy"><h4>Analogy: a restaurant's recipe book</h4><p>If taste changes, you need to know whether the recipe, the supplier or the chef changed. Versioning every ingredient makes changes traceable and reversible.</p></div>
 </div></div>`},
{id: "rollout", nav: "Evals + rollout", part: "Evals and rollout strategies", h2: "Offline evals gate the deploy; online evals watch production; roll out gradually",
 html: `<div data-w="pipeline"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Canary</h4><p>5% → 25% → 50% → 100% of traffic, watching metrics at each step.</p></div><div class="card"><h4>Blue-green</h4><p>Two full environments; switch traffic at once and switch back to roll back.</p></div><div class="card"><h4>A/B testing</h4><p>50/50 split between variants (prompts, tools, models, skills) to compare outcomes.</p></div><div class="card"><h4>Shadow deployment</h4><p>The new version gets a copy of real traffic but its answers aren't shown; compare offline with no user risk.</p></div></div>`}
],
widgets: {
 cascade: {type: "custom", render(el) {
  el.innerHTML = `<div class="card"><h4>Chain reliability</h4><label>Per-step success: <b id="cp">95</b>%</label><input type="range" min="80" max="100" value="95" id="cr" style="width:100%"><label>Steps: <b id="cs">5</b></label><input type="range" min="1" max="30" value="5" id="cn" style="width:100%"><p style="margin-top:8px">Whole chain succeeds: <b id="co"></b></p></div>`;
  const f = () => { const p = +el.querySelector('#cr').value, n = +el.querySelector('#cn').value; el.querySelector('#cp').textContent = p; el.querySelector('#cs').textContent = n; el.querySelector('#co').textContent = (Math.pow(p / 100, n) * 100).toFixed(1) + "%"; };
  el.querySelectorAll('input').forEach(i => i.oninput = f); f(); }},
 pipeline: {type: "steps", title: "An eval-gated release", items: [
  ["1 · Trigger", "<p>A developer changes a prompt, model, tool definition or workflow.</p>"],
  ["2 · Offline evals", "<p>Run the golden dataset (query + reference answer) with RAGAS for retrieval/RAG metrics and DeepEval-style tests.</p>"],
  ["3 · Threshold", "<p>Only if scores meet the threshold does the change proceed (push to GitHub, CI passes).</p>"],
  ["4 · Staging", "<p>Deploy to staging; smoke tests.</p>"],
  ["5 · Gradual rollout", "<p>Canary or shadow deployment in production.</p>"],
  ["6 · Online evals", "<p>After deploy: sampled LLM-judge scores, user feedback, latency, cost; production failures go back into the golden set.</p>"]]}
},
oneline: "Agent reliability compounds (0.95ⁿ), so shorten chains and retry only retryable errors with backoff and fallbacks; diagnose slowness as traffic vs per-request; resolve conflicting documents with metadata; retrieve for recall then re-rank for precision; and run LLMOps by versioning prompts, models, knowledge, workflows and tools, gating changes on offline evals, rolling out by canary/blue-green/A/B/shadow, and watching online evals.",
qa: [
 ["Why do long agent chains fail so often?", "Reliability multiplies: 0.95 per step over 10 steps is about 60%.", ""],
 ["Which errors should you retry?", "429s, timeouts and 5xx with exponential backoff and a cap; not auth or bad-request errors.", ""],
 ["The agent picks the wrong tool. What do you do?", "Improve tool descriptions, state priority, reduce tools, add examples, evaluate selection.", ""],
 ["The system is slow. How do you approach it?", "Separate traffic (caching, replicas, queues) from per-request latency (profile retrieval, tool and model calls).", ""],
 ["Two documents conflict. What do you do?", "Use version, timestamp, source and authority metadata to filter or present both with context.", ""],
 ["Precision or recall for retrieval?", "High recall first, then re-rank for precision.", ""],
 ["What are TTFT and TPS?", "Time to first token and tokens per second; streaming improves perceived latency.", ""],
 ["Quantization vs fine-tuning?", "Quantization shrinks weights for cheaper inference with some accuracy loss; fine-tuning changes behaviour with training.", ""],
 ["How is LLMOps different from DevOps?", "Outputs are probabilistic and depend on prompts, models, context, tools and knowledge, all of which need versioning and evals.", ""],
 ["How do you safely ship a prompt change?", "Version it, run offline evals against a threshold, deploy to staging, canary or shadow rollout, monitor online evals.", ""]
],
gloss: [
 ["Cascading failure", "Per-step failure rates compounding over a chain."],
 ["Exponential backoff", "Waiting longer between each retry."],
 ["Retryable error", "One that may succeed on retry (429, timeout, 5xx)."],
 ["Fallback", "An alternative tool or model used when the main one fails."],
 ["Throughput", "Requests handled per second."],
 ["Profiling", "Measuring time spent in each stage."],
 ["Authority level", "Metadata ranking how trustworthy a source is."],
 ["TTFT", "Time to first token."],
 ["TPS", "Tokens per second generated."],
 ["Harness engineering", "Designing everything around the LLM in an agent."],
 ["Quantization", "Lower-precision weights for cheaper inference."],
 ["LLMOps", "Operating LLM applications in production."],
 ["Offline / online evals", "Tests before deploy / monitoring after deploy."],
 ["Canary deployment", "Gradually shifting traffic to a new version."],
 ["Shadow deployment", "Running a new version on copied traffic without showing results."]
]
};
