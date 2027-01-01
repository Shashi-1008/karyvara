"""Typed API response shapes. No mystery JSON."""

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AgentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    role: str
    department: str
    kind: str
    state: str
    focus: str | None
    skills: list
    tools: list
    budget_limit_usd: float
    is_active: bool


class BrainItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    body: str
    kind: str
    visibility: str
    department: str | None
    created_at: datetime


class ApprovalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    kind: str
    title: str
    why: str
    cost_usd: float
    risk: str
    confidence: int
    recommendation: str
    status: str
    created_at: datetime


class DecisionIn(BaseModel):
    decision: str


class BriefOut(BaseModel):
    workspace: str
    agents_total: int
    agents_live: int
    approvals_pending: int
    projects_active: int
    tasks_blocked: int
