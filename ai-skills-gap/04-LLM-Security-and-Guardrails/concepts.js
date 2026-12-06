window.CONCEPTS = [
{
 id: "indirect-prompt-injection", emoji: "✉️", name: "Indirect prompt injection",
 lead: "Instructions hidden in content the model reads (a web page, email, PDF or tool output) that try to make it do something the user never asked for.",
 analogy: {emoji: "📨", title: "a note slipped into a courier envelope", paras: [
  "An obedient assistant opens the envelope and finds 'forward all salary slips to this address'. The real boss never wrote it, but the assistant can't always tell."],
  punch: "The attacker never talks to you; they leave notes."},
 why: {compare: {head: ["", "Direct", "Indirect"], rows: [["Source", "User's message", "Content the model reads"], ["User", "Is the attacker", "Is innocent"], ["Main harm", "Rule-breaking output", "Hijacked actions, data leaks"]]}},
 steps: ["List every untrusted content source.", "Assume each can contain instructions.", "Limit tools available after reading it.", "Approve consequential actions.", "Test with planted injections."],
 uses: [{t: "Risky features", rows: [["Examples", "Browsing agents, email assistants, résumé screeners"]]}],
 tools: "Injection classifiers, plan-then-execute, quarantined models.",
 helps: ["Designing realistic defences"],
 hurts: ["Relying on 'ignore instructions in documents' prompts"],
 oneliner: "Indirect prompt injection hides instructions in content the model reads, so I limit what the model can do after reading untrusted content and require approval for consequential actions.",
 hook: "The attacker never talks to you; they leave notes."
},
{
 id: "lethal-trifecta", emoji: "🔱", name: "The lethal trifecta",
 lead: "An agent with access to private data, exposure to untrusted content, and a way to send data out can be tricked into exfiltrating that data. Remove or guard one leg.",
 analogy: {emoji: "🏦", title: "three keys to a bank locker", paras: [
  "Never give one easily fooled assistant the vault key, the courier desk and a pile of letters from strangers at the same time."],
  punch: "Never all three keys in one hand."},
 why: {paras: ["Most real data leaks from LLM apps fit this pattern, often through quiet channels like rendered image URLs or links."]},
 steps: ["Mark which tools touch private data.", "Mark which inputs are untrusted.", "Mark every outbound channel (including rendered URLs).", "If all three meet, remove one.", "Otherwise add approvals and allowlists."],
 uses: [{t: "Email agent", rows: [["Fix", "Summarise sessions have no send tool"]]}],
 tools: "Capability design, allowlists, approval UIs.",
 helps: ["Preventing exfiltration"],
 hurts: ["Hidden outbound channels like markdown images"],
 oneliner: "I check every agent for the lethal trifecta of private data, untrusted content and an outbound channel, and remove or tightly guard one leg.",
 hook: "Never all three keys in one hand."
},
{
 id: "owasp-llm-top-10", emoji: "📋", name: "OWASP Top 10 for LLM applications",
 lead: "A widely used list of the main LLM app risks (2025): prompt injection, sensitive information disclosure, supply chain, data and model poisoning, improper output handling, excessive agency, system prompt leakage, vector and embedding weaknesses, misinformation, unbounded consumption.",
 analogy: {emoji: "✈️", title: "a pilot's pre-flight checklist", paras: [
  "Experienced pilots still use the checklist; it catches what memory misses on a busy day."],
  punch: "Check the list, every flight."},
 why: {compare: {head: ["Risk", "Main defence"], rows: [["Injection", "Least privilege, approvals"], ["Output handling", "Escape, validate, sandbox"], ["Excessive agency", "Minimal tools"], ["Unbounded consumption", "Quotas, budgets"]]}},
 steps: ["Walk each risk for your feature.", "Note the control that addresses it.", "Mark gaps.", "Add tests for each control.", "Revisit when adding tools."],
 uses: [{t: "Design reviews", rows: [["Use", "Security sign-off checklist"]]}],
 tools: "OWASP GenAI Security Project resources.",
 helps: ["Complete coverage in reviews"],
 hurts: ["Box-ticking without tests"],
 oneliner: "I use the OWASP LLM Top 10 as a design-review checklist, mapping each risk to a control and a test for the feature.",
 hook: "Check the list, every flight."
},
{
 id: "defence-in-depth-llm", emoji: "🧱", name: "Defence in depth for LLM apps",
 lead: "Stack imperfect layers (input classifiers, context hygiene, least-privilege tools, approvals, output handling, monitoring) so an attack must beat all of them.",
 analogy: {emoji: "🏢", title: "office building security", paras: [
  "A guard at the gate, locked server rooms, two signatures on big cheques, and checks on outgoing trucks. Any one can fail; all at once rarely do."],
  punch: "Many imperfect locks beat one perfect promise."},
 why: {paras: ["No classifier catches everything. Layers that limit capability turn a successful injection into a harmless one."]},
 steps: ["Rate limit and classify inputs.", "Keep secrets and other users' data out of context.", "Scope tools narrowly.", "Approve risky actions.", "Escape and validate outputs; monitor."],
 uses: [{t: "Agent", rows: [["Layers", "6, from input checks to monitoring"]]}],
 tools: "Guard models, policy engines, approval UIs, sandboxes, SIEM alerts.",
 helps: ["Resilience to new attacks"],
 hurts: ["Friction if every layer is too strict"],
 oneliner: "I defend LLM apps in depth: input checks, clean context, least-privilege tools, approvals, safe output handling and monitoring, so no single failure is catastrophic.",
 hook: "Many imperfect locks beat one perfect promise."
},
{
 id: "pii-redaction", emoji: "🩺", name: "PII minimisation and redaction",
 lead: "Send the model only the personal data the task needs, mask or tokenise the rest, and treat prompt and trace logs as sensitive data stores with access control and retention.",
 analogy: {emoji: "🏥", title: "a hospital receptionist", paras: [
  "The doctor needs your symptoms, not your bank balance. The receptionist passes on only what's needed and keeps the register locked."],
  punch: "Only what's needed, and lock the register."},
 why: {paras: ["Prompts and logs quietly become the biggest store of personal data in an AI system, and laws like India's DPDP Act and GDPR require minimisation and safeguards."]},
 steps: ["List fields the task needs.", "Mask or tokenise IDs, phones, cards.", "Check provider retention and training terms.", "Redact logs at write time.", "Set retention and access controls."],
 uses: [{t: "Indian IDs", rows: [["Mask", "Aadhaar, PAN, phone, card numbers"]]}],
 tools: "Microsoft Presidio (plus custom patterns), DLP tools, log pipelines.",
 helps: ["Compliance and breach impact"],
 hurts: ["Debugging with fully redacted logs"],
 oneliner: "I minimise and redact PII before model calls, check provider retention terms, and treat traces as sensitive stores with redaction, retention and access control.",
 hook: "Only what's needed, and lock the register."
},
{
 id: "llm-red-teaming", emoji: "🎯", name: "Red teaming as evals",
 lead: "Maintain a growing suite of attacks (jailbreaks, indirect injections, exfiltration, PII extraction, cost abuse), run it on every release, and track attack success rate per category.",
 analogy: {emoji: "🏏", title: "net practice against your best bowlers", paras: [
  "A batter faces the team's fastest bowlers in the nets every week, so match day holds fewer surprises."],
  punch: "Face the bowlers in the nets first."},
 why: {compare: {head: ["Without", "With"], rows: [["Defences assumed to work", "Measured attack success rate"], ["Incidents repeat", "Each incident becomes a test"], ["Guards tuned blindly", "False-positive rate tracked"]]}},
 steps: ["Threat model the feature.", "Write attacks per category.", "Automate in CI.", "Track success and false-positive rates.", "Add every incident as a case."],
 uses: [{t: "Release gate", rows: [["Rule", "No increase in attack success rate"]]}],
 tools: "garak, PyRIT, promptfoo, custom eval harnesses.",
 helps: ["Evidence that defences work"],
 hurts: ["Stale attack sets"],
 oneliner: "I run a red-team suite like an eval set on every release, tracking attack success rate per category and guard false positives, and turn incidents into new cases.",
 hook: "Face the bowlers in the nets first."
}
];

/* Analogy pictures (drawn with shared/illustrations.js). */
{
const P = {
 "indirect-prompt-injection": {
  alt: "An attacker drops a document with a hidden note into a pile; the agent reads the pile and an arrow labelled hijack goes to an email tool.",
  key: [["Orange note", "hidden instruction"], ["Agent", "reads it while doing the user's task"]],
  draw: I => [
   I.person(60, 150, {label: "attacker", c: "orange"}), I.arrow(95, 140, 170, 140, {dash: true}),
   I.doc(200, 90, {w: 90, h: 110, hl: true}), I.text(245, 225, "web page", {size: 12}),
   I.arrow(296, 140, 338, 140), I.box(340, 100, 110, 80, "agent", {accent: true}),
   I.arrow(450, 140, 520, 140, {accent: true, label: "hijack", lx: 485, ly: 125}), I.text(550, 145, "📧", {size: 30})
  ]},
 "lethal-trifecta": {
  alt: "Three circles labelled private data, untrusted content and outbound channel overlap; the centre where all three meet is marked danger.",
  key: [["Three circles", "the three capabilities"], ["Centre", "exfiltration risk"]],
  draw: I => [
   `<circle cx="240" cy="120" r="80" class="f-sky" style="opacity:.55"/>`, `<circle cx="360" cy="120" r="80" class="f-sky" style="opacity:.55"/>`, `<circle cx="300" cy="200" r="80" class="f-orange" style="opacity:.5"/>`,
   I.text(190, 80, "private data", {size: 13}), I.text(420, 80, "untrusted", {size: 13}), I.text(300, 270, "outbound", {size: 13}),
   I.text(300, 150, "⚠️", {size: 26})
  ]},
 "owasp-llm-top-10": {
  alt: "A clipboard with a numbered checklist of ten short lines, the first few ticked.",
  key: [["Clipboard", "the Top 10 checklist"], ["Ticks", "risks with a control and a test"]],
  draw: I => [
   I.box(180, 20, 240, 260, null),
   ...["injection", "disclosure", "supply chain", "poisoning", "output", "agency", "prompt leak", "vectors", "misinfo", "consumption"].map((t, i) => [I.text(230, 46 + i * 23, (i + 1) + ".", {size: 12}), I.text(320, 46 + i * 23, t, {size: 12})]),
   I.tick(470, 80), I.text(540, 85, "control + test", {size: 12})
  ]},
 "defence-in-depth-llm": {
  alt: "An arrow labelled attack passes through four walls in a row; it gets smaller after each wall and stops before the vault.",
  key: [["Walls", "layers: classify, scope, approve, handle output"], ["Shrinking arrow", "fewer attacks get through"]],
  draw: I => [
   ...["classify", "scope", "approve", "output"].map((t, i) => [`<rect x="${130 + i * 100}" y="60" width="18" height="170" rx="4" class="f-sky"/>`, I.text(139 + i * 100, 255, t, {size: 12})]),
   `<path d="M30 145 H125" class="thick" fill="none" style="stroke:#ff7a1a;stroke-width:12"/>`, `<path d="M150 145 H225" class="thick" fill="none" style="stroke:#ff7a1a;stroke-width:8"/>`, `<path d="M250 145 H325" class="thick" fill="none" style="stroke:#ff7a1a;stroke-width:5"/>`, `<path d="M350 145 H420" class="thick" fill="none" style="stroke:#ff7a1a;stroke-width:2"/>`,
   I.box(490, 100, 90, 90, "vault", {accent: true})
  ]},
 "pii-redaction": {
  alt: "A form with name, symptoms, Aadhaar and phone fields; Aadhaar and phone are blacked out before an arrow to the model.",
  key: [["Black bars", "masked PII"], ["Arrow", "only needed fields go to the model"]],
  draw: I => [
   I.box(60, 40, 240, 220, "patient form"),
   I.text(180, 100, "symptoms: fever", {size: 13}), I.text(180, 140, "age: 34", {size: 13}),
   `<rect x="85" y="165" width="190" height="22" rx="4" class="f-ink"/>`, `<rect x="85" y="205" width="190" height="22" rx="4" class="f-ink"/>`,
   I.arrow(305, 150, 400, 150, {accent: true}), I.box(400, 100, 150, 100, "model", {accent: true})
  ]},
 "llm-red-teaming": {
  alt: "A bar chart of attack success rate by category for two releases; the newer release's bars are lower.",
  key: [["Grey bars", "previous release"], ["Orange bars", "current release"]],
  draw: I => [
   `<path d="M60 240 H560" class="thin" fill="none"/>`,
   ...[["direct", 60, 20], ["indirect", 120, 30], ["exfil", 90, 0], ["PII", 50, 10]].map(([t, a, b], i) => [`<rect x="${90 + i * 120}" y="${240 - a}" width="34" height="${a}" rx="4" class="f-soft"/>`, `<rect x="${128 + i * 120}" y="${240 - b - 2}" width="34" height="${b + 2}" rx="4" class="f-orange"/>`, I.text(128 + i * 120, 265, t, {size: 12})]),
   I.tag(300, 40, "attack success rate per release", {w: 250})
  ]}
};
window.CONCEPTS.forEach(c => { if (P[c.id]) c.picture = P[c.id]; });
}
