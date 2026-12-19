# Applied AI: visual study notes

Visual, interactive study guides for AI engineering courses, written in simple English with analogies, working demos and interview answers.

Start at [index.html](index.html), the home page listing every course.

## Repo layout

```
index.html                 home: one card per course
applied-ai-masterclass/    Course 1 (index.html, 001…006, next-steps)
ai-agents-bootcamp/        Course 2 (index.html, 01…10)
end-to-end-ai-engineering/ Course 3 (index.html, 00…06, _shared/ page engines)
keerti-agentic-ai-system-design/ Course 4 (index.html, 01…10, _shared/ page engines)
ai-evals/                  Course 5 (index.html, 01…10, _shared/ page engines)
slm-engineering/           Course 6 (index.html, 01…08, _shared/ page engines)
ai-skills-gap/             Course 7 (index.html, 01…10, _shared/ page engines)
llm-from-scratch/          Course 8 (index.html, 01…12, _shared/ page engines)
ai-interview-bank/         Course 9 (index.html, all-questions.html, mock.html, 01…13 with bank-data.js, _shared/bank.js engine)
system-design/             Course 10 (index.html, review.html, cheatsheet.html, 01…12 with lesson-data.js, _shared/sd.js engine)
system-design-thinking/    Course 11 (index.html, review.html, pattern-map.html, 01…16 with lesson-data.js, _shared/sdt.js engine)
problem-solving/           Course 12 (index.html, review.html, cheatsheet.html, 01…23 with lesson-data.js, _shared/ps.js + viz.js engines)
behavioral/                Course 13 (index.html, review.html, cheatsheet.html, 01…21 with lesson-data.js, _shared/bh.js engine)
projects/                  Course 14 (index.html, portfolio.html, 01…16 with lesson-data.js, _shared/pj.js engine)
lld/                       Course 15 (index.html, prompt-bank.html, 01…14 with lesson-data.js, _shared/lc.js engine, _tests/ harness)
english/                   Course 16 (index.html, phrasebook.html, 01…15 with lesson-data.js, _shared/en.js engine)
infra/                     Course 17 (index.html, question-bank.html, 01…12 with lesson-data.js, _shared/lc.js engine, _tests/ harness)
shared/                    concept-card styles, renderer and illustrations.js (analogy pictures) used by every concepts.html
glossary/                  AI Engineering Dictionary: every term across courses (terms-*.js data, compare.js tables)
```

To add a course: create a new top-level folder with its own `index.html` and one sub-folder per lesson, then add one entry to the `COURSES` list in the home page.

## Course 1 · Applied AI Masterclass (Arpit Bhayani)

Course index: [applied-ai-masterclass/index.html](applied-ai-masterclass/index.html) · All concepts in one page: [applied-ai-masterclass/concepts.html](applied-ai-masterclass/concepts.html)

| Lesson | Pages |
|---|---|
| 001 Prompt LLMs Reliably | [Lesson notes](applied-ai-masterclass/001-Prompt-LLMs-Reliably-Visual-Guide/index.html) · [How I'd teach it](applied-ai-masterclass/001-Prompt-LLMs-Reliably-Visual-Guide/instructor.html) · [Concepts in plain English](applied-ai-masterclass/001-Prompt-LLMs-Reliably-Visual-Guide/concepts.html) |
| 002 Tool Use and RAG in Production | [Lesson notes](applied-ai-masterclass/002-Tool-Use-and-RAG-Visual-Guide/index.html) · [How I'd teach it](applied-ai-masterclass/002-Tool-Use-and-RAG-Visual-Guide/instructor.html) · [Concepts in plain English](applied-ai-masterclass/002-Tool-Use-and-RAG-Visual-Guide/concepts.html) |
| 003 Building Agents That Work | [Lesson notes](applied-ai-masterclass/003-Building-Agents-Visual-Guide/index.html) · [How I'd teach it](applied-ai-masterclass/003-Building-Agents-Visual-Guide/instructor.html) · [Concepts in plain English](applied-ai-masterclass/003-Building-Agents-Visual-Guide/concepts.html) |
| 004 Multi-Agent Systems and Memory | [Lesson notes](applied-ai-masterclass/004-Multi-Agent-and-Memory-Visual-Guide/index.html) · [How I'd teach it](applied-ai-masterclass/004-Multi-Agent-and-Memory-Visual-Guide/instructor.html) · [Concepts in plain English](applied-ai-masterclass/004-Multi-Agent-and-Memory-Visual-Guide/concepts.html) |
| 005 Evaluation, Safety, and Agentic Systems | [Lesson notes](applied-ai-masterclass/005-Evals-and-Safety-Visual-Guide/index.html) · [How I'd teach it](applied-ai-masterclass/005-Evals-and-Safety-Visual-Guide/instructor.html) · [Concepts in plain English](applied-ai-masterclass/005-Evals-and-Safety-Visual-Guide/concepts.html) |
| 006 Productionization and Gotchas | [Lesson notes](applied-ai-masterclass/006-Production-and-Gotchas-Visual-Guide/index.html) · [How I'd teach it](applied-ai-masterclass/006-Production-and-Gotchas-Visual-Guide/instructor.html) · [Concepts in plain English](applied-ai-masterclass/006-Production-and-Gotchas-Visual-Guide/concepts.html) |

## Course 2 · AI Agents 10-Day Bootcamp (Vizuara)

Course index: [ai-agents-bootcamp/index.html](ai-agents-bootcamp/index.html) · All concepts in one page: [ai-agents-bootcamp/concepts.html](ai-agents-bootcamp/concepts.html)

| Lecture | Pages |
|---|---|
| 01 What Are AI Agents? | [Lesson notes](ai-agents-bootcamp/01-What-Are-AI-Agents-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/01-What-Are-AI-Agents-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/01-What-Are-AI-Agents-Visual-Guide/concepts.html) |
| 02 Large Language Models | [Lesson notes](ai-agents-bootcamp/02-Large-Language-Models-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/02-Large-Language-Models-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/02-Large-Language-Models-Visual-Guide/concepts.html) |
| 03 How Agents Work: Tools and ReAct | [Lesson notes](ai-agents-bootcamp/03-How-Agents-Work-ReAct-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/03-How-Agents-Work-ReAct-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/03-How-Agents-Work-ReAct-Visual-Guide/concepts.html) |
| 04 Agentic Frameworks | [Lesson notes](ai-agents-bootcamp/04-Agentic-Frameworks-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/04-Agentic-Frameworks-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/04-Agentic-Frameworks-Visual-Guide/concepts.html) |
| 05 smolagents: Code Agents and Langfuse | [Lesson notes](ai-agents-bootcamp/05-Smolagents-Code-Agents-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/05-Smolagents-Code-Agents-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/05-Smolagents-Code-Agents-Visual-Guide/concepts.html) |
| 06 Multi-Agent Systems and Browser Agents | [Lesson notes](ai-agents-bootcamp/06-Multi-Agent-and-Browser-Agents-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/06-Multi-Agent-and-Browser-Agents-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/06-Multi-Agent-and-Browser-Agents-Visual-Guide/concepts.html) |
| 07 RAG and Agentic RAG with LlamaIndex | [Lesson notes](ai-agents-bootcamp/07-Agentic-RAG-LlamaIndex-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/07-Agentic-RAG-LlamaIndex-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/07-Agentic-RAG-LlamaIndex-Visual-Guide/concepts.html) |
| 08 LangGraph: Nodes, Edges and State | [Lesson notes](ai-agents-bootcamp/08-LangGraph-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/08-LangGraph-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/08-LangGraph-Visual-Guide/concepts.html) |
| 09 CrewAI: Agents, Tasks and Crews | [Lesson notes](ai-agents-bootcamp/09-CrewAI-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/09-CrewAI-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/09-CrewAI-Visual-Guide/concepts.html) |
| 10 n8n: AI Workflow Automation | [Lesson notes](ai-agents-bootcamp/10-n8n-Workflow-Automation-Visual-Guide/index.html) · [How I'd teach it](ai-agents-bootcamp/10-n8n-Workflow-Automation-Visual-Guide/instructor.html) · [Concepts in plain English](ai-agents-bootcamp/10-n8n-Workflow-Automation-Visual-Guide/concepts.html) |

## Course 3 · End-to-End AI Engineering Bootcamp (Aurimas Griciūnas, SwirlAI)

Course index: [end-to-end-ai-engineering/index.html](end-to-end-ai-engineering/index.html) · All concepts in one page: [end-to-end-ai-engineering/concepts.html](end-to-end-ai-engineering/concepts.html)

| Sprint | Pages |
|---|---|
| 00 Problem Framing and RAG Foundations | [Lesson notes](end-to-end-ai-engineering/00-Problem-Framing-and-RAG-Foundations/index.html) · [How I'd teach it](end-to-end-ai-engineering/00-Problem-Framing-and-RAG-Foundations/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/00-Problem-Framing-and-RAG-Foundations/concepts.html) |
| 01 Retrieval Quality and Context Engineering | [Lesson notes](end-to-end-ai-engineering/01-Retrieval-Quality-and-Context-Engineering/index.html) · [How I'd teach it](end-to-end-ai-engineering/01-Retrieval-Quality-and-Context-Engineering/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/01-Retrieval-Quality-and-Context-Engineering/concepts.html) |
| 02 Agents and Agentic Systems | [Lesson notes](end-to-end-ai-engineering/02-Agents-and-Agentic-Systems/index.html) · [How I'd teach it](end-to-end-ai-engineering/02-Agents-and-Agentic-Systems/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/02-Agents-and-Agentic-Systems/concepts.html) |
| 03 Agentic RAG, Human in the Loop and MCP | [Lesson notes](end-to-end-ai-engineering/03-Agentic-RAG-HITL-and-MCP/index.html) · [How I'd teach it](end-to-end-ai-engineering/03-Agentic-RAG-HITL-and-MCP/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/03-Agentic-RAG-HITL-and-MCP/concepts.html) |
| 04 Multi-Agent Systems and A2A | [Lesson notes](end-to-end-ai-engineering/04-Multi-Agent-Systems-and-A2A/index.html) · [How I'd teach it](end-to-end-ai-engineering/04-Multi-Agent-Systems-and-A2A/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/04-Multi-Agent-Systems-and-A2A/concepts.html) |
| 05 Deployment, Cost, Security and CI/CD | [Lesson notes](end-to-end-ai-engineering/05-Deployment-Cost-Security-and-CICD/index.html) · [How I'd teach it](end-to-end-ai-engineering/05-Deployment-Cost-Security-and-CICD/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/05-Deployment-Cost-Security-and-CICD/concepts.html) |
| 06 Real-World Agentic AI Case Studies | [Lesson notes](end-to-end-ai-engineering/06-Real-World-Agentic-Case-Studies/index.html) · [How I'd teach it](end-to-end-ai-engineering/06-Real-World-Agentic-Case-Studies/instructor.html) · [Concepts in plain English](end-to-end-ai-engineering/06-Real-World-Agentic-Case-Studies/concepts.html) |

## Course 4 · Agentic AI System Design (Keerti Purswani, Educosys)

Course index: [keerti-agentic-ai-system-design/index.html](keerti-agentic-ai-system-design/index.html) · All concepts in one page: [keerti-agentic-ai-system-design/concepts.html](keerti-agentic-ai-system-design/concepts.html)

| Lesson | Pages |
|---|---|
| 01 Agents and RAG Foundations | [Lesson notes](keerti-agentic-ai-system-design/01-Agents-and-RAG-Foundations/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/01-Agents-and-RAG-Foundations/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/01-Agents-and-RAG-Foundations/concepts.html) |
| 02 Code RAG: AST, Lexical, Hybrid and Agentic | [Lesson notes](keerti-agentic-ai-system-design/02-Code-RAG-AST-Lexical-Hybrid-Agentic/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/02-Code-RAG-AST-Lexical-Hybrid-Agentic/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/02-Code-RAG-AST-Lexical-Hybrid-Agentic/concepts.html) |
| 03 RAG Types and Evaluation | [Lesson notes](keerti-agentic-ai-system-design/03-RAG-Types-and-Evaluation/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/03-RAG-Types-and-Evaluation/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/03-RAG-Types-and-Evaluation/concepts.html) |
| 04 Advanced RAG and Context Engineering | [Lesson notes](keerti-agentic-ai-system-design/04-Advanced-RAG-and-Context-Engineering/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/04-Advanced-RAG-and-Context-Engineering/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/04-Advanced-RAG-and-Context-Engineering/concepts.html) |
| 05 Memory in Agentic Apps | [Lesson notes](keerti-agentic-ai-system-design/05-Memory-in-Agentic-Apps/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/05-Memory-in-Agentic-Apps/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/05-Memory-in-Agentic-Apps/concepts.html) |
| 06 Building a Claude-Code-Style Agent | [Lesson notes](keerti-agentic-ai-system-design/06-Building-a-Claude-Code-Style-Agent/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/06-Building-a-Claude-Code-Style-Agent/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/06-Building-a-Claude-Code-Style-Agent/concepts.html) |
| 07 MCP and Skills | [Lesson notes](keerti-agentic-ai-system-design/07-MCP-and-Skills/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/07-MCP-and-Skills/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/07-MCP-and-Skills/concepts.html) |
| 08 Safety and Long-Running Tasks | [Lesson notes](keerti-agentic-ai-system-design/08-Safety-and-Long-Running-Tasks/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/08-Safety-and-Long-Running-Tasks/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/08-Safety-and-Long-Running-Tasks/concepts.html) |
| 09 Production RAG: Re-indexing, Caching, Scaling | [Lesson notes](keerti-agentic-ai-system-design/09-Production-RAG-Reindexing-Caching-Scaling/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/09-Production-RAG-Reindexing-Caching-Scaling/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/09-Production-RAG-Reindexing-Caching-Scaling/concepts.html) |
| 10 Interview Questions and LLMOps | [Lesson notes](keerti-agentic-ai-system-design/10-Interview-Questions-and-LLMOps/index.html) · [How I'd teach it](keerti-agentic-ai-system-design/10-Interview-Questions-and-LLMOps/instructor.html) · [Concepts in plain English](keerti-agentic-ai-system-design/10-Interview-Questions-and-LLMOps/concepts.html) |

## Course 5 · AI Evals (Hamel Husain & Shreya Shankar; Stella Liu & Amy Chen)

Two courses combined into one path: AI Evals For Engineers & PMs (Maven) as the core, with the matching modules of the AI Evals Certification added to each lesson. Course index: [ai-evals/index.html](ai-evals/index.html) · All concepts in one page: [ai-evals/concepts.html](ai-evals/concepts.html)

| Lesson | Pages |
|---|---|
| 01 What Evals Are and the Eval Lifecycle | [Lesson notes](ai-evals/01-What-Evals-Are-and-the-Lifecycle/index.html) · [How I'd teach it](ai-evals/01-What-Evals-Are-and-the-Lifecycle/instructor.html) · [Concepts in plain English](ai-evals/01-What-Evals-Are-and-the-Lifecycle/concepts.html) |
| 02 Error Analysis: Read Traces, Name Failures | [Lesson notes](ai-evals/02-Error-Analysis/index.html) · [How I'd teach it](ai-evals/02-Error-Analysis/instructor.html) · [Concepts in plain English](ai-evals/02-Error-Analysis/concepts.html) |
| 03 Collaborative Evaluation, Roles and Human vs Automated | [Lesson notes](ai-evals/03-Collaborative-Evaluation-and-Roles/index.html) · [How I'd teach it](ai-evals/03-Collaborative-Evaluation-and-Roles/instructor.html) · [Concepts in plain English](ai-evals/03-Collaborative-Evaluation-and-Roles/concepts.html) |
| 04 Automated Evaluators: Code Checks and LLM Judges | [Lesson notes](ai-evals/04-Automated-Evaluators/index.html) · [How I'd teach it](ai-evals/04-Automated-Evaluators/instructor.html) · [Concepts in plain English](ai-evals/04-Automated-Evaluators/concepts.html) |
| 05 Trusting Your Judge: Aligning It with Humans | [Lesson notes](ai-evals/05-Aligning-LLM-Judges/index.html) · [How I'd teach it](ai-evals/05-Aligning-LLM-Judges/instructor.html) · [Concepts in plain English](ai-evals/05-Aligning-LLM-Judges/concepts.html) |
| 06 Evaluating RAG, Agents and Multi-Turn Chats | [Lesson notes](ai-evals/06-Evaluating-RAG-and-Agents/index.html) · [How I'd teach it](ai-evals/06-Evaluating-RAG-and-Agents/instructor.html) · [Concepts in plain English](ai-evals/06-Evaluating-RAG-and-Agents/concepts.html) |
| 07 Building Test Sets: Scenarios, History, Synthetic, Size | [Lesson notes](ai-evals/07-Building-Test-Sets/index.html) · [How I'd teach it](ai-evals/07-Building-Test-Sets/instructor.html) · [Concepts in plain English](ai-evals/07-Building-Test-Sets/concepts.html) |
| 08 Continuous Human Review Systems | [Lesson notes](ai-evals/08-Continuous-Human-Review/index.html) · [How I'd teach it](ai-evals/08-Continuous-Human-Review/instructor.html) · [Concepts in plain English](ai-evals/08-Continuous-Human-Review/concepts.html) |
| 09 Production: Monitoring, Pilots and Business Impact | [Lesson notes](ai-evals/09-Production-Monitoring-and-Impact/index.html) · [How I'd teach it](ai-evals/09-Production-Monitoring-and-Impact/instructor.html) · [Concepts in plain English](ai-evals/09-Production-Monitoring-and-Impact/concepts.html) |
| 10 Cost Optimisation and Interview Prep | [Lesson notes](ai-evals/10-Cost-Optimization-and-Interview-Prep/index.html) · [How I'd teach it](ai-evals/10-Cost-Optimization-and-Interview-Prep/instructor.html) · [Concepts in plain English](ai-evals/10-Cost-Optimization-and-Interview-Prep/concepts.html) |

## Course 6 · SLM Engineering (Dr. Sreedath Panat, Vizuara)

Course index: [slm-engineering/index.html](slm-engineering/index.html) · All concepts in one page: [slm-engineering/concepts.html](slm-engineering/concepts.html)

| Lesson | Pages |
|---|---|
| 01 Transformers from the Ground Up | [Lesson notes](slm-engineering/01-Transformers-from-the-Ground-Up/index.html) · [How I'd teach it](slm-engineering/01-Transformers-from-the-Ground-Up/instructor.html) · [Concepts in plain English](slm-engineering/01-Transformers-from-the-Ground-Up/concepts.html) |
| 02 Data Curation and Tokenization | [Lesson notes](slm-engineering/02-Data-Curation-and-Tokenization/index.html) · [How I'd teach it](slm-engineering/02-Data-Curation-and-Tokenization/instructor.html) · [Concepts in plain English](slm-engineering/02-Data-Curation-and-Tokenization/concepts.html) |
| 03 Pretraining a 125M-Parameter SLM | [Lesson notes](slm-engineering/03-Pretraining-a-125M-SLM/index.html) · [How I'd teach it](slm-engineering/03-Pretraining-a-125M-SLM/instructor.html) · [Concepts in plain English](slm-engineering/03-Pretraining-a-125M-SLM/concepts.html) |
| 04 Fine-Tuning, LoRA and Sampling | [Lesson notes](slm-engineering/04-Fine-Tuning-LoRA-and-Sampling/index.html) · [How I'd teach it](slm-engineering/04-Fine-Tuning-LoRA-and-Sampling/instructor.html) · [Concepts in plain English](slm-engineering/04-Fine-Tuning-LoRA-and-Sampling/concepts.html) |
| 05 RLHF, RLAIF and DPO | [Lesson notes](slm-engineering/05-RLHF-RLAIF-and-DPO/index.html) · [How I'd teach it](slm-engineering/05-RLHF-RLAIF-and-DPO/instructor.html) · [Concepts in plain English](slm-engineering/05-RLHF-RLAIF-and-DPO/concepts.html) |
| 06 RAG, RAFT and Evals | [Lesson notes](slm-engineering/06-RAG-RAFT-and-Evals/index.html) · [How I'd teach it](slm-engineering/06-RAG-RAFT-and-Evals/instructor.html) · [Concepts in plain English](slm-engineering/06-RAG-RAFT-and-Evals/concepts.html) |
| 07 Inference Engineering | [Lesson notes](slm-engineering/07-Inference-Engineering/index.html) · [How I'd teach it](slm-engineering/07-Inference-Engineering/instructor.html) · [Concepts in plain English](slm-engineering/07-Inference-Engineering/concepts.html) |
| 08 Cloud and Edge Deployment | [Lesson notes](slm-engineering/08-Cloud-and-Edge-Deployment/index.html) · [How I'd teach it](slm-engineering/08-Cloud-and-Edge-Deployment/instructor.html) · [Concepts in plain English](slm-engineering/08-Cloud-and-Edge-Deployment/concepts.html) |

## Course 7 · AI Skills Gap (written for this site)

An original course covering what Courses 1–6 don't teach in depth but senior AI interviews test, grouped by role: AI Engineer (02–05), AI Architect (06–07) and AI Infrastructure (08–10). Lesson 01 maps the roles and has a self-audit. Prices and hardware figures in the widgets are illustrative.

Course index: [ai-skills-gap/index.html](ai-skills-gap/index.html) · All concepts in one page: [ai-skills-gap/concepts.html](ai-skills-gap/concepts.html)

| Lesson | Pages |
|---|---|
| 01 Role Map and Gap Audit | [Lesson notes](ai-skills-gap/01-Role-Map-and-Gap-Audit/index.html) · [How I'd teach it](ai-skills-gap/01-Role-Map-and-Gap-Audit/instructor.html) · [Concepts in plain English](ai-skills-gap/01-Role-Map-and-Gap-Audit/concepts.html) |
| 02 Python and LLM API Engineering | [Lesson notes](ai-skills-gap/02-Python-and-LLM-API-Engineering/index.html) · [How I'd teach it](ai-skills-gap/02-Python-and-LLM-API-Engineering/instructor.html) · [Concepts in plain English](ai-skills-gap/02-Python-and-LLM-API-Engineering/concepts.html) |
| 03 Vector Search Internals | [Lesson notes](ai-skills-gap/03-Vector-Search-Internals/index.html) · [How I'd teach it](ai-skills-gap/03-Vector-Search-Internals/instructor.html) · [Concepts in plain English](ai-skills-gap/03-Vector-Search-Internals/concepts.html) |
| 04 LLM Security and Guardrails | [Lesson notes](ai-skills-gap/04-LLM-Security-and-Guardrails/index.html) · [How I'd teach it](ai-skills-gap/04-LLM-Security-and-Guardrails/instructor.html) · [Concepts in plain English](ai-skills-gap/04-LLM-Security-and-Guardrails/concepts.html) |
| 05 Multimodal and Voice AI | [Lesson notes](ai-skills-gap/05-Multimodal-and-Voice-AI/index.html) · [How I'd teach it](ai-skills-gap/05-Multimodal-and-Voice-AI/instructor.html) · [Concepts in plain English](ai-skills-gap/05-Multimodal-and-Voice-AI/concepts.html) |
| 06 Architecture Decisions and Cost | [Lesson notes](ai-skills-gap/06-Architecture-Decisions-and-Cost/index.html) · [How I'd teach it](ai-skills-gap/06-Architecture-Decisions-and-Cost/instructor.html) · [Concepts in plain English](ai-skills-gap/06-Architecture-Decisions-and-Cost/concepts.html) |
| 07 Enterprise AI Platform and Governance | [Lesson notes](ai-skills-gap/07-Enterprise-AI-Platform-and-Governance/index.html) · [How I'd teach it](ai-skills-gap/07-Enterprise-AI-Platform-and-Governance/instructor.html) · [Concepts in plain English](ai-skills-gap/07-Enterprise-AI-Platform-and-Governance/concepts.html) |
| 08 GPU Fundamentals | [Lesson notes](ai-skills-gap/08-GPU-Fundamentals/index.html) · [How I'd teach it](ai-skills-gap/08-GPU-Fundamentals/instructor.html) · [Concepts in plain English](ai-skills-gap/08-GPU-Fundamentals/concepts.html) |
| 09 Distributed Training | [Lesson notes](ai-skills-gap/09-Distributed-Training/index.html) · [How I'd teach it](ai-skills-gap/09-Distributed-Training/instructor.html) · [Concepts in plain English](ai-skills-gap/09-Distributed-Training/concepts.html) |
| 10 Serving at Scale on Kubernetes | [Lesson notes](ai-skills-gap/10-Serving-at-Scale-on-Kubernetes/index.html) · [How I'd teach it](ai-skills-gap/10-Serving-at-Scale-on-Kubernetes/instructor.html) · [Concepts in plain English](ai-skills-gap/10-Serving-at-Scale-on-Kubernetes/concepts.html) |

## Course 8 · LLMs from Scratch: Maths + Code

Combines "LLM & Transformer Mathematics: AI Explained Step by Step" (hand calculations with BERT/DistilBERT examples) and "Master and Build Large Language Models" (coding GPT-2 in PyTorch, following Sebastian Raschka's *Build a Large Language Model (From Scratch)*). Each lesson puts the maths and the code for one idea side by side and notes where a lecture slips.

Course index: [llm-from-scratch/index.html](llm-from-scratch/index.html) · All concepts in one page: [llm-from-scratch/concepts.html](llm-from-scratch/concepts.html)

| Lesson | Pages |
|---|---|
| 01 Foundations and the Build Plan | [Lesson notes](llm-from-scratch/01-Foundations-and-the-Build-Plan/index.html) · [How I'd teach it](llm-from-scratch/01-Foundations-and-the-Build-Plan/instructor.html) · [Concepts in plain English](llm-from-scratch/01-Foundations-and-the-Build-Plan/concepts.html) |
| 02 Tokenization and BPE | [Lesson notes](llm-from-scratch/02-Tokenization-and-BPE/index.html) · [How I'd teach it](llm-from-scratch/02-Tokenization-and-BPE/instructor.html) · [Concepts in plain English](llm-from-scratch/02-Tokenization-and-BPE/concepts.html) |
| 03 Embeddings and Positional Encoding | [Lesson notes](llm-from-scratch/03-Embeddings-and-Positional-Encoding/index.html) · [How I'd teach it](llm-from-scratch/03-Embeddings-and-Positional-Encoding/instructor.html) · [Concepts in plain English](llm-from-scratch/03-Embeddings-and-Positional-Encoding/concepts.html) |
| 04 Attention Intuition and Dot Products | [Lesson notes](llm-from-scratch/04-Attention-Intuition-and-Dot-Products/index.html) · [How I'd teach it](llm-from-scratch/04-Attention-Intuition-and-Dot-Products/instructor.html) · [Concepts in plain English](llm-from-scratch/04-Attention-Intuition-and-Dot-Products/concepts.html) |
| 05 Queries, Keys, Values and Softmax | [Lesson notes](llm-from-scratch/05-Queries-Keys-Values-and-Softmax/index.html) · [How I'd teach it](llm-from-scratch/05-Queries-Keys-Values-and-Softmax/instructor.html) · [Concepts in plain English](llm-from-scratch/05-Queries-Keys-Values-and-Softmax/concepts.html) |
| 06 Causal and Multi-Head Attention | [Lesson notes](llm-from-scratch/06-Causal-and-Multi-Head-Attention/index.html) · [How I'd teach it](llm-from-scratch/06-Causal-and-Multi-Head-Attention/instructor.html) · [Concepts in plain English](llm-from-scratch/06-Causal-and-Multi-Head-Attention/concepts.html) |
| 07 Transformer Block and GPT Model | [Lesson notes](llm-from-scratch/07-Transformer-Block-and-GPT-Model/index.html) · [How I'd teach it](llm-from-scratch/07-Transformer-Block-and-GPT-Model/instructor.html) · [Concepts in plain English](llm-from-scratch/07-Transformer-Block-and-GPT-Model/concepts.html) |
| 08 Training: Loss and Backpropagation | [Lesson notes](llm-from-scratch/08-Training-Loss-and-Backpropagation/index.html) · [How I'd teach it](llm-from-scratch/08-Training-Loss-and-Backpropagation/instructor.html) · [Concepts in plain English](llm-from-scratch/08-Training-Loss-and-Backpropagation/concepts.html) |
| 09 Text Generation and Decoding | [Lesson notes](llm-from-scratch/09-Text-Generation-and-Decoding/index.html) · [How I'd teach it](llm-from-scratch/09-Text-Generation-and-Decoding/instructor.html) · [Concepts in plain English](llm-from-scratch/09-Text-Generation-and-Decoding/concepts.html) |
| 10 Fine-Tuning for Classification | [Lesson notes](llm-from-scratch/10-Fine-Tuning-for-Classification/index.html) · [How I'd teach it](llm-from-scratch/10-Fine-Tuning-for-Classification/instructor.html) · [Concepts in plain English](llm-from-scratch/10-Fine-Tuning-for-Classification/concepts.html) |
| 11 Instruction Fine-Tuning and Evaluation | [Lesson notes](llm-from-scratch/11-Instruction-Fine-Tuning-and-Evaluation/index.html) · [How I'd teach it](llm-from-scratch/11-Instruction-Fine-Tuning-and-Evaluation/instructor.html) · [Concepts in plain English](llm-from-scratch/11-Instruction-Fine-Tuning-and-Evaluation/concepts.html) |
| 12 BERT, Masked LM and Modern Architectures | [Lesson notes](llm-from-scratch/12-BERT-Masked-LM-and-Modern-Architectures/index.html) · [How I'd teach it](llm-from-scratch/12-BERT-Masked-LM-and-Modern-Architectures/instructor.html) · [Concepts in plain English](llm-from-scratch/12-BERT-Masked-LM-and-Modern-Architectures/concepts.html) |

## Course 9 · AI Interview Question Bank

238 interview questions for Applied AI Engineer, AI Engineer and AI Architect roles, researched from 2026 candidate reports, company interview guides, prep collections and job postings (coding and behavioural rounds excluded). Each question has a 30-second answer, a full answer, numbers to quote, likely follow-ups with answers, a red-flag answer, role and level tags, “reported at” company tags where a public report exists, and links to the lessons in Courses 1–8 that teach it. Ratings are saved in the browser.

Course index: [ai-interview-bank/index.html](ai-interview-bank/index.html) · Every question, searchable: [ai-interview-bank/all-questions.html](ai-interview-bank/all-questions.html) · Timed practice: [ai-interview-bank/mock.html](ai-interview-bank/mock.html)

| Lesson | Page |
|---|---|
| 01 Interview Map and Project Deep Dive | [Questions](ai-interview-bank/01-Interview-Map-and-Project-Deep-Dive/index.html) |
| 02 LLM Fundamentals | [Questions](ai-interview-bank/02-LLM-Fundamentals/index.html) |
| 03 Prompting and Structured Output | [Questions](ai-interview-bank/03-Prompting-and-Structured-Output/index.html) |
| 04 RAG: Retrieval and Indexing | [Questions](ai-interview-bank/04-RAG-Retrieval-and-Indexing/index.html) |
| 05 RAG Quality: Grounding and Hallucination | [Questions](ai-interview-bank/05-RAG-Quality-Grounding-and-Hallucination/index.html) |
| 06 Agents, Tools and MCP | [Questions](ai-interview-bank/06-Agents-Tools-and-MCP/index.html) |
| 07 Evals and LLM Judges | [Questions](ai-interview-bank/07-Evals-and-LLM-Judges/index.html) |
| 08 Fine-Tuning and Model Selection | [Questions](ai-interview-bank/08-Fine-Tuning-and-Model-Selection/index.html) |
| 09 Inference, Serving and Cost | [Questions](ai-interview-bank/09-Inference-Serving-and-Cost/index.html) |
| 10 Security, Privacy and Governance | [Questions](ai-interview-bank/10-Security-Privacy-and-Governance/index.html) |
| 11 Production Operations and Debugging | [Questions](ai-interview-bank/11-Production-Operations-and-Debugging/index.html) |
| 12 AI System Design Round | [Questions](ai-interview-bank/12-AI-System-Design-Round/index.html) |
| 13 Architect Round: Strategy and Trade-offs | [Questions](ai-interview-bank/13-Architect-Round-Strategy-and-Trade-offs/index.html) |

To add a question, append an object to the lesson's `bank-data.js` (fields: id, q, lvl, type, role, co, short, pts, nums, say, fu, bad, learn). `learn` codes map to lessons in `_shared/lessons.js`.

## Course 10 · System Design Concepts

75 backend system design concepts in 12 lessons, written for the interview round and built for recall. Each concept has an everyday Indian analogy with a "story → system" table, the answer to say out loud (30–45 seconds), when to use it and when to avoid it, numbers to quote, follow-ups with answers, a red-flag answer, the design questions it shows up in, and a self-rating. A running story, DabbaGo (a made-up tiffin-delivery app), opens each lesson. Facts and numbers are checked against the Hello Interview "System Design in a Hurry" material, official documentation and *Designing Data-Intensive Applications*; hardware numbers are typical 2025 values.

Course index: [system-design/index.html](system-design/index.html) · Spaced-repetition review (1, 3, 7, 14, 30 days): [system-design/review.html](system-design/review.html) · One-page cheat sheet: [system-design/cheatsheet.html](system-design/cheatsheet.html)

| Lesson | Page |
|---|---|
| 01 Interview Framework and Numbers | [Concepts](system-design/01-Interview-Framework-and-Numbers/index.html) |
| 02 Networking and APIs | [Concepts](system-design/02-Networking-and-APIs/index.html) |
| 03 Databases and Indexing | [Concepts](system-design/03-Databases-and-Indexing/index.html) |
| 04 Replication Sharding and Consistent Hashing | [Concepts](system-design/04-Replication-Sharding-and-Consistent-Hashing/index.html) |
| 05 Caching | [Concepts](system-design/05-Caching/index.html) |
| 06 Consistency and Coordination | [Concepts](system-design/06-Consistency-and-Coordination/index.html) |
| 07 Queues Streams and Async Work | [Concepts](system-design/07-Queues-Streams-and-Async-Work/index.html) |
| 08 Interview Patterns | [Concepts](system-design/08-Interview-Patterns/index.html) |
| 09 Reliability and Resilience | [Concepts](system-design/09-Reliability-and-Resilience/index.html) |
| 10 Big Data Tricks and Stream Processing | [Concepts](system-design/10-Big-Data-Tricks-and-Stream-Processing/index.html) |
| 11 Choosing the Right Database and Tool | [Concepts](system-design/11-Choosing-the-Right-Database-and-Tool/index.html) |
| 12 Observability Security and Deployment | [Concepts](system-design/12-Observability-Security-and-Deployment/index.html) |

To add a concept, append an object to the lesson's `lesson-data.js` (fields: id, name, hook, an {t, s}, map, flow, say, use, avoid, nums, fu, bad, used, test). Ratings are saved in the browser under `sdc-v1`.

## Course 11 · System Design Thinking and Patterns

Builds on Course 10: how to think through a design rather than what the parts are. Part A (01–04) is the thinking process: the thinking loop, spotting patterns from the words in a question, trade-offs and holding a point of view under pushback, and evolving a design with a trigger for every component. Part B (05–14) takes ten patterns through the same path: the signal, the naive first try and why it breaks, the evolution step by step with triggers, a clickable decision tree that picks the variant, a point of view ("my default is X; I switch when Y"), where it shows up, how it fails and what interviewers push on. Part C (15–16) covers anti-patterns and ten timed drills with saved notes and worked answers. Recall cards link back to Course 10's concept cards and come back on a spaced-repetition review page.

Course index: [system-design-thinking/index.html](system-design-thinking/index.html) · Review: [system-design-thinking/review.html](system-design-thinking/review.html) · Every pattern on one page: [system-design-thinking/pattern-map.html](system-design-thinking/pattern-map.html)

| Lesson | Page |
|---|---|
| 01 The Thinking Loop | [Lesson](system-design-thinking/01-The-Thinking-Loop/index.html) |
| 02 Spotting Patterns in the Question | [Lesson](system-design-thinking/02-Spotting-Patterns-in-the-Question/index.html) |
| 03 Trade offs and Having a Point of View | [Lesson](system-design-thinking/03-Trade-offs-and-Having-a-Point-of-View/index.html) |
| 04 Evolving a Design Step by Step | [Lesson](system-design-thinking/04-Evolving-a-Design-Step-by-Step/index.html) |
| 05 Read Heavy Systems | [Lesson](system-design-thinking/05-Read-Heavy-Systems/index.html) |
| 06 Write Heavy Systems and Ingestion | [Lesson](system-design-thinking/06-Write-Heavy-Systems-and-Ingestion/index.html) |
| 07 Fan out | [Lesson](system-design-thinking/07-Fan-out/index.html) |
| 08 Real time Push | [Lesson](system-design-thinking/08-Real-time-Push/index.html) |
| 09 Contention and Reservations | [Lesson](system-design-thinking/09-Contention-and-Reservations/index.html) |
| 10 Async Workflows | [Lesson](system-design-thinking/10-Async-Workflows/index.html) |
| 11 Large Objects and Files | [Lesson](system-design-thinking/11-Large-Objects-and-Files/index.html) |
| 12 Search Proximity and Ranking | [Lesson](system-design-thinking/12-Search-Proximity-and-Ranking/index.html) |
| 13 Counting and Aggregation at Scale | [Lesson](system-design-thinking/13-Counting-and-Aggregation-at-Scale/index.html) |
| 14 Resilience as Architecture | [Lesson](system-design-thinking/14-Resilience-as-Architecture/index.html) |
| 15 Anti patterns | [Lesson](system-design-thinking/15-Anti-patterns/index.html) |
| 16 Pattern Drills | [Lesson](system-design-thinking/16-Pattern-Drills/index.html) |

Pattern lessons use the fields signals, notsig, naive, evo, tree, pov, seen, fails, push, cards, links; Part A and C lessons use big and sections (blocks: html, say, analogy, table, pairs, steps, grid, flow, list, tree). Ratings are saved under `sdt-v1` and drill notes under `sdt-notes`.

## Course 12 · Problem Solving the Google Way

Coding-round problem solving, written from scratch for this site (no course material reused). Part A (01–05): what a Google-style coding round scores, a 9-step framework with what to say at each step, ten thinking tools for when you're stuck, constraints → target complexity, and coding without an IDE (Python toolkit, gotchas, dry-runs). Part B (06–19): fourteen patterns, each taught as signal → brute force and its waste → the insight and invariant → step-through visualisers you can run on your own inputs → a Python template to type by hand → variants, bugs and follow-ups → a practice ladder of well-known LeetCode problems with a hint ladder (hint 1 → hint 2 → approach → solution). Part C (20–23): a 30-question spot-the-pattern quiz with shuffled options, follow-up drills, a 45-minute mock round with phase guidance, scoring and history, and a 10-week plan with a tracker and an error log that schedules re-solves.

All 141 ladder solutions were run against 495 test cases, and every template and brute-force snippet was executed on sample inputs. Interview-format notes describe what candidates commonly report; treat them as typical, not official.

Course index: [problem-solving/index.html](problem-solving/index.html) · Review (re-solve queue + cards): [problem-solving/review.html](problem-solving/review.html) · Cheat sheet: [problem-solving/cheatsheet.html](problem-solving/cheatsheet.html) · The plan: [problem-solving/23-The-10-Week-Plan/index.html](problem-solving/23-The-10-Week-Plan/index.html)

| Lesson | Page |
|---|---|
| 01 Inside a Google Style Coding Round | [Lesson](problem-solving/01-Inside-a-Google-Style-Coding-Round/index.html) |
| 02 The Problem Solving Framework | [Lesson](problem-solving/02-The-Problem-Solving-Framework/index.html) |
| 03 Thinking Tools When Stuck | [Lesson](problem-solving/03-Thinking-Tools-When-Stuck/index.html) |
| 04 Constraints and Complexity | [Lesson](problem-solving/04-Constraints-and-Complexity/index.html) |
| 05 Coding Without an IDE | [Lesson](problem-solving/05-Coding-Without-an-IDE/index.html) |
| 06 Hashing and Prefix Sums | [Lesson](problem-solving/06-Hashing-and-Prefix-Sums/index.html) |
| 07 Two Pointers | [Lesson](problem-solving/07-Two-Pointers/index.html) |
| 08 Sliding Window | [Lesson](problem-solving/08-Sliding-Window/index.html) |
| 09 Binary Search | [Lesson](problem-solving/09-Binary-Search/index.html) |
| 10 Stacks and Monotonic Stacks | [Lesson](problem-solving/10-Stacks-and-Monotonic-Stacks/index.html) |
| 11 Linked Lists | [Lesson](problem-solving/11-Linked-Lists/index.html) |
| 12 Trees | [Lesson](problem-solving/12-Trees/index.html) |
| 13 Heaps and Top K | [Lesson](problem-solving/13-Heaps-and-Top-K/index.html) |
| 14 Intervals and Greedy | [Lesson](problem-solving/14-Intervals-and-Greedy/index.html) |
| 15 Graphs | [Lesson](problem-solving/15-Graphs/index.html) |
| 16 Backtracking | [Lesson](problem-solving/16-Backtracking/index.html) |
| 17 Dynamic Programming 1 | [Lesson](problem-solving/17-Dynamic-Programming-1/index.html) |
| 18 Dynamic Programming 2 | [Lesson](problem-solving/18-Dynamic-Programming-2/index.html) |
| 19 Tries Bits and Math | [Lesson](problem-solving/19-Tries-Bits-and-Math/index.html) |
| 20 Spot the Pattern | [Lesson](problem-solving/20-Spot-the-Pattern/index.html) |
| 21 Follow up Drills | [Lesson](problem-solving/21-Follow-up-Drills/index.html) |
| 22 Mock Rounds | [Lesson](problem-solving/22-Mock-Rounds/index.html) |
| 23 The 10 Week Plan | [Lesson](problem-solving/23-The-10-Week-Plan/index.html) |

Pattern lessons use the fields signals, disguise, brute, insight, viz, tpl, skel, variants, bugs, follow, ladder, cards; Part A and C lessons use big and sections (blocks include table, pairs, steps, code, viz, spot, mock, plan, errlog). Visualiser algorithms live in `_shared/viz.js`. Browser storage keys: `ps-v1` (ratings), `ps-notes`, `ps-plan`, `ps-errlog`, `ps-mocks`.

To re-check every solution after editing (Node and Python 3, from `problem-solving/`): `node _tests/extract.js . _tests/all.json && python3 _tests/run_tests.py _tests/all.json && python3 _tests/tpl_tests.py`. Add test cases for a new problem in `_tests/tests.py`.

## Course 13 · Behavioral Interviews for Senior Roles

Written from scratch for this site. Part A (01–03): what behavioural rounds judge and how story scope sets your level, STAR-L structure with timings, and red flags vs senior signals. Part B (04–06): mine your career with guided prompts, choose about ten core stories with a live coverage grid, and write them in a story builder that checks for numbers, "I" vs "we", spoken length, a learning and theme tags. Part C (07–17): eleven question themes (ownership, conflict, failure, ambiguity, influence, prioritisation, mentoring, cross-team collaboration, customer impact, responsible AI and AI judgement, learning fast and career change), each with what's really tested, common wordings, the anatomy of a strong answer, the same story told weakly and strongly by a fictional engineer, follow-up probes, red flags, your own tagged stories and an answer timer. Part D (18–21): the questions everyone gets, company playbooks with an Amazon Leadership Principles map, a timed mock round (106 questions, follow-up probes, four-part self-score, saved history), and offer negotiation for Indian tech roles.

🔒 Stories, notes and scores are stored only in the browser (`bh-stories`, `bh-notes`, `bh-mocks`, `bh-v1`), never in this repository; the story builder has Markdown export and JSON backup/restore. Notes on company processes describe published values and commonly reported formats; treat them as typical, not official.

Course index: [behavioral/index.html](behavioral/index.html) · Story builder: [behavioral/06-Writing-and-Polishing-Stories/index.html](behavioral/06-Writing-and-Polishing-Stories/index.html) · Review: [behavioral/review.html](behavioral/review.html) · Cheat sheet: [behavioral/cheatsheet.html](behavioral/cheatsheet.html)

| Lesson | Page |
|---|---|
| 01 What Behavioral Rounds Judge | [Lesson](behavioral/01-What-Behavioral-Rounds-Judge/index.html) |
| 02 Structuring Answers STAR L | [Lesson](behavioral/02-Structuring-Answers-STAR-L/index.html) |
| 03 Red Flags and Senior Signals | [Lesson](behavioral/03-Red-Flags-and-Senior-Signals/index.html) |
| 04 Mining Your Career | [Lesson](behavioral/04-Mining-Your-Career/index.html) |
| 05 Choosing Your Core Stories | [Lesson](behavioral/05-Choosing-Your-Core-Stories/index.html) |
| 06 Writing and Polishing Stories | [Lesson](behavioral/06-Writing-and-Polishing-Stories/index.html) |
| 07 Ownership and Leadership | [Lesson](behavioral/07-Ownership-and-Leadership/index.html) |
| 08 Conflict and Disagreement | [Lesson](behavioral/08-Conflict-and-Disagreement/index.html) |
| 09 Failure and Mistakes | [Lesson](behavioral/09-Failure-and-Mistakes/index.html) |
| 10 Ambiguity and Judgement | [Lesson](behavioral/10-Ambiguity-and-Judgement/index.html) |
| 11 Influence Without Authority | [Lesson](behavioral/11-Influence-Without-Authority/index.html) |
| 12 Prioritisation Under Pressure | [Lesson](behavioral/12-Prioritisation-Under-Pressure/index.html) |
| 13 Mentoring and Raising the Bar | [Lesson](behavioral/13-Mentoring-and-Raising-the-Bar/index.html) |
| 14 Cross Team Collaboration | [Lesson](behavioral/14-Cross-Team-Collaboration/index.html) |
| 15 Customer Focus and Impact | [Lesson](behavioral/15-Customer-Focus-and-Impact/index.html) |
| 16 Responsible AI and AI Judgement | [Lesson](behavioral/16-Responsible-AI-and-AI-Judgement/index.html) |
| 17 Learning Fast and Career Change | [Lesson](behavioral/17-Learning-Fast-and-Career-Change/index.html) |
| 18 The Questions Everyone Gets | [Lesson](behavioral/18-The-Questions-Everyone-Gets/index.html) |
| 19 Company Playbooks | [Lesson](behavioral/19-Company-Playbooks/index.html) |
| 20 Mock Behavioral Round | [Lesson](behavioral/20-Mock-Behavioral-Round/index.html) |
| 21 Negotiation and Offers | [Lesson](behavioral/21-Negotiation-and-Offers/index.html) |

Theme lessons use the fields testing, wordings, anatomy, exampleIntro, example (weak, strong, diffs), probes, flags, cards; other lessons use sections with blocks (table, pairs, steps, grid, prompts, builder, coverage, timer, mystories, mock).

## Course 14 · Projects That Get Offers

Written from scratch for this site. Part A (01–03): what side projects do for senior offers, a signal map for ten target companies (Google, Databricks, Stripe, NVIDIA, Snowflake, Rubrik, Atlassian, Confluent, Microsoft, Rippling), and the production-grade bar (tests, CI, evals, observability, load tests, failure drills, docs). Part B (04–12): four flagship projects, each with a spec lesson (problem, users, scope, data, architecture, key decisions, company angles) and a build lesson (ten milestones with done-when criteria and numbers to record, failure drills, a 2-minute pitch and deep-dive questions): P1 permission-aware RAG assistant, P2 LLM gateway with idempotency and load tests, P3 Kafka + Flink streaming anomaly pipeline with exactly-once results, P4 agentic optimisation copilot with approvals and pass^k evals, plus a GPU inference benchmark add-on. Part C (13–16): documents that sell a project, resume bullets and online presence, talking about projects in interviews, and a 24-week timeline.

Content pages only (no browser storage). The projects themselves are built by hand in separate repositories under `~/Desktop/Projects`, each with a CLAUDE.md that carries the milestones, drills and numbers from this course. Company notes describe publicly visible products and commonly reported interview patterns.

Course index: [projects/index.html](projects/index.html) · Portfolio summary: [projects/portfolio.html](projects/portfolio.html)

| Lesson | Page |
|---|---|
| 01 What Projects Do for Senior Offers | [Lesson](projects/01-What-Projects-Do-for-Senior-Offers/index.html) |
| 02 Company Signal Map | [Lesson](projects/02-Company-Signal-Map/index.html) |
| 03 The Production Grade Bar | [Lesson](projects/03-The-Production-Grade-Bar/index.html) |
| 04 P1 RAG Assistant Spec | [Lesson](projects/04-P1-RAG-Assistant-Spec/index.html) |
| 05 P1 RAG Assistant Build | [Lesson](projects/05-P1-RAG-Assistant-Build/index.html) |
| 06 P2 LLM Gateway Spec | [Lesson](projects/06-P2-LLM-Gateway-Spec/index.html) |
| 07 P2 LLM Gateway Build | [Lesson](projects/07-P2-LLM-Gateway-Build/index.html) |
| 08 P3 Streaming Anomaly Pipeline Spec | [Lesson](projects/08-P3-Streaming-Anomaly-Pipeline-Spec/index.html) |
| 09 P3 Streaming Anomaly Pipeline Build | [Lesson](projects/09-P3-Streaming-Anomaly-Pipeline-Build/index.html) |
| 10 P4 Agentic Optimisation Copilot Spec | [Lesson](projects/10-P4-Agentic-Optimisation-Copilot-Spec/index.html) |
| 11 P4 Agentic Optimisation Copilot Build | [Lesson](projects/11-P4-Agentic-Optimisation-Copilot-Build/index.html) |
| 12 Add on GPU Inference Benchmark | [Lesson](projects/12-Add-on-GPU-Inference-Benchmark/index.html) |
| 13 Docs That Sell the Project | [Lesson](projects/13-Docs-That-Sell-the-Project/index.html) |
| 14 Resume Bullets and Online Presence | [Lesson](projects/14-Resume-Bullets-and-Online-Presence/index.html) |
| 15 Talking About Projects in Interviews | [Lesson](projects/15-Talking-About-Projects-in-Interviews/index.html) |
| 16 The Project Timeline | [Lesson](projects/16-The-Project-Timeline/index.html) |

## Course 15 · Low-Level Design, Concurrency and Practical Coding

Written from scratch for this site. Part A (01–04): what LLD, concurrency and practical rounds test, OOP and SOLID in Python, eight design patterns with runnable examples, and a 45-minute LLD method worked on a parking lot. Part B (05–09): a cache with pluggable LRU/LFU eviction and TTL, a rate limiter with three algorithms, a key-value store with nested transactions, an expense-sharing ledger with exact paise rounding and settle-up, and a vending machine with the State pattern. Part C (10–12): concurrency fundamentals (races, the GIL, Lock, Condition, Semaphore, Event, queues, executors, deadlocks, Java/Go/C++ equivalents), six classic problems (blocking queue, ordering, FooBar, read-write lock, dining philosophers, parallel crawler), and thread-safe designs (locked and striped caches, a token bucket, a dependency-aware task scheduler with retries). Part D (13–14): practical coding rounds (staged payments ledger, paginated API client with retries, bug hunt) and a 25-prompt bank with a two-week plan.

Every exercise has hints, a reference solution and the tests it passes; multi-threaded tests run in separate processes with timeouts so deadlocks fail. To re-run everything (from `lld/`): `node _tests/extract.js . _tests/all.json && python3 _tests/run.py _tests/all.json`. Content pages only (no browser storage).

Course index: [lld/index.html](lld/index.html) · Prompt bank: [lld/prompt-bank.html](lld/prompt-bank.html)

| Lesson | Page |
|---|---|
| 01 What LLD and Practical Rounds Test | [Lesson](lld/01-What-LLD-and-Practical-Rounds-Test/index.html) |
| 02 OOP and SOLID in Python | [Lesson](lld/02-OOP-and-SOLID-in-Python/index.html) |
| 03 Design Patterns That Come Up | [Lesson](lld/03-Design-Patterns-That-Come-Up/index.html) |
| 04 The LLD Method Parking Lot | [Lesson](lld/04-The-LLD-Method-Parking-Lot/index.html) |
| 05 Cache with Pluggable Eviction | [Lesson](lld/05-Cache-with-Pluggable-Eviction/index.html) |
| 06 Rate Limiter with Strategies | [Lesson](lld/06-Rate-Limiter-with-Strategies/index.html) |
| 07 Key Value Store with Transactions | [Lesson](lld/07-Key-Value-Store-with-Transactions/index.html) |
| 08 Expense Sharing App | [Lesson](lld/08-Expense-Sharing-App/index.html) |
| 09 Vending Machine and State Machines | [Lesson](lld/09-Vending-Machine-and-State-Machines/index.html) |
| 10 Concurrency Fundamentals | [Lesson](lld/10-Concurrency-Fundamentals/index.html) |
| 11 Classic Concurrency Problems | [Lesson](lld/11-Classic-Concurrency-Problems/index.html) |
| 12 Thread Safe Designs | [Lesson](lld/12-Thread-Safe-Designs/index.html) |
| 13 Practical Coding Rounds | [Lesson](lld/13-Practical-Coding-Rounds/index.html) |
| 14 Practice Plan and Prompt Bank | [Lesson](lld/14-Practice-Plan-and-Prompt-Bank/index.html) |

## Course 16 · Interview English

Written from scratch for this site: spoken English for interviews, built on ready-made phrases ("chunks") instead of grammar rules. Part A (01–04): what interviewers actually judge, phrases that buy thinking time and replace fillers, common Indian-English phrasings to adjust for global interviewers (with natural alternatives and why), and pace, pausing, word stress and numbers. Part B (05–12): phrase banks, before/after fixes and sample dialogues for the opening and introduction, clarifying questions, thinking aloud while coding, explaining design trade-offs, behavioural storytelling, pushback and not knowing, your questions and closing, and recruiter calls, salary conversations and four message templates. Part C (13–15): a daily 20-minute routine (shadowing, reading aloud, phrase practice, Claude voice mode), five full role-play scripts, and a 30-day plan with a weekly self-check.

Every lesson ends with a speaking drill and a ready-to-paste practice prompt for Claude's voice mode. Content pages only (no browser storage).

Course index: [english/index.html](english/index.html) · Phrasebook: [english/phrasebook.html](english/phrasebook.html)

| Lesson | Page |
|---|---|
| 01 How Interview English Is Judged | [Lesson](english/01-How-Interview-English-Is-Judged/index.html) |
| 02 The Thinking Time Toolkit | [Lesson](english/02-The-Thinking-Time-Toolkit/index.html) |
| 03 Indian English Habits to Adjust | [Lesson](english/03-Indian-English-Habits-to-Adjust/index.html) |
| 04 Pronunciation and Pace for Clarity | [Lesson](english/04-Pronunciation-and-Pace-for-Clarity/index.html) |
| 05 Opening Small Talk and Introduction | [Lesson](english/05-Opening-Small-Talk-and-Introduction/index.html) |
| 06 Clarifying Questions | [Lesson](english/06-Clarifying-Questions/index.html) |
| 07 Thinking Aloud While Coding | [Lesson](english/07-Thinking-Aloud-While-Coding/index.html) |
| 08 Explaining Trade offs in Design | [Lesson](english/08-Explaining-Trade-offs-in-Design/index.html) |
| 09 Behavioural Storytelling Language | [Lesson](english/09-Behavioural-Storytelling-Language/index.html) |
| 10 Under Pressure | [Lesson](english/10-Under-Pressure/index.html) |
| 11 Your Questions and Closing | [Lesson](english/11-Your-Questions-and-Closing/index.html) |
| 12 Recruiter Calls Salary and Writing | [Lesson](english/12-Recruiter-Calls-Salary-and-Writing/index.html) |
| 13 The Daily 20 Minute Routine | [Lesson](english/13-The-Daily-20-Minute-Routine/index.html) |
| 14 Role Play Scripts | [Lesson](english/14-Role-Play-Scripts/index.html) |
| 15 The 30 Day Plan | [Lesson](english/15-The-30-Day-Plan/index.html) |

## Course 17 · Infrastructure Deep Dives

Written from scratch for this site, for the infrastructure-heavy companies that probe internals. Part A (01–02): what each company's deep dives cover, a seven-step method for "how does X work inside?", and the distributed-systems core (replication, quorums, Raft, partitioning, clocks). Part B (03–07): storage engines (pages, WAL, B+trees vs LSM trees, compaction, Bloom filters), transactions and isolation (MVCC, anomalies, write skew, 2PC), columnar warehouses (compression, vectorised execution, micro-partitions and pruning, separated storage and compute, time travel), Kafka internals (segments, ISR and acks, consumer groups, exactly-once, compaction, KRaft, tiered storage), and Spark and Delta Lake (stages and shuffles, join strategies, skew and salting, AQE, the transaction log). Part C (08–09): backup and storage systems (snapshots, incremental-forever, content-defined chunking, erasure coding, immutability) and payments-grade APIs (idempotency keys, versioning, double-entry ledgers, webhooks, reconciliation). Part D (10–11): GPU and CUDA fundamentals (SMs and warps, memory hierarchy, roofline, tiling, FlashAttention) and LLM inference serving (prefill vs decode, KV cache sizing, continuous batching, PagedAttention, quantization, speculative decoding, parallelism, serving stacks). Part E (12): a 60-question bank and five-to-seven-day study plans per company.

Every exercise has hints, a reference solution and the tests it passes. To re-run everything (from `infra/`): `node _tests/extract.js . _tests/all.json && python3 _tests/run.py _tests/all.json`. Hardware figures are approximate; check current documentation before quoting exact numbers. Content pages only.

Course index: [infra/index.html](infra/index.html) · Question bank: [infra/question-bank.html](infra/question-bank.html)

| Lesson | Page |
|---|---|
| 01 What Infra Interviews Probe | [Lesson](infra/01-What-Infra-Interviews-Probe/index.html) |
| 02 Distributed Systems Core | [Lesson](infra/02-Distributed-Systems-Core/index.html) |
| 03 Storage Engines B Trees and LSM | [Lesson](infra/03-Storage-Engines-B-Trees-and-LSM/index.html) |
| 04 Transactions and Isolation | [Lesson](infra/04-Transactions-and-Isolation/index.html) |
| 05 Columnar Warehouses Snowflake Style | [Lesson](infra/05-Columnar-Warehouses-Snowflake-Style/index.html) |
| 06 Kafka Internals | [Lesson](infra/06-Kafka-Internals/index.html) |
| 07 Spark and Lakehouse Internals | [Lesson](infra/07-Spark-and-Lakehouse-Internals/index.html) |
| 08 Backup and Storage Systems | [Lesson](infra/08-Backup-and-Storage-Systems/index.html) |
| 09 Payments Grade APIs | [Lesson](infra/09-Payments-Grade-APIs/index.html) |
| 10 GPU and CUDA Fundamentals | [Lesson](infra/10-GPU-and-CUDA-Fundamentals/index.html) |
| 11 LLM Inference Serving | [Lesson](infra/11-LLM-Inference-Serving/index.html) |
| 12 Question Bank and Study Plan | [Lesson](infra/12-Question-Bank-and-Study-Plan/index.html) |

## AI Engineering Dictionary

[glossary/index.html](glossary/index.html): 321 terms across 8 categories (LLM basics, prompting, RAG and search, agents, multi-agent, evals and safety, production, frameworks and tools). Each entry has its meaning, where it's used, how it's used, why, alternatives and related terms, and links to the full concept card when there is one. It also has nine comparison tables and a quiz. Lesson glossaries link their terms to the dictionary.

To add or edit terms, change the matching `glossary/terms-*.js` file, then run `node glossary/build-term-index.js` to regenerate `glossary/term-index.js` (the list lesson pages use to link terms).

## After the courses

**After Course 1:** [What to do next](applied-ai-masterclass/next-steps/index.html): a capstone project that uses all six lessons, a gap track for your target role, and daily interview practice with progress saved in your browser.

Each lesson has three pages: lesson notes, "How I'd teach it", and "Concepts in plain English" (every key idea as plain words → everyday analogy → why → step by step → real-world uses → trade-offs → interview one-liner → memory hook). Shared styles for the concept pages live in `shared/`.

Each course and each lesson lives in its own folder. Open any `index.html` in a browser; no build step needed.
