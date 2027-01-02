# Karyvara by TAG

**One head. Many minds.**

Karyvara is a multi-agent company operating system. The founder is the Head.
An AI Chief of Staff orchestrates specialist agents — sales, product, design,
frontend, backend, AI/ML, QA, DevOps, project management, finance and
security — who read a shared company Brain, turn a project scope document into
an assigned delivery plan, build it, pass independent QA/security review, and
hand back the final product for the Head's approval.

> Scope document in. Approved final product out.

## Why Karyvara is different

Most agent demos let agents act freely. Karyvara is built on control:

- **Approval gates** — pricing, proposals, client messages, contracts,
  payments and final delivery always need the Head's approval.
- **Independent verification** — the agent that builds never approves its
  own work. QA and Security review separately.
- **Brain permissions** — shared, department and private-to-Head knowledge.
- **Audit log** — every agent action, approval and decision is recorded.
- **Budget guardrails** — per-project and per-run cost limits.
- **Measured quality** — QA pass rate, rework rate, time saved and cost per
  project are tracked, not assumed.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js + TypeScript + Tailwind CSS |
| Backend | Python 3.12 + FastAPI |
| Database | PostgreSQL 16 (Docker locally) |
| ORM / migrations | SQLAlchemy + Alembic |
| Agent orchestration | Custom orchestrator (LangGraph planned for v2) |
| Testing | Pytest + Playwright (planned) |

## Run locally

Prerequisites: Node LTS, Python 3.12, uv, Docker, Ollama with llama3.2:3b for agent execution.

1. Database: `docker compose up -d`
2. API: `cd apps/api && uv sync && uv run uvicorn app.main:app --reload --port 8000`
   Health check at http://127.0.0.1:8000/health, docs at /docs.
3. Web: `cd apps/web && npm install && npm run dev`
   Then open http://localhost:3000.

Copy `.env.example` to `.env` for local configuration. Never commit `.env`.

## Status

Sprint 1 in progress (January 2027). Day 1 (1 January 2027) shipped the
command deck and orchestration core through 15 merged pull requests.
Day 2 (2 January 2027) shipped through PR #32, each gated by CI
(web lint + build, 19 API tests):

- Leads front door: add, qualify and convert a lead into a project through
  the normal plan-approval gate, with industry field and industry outreach
  agents (healthcare, automotive, finance) that draft outreach for the
  Head's approval — agents never send directly
- Budget guardrail display per project, blocked-task flow with required
  reason, morning brief with lead counts
- Company Brain constellation: interactive nebula graph of agents, rules,
  projects and leads, with cursor interaction and hover detail
- Alembic migrations own the schema; seed no longer creates tables
- Auth: register/login, PBKDF2 password hashing, signed expiring tokens,
  every data route workspace-isolated and verified live with a second
  workspace that sees none of the first workspace's data
- Top navigation with separate Home, Projects, Leads, Brain and Decisions
  pages; unified form-field design standard across the deck
- Agent execution: Run agent on a task calls a local LLM through a
  provider adapter (Ollama, llama3.2:3b — free and private) with the
  agent's role, project scope, definition of done, relevant Company Brain
  rules and previous team deliverables. The deliverable lands in review,
  the Head approves it, the next agent starts. Guardrails forbid invented
  prices, cost estimates and deadlines
- Booking module (clinic/garage appointments with conflict detection)
  built as a vertical add-on and parked outside the main navigation while
  the core multi-agent company workflow is the focus

Verified end to end on Day 2: lead converted, plan approved, all 9 tasks
executed by specialist agents with deliverables approved by the Head,
independent QA and security tasks included, handover approved, project
done, every step in the audit log.

Honest limits: agents produce text deliverables, not yet code in a
sandboxed repository; they do not contact real clients. Planning and
intent answers are deterministic rule-based v1. The small local model
writes usable discovery and build specifications but generic QA/security
output, so a stronger model option, role-specific prompts and a
reject/rework loop are next, with evaluation scorecard and public demo.

## Architecture

See docs/architecture.md.

## Licence

Proprietary. Copyright (c) 2027 Shashidhar Gade. All rights reserved.
See LICENSE. This repository is public for portfolio and evaluation
purposes only; no licence is granted to use, copy, modify or distribute
the software.
