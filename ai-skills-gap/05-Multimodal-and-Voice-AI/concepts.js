window.CONCEPTS = [
{
 id: "vlm-image-tokens", emoji: "🖼️", name: "How VLMs turn images into tokens",
 lead: "A vision-language model cuts an image into patches, encodes each into a vector, projects them into the LLM's embedding space and reads them alongside text, so resolution drives accuracy, latency and cost.",
 analogy: {emoji: "📞", title: "describing a photo over the phone", paras: [
  "You describe the photo tile by tile to someone who can't see it. More tiles, more detail, longer (and costlier) call."],
  punch: "Tile by tile, word by word."},
 why: {compare: {head: ["Resolution", "Tokens", "Good for"], rows: [["Low", "Few", "Scene questions, classification"], ["High", "Many", "Small text, invoices, dense tables"], ["Cropped", "Few, focused", "One region in detail"]]}},
 steps: ["Pick the detail level the task needs.", "Crop or tile regions with small text.", "Send image plus a precise question.", "Validate numbers it reads.", "Track cost per image."],
 uses: [{t: "Examples", rows: [["Retail", "Shelf photos"], ["Insurance", "Damage photos"], ["Finance", "Bills and receipts"]]}],
 tools: "Vision-capable LLM APIs, open VLMs, image preprocessing libraries.",
 helps: ["Reading the visual world"],
 hurts: ["Tiny text, counting, confident hallucinated details"],
 oneliner: "VLMs turn image patches into tokens read with text, so I choose resolution per task, crop for small text, and validate any numbers they read.",
 hook: "Tile by tile, word by word."
},
{
 id: "document-ai-parsing", emoji: "🧾", name: "Document AI parsing",
 lead: "Turning PDFs, scans and forms into structured data with text extraction, OCR, layout-aware parsing or VLMs, while keeping tables, reading order and page numbers, then validating extracted fields.",
 analogy: {emoji: "📒", title: "a CA's article assistant", paras: [
  "Copying an invoice into one paragraph is useless. The right columns filled (GSTIN, taxable value, taxes) and totals checked: that's useful."],
  punch: "Fill the columns, check the totals."},
 why: {compare: {head: ["Method", "Strength", "Weakness"], rows: [["Text extraction", "Cheap, exact", "No scans, jumbled tables"], ["OCR", "Scans", "No layout meaning"], ["Layout parser", "Tables, order", "Unusual layouts"], ["VLM", "Messy layouts", "Cost, invented values"]]}},
 steps: ["Classify document type.", "Extract text or OCR; VLM for messy ones.", "Keep tables as markdown or JSON.", "Validate fields with rules.", "Send low confidence to humans."],
 uses: [{t: "Indian business docs", rows: [["Examples", "GST invoices, bank statements, KYC forms"]]}],
 tools: "OCR engines, layout parsers, VLMs, Pydantic schemas.",
 helps: ["Usable data from paperwork"],
 hurts: ["Flattened tables, unvalidated numbers"],
 oneliner: "I parse documents with the cheapest method that keeps structure, extract fields into a schema, validate them with business rules and route low-confidence pages to people.",
 hook: "Fill the columns, check the totals."
},
{
 id: "multimodal-rag", emoji: "🗃️", name: "Multimodal RAG",
 lead: "Retrieval over images, charts and pages: convert everything to text (OCR plus captions), embed images and text in one space, or retrieve whole page images for a VLM to read.",
 analogy: {emoji: "📰", title: "a newspaper archive", paras: [
  "You can search typed summaries of each page (text), find photos by describing them (shared embeddings), or pull the actual page and read the chart yourself (page images)."],
  punch: "Summaries, photos, or the page itself."},
 why: {compare: {head: ["Approach", "Best for"], rows: [["Convert to text", "Text-heavy docs, cheapest"], ["Shared embeddings", "Photo and product search"], ["Page-image retrieval", "Charts, slides, complex layouts"]]}},
 steps: ["Start with text conversion.", "Find questions it fails (charts, diagrams).", "Add page-image retrieval for those.", "Show the VLM the page at answer time.", "Cite page numbers."],
 uses: [{t: "Annual reports", rows: [["Chart questions", "Page-image retrieval"]]}],
 tools: "OCR, VLM captioning, CLIP-style models, ColPali-style retrievers.",
 helps: ["Answers that live in visuals"],
 hurts: ["Storage and VLM cost"],
 oneliner: "I start multimodal RAG by converting pages to text with captions, and add page-image retrieval with a VLM reader where answers live in charts or layouts.",
 hook: "Summaries, photos, or the page itself."
},
{
 id: "asr-and-wer", emoji: "🎙️", name: "Speech recognition and WER",
 lead: "ASR turns speech into text, in batch or streaming; quality is measured by word error rate, which should be tracked per language, accent and audio channel.",
 analogy: {emoji: "⚖️", title: "a court stenographer", paras: [
  "A stenographer types what's said. Mumbling, jargon, a noisy room or a bad phone line all make the transcript worse."],
  punch: "Count the stenographer's mistakes."},
 why: {paras: ["WER = (substitutions + deletions + insertions) ÷ reference words. An average hides failures: a vendor good on clean English may be poor on 8 kHz Tamil calls."]},
 steps: ["Collect real audio samples per segment.", "Transcribe references by hand.", "Compute WER per segment.", "Check domain words separately.", "Re-test when vendors update models."],
 uses: [{t: "Segments", rows: [["Split by", "Language, channel (app vs phone), noise"]]}],
 tools: "Whisper-class models, cloud ASR, jiwer for WER.",
 helps: ["Choosing ASR on evidence"],
 hurts: ["Single averaged WER numbers"],
 oneliner: "I choose ASR by WER on our own audio, split by language and channel, and check domain terms like order numbers separately.",
 hook: "Count the stenographer's mistakes."
},
{
 id: "cascade-vs-speech-to-speech", emoji: "🔀", name: "Cascade vs speech-to-speech",
 lead: "A cascade chains ASR, a text LLM and TTS (transparent, controllable, any model); a speech-to-speech model hears and speaks audio directly (faster, more natural, less control).",
 analogy: {emoji: "🗣️", title: "a translator vs a bilingual friend", paras: [
  "Through a translator, every word is written down and checkable, but slower. A bilingual friend replies instantly and catches your tone, but there's no written record."],
  punch: "Record and control, or speed and feel."},
 why: {compare: {head: ["", "Cascade", "Speech-to-speech"], rows: [["Latency", "Higher", "Lower"], ["Transcripts + guardrails", "Easy", "Harder"], ["Tone and emotion", "Lost", "Kept"], ["Model choice", "Any", "Few"]]}},
 steps: ["List compliance and tool needs.", "Set a latency target.", "Prototype both if unsure.", "Measure task success and latency.", "Decide; revisit as models improve."],
 uses: [{t: "Typical", rows: [["Banking, healthcare", "Cascade"], ["Companion, tutoring", "Speech-to-speech"]]}],
 tools: "Voice agent frameworks (Pipecat, LiveKit Agents), realtime model APIs.",
 helps: ["Matching architecture to requirements"],
 hurts: ["Choosing by demo feel alone"],
 oneliner: "I use a cascade when transcripts, guardrails and tool control matter, and speech-to-speech when latency and natural tone matter most.",
 hook: "Record and control, or speed and feel."
},
{
 id: "voice-latency-budget", emoji: "⏱️", name: "Voice latency budget and barge-in",
 lead: "Users expect a reply within about a second of finishing speaking; endpointing, ASR, LLM time to first token, TTS and network all share that budget, and the bot must stop instantly when interrupted.",
 analogy: {emoji: "🏃", title: "a relay race", paras: [
  "Five runners share one target time. Faster handovers (streaming) matter as much as fast runners, and if someone shouts stop, everyone stops."],
  punch: "Fast handovers, stop on the whistle."},
 why: {paras: ["Delays over about a second make callers talk over the bot; bots that don't stop when interrupted feel rude and waste tokens."]},
 steps: ["Measure each stage.", "Stream ASR → LLM → TTS.", "Use smart endpointing.", "Stop TTS and cancel LLM on barge-in.", "Track p95 end-of-speech to first audio."],
 uses: [{t: "Typical budget", rows: [["Endpointing", "~300 ms"], ["ASR", "~150 ms"], ["LLM TTFT", "~350 ms"], ["TTS", "~150 ms"]]}],
 tools: "VAD models, semantic turn detectors, WebRTC, streaming TTS.",
 helps: ["Natural conversation"],
 hurts: ["Fixed long silence waits, buffered stages"],
 oneliner: "I budget about a second from end of speech to first audio across endpointing, ASR, LLM, TTS and network, stream every stage, and handle barge-in by stopping speech and cancelling generation.",
 hook: "Fast handovers, stop on the whistle."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "vlm-image-tokens": {
  alt: "A photo split into a 4 by 3 grid of patches; arrows lead from the grid to a row of small token squares entering an LLM box.",
  key: [["Grid", "image patches"], ["Small squares", "image tokens"], ["Box", "the LLM"]],
  draw: I => [
   ...[...Array(12)].map((_, i) => `<rect x="${40 + (i % 4) * 45}" y="${60 + Math.floor(i / 4) * 45}" width="42" height="42" rx="4" class="${i === 5 ? "f-orange" : "f-sky"}" style="opacity:.8"/>`),
   I.arrow(230, 125, 280, 125),
   ...[...Array(6)].map((_, i) => `<rect x="${285 + i * 22}" y="112" width="18" height="26" rx="3" class="f-orange"/>`),
   I.arrow(420, 125, 450, 125), I.box(450, 80, 120, 90, "LLM", {accent: true}),
   I.tag(300, 250, "more pixels → more tokens → more cost", {w: 290})
  ]},
 "document-ai-parsing": {
  alt: "A scanned invoice on the left, an arrow to a neat table with columns GSTIN, taxable and tax, and a tick next to a totals check.",
  key: [["Left", "scanned invoice"], ["Right", "structured fields"], ["Tick", "totals validated"]],
  draw: I => [
   I.doc(60, 50, {w: 120, h: 170}), I.text(120, 250, "scan", {size: 12}),
   I.arrow(200, 135, 260, 135, {accent: true}),
   I.box(270, 60, 290, 150, null),
   ...[["GSTIN", "27AB…"], ["taxable", "₹10,000"], ["GST 18%", "₹1,800"], ["total", "₹11,800"]].map(([k, v], i) => [I.text(330, 92 + i * 32, k, {size: 13}), I.text(470, 92 + i * 32, v, {size: 13, weight: 600})]),
   I.tick(415, 250), I.text(475, 255, "adds up", {size: 12})
  ]},
 "multimodal-rag": {
  alt: "Three drawers labelled text, photos and pages; the pages drawer is highlighted with a small chart icon.",
  key: [["Drawers", "three retrieval approaches"], ["Highlighted", "page images for charts"]],
  draw: I => [
   ...[["text", "📝", false], ["photos", "🖼️", false], ["pages", "📊", true]].map(([t, e, a], i) => [I.box(50 + i * 180, 70, 140, 140, t, {accent: a}), I.text(120 + i * 180, 160, e, {size: 34})]),
   I.tag(300, 250, "start with text, add pages for charts", {w: 280})
  ]},
 "asr-and-wer": {
  alt: "A sound wave turns into a line of words; two words are marked in orange as errors, and a label shows WER per segment.",
  key: [["Wave", "audio"], ["Orange words", "errors counted by WER"]],
  draw: I => [
   `<path d="M40 80 q15 -40 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" class="thick" fill="none"/>`,
   I.arrow(140, 110, 140, 150),
   ...[["mera", false], ["order", false], ["kab", true], ["aayega", false], ["4521", true]].map(([w, e], i) => I.box(30 + i * 104, 160, 94, 44, null, {accent: e})),
   ...["mera", "order", "kab", "aayega", "4521"].map((w, i) => I.text(77 + i * 104, 188, w, {size: 13})),
   I.tag(300, 250, "WER per language and channel", {w: 230})
  ]},
 "cascade-vs-speech-to-speech": {
  alt: "Top row: three boxes ASR, LLM, TTS in sequence with a document icon for transcripts; bottom row: one wide box labelled speech-to-speech.",
  key: [["Top", "cascade with transcripts"], ["Bottom", "one speech-to-speech model"]],
  draw: I => [
   ...["ASR", "LLM", "TTS"].map((t, i) => I.box(70 + i * 160, 40, 120, 70, t)), I.arrow(192, 75, 228, 75), I.arrow(352, 75, 388, 75),
   I.text(560, 80, "📝", {size: 24}),
   I.box(70, 170, 440, 70, "speech-to-speech", {accent: true}), I.text(560, 210, "⚡", {size: 24})
  ]},
 "voice-latency-budget": {
  alt: "A horizontal bar split into five coloured segments labelled endpoint, ASR, LLM, TTS and net, with a one-second marker at the end.",
  key: [["Segments", "time spent per stage"], ["Marker", "about one second target"]],
  draw: I => [
   ...[["endpoint", 120, "f-sky"], ["ASR", 60, "f-soft"], ["LLM", 140, "f-orange"], ["TTS", 60, "f-soft"], ["net", 40, "f-sky"]].reduce((acc, [t, w, c]) => { const x = acc.x; acc.out.push(`<rect x="${x}" y="110" width="${w}" height="50" class="${c}"/>`, I.text(x + w / 2, 190, t, {size: 12})); acc.x += w; return acc; }, {x: 80, out: []}).out,
   `<path d="M510 90 V180" class="thick" fill="none" style="stroke:#ff7a1a"/>`, I.text(510, 75, "~1 s", {size: 13, weight: 600}),
   I.tag(300, 250, "stream every stage; stop on barge-in", {w: 280})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
