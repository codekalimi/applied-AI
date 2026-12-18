PJ_DATA.push({
n: "02",
big: "Match each company to the project that speaks its language: data platforms want streaming and lakehouse thinking, payments wants correctness, AI product teams want evals and safety.",
lead: "Your ten targets build very different things. This map summarises what each one publicly builds, what senior candidates commonly report being probed on, and which of your four projects to lead with. Use it to tailor your resume order, your 'why us' answer and your system-design examples.",
why: "The same project can be pitched three ways. Leading with the right angle for each company, such as exactly-once for Confluent, idempotency for Stripe or permissions for Atlassian, makes a hiring manager think 'this person already works on our problems'.",
an: {t: "Different shops, same bazaar", s: "In a big bazaar, the spice merchant, the cloth merchant and the jeweller all value honesty and good accounts, but each checks different things when hiring a helper: the jeweller weighs carefully, the cloth merchant measures fast, the spice merchant knows quality by smell. Your projects are your skills; the map tells you which to show each shop."},
sections: [
 {id: "map", nav: "The map", part: "Your ten targets", h: "The signal map",
  lead: "Based on publicly visible products and commonly reported interview patterns; check each company's engineering blog and current job posts before tailoring, because teams and priorities change.",
  blocks: [{table: {cols: ["Company (level)", "What they build (public)", "Senior signals to show", "Lead with"], rows: [
   ["Google (L5)", "Search, Cloud, Gemini and Vertex AI, large-scale infrastructure", "Scale, reliability, clean design trade-offs, user focus; Googleyness and leadership", "P1 (RAG, evals) + P2 (gateway, reliability)"],
   ["Databricks (L5)", "Lakehouse platform (Spark, Delta Lake), Unity Catalog, MLflow, Mosaic AI (agents, vector search, serving)", "Distributed data processing, data correctness, ML/AI platform thinking", "P3 (streaming + Delta/feature store) + P1/P4 (agents, evals)"],
   ["Stripe (L3 senior)", "Payments APIs, billing, Connect; famously careful API design", "API design, correctness, idempotency, reliability, clear code", "P2 (idempotent gateway) + P3 (fraud-style streaming)"],
   ["NVIDIA (IC3–IC4)", "GPUs, CUDA, TensorRT and TensorRT-LLM, Triton Inference Server, NIM, NeMo", "Inference performance, systems depth, benchmarking rigour", "Add-on GPU benchmark + P2 (serving, latency)"],
   ["Snowflake (IC5)", "Data cloud, Snowpark, Cortex AI, Iceberg tables, streaming ingestion", "Data platforms, query/data pipelines, AI on governed data", "P3 (streaming → Iceberg/Delta) + P1 (RAG on governed data)"],
   ["Rubrik (L5)", "Data security: backup and recovery, ransomware detection and recovery, data security posture", "Reliability, anomaly detection on data activity, storage and security thinking", "P3 (anomaly detection; file-activity variant) + P2 (reliability)"],
   ["Atlassian (P50)", "Jira, Confluence, Loom; Rovo AI search and agents across team tools", "Permission-aware AI, search quality, collaboration product sense", "P1 (permission-aware RAG) + P4 (agents with approvals)"],
   ["Confluent (L4)", "Data streaming platform on Kafka, Confluent Cloud, Flink, Schema Registry", "Kafka semantics, exactly-once, schemas, stream processing, operating at scale", "P3 (lead hard with it)"],
   ["Microsoft (63)", "Azure, Azure AI services, Copilot across products", "Enterprise AI with security and permissions, reliability, platform thinking", "P1 (enterprise RAG) + P2 (AI platform gateway)"],
   ["Rippling (L7)", "Workforce platform: HR, payroll, IT, spend; one employee graph; workflows and permissions", "Correctness, permissions, workflow automation, practical coding", "P4 (agent with approvals, audit, permissions) + P2"]]}}]},
 {id: "themes", nav: "Four themes", part: "The pattern", h: "The four themes behind all ten",
  blocks: [{grid: [["LLM systems with evals", "Google, Microsoft, Atlassian, Databricks, Snowflake → P1, P4"], ["Reliable, correct APIs", "Stripe, Rippling, Google, Microsoft → P2"], ["Streaming and data correctness", "Confluent, Databricks, Snowflake, Rubrik, Stripe → P3"], ["Inference performance and cost", "NVIDIA, Google, Microsoft → P2 + GPU add-on"]], cols: 2}]},
 {id: "tailor", nav: "Tailoring", part: "Use it", h: "How to tailor without rebuilding",
  blocks: [{steps: [["Resume order", "Put the lead project first in your projects section for that company."], ["One line in 'why us'", "Connect your project to their product: 'I built exactly-once streaming with Flink and Kafka; Confluent's work on Flink is why I'm applying.'"], ["System design examples", "When designing in the interview, cite numbers from the matching project."], ["Behavioural stories", "Pick failure-drill stories from the project closest to their domain."], ["Read before the interview", "Their engineering blog and job description: borrow their vocabulary honestly."]]}]}
],
cards: [
 {id: "c-02-1", q: "Which project do you lead with for Confluent, Stripe, Atlassian and NVIDIA?", a: "Confluent: P3 streaming. Stripe: P2 idempotent gateway. Atlassian: P1 permission-aware RAG. NVIDIA: the GPU inference benchmark + P2."},
 {id: "c-02-2", q: "What four themes cover all ten companies?", a: "LLM systems with evals, reliable/correct APIs, streaming and data correctness, inference performance and cost."},
 {id: "c-02-3", q: "Name three ways to tailor a project per company without rebuilding.", a: "Resume ordering, a 'why us' line linking project and product, and citing the matching project's numbers in system design (plus choosing related behavioural stories)."}]
});
