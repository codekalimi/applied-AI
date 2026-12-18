SDT_DATA.push({
n: "03",
big: "\"It depends on X; here X is Y, so A; if X were Z, B.\" Hold the view until a new fact changes it.",
lead: "There are no right answers in system design, only trade-offs. But 'it depends' alone is a weak answer. Strong candidates name what it depends on, pick a side for this case, and say what would make them switch. They hold that view calmly when pushed, and change it only for a new fact.",
story: "In the review, the CTO asks: \"Should order history live in Postgres or DynamoDB?\" Engineer A says \"It depends.\" Engineer B says \"It depends on query flexibility and scale. We need ad-hoc queries for support and analytics, and we're at 20 GB, so Postgres. If we needed single-digit-ms key lookups at 100× today's writes with fixed queries, I'd move the hot path to DynamoDB.\" Same words to start, very different signal.",
an: {t: "Choosing between train and flight to Delhi", s: "A train is cheaper and you can carry more luggage; a flight is faster but costs more and has baggage limits. Neither is 'better'. Your uncle doesn't say 'it depends' and stop; he says 'You have a meeting the next morning, so fly. If it were a family trip with lots of luggage and no rush, take the Rajdhani.' That's a point of view: a choice, the reason, and when he'd choose the other."},
sections: [
 {id: "axes", nav: "Trade-off axes", part: "The vocabulary", h: "The trade-off axes you'll use again and again",
  lead: "Most system design choices move you along one or two of these. Naming the axis makes your reasoning crisp.",
  blocks: [{table: {cols: ["Axis", "You gain…", "…and you pay", "Typical decision"], rows: [
   ["Consistency vs availability", "Correct, current data", "Refusing or delaying requests during failures", "Payments, stock → consistency. Feeds, likes → availability."],
   ["Latency vs consistency", "Fast responses", "Possibly stale reads", "Read replicas, caches, async replication"],
   ["Read cost vs write cost", "Cheap reads (precompute, denormalise)", "More work and storage on every write", "Feeds, dashboards → pay on write"],
   ["Freshness vs cost", "Up-to-the-second data", "More compute, more invalidation", "TTL choice, batch vs stream"],
   ["Simplicity vs flexibility", "Fewer parts, easier to run", "Harder to change or scale later", "Monolith first; split when teams or scale demand"],
   ["Accuracy vs resources", "Exact answers", "Memory and time", "Exact for billing; sketches for trending"],
   ["Durability vs latency", "Never lose a write", "Waiting for disk syncs and replicas", "Sync replica for orders; async for analytics"],
   ["Coupling vs latency", "Independent services (events)", "Eventual consistency, harder debugging", "Events for side effects; sync calls for what the user waits on"],
   ["Build vs buy", "Control, fit", "Time, on-call burden", "Managed services by default; build the differentiator"]]}}]},
 {id: "depends", nav: "'It depends', done right", part: "The formula", h: "'It depends', done right",
  two: [[{html: "<p>Use this four-part sentence. It turns 'it depends' from a dodge into a decision:</p>"}, {steps: [["It depends on X", "Name the one or two factors that actually decide it."], ["Here, X is Y", "Use the requirements and numbers you already agreed."], ["So I'd pick A, because…", "One clear reason tied to Y."], ["If X were Z instead, I'd pick B", "Shows you know the other side and when it wins."]]}],
       [{say: "It depends on how fresh the feed must be and on the follower distribution. Here most users have under a thousand followers but a few chefs have a million, and a feed that's 10 seconds behind is fine. So I'd push posts into followers' feeds for normal accounts and pull for the big chefs at read time. If every account were small, I'd go pure push; if freshness didn't matter at all, I'd build feeds in a batch job."}, {grid: [["Weak", "\"It depends on the use case. Both have pros and cons.\"", "bad"]], cols: 1}]]},
 {id: "defaults", nav: "Your defaults", part: "Have opinions ready", h: "A default stack, and why defaults matter",
  lead: "Seniors have defaults so they don't re-decide basic things under pressure. Say your default, then justify any deviation. Interviewers can't fault a sensible default stated with a reason.",
  blocks: [{table: {cols: ["Need", "My default", "I deviate when"], rows: [
   ["System of record", "PostgreSQL", "Huge write volume with simple key access (Cassandra/DynamoDB), or truly schemaless documents"],
   ["Cache", "Redis, cache-aside, TTL + delete-on-write", "Public static content (CDN), or exact reads (no cache)"],
   ["API", "REST + JSON, cursor pagination, idempotency keys on writes", "Internal high-throughput calls (gRPC); many clients with different needs (GraphQL)"],
   ["Async work", "A managed queue (SQS) for tasks; Kafka for event streams with several consumers or replay", "Tiny scale: a DB table as a job queue is fine"],
   ["Real-time", "Polling → SSE → WebSocket, in that order", "Two-way, high-frequency interaction needs WebSocket from the start"],
   ["Files", "Object storage + presigned URLs + CDN", "Never in the database"],
   ["Search", "Postgres full-text for small; Elasticsearch/OpenSearch synced via CDC for real search", "—"],
   ["Coordination", "The database first (conditional updates, unique constraints); etcd/ZooKeeper for leader election", "—"],
   ["Architecture", "Modular monolith, stateless app tier", "Separate services when teams, scaling needs or failure isolation demand"]]}}]},
 {id: "pushback", nav: "Handling pushback", part: "Under pressure", h: "When the interviewer pushes back",
  lead: "Pushback is rarely 'you're wrong'. It's usually one of four things. Work out which, then respond to that.",
  blocks: [{table: {cols: ["Kind of pushback", "What it sounds like", "Good response"], rows: [
   ["Probing depth", "\"How exactly would that work?\"", "Go one level deeper: data structures, the exact update, the failure case."],
   ["A hint", "\"What happens if a celebrity posts?\"", "They see a problem. Acknowledge it, rerun the loop for that part, adjust."],
   ["Testing conviction", "\"Are you sure? Why not Cassandra?\"", "Restate your reason; compare honestly; keep your choice if the reason still holds."],
   ["New constraint", "\"Now assume 100× the users\" / \"budget is tight\"", "Say what changes and what doesn't. Change only the parts the new fact affects."]]}},
   {pairs: [
    ["Interviewer: 'Why not just use Kafka for this job queue?'", "\"Kafka would work, but here each job is done once by one worker, needs per-message retries and a dead-letter queue, and nobody needs replay. SQS gives that with less to run. If several services needed the same events or we needed replay, I'd switch to Kafka.\" (Keeps the choice, with the reason.)"],
    ["Interviewer: 'Your cache will serve stale stock counts.'", "\"You're right, that's a real problem for limited tiffins. I'll keep stock out of the cache: the page shows cached 'few left', but the claim at checkout is an atomic update on the primary.\" (Accepts a new fact and adjusts only that part.)"],
    ["What not to do", "Instantly abandon your design at the first question (\"Oh, then let's use Cassandra\"), or argue without engaging (\"No, Postgres is fine\"). Both look like you don't understand why you chose it."]], title: "Practice responses"}]}
],
cards: [
 {id: "c-03-formula", q: "Give the four-part 'it depends' formula.", a: "It depends on X. Here X is Y. So I'd pick A, because … If X were Z, I'd pick B."},
 {id: "c-03-axes", q: "Name five trade-off axes.", a: "Consistency vs availability, latency vs consistency, read cost vs write cost, freshness vs cost, simplicity vs flexibility (also accuracy vs resources, durability vs latency, coupling vs latency, build vs buy)."},
 {id: "c-03-pushback", q: "What are the four kinds of interviewer pushback?", a: "Probing depth, a hint about a problem, testing your conviction, and adding a new constraint. Respond to the kind: go deeper, fix the part, defend with reasons, or change only what the new fact affects."},
 {id: "c-03-defaults", q: "Say your default for: database, cache, async work, real-time, files.", a: "Postgres; Redis cache-aside with TTL and delete-on-write; SQS for tasks and Kafka for event streams; polling → SSE → WebSocket; object storage with presigned URLs and a CDN."}],
links: ["requirements", "cap", "consistency-models", "sql-nosql", "api-styles"]
});
