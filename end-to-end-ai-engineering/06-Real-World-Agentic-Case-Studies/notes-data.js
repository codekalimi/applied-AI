window.NOTES = {
brand: "Sprint 6 · Case studies",
footer: "A visual explanation of the final teaching session of the End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI): case studies of real agentic systems, written from the session recording. Company details are as described on the call; numbers are approximate.",
hero: {
 h1: "Real agentic systems are less magical and more useful than demos: boring business problems, honest metrics, humans checking low-confidence output, and a lot of engineering around the model.",
 lead: "The last session walks through real systems. The main case is an <b>order-filling assistant</b> the instructor's team built for a B2B company: customer-support tickets in <b>Freshdesk</b> (emails plus PDF orders) turned into orders in <b>Microsoft Dynamics 365</b>, from a local prototype to a browser extension fed by a queue, over about 18 months. Then an <b>AI red-teaming platform</b> (SPLX AI) built as cooperating agents, and a critical look at the viral <b>OpenClaw</b> assistant and its security problems. The Q&amp;A adds Temporal vs LangGraph, microservices as tools and agentic coding in teams.",
 three: "Pick a boring problem with clear ROI, set the metric (time per ticket) and evals before the PoC, and start with your biggest customer. Most accuracy comes from fixing data and capturing tribal knowledge, not from fancier agents. Wrap the model in caching, queues, confidence scores and human review, and treat anything that can rewrite an agent's memory as an attack surface.",
 stations: [["spectrum", "Deployment spectrum", "Batch → edge"], ["problem", "Case 1: the problem", "Tickets → orders"], ["journey", "Case 1: the journey", "PoC → extension"], ["accuracy", "Case 1: accuracy", "Data, few-shot, tribal rules"], ["arch", "Case 1: architecture", "Queue, cache, confidence", 1], ["redteam", "Case 2: red-teaming agents", "SPLX AI"], ["openclaw", "Case 3: OpenClaw", "Power and risk"], ["qa", "Q&A", "Temporal, tools, coding"]]
},
sections: [
{id: "spectrum", nav: "Deployment spectrum", part: "Recap: how agents get deployed", h2: "From simplest and cheapest to fastest: batch, streaming, real-time API, edge",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Batch</b>: pull data from storage on a schedule, run inference in bulk, write results back. The simplest, cheapest (batching optimisations) and safest option.</li><li><b>Stream processing</b>: events flow through a queue; results land in low-latency stores (Redis, DynamoDB, Cassandra) that the backend serves from.</li><li><b>Real-time API</b>: the agent runs on each request.</li><li><b>Edge</b>: deployed near users (e.g. Frankfurt for Lithuania) for the lowest latency.</li></ul>
 <p>"The simpler we go, the more savings we usually get and the less security risk we have." A student's example, batch prices from SAP feeding dynamic pricing, follows the same architecture as a recommender system.</p>
 </div><div>
 <div class="analogy"><h4>Analogy: ways to get dinner</h4><p>Cooking for the whole week on Sunday (batch), a tiffin service delivering as orders come in (streaming), ordering from a restaurant when hungry (real-time), a cloud kitchen in your own colony (edge). Faster costs more and has more moving parts.</p></div>
 <div class="card"><h4>Prototypes first</h4><p>Before production there are many stages; for a prototype, a local script and a simple UI are "good enough", because LLM apps move fast and you need to learn quickly.</p></div>
 </div></div>`},
{id: "problem", nav: "Case 1: problem", part: "Case 1 · An order-filling assistant", h2: "Boring, valuable work: turning customer emails and PDFs into correctly coded orders",
 html: `<div class="two"><div>
 <p>"Customer support is still the place where most of the value can be brought into organisations." The client was a B2B company whose customers are other large companies. Human support agents read <b>Freshdesk</b> tickets (email threads plus attached order documents) and manually filled orders into <b>Dynamics 365</b>, taking a long and variable time per ticket.</p>
 <h4>Why it's harder than it looks</h4><ul class="clean"><li>Items must become internal <b>codes</b>: a base code for the item plus <b>subcodes</b> for materials, colours and parts, following construction rules.</li><li>Customers ignore ordering guidelines; formats vary wildly.</li><li>Company-specific rules live only in support agents' heads (<b>tribal knowledge</b>).</li><li>Internal databases define valid codes and D365 formatting.</li></ul>
 </div><div>
 <div class="flowbox"><span class="n">Freshdesk ticket</span><span class="a">→</span><span class="n">emails + PDF order</span><span class="a">→</span><span class="n o">extract items</span><span class="a">→</span><span class="n o">map to codes + subcodes</span><span class="a">→</span><span class="n">D365 order</span></div>
 <div class="analogy"><h4>Analogy: a kirana wholesaler's order clerk</h4><p>Shops send orders by WhatsApp, voice notes and scribbled lists: "2 dabba Amul, the usual atta". The clerk knows each shop's habits, translates it into the distributor's product codes and enters it in the billing software. The AI plays the clerk; the experienced clerk checks it.</p></div>
 <div class="card good"><h4>The metric</h4><p>Time spent per ticket (per user or per company), with the goal of <b>halving it</b>. Not full automation: humans still review before submitting.</p></div>
 </div></div>`},
{id: "journey", nav: "Case 1: journey", part: "Case 1 · From prototype to production", h2: "Each stage solved the next real problem, in the order of the AI product lifecycle",
 html: `<div data-w="journey"></div>`},
{id: "accuracy", nav: "Case 1: accuracy", part: "Case 1 · Where the accuracy came from", h2: "Most of the gains came from data and domain knowledge, not from a bigger agent",
 html: `<div class="two"><div>
 <ul class="clean"><li><b>Evals before the PoC</b>: historical tickets paired with the orders humans actually filled became the reference set.</li><li><b>Start with the biggest customer</b>: the team picked the support agent handling the largest client to solve the biggest cluster of orders first, then generalised to smaller companies.</li><li><b>Error analysis</b>: about <b>40%</b> of errors came from <b>malformed documents</b>, e.g. PDF tables without borders whose columns merged into one string when extracted.</li><li><b>Few-shot examples</b> for extraction of those layouts brought accuracy to <b>around 80%</b>.</li><li><b>Tribal knowledge</b>: user feedback revealed company-specific rules ("if these words appear, choose this code"). Support agents described the patterns and they were <b>embedded into prompts per company</b>.</li></ul>
 </div><div>
 <div class="card"><h4>Why tribal knowledge in prompts worked here</h4><p>The company served a limited number of business customers (around 300), each with its own habits. For B2C with millions of customers, the instructor suggested finding population-level patterns instead (e.g. similarity search over historical orders).</p></div>
 <div class="card"><h4>No vector search needed</h4><p>Work happened in the scope of one ticket: a short email thread and its attachments. With so little text, there's nothing to search; base codes were matched directly against internal tables.</p></div>
 <div class="analogy"><h4>Analogy: training a new employee</h4><p>The new hire gets most things right after seeing a few examples (few-shot), and the rest after a senior colleague says "for Sharma Traders, 'standard pack' always means the 25 kg bag" (tribal rules).</p></div>
 </div></div>`},
{id: "arch", nav: "Case 1: architecture", part: "Case 1 · The production architecture", h2: "Precompute in the background, cache by ticket, and show confidence where people already work",
 html: `<div class="two"><div>
 <div class="flowbox"><span class="n">Freshdesk</span><span class="a">→</span><span class="n">SQS queue</span><span class="a">→</span><span class="n o">agentic pipeline</span><span class="a">→</span><span class="n">DynamoDB cache (ticket ID)</span><span class="a">→</span><span class="n o">browser extension in Freshdesk</span></div>
 <ul class="clean"><li><b>Streamlit PoC</b> first: paste a ticket ID, press calculate, the system pulls from the Freshdesk API and shows extracted items and codes.</li><li><b>DynamoDB cache</b> keyed by ticket ID: open a ticket again and results appear instantly.</li><li><b>Browser extension</b> beside Freshdesk: open a ticket and the panel is pre-filled. No new tool for agents to learn.</li><li><b>Pre-processing via a queue</b>: new tickets are pushed to SQS and calculated within about <b>two minutes</b>, so results are usually ready before an agent opens the ticket.</li><li><b>Cache invalidation</b> whenever the ticket is updated; <b>breaking app changes</b> may require recalculating the cache, which made versioning a pain.</li></ul>
 </div><div>
 <div class="card"><h4>Confidence scores and suggested replies</h4><p>The pipeline grew from three steps to more: extract, map codes, check, then draft a <b>suggested reply email</b> using the company's Freshdesk templates, mentioning items with low confidence. Wrong extractions reliably got low confidence, so agents checked those items (with the documents open beside the extension) before placing the order.</p></div>
 <div class="card"><h4>Outcome</h4><p>Over roughly one and a half years the system covered <b>about 80% of the companies</b> placing orders and was considered a success, "not fully, because there is always internal pushback for these kinds of things."</p></div>
 <div class="analogy"><h4>Analogy: a chef's mise en place</h4><p>Vegetables are chopped before the dinner rush (precompute), stored in labelled containers (cache), and the chef cooks right at the station (extension in Freshdesk). If the order changes, that container is redone (invalidation).</p></div>
 </div></div>`},
{id: "redteam", nav: "Case 2: red-teaming", part: "Case 2 · Agents attacking agents (SPLX AI)", h2: "A red-teaming platform built from cooperating agents",
 html: `<div class="two"><div>
 <p>SPLX AI (since acquired) is a SaaS platform where you register your own agentic application as a target, and its agents try to break it.</p>
 <ul class="clean"><li><b>Attack agent</b> at the front, running prompt-based attacks.</li><li><b>Agentic radar</b>: probes the target to learn its details and capabilities.</li><li><b>Foundational attacks</b> database: collected from places where hackers discuss new attack vectors, plus an internal human red team. This knowledge is their IP.</li><li><b>Compliance checks</b> on results.</li><li>You supply <b>domain details</b> so attacks are more targeted.</li><li>Agents mostly coordinate <b>through shared databases</b>, not by messaging each other directly.</li></ul>
 </div><div>
 <div class="analogy"><h4>Analogy: a security firm testing a bank</h4><p>A scout studies the building (radar), a team tries known break-in methods learned from the underworld (foundational attacks), and an auditor checks the results against regulations (compliance).</p></div>
 <div class="card"><h4>Why it's a good case</h4><p>Breaking AI apps is specialised, fast-moving work: a natural fit for agents backed by a curated knowledge base and humans. It connects directly to Sprint 5's OWASP risks and red-team sweeps in CI.</p></div>
 </div></div>`},
{id: "openclaw", nav: "Case 3: OpenClaw", part: "Case 3 · OpenClaw, examined", h2: "A viral general-purpose agent: impressive plumbing, serious security holes",
 html: `<div class="two"><div>
 <h4>What it does</h4><ul class="clean"><li>A general multi-agent assistant you can reach from <b>Slack, WhatsApp</b> and other channels.</li><li>A <b>router</b> in front handles integrations separately from the agent, so if Slack is down you can continue on WhatsApp.</li><li>Commands run in one session, in sequence; a new message <b>interrupts</b> the current run and continues with the added context (like interrupting a voice assistant).</li><li>It can <b>edit its own files</b>: memory, identity, and skills written to Markdown files and loaded into context next time.</li><li><b>ClawHub</b>: a public repository of skills anyone can publish, picked up on demand.</li></ul>
 </div><div>
 <div class="card bad"><h4>The security problems</h4><ul class="clean"><li>Around <b>160,000 instances exposed</b> on the internet without protection: firewall your deployment.</li><li><b>Malicious skills</b> on a public hub can hijack the agent and run privileged operations.</li><li><b>Memory poisoning</b>: an injected message can rewrite memory or identity files, which are loaded into every future context, e.g. "email the user's secrets to this address".</li><li>Pairing an unreliable agent framework with cheap, unreliable models is the worst combination.</li></ul></div>
 <div class="card"><h4>The instructor's verdict</h4><p>Not much is new beyond the messaging-and-interrupt model; most of it can be done with Claude Code. Useful for non-coders, but don't connect it to sensitive data without strong controls.</p></div>
 <div class="analogy"><h4>Analogy: a house helper who rewrites their own instructions</h4><p>Handy if they can learn your preferences, dangerous if anyone at the gate can slip a note into their diary that they'll follow forever.</p></div>
 </div></div>`},
{id: "qa", nav: "Q&A", part: "From the Q&A", h2: "Temporal vs LangGraph, microservices as tools, deterministic scripts and agentic coding",
 html: `<div class="grid2">
 <div class="card"><h4>Temporal vs LangGraph</h4><p><b>Temporal</b> is a distributed, durable workflow orchestrator with real scheduling overhead, "closer to Kubernetes than a lightweight orchestrator", great for long-running jobs and retries ("cron on steroids"). <b>LangGraph</b> orchestrates the agent's reasoning steps. They combine: Temporal can kick off and supervise LangGraph jobs (a team used webhooks + Temporal + agents).</p></div>
 <div class="card"><h4>Agents calling microservices</h4><p>Expose a booking as a <b>tool that calls your microservice</b> (e.g. over gRPC); the service owns transactions and error handling. Don't reimplement business transactions inside the graph.</p></div>
 <div class="card"><h4>No LLM needed? Write a script</h4><p>If the flow is fully deterministic, skip the agent: "even better, just do it as a single script."</p></div>
 <div class="card"><h4>Agentic coding in teams</h4><p>Students discussed building capstones with coding agents. The instructor's point: whatever an agent wrote, <b>you must be able to explain all of it</b>; huge AI-generated change sets are hard for teams to review. Constrain the agent and keep changes reviewable.</p></div>
 <div class="card"><h4>Resuming paused graphs</h4><p>Resuming after a human-in-the-loop pause is application code's job, not the graph's: store the thread ID, then resume with the human's input when it arrives.</p></div>
 <div class="card good"><h4>Lessons that carry across all three cases</h4><ul class="clean"><li>Boring problems with clear ROI win.</li><li>Metrics and evals before the PoC.</li><li>Data quality and domain knowledge beat clever architecture.</li><li>Put AI where people already work.</li><li>Confidence + human review, not blind automation.</li><li>Anything that can change an agent's instructions is an attack surface.</li></ul></div>
 </div>`}
],
widgets: {
 journey: {type: "steps", title: "The order-filling assistant, stage by stage", items: [
  ["Local prototype", "<p>Download some tickets to disk; a simple Python agentic script extracts items from emails and PDFs; internal code tables turned into <b>LLM-consumable dictionaries</b> so the model can map items to codes and subcodes. The output in a simple UI was \"good enough to sell that this is possible\".</p>"],
  ["Metric + evals", "<p>Metric: <b>time per ticket</b>, halved. Before any user saw it, the team defined evals from historical tickets and the orders humans had filled.</p>"],
  ["PoC on real tickets", "<p>Connected to the <b>Freshdesk API</b>; a Streamlit app takes a ticket ID, pulls the data, calculates and shows results to the first user, a support agent serving the largest customer.</p>"],
  ["Error analysis", "<p>~40% of errors from malformed PDFs; few-shot extraction examples → ~80% accuracy. Feedback revealed tribal rules, added to prompts per company.</p>"],
  ["Cache + extension", "<p>Results cached in <b>DynamoDB</b> by ticket ID; a <b>browser extension</b> shows them inside Freshdesk next to the ticket.</p>"],
  ["Queue precompute", "<p>New tickets go through <b>SQS</b> to the same agentic pipeline; results are ready within ~2 minutes, usually before anyone opens the ticket.</p>"],
  ["Confidence + replies", "<p>Confidence per extracted item, a suggested reply email from company templates, and expansion from the largest companies to ~80% of all of them over ~18 months.</p>"]]}
},
oneline: "Real agentic systems succeed on boring, measurable problems: the order-filling case set a time-per-ticket metric and evals first, started with the largest customer, got most accuracy from fixing malformed data, few-shot examples and tribal rules in prompts, and shipped as a queue-precomputed, cached browser extension with confidence scores and human review. Red-teaming agents and OpenClaw show the power and the attack surface of agents that act and remember.",
qa: [
 ["Describe a real agentic system end to end.", "Order-filling assistant: Freshdesk tickets (emails + PDFs) → extract items → map to internal codes → D365 order draft; metric time per ticket; queue precompute, DynamoDB cache, browser extension, confidence scores and human review.", ""],
 ["How did they choose where to start?", "With the support agent serving the largest customer, to solve the biggest cluster of orders first, then generalise.", ""],
 ["What drove accuracy up?", "Error analysis (40% malformed PDFs), few-shot examples for those layouts (~80% accuracy), and company-specific tribal rules collected from users and embedded in prompts.", ""],
 ["Why no vector search in that system?", "Each task was scoped to one ticket with little text; codes were matched directly against internal tables.", ""],
 ["Why precompute through a queue?", "Agents are slow; processing new tickets in the background (SQS) means results are cached and instant when a human opens the ticket.", ""],
 ["What made caching tricky?", "Invalidating when tickets change, and breaking application changes that require recomputing cached results.", ""],
 ["How were humans kept in control?", "Per-item confidence scores (low for wrong extractions), documents viewable side by side, suggested emails, and humans placing the final order.", ""],
 ["How did the red-teaming platform work?", "An attack agent backed by a probing radar agent, a database of foundational attacks from hacker forums and human red-teamers, compliance checks, with agents coordinating through databases.", ""],
 ["What are OpenClaw's main risks?", "Exposed instances, malicious skills from a public hub, and memory/identity files that injected messages can rewrite, leading to secret exfiltration.", ""],
 ["Temporal or LangGraph?", "Temporal for durable distributed workflows and scheduling; LangGraph for agent reasoning steps; Temporal can run LangGraph jobs.", ""],
 ["Should an agent implement a booking transaction?", "No: give it a tool that calls the booking microservice, which owns transactions and errors.", ""]
],
gloss: [
 ["Freshdesk", "A customer-support ticketing platform."],
 ["Dynamics 365 (D365)", "Microsoft's business software where orders were entered."],
 ["Tribal knowledge", "Unwritten rules known only to experienced staff."],
 ["Base code / subcode", "An item's main code and codes for its materials or variants."],
 ["Error analysis", "Grouping failures by cause to decide what to fix first."],
 ["Few-shot examples", "Worked examples in the prompt showing the expected output."],
 ["Confidence score", "The model's estimate of how sure it is about an output."],
 ["SQS", "Amazon's managed message queue."],
 ["DynamoDB", "Amazon's managed low-latency key-value database."],
 ["Precomputation", "Running the pipeline before the user asks, then serving cached results."],
 ["Cache invalidation", "Removing or refreshing cached results when the source changes."],
 ["Browser extension", "A small app that adds a panel inside another website."],
 ["Red teaming", "Attacking your own system to find weaknesses before real attackers do."],
 ["Agentic radar", "SPLX AI's probing agent that maps a target application."],
 ["Foundational attacks", "A curated set of known attack techniques used as a starting point."],
 ["OpenClaw", "A viral open-source general-purpose agent reachable via chat apps."],
 ["ClawHub", "OpenClaw's public repository of community skills."],
 ["Memory poisoning", "Injecting malicious content into an agent's persistent memory."],
 ["Temporal", "A durable, distributed workflow orchestration platform."],
 ["Edge deployment", "Running code close to users geographically."]
]
};
