window.NOTES = {
brand: "Sprint 1 · Retrieval quality",
footer: "A visual explanation of Sprint 1 of the End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI), written from the sprint's written lessons, the course repository (week 2 notebooks and the API code) and the sprint review recording. Model names follow the course code at the time.",
hero: {
 h1: "Retrieval quality sets the ceiling for every answer. Sprint 1 raises it with clean data, smart chunks, hybrid search, re-ranking and prompts you manage like code.",
 lead: "Sprint 1 improves the Sprint 0 shopping assistant. It covers a <b>robust ingestion pipeline</b> (retries, idempotency, dead-letter queues, checkpoints), <b>structured outputs</b> with Pydantic and Instructor (the answer now returns the <b>IDs of the products it used</b>, shown as cards in the UI), <b>chunking strategies</b> and <b>contextual embeddings</b>, <b>hybrid search</b> (dense + BM25 fused with <b>RRF</b> in Qdrant), <b>re-ranking</b> with Cohere, and <b>prompt management</b> with Jinja2 templates, YAML files and a prompt registry.",
 three: "Garbage in, garbage retrieved: clean and structure data before indexing. Combine semantic and keyword search, then let a stronger model re-rank a short list. Make outputs typed and prompts versioned, so the system is predictable and measurable.",
 stations: [["ingestion", "Ingestion pipeline", "Retries, idempotency, DLQ"], ["structured", "Structured outputs", "Pydantic + Instructor"], ["chunking", "Chunking", "Fixed, structural, semantic"], ["contextual", "Contextual embeddings", "Chunks that know their document"], ["hybrid", "Hybrid search", "Dense + BM25 + RRF", 1], ["rerank", "Re-ranking", "Cohere rerank", 1], ["prompting", "Context engineering", "Few-shot, CoT, chaining"], ["prompts", "Prompt management", "Jinja2, YAML, registry", 1]]
},
sections: [
{id: "ingestion", nav: "Ingestion", part: "The RAG data ingestion pipeline", h2: "A RAG system is only as good as its knowledge base, so treat ingestion as real data engineering",
 lead: "Raw data is full of noise: HTML tags, menus, footers, ads, duplicates. Cleaning directly improves retrieval. The lesson then treats ingestion like a production data pipeline.",
 html: `<div class="two"><div>
 <h4>Three kinds of documents</h4><ul class="clean"><li><b>Structured</b>: SQL tables, CSV, JSON with a schema. Easiest; often embed selected fields.</li><li><b>Semi-structured</b>: HTML pages, loose JSON/XML. Parse the structure, strip boilerplate.</li><li><b>Unstructured</b>: PDFs, DOCX, scans (OCR), emails, audio (transcription). Needs extraction tools.</li></ul>
 <h4>Batch or streaming?</h4><p><b>Batch</b> (scheduled jobs with Airflow, AWS Glue) is simpler and efficient when real-time isn't needed. <b>Streaming</b> (Kafka, Kinesis) keeps the index fresh within seconds, for prices and stock. Many systems mix both.</p>
 </div><div data-w="ingest"></div></div>
 <div class="analogy" style="margin-top:14px"><h4>Analogy: a ration shop's stock register</h4><p>Stock arrives from many trucks (sources). The clerk checks each sack before shelving (parse and validate), doesn't enter the same delivery twice (idempotency), puts torn sacks in a separate corner to inspect later (dead-letter queue), and notes the last truck processed so a power cut doesn't mean starting over (checkpoint).</p></div>`},
{id: "structured", nav: "Structured outputs", part: "Pydantic and structured outputs", h2: "Nine good JSON answers out of ten still breaks a pipeline; make the format a contract",
 html: `<div class="two"><div>
 <p>Free-form text is fine for chat, but code needs fields. Prompting "reply in JSON" works most of the time, which in production means it breaks some of the time: extra text, missing fields, wrong types. Structured output constrains or validates the response against a <b>schema</b>.</p>
 <h4>Four ways to get it</h4><ul class="clean"><li><b>Pydantic models</b> as the schema: types, required fields, nested models, custom validators.</li><li><b>Provider structured-output / function-calling modes</b> (e.g. OpenAI's parse with a schema).</li><li><b>LangChain output parsers</b>.</li><li><b>Instructor</b>: wraps the client, validates with Pydantic and <b>retries</b> with the validation error. The instructor's view: great for simpler systems without heavy chaining.</li></ul>
 <div class="card"><h4>What changed in the capstone</h4><p>The RAG answer now returns <code>answer</code> plus <code>references</code>: a list of <code>{id, description}</code> for products actually used. The backend looks up those IDs (image, price, rating) and the Streamlit UI shows them as product cards next to the answer.</p></div>
 </div><div>
 <div class="term"><span class="a">class</span> RAGUsedContext(BaseModel):
    id: str = Field(description=<span class="y">"ID of the item used to answer"</span>)
    description: str = Field(description=<span class="y">"Short description of the item"</span>)

<span class="a">class</span> RAGGenerationResponse(BaseModel):
    answer: str = Field(description=<span class="y">"Answer to the question."</span>)
    references: list[RAGUsedContext]

client = instructor.from_provider(<span class="y">"openai/..."</span>)   <span class="d"># as in the course code</span>
response = client.create(
    response_model=RAGGenerationResponse,
    messages=[{<span class="y">"role"</span>: <span class="y">"system"</span>, <span class="y">"content"</span>: prompt}])
response.references[0].id   <span class="d"># typed, validated</span></div>
 <div class="analogy"><h4>Analogy: a bank deposit slip</h4><p>A letter saying "please put some money in my account ending 42" makes the clerk guess. A slip with boxes for account number, amount and date can be processed without guessing, and the clerk rejects it on the spot if a box is empty.</p></div>
 <div class="card"><h4>Field descriptions are prompts</h4><p>The <code>description</code> on each field is sent to the model with the schema. Write them like instructions.</p></div>
 </div></div>`},
{id: "live", nav: "From the review", part: "From the live sprint review", h2: "The practical details the instructor added on the call",
 lead: "The sprint review spent most of its two hours on ingestion, indexing and chunking, with many questions. These points don't appear (or appear only briefly) in the written lessons.",
 html: `<div class="grid2">
 <div class="card"><h4>Product search is closer to search than to classic RAG</h4><p>For a shopping question, 10–20 items may be relevant; for research papers, maybe only 2–3 documents are. That changes how you set k and judge precision.</p></div>
 <div class="card"><h4>Ingestion operations</h4><ul class="clean"><li>Aggressive retries in a sequential pipeline <b>choke</b> it: back off.</li><li>Monitor the <b>dead-letter queue volume</b> and alert when it spikes above normal.</li><li>"Run in <b>batch</b> unless the business case really needs real time": streaming retries and DLQs are much harder.</li><li>Watch partial batch writes (one batch lands, the next fails): make writes idempotent.</li></ul></div>
 <div class="card"><h4>Cleaning examples</h4><ul class="clean"><li>Emails: drop signatures and quoted threads.</li><li>Simple PDF parsers lose headings and structure; layout-aware tools (the instructor compared Docling and LlamaCloud/LlamaParse) keep it.</li><li><b>OCR correction</b>: OCR leaves spelling errors; fix them, and check text-image consistency with a multimodal model.</li><li><b>PII redaction</b>: regular expressions, dedicated libraries or guardrail tools.</li></ul></div>
 <div class="card"><h4>Distance measures</h4><p><b>Cosine similarity</b> (the angle between vectors) is the default for text. <b>Dot product</b> also includes magnitude. <b>Euclidean</b> distance can mislead for text embeddings: two short vectors can look "close" even when their directions differ.</p></div>
 <div class="card"><h4>Index choice at scale</h4><p>Flat = 100% recall but linear time; avoid it beyond thousands of vectors. <b>HNSW for most cases</b>; IVF for very large (Google) scale but hard to tune; LSH works poorly at high dimensions. The embedding model and the index are independent choices.</p></div>
 <div class="card"><h4>More chunking tricks</h4><ul class="clean"><li><b>Section splitting</b> is near-universal for research-style documents.</li><li><b>Sentence window / small-to-big</b>: retrieve a small chunk, but pass it to the LLM with its neighbouring chunks or parent paragraph.</li><li>Tables and diagrams are hard to chunk; the instructor promised separate material.</li><li><b>Time-aware boosting</b>: store timestamps and boost recent records at retrieval.</li><li>Multilingual: test whether to translate queries or rely on a multilingual embedding model, and calibrate thresholds.</li></ul></div>
 </div>`},
{id: "chunking", nav: "Chunking", part: "Chunking strategies", h2: "Chunks must fit the embedding model and still make sense on their own",
 lead: "Embedding models have a context limit (OpenAI's text-embedding-3-small: 8,192 tokens), so long documents are split. But chunking also decides relevance: each chunk is retrieved alone, so it must be self-contained. Retrieved-chunk quality sets the ceiling on RAG quality.",
 html: `<div data-w="chunks"></div>
 <div class="grid2" style="margin-top:14px"><div class="analogy"><h4>Analogy: cutting a pizza</h4><p>Two huge pieces and nobody can take just what they want; a hundred crumbs and no piece has enough topping to taste. Fixed-size cutting ignores where the toppings are; structural and semantic cutting follow the toppings.</p></div>
 <div class="card"><h4>For the capstone</h4><p>Amazon product listings are short and naturally one item per chunk, so chunking matters less here than for long manuals, PDFs or reviews. The techniques matter as soon as you index long documents.</p></div></div>`},
{id: "contextual", nav: "Contextual embeddings", part: "Contextual embeddings and late chunking", h2: "Give every chunk a sentence of context about the document it came from",
 html: `<div class="two"><div>
 <p>A chunk like <i>"The bootcamp covers the end-to-end AI engineering workflow"</i> is ambiguous alone: which bootcamp? when? A query for "What is the SwirlAI bootcamp covering in July?" may never retrieve it.</p>
 <h4>Contextual retrieval (the approach Anthropic published)</h4><ol class="steps"><li>For each chunk, send the <b>whole document + the chunk</b> to an LLM: "situate this chunk within the document".</li><li>Prepend the short generated context to the chunk.</li><li>Embed the combined text (and index it for BM25 too).</li><li>At query time, search as usual: chunks now carry their context.</li></ol>
 <p>It costs an LLM call per chunk at indexing time; <b>prompt caching</b> of the document keeps that affordable.</p>
 <h4>Late chunking</h4><p>Embed the <b>whole document</b> with a long-context embedding model first, then split the token embeddings into chunks and pool them. Each chunk's vector was computed while "seeing" the full document, with no extra LLM calls.</p>
 </div><div>
 <div class="term"><span class="d"># prompt used per chunk (contextual retrieval)</span>
&lt;document&gt;
{{WHOLE_DOCUMENT}}
&lt;/document&gt;
Here is the chunk we want to situate within the whole document
&lt;chunk&gt;
{{CHUNK_CONTENT}}
&lt;/chunk&gt;
Give a short succinct context to situate this chunk within
the overall document for improving search retrieval.

<span class="d"># indexed text</span>
<span class="y">"From the SwirlAI End-to-End AI Engineering bootcamp, July
cohort syllabus: "</span> + chunk</div>
 <div class="analogy"><h4>Analogy: labelling photocopied pages</h4><p>A loose photocopy saying "fee: ₹5,000" is useless. Stamp the top with "Delhi Public School, Class 9, 2025 admission brochure" and anyone searching for it will find it.</p></div>
 <div class="card good"><h4>The lesson's recommended order</h4><p>Start simple (fixed size with overlap), evaluate, then move to structural or semantic chunking, then contextual embeddings, then hybrid search and re-ranking, measuring each step.</p></div>
 </div></div>`},
{id: "hybrid", nav: "Hybrid search", part: "Hybrid retrieval", h2: "Keyword search finds exact model numbers; vector search finds meaning. Run both and fuse",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Lexical (BM25)</b>: exact terms, rare words, names, codes ("WH-1000XM5"). Misses synonyms and paraphrases.</li><li><b>Semantic (dense vectors)</b>: meaning and synonyms ("noise cancelling" ≈ "ANC"). Can ignore a critical exact term.</li></ul>
 <p><b>Fusion</b>: scores from the two methods are on different scales (BM25 maybe 0–12, cosine 0–1), so a weighted sum needs normalisation (min-max or z-scores). <b>Reciprocal Rank Fusion (RRF)</b> avoids that by using ranks only: each list contributes <b>1 / (k + rank)</b>, typically k = 60. Items both methods rank highly rise; an item top-ranked by only one can still surface.</p>
 <div class="term"><span class="d"># course code: one Qdrant query, two prefetches, RRF fusion</span>
qdrant_client.query_points(
  collection_name=<span class="y">"Amazon-items-collection-01-hybrid-search"</span>,
  prefetch=[
    Prefetch(query=query_embedding, using=<span class="y">"text-embedding-3-small"</span>, limit=20),
    Prefetch(query=Document(text=query, model=<span class="y">"qdrant/bm25"</span>), using=<span class="y">"bm25"</span>, limit=20)],
  query=models.RrfQuery(rrf=models.Rrf(weights=[1, 1])),   <span class="d"># notebook also tried [3, 1]</span>
  limit=k)</div>
 </div><div data-w="rrf"></div></div>
 <p class="note">Trade-off: two searches instead of one (some latency and complexity), but engines like Qdrant run both in one request. The instructor notes hybrid helps most on long-tail and jargon-heavy queries.</p>`},
{id: "rerank", nav: "Re-ranking", part: "Re-ranking", h2: "Retrieve wide with a fast method, then let a slower, smarter model reorder the short list",
 html: `<div class="two"><div>
 <p>The recommender-systems pattern: fetch many candidates cheaply, then apply an expensive model only to the top few. E.g. retrieve 100, re-rank to the best 5 for the prompt.</p>
 <div class="scroll"><table class="stack"><thead><tr><th>Re-ranker</th><th>How</th><th>Trade-off</th></tr></thead><tbody>
 <tr><td data-l="Re-ranker"><b>Bi-encoder</b></td><td data-l="How">Embed query and docs separately with a stronger model; cosine score</td><td data-l="Trade-off">Fast, precomputable; misses fine-grained relevance</td></tr>
 <tr><td data-l="Re-ranker"><b>Cross-encoder</b></td><td data-l="How">Read query and document together; output one relevance score</td><td data-l="Trade-off">Most accurate; one forward pass per candidate, so adds latency and GPU cost</td></tr>
 <tr><td data-l="Re-ranker"><b>LLM-based</b></td><td data-l="How">Ask an LLM to score or order candidates</td><td data-l="Trade-off">Flexible, can follow instructions; slowest and priciest</td></tr>
 </tbody></table></div>
 <div class="card"><h4>Business-specific boosting</h4><p>After relevance, adjust scores with business rules: boost in-stock or highly rated items, recent content, sponsored products (clearly labelled), or penalise items users often return.</p></div>
 </div><div>
 <div class="term"><span class="d"># course notebook: Cohere rerank on the hybrid results</span>
cohere_client = cohere.ClientV2()
response = cohere_client.rerank(
    model=<span class="y">"rerank-v4.0-pro"</span>,       <span class="d"># as in the course notebook</span>
    query=query,
    documents=to_rerank,
    top_n=k)
reranked = [to_rerank[r.index] <span class="a">for</span> r <span class="a">in</span> response.results]</div>
 <div class="analogy"><h4>Analogy: shortlisting for a job</h4><p>HR screens 500 CVs in minutes with keywords (fast retrieval). Only the top 20 get a proper interview with the hiring manager (the cross-encoder), who reads each one carefully. Nobody interviews all 500.</p></div>
 </div></div>`},
{id: "prompting", nav: "Context engineering", part: "Prompt (context) engineering strategies", h2: "Prompting has become a discipline: examples, reasoning, voting and chaining",
 html: `<div data-w="strategies"></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>The guideline</h4><p>Try zero-shot first. Do error analysis. Add one or a few examples where the model misunderstands. Use reasoning techniques for multi-step problems. Measure each change against your eval set.</p></div>
 <div class="analogy"><h4>Analogy: training a new chef</h4><p>Zero-shot: "make a dosa". Few-shot: show three dosas first. Chain-of-thought: "talk me through each step as you cook". Self-consistency: three chefs cook it and you pick the version most agree on. Chaining: one chef makes batter, another cooks, another plates.</p></div></div>`},
{id: "prompts", nav: "Prompt management", part: "Scalable prompt management", h2: "Prompts are code: template them, store them in files, version them, register them",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Jinja2 templates</b>: variables, loops and conditionals inside prompts (e.g. different instructions when <code>buying_intent</code> is true; loop over retrieved documents).</li><li><b>YAML prompt files</b>: prompts live outside the code with metadata (name, version, description, author), so non-engineers can review them and changes show up in git diffs.</li><li><b>Pydantic models</b> to validate prompt configs.</li><li><b>Prompt registries</b> (the course uses LangSmith's): central storage with versions, pulled by name at runtime, linked to traces so you can compare results by prompt version.</li></ul>
 <div class="card"><h4>In the capstone</h4><p>The generation prompt moved to <code>prompts/retrieval_generation.yaml</code>, loaded by <code>prompt_template_config(yaml_path, key)</code> and rendered with Jinja2. A second helper, <code>prompt_template_registry(name)</code>, pulls the same prompt from the registry instead.</p></div>
 </div><div>
 <div class="term">metadata:
  name: Retrieval Generation Prompt
  version: 1.0.0
  description: Retrieval Generation Prompt for RAG Pipeline
prompts:
  retrieval_generation: |
    You are a shopping assistant that can answer questions
    about the products in stock.
    Instructions:
    - Answer the question based on the provided context only.
    - Never use word context; refer to it as the available products.
    Context:
    {{ preprocessed_context }}
    Question:
    {{ question }}</div>
 <div class="card"><h4>Automated prompt tuning (optional lesson)</h4><p>Instead of hand-tweaking, search for better prompts with data: generate candidate prompts, score them on an eval set, keep the best (an LLM can propose and critique candidates). With open models you can also learn <b>soft prompts</b> (trainable prompt embeddings). Still emerging; the instructor notes few organisations use it yet.</p></div>
 </div></div>`}
],
widgets: {
 ingest: {type: "steps", title: "The production ingestion checklist (click through)", items: [
  ["Parse + structure", "<p>Convert every source into one consistent format (e.g. JSON with text + metadata). Use dedicated parsers (HTML parsers, PDF/OCR tools) instead of regex hacks. Validate required fields.</p>"],
  ["Retry", "<p>Network calls and APIs fail. Retry with <b>exponential backoff</b> and a maximum number of attempts; don't hammer a failing service.</p>"],
  ["Idempotency", "<p>Running ingestion twice must not create duplicates. Hash the content (e.g. SHA-256) or use a stable ID, and upsert: same hash = skip or overwrite.</p><div class='term'>def generate_hash(content):\n    return hashlib.sha256(content.encode('utf-8')).hexdigest()</div>"],
  ["Dead-letter queue", "<p>Documents that fail after retries go to a <b>DLQ</b> with the error, so one bad file doesn't stop the batch and nothing silently disappears. Review the DLQ regularly.</p>"],
  ["Metadata + checkpoint", "<p>Extract metadata (source, date, category, price) for filtering later. Save a <b>checkpoint</b> (last processed ID) so a crash resumes where it stopped.</p>"],
  ["Clean + chunk + embed", "<p>Strip boilerplate, normalise text, chunk, embed, and upsert into the vector DB with the payload. Then evaluate retrieval, because ingestion changes move your metrics.</p>"]]},
 chunks: {type: "tabs", title: "Chunking strategies compared", items: [
  ["Fixed-size", "<h4>Fixed-size (with overlap)</h4><p>Split every N tokens or characters, often repeating the last few sentences at the start of the next chunk (<b>overlap</b>) so context at boundaries isn't lost. Simple and a good baseline, but it cuts mid-sentence and mid-idea.</p>", 'chunk_size = 1000 tokens, overlap = 100\n[0 ......... 1000]\n          [900 ......... 1900]\n                    [1800 ......... 2800]'],
  ["Structural", "<h4>Structural (content-aware)</h4><p>Split along the document's own structure: headings and sections, paragraphs, sentences, Markdown/HTML elements, code functions, table rows. <b>Recursive</b> splitting tries big separators first (sections), then smaller ones (paragraphs, sentences) until chunks fit.</p>", '# Returns policy        → chunk 1\n## Electronics          → chunk 2\n## Clothing             → chunk 3\n<span class="d">each chunk = one coherent section</span>'],
  ["Semantic", "<h4>Semantic chunking</h4><p>Embed sentences one by one and start a new chunk where the meaning shifts: when the similarity between neighbouring sentences drops below a threshold. Chunks follow topics, at the cost of embedding every sentence.</p>", 's1 ─0.91─ s2 ─0.88─ s3 ─<span class="t">0.42</span>─ s4 ─0.90─ s5\n          chunk A        |    chunk B\n<span class="d">split where similarity drops</span>'],
  ["Size trade-off", "<h4>Too small vs too large</h4><p><b>Too small</b>: loses context, needs many chunks per answer (needle in a haystack). <b>Too large</b>: the vector averages several topics, so precision drops and prompts get long. Tune size on your eval set.</p>", '']]},
 rrf: {type: "custom", render: el => {
  el.classList.add("demo");
  const dense = ["Sony ANC earbuds", "JBL headphones", "Sony WH-1000XM5", "Anker earbuds", "Bose QC45"];
  const bm25 = ["Sony WH-1000XM5", "Sony WH-1000XM5 case", "Sony ANC earbuds", "Sony speaker", "JBL headphones"];
  el.innerHTML = `<h4>Try RRF: query "Sony WH-1000XM5"</h4><label class="field"><span>k constant: <b id="rrfK">60</b></span><input type="range" id="rrfKin" min="1" max="100" value="60"></label><div class="grid2"><div><b class="small">Dense ranks</b><ol class="small" style="margin:4px 0 0 18px;padding:0">${dense.map(d => `<li>${d}</li>`).join("")}</ol></div><div><b class="small">BM25 ranks</b><ol class="small" style="margin:4px 0 0 18px;padding:0">${bm25.map(d => `<li>${d}</li>`).join("")}</ol></div></div><h4 style="margin-top:10px">Fused top 5</h4><div class="ctx" id="rrfOut"></div><p class="small muted" style="margin:8px 0 0">score = Σ 1 / (k + rank). Illustrative lists.</p>`;
  const draw = () => { const k = +el.querySelector("#rrfKin").value; el.querySelector("#rrfK").textContent = k;
   const sc = {}; [dense, bm25].forEach(l => l.forEach((d, i) => sc[d] = (sc[d] || 0) + 1 / (k + i + 1)));
   const top = Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = top[0][1];
   el.querySelector("#rrfOut").innerHTML = top.map(([d, s], i) => `<div class="ctxrow"><span>${i + 1}. ${d}</span><div class="t"><i class="${i === 0 ? "o" : ""}" style="width:${s / mx * 100}%"></i></div><span class="v">${s.toFixed(4)}</span></div>`).join(""); };
  el.querySelector("#rrfKin").addEventListener("input", draw); draw(); }},
 strategies: {type: "tabs", title: "Prompting strategies from the lesson", items: [
  ["Zero-shot", "<h4>Zero-shot</h4><p>Just the instruction, no examples. Simplest; fine for clear tasks; ambiguous tasks get misread.</p>", 'Classify the intent of this message as\nbuying / support / other:\n"Do you have chargers for an iPhone 15?"'],
  ["Few-shot", "<h4>Few-shot</h4><p>Add a few input → output examples. The model imitates the pattern (in-context learning, no weight changes). Cover edge cases, keep it short, and mind <b>recency bias</b>: the last examples weigh more.</p>", '"Is the battery replaceable?" → support\n"Show me 4K TVs under $500" → buying\n"Thanks!" → other\n"Do you have chargers for an iPhone 15?" →'],
  ["Chain-of-thought", "<h4>Chain-of-thought</h4><p>Ask for step-by-step reasoning before the answer. Big gains on multi-step problems for large models; smaller models gain less. Outputs get longer, so you may hide the reasoning from users.</p>", 'Q: What is 12 × 13 + 14?\nLet\'s work this out step by step.\nA: 12 × 13 = 156. 156 + 14 = 170. Answer: 170'],
  ["Self-consistency", "<h4>Self-consistency</h4><p>Sample several reasoning paths (temperature &gt; 0) and take the <b>majority answer</b>. More reliable on reasoning tasks; costs N calls.</p>", 'run 1 → 170\nrun 2 → 170\nrun 3 → 168\nrun 4 → 170\n<span class="d">majority: 170</span>'],
  ["Prompt chaining", "<h4>Prompt chaining</h4><p>Split a complex task into steps, each its own prompt (with code in between): extract → reason → format. Each step is simpler, testable and traceable. This is the seed of the agentic workflows in Sprint 2.</p>", 'step 1: extract product requirements from the message\nstep 2: retrieve matching products\nstep 3: write the answer with references']]}
},
oneline: "Clean, idempotent ingestion plus sensible chunking (contextual if needed), hybrid dense + BM25 retrieval fused with RRF, a cross-encoder re-ranker on the short list, typed outputs with Pydantic/Instructor that return the product IDs used, and prompts managed as versioned templates in YAML or a registry.",
qa: [
 ["Why does data cleaning matter so much for RAG?", "Retrieval matches queries against your chunks; boilerplate, duplicates and noise dilute embeddings and crowd out relevant chunks.", "A RAG system is only as good as its knowledge base."],
 ["What makes an ingestion pipeline production-grade?", "Consistent parsing, retries with backoff, idempotent upserts (content hashes), a dead-letter queue for failures, metadata extraction and checkpoints.", ""],
 ["How do you get reliable structured output from an LLM?", "Define a Pydantic schema and use provider structured-output mode or Instructor, which validates and retries on errors; still validate downstream.", ""],
 ["Fixed vs structural vs semantic chunking?", "Fixed: every N tokens (with overlap). Structural: along headings/paragraphs/sentences. Semantic: split where embedding similarity between sentences drops.", ""],
 ["What are contextual embeddings?", "Before embedding, an LLM writes a short context situating each chunk in its document; the context is prepended so isolated chunks remain findable.", "Late chunking is an alternative without LLM calls."],
 ["Why hybrid search?", "BM25 catches exact terms (model numbers, names); dense search catches meaning and synonyms. Fusing them improves recall and precision.", ""],
 ["How does RRF work?", "Each result list contributes 1/(k + rank) per document (k ≈ 60); scores are summed. It uses ranks, so no score normalisation is needed.", ""],
 ["Bi-encoder vs cross-encoder?", "Bi-encoders embed query and document separately (fast, precomputable); cross-encoders read them together (more accurate, slower). Use cross-encoders to re-rank a short list.", ""],
 ["Where does re-ranking fit and what does it cost?", "After retrieval of N candidates, before the prompt; it adds latency and cost per query, so limit N and measure the gain in precision/MRR.", ""],
 ["Few-shot vs chain-of-thought?", "Few-shot shows examples of the desired output; CoT asks for intermediate reasoning steps. They can be combined.", ""],
 ["What is self-consistency?", "Sample several reasoning paths and take the majority answer; more reliable but N times the cost.", ""],
 ["Why manage prompts outside the code?", "Versioning, review by non-engineers, reuse, comparing results by prompt version in traces, and changing prompts without code edits.", ""],
 ["What's in your prompt file besides the text?", "Metadata such as name, version, description and author, plus declared variables; templates rendered with Jinja2.", ""]
],
gloss: [
 ["Ingestion pipeline", "The process that collects, parses, cleans, chunks, embeds and indexes data for retrieval."],
 ["Batch vs streaming ingestion", "Scheduled bulk loads vs continuous near-real-time updates."],
 ["Idempotency", "Running an operation twice has the same effect as once."],
 ["Dead-letter queue (DLQ)", "Where failed items go, with their errors, for later inspection."],
 ["Checkpoint", "A saved marker of progress so a job can resume after a crash."],
 ["Structured output", "LLM output constrained to a schema, such as JSON with fixed fields."],
 ["Pydantic", "Python library for data validation with type hints."],
 ["Instructor", "Library that gets validated Pydantic objects from LLMs, with retries."],
 ["Chunk overlap", "Repeating some text between neighbouring chunks to keep boundary context."],
 ["Semantic chunking", "Splitting where meaning changes, using sentence embeddings."],
 ["Contextual retrieval", "Prepending LLM-generated document context to each chunk before indexing."],
 ["Late chunking", "Embedding a whole document first, then splitting token embeddings into chunk vectors."],
 ["BM25", "Classic keyword-ranking algorithm based on term frequency and rarity."],
 ["Hybrid search", "Combining keyword (sparse) and vector (dense) search."],
 ["Reciprocal Rank Fusion (RRF)", "Merging ranked lists by summing 1/(k + rank)."],
 ["Min-max / z-score", "Ways to normalise scores to a common scale before combining."],
 ["Re-ranking", "Reordering retrieved candidates with a more accurate model."],
 ["Cross-encoder", "A model that scores a query and document together for relevance."],
 ["Bi-encoder", "A model that embeds query and documents separately."],
 ["Cohere Rerank", "A hosted re-ranking API used in the course."],
 ["Few-shot prompting", "Including examples in the prompt to show the desired pattern."],
 ["Chain-of-thought", "Prompting the model to reason step by step."],
 ["Self-consistency", "Majority vote over several sampled reasoning paths."],
 ["Prompt chaining", "Splitting a task into a sequence of prompts."],
 ["Jinja2", "Python templating engine used to render prompts with variables and logic."],
 ["Prompt registry", "Central, versioned store of prompts pulled by name at runtime."],
 ["Automated prompt tuning", "Searching for better prompts with data and algorithms instead of by hand."]
]
};
