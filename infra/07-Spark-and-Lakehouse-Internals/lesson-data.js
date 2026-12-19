LC_DATA.push({
n: "07",
big: "Spark splits work into stages at every shuffle, and shuffles are where time goes. Delta Lake turns a folder of Parquet files into a table with transactions by keeping an ordered log of which files belong to each version.",
lead: "Spark runs a query as many small tasks spread across a cluster. Most performance problems come down to how much data moves between machines (shuffles), how evenly it's spread (skew), and which join strategy is chosen. The lakehouse layer (Delta Lake, and similarly Apache Iceberg and Hudi) adds ACID transactions, time travel and schema control on top of cheap object storage using a transaction log. This lesson covers both.",
why: "Databricks builds Spark, Delta Lake and Photon; their senior interviews often probe how a query really executes and how concurrent writers stay safe. The same knowledge helps any AI engineer who prepares training or retrieval data at scale.",
an: {t: "Sorting exam papers across a district", s: "Each school (executor) first sorts its own papers into subject piles: that's local work with no travel (narrow). Then all maths piles must travel to the maths examiner, science to the science examiner: that's the shuffle, the slow part with vans on the road. If one subject has ten times more papers, that examiner works late while others wait (skew). A tiny list everyone needs, like the answer key, is just photocopied to every school (broadcast)."},
sections: [
 {id: "exec", nav: "Execution", part: "How a query runs", h: "Driver, jobs, stages and tasks",
  blocks: [{flow: ["Code / SQL", "Logical plan (Catalyst optimises)", "Physical plan", "*Job → stages split at shuffles", "Tasks (one per partition) on executors"]},
   {list: ["The <b>driver</b> plans the work; <b>executors</b> on worker machines run tasks and hold cached data.", "Transformations are lazy. An action (count, write, collect) triggers a <b>job</b>.", "<b>Narrow</b> transformations (filter, map, select) work within a partition. <b>Wide</b> ones (groupBy, most joins, distinct, repartition) need a <b>shuffle</b>: map tasks write data partitioned by key to local disk, and reduce tasks fetch their piece from every map task over the network.", "Each shuffle boundary starts a new <b>stage</b>. A stage runs one <b>task</b> per partition; a stage is only as fast as its slowest task.", "The Catalyst optimiser pushes filters down to the scan, prunes unused columns and picks join strategies. Whole-stage code generation fuses operators into tight loops. On Databricks, the Photon engine runs many operators as vectorised native code."]},
   {callout: {t: "Default to remember", s: "spark.sql.shuffle.partitions defaults to 200: too many tiny tasks for small data, too few for terabytes. Adaptive Query Execution (on by default since Spark 3.2) coalesces small shuffle partitions at runtime."}}]},
 {id: "joins", nav: "Joins and skew", part: "Where time goes", h: "Join strategies and skew",
  blocks: [{table: {cols: ["Strategy", "When", "Cost"], rows: [
   ["Broadcast hash join", "One side is small (default threshold spark.sql.autoBroadcastJoinThreshold = 10 MB)", "No shuffle of the big side: the small table is copied to every executor"],
   ["Sort-merge join", "Both sides large (the usual default)", "Shuffle both sides by key, sort, then merge"],
   ["Shuffle hash join", "One side much smaller but too big to broadcast", "Shuffle both; build a hash table from the smaller side per partition"]]}},
   {p: "<b>Skew</b>: if one key (a huge customer, a null key) holds a large share of rows, one task gets most of the work. Fixes: let AQE split skewed partitions automatically; broadcast the other side if it's small; filter or handle nulls separately; or <b>salt</b> the key: add a random suffix 0..k−1 on the big side and replicate the small side k times, so the hot key spreads over k tasks."},
   {code: String.raw`import random, zlib
from collections import Counter

def partition_sizes(keys, partitions):
    return Counter(zlib.crc32(k.encode()) % partitions for k in keys)

random.seed(1)
# 40% of rows belong to one hot customer
keys = ["customer-1"] * 40_000 + [f"customer-{random.randint(2, 5000)}" for _ in range(60_000)]
before = partition_sizes(keys, 50)

SALT = 20
salted = [f"{k}#{random.randrange(SALT)}" if k == "customer-1" else k for k in keys]
after = partition_sizes(salted, 50)

print("largest partition before:", max(before.values()), "after salting:", max(after.values()))`,
    title: "Salting a hot key spreads it across tasks",
    check: String.raw`assert max(before.values()) >= 40_000
assert max(after.values()) < 12_000
assert sum(after.values()) == len(keys)`}]},
 {id: "tuning", nav: "Tuning checklist", part: "Practical", h: "A tuning checklist",
  blocks: [{steps: [["Read the plan and the UI", "Use EXPLAIN and the Spark UI: which stage is slow, how much shuffle read and write, and is one task much slower than the median (skew)?"], ["Read less", "Filter early, select only needed columns, and lay out data so filters prune files (partitioning by a low-cardinality column like date, plus clustering or Z-ordering)."], ["Move less", "Broadcast small tables; avoid unnecessary repartition and distinct; pre-aggregate before joining."], ["Spread evenly", "Fix skew with AQE, salting or separate handling of hot keys and nulls."], ["Avoid small files", "Thousands of tiny files slow every read. Compact them (OPTIMIZE in Delta) and avoid over-partitioning."], ["Memory", "Spills to disk and out-of-memory errors usually mean partitions are too large or data is skewed, not that you need bigger machines."]]}]},
 {id: "delta", nav: "Delta Lake", part: "Lakehouse", h: "How Delta Lake adds transactions to object storage",
  blocks: [{list: ["A Delta table is a folder of Parquet data files plus a <b>_delta_log</b> folder of numbered commit files (000…000.json, 000…001.json, …).", "Each commit lists <b>actions</b>: add these files, remove those files, change the schema or table properties. A table version is the result of replaying the log up to that commit. Every so often (by default every 10 commits) a Parquet checkpoint summarises the state so readers don't replay everything.", "Data files are never modified. An UPDATE writes new files with the changed rows and removes the old files in the same commit (or marks rows deleted using deletion vectors).", "<b>Optimistic concurrency</b>: a writer reads the latest version, writes its data files, then tries to create the next commit file atomically. If another writer got there first, it checks whether the other commit conflicts with what it read (for example, removed a file it depended on). No conflict: retry as the next version. Conflict: fail.", "Readers always see a complete version: <b>snapshot isolation</b> for reads, serializable for writes by default.", "<b>Time travel</b> reads an older version. <b>VACUUM</b> deletes files no longer referenced, older than the retention period (7 days by default), which also limits how far back you can travel."]},
   {exercise: {id: "ex-delta", title: "A Delta-style transaction log with optimistic concurrency",
    prompt: "Model a table as an ordered log of commits, each adding and removing file names. Support reading any version, and committing with optimistic concurrency: appends can be retried on top of newer versions, but a transaction that removes a file someone else already removed must fail.",
    reqs: ["snapshot(version=None) returns the set of live files at that version (latest by default)", "begin() records the version the transaction read", "commit(txn) succeeds if no commit since txn's read version removed any file txn removes or read; otherwise raises ConcurrentModification", "Successful commits get the next version number"],
    hints: ["Replay add and remove actions in order to build a snapshot.", "On commit, look at every commit after the read version: if its removed files intersect your removed files or your read set, it's a conflict."],
    code: String.raw`class ConcurrentModification(Exception):
    pass

class DeltaLog:
    def __init__(self):
        self.commits: list[dict] = []          # version i -> {"add": set, "remove": set}

    @property
    def version(self) -> int:
        return len(self.commits) - 1

    def snapshot(self, version: int | None = None) -> set:
        upto = self.version if version is None else version
        files = set()
        for c in self.commits[:upto + 1]:
            files -= c["remove"]
            files |= c["add"]
        return files

    def begin(self):
        return Txn(self, self.version)

class Txn:
    def __init__(self, log: DeltaLog, read_version: int):
        self.log, self.read_version = log, read_version
        self.read_files: set = set()
        self.add: set = set()
        self.remove: set = set()

    def read(self):
        self.read_files = self.log.snapshot(self.read_version)
        return self.read_files

    def commit(self) -> int:
        log = self.log
        for c in log.commits[self.read_version + 1:]:
            if c["remove"] & (self.remove | self.read_files):
                raise ConcurrentModification(sorted(c["remove"] & (self.remove | self.read_files)))
        log.commits.append({"add": set(self.add), "remove": set(self.remove)})
        return log.version`,
    tests: String.raw`log = DeltaLog()
t = log.begin(); t.add = {"a.parquet", "b.parquet"}; assert t.commit() == 0
t = log.begin(); t.add = {"c.parquet"}; assert t.commit() == 1
assert log.snapshot() == {"a.parquet", "b.parquet", "c.parquet"}

# UPDATE rewrites a file: remove old, add new, in one commit
t = log.begin(); t.read(); t.remove = {"a.parquet"}; t.add = {"a2.parquet"}; assert t.commit() == 2
assert log.snapshot() == {"a2.parquet", "b.parquet", "c.parquet"}
assert log.snapshot(1) == {"a.parquet", "b.parquet", "c.parquet"}      # time travel

# Two blind appends started from the same version both succeed
x, y = log.begin(), log.begin()
x.add = {"d.parquet"}; y.add = {"e.parquet"}
assert x.commit() == 3 and y.commit() == 4

# Two updates of the same file: the second must fail
u1, u2 = log.begin(), log.begin()
u1.read(); u2.read()
u1.remove = {"b.parquet"}; u1.add = {"b2.parquet"}
u2.remove = {"b.parquet"}; u2.add = {"b3.parquet"}
u1.commit()
try:
    u2.commit(); raise AssertionError("expected conflict")
except ConcurrentModification:
    pass
assert "b2.parquet" in log.snapshot() and "b3.parquet" not in log.snapshot()`,
    cx: "snapshot: O(total actions up to the version); checkpoints make it O(actions since the last checkpoint). commit: O(actions in commits since the read version).",
    follow: [["How is 'create the next commit file atomically' done on object storage?", "Using put-if-absent (a conditional write) where the store supports it, or a coordination service or catalog that serialises commits."],
     ["Why do too many small commits hurt?", "Each creates small files and log entries; readers open more files. Batch writes, use OPTIMIZE to compact, and rely on checkpoints."],
     ["How do Iceberg and Hudi differ?", "Same goal (ACID tables on object storage). Iceberg tracks snapshots with manifest files and a catalog pointer swap; Hudi focuses on upserts with timelines. Delta UniForm can expose Delta tables as Iceberg."]]}}]}
],
cards: [
 {id: "c-i07-1", q: "What creates a new stage in Spark?", a: "A shuffle (wide dependency). Each stage runs one task per partition and is as slow as its slowest task."},
 {id: "c-i07-2", q: "Three join strategies and when?", a: "Broadcast hash (one side small, default threshold 10 MB), sort-merge (both large, default), shuffle hash (one side smaller but too big to broadcast)."},
 {id: "c-i07-3", q: "Four ways to fix skew?", a: "AQE skew-join splitting, broadcast the other side, handle nulls or hot keys separately, salt the key."},
 {id: "c-i07-4", q: "How does Delta Lake provide transactions?", a: "An ordered log of commits listing added and removed immutable files; versions are log replays; writers use optimistic concurrency with atomic creation of the next commit file."}]
});
