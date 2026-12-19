/* Course 17 · Infrastructure Deep Dives: lesson list (reuses the LC_* engine from Course 15) */
window.LC_LESSONS = [
 {n:"01", dir:"01-What-Infra-Interviews-Probe", t:"What infra interviews probe", part:"A", d:"Which deep topics each infrastructure-heavy company tends to test, how deep to go, and how to answer 'how does X work inside?'."},
 {n:"02", dir:"02-Distributed-Systems-Core", t:"Distributed systems core", part:"A", d:"Replication, quorums, leader election and Raft, partitioning, clocks and the failure cases everything else builds on."},
 {n:"03", dir:"03-Storage-Engines-B-Trees-and-LSM", t:"Storage engines: B-trees and LSM trees", part:"B", d:"Pages, the write-ahead log, buffer pools, B+trees vs LSM trees, compaction, Bloom filters and amplification."},
 {n:"04", dir:"04-Transactions-and-Isolation", t:"Transactions and isolation", part:"B", d:"ACID, MVCC, isolation levels and their anomalies (including write skew), locking vs optimistic control, and two-phase commit."},
 {n:"05", dir:"05-Columnar-Warehouses-Snowflake-Style", t:"Columnar warehouses (Snowflake-style)", part:"B", d:"Column storage, compression, vectorised execution, micro-partitions and pruning, separated storage and compute, time travel and cloning."},
 {n:"06", dir:"06-Kafka-Internals", t:"Kafka internals", part:"B", d:"The partitioned log, segments and indexes, replication with ISR, acks, consumer groups, exactly-once, compaction, KRaft and tiered storage."},
 {n:"07", dir:"07-Spark-and-Lakehouse-Internals", t:"Spark and lakehouse internals", part:"B", d:"Jobs, stages and tasks, shuffles, join strategies, skew, adaptive execution, and how Delta Lake adds transactions to object storage."},
 {n:"08", dir:"08-Backup-and-Storage-Systems", t:"Backup and storage systems", part:"C", d:"File system basics, snapshots, incremental-forever backups, deduplication with content-defined chunking, erasure coding and ransomware defence."},
 {n:"09", dir:"09-Payments-Grade-APIs", t:"Payments-grade APIs", part:"C", d:"Idempotency keys, API design and versioning, double-entry ledgers, webhooks, state machines and reconciliation."},
 {n:"10", dir:"10-GPU-and-CUDA-Fundamentals", t:"GPU and CUDA fundamentals", part:"D", d:"How a GPU differs from a CPU, the CUDA thread model, the memory hierarchy, memory- vs compute-bound work, the roofline and FlashAttention."},
 {n:"11", dir:"11-LLM-Inference-Serving", t:"LLM inference serving", part:"D", d:"Prefill vs decode, KV cache sizing, continuous batching and PagedAttention, quantization, speculative decoding, parallelism and serving stacks."},
 {n:"12", dir:"12-Question-Bank-and-Study-Plan", t:"Question bank and study plan", part:"E", d:"60 deep-dive questions with key points, mapped to companies and lessons, and a plan to study only what your next interview needs."}
];
window.LC_PARTS = {A:"Part A · Foundations", B:"Part B · Data systems", C:"Part C · Storage and payments", D:"Part D · GPUs and inference", E:"Part E · Practice"};
window.LC_DATA = window.LC_DATA || [];
