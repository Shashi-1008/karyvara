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

Prerequisites: Node LTS, Python 3.12, uv, Docker.

1. Database: `docker compose up -d`
2. API: `cd apps/api && uv sync && uv run uvicorn app.main:app --reload --port 8000`
   Health check at http://127.0.0.1:8000/health, docs at /docs.
3. Web: `cd apps/web && npm install && npm run dev`
   Then open http://localhost:3000.

Copy `.env.example` to `.env` for local configuration. Never commit `.env`.

## Status

Sprint 1 in progress (January 2027). Day 1 (1 January 2027) shipped through
14 merged pull requests, each gated by CI (web lint + build, API tests):

- Design system: colour-semantic tokens (teal live, amber decision, green
  verified, rose risk), glass panels, presence orbs, decision cards, intent bar
- Multi-workspace PostgreSQL data model (10 tables) with seeded company:
  Head, AI Chief of Staff and specialist agents
- Live command deck reading agents, brief, projects, Brain, audit log and
  decisions from the API — no fake data, honest offline fallback
- Scope intake: paste a scope document, the orchestrator creates a phased
  9-task plan (discovery, design, build, independent QA + security verify,
  handover) assigned by role
- Approval gates: plan approval starts work, final task queues handover
  approval, approving handover marks the project done
- Task board with mark-done flow, morning brief (done / in progress /
  blocked / needs you), Brain rules with visibility, audit log
- Intent bar answers plain-words questions from live company data
  (status, blocked, decisions, projects, Brain, team)
- Hire agents and teach the Brain new rules from the deck

Verified end to end on Day 1: scope in, plan approved, all tasks completed,
handover approved, project done.

This is an orchestration platform under active development. Agents do not yet
execute real code or contact real clients; planning and intent answers are
deterministic rule-based v1, with LLM execution planned behind the same
interfaces, approval gates and sandboxing. Next: auth, migrations,
constellation view, budget display, evaluation scorecard, public demo.

## Architecture

See docs/architecture.md.

## Licence

Proprietary. Copyright (c) 2027 Shashidhar Gade. All rights reserved.
See LICENSE. This repository is public for portfolio and evaluation
purposes only; no licence is granted to use, copy, modify or distribute
the software.
