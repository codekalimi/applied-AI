window.TEACH = {
h1: "\"Customers send photos of bills and call in five languages. Can our assistant handle that?\" Yes, if you get parsing, latency and evaluation right.",
lead: "I'd teach multimodal and voice as <b>two ladders sharing one rule</b>: keep structure (tables, pages, turns) and measure each stage. The ladder below climbs from text-only RAG to a phone agent that handles documents and interruptions.",
memo: {h4: "The questions to memorize", html: "Is <b>structure preserved</b>? (tables, pages, speakers)<br>What's the <b>latency budget</b> per stage?<br>What's the <b>metric per stage</b>? (field accuracy, WER, task success)", note: "Structure, budget, metric."},
meters: ["Inputs handled", "System complexity"],
nextLabel: "Add a modality →",
chips: [["TXT", "Text RAG"], ["OCR", "OCR + tables"], ["VLM", "VLM parsing"], ["PAGE", "Page retrieval"], ["ASR", "Speech in"], ["TTS", "Speech out"], ["STREAM", "Streaming + barge-in"], ["EVAL", "Per-stage evals"]],
ladder: [
 {name: "Text-only RAG", add: ["TXT"], q: 10, c: 5, complaint: "Scanned PDFs come back empty.", why: "No OCR.", fix: "Digital text extraction only.", cost: "Low.", measure: "Pages with no text."},
 {name: "OCR + tables", add: ["OCR"], q: 28, c: 15, complaint: "Scans readable; tables kept as markdown.", why: "Flattened tables lose meaning.", fix: "OCR and layout parsing; tables as rows and cells.", cost: "OCR per page.", measure: "Table cell accuracy."},
 {name: "VLM parsing", add: ["VLM"], q: 42, c: 25, complaint: "Messy invoices and charts parsed into JSON.", why: "Layouts too varied for rules.", fix: "VLM with schema, validation, human review on low confidence.", cost: "Higher per page.", measure: "Field accuracy; review rate."},
 {name: "Page-image retrieval", add: ["PAGE"], q: 55, c: 33, complaint: "Questions about charts finally answered.", why: "Text conversion lost the chart.", fix: "Page-image embeddings; VLM reads retrieved pages.", cost: "Storage, VLM calls.", measure: "Answer accuracy on chart questions."},
 {name: "Speech in", add: ["ASR"], q: 65, c: 42, complaint: "Callers understood, mostly; Hinglish and phone audio hurt.", why: "8 kHz audio, code-mixing.", fix: "Streaming ASR chosen by WER on your call samples.", cost: "Per audio minute.", measure: "WER per language and channel."},
 {name: "Speech out", add: ["TTS"], q: 74, c: 48, complaint: "Bot speaks, but replies take 2.5 s.", why: "Stages run one after another.", fix: "TTS with number and ₹ normalisation.", cost: "Per character or minute.", measure: "Time to first audio."},
 {name: "Streaming + barge-in", add: ["STREAM"], q: 86, c: 58, complaint: "Under a second; interruptions handled.", why: "Buffered stages, fixed silence waits.", fix: "Stream every stage; smart endpointing; stop on barge-in.", cost: "Engineering complexity.", measure: "p95 end-of-speech to first audio."},
 {name: "Per-stage evals", add: ["EVAL"], q: 95, c: 64, complaint: "You know which language, channel and stage is failing.", why: "Where you land.", fix: "Field accuracy, WER, task success, latency per release; simulated callers.", cost: "Eval set building.", measure: "All of the above, trended."}
],
principles: {h2: "Five rules for multimodal and voice", items: [
 ["Keep structure", "Tables, pages, reading order and speaker turns carry meaning."],
 ["Resolution is a cost knob", "Downscale when you can, crop or tile when you must."],
 ["Validate extracted data", "Schemas, totals, formats and human review for low confidence."],
 ["Voice is a latency budget", "About a second, shared by five stages: stream them all."],
 ["Measure per stage and per segment", "WER by language and channel, accuracy by document type."]
]},
extra: [{id: "worked", nav: "Worked example", part: "Worked example: a Hindi–English phone agent for order status", h2: "Budget and design in numbers",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Budget</h4><p>Endpointing 300 ms + streaming ASR 150 + LLM TTFT 350 + TTS 150 + network 100 ≈ <b>1,050 ms</b>. Trim endpointing with a semantic turn detector to get under a second.</p></div><div class="card"><h4>Architecture</h4><p>Cascade: transcripts are needed for audits and order lookups via tools. Region: Mumbai. Slow tool calls get a filler line.</p></div><div class="card"><h4>ASR choice</h4><p>Test three vendors on 200 real 8 kHz calls; pick by WER on code-mixed speech and order numbers, not marketing claims.</p></div><div class="card good"><h4>Measure</h4><p>Task success per intent, handoff rate, p95 latency, cost per minute; 50 simulated callers in CI.</p></div></div>`}],
chooser: {h2: "Which multimodal approach?", lead: "Tick what's true.", qs: [
 ["scans", "Many scanned or photographed documents", true], ["tables", "Answers often live in tables or forms", true], ["charts", "Answers often live in charts or diagrams", false], ["voice", "Users will talk, not type", false], ["audit", "We need transcripts and strict guardrails", false]],
 rec: a => { const c = [], w = [];
  if (a.scans) { c.push("OCR or VLM parsing"); w.push("OCR for clean scans; VLM for messy layouts, with validation."); }
  if (a.tables) { c.push("Layout-aware parsing"); w.push("Keep tables as markdown or JSON with page numbers."); }
  if (a.charts) { c.push("Page-image retrieval + VLM answers"); w.push("Text conversion loses charts; let a VLM read the retrieved page."); }
  if (a.voice && a.audit) { c.push("Cascade voice agent"); w.push("ASR → LLM → TTS with streaming; transcripts and text guardrails."); }
  if (a.voice && !a.audit) { c.push("Consider speech-to-speech"); w.push("Lower latency and natural tone; check tool support and cost."); }
  if (!c.length) { c.push("Text RAG is enough"); w.push("Don't add modalities you don't need."); }
  return {chips: c, why: w}; }},
calc: {h2: "Cost per voice minute (cascade)", lead: "Example prices only; use your vendors' real rates.", fields: [
 {id: "a", label: "ASR $ per audio minute", min: 0.002, max: 0.05, step: 0.001, value: 0.01},
 {id: "t", label: "TTS $ per minute of speech", min: 0.005, max: 0.2, step: 0.005, value: 0.05},
 {id: "l", label: "LLM $ per minute (tokens of ~4 turns)", min: 0.001, max: 0.1, step: 0.001, value: 0.02},
 {id: "b", label: "Share of the call the bot is speaking (%)", min: 20, max: 70, step: 5, value: 45},
 {id: "m", label: "Call minutes per month (thousands)", min: 1, max: 1000, step: 1, value: 100}],
 compute: v => { const asr = v.a, tts = v.t * v.b / 100, llm = v.l, per = asr + tts + llm, mon = per * v.m * 1000;
  return {rows: [["ASR", asr / per, "", "$" + asr.toFixed(3)], ["TTS", tts / per, "o", "$" + tts.toFixed(3)], ["LLM", llm / per, "", "$" + llm.toFixed(3)]],
   msg: `About <b>$${per.toFixed(3)} per minute</b> (≈ ₹${(per * 85).toFixed(2)}), so <b>$${mon.toFixed(0)} per month</b>. Add telephony charges. Compare with the cost of a human agent's minute to frame the business case.`}; }},
debug: {h2: "When multimodal and voice go wrong", rows: [
 ["Invoice totals wrong", "Digits misread at low resolution", "Higher detail or crop; validate totals; human review"],
 ["Table answers garbled", "Table flattened to text", "Layout parsing; tables as markdown or JSON"],
 ["Chart questions fail", "Only text was indexed", "Page-image retrieval; VLM reads the page"],
 ["Bot interrupts users mid-sentence", "VAD silence threshold too short", "Longer threshold or semantic endpointing"],
 ["Long awkward pauses", "Buffered stages; long silence wait", "Stream ASR → LLM → TTS; faster first sentence"],
 ["Bot keeps talking over the user", "No barge-in handling", "Stop TTS and cancel LLM on user speech"],
 ["Poor accuracy on calls only", "8 kHz phone audio", "Choose ASR by WER on phone samples; domain vocabulary"]]},
roles: [
 {own: ["Document pipelines", "Voice agent logic", "Per-stage evals"], ask: ["\"How would you extract data from scanned invoices?\"", "\"How do you make a voice bot feel fast?\""], build: ["Invoice extractor with validation; a streaming voice demo"], deep: "Ladder, budget widget, debug table."},
 {own: ["Vendor choices (OCR, ASR, TTS, VLM)", "Cascade vs speech-to-speech", "Cost per page and per minute"], ask: ["\"Build or buy a voice platform?\""], build: ["A vendor comparison on your own samples"], deep: "Chooser, calculator, architectures."},
 {own: ["Real-time audio infrastructure", "GPU-hosted ASR and TTS", "Regional latency"], ask: ["\"Host Whisper-class ASR for 1,000 concurrent calls.\""], build: ["Self-hosted streaming ASR with latency benchmarks"], deep: "Latency and turn-taking sections."}
],
beyond: {h2: "What I'd add", items: [
 ["Video", "Sample frames or use video-capable models; cost grows quickly with length."],
 ["Accessibility", "Voice and image description open products to more users; design for it."],
 ["Consent and recording", "Call recording and voice data need consent and retention rules."],
 ["Voice cloning risk", "Never clone voices without consent; watch for deepfake fraud in verification flows."],
 ["Edge ASR", "Small on-device ASR models for privacy and offline use (links to Course 6)."]
]},
script: {h2: "45 minutes: \"Design a multilingual voice agent for a food delivery company's support line.\"", lead: "A voice-focused AI design round.", tl: [
 ["0–5", "Clarify", "Languages, call volume, intents, tools (order status, refunds), handoff rules."],
 ["5–12", "Architecture", "Cascade vs speech-to-speech; justify; telephony and region."],
 ["12–22", "Latency", "Budget per stage; streaming; endpointing; barge-in; fillers."],
 ["22–30", "Tools + safety", "Order lookup, refund limits with confirmation, prompt-injection-safe tool design."],
 ["30–38", "Quality", "WER per language, task success, handoff rate, simulated callers."],
 ["38–45", "Scale + cost", "Concurrent calls, cost per minute vs human agents, monitoring."]],
 good: ["\"End-of-speech to first audio under a second.\"", "\"Stream every stage.\"", "\"WER per language and channel.\"", "\"Barge-in cancels generation.\"", "\"Cascade for transcripts and guardrails.\""],
 bad: ["Ignoring latency.", "One average WER number.", "No handoff to humans.", "Refunds without confirmation.", "Choosing ASR from a demo, not real calls."]},
homework: {h2: "This week: one document pipeline, one voice demo", weeks: [
 ["Day 1 · Documents", "Extract fields from 50 invoices or bills with a VLM and a schema; measure field accuracy."],
 ["Day 2 · Validate", "Add totals and format checks; route low-confidence ones to review."],
 ["Day 3 · Voice", "A cascade voice demo with streaming ASR, LLM and TTS; measure latency per stage."],
 ["Day 4 · Interrupts", "Add barge-in; test with 10 scripted interruptions."]],
 show: ["Field accuracy table.", "Latency breakdown chart.", "A 2-minute voice demo video."],
 why: "Documents and voice are where many Indian enterprises want AI first (KYC, invoices, call centres); a working demo with numbers is rare."},
drills: {h2: "Scenario questions", practise: ["Keep structure.", "Budget the latency.", "Pick the metric."], items: [
 ["A VLM misreads ₹ amounts on bills.", "Higher detail or crop the region; validate totals; human review."],
 ["Questions about slide charts fail in RAG.", "Page-image retrieval and VLM answers."],
 ["The voice bot takes 2 s to respond.", "Stream stages, shorten endpointing, faster first sentence, co-locate."],
 ["Callers interrupt and the bot keeps talking.", "Barge-in: stop TTS, cancel LLM, record only what was spoken."],
 ["ASR fails on Hinglish.", "Test vendors on code-mixed samples; domain vocabulary; measure WER per segment."],
 ["Bank wants full audit trails for voice.", "Cascade with stored transcripts and tool logs."],
 ["Estimate image tokens' effect on cost.", "More resolution → more patches → more tokens; downscale when possible."]]},
capstone: {h2: "Lesson 05 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Invoice extraction with validation.</li><li>Field accuracy report.</li><li>Streaming voice demo.</li><li>Latency breakdown + barge-in tests.</li></ol></div><div class="card good"><h4>Next</h4><p>The AI Engineer gaps are done. Next, the Architect track: <a href="../06-Architecture-Decisions-and-Cost/index.html">Lesson 06: architecture decisions and cost</a>.</p></div></div>`}
};
