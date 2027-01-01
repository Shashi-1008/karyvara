# Karyvara architecture

## Core rule

Every agent action flows through one path:

    Agent intent
      -> Orchestrator
      -> Permission check (Brain access, tool allowlist, budget)
      -> Approval gate (if external, priced, promised or delivered)
      -> Execution
      -> Independent QA / Security review
      -> Audit log
      -> Handover to the Head

No agent talks to the outside world directly. Agents draft; the Head approves
anything external, priced, promised or delivered. Agents never impersonate a
human externally.

## Components

- apps/web — Next.js command deck: intent bar, agent constellation,
  decision queue, Brain map, project universe, timeline.
- apps/api — FastAPI service: auth, workspaces, agents, Brain, projects,
  tasks, approvals, audit log, orchestrator.
- PostgreSQL — multi-workspace data model from day one: TAG is workspace #1,
  future subscribers get isolated workspaces.

## Planned v1 data model

workspaces, users, agents, brain_items, projects, tasks, approvals,
audit_log, handover_items, agent_runs.

## Engineering standard

Spec before code. Typed end to end. Tests are part of the feature. CI gates
on every push. Architecture decisions recorded in docs/decisions/.
Honest status everywhere: no feature is claimed before it is tested.
