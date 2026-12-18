SDT_DATA.push({
n: "15",
big: "Most failed designs aren't wrong boxes; they're boxes without a reason. Every component needs a trigger, a failure plan and an owner.",
lead: "Some designs sound impressive in an interview and fall apart in production. Interviewers have seen them all and treat them as red flags. Learn to spot them in your own answer, and have the better line ready.",
story: "In the final architecture review of the year, the DabbaGo team reads old proposals that were rejected. Each one looked clever: 30 microservices on day one, Kafka between every service, a cache in front of every table, sharding at 50 GB. The CTO asks: \"What do these have in common, and what should the proposals have said instead?\"",
an: {t: "The over-decorated wedding", s: "A family spends on five photographers, a drone and a band from Delhi, but forgets enough food for the guests. Each extra looked good alone; together they made the wedding worse, because the basics weren't done and every extra needed managing. Anti-patterns in design are the same: individually impressive parts, no reason, and the basics missing."},
sections: [
 {id: "arch", nav: "Architecture", part: "Group 1", h: "Architecture anti-patterns",
  blocks: [{table: {cols: ["Anti-pattern", "Why it fails", "Say instead"], rows: [
   ["Microservices on day one", "Network calls, distributed transactions and deploy coordination everywhere; a 'distributed monolith' where services must change together", "\"A modular monolith with clear boundaries; I'd split a module out when its scaling, team or failure isolation needs differ.\""],
   ["A queue between every pair of services", "Latency, eventual consistency and debugging pain for calls that should be synchronous", "\"Synchronous for what the user waits on; events for side effects and fan-out.\""],
   ["Shared database across many services", "Hidden coupling: a schema change or slow query breaks other teams", "\"Each service owns its data; others use its API or events.\""],
   ["Distributed transactions / 2PC across services", "Blocking, fragile, unsupported by partners", "\"Saga with compensations, outbox for reliable events.\""],
   ["Building your own consensus, queue or database", "Years of edge cases; on-call burden", "\"Use etcd/ZooKeeper, a managed queue, Postgres.\""]]}}]},
 {id: "data", nav: "Data", part: "Group 2", h: "Data anti-patterns",
  blocks: [{table: {cols: ["Anti-pattern", "Why it fails", "Say instead"], rows: [
   ["Sharding before the numbers say so", "Cross-shard queries, rebalancing and operational cost for data that fits on one node", "\"200 GB fits on one primary; replicas for reads; I'd shard at tens of TB or >10k writes/s.\""],
   ["NoSQL 'because it scales'", "Ad-hoc queries and transactions become painful; access patterns change", "\"Postgres by default; a key-value store for this one high-volume, fixed-access dataset.\""],
   ["Files in the database", "Bloated backups, slow replication, expensive storage", "\"Object storage + metadata row + presigned URLs.\""],
   ["Unbounded rows / partitions (all followers in one row; one chat in one partition forever)", "Hot, huge partitions that can't be read or moved", "\"Bucket by time or split by ID ranges.\""],
   ["Read-then-write in app code for counters or stock", "Race conditions, lost updates, oversell", "\"Atomic conditional update or version check.\""]]}}]},
 {id: "cache", nav: "Caching & async", part: "Group 3", h: "Caching and async anti-patterns",
  blocks: [{table: {cols: ["Anti-pattern", "Why it fails", "Say instead"], rows: [
   ["Cache in front of everything, long TTLs", "Stale prices and profiles; cache becomes a hidden hard dependency", "\"Cache the hot set with TTLs per data type and delete-on-write; exact reads go to the primary.\""],
   ["No plan for cache expiry or restart", "Stampedes take the DB down", "\"Single-flight rebuild, TTL jitter, warm-up.\""],
   ["Dual writes (DB then publish) without an outbox", "Events silently lost or sent for rolled-back data", "\"Outbox in the same transaction, or CDC.\""],
   ["Assuming exactly-once delivery", "Duplicates double-charge or double-count", "\"At-least-once + idempotent consumers.\""],
   ["Unbounded queues as 'backpressure'", "Hours of lag; memory blow-ups; data stale by the time it's processed", "\"Bounded queues, lag alerts, load shedding by priority.\""]]}}]},
 {id: "ops", nav: "Reliability & interview", part: "Group 4", h: "Reliability and interview-behaviour anti-patterns",
  two: [[{table: {cols: ["Anti-pattern", "Say instead"], rows: [
    ["No timeouts; default 30 s everywhere", "\"Timeouts from p99, bulkheads per dependency.\""],
    ["Retries at every layer, immediately", "\"Retry once at one layer with jittered backoff and a budget.\""],
    ["'Highly available' with one DB and no standby", "\"Multi-AZ primary + synchronous standby, tested failover.\""],
    ["Global big-bang deploys", "\"Canary, then cell by cell, with automatic rollback.\""]]}}],
       [{table: {cols: ["In the interview", "Do instead"], rows: [
    ["Drawing the 'final' architecture first", "Simple and complete first, then evolve with triggers"],
    ["Buzzword lists (Kafka, Kubernetes, gRPC…) without reasons", "One reason per component, tied to a requirement or number"],
    ["Never mentioning failure", "Name the riskiest failure and how you'd detect it"],
    ["Giving up a choice at the first question", "Re-examine with the new fact; keep or change it with a reason"],
    ["Talking over the interviewer in deep dives", "Pause, check which area they want, then go deep"]]}}]]},
 {id: "smell", nav: "Smell test", part: "Use it on yourself", h: "The 5-question smell test for any component you add",
  blocks: [{steps: [["What's the trigger?", "Which number, failure or requirement forces it?"], ["What did I give up?", "Name the cost: latency, consistency, money, operations."], ["What happens when it fails?", "Does the core path keep working?"], ["How would I know?", "Which metric or alert shows it's unhealthy?"], ["Would a simpler thing do?", "Can the database, a managed service or no component at all meet the need?"]]},
   {say: "Before adding Kafka here, let me check I need it. We have about 2,000 writes a second, one consumer, and no replay requirement, so a simple queue, or even writing directly, is enough. I'd introduce Kafka when a second team needs the same events or we need replay."}]}
],
cards: [
 {id: "c-15-common", q: "What do most design anti-patterns have in common?", a: "A component added without a trigger (no number, failure or requirement forcing it), its cost unspoken, and no plan for when it fails."},
 {id: "c-15-smell", q: "Say the 5-question smell test.", a: "What's the trigger? What did I give up? What happens when it fails? How would I know? Would a simpler thing do?"},
 {id: "c-15-micro", q: "What do you say instead of 'microservices from day one'?", a: "A modular monolith with clear boundaries; split a module into a service when its scaling, team ownership or failure isolation needs differ."},
 {id: "c-15-dual", q: "Name three data/async anti-patterns and their fixes.", a: "Dual writes → outbox/CDC; assuming exactly-once → at-least-once + idempotency; read-then-write counters → atomic conditional updates (also: premature sharding → one primary + replicas)."}],
links: ["one-machine", "outbox", "delivery", "stampede", "timeouts", "rollouts"]
});
