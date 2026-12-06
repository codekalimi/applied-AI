window.NOTES = {
brand: "Lesson 02 · LLM API engineering",
footer: "Lesson 2 of the AI Skills Gap course, written for this site. It covers the production engineering around an LLM call that practical interview rounds test: async Python, structured outputs, streaming, retries, rate limits, caching, and the shape of a small LLM service. Code samples are provider-neutral sketches; check your provider's SDK for exact names.",
hero: {
 h1: "An LLM call is a slow, flaky, expensive remote call that returns text you can't fully trust. Production LLM engineering is everything you wrap around it.",
 lead: "Courses 1–6 teach <i>what</i> to ask the model. This lesson covers <i>how</i> to call it in production: <b>async Python</b> for concurrency, <b>structured outputs</b> validated with Pydantic, <b>streaming</b> for fast-feeling answers, <b>retries with backoff and jitter</b>, <b>rate limits and token budgets</b>, <b>prompt and response caching</b>, and a <b>FastAPI service</b> with timeouts, tracing and tests.",
 three: "Treat every model call like a call to an unreliable payment gateway: set timeouts, retry only retryable errors with exponential backoff and jitter, cap concurrency, and log tokens and latency. Never parse free text when you need data; ask for a schema and validate it, with one repair attempt. Stream tokens to users, cache static prompt prefixes, and keep business logic in a thin, testable service around the model.",
 stations: [["why", "Why it's hard", "Slow, flaky, costly"], ["async", "Async Python", "Concurrency for I/O", 1], ["structured", "Structured outputs", "Schemas + Pydantic"], ["streaming", "Streaming", "Time to first token"], ["retries", "Retries", "Backoff + jitter", 1], ["limits", "Rate limits + tokens", "RPM, TPM, budgets"], ["caching", "Caching", "Prompt, exact, semantic"], ["service", "The service", "FastAPI shape"]]
},
sections: [
{id: "why", nav: "Why", part: "The nature of an LLM call", h2: "Seconds of latency, frequent transient errors, a bill per token, and a different answer each time",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Property</th><th>Typical</th><th>Engineering answer</th></tr></thead><tbody>
 <tr><td data-l="Property"><b>Latency</b></td><td data-l="Typical">0.3–2 s to the first token, then tens of tokens per second; long answers take 10 s+</td><td data-l="Engineering answer">Streaming, async, smaller models where possible</td></tr>
 <tr><td data-l="Property"><b>Errors</b></td><td data-l="Typical">Rate limits (429), overloaded or server errors (5xx), timeouts</td><td data-l="Engineering answer">Retries with backoff, fallbacks, circuit breakers</td></tr>
 <tr><td data-l="Property"><b>Cost</b></td><td data-l="Typical">Billed per input and output token; output tokens cost more</td><td data-l="Engineering answer">Caching, shorter prompts, routing, max_tokens</td></tr>
 <tr><td data-l="Property"><b>Output</b></td><td data-l="Typical">Text, sometimes malformed, sometimes wrong</td><td data-l="Engineering answer">Schemas, validation, evals, guardrails</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="analogy"><h4>Analogy: ordering from a busy dhaba by phone</h4><p>The line is sometimes busy (rate limit), sometimes drops (timeout), each dish costs money (tokens), and the order sometimes arrives slightly different from what you asked (non-determinism). A good canteen manager calls back politely, doesn't flood the line, writes the order on a form (schema), and checks the delivery before serving it.</p></div>
 <div class="say"><h4>Interview framing</h4><p>"I treat the LLM as an unreliable dependency: timeouts, retries, validation, observability. The prompt is maybe 20% of the work."</p></div>
 </div></div>`},
{id: "async", nav: "Async", part: "Async Python for LLM workloads", h2: "LLM calls spend almost all their time waiting; async lets one process wait on hundreds at once",
 html: `<div class="two"><div>
 <p>A model call is <b>I/O-bound</b>: your CPU sits idle while the provider works. With <code>asyncio</code>, one event loop can keep many calls in flight. Use a <b>semaphore</b> to cap concurrency so you don't blow through rate limits.</p>
 <pre><code>import asyncio

sem = asyncio.Semaphore(8)            # at most 8 calls in flight

async def classify(ticket: str) -&gt; str:
    async with sem:
        resp = await client.generate(  # provider SDK's async call
            prompt=f"Classify: {ticket}", timeout=30)
        return resp.text

async def main(tickets):
    return await asyncio.gather(*(classify(t) for t in tickets))</code></pre>
 <div class="card" style="margin-top:14px"><h4>Gotchas</h4><ul class="clean"><li>One blocking call (a sync SDK, <code>requests</code>, heavy CPU work) freezes the whole loop. Use async clients or <code>asyncio.to_thread</code>.</li><li><code>gather</code> without <code>return_exceptions=True</code> fails fast on the first error; decide which you want.</li><li>For CPU-heavy work (parsing PDFs, embeddings on CPU) use processes or a worker queue, not async.</li></ul></div>
 </div><div data-w="asyncsim"></div></div>`},
{id: "structured", nav: "Structured", part: "Structured outputs", h2: "When you need data, ask for a schema and validate it; never regex free text",
 html: `<div class="two"><div>
 <pre><code>from pydantic import BaseModel, Field
from typing import Literal

class Triage(BaseModel):
    category: Literal["billing", "bug", "how_to", "other"]
    urgency: int = Field(ge=1, le=5)
    summary: str = Field(max_length=200)

raw = await client.generate(prompt, response_schema=Triage)  # or tool calling
try:
    t = Triage.model_validate_json(raw.text)
except ValidationError as e:
    # one repair attempt: send the error back to the model
    raw = await client.generate(repair_prompt(raw.text, e), response_schema=Triage)
    t = Triage.model_validate_json(raw.text)</code></pre>
 </div><div>
 <div class="card"><h4>Three ways to get structure</h4><ul class="clean"><li><b>Native structured outputs</b>: the provider constrains decoding to your JSON schema. Most reliable when available.</li><li><b>Tool or function calling</b>: the schema is a tool's parameters; the model "calls" it with arguments.</li><li><b>Prompt + JSON mode</b>: ask for JSON and validate. Least reliable; always validate.</li></ul></div>
 <div class="card"><h4>Design tips</h4><ul class="clean"><li>Use <b>enums</b> (<code>Literal</code>) for categories so the output can't drift.</li><li>Keep schemas flat and small; deep nesting raises error rates.</li><li>Valid JSON can still be <b>wrong</b>: a perfectly formatted wrong category still needs evals.</li></ul></div>
 <div class="analogy"><h4>Analogy: a printed form vs a letter</h4><p>Ask a customer to write a letter and you'll spend hours reading it. Give them a form with tick-boxes and you can process it instantly, and spot an empty box at a glance.</p></div>
 </div></div>`},
{id: "streaming", nav: "Streaming", part: "Streaming", h2: "Users judge speed by the first word, not the last; stream tokens as they arrive",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>TTFT</b> (time to first token) is what users feel. <b>Total time</b> matters for background jobs.</li><li>Providers stream with <b>Server-Sent Events (SSE)</b>: a long HTTP response sending small chunks.</li><li>Pass the stream through your backend to the browser (FastAPI <code>StreamingResponse</code>), don't buffer it.</li><li>If the user closes the tab, <b>cancel</b> the upstream call so you stop paying for tokens nobody reads.</li><li>Streaming JSON is awkward: either stream only text, or parse partial JSON carefully.</li></ul>
 <pre><code>@app.post("/chat")
async def chat(req: ChatRequest):
    async def tokens():
        async for chunk in client.stream(req.prompt):
            yield f"data: {chunk.text}\\n\\n"
    return StreamingResponse(tokens(), media_type="text/event-stream")</code></pre>
 </div><div>
 <div class="analogy"><h4>Analogy: a cricket commentator</h4><p>You'd rather hear ball-by-ball commentary as it happens than wait for a full match report at the end, even though the report takes the same time to write.</p></div>
 <div class="card"><h4>Numbers to know</h4><p>A 500-token answer at 50 tokens per second takes 10 s. Without streaming the user stares at a spinner for 10 s; with streaming they start reading after about 0.5 s.</p></div>
 <div class="card bad"><h4>Guardrail catch</h4><p>If output must pass a safety check before display, you either check in chunks (sentence by sentence) or give up some streaming. Decide this up front.</p></div>
 </div></div>`},
{id: "retries", nav: "Retries", part: "Retries, backoff and fallbacks", h2: "Retry only what can succeed next time, wait longer each time, add randomness, and stop",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Error</th><th>Retry?</th></tr></thead><tbody>
 <tr><td data-l="Error">429 rate limited</td><td data-l="Retry?">Yes, honour the <code>retry-after</code> header if sent</td></tr>
 <tr><td data-l="Error">500, 502, 503, overloaded</td><td data-l="Retry?">Yes, with backoff</td></tr>
 <tr><td data-l="Error">Timeout, connection reset</td><td data-l="Retry?">Yes, if the call is safe to repeat</td></tr>
 <tr><td data-l="Error">400 bad request, 401, 403</td><td data-l="Retry?">No: fix the request or the key</td></tr>
 <tr><td data-l="Error">Context too long</td><td data-l="Retry?">No: trim the input, then call again</td></tr>
 </tbody></table></div>
 <div class="card" style="margin-top:14px"><h4>Full jitter</h4><p>wait = random(0, min(cap, base × 2<sup>attempt</sup>)). Without randomness, a thousand clients that failed together retry together, and knock the service over again (the thundering herd).</p></div>
 <div class="card"><h4>Beyond retries</h4><ul class="clean"><li><b>Fallback model</b>: after N failures, try another provider or a smaller model.</li><li><b>Circuit breaker</b>: if most calls fail, stop calling for a while and fail fast.</li><li><b>Idempotency</b>: if a retry could trigger an action twice (send email, charge card), use an idempotency key.</li></ul></div>
 </div><div data-w="backoff"></div></div>`},
{id: "limits", nav: "Limits", part: "Rate limits and token budgets", h2: "Providers limit requests per minute and tokens per minute; your context window limits each call",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>RPM</b> (requests per minute) and <b>TPM</b> (tokens per minute, input + output) are separate limits; long prompts hit TPM first.</li><li>Client-side <b>token bucket</b>: refill tokens at your allowed rate, and make each call take its estimated tokens before it starts. Smooths bursts instead of hitting 429s.</li><li>Put batch jobs on a <b>queue</b> with lower priority than live users. Many providers offer cheaper <b>batch APIs</b> for work that can wait hours.</li><li><b>Token budget per call</b>: system prompt + history + retrieved context + question + <code>max_tokens</code> for the answer must fit the context window, and should stay well inside it (quality drops in very long contexts).</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a metro turnstile</h4><p>The station lets in so many people per minute. A smart crowd manager meters people in steadily rather than letting everyone rush at once and jam the gates.</p></div>
 <div class="card"><h4>Count tokens, don't guess</h4><p>Use the provider's tokenizer or token-counting endpoint. A rough English rule is about 4 characters per token; Indian languages often take more tokens per word, which affects both cost and limits.</p></div>
 </div></div>`},
{id: "caching", nav: "Caching", part: "Caching", h2: "Three caches with very different risks: provider prompt cache, exact response cache, semantic cache",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Cache</th><th>How it works</th><th>Saves</th><th>Risk</th></tr></thead><tbody>
 <tr><td data-l="Cache"><b>Prompt (prefix) caching</b></td><td data-l="How it works">The provider reuses computation for an identical prompt prefix (system prompt, tools, long documents). Put static content first, changing content last.</td><td data-l="Saves">Big input-cost discount and lower TTFT on cache hits</td><td data-l="Risk">Almost none; any change early in the prompt breaks the prefix</td></tr>
 <tr><td data-l="Cache"><b>Exact response cache</b></td><td data-l="How it works">Hash (model, prompt, parameters) → stored answer, e.g. in Redis.</td><td data-l="Saves">The whole call</td><td data-l="Risk">Stale answers; only useful when identical requests repeat</td></tr>
 <tr><td data-l="Cache"><b>Semantic cache</b></td><td data-l="How it works">Embed the question; if a stored question is similar enough, return its answer.</td><td data-l="Saves">The whole call for paraphrases</td><td data-l="Risk">"Cancel my order" ≈ "Don't cancel my order": wrong answers. Needs a high threshold and per-user scoping.</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: a tea stall</h4><p>Keeping the milk and tea leaves already boiling (prompt cache) is always smart. Keeping a few cups ready for the regulars' usual order (exact cache) works. Handing someone a cup because their order <i>sounded</i> similar (semantic cache) sometimes gives sugar to a diabetic.</p></div>
 <div class="card"><h4>Prompt layout for caching</h4><ol class="steps"><li>Tools and system instructions (static)</li><li>Long reference documents (static per session)</li><li>Conversation history (grows)</li><li>The new user message (changes every call)</li></ol></div></div>`},
{id: "service", nav: "Service", part: "Putting it together", h2: "A thin FastAPI service: validate in, call with guards, validate out, log everything",
 html: `<div class="two"><div data-w="svcsteps"></div>
 <div><div class="card"><h4>Testing an LLM service</h4><ul class="clean"><li><b>Unit tests</b> with a fake model client: retries, parsing, timeouts, error paths.</li><li><b>Recorded responses</b> (fixtures) for integration tests, so CI doesn't call the real API.</li><li><b>Eval suite</b> on a golden set in CI for prompt or model changes (Course 5).</li></ul></div>
 <div class="card"><h4>Log per call</h4><p>Trace ID, model, prompt version, input and output tokens, latency (TTFT and total), cache hit, retries, error type, cost. You'll need every one of these during the first incident.</p></div>
 <div class="card"><h4>Libraries worth knowing</h4><p>Pydantic, FastAPI, httpx, tenacity (retries), Instructor or provider SDKs for structured outputs, LiteLLM (multi-provider client), OpenTelemetry for traces.</p></div></div></div>`}
],
widgets: {
 asyncsim: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Sequential vs concurrent calls</h4>
  <label class="field"><span>Number of calls: <b id="vn">100</b></span><input type="range" id="n" min="10" max="1000" step="10" value="100"></label>
  <label class="field"><span>Latency per call: <b id="vl">2.0</b> s</span><input type="range" id="l" min="0.5" max="10" step="0.5" value="2"></label>
  <label class="field"><span>Concurrency limit (semaphore): <b id="vc">8</b></span><input type="range" id="c" min="1" max="64" step="1" value="8"></label>
  <label class="field"><span>Provider limit: <b id="vr">300</b> requests per minute</span><input type="range" id="r" min="30" max="3000" step="30" value="300"></label>
  <div class="ctx" id="aout"></div>`;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const n = g("n"), l = g("l"), c = g("c"), r = g("r");
   ["n", "c", "r"].forEach(k => el.querySelector("#v" + k).textContent = g(k)); el.querySelector("#vl").textContent = l.toFixed(1);
   const seq = n * l, conc = Math.max(Math.ceil(n / c) * l, n / r * 60);
   const limited = n / r * 60 > Math.ceil(n / c) * l;
   const fmt = s => s >= 120 ? (s / 60).toFixed(1) + " min" : s.toFixed(0) + " s";
   el.querySelector("#aout").innerHTML = [["Sequential", seq, ""], ["Async, concurrency " + c, conc, "o"]].map(([t, v, o]) => `<div class="ctxrow"><span>${t}</span><div class="t"><i class="${o}" style="width:${Math.max(2, v / seq * 100)}%"></i></div><span class="v">${fmt(v)}</span></div>`).join("") + `<p style="margin:8px 0 0">${limited ? "Now the <b>provider's rate limit</b> is the bottleneck: raising concurrency further only produces 429 errors." : "Raising concurrency helps until you hit the provider's rate limit."}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }},
 backoff: {type: "custom", render: el => {
  el.classList.add("demo");
  el.innerHTML = `<h4>Exponential backoff with full jitter</h4>
  <label class="field"><span>Base delay: <b id="vb">1.0</b> s</span><input type="range" id="b" min="0.25" max="4" step="0.25" value="1"></label>
  <label class="field"><span>Cap: <b id="vk">30</b> s</span><input type="range" id="k" min="5" max="120" step="5" value="30"></label>
  <label class="field"><span>Max attempts: <b id="vm">6</b></span><input type="range" id="m" min="2" max="10" step="1" value="6"></label>
  <div class="row"><button id="rr">Roll new random waits</button></div>
  <div class="ctx" id="bout" style="margin-top:10px"></div>`;
  const draw = () => { const g = id => +el.querySelector("#" + id).value; const b = g("b"), k = g("k"), m = g("m");
   el.querySelector("#vb").textContent = b.toFixed(2); el.querySelector("#vk").textContent = k; el.querySelector("#vm").textContent = m;
   let tot = 0; const rows = [];
   for (let a = 0; a < m - 1; a++) { const ceil = Math.min(k, b * 2 ** a), w = Math.random() * ceil; tot += w; rows.push(`<div class="ctxrow"><span>Wait before retry ${a + 1}</span><div class="t"><i style="width:${ceil / k * 100}%;opacity:.35"></i></div><span class="v">${w.toFixed(1)} s of max ${ceil.toFixed(1)}</span></div>`); }
   el.querySelector("#bout").innerHTML = rows.join("") + `<p style="margin:8px 0 0">Total waiting in the worst case here: <b>${tot.toFixed(1)} s</b>. For a live user, keep this short (2–3 attempts) and fall back; for batch jobs, allow more.</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); el.querySelector("#rr").addEventListener("click", draw); draw(); }},
 svcsteps: {type: "steps", title: "One request through a production LLM endpoint", items: [
  ["Validate input", "<p>Pydantic request model: lengths, allowed fields, user ID. Reject early; it's free.</p>"],
  ["Build the prompt", "<p>Versioned template from a registry or file; static parts first for prompt caching; count tokens and trim history to budget.</p>"],
  ["Call with guards", "<p>Async client, timeout, semaphore, token bucket, retries with jitter, fallback model, circuit breaker.</p>"],
  ["Validate output", "<p>Parse into a Pydantic model; one repair attempt; then a safe fallback answer or error.</p>"],
  ["Stream or return", "<p>Stream text to the user; cancel upstream on disconnect.</p>"],
  ["Log and meter", "<p>Trace ID, tokens, latency, cost, cache hit, prompt version. Feed dashboards and per-tenant billing.</p>"]]}
},
oneline: "Production LLM engineering wraps each call in async concurrency with a semaphore, timeouts, retries of only retryable errors with exponential backoff and full jitter, fallbacks and circuit breakers; asks for schemas validated with Pydantic plus one repair attempt; streams tokens and cancels on disconnect; respects RPM and TPM with a token bucket and token budgets; uses prefix-friendly prompt layouts for caching; and logs tokens, latency and cost per call.",
qa: [
 ["Why use async for LLM calls?", "They're I/O-bound; one event loop can keep many calls in flight while waiting.", ""],
 ["Why add a semaphore?", "To cap concurrency so you don't exceed provider rate limits or your own resources.", ""],
 ["Which errors should you retry?", "429, 5xx, overloaded and timeouts (if idempotent). Not 400, 401, 403 or context-length errors.", ""],
 ["What is full jitter?", "Waiting a random time between 0 and the exponential backoff ceiling, so clients don't retry in sync.", ""],
 ["What's a circuit breaker?", "A switch that stops calling a failing dependency for a while and fails fast instead.", ""],
 ["How do you get reliable structured output?", "Native structured outputs or tool calling with a schema, validate with Pydantic, one repair retry.", ""],
 ["Why stream responses?", "Users feel time to first token; streaming makes a 10-second answer start in under a second.", ""],
 ["What are RPM and TPM?", "Requests per minute and tokens per minute limits; long prompts usually hit TPM first.", ""],
 ["How do you lay out a prompt for prefix caching?", "Static content (tools, system prompt, documents) first; changing content (new message) last.", ""],
 ["What's the danger of semantic caching?", "Similar-looking questions with different meanings get the wrong cached answer.", ""],
 ["What would you log for each LLM call?", "Trace ID, model, prompt version, tokens in and out, latency, cache hit, retries, errors, cost.", ""],
 ["How do you test code that calls an LLM?", "Fake clients for unit tests, recorded responses for integration tests, and an eval suite for quality.", ""]
],
gloss: [
 ["asyncio", "Python's library for running many waiting tasks concurrently in one thread."],
 ["Semaphore", "A counter that limits how many tasks run at once."],
 ["Pydantic", "A Python library that validates data against typed models."],
 ["Structured outputs", "Model output constrained to a schema such as JSON."],
 ["SSE", "Server-Sent Events: streaming chunks over one HTTP response."],
 ["TTFT", "Time to first token."],
 ["Exponential backoff", "Waiting longer after each failed attempt."],
 ["Jitter", "Random variation added to wait times."],
 ["Circuit breaker", "Stops calls to a failing service for a while."],
 ["Idempotency key", "An ID that makes repeating a request safe."],
 ["RPM / TPM", "Requests and tokens per minute limits."],
 ["Token bucket", "A rate limiter that refills allowance at a fixed rate."],
 ["Prompt caching", "Provider reuse of an identical prompt prefix to save cost and time."],
 ["Semantic cache", "Returning stored answers for similar questions using embeddings."]
]
};
