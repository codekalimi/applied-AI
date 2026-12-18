PJ_DATA.push({
n: "03",
big: "Production-grade means someone else could run it, trust it, measure it and understand why it's built that way, and you've seen it fail and recover.",
lead: "This is the checklist every project in this course is held to. You don't need everything on day one: the minimum showable version comes first. But by the end, each project should pass this bar, because this is exactly what senior interviewers probe.",
why: "The gap between 'I built a RAG demo' and 'I built a RAG system with a 200-query eval set, a CI regression gate, p95 of 1.8 s and a documented prompt-injection fix' is the gap between a junior and a senior signal.",
an: {t: "A home kitchen vs a restaurant kitchen", s: "A home cook can make a lovely dal. A restaurant kitchen makes the same dal 300 times a night, the same taste every time, with recipes written down, ingredients labelled with dates, a fire extinguisher, and a plan for when the gas runs out. Production-grade is the restaurant kitchen version of your project."},
sections: [
 {id: "checklist", nav: "The checklist", part: "The bar", h: "The production-grade checklist",
  blocks: [{table: {cols: ["Area", "Minimum", "Senior-level finish"], rows: [
   ["Run it", "One command to start (Docker Compose or Makefile); .env.example", "Seed data script; works on a fresh machine; deployed or demo-ready"],
   ["Tests", "Unit tests for core logic", "Integration tests with real dependencies in containers; tests in CI"],
   ["CI", "Lint + tests on every push", "Eval or benchmark regression gate that blocks a bad change"],
   ["Config and secrets", "No secrets in code; config by environment", "Per-environment settings; secrets manager or at least .env outside git"],
   ["Observability", "Structured logs", "Metrics (latency, errors, throughput, cost) and traces; one dashboard screenshot in the README"],
   ["Evals (AI parts)", "A small labelled set and one metric", "Versioned eval set incl. adversarial cases; judge validated against human labels"],
   ["Performance", "Measured latency on your machine", "Load test: throughput and p50/p95/p99 under concurrency; bottleneck found and fixed"],
   ["Reliability", "Timeouts on external calls", "Retries with backoff, circuit breaker, idempotency, failure drills documented"],
   ["Security", "Auth on the API", "Permissions, PII handling, prompt-injection tests, dependency scanning"],
   ["Cost", "Rough cost per request", "Cost tracked per request/tenant; one optimisation with before/after"],
   ["Docs", "README with what, why, how to run", "Design doc, decision log, failures log, benchmark report, demo video"]]}}]},
 {id: "drills", nav: "Failure drills", part: "The secret weapon", h: "Failure drills: break it on purpose",
  two: [[{p: "A failure drill is a planned experiment where you break something and watch what happens: kill a process mid-run, send duplicate requests, take a dependency down, feed in malicious input. You record the before, the fix and the after in <code>docs/failures.md</code>."},
         {list: ["They produce your best interview stories: real failures, root causes and fixes.", "They prove reliability claims instead of asserting them.", "They're rare: almost no candidate has done them on their own projects."]}],
        [{table: {cols: ["Drill", "What you learn"], rows: [["Kill the worker mid-job", "Whether work is lost or duplicated"], ["Send the same request twice at once", "Whether idempotency really holds"], ["Make the provider/database slow", "Whether timeouts and circuit breakers work"], ["Inject malicious input", "Whether guardrails hold"], ["Double the load", "Where the bottleneck is"], ["Change a schema or model version", "Whether upgrades are safe"]]}}]]},
 {id: "msv", nav: "Minimum showable", part: "Ship early", h: "The minimum showable version (MSV)",
  blocks: [{p: "Every project in this course defines an MSV: the first 3–4 milestones plus a README with one measured number. It takes about three weeks at 8–10 hours a week. Reach the MSV before polishing anything, so each project is presentable early and you can start applying while you deepen it."},
   {callout: {t: "Rule of thumb", s: "A finished, measured MSV beats an ambitious, half-built system. You can always say 'next I'm adding X' in an interview; you can't show a repo that doesn't run."}}]}
],
cards: [
 {id: "c-03-1", q: "Name six areas of the production-grade checklist.", a: "Run it, tests, CI, config/secrets, observability, evals, performance, reliability, security, cost, docs."},
 {id: "c-03-2", q: "What is a failure drill and why does it help in interviews?", a: "Deliberately breaking the system (crash, duplicates, slow dependency, malicious input) and documenting before/fix/after; it yields real failure stories and proves reliability claims."},
 {id: "c-03-3", q: "What's a minimum showable version?", a: "The first 3–4 milestones plus a README with one measured number, about three weeks of work, so the project is presentable before polishing."}]
});
