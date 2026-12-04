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
