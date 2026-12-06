window.NOTES = {
brand: "Lesson 05 · Multimodal + voice",
footer: "Lesson 5 of the AI Skills Gap course, written for this site. Courses 1–6 are text-first; this lesson covers images, documents and speech: how vision-language models see, document AI pipelines, multimodal RAG, speech recognition and synthesis, voice agent architectures, the latency budget, turn-taking and how to evaluate it all. Latency numbers are typical ranges; measure your own stack.",
hero: {
 h1: "Real business data is scanned invoices, screenshots, PDFs with tables and phone calls in Hinglish. Multimodal skills turn those into something an LLM can use.",
 lead: "Many AI job postings now mention <b>documents</b>, <b>vision</b> or <b>voice</b>. This lesson covers how <b>vision-language models</b> turn images into tokens, how to build <b>document AI</b> pipelines (OCR, layout, tables, VLM parsing), <b>multimodal RAG</b>, <b>speech recognition and synthesis</b>, the two <b>voice agent architectures</b>, the <b>latency budget</b> that makes a voice bot feel human, <b>turn-taking and interruptions</b>, and <b>evaluation</b>.",
 three: "Vision-language models cut an image into patches, encode them into tokens and feed them to the LLM, so resolution drives both accuracy and cost. For documents, combine OCR and layout parsing with VLMs, and keep tables and page structure, because flattening them loses meaning. Voice agents chain speech recognition, an LLM and speech synthesis (or use one speech-to-speech model), and live or die by latency: under about a second from the user stopping to hearing a reply, with clean handling of interruptions.",
 stations: [["vision", "How VLMs see", "Patches → tokens"], ["docs", "Document AI", "OCR, layout, tables"], ["mmrag", "Multimodal RAG", "Three approaches"], ["speech", "Speech in and out", "ASR + TTS"], ["voicearch", "Voice architectures", "Cascade vs speech-to-speech"], ["latency", "Latency budget", "Under a second", 1], ["turns", "Turn-taking", "VAD, barge-in, telephony"], ["eval", "Evaluation", "WER, task success, latency"]]
},
sections: [
{id: "vision", nav: "Vision", part: "How vision-language models see", h2: "The image is cut into patches, each patch becomes a token, and the LLM reads them like words",
 html: `<div class="two"><div>
 <ol class="steps"><li>The image is resized and split into small square <b>patches</b> (for example 14 or 16 pixels each).</li><li>A <b>vision encoder</b> (a vision transformer) turns patches into vectors.</li><li>A small <b>projector</b> maps them into the LLM's embedding space.</li><li>The LLM reads image tokens and text tokens together and answers.</li></ol>
 <div class="card"><h4>Cost and resolution</h4><p>More pixels → more patches → more tokens → higher cost and latency. Many APIs bill an image at hundreds to a few thousand tokens depending on size; some let you choose low or high detail. Downscale when fine detail isn't needed; crop or tile when it is (small text, dense tables).</p></div>
 </div><div>
 <div class="analogy"><h4>Analogy: describing a photo over the phone</h4><p>You can't send the photo, so you describe it tile by tile: "top left, a red signboard; next to it, a man with a cycle…". The listener (the LLM) builds the picture from those descriptions. More tiles, more detail, longer call.</p></div>
 <div class="card bad"><h4>Known weak spots</h4><ul class="clean"><li>Tiny text and dense numbers (misread digits on invoices)</li><li>Counting many objects; precise positions and measurements</li><li>Confident hallucinated details</li><li>Instructions hidden in images (Lesson 04 applies)</li></ul></div>
 </div></div>`},
{id: "docs", nav: "Documents", part: "Document AI", h2: "Scanned PDFs, tables and forms need structure-preserving parsing, not just text extraction",
 html: `<div class="scroll"><table class="stack"><thead><tr><th>Approach</th><th>Good at</th><th>Weak at</th></tr></thead><tbody>
 <tr><td data-l="Approach"><b>Text extraction</b> (digital PDFs)</td><td data-l="Good at">Fast, cheap, exact text</td><td data-l="Weak at">Scans; reading order in multi-column layouts; tables become jumbled</td></tr>
 <tr><td data-l="Approach"><b>OCR</b> (Tesseract, cloud OCR services)</td><td data-l="Good at">Scanned pages, word positions</td><td data-l="Weak at">Layout meaning, handwriting, low-quality scans</td></tr>
 <tr><td data-l="Approach"><b>Layout-aware parsers</b></td><td data-l="Good at">Headings, reading order, tables as rows and cells</td><td data-l="Weak at">Unusual layouts; setup effort</td></tr>
 <tr><td data-l="Approach"><b>VLM parsing</b></td><td data-l="Good at">Messy layouts, charts, forms → markdown or JSON</td><td data-l="Weak at">Cost per page, occasional invented values, slower</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>A practical pipeline</h4><ol class="steps"><li>Classify the document type.</li><li>Digital text if available; else OCR or a VLM.</li><li>Keep tables as markdown or JSON, with page numbers.</li><li>For extraction (invoice fields), use a schema and validate (totals add up, GSTIN format).</li><li>Send low-confidence pages to human review.</li></ol></div>
 <div class="analogy"><h4>Analogy: a CA's article assistant</h4><p>Copying every word from a GST invoice into one paragraph is useless. A good assistant fills the right columns (GSTIN, taxable value, CGST, SGST) and double-checks that the totals add up.</p></div></div>`},
{id: "mmrag", nav: "Multimodal RAG", part: "Multimodal RAG", h2: "Three ways to search over charts, diagrams and scanned pages",
 html: `<div data-w="mmtabs"></div>
 <div class="card" style="margin-top:14px"><h4>Rule of thumb</h4><p>Start by converting to text (OCR plus captions): it works with every tool you already have. Move to page-image retrieval when answers live in charts, diagrams or complex layouts that text loses.</p></div>`},
{id: "speech", nav: "Speech", part: "Speech recognition and synthesis", h2: "ASR turns audio into text; TTS turns text into audio; both have streaming versions",
 html: `<div class="two"><div>
 <div class="card"><h4>ASR (speech to text)</h4><ul class="clean"><li><b>Batch</b> (transcribe a recording) vs <b>streaming</b> (partial words as the user speaks).</li><li>Metric: <b>word error rate (WER)</b> = (substitutions + deletions + insertions) ÷ words spoken.</li><li>Hard cases: accents, background noise, 8 kHz phone audio, domain words (drug names, product codes), and <b>code-mixing</b> like Hinglish.</li><li>Extras: speaker diarisation (who spoke when), punctuation, word timestamps.</li></ul></div>
 </div><div>
 <div class="card"><h4>TTS (text to speech)</h4><ul class="clean"><li>Metric: naturalness (often a mean opinion score from listeners) and <b>time to first audio</b>.</li><li>Stream text into TTS sentence by sentence so speech starts before the LLM finishes.</li><li>Pronunciation of numbers, dates, ₹ amounts and names needs normalisation ("₹1,250" → "twelve hundred fifty rupees").</li></ul></div>
 <div class="analogy"><h4>Analogy: a court stenographer and a radio announcer</h4><p>The stenographer (ASR) types what's said, struggling with mumbling and jargon. The announcer (TTS) reads the script aloud, and should start speaking while the next page is still being written.</p></div>
 </div></div>`},
{id: "voicearch", nav: "Architectures", part: "Voice agent architectures", h2: "Cascade (ASR → LLM → TTS) gives control; speech-to-speech gives lower latency and natural prosody",
 html: `<div class="scroll"><table class="stack"><thead><tr><th></th><th>Cascade</th><th>Speech-to-speech (realtime model)</th></tr></thead><tbody>
 <tr><td data-l=""><b>How</b></td><td data-l="Cascade">Separate ASR, text LLM, TTS</td><td data-l="Speech-to-speech">One model hears audio and speaks audio</td></tr>
 <tr><td data-l=""><b>Latency</b></td><td data-l="Cascade">Sum of three stages (streaming helps)</td><td data-l="Speech-to-speech">Usually lower</td></tr>
 <tr><td data-l=""><b>Control</b></td><td data-l="Cascade">Inspect and log text; swap any part; text guardrails; any LLM and tools</td><td data-l="Speech-to-speech">Less visibility; fewer model choices</td></tr>
 <tr><td data-l=""><b>Naturalness</b></td><td data-l="Cascade">Loses tone and emotion in the text step</td><td data-l="Speech-to-speech">Hears tone; more natural replies</td></tr>
 <tr><td data-l=""><b>Cost</b></td><td data-l="Cascade">Often cheaper; mix vendors</td><td data-l="Speech-to-speech">Audio tokens can be expensive</td></tr>
 </tbody></table></div>
 <div class="grid2" style="margin-top:14px"><div class="card"><h4>Typical choice</h4><p>Cascade for regulated or tool-heavy flows (banking, healthcare, order changes) where you need transcripts, guardrails and specific models. Speech-to-speech for conversational experiences where feel matters most.</p></div>
 <div class="card"><h4>Frameworks</h4><p>Open-source voice agent frameworks (for example Pipecat or LiveKit Agents) handle audio transport, VAD, streaming between stages and interruptions, so you focus on the conversation logic.</p></div></div>`},
{id: "latency", nav: "Latency", part: "The latency budget", h2: "People expect a reply within about a second of finishing their sentence; every stage spends part of that",
 html: `<div class="two"><div data-w="budget"></div>
 <div><div class="card"><h4>Where to save time</h4><ul class="clean"><li><b>Smarter end-of-turn detection</b>: waiting a fixed 800 ms of silence wastes time; semantic endpointing predicts when the user is done.</li><li><b>Stream everything</b>: partial ASR, LLM tokens into TTS sentence by sentence.</li><li><b>Fast first sentence</b>: a short opening clause, smaller or faster model, short prompt with prefix caching.</li><li><b>Co-locate</b> services in one region near users (Mumbai for Indian callers).</li><li><b>Fillers</b>: "Let me check that" while a slow tool call runs.</li></ul></div>
 <div class="analogy"><h4>Analogy: a relay race</h4><p>Four runners share one target time. Shaving a little off each handover (streaming) matters as much as any single runner's speed.</p></div></div></div>`},
{id: "turns", nav: "Turn-taking", part: "Turn-taking, interruptions and telephony", h2: "Knowing when to speak, when to stop, and how audio reaches you",
 html: `<div class="grid2"><div class="card"><h4>Voice activity detection (VAD)</h4><p>Detects speech vs silence in small audio frames. Too sensitive: the bot interrupts at every pause. Too slow: awkward gaps.</p></div>
 <div class="card"><h4>Barge-in</h4><p>When the user starts talking, stop TTS immediately, cancel the LLM, and remember what was actually spoken (so the history doesn't include words the user never heard).</p></div>
 <div class="card"><h4>Backchannels</h4><p>"Haan", "okay", "hmm" while the bot speaks aren't interruptions. Classify short utterances before stopping.</p></div>
 <div class="card"><h4>Telephony</h4><p>Phone calls arrive via SIP or telephony providers at 8 kHz narrowband audio, so ASR accuracy drops. Plan for DTMF (keypad), call transfer to humans, and recording consent.</p></div>
 <div class="card"><h4>Browser and apps</h4><p>WebRTC carries low-latency audio with echo cancellation and noise suppression; WebSockets are simpler but handle poor networks worse.</p></div>
 <div class="card"><h4>Indian context</h4><p>Code-mixed speech, many languages, noisy environments and varied phone quality. Test ASR on real call samples in each target language before choosing a vendor.</p></div></div>`},
{id: "eval", nav: "Evaluation", part: "Evaluating multimodal and voice systems", h2: "Measure each stage and the whole conversation",
 html: `<div class="two"><div>
 <div class="scroll"><table class="stack"><thead><tr><th>Layer</th><th>Metric</th></tr></thead><tbody>
 <tr><td data-l="Layer">Document extraction</td><td data-l="Metric">Field-level accuracy, table cell accuracy, human-review rate</td></tr>
 <tr><td data-l="Layer">Vision Q&amp;A</td><td data-l="Metric">Accuracy on a labelled image set; hallucinated-detail rate</td></tr>
 <tr><td data-l="Layer">ASR</td><td data-l="Metric">WER per language and audio channel; domain-term accuracy</td></tr>
 <tr><td data-l="Layer">TTS</td><td data-l="Metric">Time to first audio; listener ratings; pronunciation errors</td></tr>
 <tr><td data-l="Layer">Conversation</td><td data-l="Metric">Task success, turns to complete, handoff rate, interruptions handled</td></tr>
 <tr><td data-l="Layer">Latency</td><td data-l="Metric">End-of-speech to first audio, p50 and p95</td></tr>
 <tr><td data-l="Layer">Cost</td><td data-l="Metric">Per document page; per call minute</td></tr>
 </tbody></table></div>
 </div><div>
 <div class="card"><h4>Simulated callers</h4><p>Use an LLM with TTS to play scripted customers (accents, noise, interruptions, angry callers), so you can regression-test the voice agent before each release, then confirm with real-call review.</p></div>
 <div class="say"><h4>Interview line</h4><p>"I report WER per language and channel, task success per intent, and p95 time to first audio. An average WER hides a bad Tamil phone-line number."</p></div>
 </div></div>`}
],
widgets: {
 mmtabs: {type: "tabs", title: "Multimodal RAG approaches", items: [
  ["Convert to text", "<h4>OCR + captions → normal text RAG</h4><p>Extract text, turn tables into markdown, have a VLM caption charts and figures, then chunk and embed as usual. Cheapest and simplest; loses visual detail the caption missed.</p>", ''],
  ["Multimodal embeddings", "<h4>Images and text in one vector space</h4><p>CLIP-style models embed images and text so a text query can find an image. Good for photo search (product catalogues); weaker for text-heavy pages.</p>", ''],
  ["Page-image retrieval", "<h4>Embed whole page screenshots</h4><p>Models in the style of ColPali embed page images directly (many vectors per page) and retrieve pages for a VLM to read. Strong on charts, slides and complex layouts; more storage and VLM cost at answer time.</p>", ''],
  ["Answering", "<h4>Show the model the evidence</h4><p>Pass the retrieved page image or crop (not just text) to a VLM for questions about charts or layouts, and cite the page number.</p>", '']]},
 budget: {type: "custom", render: el => {
  el.classList.add("demo");
  const S = [["e", "End-of-turn detection (silence wait)", 100, 1000, 50, 400], ["a", "ASR final transcript", 50, 600, 25, 150], ["l", "LLM time to first token", 100, 1500, 50, 450], ["t", "TTS time to first audio", 50, 600, 25, 150], ["n", "Network + audio buffering", 20, 400, 10, 100]];
  el.innerHTML = `<h4>Voice latency budget: user stops → hears reply</h4>${S.map(([k, l, mn, mx, st, v]) => `<label class="field"><span>${l}: <b id="v${k}">${v}</b> ms</span><input type="range" id="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}"></label>`).join("")}<div class="ctx" id="bout"></div>`;
  const draw = () => { const v = S.map(([k]) => +el.querySelector("#" + k).value); S.forEach(([k], i) => el.querySelector("#v" + k).textContent = v[i]);
   const tot = v.reduce((a, b) => a + b, 0);
   el.querySelector("#bout").innerHTML = S.map(([k, l], i) => `<div class="ctxrow"><span>${l.split(" (")[0]}</span><div class="t"><i style="width:${v[i] / 1500 * 100}%"></i></div><span class="v">${v[i]} ms</span></div>`).join("") + `<div class="ctxrow"><span><b>Total</b></span><div class="t"><i class="o" style="width:${Math.min(100, tot / 2500 * 100)}%"></i></div><span class="v">${tot} ms</span></div><p style="margin:8px 0 0">${tot <= 800 ? "Feels natural." : tot <= 1300 ? "Acceptable for most callers; trimming end-of-turn detection or LLM TTFT gives the biggest wins." : "Feels laggy: callers start talking over the bot. Stream every stage and shorten silence detection."}</p>`; };
  el.querySelectorAll("input").forEach(i => i.addEventListener("input", draw)); draw(); }}
},
oneline: "Vision-language models turn image patches into tokens (so resolution drives cost and accuracy); document AI combines text extraction, OCR, layout parsing and VLMs while keeping tables and pages, with schema validation and human review; multimodal RAG converts to text, uses shared image-text embeddings or retrieves page images; voice agents use a cascade (ASR → LLM → TTS) for control or speech-to-speech for latency and naturalness, must answer within about a second with streaming, smart endpointing and barge-in, and are evaluated by WER per language, task success and p95 time to first audio.",
qa: [
 ["How does a vision-language model process an image?", "Patches → vision encoder → projector into the LLM's embedding space → read alongside text tokens.", ""],
 ["Why does image resolution affect cost?", "More pixels mean more patches and image tokens, so more cost and latency.", ""],
 ["OCR vs VLM parsing for documents?", "OCR is cheap and positional but misses layout meaning; VLMs handle messy layouts and charts but cost more and can invent values.", ""],
 ["How do you extract invoice fields reliably?", "Schema-based extraction with validation (totals, formats), confidence thresholds and human review.", ""],
 ["Three approaches to multimodal RAG?", "Convert to text (OCR + captions), shared image-text embeddings, or page-image retrieval with a VLM reading results.", ""],
 ["What is WER?", "Word error rate: (substitutions + deletions + insertions) ÷ words in the reference.", ""],
 ["Cascade vs speech-to-speech voice agents?", "Cascade gives transcripts, guardrails and model choice; speech-to-speech is faster and more natural with less control.", ""],
 ["What's a good voice latency target?", "Roughly under one second from end of user speech to first audio; under about 800 ms feels natural.", ""],
 ["Where does voice latency come from?", "End-of-turn detection, ASR, LLM time to first token, TTS time to first audio, network.", ""],
 ["What is barge-in?", "The user interrupting; the bot must stop speaking, cancel generation and record only what was actually spoken.", ""],
 ["Why is phone audio harder for ASR?", "8 kHz narrowband audio, noise and compression reduce accuracy.", ""],
 ["How do you evaluate a voice agent?", "WER per language and channel, task success, handoff rate, interruption handling, p95 latency, cost per minute, with simulated callers.", ""]
],
gloss: [
 ["VLM", "Vision-language model: an LLM that also reads images."],
 ["Patch", "A small square of an image turned into one token."],
 ["Vision encoder", "The network that turns image patches into vectors."],
 ["OCR", "Optical character recognition: reading text from images."],
 ["Layout parsing", "Recovering headings, reading order and tables from documents."],
 ["Multimodal RAG", "Retrieval over images, charts and pages as well as text."],
 ["CLIP", "A model family that embeds images and text in one space."],
 ["ASR", "Automatic speech recognition: speech to text."],
 ["TTS", "Text to speech."],
 ["WER", "Word error rate."],
 ["Diarisation", "Labelling who spoke when."],
 ["Code-mixing", "Mixing languages in one sentence, like Hinglish."],
 ["VAD", "Voice activity detection: speech vs silence."],
 ["Endpointing", "Deciding the user has finished their turn."],
 ["Barge-in", "The user interrupting the bot."],
 ["WebRTC", "A standard for low-latency audio and video in browsers and apps."],
 ["SIP", "A protocol for phone calls over the internet."]
]
};
