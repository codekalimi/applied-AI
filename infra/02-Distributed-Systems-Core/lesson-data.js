LC_DATA.push({
n: "02",
big: "Every infrastructure system answers the same three questions: how is data split (partitioning), how is it copied (replication), and who decides the order when machines disagree (leaders and consensus)?",
lead: "Kafka, Snowflake's metadata, Spark's driver, backup clusters and inference schedulers are all built from a few distributed-systems ideas. This lesson covers the ones interviewers probe: replication styles, quorums, leader election and Raft, partitioning, and the failures that make all of it hard: crashed nodes, slow networks, and clocks that can't be trusted.",
why: "Deep-dive questions at Confluent, Databricks, Rubrik and Snowflake quickly reach 'what if this node dies?' or 'what if the network splits?'. Clear answers here make every later lesson easier.",
an: {t: "A family WhatsApp group deciding a wedding date", s: "Ten relatives must agree on a date while some are offline and messages arrive late. If everyone decides on their own, you get two different dates (split brain). So the family picks one person to announce decisions (a leader), and a date is final once a majority have said 'okay' (a quorum). If the announcer goes quiet, the family picks a new one, but only someone who has seen all the confirmed decisions (an up-to-date log)."},
sections: [
 {id: "replication", nav: "Replication", part: "Copies", h: "Replication: three styles",
  blocks: [{table: {cols: ["Style", "How it works", "Good for", "Watch out for", "Examples"], rows: [
   ["Single leader", "All writes go to one leader; followers copy its log", "Simple ordering; strong consistency if reads go to the leader", "Leader failover; follower lag on replica reads", "Postgres, MySQL, Kafka (per partition)"],
   ["Multi-leader", "Several leaders accept writes and exchange changes", "Multi-region writes, offline clients", "Write conflicts need resolution rules", "Multi-region setups, collaborative editors"],
   ["Leaderless (quorum)", "Clients write to W replicas and read from R of N", "High availability, no failover step", "Conflicts and read repair; tuning R and W", "Cassandra, DynamoDB-style stores"]]}},
   {p: "<b>Synchronous vs asynchronous.</b> A synchronous follower must confirm a write before the client is told 'done'; an asynchronous one catches up later. Synchronous is safer but slower and can block if the follower is down; asynchronous can lose recent writes on failover. Most systems mix them: Kafka waits for the in-sync replicas, Postgres can require one synchronous standby."}]},
 {id: "quorum", nav: "Quorums", part: "Overlap", h: "Quorums: why R + W > N works",
  blocks: [{p: "With N replicas, if every write reaches W of them and every read asks R of them, and R + W > N, then every read set overlaps every write set in at least one replica, so a read always sees the latest acknowledged write (assuming versions let you pick the newest). The check below proves it by trying every combination for small N."},
   {code: String.raw`from itertools import combinations

def always_overlap(n: int, w: int, r: int) -> bool:
    """True if every possible write set of size w meets every read set of size r."""
    nodes = range(n)
    return all(set(ws) & set(rs)
               for ws in combinations(nodes, w)
               for rs in combinations(nodes, r))

for n, w, r in [(3, 2, 2), (5, 3, 3), (3, 1, 3), (3, 2, 1), (5, 2, 3)]:
    print(n, w, r, "R+W>N" if r + w > n else "R+W<=N", always_overlap(n, w, r))`,
    title: "Quorum overlap, checked exhaustively",
    check: String.raw`assert always_overlap(3, 2, 2) and always_overlap(5, 3, 3) and always_overlap(3, 1, 3)
assert not always_overlap(3, 2, 1) and not always_overlap(5, 2, 3)
for n in range(1, 7):
    for w in range(1, n + 1):
        for r in range(1, n + 1):
            assert always_overlap(n, w, r) == (r + w > n)`},
   {callout: {t: "Quorums aren't the whole story", s: "Overlap guarantees a read can see the latest write, but concurrent writes, failed partial writes and clock-based 'last write wins' can still surprise you. That's why systems that need strict ordering use a leader with consensus instead."}}]},
 {id: "raft", nav: "Raft", part: "Consensus", h: "Leader election and Raft in plain English",
  blocks: [{steps: [
   ["Terms", "Time is divided into numbered terms. Each term has at most one leader. A higher term always wins."],
   ["Election", "A follower that hears nothing from a leader for a random timeout becomes a candidate, increases the term, and asks for votes. Each node votes once per term, and only for a candidate whose log is at least as up to date as its own. A majority of votes makes a leader."],
   ["Log replication", "Clients send commands to the leader. The leader appends them to its log and sends them to followers."],
   ["Commit", "An entry is committed once a majority of nodes store it (for entries from the leader's current term). Committed entries are applied to the state machine and never lost."],
   ["Safety", "Because any two majorities overlap, a new leader always has every committed entry. That's why clusters use odd sizes: 3 nodes tolerate 1 failure, 5 tolerate 2."]]},
   {exercise: {id: "ex-raft-commit", title: "Raft leader: what is committed?",
    prompt: "Given the leader's log (a list of entry terms, index 1 upwards), its current term, and the highest log index each node (including the leader) is known to store, return the commit index.",
    reqs: ["An index N is committed if a majority of nodes store index ≥ N and the entry at N is from the current term", "Committing N also commits everything before it", "Return 0 if nothing can be committed"],
    hints: ["Sort the match indexes in descending order; the value at position majority − 1 is the highest index a majority holds.", "Then walk down from there until you find an entry from the current term (the Raft rule that prevents a subtle safety bug)."],
    code: String.raw`def commit_index(log_terms: list[int], current_term: int, match_index: list[int]) -> int:
    """log_terms[i] is the term of entry i+1. match_index includes the leader itself."""
    majority = len(match_index) // 2 + 1
    candidate = sorted(match_index, reverse=True)[majority - 1]   # held by a majority
    for n in range(candidate, 0, -1):
        if log_terms[n - 1] == current_term:
            return n          # entries before n are committed with it
    return 0`,
    tests: String.raw`# 5 nodes, all entries from term 2: index 3 is on 3 of 5 nodes
assert commit_index([2, 2, 2, 2], 2, [4, 3, 3, 1, 0]) == 3
# 3 nodes: index 2 is on 2 of 3
assert commit_index([1, 1, 1], 1, [3, 2, 0]) == 2
# Old-term entries are not committed just by counting replicas
assert commit_index([1, 1, 2], 2, [3, 2, 2]) == 0
# ...but once a current-term entry reaches a majority, earlier entries commit with it
assert commit_index([1, 1, 2], 2, [3, 3, 1]) == 3
assert commit_index([], 1, [0, 0, 0]) == 0`,
    cx: "O(n log n) to sort n match indexes, plus a walk back through at most the log length.",
    follow: [["Why not commit old-term entries by counting replicas?", "An old entry on a majority can still be overwritten if a different node wins a later election (the Raft paper's Figure 8). Committing only through a current-term entry rules that out."],
     ["How do reads stay consistent?", "Either route reads through the log, or have the leader confirm it's still leader (a heartbeat round to a majority) before serving a read, or use time-bound leases."],
     ["Where is Raft used?", "etcd (Kubernetes), Consul, CockroachDB and TiKV ranges, and Kafka's KRaft controller quorum for cluster metadata."]]}}]},
 {id: "partition", nav: "Partitioning", part: "Splitting", h: "Partitioning",
  blocks: [{table: {cols: ["Method", "How", "Good", "Bad"], rows: [
   ["Hash", "partition = hash(key) mod N, or consistent hashing", "Even spread", "Range queries touch every partition; changing N moves keys unless you use consistent hashing or many fixed partitions"],
   ["Range", "Each partition owns a key range", "Range scans are fast", "Hot ranges (for example today's timestamps) need splitting"],
   ["Fixed many partitions", "Create many more partitions than nodes; move whole partitions", "Cheap rebalancing", "Partition count chosen up front (Kafka's model)"]]}},
   {p: "Hot keys are the classic follow-up: one celebrity user or one huge customer overloads a partition. Answers: split the key with a suffix (salting) and merge on read, cache it, or give it dedicated capacity."}]},
 {id: "failures", nav: "Failures and clocks", part: "Reality", h: "Failures, partitions and clocks",
  blocks: [{grid: [
   ["You can't tell slow from dead", "A node that doesn't reply may be crashed, overloaded, or cut off. Timeouts are guesses, so systems must stay safe when the guess is wrong."],
   ["Split brain", "Two nodes both think they're leader. Prevent it with majorities and fencing: each new leader gets a higher term or token, and storage rejects writes with an old token."],
   ["Clocks drift", "Wall clocks on different machines disagree by milliseconds or more, and can jump. Don't order events across machines by wall time; use logical clocks, versions or a leader's sequence numbers."],
   ["CAP and PACELC", "During a network partition, choose consistency or availability. Even without one, choose between latency and consistency. Say which your design picks and why."]], cols: 2}]}
],
cards: [
 {id: "c-i02-1", q: "Why does R + W > N give up-to-date reads?", a: "Every read set overlaps every write set in at least one replica, so a read always reaches one that has the latest acknowledged write."},
 {id: "c-i02-2", q: "Raft in four steps?", a: "Terms; election by majority vote (only for up-to-date candidates); leader replicates log entries; an entry is committed when a majority stores it (via a current-term entry)."},
 {id: "c-i02-3", q: "How do you prevent split brain?", a: "Majority-based leadership plus fencing tokens or terms, so storage rejects writes from an old leader."},
 {id: "c-i02-4", q: "Why not order events by wall-clock time across machines?", a: "Clocks drift and jump; use logical clocks, versions or sequence numbers from a single leader."}]
});
