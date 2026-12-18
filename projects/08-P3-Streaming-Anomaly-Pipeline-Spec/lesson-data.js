PJ_DATA.push({
n: "08",
big: "Streaming is about correctness under failure: every event processed once, in the right time window, even when consumers crash, events arrive late or schemas change.",
lead: "P3 is a real-time anomaly detection pipeline. Payment-style events flow into Kafka, a stream processor computes features in time windows, a model and rules score each event, and alerts arrive with a short, LLM-written explanation. The senior part is the guarantees: exactly-once results, late events, schema evolution, replay and backfill, all proven with crash drills.",
why: "This is the project that speaks directly to Confluent, Databricks, Snowflake and Rubrik, and to Stripe's fraud world. Streaming semantics are hard, rarely shown in portfolios, and they come up constantly in senior system design.",
an: {t: "The bank teller and the fraud desk", s: "Every transaction slip goes into a tray (Kafka). A fraud clerk reads the slips in order, keeps a running tally per customer for the last ten minutes (windows), and flags a customer who suddenly withdraws ten times in five minutes. If the clerk faints mid-stack, the replacement must continue from the right slip, never skip one and never count one twice. Late slips from a branch with slow couriers must still land in the right ten-minute tally."},
project: {id: "P3", name: "Streaming anomaly pipeline", repo: "~/Desktop/Projects/realtime-anomaly-pipeline",
 pitch: "A real-time anomaly detection pipeline: schema-managed events on Kafka, event-time windowed features in Flink with watermarks, exactly-once results proven by crash drills, an online/offline feature store, model + rule scoring, LLM-explained alerts, replay and backfill, and end-to-end latency under load.",
 numbers: ["Sustained events/s and end-to-end p99 latency (event → alert)", "Duplicates and lost events after a mid-run crash (target: 0 / 0)", "Late events correctly assigned (% within allowed lateness)", "Precision and recall at a fixed alert budget on labelled data", "Consumer lag under load and recovery time after a restart", "Backfill speed (events/s) and result match vs streaming"],
 companies: [["Confluent", "Kafka semantics, Schema Registry, Flink, exactly-once"], ["Databricks", "Streaming into Delta tables, feature store, ML on streams"], ["Snowflake", "Streaming ingestion into Iceberg/Delta tables, governed data"], ["Rubrik", "Anomaly detection on data activity (file-activity variant)"], ["Stripe", "Real-time fraud signals on payment events"]]},
sections: [
 {id: "problem", nav: "Problem and users", part: "Spec", h: "The problem and the users",
  two: [[{p: "A payments company needs to spot unusual activity within seconds (card testing, account takeover, bursts of failed payments) and explain each alert to an analyst. The pipeline must not miss events, must not double-count them after failures, and must stay correct when events arrive late."},
         {table: {cols: ["User", "Needs"], rows: [["Fraud analyst", "Fast alerts with a clear reason"], ["Data scientist", "Point-in-time-correct training data; same features online and offline"], ["Platform engineer (you)", "Throughput, latency, lag, recovery, schema evolution"], ["Auditor", "Every alert traceable to its input events"]]}}],
        [{h3: "Scope"}, {grid: [["In scope", "Event generator, Kafka + Schema Registry, Flink (or Kafka Streams) windows, exactly-once, feature store, scoring, alerts topic, LLM explanations, replay/backfill, metrics, load and crash tests.", "good"], ["Out of scope", "A real payment system, a large ML research effort, a full analyst UI (a simple alert viewer is enough).", "bad"]], cols: 1}]]},
 {id: "data", nav: "Data", part: "Spec", h: "Data",
  blocks: [{table: {cols: ["Source", "Use"], rows: [
   ["Your own event generator (recommended core)", "Realistic payment events with event time, IDs, merchants, devices; inject known anomaly patterns (bursts, new device + high amount, many small failed charges) so you have labels"],
   ["PaySim (a public synthetic mobile-money dataset)", "Replay labelled transactions to measure precision/recall"],
   ["A public credit-card fraud dataset", "Offline model training and comparison"],
   ["Rubrik-style variant (optional)", "File-activity events (reads, writes, renames per host); flag mass-modification bursts typical of ransomware"]]}},
   {callout: {t: "Generate disorder on purpose", s: "Your generator should be able to delay some events (late arrivals), duplicate some (producer retries), and reorder within a partition-key range, so your guarantees are tested, not assumed."}}]},
 {id: "arch", nav: "Architecture", part: "Design", h: "Architecture",
  blocks: [{flow: ["Event generator", "Kafka topic (keyed by account) + Schema Registry", "*Flink: event-time windows, watermarks, checkpoints", "Online features (Redis) / offline (Delta or Iceberg)", "Scoring: rules + model", "Alerts topic → LLM explainer → alert store"]},
   {table: {cols: ["Component", "Suggested choice", "Alternatives", "Why"], rows: [
    ["Broker", "Apache Kafka (KRaft mode) or Redpanda in Docker", "Confluent Cloud free trial", "Local, free, Kafka-compatible; cloud for a final demo"],
    ["Schemas", "Schema Registry with Avro or Protobuf; backward-compatible evolution", "JSON Schema", "Shows contract thinking; enables safe evolution"],
    ["Stream processing", "Apache Flink (Flink SQL or PyFlink)", "Kafka Streams (Java), Spark Structured Streaming", "Event time, watermarks, exactly-once checkpoints; very relevant to Confluent and Databricks"],
    ["Online features", "Redis", "RocksDB state inside Flink", "Low-latency reads for scoring and for the API"],
    ["Offline store", "Delta Lake or Apache Iceberg tables (Parquet), queried with DuckDB", "Plain Parquet", "Lakehouse formats are the Databricks/Snowflake language"],
    ["Model", "Rules + an isolation forest or gradient-boosted model", "Deep models", "Simple, explainable, quick to evaluate"],
    ["LLM explainer", "Any LLM via your P2 gateway", "Templates only", "Connects projects; explanation evaluated for faithfulness"],
    ["Observability", "Prometheus + Grafana (lag, latency, throughput)", "Hosted monitoring", "Lag and end-to-end latency are the key streaming metrics"]]}}]},
 {id: "decisions", nav: "Key decisions", part: "Design", h: "Key design decisions to make (and record)",
  blocks: [{pairs: [
   ["How do you get exactly-once results?", "Kafka idempotent producer, Flink checkpointing with a transactional Kafka sink (consumers read committed), or an idempotent upsert sink keyed by event ID. Prove it with a crash drill and record why you chose one."],
   ["Partition key", "Account ID keeps an account's events ordered and its features on one task; watch for hot keys (a big merchant) and record the trade-off."],
   ["Watermarks and allowed lateness", "Pick from observed delays (e.g. 99th percentile lateness); late-beyond-allowed events go to a side output and are counted, not silently dropped."],
   ["Online/offline skew", "Compute features with the same definitions for streaming and backfill; compare values on a sample to prove there's no skew."],
   ["Schema evolution", "Only backward-compatible changes (add optional fields with defaults); test a producer upgrade while consumers run."]]}]}
],
cards: [
 {id: "c-08-1", q: "Name three ways to get exactly-once results in P3.", a: "Idempotent producer + Flink checkpoints + transactional Kafka sink (read committed); or an idempotent upsert sink keyed by event ID; proven by a crash drill."},
 {id: "c-08-2", q: "How do you choose the watermark delay?", a: "From observed lateness (e.g. its 99th percentile), with an allowed-lateness window; events later than that go to a side output and are counted."},
 {id: "c-08-3", q: "Which companies does P3 speak to most, and why?", a: "Confluent (Kafka, Flink, exactly-once), Databricks and Snowflake (streaming into lakehouse tables, features), Rubrik (anomaly detection on data activity), Stripe (fraud)."}]
});
