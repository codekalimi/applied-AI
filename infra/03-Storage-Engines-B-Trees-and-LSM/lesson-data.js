LC_DATA.push({
n: "03",
big: "Databases store data in one of two ways: update pages in place (B-trees: fast reads) or append and merge later (LSM trees: fast writes). A write-ahead log makes both crash-safe.",
lead: "Under every database is a storage engine that decides how bytes sit on disk. Two designs dominate. B+trees, used by Postgres, MySQL InnoDB and most relational databases, keep sorted pages and update them in place. LSM trees, used by RocksDB, Cassandra and many newer systems, buffer writes in memory and write sorted files that are merged in the background. This lesson covers both, the write-ahead log, the buffer pool, and the read, write and space amplification trade-off interviewers like to probe.",
why: "Snowflake, Databricks, Confluent and Rubrik engineers work on storage all day. 'B-tree or LSM, and why?' and 'What happens to a write before it's safe?' are common questions, and they show whether you understand cost at the disk level.",
an: {t: "A school register vs a daily diary", s: "A class register (B-tree) has a fixed page per student; to record attendance you find the right page and write in place. Finding a student is quick, but every update means flipping to the right page. A diary (LSM) just gets today's notes appended at the end, which is very fast to write. To answer 'what's Ravi's latest marks?' you check the newest pages first, and every month you rewrite the diary into a clean summary (compaction)."},
sections: [
 {id: "basics", nav: "Pages, WAL, buffer pool", part: "Foundations", h: "Pages, the write-ahead log and the buffer pool",
  blocks: [{grid: [
   ["Pages", "Disks are read and written in blocks, so databases store data in fixed-size pages (8 KB in Postgres, 16 KB in InnoDB by default). A row lookup really means 'which page, and is it in memory?'."],
   ["Buffer pool", "An in-memory cache of pages. Reads hit memory when they can; changed (dirty) pages are written back later. Its hit rate is a key performance number."],
   ["Write-ahead log (WAL)", "Before changing a page, the database appends a description of the change to a sequential log and flushes it (fsync). After a crash it replays the log, so committed changes survive even if dirty pages were never written."],
   ["Checkpoints", "Periodically, dirty pages are flushed and the log position is recorded, so recovery only replays the log after the last checkpoint and old log files can be recycled."]], cols: 2},
   {say: "A commit is durable once its WAL record is flushed to disk, not when the data page is written. Sequential log writes are cheap, and the random page writes happen later in the background. That's why the WAL is both a safety and a performance feature."}]},
 {id: "btree", nav: "B+trees", part: "Update in place", h: "B+trees",
  blocks: [{list: ["A balanced tree of pages. Internal pages hold keys and child pointers; leaf pages hold the rows (or pointers to them) and link to their neighbours for range scans.", "High fan-out (hundreds of keys per page) keeps the tree shallow: three or four levels index hundreds of millions of rows, and the top levels stay in memory.", "A lookup reads one page per level; a range scan finds the start and walks the leaf links.", "Inserts go into the right leaf; a full leaf splits into two and pushes a key up to its parent.", "Updates rewrite whole pages, so a small change can cost a full page write (write amplification), and random writes are slower than appends."]}]},
 {id: "lsm", nav: "LSM trees", part: "Append and merge", h: "LSM trees",
  blocks: [{flow: ["Write → WAL", "Memtable (sorted, in memory)", "*Flush: immutable sorted file (SSTable)", "Compaction merges files"]},
   {list: ["Writes go to the WAL and an in-memory sorted table (the memtable). When it's full, it's written out as an immutable sorted file (an SSTable). Writes are sequential and fast.", "Deletes write a tombstone marker; the old value disappears only when compaction merges past it.", "Reads check the memtable, then files from newest to oldest. A per-file Bloom filter says 'definitely not here' for most files, so most lookups touch only one or two files.", "Compaction merges files in the background, keeping only the newest value per key and dropping tombstones that are no longer needed.", "<b>Size-tiered</b> compaction merges similar-sized files: lower write cost, more space and read cost. <b>Leveled</b> compaction keeps each level's key ranges non-overlapping: better reads and space, more rewriting."]},
   {table: {cols: ["", "B+tree", "LSM tree"], rows: [
    ["Writes", "Random page updates; slower under heavy writes", "Sequential appends; very high write throughput"],
    ["Reads", "One path down the tree; predictable", "May check several files; Bloom filters and compaction keep it fast"],
    ["Space", "Pages partly empty after splits", "Old versions until compaction; compresses well"],
    ["Background work", "Little (vacuum in Postgres)", "Compaction competes for disk and CPU"],
    ["Typical users", "Postgres, MySQL InnoDB, SQL Server", "RocksDB, Cassandra, ScyllaDB, many time-series stores"]]}},
   {callout: {t: "Read, write and space amplification", s: "Write amplification: bytes written to disk per byte the user wrote. Read amplification: disk reads per lookup. Space amplification: disk used per byte of live data. You can lower any two at the expense of the third; naming this triangle is a strong signal."}}]},
 {id: "ex", nav: "Exercise", part: "Build", h: "Exercise: a tiny LSM tree",
  blocks: [{exercise: {id: "ex-lsm", title: "LSM key-value store with tombstones, Bloom filters and compaction",
   prompt: "Build an in-memory model of an LSM tree: put, get, delete, flush and compact, with a simple Bloom filter per flushed file so reads can skip files.",
   reqs: ["put and delete go to a memtable; when it reaches memtable_limit entries, flush it as an immutable sorted run", "get checks the memtable, then runs from newest to oldest; a tombstone means 'deleted'", "Each run has a Bloom filter; count how many runs a get actually searches", "compact() merges all runs into one, keeping the newest value per key and dropping tombstones"],
   hints: ["Store tombstones as a unique sentinel object, not None, so None can still be a real value.", "A Bloom filter: a bit array and k hash positions per key. 'Maybe present' if all k bits are set; 'definitely absent' if any is 0.", "Compaction: walk runs from oldest to newest into one dict so newer values overwrite older ones; then drop tombstones and sort."],
   design: [["BloomFilter", "add(key), might_contain(key)"], ["Run", "Immutable sorted list of (key, value) plus its Bloom filter; binary search for get"], ["LSMTree", "Memtable, list of runs (newest last), flush, compact, read path"]],
   code: String.raw`import bisect, hashlib

TOMBSTONE = object()

class BloomFilter:
    def __init__(self, bits: int = 256, hashes: int = 3):
        self.bits, self.hashes, self.array = bits, hashes, 0
    def _positions(self, key):
        digest = hashlib.sha256(repr(key).encode()).digest()
        return [int.from_bytes(digest[i * 4:(i + 1) * 4], 'big') % self.bits for i in range(self.hashes)]
    def add(self, key):
        for p in self._positions(key):
            self.array |= 1 << p
    def might_contain(self, key) -> bool:
        return all(self.array >> p & 1 for p in self._positions(key))

class Run:
    """An immutable sorted file (SSTable)."""
    def __init__(self, items: dict):
        self.keys = sorted(items)
        self.values = [items[k] for k in self.keys]
        self.bloom = BloomFilter()
        for k in self.keys:
            self.bloom.add(k)
    def get(self, key):
        i = bisect.bisect_left(self.keys, key)
        if i < len(self.keys) and self.keys[i] == key:
            return True, self.values[i]
        return False, None

class LSMTree:
    def __init__(self, memtable_limit: int = 4):
        self.limit = memtable_limit
        self.memtable: dict = {}
        self.runs: list[Run] = []          # oldest first
        self.runs_searched = 0             # for observing read amplification

    def put(self, key, value):
        self.memtable[key] = value
        if len(self.memtable) >= self.limit:
            self.flush()

    def delete(self, key):
        self.put(key, TOMBSTONE)

    def flush(self):
        if self.memtable:
            self.runs.append(Run(self.memtable))
            self.memtable = {}

    def get(self, key, default=None):
        self.runs_searched = 0
        if key in self.memtable:
            v = self.memtable[key]
            return default if v is TOMBSTONE else v
        for run in reversed(self.runs):    # newest first
            if not run.bloom.might_contain(key):
                continue                   # skipped without reading the file
            self.runs_searched += 1
            found, v = run.get(key)
            if found:
                return default if v is TOMBSTONE else v
        return default

    def compact(self):
        merged = {}
        for run in self.runs:              # oldest to newest: newer overwrite older
            merged.update(zip(run.keys, run.values))
        live = {k: v for k, v in merged.items() if v is not TOMBSTONE}
        self.runs = [Run(live)] if live else []`,
   tests: String.raw`db = LSMTree(memtable_limit=3)
for i in range(9):
    db.put(f"k{i}", i)                     # three flushes of three keys
assert len(db.runs) == 3 and db.memtable == {}
assert db.get("k0") == 0 and db.get("k8") == 8
db.put("k0", 100)                          # newer value in the memtable wins
assert db.get("k0") == 100
db.delete("k4")
assert db.get("k4") is None and db.get("k4", "gone") == "gone"
db.put("k9", None)                         # None is a real value, not a delete
db.flush()
assert db.get("k9", "missing") is None
# Bloom filters let most reads skip most runs
db.get("k1"); assert db.runs_searched == 1
db.get("nope"); assert db.runs_searched <= 1
# Compaction: one run, newest values, tombstones gone
db.compact()
assert len(db.runs) == 1
assert db.get("k0") == 100 and db.get("k4") is None and db.get("k7") == 7
assert "k4" not in db.runs[0].keys
assert db.runs[0].keys == sorted(db.runs[0].keys)`,
   cx: "put: O(1) amortised (plus O(m log m) per flush of m entries). get: O(r · log m) worst case over r runs, usually one run thanks to Bloom filters. compact: O(total entries · log).",
   follow: [["Make it crash-safe.", "Append every put and delete to a write-ahead log before updating the memtable; on start-up, replay the log into a new memtable. Delete the log once its memtable is flushed."],
    ["Why must tombstones survive until the oldest run is compacted?", "Otherwise an older run's value would 'come back to life' when the tombstone is dropped first."],
    ["Support range scans.", "Merge-iterate the memtable and all runs in key order (a heap of iterators), taking the newest version of each key and skipping tombstones."],
    ["How do you size Bloom filters?", "About 10 bits per key with 7 hash functions gives roughly a 1% false-positive rate."]]}}]}
],
cards: [
 {id: "c-i03-1", q: "When is a commit durable in a WAL-based database?", a: "When its log record is flushed to disk; data pages are written later, and recovery replays the log."},
 {id: "c-i03-2", q: "B+tree vs LSM tree in one line each?", a: "B+tree: sorted pages updated in place; predictable reads, slower random writes. LSM: memtable + immutable sorted files merged by compaction; fast writes, reads helped by Bloom filters."},
 {id: "c-i03-3", q: "What are the three amplifications?", a: "Write (disk bytes written per user byte), read (disk reads per lookup), space (disk used per live byte); improving two usually costs the third."},
 {id: "c-i03-4", q: "Size-tiered vs leveled compaction?", a: "Size-tiered: cheaper writes, more space and read cost. Leveled: non-overlapping levels, better reads and space, more rewriting."}]
});
