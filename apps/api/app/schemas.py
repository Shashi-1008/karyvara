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
    tasks_in_progress: int
    tasks_done: int
    leads_new: int = 0
    leads_qualified: int = 0


class ProjectIntakeIn(BaseModel):
    name: str
    client_name: str | None = None
    scope_text: str
    budget_limit_usd: float = 500.0


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str
    phase: str
    status: str
    definition_of_done: str
    position: int
    assignee_agent_id: uuid.UUID | None
    blocked_reason: str | None = None
    deliverable: str = ""
    review_feedback: str = ""


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    client_name: str | None
    status: str
    budget_limit_usd: float
    budget_spent_usd: float
    created_at: datetime


class IntakeOut(BaseModel):
    project: ProjectOut
    tasks: list[TaskOut]
    approval: ApprovalOut


class ProjectDetailOut(ProjectOut):
    tasks: list[TaskOut]


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    actor: str
    action: str
    detail: str
    entity_type: str | None
    created_at: datetime


class IntentIn(BaseModel):
    text: str


class IntentOut(BaseModel):
    answer: str


class BrainItemIn(BaseModel):
    title: str
    body: str
    visibility: str = "shared"


class AgentIn(BaseModel):
    name: str
    role: str
    department: str
    kind: str = "ai"


class LeadIn(BaseModel):
    company_name: str
    contact_name: str | None = None
    contact_role: str | None = None
    source: str = "manual"
    industry: str = "general"
    score: int | None = None
    notes: str = ""
    next_action: str | None = None


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    company_name: str
    contact_name: str | None
    contact_role: str | None
    source: str
    industry: str = "general"
    status: str
    score: int | None
    notes: str
    next_action: str | None
    converted_project_id: uuid.UUID | None
    created_at: datetime


class TaskBlockIn(BaseModel):
    reason: str


class RegisterIn(BaseModel):
    name: str
    email: str
    password: str
    workspace_name: str = "TAG"


class LoginIn(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    workspace_id: uuid.UUID
    name: str
    email: str
    role: str


class AuthOut(BaseModel):
    token: str
    user: UserOut


class BookingIn(BaseModel):
    customer_name: str
    customer_phone: str | None = None
    service: str
    industry: str = "healthcare"
    starts_at: datetime
    duration_minutes: int = 30
    notes: str = ""


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    customer_name: str
    customer_phone: str | None
    service: str
    industry: str
    starts_at: datetime
    duration_minutes: int
    status: str
    reminder_sent: bool
    notes: str
    created_at: datetime


class TaskRejectIn(BaseModel):
    feedback: str
