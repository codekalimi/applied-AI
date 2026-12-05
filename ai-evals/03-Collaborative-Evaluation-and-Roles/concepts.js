window.CONCEPTS = [
{
 id: "benevolent-dictator", emoji: "👑", name: "Benevolent dictator",
 lead: "One principal domain expert whose judgement defines what good looks like. Hamel's recommendation wherever one person has enough context: the CEO, the lead psychologist, the lead teacher.",
 analogy: {emoji: "👨‍🍳", title: "the head chef at the pass", paras: [
  "In a busy restaurant kitchen, one head chef decides whether a plate goes out. The waiters don't vote on every dish."],
  punch: "One palate decides."},
 why: {compare: {head: ["", "Benevolent dictator", "Annotation team"], rows: [["Speed", "Fast", "Slower"], ["Consistency", "High", "Needs kappa work"], ["Coverage", "One person's view", "Several perspectives"], ["Best for", "Small/medium companies", "Large orgs, fuzzy criteria"]]}},
 steps: ["Find the person who best knows what users need.", "Have them label traces with reasons.", "Sit with them to learn how they decide.", "Write their rules into a rubric.", "Switch to a team only if one person can't cover it."],
 uses: [
  {t: "Mental-health app", rows: [["Dictator", "Lead psychologist"]]},
  {t: "Leasing agent", rows: [["Dictator", "Head of leasing / CEO"]]}],
 tools: "A review UI, a rubric doc.",
 helps: ["Fast, consistent labels"],
 hurts: ["Blind spots of one person; a bottleneck at scale"],
 oneliner: "Where possible I appoint a benevolent dictator, one principal domain expert who defines ground truth, because it's faster and more consistent than a committee; I move to a team with agreement measurement only when one person can't cover it.",
 hook: "One palate decides."
},
{
 id: "cohens-kappa", emoji: "🤝", name: "Cohen's kappa",
 lead: "A measure of how much two annotators agree beyond what you'd expect by chance: κ = (Po − Pe) / (1 − Pe). Aim for at least 0.6.",
 analogy: {emoji: "🪙", title: "two people guessing coin tosses", paras: [
  "If a coin lands heads 90% of the time, two people who always shout \"heads\" will agree 82% of the time without knowing anything. Kappa asks: how much better than that are they?"],
  punch: "Agreement minus luck."},
 why: {compare: {head: ["κ", "Meaning"], rows: [["< 0.21", "Poor/slight"], ["0.21–0.40", "Fair"], ["0.41–0.60", "Moderate"], ["0.61–0.80", "Substantial (target)"], ["0.81–1.00", "Almost perfect"]]}},
 steps: ["Two annotators label the same items independently.", "Po = share of items with the same label.", "Pe = chance agreement from each one's label rates.", "κ = (Po − Pe) / (1 − Pe).", "Below 0.6: refine the rubric and repeat."],
 uses: [
  {t: "Example", rows: [["Po", "0.88"], ["Pe", "0.80"], ["κ", "0.40: fair, not good enough"]]}],
 tools: "sklearn cohen_kappa_score, a spreadsheet.",
 helps: ["Knowing when a rubric is ready for a judge"],
 hurts: ["More than two raters (use Fleiss' kappa or Krippendorff's alpha)"],
 oneliner: "I measure inter-annotator agreement with Cohen's kappa rather than percent agreement, because our labels are unbalanced and chance agreement is high; I refine the rubric until kappa is at least 0.6.",
 hook: "Agreement minus luck."
},
{
 id: "rubric-alignment", emoji: "📐", name: "Rubric alignment sessions",
 lead: "Meetings where annotators discuss the cases they disagreed on, with one goal: change the rubric (wording, examples, decision rules, split criteria) so the next round agrees more. Not to argue about old labels.",
 analogy: {emoji: "⚽", title: "referees reviewing match footage", paras: [
  "After a match, referees review the disputed calls together. The point isn't to change the result; it's to agree how they'll call that kind of tackle next week."],
  punch: "Change the rules of calling, not the old calls."},
 why: {paras: ["Disagreement is information: it shows exactly where the rubric is ambiguous. In the class's \"helpful response\" activity, a two-line rubric split the room; adding decision rules and splitting into relevance and proactivity fixed it."]},
 steps: ["Collect disagreements from independent labelling.", "For each, ask: what in the rubric allowed both readings?", "Clarify wording or add an example.", "Add decision rules for tricky cases.", "Split criteria that are too broad; re-label; re-measure κ."],
 uses: [
  {t: "\"Helpful\" (NurtureBoss)", rows: [["Change", "Must ask ≥1 question about the user's needs"], ["Split", "Relevance + proactivity"]]}],
 tools: "Disagreement list, rubric doc with version history.",
 helps: ["Raising kappa", "Clarifying product stance (how proactive?)"],
 hurts: ["Turning into relabelling debates"],
 oneliner: "I run alignment sessions on disagreements with the rule that each one must change the rubric (clearer wording, an example, a decision rule or a split criterion) and then re-measure agreement on fresh traces.",
 hook: "Change the rules of calling, not the old calls."
},
{
 id: "multi-turn-isolation", emoji: "✂️", name: "Isolating multi-turn failures",
 lead: "When a conversation goes wrong late, first try to reproduce it with a single-turn question; if it only happens in context, cut the conversation just before the failure (N−1 turns) and regenerate many times.",
 analogy: {emoji: "🔧", title: "a mechanic chasing a rattle", paras: [
  "First the mechanic tries to make the noise happen in the garage. If it only appears after 20 minutes of driving, they drive to minute 19 and listen again and again."],
  punch: "Reproduce small, then replay to just before."},
 why: {compare: {head: ["Symptom", "Test", "Likely cause"], rows: [["Wrong return policy at turn 4", "Ask it directly in one turn", "Retrieval/grounding if still wrong"], ["Forgets \"I love sci-fi\"", "Regenerate from N−1 context", "Context/memory handling"]]}},
 steps: ["Find the failing turn.", "Ask the same thing as a single-turn query.", "Still fails? Fix it as a normal single-turn issue.", "Only fails in context? Truncate to N−1 turns.", "Regenerate many times; measure how often it fails."],
 uses: [
  {t: "Shopping bot", rows: [["Test", "\"Return policy for X1000?\""]]},
  {t: "Movie bot", rows: [["Test", "Replay up to the rom-com suggestion"]]}],
 tools: "Saved traces, a replay script.",
 helps: ["Cheap, repeatable tests for long conversations"],
 hurts: ["Generating whole synthetic conversations too early"],
 oneliner: "For multi-turn failures I first try to reproduce them as a single-turn query; if they only occur in context, I truncate to the N−1 turns and regenerate repeatedly to measure the failure rate.",
 hook: "Reproduce small, then replay to just before."
},
{
 id: "trace-perturbation", emoji: "🌀", name: "Trace perturbation",
 lead: "Making realistic new test cases by slightly changing real traces: the user changes their mind, uses a different date, makes a typo. It's data augmentation for LLM evals.",
 analogy: {emoji: "🧑‍🏫", title: "a teacher changing the numbers in a sum", paras: [
  "Instead of inventing new problems, the teacher takes yesterday's question and changes the numbers or adds a twist. Same skill tested, fresh case, still realistic."],
  punch: "Same question, new twist."},
 why: {paras: ["Pure synthetic data can drift away from reality. Perturbing real traces keeps the realistic shape while multiplying test cases and probing robustness."]},
 steps: ["Pick real traces (ideally ones near failure).", "Choose a perturbation: change of mind, new values, typos, extra constraint.", "Keep it coherent (Hamel: rewrite query and schema together for text-to-SQL).", "Re-run the system.", "Analyse the new traces."],
 uses: [
  {t: "Leasing agent", rows: [["Perturb", "User switches from 1-bed to 2-bed mid-chat"]]},
  {t: "Text-to-SQL", rows: [["Perturb", "New query + matching schema"]]}],
 tools: "An LLM to rewrite, a replay script.",
 helps: ["Expanding test sets realistically"],
 hurts: ["Incoherent perturbations that no user would produce"],
 oneliner: "I expand test sets by perturbing real traces (a change of mind, new values, typos) while keeping them coherent, which tests robustness without drifting into unrealistic synthetic data.",
 hook: "Same question, new twist."
},
{
 id: "eval-team-roles", emoji: "🚗", name: "The evals team",
 lead: "Evals are cross-functional. The PM sets the vision and champions evals, UX finds what matters to users, the data team makes it measurable, subject-matter experts define correct, engineers act on results, and veto holders can stop the launch.",
 analogy: {emoji: "🚘", title: "a self-driving car (from the course)", paras: [
  "The PM sits in the driver's seat choosing the destination. UX are the sensors reading the road. The data team is the GPS. Experts are the local guide. Engineers are the mechanics tuning the car."],
  punch: "Everyone in the car has a job."},
 why: {compare: {head: ["Role", "Owns"], rows: [["PM", "Vision, resources, priority"], ["UX", "User signals"], ["Data team", "Metrics, test sets, automated evals"], ["SMEs", "Rubrics, ground truth"], ["Engineers", "Fixes from results"]]}},
 steps: ["Name the business problem and baseline.", "Assign each role.", "Identify veto holders early.", "Map the PRD to an eval plan together.", "Review results as a team."],
 uses: [
  {t: "NotebookLM voice", rows: [["PM", "Americans + Germans"], ["UX", "Germans want terse"], ["Data", "Excitement rubric + auto-rater"]]},
  {t: "Tutor Bot", rows: [["SMEs", "Professors, TAs"], ["Veto", "Professor, provost, IT"]]}],
 tools: "PRD, eval plan doc, RACI chart.",
 helps: ["Evals that drive real decisions"],
 hurts: ["Leaving evals to one PM or 'engineering only'"],
 oneliner: "I run evals as a team: the PM owns the destination, UX and experts define what matters and what's correct, the data team makes it measurable, engineers act on it, and we identify veto holders before we start.",
 hook: "Everyone in the car has a job."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "benevolent-dictator": {
  alt: "A head chef at the kitchen pass with a crown, plates going out with ticks and one sent back with a cross; waiters wait to the side.",
  key: [["Head chef", "principal domain expert"], ["Ticks and cross", "their labels"]],
  draw: I => [
   I.person(120, 150, {c: "orange", label: "head chef"}), I.text(120, 100, "👑", {size: 22}),
   I.box(200, 110, 240, 70, "the pass"),
   I.tick(250, 160), I.tick(320, 160), I.cross(390, 160),
   ...[0, 1, 2].map(i => I.person(480 + i * 40, 150, {c: "soft"})),
   I.tag(320, 260, "one palate decides", {w: 160})
  ]},
 "cohens-kappa": {
  alt: "Two people side by side each shouting heads; a bar shows 82% agreement, of which most is shaded as luck and a small part as real agreement.",
  key: [["Long bar", "observed agreement"], ["Grey part", "agreement by chance"], ["Orange part", "agreement beyond chance (kappa)"]],
  draw: I => [
   I.person(90, 110, {c: "sky", label: "A"}), I.person(170, 110, {c: "sky", label: "B"}),
   I.bubble(210, 40, 110, 40, "heads!"),
   `<rect x="60" y="210" width="480" height="30" rx="8" class="box"/>`, `<rect x="60" y="210" width="394" height="30" rx="8" class="f-soft"/>`, `<rect x="400" y="210" width="80" height="30" rx="0" class="f-orange"/>`,
   I.text(230, 196, "chance", {size: 13}), I.text(440, 196, "skill", {size: 13, weight: 600}),
   I.tag(450, 120, "κ = agreement − luck", {w: 180})
  ]},
 "rubric-alignment": {
  alt: "Referees around a screen showing a disputed tackle; next to it a rulebook page with a new line added in orange.",
  key: [["Disputed clip", "a disagreement"], ["New rulebook line", "rubric change"]],
  draw: I => [
   I.box(40, 50, 230, 140, "replay"), I.text(155, 125, "⚽ tackle?", {size: 18}),
   ...[0, 1, 2].map(i => I.person(85 + i * 70, 250, {c: "sky"})),
   I.arrow(280, 120, 330, 120, {accent: true}),
   I.box(340, 40, 230, 210, "Rubric v2"),
   I.text(455, 95, "pass: relevant info", {size: 12.5}), I.text(455, 130, "+ asks ≥1 needs question", {size: 12.5, weight: 700}),
   I.text(455, 165, "+ example: 1-bed reply", {size: 12.5, weight: 700}),
   I.tag(455, 215, "rules change", {w: 120})
  ]},
 "multi-turn-isolation": {
  alt: "A row of six conversation turns with the sixth red; scissors cut after turn five, and a loop arrow replays from there several times.",
  key: [["Red turn", "the failure"], ["Scissors", "truncate to N−1"], ["Loop", "regenerate many times"]],
  draw: I => [
   ...[0, 1, 2, 3, 4, 5].map(i => I.box(30 + i * 92, 90, 76, 50, "turn " + (i + 1), {accent: i === 5, titleY: 30})),
   `<path d="M488 70 L488 165" class="ar-o dash" fill="none"/>`, I.text(488, 58, "✂️", {size: 20}),
   I.arrow(450, 175, 530, 175, {curve: [490, 245], accent: true}),
   I.tag(160, 215, "1 · try it in one turn", {w: 180}), I.tag(490, 262, "2 · replay N−1", {w: 140})
  ]},
 "trace-perturbation": {
  alt: "An original chat on the left; arrows lead to three variants on the right: changed mind, typo, new date.",
  key: [["Original chat", "real trace"], ["Variants", "perturbed test cases"]],
  draw: I => [
   I.bubble(30, 100, 170, 60, "1-bed, move in May"),
   ...[["2-bed actually!", 0], ["1-bd move in mya", 1], ["1-bed, move in July", 2]].map(([t, i]) => [I.arrow(225, 130, 330, 60 + i * 80), I.bubble(340, 35 + i * 80, 200, 50, t, {accent: true})]),
   I.tag(130, 250, "same question, new twist", {w: 200})
  ]},
 "eval-team-roles": {
  alt: "A car seen from above with labelled seats: PM driving, UX as sensors on the front, data team as a GPS screen, SME as a guide in the back, engineer with a wrench outside.",
  key: [["Driver", "PM sets destination"], ["Sensors", "UX"], ["GPS", "data team"], ["Guide", "subject-matter expert"], ["Wrench", "engineers"]],
  draw: I => [
   I.box(150, 40, 300, 220, null),
   I.person(230, 120, {c: "orange", label: "PM"}), I.box(320, 70, 100, 50, "GPS: data", {titleY: 30, accent: true}),
   I.person(260, 210, {c: "sky"}), I.text(330, 215, "guide: SME", {size: 13, anchor: "start"}),
   ...[0, 1, 2].map(i => I.text(470, 80 + i * 30, "))", {size: 16, weight: 700})), I.text(530, 110, "UX", {size: 14, weight: 600}),
   I.person(80, 170, {c: "soft", label: "engineer"}), I.text(80, 110, "🔧", {size: 20})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
