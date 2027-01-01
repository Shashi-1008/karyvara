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

Sprint 1 in progress (January 2027). Monorepo scaffold verified: web builds,
API health endpoint live, PostgreSQL connected. Next: design system, data
model, auth/workspace, constellation organisation view, Brain, scope intake,
orchestrator, task board, approval queue, morning brief and handover.

This is an orchestration platform under active development. Agents do not yet
execute real code or contact real clients; those integrations are planned
behind approval gates and sandboxing.

## Architecture

See docs/architecture.md.

## Licence

Proprietary. Copyright (c) 2027 Shashidhar Gade. All rights reserved.
See LICENSE. This repository is public for portfolio and evaluation
purposes only; no licence is granted to use, copy, modify or distribute
the software.
