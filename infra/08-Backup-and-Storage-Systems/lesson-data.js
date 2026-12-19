LC_DATA.push({
n: "08",
big: "Modern backup is 'take a consistent snapshot, copy only what changed, store each unique chunk once, and make sure nobody, not even an attacker with admin rights, can delete it'.",
lead: "Backup and recovery systems sit under everything else: they must copy huge amounts of data without slowing production, store years of history cheaply, and restore quickly when ransomware or a mistake strikes. This lesson covers the file-system basics they build on, snapshots and consistency, incremental-forever backups, deduplication with content-defined chunking, replication vs erasure coding, and immutability. These are the ideas behind products like Rubrik's.",
why: "Rubrik and similar companies ask design and deep-dive questions in exactly this area, often combined with concurrency. The same ideas (chunking, hashing, reference counting, immutability) also appear in container registries, Git and AI dataset versioning.",
an: {t: "Photocopying a thick office file every night", s: "Copying the whole file every night wastes paper. Instead you photocopy only pages that changed since yesterday (incremental). If many files share the same standard pages, like the company letterhead and policy, you keep one copy and just note 'page 4 = standard policy' (deduplication). And you lock the copies in a safe that even the manager can't open for 30 days (immutability), so a thief who steals the manager's keys still can't destroy them."},
sections: [
 {id: "fs", nav: "File system basics", part: "Foundations", h: "File-system basics",
  blocks: [{grid: [["Inodes and blocks", "A file is metadata (an inode: size, owner, timestamps, pointers) plus data blocks on disk. A directory maps names to inodes."], ["Journaling", "Like a database WAL: metadata changes are logged first, so a crash doesn't corrupt the file system."], ["Copy-on-write file systems", "ZFS, Btrfs and many storage arrays never overwrite blocks in place; they write new blocks and switch pointers, which makes snapshots almost free."], ["fsync", "Writes sit in memory caches until flushed. Durable systems call fsync on data (and the directory, for new files) before reporting success."]], cols: 2}]},
 {id: "snap", nav: "Snapshots and consistency", part: "Capturing data", h: "Snapshots and consistency",
  blocks: [{table: {cols: ["Technique", "How", "Trade-off"], rows: [
   ["Copy-on-write snapshot", "Snapshot keeps the original blocks; before a block is first overwritten, its old content is copied aside", "Each first write after a snapshot costs an extra copy"],
   ["Redirect-on-write snapshot", "New writes go to new blocks; the snapshot keeps pointing at the old ones", "No extra copy, but data becomes fragmented over time"]]}},
   {table: {cols: ["Consistency level", "Meaning", "How"], rows: [
    ["Crash-consistent", "Like pulling the power plug: everything written to disk at one instant", "Storage or hypervisor snapshot; databases recover using their WAL"],
    ["Application-consistent", "The application flushed and paused writes, so data is clean without recovery", "Quiesce hooks (for example Windows VSS writers, database backup modes) just before the snapshot"]]}},
   {p: "<b>Incremental-forever</b>: take one full backup, then only changed blocks each time. Changed blocks are found by change tracking in the hypervisor or storage (for example VMware Changed Block Tracking), by comparing snapshots, or by scanning file metadata. Each backup can still be presented as a full point-in-time image because unchanged blocks are shared with older backups."},
   {table: {cols: ["Term", "Meaning"], rows: [["RPO (recovery point objective)", "How much data you can afford to lose: backup frequency"], ["RTO (recovery time objective)", "How fast you must be running again: restore speed, instant mount from backup storage"]]}}]},
 {id: "dedup", nav: "Deduplication", part: "Storing once", h: "Deduplication and content-defined chunking",
  blocks: [{list: ["Split data into chunks, hash each chunk (for example SHA-256) to get a fingerprint, and store a chunk only if its fingerprint is new. A file becomes a list of fingerprints (a 'recipe').", "<b>Fixed-size chunks</b> are simple, but inserting one byte near the start shifts every later boundary, so every chunk looks new.", "<b>Content-defined chunking (CDC)</b> chooses boundaries where a rolling hash of the last few bytes matches a pattern. Boundaries depend on content, not position, so after an insertion they resynchronise and most chunks still match.", "Chunks are reference-counted. When old backups expire, recipes are deleted, counts drop, and chunks with zero references are garbage-collected, carefully, because a new backup may be adding a reference at the same time.", "Compression and encryption interact with dedup: compress or encrypt per chunk after chunking, or identical data won't produce identical chunks."]},
   {exercise: {id: "ex-cdc", title: "Fixed vs content-defined chunking",
    prompt: "Implement fixed-size chunking and content-defined chunking with a rolling hash, plus a chunk store that keeps each unique chunk once. Show that after inserting a few bytes near the start of a file, CDC reuses most chunks while fixed-size chunking reuses almost none.",
    reqs: ["fixed_chunks(data, size) splits into equal pieces", "cdc_chunks(data, window, mask, min_size, max_size) cuts where the rolling hash of the last window bytes has (hash & mask) == 0, respecting min and max sizes", "ChunkStore.put(data, chunker) stores unseen chunks by SHA-256 and returns the recipe; it tracks how many new bytes were stored"],
    hints: ["A simple rolling hash: keep the sum of the last window bytes (add the new byte, subtract the byte leaving the window). Real systems use Rabin fingerprints or Gear hashing, but the idea is the same.", "Never cut before min_size bytes; always cut at max_size."],
    code: String.raw`import hashlib

def fixed_chunks(data: bytes, size: int):
    return [data[i:i + size] for i in range(0, len(data), size)]

def cdc_chunks(data: bytes, window: int = 16, mask: int = 0x3F, min_size: int = 64, max_size: int = 1024):
    """Cut where a rolling hash of the last 'window' bytes matches a pattern."""
    chunks, start, rolling = [], 0, 0
    for i, b in enumerate(data):
        rolling += b
        if i >= window:
            rolling -= data[i - window]
        length = i - start + 1
        mixed = (rolling * 2654435761) & 0xFFFFFFFF          # spread the bits
        if (length >= min_size and (mixed >> 8) & mask == 0) or length >= max_size:
            chunks.append(data[start:i + 1])
            start = i + 1
    if start < len(data):
        chunks.append(data[start:])
    return chunks

class ChunkStore:
    def __init__(self):
        self.chunks: dict[str, bytes] = {}
        self.bytes_stored = 0

    def put(self, data: bytes, chunker) -> list[str]:
        recipe = []
        for c in chunker(data):
            fp = hashlib.sha256(c).hexdigest()
            if fp not in self.chunks:
                self.chunks[fp] = c
                self.bytes_stored += len(c)
            recipe.append(fp)
        return recipe

    def get(self, recipe: list[str]) -> bytes:
        return b"".join(self.chunks[fp] for fp in recipe)`,
    tests: String.raw`import random
random.seed(42)
original = bytes(random.getrandbits(8) for _ in range(200_000))
edited = original[:1000] + b"INSERTED!" + original[1000:]      # 9 bytes inserted near the start

def new_bytes_after_edit(chunker):
    store = ChunkStore()
    r1 = store.put(original, chunker)
    before = store.bytes_stored
    r2 = store.put(edited, chunker)
    assert store.get(r1) == original and store.get(r2) == edited   # lossless
    return store.bytes_stored - before

fixed_new = new_bytes_after_edit(lambda d: fixed_chunks(d, 512))
cdc_new = new_bytes_after_edit(cdc_chunks)

assert fixed_new > 0.95 * len(edited)       # fixed: almost everything looks new
assert cdc_new < 0.05 * len(edited)         # CDC: only the chunks around the edit
# chunk sizes respect the limits
sizes = [len(c) for c in cdc_chunks(original)]
assert max(sizes) <= 1024 and min(sizes[:-1]) >= 64`,
    cx: "Chunking is O(n) in the data size; each chunk costs one hash and one dictionary lookup.",
    follow: [["Where should the fingerprint index live when there are billions of chunks?", "It no longer fits in memory: use a disk-based index with a Bloom filter or cache in front, and exploit locality (chunks from the same backup tend to be looked up together)."],
     ["Is a SHA-256 collision a real risk?", "The probability is astronomically small at any realistic scale; systems still verify on read with checksums to catch disk corruption, which is far more likely."],
     ["How do you garbage-collect safely while backups run?", "Mark-and-sweep with a grace period, or reference counts updated transactionally; never delete a chunk that a running backup might reference (for example, only delete chunks unreferenced since before the oldest running job started)."]]}}]},
 {id: "durable", nav: "Durability and immutability", part: "Keeping it safe", h: "Replication, erasure coding and immutability",
  blocks: [{table: {cols: ["", "3× replication", "Erasure coding (for example 6 data + 3 parity)"], rows: [
   ["Storage overhead", "3×", "(6+3)/6 = 1.5×"],
   ["Failures tolerated", "2 copies lost", "Any 3 of the 9 pieces lost"],
   ["Reads and repair", "Read any copy; repair by copying", "Normal reads need the data pieces; repair reads several pieces and recomputes (more network and CPU)"],
   ["Good for", "Hot, small, latency-sensitive data", "Large, colder data such as backups and object storage"]]}},
   {grid: [["Immutability", "Backups can't be changed or deleted until their retention expires (write-once-read-many), enforced by the storage layer, not just the UI."], ["Separate control", "Deletion and retention changes need more than one administrator or a separate security role, so stolen admin credentials aren't enough."], ["Air gap and copies", "Keep a copy logically or physically separated (another cloud account or site); the classic 3-2-1 rule: 3 copies, 2 media types, 1 off-site."], ["Detect and recover", "Watch for unusual change rates or encryption-like entropy in backups; find the last clean snapshot; restore at scale."]], cols: 2},
   {say: "For a backup system I'd take application-consistent snapshots, move only changed blocks, chunk them with content-defined chunking so duplicate data is stored once, and keep the chunks erasure-coded on immutable storage. Retention is enforced in the storage layer, so even an attacker with admin credentials can't delete backups before they expire."}]}
],
cards: [
 {id: "c-i08-1", q: "Crash-consistent vs application-consistent?", a: "Crash-consistent: a point-in-time image like a power cut; apps recover with their logs. Application-consistent: apps flushed and paused first (VSS, backup modes), so no recovery needed."},
 {id: "c-i08-2", q: "Why content-defined chunking?", a: "Boundaries depend on content, so an insertion shifts only nearby chunks; fixed-size chunking makes every later chunk look new."},
 {id: "c-i08-3", q: "Replication vs erasure coding?", a: "Replication: 3× space, simple fast reads and repair. Erasure coding k+m: (k+m)/k space, tolerates m losses, costlier repair; best for large, colder data."},
 {id: "c-i08-4", q: "How do you protect backups from ransomware?", a: "Immutability enforced in storage, separate control for deletion (multi-person approval), off-site or logically air-gapped copies, anomaly detection and fast clean restores."}]
});
