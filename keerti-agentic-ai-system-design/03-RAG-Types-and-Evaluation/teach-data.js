window.TEACH = {
h1: "\"Which RAG is best?\" has one honest answer: \"On my golden set, for these question types, this one, by this much.\"",
lead: "Days 3–4 are the most interview-useful part of the RAG week. I'd teach them as <b>how to run a retrieval experiment</b>: build the golden set, choose metrics that separate retrieval from generation, change one lever at a time, and read the results per question type. The course's own nine-configuration table is the perfect case study.",
memo: {h4: "The questions to memorize", html: "Is this a <b>retrieval</b> or a <b>generation</b> failure?<br>What's the <b>baseline</b> number?<br>Which <b>question types</b> moved?", note: "Metrics without a baseline and question types are decoration."},
meters: ["Confidence in decisions", "Evaluation effort"],
nextLabel: "Next evaluation step →",
chips: [["VIBE", "Eyeballing answers"], ["GOLD", "Golden set"], ["RET", "Retrieval metrics"], ["GEN", "Generation metrics"], ["TYPES", "Per-type breakdown"], ["ONE", "One lever at a time"], ["CI", "Eval gate"], ["PROD", "Production loop"]],
ladder: [
 {name: "Eyeballing answers", add: ["VIBE"], q: 10, c: 5, complaint: "'Looks better' after a change, until someone finds three new failures.", why: "No fixed test set.", fix: "Try a few questions by hand.", cost: "Free, misleading.", measure: "None."},
 {name: "Golden set", add: ["GOLD"], q: 30, c: 15, complaint: "We can rerun the same questions. But which half failed?", why: "Only end-to-end judgement.", fix: "Verified questions + references (+ relevant files), covering query types.", cost: "Hours of expert time.", measure: "Coverage of question types."},
 {name: "Retrieval metrics", add: ["RET"], q: 46, c: 22, complaint: "We see recall is low on some types. Are answers faithful?", why: "Generation not measured.", fix: "Precision@k, recall@k, hit rate, MRR, nDCG against relevant docs.", cost: "Labelling relevant docs.", measure: "Baseline numbers per config."},
 {name: "Generation metrics", add: ["GEN"], q: 60, c: 32, complaint: "Faithfulness looks fine on average, yet BM25 hallucinates.", why: "Averages hide failures by type.", fix: "RAGAS faithfulness, factual correctness, answer relevancy.", cost: "LLM-judge calls.", measure: "Faithfulness per config."},
 {name: "Per-type breakdown", add: ["TYPES"], q: 74, c: 38, complaint: "We see which types fail. But we changed embeddings and chunking together.", why: "Confounded experiments.", fix: "Tag questions by type; report metrics per type.", cost: "Tagging.", measure: "Best config per question type."},
 {name: "One lever at a time", add: ["ONE"], q: 84, c: 44, complaint: "Clear causes now: chunk size, then k. How do we stop regressions?", why: "Evals run manually.", fix: "Change chunk size, k, retriever or embeddings separately.", cost: "More runs.", measure: "Effect size per lever."},
 {name: "Eval gate", add: ["CI"], q: 90, c: 52, complaint: "No regressions ship. But real users ask new things.", why: "Golden set is static.", fix: "Run the suite on every change; block below thresholds.", cost: "CI time and judge cost.", measure: "Regressions caught."},
 {name: "Production loop", add: ["PROD"], q: 95, c: 58, complaint: "The golden set grows from real failures; decisions are evidence-based.", why: "Where you land: EDD.", fix: "Production logs → failed queries → human review → golden set → all versions must pass.", cost: "Weekly review habit.", measure: "Golden-set size, pass rate over time."}
],
principles: {h2: "Five rules for RAG evaluation", items: [
 ["Separate the halves", "Retrieval metrics (did we find it?) and generation metrics (did we use it faithfully?) point to different fixes."],
 ["Baseline first", "Every change is compared with a recorded baseline on the same golden set."],
 ["One lever at a time", "Chunk size, k, retriever, embedding model: change one, measure, then the next."],
 ["Read by question type", "Averages hid that BM25 is perfect on identifiers and useless on concepts."],
 ["Grow the set from production", "Real failures, reviewed by humans, become permanent tests."]
]},
extra: [{id: "experiment", nav: "Experiment plan", part: "How to present an experiment", h2: "The structure of a good retrieval experiment write-up",
 html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>1. Setup</h4><p>Golden set size and question types; metrics; judge model; fixed seeds and temperature.</p></div><div class="card"><h4>2. Baseline</h4><p>Semantic, chunk 256, k=4: P 0.33, R 0.36, F 0.60.</p></div><div class="card"><h4>3. One change per row</h4><p>Chunk 1,500 (P 0.78) → k=1 (P 0.37) → AST (P 0.53 at k=1) → BM25 (P 0.31) → hybrid (P 0.89).</p></div><div class="card good"><h4>4. Conclusions by type</h4><p>Structure → GraphRAG/AST; identifiers → BM25/hybrid; behaviour → hybrid with big chunks; still hard: ownership checks across methods.</p></div></div>`}],
chooser: {h2: "Which metrics do you need right now?", lead: "Tick what's true.", qs: [
 ["labels", "You have relevant documents labelled per question", true], ["refs", "You have reference answers", true], ["noref", "You have no references, only production traffic", false], ["rank", "Users read only the first result", false], ["halluc", "Hallucination is the main risk", true]],
 rec: a => { const c = [], w = [];
  if (a.labels) { c.push("Precision@k, recall@k, hit rate"); w.push("Labelled docs make retrieval metrics cheap and deterministic."); }
  if (a.rank) { c.push("MRR / nDCG"); w.push("Rank position matters when users read the top result."); }
  if (a.halluc) { c.push("Faithfulness (RAGAS)"); w.push("Checks claims against retrieved context."); }
  if (a.refs) { c.push("Factual correctness"); w.push("Compares with ground truth: catches faithful-but-wrong answers from bad sources."); }
  if (a.noref) { c.push("Reference-free: faithfulness, relevancy, judges"); w.push("Without references, judge against context and question; build a golden set from reviewed failures."); }
  c.push("Answer relevancy"); return {chips: c, why: w}; }},
calc: {h2: "How big should the golden set be, and what will one eval run cost?", lead: "Illustrative judge pricing.", fields: [
 {id: "q", label: "Questions in the golden set", min: 10, max: 2000, step: 10, value: 100},
 {id: "c", label: "Configurations to compare", min: 1, max: 20, value: 6},
 {id: "j", label: "LLM-judge calls per question (RAGAS metrics)", min: 1, max: 10, value: 4},
 {id: "t", label: "Tokens per judge call", min: 500, max: 8000, step: 100, value: 2500},
 {id: "p", label: "Judge price ($ per million tokens)", min: 0.1, max: 10, step: 0.1, value: 0.6, fmt: v => "$" + v.toFixed(1)}],
 compute: v => { const calls = v.q * v.c * v.j, cost = calls * v.t * v.p / 1e6, se = 0.5 / Math.sqrt(v.q);
  return {rows: [["Judge calls per run", calls, "", calls.toLocaleString()], ["Cost per run ($)", cost, "o", "$" + cost.toFixed(2)], ["± error on a 50% metric", se, "", "±" + (se * 100).toFixed(1) + "%"]],
   msg: `${v.q} questions × ${v.c} configs × ${v.j} judge calls ≈ <b>${calls.toLocaleString()} calls</b>, about <b>$${cost.toFixed(2)}</b> per run. With ${v.q} questions, a metric near 50% has roughly <b>±${(se * 100).toFixed(1)}%</b> sampling error, so differences smaller than that may be noise. Retrieval metrics (P@k, R@k, MRR) need no judge at all.` }; }},
debug: {h2: "When evaluation misleads you", rows: [
 ["Scores jump between runs", "Small golden set; judge randomness", "More questions; fixed judge model and temperature; average several runs"],
 ["Faithfulness is NaN for some questions", "Answer had no verifiable claims", "Inspect those answers; count NaNs separately; don't let them inflate averages"],
 ["High faithfulness, users still unhappy", "Faithful to wrong or outdated sources", "Add factual correctness against references; refresh the corpus"],
 ["Config A wins on average but loses on key questions", "Mixed question types", "Report per type; weight by importance"],
 ["Synthetic questions all pass, real ones fail", "Synthetic set unlike real traffic", "Add reviewed production queries"],
 ["Two changes, can't tell which helped", "Confounded experiment", "Change one lever per run"],
 ["Eval runs cost too much", "Judge on every question and config", "Retrieval metrics first; sample judge evals; cheaper judge calibrated on humans"]]},
roles: [
 {own: ["Golden sets and eval scripts", "Retrieval and RAGAS metrics", "Experiment tables", "Eval gates in CI"], ask: ["\"How do you evaluate a RAG system?\"", "\"Faithfulness vs correctness?\"", "\"What's MRR?\"", "\"How did you choose chunk size?\""], build: ["A golden set for your repo and a multi-config results table", "An eval CI job"], deep: "Ladder, experiment plan, debug table."},
 {own: ["Evaluation strategy", "Metric choice per product risk", "EDD process across teams"], ask: ["\"How would you prove the new retriever is better?\"", "\"How do you keep evals representative?\"", "\"What thresholds gate a release?\""], build: ["An eval strategy doc with thresholds per metric and question type"], deep: "Chooser, principles, EDD loop."},
 {own: ["Running eval pipelines at scale", "Judge model hosting and cost", "Storing results and traces"], ask: ["\"How do you run 10,000 eval cases nightly?\"", "\"How do you cut judge cost?\"", "\"Where are eval results stored?\""], build: ["A parallel eval runner with cost tracking"], deep: "Calculator, debug table."}
],
beyond: {h2: "What I'd add to Days 3–4", items: [
 ["Confidence intervals", "Report ± ranges; with 30 questions, many 'wins' are noise."],
 ["Judge calibration", "Check the RAGAS judge against 50 human labels before trusting it."],
 ["Cost and latency columns", "Add them to the comparison table; hybrid costs two retrievals."],
 ["Weighted question types", "Weight by real traffic share and business importance."],
 ["Regression slices", "Keep a must-pass subset of critical questions with stricter thresholds."],
 ["Online metrics", "Thumbs, follow-up questions and abandonment complement offline evals."],
 ["Version everything", "Golden set, prompts, chunking and embeddings versions recorded with each run."]
]},
script: {h2: "45 minutes: \"Prove that our new retrieval pipeline is better than the old one.\"", lead: "An evaluation-design interview built on Days 3–4.", tl: [
 ["0–5", "Clarify", "What changed, which users and question types matter, risks (hallucination vs missing info), release timeline."],
 ["5–12", "Golden set", "Size, question types, sources (experts, logs, synthetic), relevant docs and references, review process."],
 ["12–20", "Metrics", "Retrieval: P@k, R@k, hit rate, MRR/nDCG. Generation: faithfulness, correctness, relevancy via a calibrated judge."],
 ["20–28", "Experiment", "Baseline vs candidate, one lever at a time, fixed settings, several runs, confidence intervals."],
 ["28–35", "Read results", "Per question type; check regressions on must-pass questions; cost and latency columns."],
 ["35–41", "Release", "Eval gate in CI, canary with online metrics (thumbs, follow-ups), rollback plan."],
 ["41–45", "Wrap", "Golden set grows from production failures; every version must pass."]],
 good: ["\"I separate retrieval from generation metrics.\"", "\"I compare against a recorded baseline, one change at a time.\"", "\"I report per question type, not just averages.\"", "\"Faithful isn't correct: I also check against references.\"", "\"Production failures go into the golden set.\""],
 bad: ["'The answers look better.'", "Only end-to-end judge scores.", "Averages hiding failing types.", "Changing several things at once.", "No plan for keeping the dataset fresh."]},
homework: {h2: "This week: measure your RAG properly", weeks: [
 ["Day 1 · Golden set", "Write 30 questions with references and relevant files, tagged by type."],
 ["Day 2 · Retrieval metrics", "Compute P@k, R@k, hit rate and MRR for your Day 1 and Day 2 retrievers."],
 ["Day 3 · Generation metrics", "Run RAGAS faithfulness, correctness and relevancy; inspect NaNs."],
 ["Day 4 · Table", "Build your comparison table, one lever per row, with conclusions by question type."]],
 show: ["Your golden set.", "A comparison table like the course's.", "Three insights by question type."],
 why: "\"How did you evaluate it?\" is asked in nearly every AI-engineering interview. A real comparison table is the best possible answer."},
drills: {h2: "Scenario questions: half, baseline, type", practise: ["Say which half failed.", "Quote the baseline.", "Say which question types moved."], items: [
 ["Recall@5 is 0.9 but users complain.", "Check generation: faithfulness, correctness, relevancy; maybe faithful to wrong sources."],
 ["Your new embedding model improved nothing.", "Check chunk size first: in the course, embeddings barely mattered until chunks were large enough."],
 ["Precision dropped when you lowered k to 1.", "Cross-file questions need several chunks; keep k ≥ 4 or route by question type."],
 ["BM25 has great scores on half the questions and terrible on the rest.", "Per type: exact identifiers vs conceptual; use hybrid or routing."],
 ["The judge says faithfulness 0.87, but two answers are NaN.", "NaNs excluded inflate the average; inspect and report them."],
 ["A stakeholder wants one number.", "Give the headline metric plus the worst question type and the must-pass pass rate."],
 ["You have no references yet.", "Use reference-free metrics (faithfulness, relevancy), then build references from reviewed failures."]]},
capstone: {h2: "Lesson 03 deliverable", html: `<div class="grid2" style="margin-top:16px"><div class="card"><h4>Build</h4><ol class="steps"><li>Golden set with types.</li><li>Retrieval + generation metrics.</li><li>A comparison table across your retrievers.</li><li>An eval gate.</li></ol></div><div class="card good"><h4>Next</h4><p><a href="../04-Advanced-RAG-and-Context-Engineering/index.html">Lesson 04: advanced RAG and context engineering</a>.</p></div></div>`}
};
