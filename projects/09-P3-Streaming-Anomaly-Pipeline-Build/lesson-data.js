PJ_DATA.push({
n: "09",
big: "Build it simple first (a Python consumer), then move to Flink once you've felt the problems it solves: windows, late data, state and exactly-once.",
lead: "Ten milestones, built by hand in the new project's own session. You start with a plain Python consumer so you understand offsets, commits and duplicates directly, then move to Flink for event-time windows and checkpoints. M1–M4 are the minimum showable version. Crash drills are part of the milestones, not an afterthought.",
why: "Most streaming portfolios stop at 'I consumed from Kafka'. Showing that you measured duplicates after a crash, handled late events, and replayed a day of data with matching results is what makes Confluent- or Databricks-style interviewers lean in.",
an: {t: "Learning to drive in an empty ground first", s: "You learn clutch and gears in an empty ground before driving on the highway. The Python consumer is the empty ground: you feel offsets and duplicates with your hands. Flink is the highway car with cruise control and airbags, and you'll understand why each of those features exists."},
sections: [
 {id: "milestones", nav: "Milestones", part: "Build", h: "The ten milestones",
  lead: "M1–M4 are the minimum showable version. Keep a running docs/failures.md: streaming bugs are the best interview stories you'll ever have.",
  blocks: [{milestones: [
   ["Events, schema and producer", "Kafka (or Redpanda) and Schema Registry in Docker Compose; an Avro/Protobuf schema; a generator producing keyed events with event time, IDs and injected anomalies, plus late, duplicate and out-of-order events; idempotent producer settings.", "events flow at a configurable rate and validate against the schema", "events/s produced; % late/duplicate injected"],
   ["Python consumer, the hard way", "Consumer group with manual offset commits; per-account rolling counts; a dead-letter topic for poison events; observe what happens to duplicates when you commit before vs after processing.", "you can explain (and show) at-least-once vs at-most-once with your own logs", "duplicates/losses with each commit strategy; consumer lag"],
   ["Flink windows and watermarks", "Re-implement features in Flink (SQL or PyFlink): tumbling and sliding windows by event time, watermarks, late events to a side output, checkpointing to local storage.", "window results match a batch computation on the same data", "late events handled vs dropped; checkpoint duration"],
   ["Exactly-once results + crash drill", "Transactional Kafka sink (or idempotent upsert sink by event ID); kill the job mid-run and restart from the checkpoint; reconcile outputs against inputs.", "zero duplicates and zero losses across three crash drills", "duplicates/losses after crash (0/0); recovery time"],
   ["Feature store: online and offline", "Write features to Redis (online) and Delta Lake or Iceberg (offline); build a point-in-time-correct training set; check online/offline skew on a sample.", "skew check passes; training set has no future leakage", "% feature values matching; point-in-time join correctness test"],
   ["Scoring and evaluation", "Rules plus a model (isolation forest or gradient boosting) scoring in the stream; alerts topic; evaluate on labelled replays with a fixed alert budget.", "precision/recall measured on held-out labelled events", "precision and recall at N alerts/hour; scoring latency"],
   ["LLM alert explanations", "For each alert, generate a 2–3 sentence explanation from the features (through your P2 gateway), with guardrails: only cite provided features, no invented facts; evaluate 50 explanations for faithfulness.", "faithfulness checked against features", "faithfulness rate; cost and latency per explanation"],
   ["Schema evolution, replay and backfill", "Add a backward-compatible field while the pipeline runs; replay a day of events from Kafka offsets or the offline store into a separate job; compare results with the live pipeline.", "upgrade with no downtime; backfill results match", "backfill events/s; match rate with streaming results"],
   ["Observability and load", "Prometheus/Grafana for throughput, end-to-end latency (event time → alert), consumer lag; ramp load; scale partitions and parallelism; find and fix a bottleneck.", "dashboard in README; a before/after tuning result", "max sustained events/s; e2e p50/p99; lag recovery time"],
   ["Docs and story", "README with architecture, guarantees table (what is exactly-once and what isn't), numbers, decisions, failures, demo video, blog post on 'what I learned about exactly-once'.", "a stranger understands it in 30 seconds", "the final numbers and guarantees table"]]}]},
 {id: "drills", nav: "Failure drills", part: "Break it", h: "Failure drills for P3",
  blocks: [{table: {cols: ["Drill", "Expected finding", "Write up"], rows: [
   ["Kill the consumer/job mid-batch", "Duplicates (at-least-once) or losses (at-most-once) without the right setup", "Counts per strategy; the exactly-once fix"],
   ["Send events 10 minutes late", "Wrong windows or silently dropped events", "Watermark and lateness settings; side-output counts"],
   ["Hot key: one merchant sends 50% of traffic", "One task overloaded, lag grows", "Key salting or two-stage aggregation; before/after lag"],
   ["Poison message (invalid schema)", "Consumer crash loop", "Dead-letter topic and alert"],
   ["Broker restart", "Producer errors, consumer rebalance", "Retry/idempotence settings; recovery time"],
   ["Incompatible schema change", "Consumers break", "Registry compatibility rules blocking it"]]}}]},
 {id: "kit", nav: "Interview kit", part: "Talk about it", h: "Interview kit",
  blocks: [{say: "I built a real-time anomaly pipeline: schema-managed events on Kafka, Flink computing event-time windowed features with watermarks, a Redis online store and a Delta offline store, and model-plus-rules scoring with LLM-written explanations. It sustains X events a second with Y ms end-to-end p99. In three crash drills it produced zero duplicates and zero lost results, and a replay of a full day matched the live output. The most instructive bug was a hot merchant key; I can walk you through the fix."},
   {pairs: [
    ["What does exactly-once actually mean in your pipeline?", "Each input event affects the output exactly once despite failures: Flink checkpoints state and offsets together, and the sink commits transactionally (or upserts idempotently). External side effects like sending an email are still at-least-once and need their own dedup."],
    ["Event time vs processing time: why does it matter here?", "Late or delayed events must count in the window when they happened, otherwise bursts are split or missed; watermarks decide when a window can close."],
    ["How did you choose partitions and keys?", "By account for ordering and state locality; partitions sized for target throughput and parallelism; hot keys handled by salting or pre-aggregation."],
    ["How do you avoid training/serving skew?", "Same feature definitions for streaming and backfill, point-in-time joins for training, and a sampled comparison of online and offline values."],
    ["How would you scale to 1 million events per second?", "More partitions and parallelism, larger state backends (RocksDB) with incremental checkpoints, tuned batching and compression, regional clusters, tiered storage."],
    ["What happens during a schema change?", "Backward-compatible evolution enforced by the registry; consumers upgraded first; tested live."],
    ["How do you measure precision and recall in a stream?", "Labelled replays with injected and known anomalies, a fixed alert budget, and comparing alerts to labels over a period."],
    ["Why Flink over Spark Structured Streaming or Kafka Streams?", "Give your real reason (event-time semantics, per-event latency, SQL); acknowledge when the others fit better (Kafka Streams for library-style apps, Spark when the batch stack is already Spark)."]]}]}
],
cards: [
 {id: "c-09-1", q: "Why start P3 with a plain Python consumer before Flink?", a: "To feel offsets, commits, duplicates and lag first-hand, so you can explain what Flink's windows, watermarks and checkpoints solve."},
 {id: "c-09-2", q: "Which P3 milestones form the minimum showable version?", a: "M1 events + schema + producer, M2 Python consumer with commit strategies and DLQ, M3 Flink windows/watermarks, M4 exactly-once with crash drills."},
 {id: "c-09-3", q: "Name four P3 failure drills.", a: "Crash mid-run, late events, hot key, poison message (also broker restart, incompatible schema change)."}]
});
