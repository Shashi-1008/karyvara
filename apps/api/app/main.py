"""Karyvara API.

The founder is the Head. An AI Chief of Staff orchestrates specialist
agents. Every external, priced, promised or delivered action needs
the Head's approval, and every action is written to the audit log.
"""

import uuid
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Agent, Approval, AuditLog, BrainItem, Project, Task, Workspace
from app.schemas import AgentOut, ApprovalOut, BrainItemOut, BriefOut, DecisionIn

app = FastAPI(title="Karyvara API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def tag_workspace(db: Session) -> Workspace:
    workspace = db.scalar(select(Workspace).where(Workspace.slug == "tag"))
    if workspace is None:
        raise HTTPException(status_code=503, detail="Workspace not seeded. Run: uv run python -m app.seed")
    return workspace


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "karyvara-api", "message": "One head. Many minds.", "docs": "/docs"}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "karyvara-api", "version": "0.1.0"}


@app.get("/agents", response_model=list[AgentOut])
def list_agents(db: Session = Depends(get_db)) -> list[Agent]:
    workspace = tag_workspace(db)
    return list(db.scalars(select(Agent).where(Agent.workspace_id == workspace.id).order_by(Agent.created_at)))


@app.get("/brain", response_model=list[BrainItemOut])
def list_brain(db: Session = Depends(get_db)) -> list[BrainItem]:
    workspace = tag_workspace(db)
    return list(db.scalars(select(BrainItem).where(BrainItem.workspace_id == workspace.id).order_by(BrainItem.created_at)))


@app.get("/approvals", response_model=list[ApprovalOut])
def list_approvals(db: Session = Depends(get_db)) -> list[Approval]:
    workspace = tag_workspace(db)
    return list(db.scalars(select(Approval).where(Approval.workspace_id == workspace.id).order_by(Approval.created_at.desc())))


@app.post("/approvals/{approval_id}/decision", response_model=ApprovalOut)
def decide_approval(approval_id: uuid.UUID, payload: DecisionIn, db: Session = Depends(get_db)) -> Approval:
    if payload.decision not in {"approved", "rejected"}:
        raise HTTPException(status_code=422, detail="decision must be approved or rejected")
    approval = db.get(Approval, approval_id)
    if approval is None:
        raise HTTPException(status_code=404, detail="Approval not found")
    if approval.status != "pending":
        raise HTTPException(status_code=409, detail="Approval already decided")
    approval.status = payload.decision
    approval.decided_at = datetime.now(timezone.utc)
    db.add(AuditLog(workspace_id=approval.workspace_id, actor="Shashi", action=f"approval_{payload.decision}", detail=approval.title, entity_type="approval", entity_id=str(approval.id)))
    db.commit()
    db.refresh(approval)
    return approval


@app.get("/brief", response_model=BriefOut)
def brief(db: Session = Depends(get_db)) -> BriefOut:
    workspace = tag_workspace(db)
    agents_total = db.scalar(select(func.count()).select_from(Agent).where(Agent.workspace_id == workspace.id)) or 0
    agents_live = db.scalar(select(func.count()).select_from(Agent).where(Agent.workspace_id == workspace.id, Agent.state == "live")) or 0
    approvals_pending = db.scalar(select(func.count()).select_from(Approval).where(Approval.workspace_id == workspace.id, Approval.status == "pending")) or 0
    projects_active = db.scalar(select(func.count()).select_from(Project).where(Project.workspace_id == workspace.id, Project.status != "done")) or 0
    tasks_blocked = db.scalar(select(func.count()).select_from(Task).join(Project).where(Project.workspace_id == workspace.id, Task.status == "blocked")) or 0
    return BriefOut(workspace=workspace.name, agents_total=agents_total, agents_live=agents_live, approvals_pending=approvals_pending, projects_active=projects_active, tasks_blocked=tasks_blocked)
