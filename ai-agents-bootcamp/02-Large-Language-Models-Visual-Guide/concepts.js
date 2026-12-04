window.CONCEPTS = [
{
 id: "next-token", emoji: "🔮", name: "Next-token prediction",
 lead: "An LLM does one thing: given some text, it predicts the next small piece of text (a token), adds it, and repeats. Everything it writes, from poems to code, comes from doing this very well.",
 plain: ["A token is a chunk of text: a word, part of a word, or punctuation. \"Unbelievable\" might be \"un\" + \"believ\" + \"able\"."],
 analogy: {emoji: "📱", title: "your phone keyboard's suggestions, on steroids", paras: [
  "Type \"Happy\" and your keyboard suggests \"birthday\". It learned that from what people usually type.",
  "An LLM does the same, but it learned from a huge part of the internet and books, so its suggestions can continue an essay, a recipe or Python code."],
  punch: "An LLM is autocomplete that read the library."},
 why: {paras: ["Understanding this explains LLM behaviour: they produce what's likely, not what's verified. That's why they can sound confident and still be wrong (hallucination), and why giving them the right context matters so much."]},
 steps: ["Split the input text into tokens.", "The model gives a probability to every possible next token.", "One token is picked (temperature controls how adventurous).", "Add it to the text and repeat until a stop signal or length limit."],
 uses: [
  {t: "Chat assistants", rows: [["How", "Predicting a helpful reply, token by token"]]},
  {t: "Code completion", rows: [["How", "Predicting the next lines of code"]]},
  {t: "Agents", rows: [["How", "Predicting the next action, e.g. a tool call in JSON"]]}],
 helps: ["Explaining hallucinations and the role of context", "Understanding token costs", "Reasoning about prompts"],
 hurts: ["Assuming the model \"looks things up\"; it doesn't, unless given tools", "Expecting exact facts from memory", "Ignoring that long outputs = many tokens = cost"],
 oneliner: "An LLM is a transformer trained to predict the next token given previous tokens; it generates text by repeatedly sampling a next token and appending it. Because it produces likely continuations rather than verified facts, grounding with context and tools is essential.",
 hook: "Autocomplete that read the whole library."
},
{
 id: "scaling", emoji: "📈", name: "Scaling laws",
 lead: "Bigger models trained on more data with more compute get predictably better. That's why we went from GPT-1 (117M parameters) to models hundreds of times larger.",
 analogy: {emoji: "🏏", title: "net practice", paras: [
  "A batsman who practises 1,000 balls improves; 10,000 balls, more; 100,000, more again, but each extra improvement needs a lot more practice.",
  "And practice only helps if the bowling is varied and good (data quality)."],
  punch: "Scaling: more practice and more talent, predictable but expensive gains."},
 why: {paras: ["Scaling laws let labs predict performance before spending millions, and explain why frontier models are so expensive to train."], compare: {head: ["Model", "Rough size"], rows: [["GPT-1 (2018)", "117 million parameters"], ["GPT-2 (2019)", "1.5 billion"], ["GPT-3 (2020)", "175 billion"], ["Later frontier models", "Larger; exact sizes often not disclosed"]]}},
 steps: ["Increase parameters (model size).", "Increase training data (tokens).", "Increase compute to train.", "Loss falls smoothly, following a power law.", "Better loss → better abilities on many tasks."],
 uses: [
  {t: "Choosing a model", rows: [["Insight", "Bigger is usually better but slower and costlier"]]},
  {t: "Small specialised models", rows: [["Insight", "Good data and fine-tuning can beat size for narrow tasks"]]},
  {t: "Budget planning", rows: [["Insight", "Use small models where they're enough"]]}],
 helps: ["Understanding why models keep improving", "Trade-offs between size, cost and speed", "Interview questions on LLM basics"],
 hurts: ["Assuming bigger always wins for your task", "Ignoring data quality", "Forgetting inference cost grows with size"],
 oneliner: "Scaling laws show that loss decreases predictably as a power law with more parameters, data and compute, which drove the jump from GPT-1 to today's frontier models. In practice it means bigger is usually better but costlier, while for narrow tasks, data quality and smaller fine-tuned models can be the better trade-off.",
 hook: "Net practice: more balls, better batting, but each gain costs more balls."
},
{
 id: "emergence", emoji: "🌱", name: "Emergent abilities",
 lead: "Some abilities, like multi-step reasoning or following complex instructions, seem to appear only once models get large enough, rather than improving gradually.",
 analogy: {emoji: "🚲", title: "learning to ride a bicycle", paras: [
  "For days you keep falling: no visible progress. Then one day you just ride.",
  "The skills were building underneath; the visible ability \"appeared\" suddenly."],
  punch: "Emergence: abilities that seem to switch on at a certain scale."},
 why: {paras: ["It explains why larger models can do tasks they weren't explicitly trained for. Researchers debate how sudden it really is: some jumps depend on how we measure (pass/fail metrics look sudden; smoother metrics look gradual)."]},
 steps: ["Train models of increasing size.", "Test on a task (e.g. arithmetic word problems).", "Small models score near zero; above some size, scores rise sharply.", "Check with smooth metrics to see if the gain was gradual underneath."],
 uses: [
  {t: "Chain-of-thought reasoning", rows: [["Observation", "Helps big models much more than small ones"]]},
  {t: "Instruction following", rows: [["Observation", "Becomes reliable at larger scales and with fine-tuning"]]},
  {t: "Choosing models for agents", rows: [["Observation", "Tool use and planning need capable models"]]}],
 helps: ["Explaining why small models fail on complex agent tasks", "Setting expectations about capabilities", "Discussing research debates"],
 hurts: ["Treating emergence as magic", "Assuming new abilities appear just by scaling", "Ignoring the metric-artifact debate"],
 oneliner: "Emergent abilities are capabilities that appear sharply beyond a certain model scale, such as multi-step reasoning, though research suggests some of the sharpness comes from discontinuous metrics. Practically, complex agent behaviours like planning and reliable tool use need sufficiently capable models.",
 hook: "Learning to ride a bicycle: weeks of falling, then one day you just ride."
},
{
 id: "pretrain-finetune", emoji: "🏫", name: "Pre-training and fine-tuning",
 lead: "Pre-training teaches a model language and world knowledge from huge amounts of text. Fine-tuning then teaches it a specific behaviour: follow instructions, chat helpfully, or do a narrow task.",
 analogy: {emoji: "🎓", title: "school, then job training", paras: [
  "Years of school give general knowledge: reading, maths, science (pre-training).",
  "Then a few weeks of on-the-job training at a bank teach how to handle customers there (fine-tuning)."],
  punch: "Pre-training is school; fine-tuning is job training."},
 why: {compare: {head: ["", "Pre-training", "Fine-tuning"], rows: [["Data", "Trillions of tokens of general text", "Thousands to millions of curated examples"], ["Cost", "Huge (months, many GPUs)", "Much smaller"], ["Learns", "Language, facts, patterns", "Format, tone, instructions, a specific task"], ["Who does it", "A few big labs", "Companies and developers"]]}},
 steps: ["Pre-train on a huge corpus to predict the next token.", "Instruction-tune on question → good answer pairs.", "Align with human preferences (e.g. RLHF) to be helpful and safe.", "Optionally fine-tune further on your domain data."],
 uses: [
  {t: "Chat models", rows: [["How", "Base model + instruction tuning + preference tuning"]]},
  {t: "Customer support style", rows: [["How", "Fine-tune on approved past replies"]]},
  {t: "Classification at scale", rows: [["How", "Fine-tune a small model to classify tickets cheaply"]]}],
 helps: ["Understanding where model behaviour comes from", "Deciding between prompting, RAG and fine-tuning", "Explaining model families"],
 hurts: ["Fine-tuning to add fast-changing facts: RAG is better", "Fine-tuning before trying good prompts", "Too little or low-quality data"],
 oneliner: "Pre-training learns general language and knowledge by next-token prediction on massive corpora; fine-tuning, such as instruction tuning and preference alignment, adapts that base model to specific behaviours or tasks with far less data. For changing facts I prefer RAG; fine-tuning is best for format, style or narrow repeated tasks.",
 hook: "School gives general knowledge; job training teaches the bank's way of doing things."
},
{
 id: "hallucination", emoji: "🌫️", name: "Hallucination",
 lead: "A hallucination is when an LLM confidently states something false or made up, because it generates likely-sounding text, not verified facts.",
 analogy: {emoji: "🗣️", title: "a confident uncle at a family wedding", paras: [
  "Ask him anything (\"Who built this fort?\") and he answers instantly and confidently. Sometimes he's right; sometimes he just made it up, but it sounds exactly the same."],
  punch: "LLMs can be the confident uncle: fluent either way, so check the facts that matter."},
 why: {paras: ["Hallucinations are the biggest trust problem for LLM products. Knowing why they happen points to the fixes: give the model the facts (RAG, tools), and check outputs."]},
 steps: ["The model predicts plausible text from patterns.", "When it lacks the fact, it still produces something plausible.", "Reduce it: provide sources (RAG), tools for live data, instructions to say \"I don't know\".", "Detect it: citations, verification steps, evals for faithfulness."],
 uses: [
  {t: "Legal or medical answers", rows: [["Risk", "Made-up case laws or doses"], ["Fix", "Grounded answers with citations + human review"]]},
  {t: "Product details", rows: [["Risk", "Invented specs"], ["Fix", "Answer only from the product catalogue"]]},
  {t: "Agents", rows: [["Risk", "Fake tool results described as real"], ["Fix", "Show real tool outputs; validate"]]}],
 helps: ["Being aware of it in any factual use case", "Designing grounding and checks", "Setting user expectations"],
 hurts: ["Trusting fluent answers without sources", "Prompts that pressure the model to always answer", "No evaluation of faithfulness"],
 oneliner: "Hallucination is when an LLM produces fluent but false or unsupported content, because it generates probable text rather than retrieving verified facts. I reduce it with grounding via RAG and tools, instructions allowing \"I don't know\", citations and verification, and I measure faithfulness in evals.",
 hook: "The confident uncle at the wedding: sounds the same whether he knows or not."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const bar = (x, y, w, pct, on) => `<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" class="f-panel"/><rect x="${x}" y="${y}" width="${w * pct}" height="12" rx="6" class="${on ? "f-orange" : "f-sky"}"/>`;
const P = {
 "next-token": {
  alt: "Left: a phone keyboard suggests 'birthday' after 'Happy'. Right: an LLM suggests 'return' after a line of Python, with a probability for each choice.",
  key: [["Keyboard suggestions", "next-word prediction learned from what people type"], ["LLM's suggestion list", "a probability for every possible next token"], ["Picking one, then repeating", "generation: one token at a time"]],
  draw: I => [
   I.box(18, 24, 250, 190, "Phone keyboard"),
   I.text(40, 82, "Happy ___", {size: 18, anchor: "start", weight: 600}),
   ...["birthday", "new year", "Diwali"].map((t, i) => [`<rect x="${34 + i * 76}" y="120" width="70" height="34" rx="8" class="${i === 0 ? "box-o" : "box"}"/>`, I.text(69 + i * 76, 137, t, {size: 12.5, weight: i === 0 ? 700 : null})]),
   I.text(143, 190, "learned from your typing", {size: 12.5, cls: "t soft"}),
   I.box(300, 24, 282, 190, "LLM", {accent: true}),
   I.text(320, 76, "def add(a, b): ___", {size: 15, anchor: "start", weight: 600}),
   ...[["return", 0.82], ["print", 0.09], ["pass", 0.04]].map(([t, p], i) => [I.text(320, 116 + i * 30, t, {size: 13.5, anchor: "start"}), bar(380, 108 + i * 30, 140, p, i === 0), I.text(552, 116 + i * 30, Math.round(p * 100) + "%", {size: 12.5})]),
   I.text(441, 200, "learned from the internet", {size: 12.5, cls: "t soft"}),
   I.tag(300, 262, "autocomplete that read the library", {w: 260})
  ]},
 "scaling": {
  alt: "A chart of a batsman's skill against balls practised: 1,000, 10,000, 100,000. Skill keeps rising but each step needs ten times more practice.",
  key: [["Balls practised", "training data and compute"], ["Talent", "model size (parameters)"], ["Rising but flattening curve", "scaling laws: predictable gains that need ~10× more each time"], ["Good, varied bowling", "data quality matters as much as quantity"]],
  draw: I => [
   `<path d="M70 236 H570 M70 236 V30" class="thick"/>`,
   I.text(320, 270, "balls practised (data + compute) →", {size: 13, cls: "t soft"}),
   I.text(40, 130, "skill", {size: 13, cls: "t soft"}),
   `<path d="M90 222 Q230 80 560 52" class="ar-o nofill thick"/>`,
   ...[["1k", 130, 187], ["10k", 300, 100], ["100k", 520, 56]].map(([t, x, y]) => [`<circle cx="${x}" cy="${y}" r="7" class="f-orange"/>`, I.text(x, 254, t, {size: 13, weight: 600})]),
   I.box(250, 150, 300, 56, null, {dim: true}), I.text(400, 170, "each gain needs ~10× more", {size: 14, weight: 600}), I.text(400, 192, "predictable, but expensive", {size: 12.5, cls: "t soft"})
  ]},
 "emergence": {
  alt: "Learning to ride a bicycle: falling on days 1 to 5 with no visible progress, then suddenly riding on day 6.",
  key: [["Falling every day", "small models: the ability isn't visible yet"], ["Skills building underneath", "steady improvement the test can't see"], ["Suddenly riding", "an emergent ability appearing past a certain scale"]],
  draw: I => [
   `<path d="M60 220 H570" class="thick"/>`,
   ...[1, 2, 3, 4, 5].map(d => [I.cross(60 + d * 76, 196), I.text(60 + d * 76, 244, "Day " + d, {size: 12.5, cls: "t soft"})]),
   I.tick(516, 70), I.text(516, 244, "Day 6", {size: 12.5, weight: 600}),
   `<path d="M80 200 H470 Q500 200 510 90" class="ar-o nofill thick"/>`,
   I.text(516, 40, "just rides!", {size: 14, weight: 600}),
   I.text(270, 160, "skills building underneath", {size: 13, cls: "t soft"}),
   I.tag(300, 280, "emergence: seems to switch on at scale", {w: 280})
  ]},
 "pretrain-finetune": {
  alt: "Years of school give general knowledge; a few weeks of bank training teach the specific job; the result is a ready bank employee.",
  key: [["Years of school", "pre-training: huge general text, very expensive"], ["Weeks of bank training", "fine-tuning: a small set of task examples"], ["Ready employee", "a model good at your specific task"]],
  draw: I => [
   I.box(18, 40, 190, 160, "School (years)"), ...["reading", "maths", "science"].map((t, i) => I.text(113, 90 + i * 30, t, {size: 14})),
   I.arrow(212, 120, 248, 120, {accent: true}),
   I.box(252, 40, 190, 160, "Bank training", {accent: true}), I.text(347, 90, "(a few weeks)", {size: 13, cls: "t soft"}), I.text(347, 126, "handling customers", {size: 14}), I.text(347, 154, "bank forms", {size: 14}),
   I.arrow(446, 120, 482, 120),
   I.person(530, 120, {c: "orange", label: "Ready employee"}),
   I.tag(113, 250, "pre-training", {w: 120}), I.tag(347, 250, "fine-tuning", {w: 120})
  ]},
 "hallucination": {
  alt: "A confident uncle at a wedding answers two questions about a fort: one answer is right, one is made up, and both sound exactly the same.",
  key: [["Confident uncle", "the LLM: always fluent"], ["Right answer and made-up answer sound the same", "hallucination: confidence doesn't signal truth"], ["Checking the facts that matter", "grounding with sources, citations and verification"]],
  draw: I => [
   I.person(100, 170, {c: "orange", label: "Confident uncle"}),
   I.bubble(160, 30, 250, 48, "\"Akbar built it in 1570!\"", {size: 14}), I.tick(430, 54),
   I.bubble(160, 100, 250, 48, "\"Tipu built it in 1650!\"", {size: 14}), I.cross(430, 124),
   I.text(290, 190, "both sound exactly the same", {size: 14, weight: 600}),
   I.person(520, 170, {c: "sky", label: "You"}),
   I.tag(300, 262, "fluent ≠ correct: check facts that matter", {w: 300})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
