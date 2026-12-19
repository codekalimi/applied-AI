LC_DATA.push({
n: "06",
big: "Kafka is a replicated, partitioned, append-only log. Ordering is per partition, durability comes from the in-sync replicas, and consumers simply remember an offset.",
lead: "Kafka looks like a queue from outside, but inside it's a set of append-only logs. That one design choice explains almost everything: why it's fast, why ordering is per partition, why consumers can replay data, and how it achieves exactly-once processing. This lesson walks through topics and partitions, the on-disk layout, replication with the in-sync replica set, producer acks, consumer groups and offsets, exactly-once semantics, log compaction, and the newer KRaft and tiered storage.",
why: "Kafka is Confluent's whole business and a core part of Databricks' and many AI platforms' streaming pipelines. Expect 'What happens when a broker dies?', 'How do you get exactly-once?', and 'How many partitions do you need?'.",
an: {t: "A railway station's arrival register", s: "Each platform (partition) has its own register where every train is written on the next line, never erased. Ordering is clear within one platform's register, but not across platforms. Several clerks (replicas) keep copies. Different departments (consumer groups) read the registers at their own pace, each keeping a bookmark (offset) of the last line they processed."},
sections: [
 {id: "log", nav: "The log", part: "Layout", h: "Topics, partitions, segments and offsets",
  blocks: [{list: ["A <b>topic</b> is split into <b>partitions</b>. Each partition is an ordered, append-only log; each record gets the next <b>offset</b> (0, 1, 2…).", "Ordering is guaranteed only within a partition. The producer picks a partition by hashing the record key, so all events for one key (one order, one user) stay in order.", "On disk, a partition is a series of <b>segment</b> files. Only the newest (active) segment is written to. Each segment has a sparse offset index and a time index, so a read at offset N jumps near the right position in the file.", "Retention deletes whole old segments by time or size. Consumers that fall behind retention lose data.", "Speed comes from sequential disk writes, batching and compression of record batches, the OS page cache, and zero-copy transfer from file to network (sendfile)."]},
   {table: {cols: ["Choice", "Effect"], rows: [
    ["More partitions", "More parallelism (one consumer per partition per group) and throughput, but more files, more leader elections on failure, and more memory per broker"],
    ["Partition count", "Hard to change later for keyed topics (keys would move partitions). Size for peak throughput ÷ per-partition throughput, with headroom"],
    ["Keys", "Same key → same partition → ordered. A hot key creates a hot partition"]]}}]},
 {id: "replication", nav: "Replication", part: "Durability", h: "Replication, ISR and acks",
  blocks: [{list: ["Each partition has one <b>leader</b> and some <b>followers</b> (replication factor, commonly 3). Producers write to the leader; followers fetch from it.", "The <b>in-sync replica set (ISR)</b> is the leader plus followers that are caught up within a time limit (replica.lag.time.max.ms). Slow followers drop out and rejoin once they catch up.", "The <b>high watermark</b> is the offset up to which every ISR member has the data. Consumers only see records below it, so they never read something that could disappear in a failover.", "If the leader dies, the controller picks a new leader from the ISR. Electing an out-of-sync replica (unclean leader election) restores availability but can lose data; it's disabled by default."]},
   {table: {cols: ["Producer acks", "Leader replies when", "Risk"], rows: [
    ["acks=0", "Never waits", "Lost on any failure; fastest"],
    ["acks=1", "Leader has written it", "Lost if the leader dies before followers copy it"],
    ["acks=all", "All current ISR members have it", "Safe as long as the ISR has more than one member"]]}},
   {callout: {t: "The durability recipe", s: "replication.factor=3, min.insync.replicas=2, acks=all. If the ISR shrinks below 2, writes are rejected instead of silently becoming unsafe. Tolerates one broker failure with no loss of acknowledged data."}}]},
 {id: "consumers", nav: "Consumer groups", part: "Reading", h: "Consumer groups and offsets",
  blocks: [{list: ["Consumers in the same <b>group</b> share a topic's partitions: each partition goes to exactly one consumer in the group. Extra consumers beyond the partition count sit idle.", "Different groups read independently: analytics, search indexing and fraud detection can each read the full stream.", "Each group commits its <b>offsets</b> to an internal topic (__consumer_offsets). After a restart, it resumes from the last committed offset.", "Commit after processing and you get <b>at-least-once</b> (a crash between processing and commit causes a repeat). Commit before processing and you get <b>at-most-once</b>.", "When consumers join or leave, partitions are reassigned (a <b>rebalance</b>). Cooperative rebalancing and the newer consumer group protocol (KIP-848, in Kafka 4.0) move only the partitions that need to move."]},
   {exercise: {id: "ex-kafka", title: "A partitioned log with consumer groups",
    prompt: "Model a topic: keyed records go to partitions by hash; each partition assigns offsets; consumer groups are assigned partitions and commit offsets; a restart resumes from the committed offset.",
    reqs: ["produce(key, value) returns (partition, offset); the same key always lands in the same partition", "assign(group, consumers) splits partitions across consumers (round-robin over sorted partition ids)", "poll(group, consumer, max_records) returns records from the consumer's partitions after the group's committed offsets", "commit(group, partition, offset) stores the next offset to read; groups are independent"],
    hints: ["Use a stable hash (for example zlib.crc32) so partitioning doesn't change between runs; Python's hash() for strings is randomised per process.", "Keep committed offsets per (group, partition); poll reads from there without committing."],
    code: String.raw`import zlib

class Topic:
    def __init__(self, partitions: int):
        self.logs = [[] for _ in range(partitions)]       # each record: (key, value)
        self.committed = {}                              # (group, partition) -> next offset
        self.assignment = {}                             # (group, consumer) -> [partitions]

    def partition_for(self, key: str) -> int:
        return zlib.crc32(key.encode()) % len(self.logs)

    def produce(self, key: str, value):
        p = self.partition_for(key)
        self.logs[p].append((key, value))
        return p, len(self.logs[p]) - 1

    def assign(self, group: str, consumers: list[str]):
        for c in consumers:
            self.assignment[(group, c)] = []
        for i, p in enumerate(range(len(self.logs))):
            self.assignment[(group, consumers[i % len(consumers)])].append(p)

    def poll(self, group: str, consumer: str, max_records: int = 100):
        out = []
        for p in self.assignment.get((group, consumer), []):
            start = self.committed.get((group, p), 0)
            for off in range(start, len(self.logs[p])):
                if len(out) == max_records:
                    return out
                key, value = self.logs[p][off]
                out.append((p, off, key, value))
        return out

    def commit(self, group: str, partition: int, next_offset: int):
        self.committed[(group, partition)] = next_offset`,
    tests: String.raw`t = Topic(partitions=4)
placed = [t.produce(f"order-{i % 10}", i) for i in range(100)]
# same key -> same partition, offsets increase within a partition
by_key = {}
for i, (p, off) in enumerate(placed):
    by_key.setdefault(f"order-{i % 10}", set()).add(p)
assert all(len(ps) == 1 for ps in by_key.values())
for p in range(4):
    assert [off for (pp, off) in placed if pp == p] == list(range(len(t.logs[p])))

# two consumers in one group split the 4 partitions
t.assign("billing", ["c1", "c2"])
assert t.assignment[("billing", "c1")] == [0, 2] and t.assignment[("billing", "c2")] == [1, 3]
seen = t.poll("billing", "c1", 1000) + t.poll("billing", "c2", 1000)
assert sorted(v for (_, _, _, v) in seen) == list(range(100))   # every record exactly once across the group

# per-key order is preserved
for key in by_key:
    vals = [v for (_, _, k, v) in seen if k == key]
    assert vals == sorted(vals)

# commit, then "restart": resume after the committed offset
p0 = t.poll("billing", "c1", 1000)
last_p0 = max(off for (p, off, _, _) in p0 if p == 0)
t.commit("billing", 0, last_p0 + 1)
again = t.poll("billing", "c1", 1000)
assert all(p != 0 for (p, _, _, _) in again)        # partition 0 fully consumed

# another group reads independently from the start
t.assign("analytics", ["a1"])
assert len(t.poll("analytics", "a1", 1000)) == 100`,
    cx: "produce O(1); poll O(records returned + assigned partitions).",
    follow: [["A consumer crashes after processing but before committing. What happens?", "Its partitions move to another consumer, which starts from the last committed offset, so some records are processed twice (at-least-once). Make processing idempotent, or use transactions."],
     ["Why can't a group have more active consumers than partitions?", "Each partition is assigned to one consumer in the group to keep per-partition order; extras are idle standbys."],
     ["How do you add partitions to a keyed topic safely?", "You can add them, but hash(key) mod N changes, so a key's new records go to a different partition than its old ones. Plan the count up front, or migrate to a new topic."]]}}]},
 {id: "eos", nav: "Exactly-once", part: "Guarantees", h: "Exactly-once semantics",
  blocks: [{steps: [["Idempotent producer", "Each producer has an ID and numbers its batches per partition. The broker drops duplicates caused by retries, so a retry never writes a record twice. On by default in modern clients."], ["Transactions", "A producer can write to several partitions and commit consumer offsets in one atomic transaction (read-process-write). A transaction coordinator writes commit or abort markers into the logs."], ["read_committed consumers", "Consumers with isolation.level=read_committed skip records from aborted or still-open transactions."], ["The boundary", "Exactly-once covers Kafka to Kafka. Writing to an external database needs idempotent writes or storing offsets in that database in the same transaction."]]},
   {say: "Exactly-once in Kafka is really two things: an idempotent producer, so retries don't create duplicates, and transactions, so the output records and the consumer's offset commit succeed or fail together. Consumers in read-committed mode never see aborted output. Outside Kafka, I still need idempotent sinks."}]},
 {id: "more", nav: "Compaction, KRaft, tiers", part: "Other internals", h: "Compaction, KRaft and tiered storage",
  blocks: [{grid: [["Log compaction", "For keyed topics, keep at least the latest record per key and remove older ones in the background. A record with a null value (tombstone) deletes the key. Used for changelogs and state such as 'current address per customer'."], ["KRaft", "Cluster metadata (topics, partitions, leaders, ISR) is stored in an internal Raft-replicated log run by a small controller quorum, replacing ZooKeeper. Kafka 4.0 removed ZooKeeper mode entirely."], ["Tiered storage", "Older segments move to object storage while recent ones stay on broker disks. Brokers become lighter, retention becomes cheap, and rebalancing moves less data."], ["Consumer lag", "The difference between the latest offset and the committed offset. The key health metric for any consumer group."]], cols: 2}]}
],
cards: [
 {id: "c-i06-1", q: "Where does Kafka guarantee ordering?", a: "Within a partition only. Records with the same key go to the same partition, so they stay in order."},
 {id: "c-i06-2", q: "What are the ISR and the high watermark?", a: "ISR: leader plus followers that are caught up. High watermark: offset up to which all ISR members have the data; consumers only read below it."},
 {id: "c-i06-3", q: "The durability recipe?", a: "Replication factor 3, min.insync.replicas=2, acks=all: no loss of acknowledged writes with one broker down; writes rejected if the ISR shrinks too far."},
 {id: "c-i06-4", q: "How does Kafka achieve exactly-once?", a: "Idempotent producer (no duplicates from retries) plus transactions (output and offset commits are atomic) and read_committed consumers; external sinks still need idempotent writes."}]
});
