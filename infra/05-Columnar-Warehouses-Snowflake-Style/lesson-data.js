LC_DATA.push({
n: "05",
big: "Analytical queries read a few columns from billions of rows. Warehouses win by storing columns together, compressing them, skipping blocks using min/max metadata, and processing values in batches.",
lead: "Transaction databases (Lesson 03) are built to fetch or change a few whole rows quickly. Warehouses like Snowflake, BigQuery and Redshift, and lakehouse formats like Parquet with Delta Lake, are built to scan huge tables and aggregate a few columns. This lesson covers column storage and compression, vectorised execution, Snowflake-style micro-partitions and pruning, separated storage and compute, and features like time travel and zero-copy cloning that fall out of immutable files.",
why: "This is Snowflake's core product and half of Databricks'. 'Why is a column store faster for this query?' and 'How does the warehouse avoid scanning the whole table?' are standard deep-dive questions, and the same ideas power any AI pipeline that reads big datasets.",
an: {t: "Exam marks: by student or by subject", s: "A row store is like keeping one sheet per student with all their marks. A column store keeps one sheet per subject with every student's marks. To answer 'what's the average maths score?', you pick up just the maths sheet. If the sheets are grouped by class and each bundle notes 'lowest and highest roll number inside', you can skip whole bundles without opening them. That's pruning."},
sections: [
 {id: "columns", nav: "Columns and compression", part: "Layout", h: "Column storage and compression",
  blocks: [{table: {cols: ["", "Row store", "Column store"], rows: [
   ["Layout", "All columns of a row together", "All values of a column together (in large blocks)"],
   ["Best for", "Fetch or update a few full rows (OLTP)", "Scan and aggregate a few columns over many rows (OLAP)"],
   ["Reading 3 of 100 columns", "Reads all 100", "Reads only 3"],
   ["Compression", "Mixed types side by side; modest", "Similar values side by side; often 5–10× or more"],
   ["Single-row update", "Cheap", "Expensive: rewrite blocks, so warehouses batch changes"]]}},
   {grid: [["Dictionary encoding", "Replace repeated strings with small integer codes ('Mumbai' → 3)."], ["Run-length encoding", "Store 'value × count' for runs; great on sorted columns."], ["Bit-packing and delta", "Store small integers in few bits; store differences between sorted values."], ["General compression", "Then apply a fast codec (Snappy, LZ4, Zstandard) to each block."]], cols: 2},
   {p: "<b>Vectorised execution</b>: instead of passing one row at a time through each operator (the classic 'Volcano' model), engines process batches of thousands of column values in tight loops, often using SIMD instructions. Combined with compression and late materialisation (combine columns into rows only at the end), this makes scans many times faster."}]},
 {id: "micro", nav: "Micro-partitions and pruning", part: "Skipping data", h: "Micro-partitions and pruning",
  blocks: [{list: ["Snowflake stores tables as immutable <b>micro-partitions</b>: columnar files holding roughly 50–500 MB of uncompressed data each, created automatically as data is loaded.", "For every micro-partition, the metadata layer keeps per-column statistics such as minimum and maximum values, null counts and distinct counts.", "A query with WHERE order_date = '2026-03-01' first checks this metadata and skips every partition whose date range can't match. Scanning 2% of partitions instead of 100% is often the biggest speed-up in the system.", "Pruning only works if related values sit together. Data loaded in date order is naturally clustered by date. For other filters you can define a <b>clustering key</b> so the service reorganises partitions in the background; Parquet-based lakehouses use sorting, Z-ordering or liquid clustering for the same goal.", "Updates and deletes don't modify files: they write new micro-partitions and mark old ones as replaced (copy-on-write)."]},
   {exercise: {id: "ex-prune", title: "Pruning with min/max statistics",
    prompt: "Model a table split into fixed-size partitions, each storing its rows plus min/max statistics per column. Implement a range query that uses the statistics to skip partitions, and show that clustering by the filter column makes pruning dramatically better.",
    reqs: ["Table(rows, partition_size) splits rows into partitions in the given order", "Each partition stores min and max for every column", "query(column, low, high) returns matching rows and how many partitions were scanned", "Compare scanned partitions for randomly ordered vs sorted data"],
    hints: ["A partition can be skipped if its max < low or its min > high.", "Only scanned partitions are read row by row."],
    code: String.raw`class Partition:
    def __init__(self, rows: list[dict]):
        self.rows = rows
        cols = rows[0].keys()
        self.min = {c: min(r[c] for r in rows) for c in cols}
        self.max = {c: max(r[c] for r in rows) for c in cols}

class Table:
    def __init__(self, rows: list[dict], partition_size: int):
        self.partitions = [Partition(rows[i:i + partition_size])
                           for i in range(0, len(rows), partition_size)]

    def query(self, column, low, high):
        scanned, out = 0, []
        for p in self.partitions:
            if p.max[column] < low or p.min[column] > high:
                continue                      # pruned using metadata only
            scanned += 1
            out.extend(r for r in p.rows if low <= r[column] <= high)
        return out, scanned`,
    tests: String.raw`import random
random.seed(7)
rows = [{"order_id": i, "day": random.randint(1, 365), "amount": random.randint(1, 5000)} for i in range(20000)]

shuffled = Table(rows, partition_size=500)                              # 40 partitions
clustered = Table(sorted(rows, key=lambda r: r["day"]), partition_size=500)

res1, scanned1 = shuffled.query("day", 100, 102)
res2, scanned2 = clustered.query("day", 100, 102)
assert sorted(r["order_id"] for r in res1) == sorted(r["order_id"] for r in res2)   # same answer
assert len(shuffled.partitions) == 40
assert scanned1 == 40          # random order: every partition's range covers the filter
assert scanned2 <= 2           # clustered: only the partitions holding those days
# filtering on a column the data isn't clustered by gets no benefit
_, scanned3 = clustered.query("amount", 2000, 2100)
assert scanned3 == 40`,
    cx: "Pruning costs O(partitions) metadata checks; scanning costs O(rows in surviving partitions).",
    follow: [["How does a warehouse decide to re-cluster?", "It measures overlap: how many partitions' ranges overlap for the clustering key (clustering depth). High overlap triggers background reorganisation, which costs compute."],
     ["What about joins?", "Many engines push down dynamic filters: after scanning the small side, use its key range or a Bloom filter to prune partitions on the big side."],
     ["Pruning on strings or JSON?", "Min/max still works for sortable strings; for semi-structured data, engines extract common paths into hidden columns with their own statistics."]]}}]},
 {id: "arch", nav: "Storage and compute", part: "Architecture", h: "Separated storage and compute",
  blocks: [{table: {cols: ["Layer", "What it does", "Why it matters"], rows: [
   ["Storage", "Micro-partitions in cloud object storage (S3, Azure Blob, GCS)", "Cheap, durable, effectively unlimited; shared by all compute"],
   ["Compute (virtual warehouses)", "Independent clusters that run queries, with local SSD caches of recently read files", "Size and scale each workload separately; loading doesn't slow dashboards; pay only while running"],
   ["Cloud services", "Metadata, query optimisation, transactions, security, access control", "Pruning metadata and transactional consistency live here"]]}},
   {grid: [["Result cache", "Identical query on unchanged data returns the stored result without running compute."], ["Local disk cache", "Each warehouse caches files it read recently; repeated scans avoid object storage."], ["Multi-cluster warehouses", "Add clusters automatically when many users query at once (concurrency), rather than making one cluster bigger (speed of one query)."], ["Transactions", "Commits are metadata updates that atomically swap which micro-partitions make up a table version."]], cols: 2}]},
 {id: "features", nav: "Time travel and cloning", part: "Immutable files pay off", h: "Time travel and zero-copy cloning",
  blocks: [{list: ["Because files are never modified, each table version is just a list of micro-partitions. Keeping old lists lets you query a table 'as of' an earlier time (<b>Time Travel</b>; Snowflake retains 1 day by default and up to 90 days on higher editions, followed by a 7-day Fail-safe period for recovery by support).", "<b>Zero-copy cloning</b> creates a new table, schema or database that points at the same micro-partitions. It's instant and uses no extra storage until either copy changes; then only the new partitions cost space.", "The same idea powers Delta Lake's time travel and Iceberg snapshots (Lesson 07)."]},
   {say: "A column store wins on analytics for three reasons: it reads only the columns the query needs, those columns compress very well, and min/max metadata on each micro-partition lets it skip most of the table. Separating storage from compute then lets every team run its own warehouse on the same data."}]}
],
cards: [
 {id: "c-i05-1", q: "Three reasons column stores are fast for analytics?", a: "Read only needed columns; strong compression of similar values; skip blocks using min/max metadata (plus vectorised execution)."},
 {id: "c-i05-2", q: "What is pruning and when does it work well?", a: "Skipping micro-partitions whose min/max ranges can't match the filter; works when data is clustered by the filtered column."},
 {id: "c-i05-3", q: "Why separate storage and compute?", a: "Cheap shared storage; independent, elastic compute per workload; pay for compute only while it runs."},
 {id: "c-i05-4", q: "How do time travel and zero-copy cloning work?", a: "Files are immutable, so a table version is a list of files; keep old lists for time travel; a clone points at the same files until changes write new ones."}]
});
