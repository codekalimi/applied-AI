PJ_DATA.push({
n: "10",
big: "The LLM understands the request; the solver does the maths; a human approves the change. That division of labour is the whole design, and it's rare.",
lead: "P4 is an agent that turns plain-English planning requests ('schedule these 40 deliveries, no driver over 8 hours', 'cover next week's shifts with these leave requests') into a structured model for a real optimisation solver, explains the plan, shows a diff against the current plan, and applies it only after approval, with permissions and an audit log.",
why: "Agent projects are everywhere; agents that are reliable, permissioned and backed by real optimisation are not. It's a strong differentiator for anyone with optimisation or operations-research experience, and it maps to Rippling (workflows, approvals, permissions), Microsoft (Copilot actions), Databricks (agents on enterprise data) and Google.",
an: {t: "The wedding planner, the accountant and the family elder", s: "The planner listens to what the family wants in plain words. The accountant does the exact maths of budgets and seating. The family elder approves before any booking is made. Nobody lets the planner do the accounts, and no booking happens without the elder's nod. In P4, the LLM is the planner, the solver is the accountant, and the human approver is the elder."},
project: {id: "P4", name: "Agentic optimisation copilot", repo: "~/Desktop/Projects/agentic-optimisation-copilot",
 pitch: "An agent that turns plain-English planning requests into models for an optimisation solver exposed as MCP tools, explains infeasibility and trade-offs, shows plan diffs, and applies changes only after role-based approval with an audit log, evaluated with simulated multi-turn users.",
 numbers: ["Extraction accuracy: requests turned into valid, correct models", "Task success rate and pass^k across repeated runs", "Solution quality vs a hand-built baseline (e.g. total route time)", "Infeasible requests correctly explained (%)", "Unsafe actions blocked (approval bypass attempts, permission checks): target 100%", "Cost and latency per completed task"],
 companies: [["Rippling", "Workflow automation with approvals, permissions and audit trails"], ["Microsoft", "Copilot-style actions with human-in-the-loop safety"], ["Databricks", "Agents on enterprise data, tool calling, agent evaluation"], ["Google", "Agent reliability, evals, clean tool design"], ["Atlassian", "Agents that take actions in team workflows"]]},
sections: [
 {id: "problem", nav: "Problem and users", part: "Spec", h: "The problem and the users",
  two: [[{p: "Planners in logistics or workforce teams spend hours building schedules and routes in spreadsheets, and every change ('Ravi is on leave Tuesday') means redoing it. Optimisation solvers do this well but need precise models that planners can't write. The copilot bridges that gap safely."},
         {table: {cols: ["User", "Needs"], rows: [["Planner", "Ask in plain English; see a plan, its cost and why; approve or adjust"], ["Manager", "Only authorised people can apply changes; full audit"], ["Engineer (you)", "Reliable tool calls, bounded loops, traces, evals"]]}}],
        [{h3: "Scope"}, {grid: [["In scope", "One problem family done well (vehicle routing with time windows, or shift scheduling), schemas, extraction, MCP tools, agent loop, explanations, infeasibility handling, approvals, permissions, audit, simulated-user evals, deployment.", "good"], ["Out of scope", "Many problem types at once, a polished UI, real HR or fleet integrations.", "bad"]], cols: 1}]]},
 {id: "data", nav: "Data", part: "Spec", h: "Data",
  blocks: [{table: {cols: ["Source", "Use"], rows: [["Classic public routing benchmark instances (e.g. Solomon instances for routing with time windows)", "Test the solver and compare against known good solutions"], ["Your synthetic company data", "Drivers or staff, shifts, skills, leave, depots, deliveries"], ["A request set you write", "100+ plain-English requests incl. ambiguous, conflicting and malicious ones, with the expected structured model"]]}}]},
 {id: "arch", nav: "Architecture", part: "Design", h: "Architecture",
  blocks: [{flow: ["User request", "LLM extracts → Pydantic problem schema", "*Agent loop (step limit) calls MCP tools: solve, explain, compare", "Plan + diff + explanation", "Approval (role check) → apply → audit log"]},
   {table: {cols: ["Component", "Suggested choice", "Alternatives", "Why"], rows: [
    ["Solver", "Google OR-Tools (routing or CP-SAT)", "PuLP, Pyomo, Gurobi (licensed)", "Free, strong, widely known"],
    ["Schemas", "Pydantic models with validation", "JSON Schema", "Catch invalid extractions before solving"],
    ["Tools", "MCP server exposing solve / explain_infeasibility / compare_plans", "Plain function calling", "Shows current agent tooling and clean tool contracts"],
    ["Agent loop", "A plain tool-calling loop with step limits (then optionally LangGraph)", "Frameworks first", "Understand the loop before using a framework"],
    ["Safety", "Approval step, role-based permissions per tool, audit log table", "None", "Actions with consequences need humans and records"],
    ["Evals and traces", "Simulated users (an LLM playing the planner) + trace store", "Manual testing", "Multi-turn reliability needs repeated automated runs"]]}}]},
 {id: "decisions", nav: "Key decisions", part: "Design", h: "Key design decisions to make (and record)",
  blocks: [{pairs: [
   ["What does the LLM decide, and what does the solver decide?", "The LLM only translates and explains; the solver computes; numbers in explanations come from solver outputs, never from the LLM's own arithmetic."],
   ["How to handle infeasible requests", "Detect infeasibility, find which constraints conflict (e.g. by relaxing one at a time), and ask the user which to relax, rather than returning nothing or silently dropping constraints."],
   ["Where approvals and permissions live", "In the tool layer, not in the prompt: 'apply_plan' checks the caller's role and requires an approval token, so prompt injection can't bypass it."],
   ["Bounded agent behaviour", "Step limits, timeouts per tool, and a clear stop when the solver times out (return the best plan found so far with its gap)."],
   ["How to evaluate an agent", "Task success on a request set, per-step checks (tool choice, valid arguments), and pass^k (succeeds in all k repeated runs) to measure consistency."]]}]}
],
cards: [
 {id: "c-10-1", q: "What's the core division of labour in P4?", a: "The LLM translates and explains, the solver computes the plan, and a human with the right role approves before anything is applied."},
 {id: "c-10-2", q: "Why put approval and permission checks in the tool layer instead of the prompt?", a: "Prompts can be manipulated (prompt injection); tool-level checks with roles and approval tokens can't be talked around."},
 {id: "c-10-3", q: "How should the agent handle an infeasible request?", a: "Detect it, identify the conflicting constraints, and ask which to relax, with options, instead of failing silently or dropping constraints."}]
});
