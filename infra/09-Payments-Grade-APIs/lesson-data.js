LC_DATA.push({
n: "09",
big: "In payments, every request may be retried, every message may arrive twice or out of order, and every rupee must be accounted for. Idempotency keys, double-entry ledgers, explicit state machines and daily reconciliation make that safe.",
lead: "Payment APIs are designed for a world where networks fail halfway. A client times out and retries: was the customer charged once or twice? A webhook arrives twice, or before the event it depends on. This lesson covers idempotency keys, good API design (versioning, pagination, errors), double-entry ledgers, payment state machines, webhooks and reconciliation. These ideas are central to Stripe's work and are good practice for any service that handles money or important state.",
why: "Stripe's design, practical and integration rounds expect these instincts. They also come up at any company that bills customers, which is nearly all of them, and in agent systems where a tool call might be retried.",
an: {t: "Paying the milkman by UPI on a bad network", s: "You pay ₹500, the app spins and fails. Did it go through? If you simply pay again, you might pay twice. A good payment system gives each attempt a reference number: retrying with the same reference returns 'already paid' instead of charging again. At month end, you and the milkman compare notebooks line by line (reconciliation). And every rupee leaving your account appears in his: the two sides always balance (double entry)."},
sections: [
 {id: "idem", nav: "Idempotency", part: "Safe retries", h: "Idempotency keys",
  blocks: [{steps: [["Client sends a unique key", "For example an Idempotency-Key header with a UUID generated once per logical operation and reused on every retry."], ["Server records the key before doing work", "Store key → status 'in progress' plus a hash of the request parameters, atomically (a unique constraint or a lock)."], ["Do the work, store the response", "Save the final response (including errors) against the key."], ["On a retry", "Same key + same parameters → return the stored response without repeating the work. Same key + different parameters → reject as a client error. Key still in progress → tell the client to retry shortly (409 Conflict)."], ["Expire keys", "Keep them long enough to cover realistic retries (Stripe documents at least 24 hours)."]]},
   {exercise: {id: "ex-idem", title: "Idempotent charge endpoint, safe under concurrent retries",
    prompt: "Wrap a charge function so that retries with the same idempotency key never charge twice, mismatched parameters are rejected, and two concurrent requests with the same key result in exactly one charge.",
    reqs: ["handle(key, params) returns (status_code, body)", "First request runs the charge and stores (params_hash, response)", "Repeat with same params → same stored response; different params → (422, error)", "A request arriving while the first is still running → (409, error)", "Thread-safe: claim the key under a lock, but don't hold the lock while charging"],
    hints: ["Hash a canonical form of the parameters, e.g. json.dumps(params, sort_keys=True).", "Records: key → {'state': 'in_progress' | 'done', 'hash': ..., 'response': ...}.", "If the charge raises, store an error response too, so a retry gets the same answer rather than trying again with unknown side effects."],
    code: String.raw`import hashlib, json, threading

class IdempotentEndpoint:
    def __init__(self, charge_fn):
        self.charge_fn = charge_fn
        self.records: dict[str, dict] = {}
        self.lock = threading.Lock()

    @staticmethod
    def _hash(params: dict) -> str:
        return hashlib.sha256(json.dumps(params, sort_keys=True).encode()).hexdigest()

    def handle(self, key: str, params: dict):
        h = self._hash(params)
        with self.lock:                                  # claim the key atomically
            rec = self.records.get(key)
            if rec is not None:
                if rec["hash"] != h:
                    return 422, {"error": "idempotency key reused with different parameters"}
                if rec["state"] == "in_progress":
                    return 409, {"error": "request with this key is still in progress"}
                return rec["response"]
            self.records[key] = {"state": "in_progress", "hash": h, "response": None}
        try:                                             # slow work outside the lock
            response = 200, self.charge_fn(params)
        except Exception as e:
            response = 402, {"error": str(e)}
        with self.lock:
            self.records[key].update(state="done", response=response)
        return response`,
    tests: String.raw`import threading, time
charges = []
def charge(params):
    time.sleep(0.05)                                    # slow payment network
    if params["amount"] <= 0:
        raise ValueError("invalid amount")
    charges.append(params)
    return {"id": f"ch_{len(charges)}", "amount": params["amount"]}

api = IdempotentEndpoint(charge)
first = api.handle("k1", {"amount": 500, "currency": "inr"})
retry = api.handle("k1", {"currency": "inr", "amount": 500})      # same params, different order
assert first == retry == (200, {"id": "ch_1", "amount": 500}) and len(charges) == 1
assert api.handle("k1", {"amount": 900, "currency": "inr"})[0] == 422

# errors are stored too: the retry gets the same error, no second attempt
assert api.handle("k2", {"amount": 0})[0] == 402
assert api.handle("k2", {"amount": 0})[0] == 402

# concurrent duplicates: exactly one charge
results = []
def call():
    results.append(api.handle("k3", {"amount": 700, "currency": "inr"}))
threads = [threading.Thread(target=call) for _ in range(10)]
for t in threads: t.start()
for t in threads: t.join()
assert len([c for c in charges if c["amount"] == 700]) == 1
oks = [r for r in results if r[0] == 200]
assert oks and all(r == oks[0] for r in oks)          # every success is the same charge
assert all(r[0] in (200, 409) for r in results)
assert api.handle("k3", {"amount": 700, "currency": "inr"})[0] == 200     # after it finishes`,
    cx: "O(size of params) per request for hashing; dictionary operations are O(1).",
    follow: [["What if the server crashes after charging but before saving the response?", "The key is stuck 'in progress'. Record progress at each step (recovery points) in the same database transaction as the side effects where possible, and resume or reconcile from the last recorded step."],
     ["Where should records live in production?", "In the same database as the business data, with a unique constraint on the key (scoped per account), so claiming the key and recording results are transactional."],
     ["Is retrying downstream calls safe?", "Only if they're idempotent too: pass your own idempotency key to the bank or processor."]]}}]},
 {id: "api", nav: "API design", part: "Interfaces", h: "API design that lasts",
  blocks: [{table: {cols: ["Topic", "Good practice"], rows: [
   ["Resources and verbs", "Nouns for resources (/payment_intents, /refunds); POST to create; GET is safe; actions as explicit sub-resources (/payment_intents/{id}/confirm)"],
   ["Versioning", "Never break existing clients. Stripe pins each account to a dated API version and lets requests override it; changes are written as small transformations between versions"],
   ["Pagination", "Cursor-based (starting_after = last id seen, limit, has_more) instead of page numbers, which break when rows are added"],
   ["Errors", "Machine-readable type and code plus a human message; correct HTTP status (400 bad request, 401, 402 card declined, 404, 409 conflict, 429 rate limited, 5xx server)"],
   ["Money", "Integer minor units (paise, cents) plus an ISO currency code; never floats"],
   ["Expandable objects", "Return IDs by default and let clients ask to expand related objects, keeping responses small"]]}}]},
 {id: "ledger", nav: "Double-entry ledger", part: "Accounting", h: "Double-entry ledgers",
  blocks: [{list: ["Every money movement is a <b>journal entry</b> with two or more lines that sum to zero: debit one account, credit another. Money is never created or destroyed by a bug unnoticed.", "Entries are <b>append-only</b>. A mistake is fixed by a new reversing entry, never by editing history, so the ledger is a complete audit trail.", "A balance is the sum of an account's lines (often cached, but always recomputable).", "Example: a ₹1,000 card payment with a ₹30 fee: customer_funds −1,000, merchant_balance +970, platform_fees +30."]},
   {code: String.raw`from collections import defaultdict

class UnbalancedEntry(Exception):
    pass

class Ledger:
    def __init__(self):
        self.entries = []                      # append-only

    def post(self, description: str, lines: dict[str, int]):
        if sum(lines.values()) != 0:
            raise UnbalancedEntry(description)
        self.entries.append((description, dict(lines)))

    def balances(self) -> dict[str, int]:
        b = defaultdict(int)
        for _, lines in self.entries:
            for account, amount in lines.items():
                b[account] += amount
        return dict(b)

ledger = Ledger()
ledger.post("payment pi_1", {"customer_funds": -100_000, "merchant:raj": 97_000, "platform_fees": 3_000})
ledger.post("refund pi_1 (partial)", {"merchant:raj": -20_000, "customer_funds": 20_000})
print(ledger.balances())`,
    title: "Balanced, append-only journal entries (amounts in paise)",
    check: String.raw`b = ledger.balances()
assert b == {"customer_funds": -80_000, "merchant:raj": 77_000, "platform_fees": 3_000}
assert sum(b.values()) == 0
try:
    ledger.post("bug", {"merchant:raj": 500})
    raise AssertionError("expected UnbalancedEntry")
except UnbalancedEntry:
    pass`}]},
 {id: "state", nav: "State and webhooks", part: "Async world", h: "State machines, webhooks and reconciliation",
  blocks: [{flow: ["requires_payment_method", "requires_confirmation", "requires_action (e.g. 3-D Secure)", "processing", "*succeeded / canceled"]},
   {p: "Model payments as explicit state machines (Course 15, Lesson 09): only allowed transitions, each recorded with a timestamp, and every transition idempotent. Asynchronous steps (bank confirmation, customer authentication) make states like 'processing' and 'requires_action' unavoidable."},
   {grid: [["Webhooks are at-least-once", "Expect duplicates: store processed event IDs and skip repeats."], ["Webhooks can arrive out of order", "Don't trust the order; re-fetch the object's current state or compare versions and timestamps."], ["Verify the signature", "The sender signs timestamp + body with a shared secret (HMAC-SHA256); reject bad signatures and old timestamps to prevent replay."], ["Respond fast", "Acknowledge with 2xx quickly and process asynchronously; the sender retries failures with backoff (Stripe retries for up to three days)."]], cols: 2},
   {code: String.raw`import hmac, hashlib, time

def sign(secret: bytes, timestamp: int, body: bytes) -> str:
    return hmac.new(secret, f"{timestamp}.".encode() + body, hashlib.sha256).hexdigest()

def verify(secret: bytes, header_ts: int, header_sig: str, body: bytes, now: float, tolerance: int = 300) -> bool:
    if abs(now - header_ts) > tolerance:
        return False                                   # too old: possible replay
    expected = sign(secret, header_ts, body)
    return hmac.compare_digest(expected, header_sig)   # constant-time comparison

secret, body, ts = b"whsec_test", b'{"id":"evt_1","type":"payment_intent.succeeded"}', 1_700_000_000
sig = sign(secret, ts, body)`,
    title: "Verifying a signed webhook",
    check: String.raw`assert verify(secret, ts, sig, body, now=ts + 10)
assert not verify(secret, ts, sig, body + b" ", now=ts + 10)        # tampered body
assert not verify(b"wrong", ts, sig, body, now=ts + 10)             # wrong secret
assert not verify(secret, ts, sig, body, now=ts + 3600)            # replayed later`},
   {p: "<b>Reconciliation</b>: every day, match your ledger against what banks and processors report (settlement files, payouts). Every internal entry should have an external match and vice versa; mismatches (missing, duplicated or different amounts) go to an exception queue for investigation. It's the safety net that catches whatever the other mechanisms miss."}]}
],
cards: [
 {id: "c-i09-1", q: "How does an idempotency key work?", a: "Client sends a unique key per operation; server atomically claims it with a hash of the params, does the work, stores the response; retries with the same key and params get the stored response; different params are rejected; in-progress gets 409."},
 {id: "c-i09-2", q: "Rules of a double-entry ledger?", a: "Every entry's lines sum to zero; entries are append-only; fix mistakes with reversing entries; balances are sums of lines."},
 {id: "c-i09-3", q: "Three rules for consuming webhooks?", a: "Verify the HMAC signature and timestamp; deduplicate by event ID (at-least-once); don't rely on order: re-fetch current state."},
 {id: "c-i09-4", q: "Why cursor pagination?", a: "Page numbers shift when rows are inserted or deleted; a cursor (starting_after the last ID) gives stable, efficient paging."}]
});
