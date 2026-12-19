LC_DATA.push({
n: "01",
big: "Infrastructure companies test whether you understand the machine under the API. When they ask 'how does it work inside?', walk through: purpose, data layout, write path, read path, failure and recovery, trade-offs, numbers.",
lead: "General system design asks which boxes to draw. Infrastructure-heavy companies also ask what happens inside a box: how a database finds a row, how Kafka survives a broker crash, why a GPU sits idle while generating text. This lesson maps each target company to the internals it cares about, explains how deep to go, and gives you one method for every 'how does X work inside?' question.",
why: "These companies build the infrastructure others use. Interviewers are often the people who wrote it, and they can tell quickly whether you know the mechanism or only the marketing name. A little real depth in their area goes a long way.",
an: {t: "Driving a car vs knowing the engine", s: "Most people can drive a car. A mechanic also knows why the engine knocks on a hill and what happens when the timing belt slips. Product companies hire good drivers; infrastructure companies want people who can open the bonnet. You don't need to rebuild the engine, but you must explain what each part does and what breaks first."},
sections: [
 {id: "map", nav: "Company map", part: "Who asks what", h: "What each company builds, and what that means for you",
  lead: "Based on what each company builds. Rounds differ by team, so always ask the recruiter which rounds you'll have and read their prep guide.",
  blocks: [{table: {cols: ["Company", "What they build", "Deep topics worth knowing", "Lessons"], rows: [
   ["Snowflake", "Cloud data warehouse", "Columnar storage, query execution, pruning, transactions, separated storage and compute", "03, 04, 05"],
   ["Databricks", "Spark, Delta Lake, data and AI platform", "Spark stages and shuffles, joins and skew, Delta transaction log, plus concurrency (Course 15)", "02, 07, 05"],
   ["Confluent", "Managed Kafka and streaming", "Partitioned logs, replication and ISR, consumer groups, exactly-once, compaction", "02, 06"],
   ["Rubrik", "Backup, recovery and data security", "Snapshots, incremental backups, deduplication, erasure coding, immutability, plus concurrency", "08, 02"],
   ["Stripe", "Payments APIs", "Idempotency, API design, ledgers, webhooks, state machines, reconciliation", "09, 04"],
   ["NVIDIA", "GPUs, CUDA, inference software", "GPU architecture, memory-bound vs compute-bound, LLM serving, KV cache, batching, quantization", "10, 11"],
   ["Google, Microsoft, Atlassian, Rippling", "Broad products", "General design is enough; Lessons 02–04 add useful depth for senior design rounds", "02–04"]]}},
   {callout: {t: "Applied AI roles at these companies", s: "If you interview for an AI-focused team, expect the AI system design and project depth from Courses 1–9 and 14, with the company's own platform in the background (for example a RAG system on Snowflake or Databricks data, or an inference service at NVIDIA). This course gives you that platform layer."}}]},
 {id: "method", nav: "The method", part: "Answer shape", h: "One method for every 'how does X work inside?' question",
  blocks: [{steps: [
   ["Purpose", "What problem does it solve, in one sentence? 'Kafka is a durable, replicated, partitioned log for streaming events.'"],
   ["Data layout", "How is data stored? Files, pages, segments, columns, blocks, and what indexes sit beside them."],
   ["Write path", "Follow one write from client to disk: buffers, logs, replication, acknowledgement."],
   ["Read path", "Follow one read: caches, indexes, which files are touched, what gets skipped."],
   ["Failure and recovery", "What happens when a process, disk or machine dies mid-operation? What makes it safe?"],
   ["Trade-offs and knobs", "What does the design give up, and which settings move the balance (for example acks, isolation level, compaction style)?"],
   ["Numbers", "A few rough figures: latencies, sizes, throughput. They show you've worked with the real thing."]]},
   {say: "Let me walk through it from a single write. The producer sends a batch to the partition leader, which appends it to the end of its log on disk. Followers fetch from the leader and append the same records. Once all in-sync replicas have it, the leader moves the high watermark forward, and only then do consumers see it. If the leader dies, a new leader is chosen from the in-sync replicas, so committed data isn't lost."}]},
 {id: "depth", nav: "How deep", part: "Calibration", h: "How deep to go",
  blocks: [{table: {cols: ["Level", "What it sounds like", "Enough for"], rows: [
   ["1 · Names", "'Kafka is a message queue; Snowflake is a warehouse.'", "Not enough for senior infrastructure interviews"],
   ["2 · Mechanism", "'Kafka appends to partitioned logs; replicas in the ISR must have a record before it's committed.'", "Most senior rounds at these companies"],
   ["3 · Trade-offs and edge cases", "'With acks=1 a leader crash can lose acknowledged writes; with acks=all and min.insync.replicas=2 it can't, at the cost of latency.'", "Strong hire signal; aim here for your target company's core product"],
   ["4 · Implementation detail", "Exact file formats, specific code paths", "Rarely needed unless you're joining that exact team"]]}},
   {callout: {cls: "warn", t: "Be honest about the edge of your knowledge", s: "'I know the mechanism at this level; I haven't worked with the internals of X directly' is far better than inventing details. Interviewers here will notice invented details (Course 16, Lesson 10)."}}]}
],
cards: [
 {id: "c-i01-1", q: "The seven-step method for 'how does X work inside?'", a: "Purpose, data layout, write path, read path, failure and recovery, trade-offs and knobs, numbers."},
 {id: "c-i01-2", q: "Which lessons matter for Snowflake, Confluent, Rubrik and NVIDIA?", a: "Snowflake 03–05; Confluent 02 and 06; Rubrik 08 (plus concurrency); NVIDIA 10–11."},
 {id: "c-i01-3", q: "What depth is the strong-hire target for your target company's core product?", a: "Level 3: the mechanism plus trade-offs and edge cases, with the settings that move the balance."}]
});
