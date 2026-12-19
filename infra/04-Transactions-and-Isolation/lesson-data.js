LC_DATA.push({
n: "04",
big: "Isolation levels are a list of anomalies you're willing to allow. Know the anomalies (dirty read, non-repeatable read, phantom, lost update, write skew), and you can explain any level.",
lead: "Transactions let many users change data at once without seeing each other's half-finished work. Databases achieve this with locks, multi-version concurrency control (MVCC), or both. This lesson covers ACID in practical terms, how MVCC gives each transaction its own snapshot, which anomalies each isolation level permits, and how transactions span machines with two-phase commit.",
why: "Payments (Stripe), warehouses (Snowflake), Delta Lake (Databricks) and any senior backend role probe this. 'Is snapshot isolation enough to stop double-booking?' separates people who know the names from people who know the behaviour.",
an: {t: "Booking the last train berth", s: "Two agents check the same train at the same moment. Both see one berth free, both book it, and two passengers turn up for one seat. Isolation is the set of rules that stops this: either the second agent waits (locking), or the system notices the clash at confirmation time and makes one agent retry (optimistic control)."},
sections: [
 {id: "acid", nav: "ACID and MVCC", part: "Foundations", h: "ACID in practice, and MVCC",
  blocks: [{table: {cols: ["Letter", "Means", "Usually provided by"], rows: [
   ["Atomicity", "All of a transaction's changes happen, or none do", "Undo information or new versions that are discarded on abort, plus the WAL"],
   ["Consistency", "Constraints still hold afterwards (application rules plus database constraints)", "Constraints, triggers, and your application logic"],
   ["Isolation", "Concurrent transactions don't see each other's partial work, to the chosen level", "Locks, MVCC, conflict detection"],
   ["Durability", "Committed changes survive crashes", "WAL flushed before commit, replication"]]}},
   {p: "<b>MVCC</b>: instead of overwriting a row, the database keeps versions tagged with the transaction that created (and later deleted) them. A transaction reads from a snapshot: the versions committed before it started (or before each statement, depending on the level). Readers don't block writers and writers don't block readers. Old versions are cleaned up later (Postgres VACUUM, InnoDB purge)."}]},
 {id: "anomalies", nav: "Anomalies", part: "What goes wrong", h: "The anomalies",
  blocks: [{table: {cols: ["Anomaly", "What happens", "Example"], rows: [
   ["Dirty read", "Reading another transaction's uncommitted change", "You see a balance that is later rolled back"],
   ["Non-repeatable read", "Reading the same row twice gives different values", "Price changes between two reads in one report"],
   ["Phantom", "Re-running a query returns new or missing rows", "A COUNT changes because someone inserted a matching row"],
   ["Lost update", "Two read-modify-write cycles overwrite each other", "Two increments of a counter produce +1 instead of +2"],
   ["Write skew", "Two transactions read overlapping data, then write different rows, together breaking a rule neither broke alone", "Two doctors both see 'two on call' and both go off call, leaving none"]]}},
   {table: {cols: ["Level", "Prevents", "Still allows", "Notes"], rows: [
    ["Read committed", "Dirty reads", "Non-repeatable reads, phantoms, lost updates, write skew", "Default in Postgres, Oracle, SQL Server"],
    ["Repeatable read / snapshot isolation", "Dirty and non-repeatable reads, most phantoms; Postgres also aborts on concurrent update of the same row", "Write skew", "MySQL InnoDB's default is repeatable read; Postgres's repeatable read is snapshot isolation"],
    ["Serializable", "All of the above: the result equals some one-at-a-time order", "Nothing (but transactions may be aborted and must be retried)", "Via strict two-phase locking or serializable snapshot isolation (Postgres SSI)"]]}},
   {callout: {cls: "warn", t: "The interview trap", s: "Snapshot isolation does <b>not</b> prevent write skew. To stop double-booking you need serializable isolation, an explicit lock on the rows you checked (SELECT ... FOR UPDATE), or a unique constraint that makes the clash a write-write conflict."}}]},
 {id: "ex", nav: "Exercise", part: "Build", h: "Exercise: watch write skew happen",
  blocks: [{exercise: {id: "ex-mvcc", title: "A tiny MVCC store with snapshot isolation (and its write-skew hole)",
   prompt: "Build a key-value store where each transaction reads from a snapshot taken at begin, and commit fails if another transaction committed a write to the same key after the snapshot (first committer wins). Then show write skew slipping through, and fix it.",
   reqs: ["begin() returns a transaction with a snapshot version", "read sees its own writes, otherwise the newest version committed at or before the snapshot", "commit aborts with Conflict on a write-write clash; otherwise installs versions with a new commit number", "Add an optional read-set check (serializable mode) that also aborts if anything this transaction read was changed after its snapshot"],
   hints: ["Store versions per key as a list of (commit_version, value).", "Keep a write set and a read set per transaction.", "Write-write check: for each key written, was there a version newer than the snapshot? Serializable mode: do the same check for keys read."],
   code: String.raw`class Conflict(Exception):
    pass

class Store:
    def __init__(self, serializable: bool = False):
        self.versions: dict[str, list[tuple[int, object]]] = {}
        self.clock = 0
        self.serializable = serializable

    def begin(self):
        return Txn(self, self.clock)

    def latest_version(self, key) -> int:
        vs = self.versions.get(key)
        return vs[-1][0] if vs else 0

class Txn:
    def __init__(self, store: Store, snapshot: int):
        self.store, self.snapshot = store, snapshot
        self.writes: dict = {}
        self.reads: set = set()

    def read(self, key, default=None):
        if key in self.writes:
            return self.writes[key]
        self.reads.add(key)
        for version, value in reversed(self.store.versions.get(key, [])):
            if version <= self.snapshot:
                return value
        return default

    def write(self, key, value):
        self.writes[key] = value

    def commit(self):
        s = self.store
        to_check = set(self.writes) | (self.reads if s.serializable else set())
        for key in to_check:
            if s.latest_version(key) > self.snapshot:
                raise Conflict(key)
        s.clock += 1
        for key, value in self.writes.items():
            s.versions.setdefault(key, []).append((s.clock, value))`,
   tests: String.raw`def setup(serializable):
    s = Store(serializable)
    t = s.begin(); t.write("alice_on_call", True); t.write("bob_on_call", True); t.commit()
    return s

# Snapshot reads: a later commit is invisible to an older snapshot
s = setup(False)
t1 = s.begin()
t2 = s.begin(); t2.write("alice_on_call", False); t2.commit()
assert t1.read("alice_on_call") is True
# Lost update is prevented (first committer wins)
s = setup(False)
a, b = s.begin(), s.begin()
a.write("counter", 1); b.write("counter", 1)
a.commit()
try:
    b.commit(); raise AssertionError("expected conflict")
except Conflict:
    pass

def doctors(serializable):
    s = setup(serializable)
    t1, t2 = s.begin(), s.begin()
    # each checks that two doctors are on call, then takes themselves off
    if t1.read("alice_on_call") and t1.read("bob_on_call"):
        t1.write("alice_on_call", False)
    if t2.read("alice_on_call") and t2.read("bob_on_call"):
        t2.write("bob_on_call", False)
    t1.commit()
    try:
        t2.commit()
    except Conflict:
        pass
    r = s.begin()
    return r.read("alice_on_call") or r.read("bob_on_call")

assert doctors(serializable=False) is False   # write skew: nobody on call!
assert doctors(serializable=True) is True     # read-set check aborts the second`,
   cx: "Reads walk a key's version list (O(versions)); commit checks each written (and, in serializable mode, read) key: O(keys touched).",
   follow: [["Is checking the read set enough for true serializability?", "It's close to optimistic concurrency control. Real serializable snapshot isolation also tracks predicate reads (ranges) so new matching rows count as conflicts, and it aborts only on dangerous patterns to reduce false aborts."],
    ["How would you fix write skew without serializable mode?", "Lock the rows you read (SELECT ... FOR UPDATE), add a constraint, or put both facts in one row so the clash becomes a write-write conflict."],
    ["How are old versions cleaned up?", "Track the oldest active snapshot; versions older than the newest one visible to it can be removed (vacuum or purge)."]]}}]},
 {id: "2pc", nav: "Distributed transactions", part: "Across machines", h: "Transactions across machines",
  blocks: [{steps: [["Two-phase commit (2PC)", "A coordinator asks every participant to prepare (make the change durable but not visible, and promise to commit). If all say yes, it tells them to commit; if any says no, abort."], ["The weakness", "If the coordinator dies after 'prepare', participants hold locks and can't decide alone (blocking). Real systems replicate the coordinator's decision with consensus."], ["Alternatives", "Sagas: a sequence of local transactions with compensating actions (refund after charge). The outbox pattern: write the business change and an event in one local transaction, then publish the event reliably."]]},
   {callout: {t: "Where you'll meet this", s: "Payments (Lesson 09) mostly use idempotency, ledgers and sagas rather than 2PC across services. Kafka's exactly-once transactions (Lesson 06) and Delta Lake commits (Lesson 07) are specialised atomic-commit protocols."}}]}
],
cards: [
 {id: "c-i04-1", q: "Five anomalies?", a: "Dirty read, non-repeatable read, phantom, lost update, write skew."},
 {id: "c-i04-2", q: "Does snapshot isolation prevent write skew?", a: "No. Use serializable isolation, lock the rows you read (FOR UPDATE), or a constraint that turns it into a write-write conflict."},
 {id: "c-i04-3", q: "What does MVCC give you?", a: "Each transaction reads a consistent snapshot of versions; readers and writers don't block each other; old versions are cleaned later."},
 {id: "c-i04-4", q: "2PC's main weakness and the common alternative?", a: "It blocks if the coordinator fails after prepare; services often use sagas with compensating actions and the outbox pattern."}]
});
