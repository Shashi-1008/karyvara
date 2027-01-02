"""Karyvara API.

The founder is the Head. An AI Chief of Staff orchestrates specialist
agents. Every external, priced, promised or delivered action needs
the Head's approval, and every action is written to the audit log.
"""

import re
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.auth import create_token, get_current_user, hash_password, verify_password
from app.models import Agent, AgentRun, Booking, Approval, AuditLog, BrainItem, Lead, Project, Task, User, Workspace
from app.config import settings
from app.llm import LLMUnavailable, generate
from app.orchestrator import build_plan
from app.sandbox import SANDBOX_INSTRUCTION, write_files
from app.templates import template_for
from app.outreach import draft_outreach, pack_for
from app.schemas import AgentIn, BookingIn, BookingOut, AuthOut, LoginIn, RegisterIn, UserOut, AgentOut, ApprovalOut, AuditLogOut, BrainItemIn, BrainItemOut, BriefOut, DecisionIn, IntakeOut, IntentIn, IntentOut, LeadIn, LeadOut, ProjectDetailOut, ProjectIntakeIn, ProjectOut, TaskBlockIn, TaskRejectIn, TaskOut

app = FastAPI(title="Karyvara API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


def tag_workspace(db: Session, current_user: User) -> Workspace:
    """The logged-in user's workspace. Every query scopes to this."""
    workspace = db.get(Workspace, current_user.workspace_id)
    if workspace is None:
        raise HTTPException(status_code=401, detail="Invalid workspace")
    return workspace


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "karyvara-api", "message": "One head. Many minds.", "docs": "/docs"}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "karyvara-api", "version": "0.1.0"}


def _clean_email(email: str) -> str:
    cleaned = email.strip().lower()
    if "@" not in cleaned or "." not in cleaned.split("@")[-1]:
        raise HTTPException(status_code=422, detail="Enter a valid email")
    return cleaned


@app.post("/auth/register", response_model=AuthOut, status_code=201)
def register(payload: RegisterIn, db: Session = Depends(get_db)) -> AuthOut:
    email = _clean_email(payload.email)
    if len(payload.password) < 10:
        raise HTTPException(status_code=422, detail="Password must be at least 10 characters")
    existing = db.scalar(select(User).where(User.email == email))
    if existing is not None:
        if existing.password_hash:
            raise HTTPException(status_code=409, detail="Email already registered. Login instead.")
        # First-time claim of a seeded account with no password yet.
        existing.name = payload.name.strip() or existing.name
        existing.password_hash = hash_password(payload.password)
        db.commit()
        db.refresh(existing)
        return AuthOut(token=create_token(existing), user=UserOut.model_validate(existing))
    slug = re.sub(r"[^a-z0-9]+", "-", payload.workspace_name.strip().lower()).strip("-") or "workspace"
    if db.scalar(select(Workspace).where(Workspace.slug == slug)) is not None:
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"
    workspace = Workspace(name=payload.workspace_name.strip() or "Workspace", slug=slug, plan="starter")
    db.add(workspace)
    db.flush()
    user = User(
        workspace_id=workspace.id,
        name=payload.name.strip() or "Head",
        email=email,
        role="head",
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return AuthOut(token=create_token(user), user=UserOut.model_validate(user))


@app.post("/auth/login", response_model=AuthOut)
def login(payload: LoginIn, db: Session = Depends(get_db)) -> AuthOut:
    email = _clean_email(payload.email)
    user = db.scalar(select(User).where(User.email == email))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return AuthOut(token=create_token(user), user=UserOut.model_validate(user))


@app.get("/auth/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user


@app.get("/agents", response_model=list[AgentOut])
def list_agents(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[Agent]:
    workspace = tag_workspace(db, current_user)
    agents = list(db.scalars(select(Agent).where(Agent.workspace_id == workspace.id).order_by(Agent.created_at)))
    active_agent_ids = set(db.scalars(
        select(Task.assignee_agent_id)
        .join(Project, Task.project_id == Project.id)
        .where(
            Project.workspace_id == workspace.id,
            Task.status.in_(["in_progress", "in_review"]),
            Task.assignee_agent_id.is_not(None),
        )
    ).all())
    blocked_agent_ids = set(db.scalars(
        select(Task.assignee_agent_id)
        .join(Project, Task.project_id == Project.id)
        .where(
            Project.workspace_id == workspace.id,
            Task.status == "blocked",
            Task.assignee_agent_id.is_not(None),
        )
    ).all())
    for agent in agents:
        if agent.name == "Nishu":
            agent.state = "live"
        elif agent.id in blocked_agent_ids:
            agent.state = "decision"
        elif agent.id in active_agent_ids:
            agent.state = "live"
        else:
            agent.state = "idle"
    db.expunge_all()
    return agents


@app.get("/brain", response_model=list[BrainItemOut])
def list_brain(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[BrainItem]:
    workspace = tag_workspace(db, current_user)
    return list(db.scalars(select(BrainItem).where(BrainItem.workspace_id == workspace.id).order_by(BrainItem.created_at)))


@app.get("/approvals", response_model=list[ApprovalOut])
def list_approvals(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[Approval]:
    workspace = tag_workspace(db, current_user)
    return list(db.scalars(select(Approval).where(Approval.workspace_id == workspace.id).order_by(Approval.created_at.desc())))


@app.post("/approvals/{approval_id}/decision", response_model=ApprovalOut)
def decide_approval(approval_id: uuid.UUID, payload: DecisionIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Approval:
    if payload.decision not in {"approved", "rejected"}:
        raise HTTPException(status_code=422, detail="decision must be approved or rejected")
    workspace = tag_workspace(db, current_user)
    approval = db.get(Approval, approval_id)
    if approval is None or approval.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Approval not found")
    if approval.status != "pending":
        raise HTTPException(status_code=409, detail="Approval already decided")
    approval.status = payload.decision
    approval.decided_at = datetime.now(timezone.utc)
    if approval.project_id is not None:
        project = db.get(Project, approval.project_id)
        if project is not None:
            if payload.decision == "approved" and approval.kind == "handover_approval":
                project.status = "done"
            elif payload.decision == "approved":
                project.status = "in_progress"
                first_task = db.scalar(
                    select(Task)
                    .where(Task.project_id == project.id)
                    .order_by(Task.position)
                )
                if first_task is not None and first_task.status == "todo":
                    first_task.status = "in_progress"
            else:
                project.status = "plan_rejected"
    db.add(AuditLog(workspace_id=approval.workspace_id, actor="Shashi", action=f"approval_{payload.decision}", detail=approval.title, entity_type="approval", entity_id=str(approval.id)))
    db.commit()
    db.refresh(approval)
    return approval


@app.get("/brief", response_model=BriefOut)
def brief(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> BriefOut:
    workspace = tag_workspace(db, current_user)
    agents_total = db.scalar(select(func.count()).select_from(Agent).where(Agent.workspace_id == workspace.id)) or 0
    agents_live = db.scalar(select(func.count()).select_from(Agent).where(Agent.workspace_id == workspace.id, Agent.state == "live")) or 0
    approvals_pending = db.scalar(select(func.count()).select_from(Approval).where(Approval.workspace_id == workspace.id, Approval.status == "pending")) or 0
    projects_active = db.scalar(select(func.count()).select_from(Project).where(Project.workspace_id == workspace.id, Project.status != "done")) or 0
    tasks_blocked = db.scalar(select(func.count()).select_from(Task).join(Project).where(Project.workspace_id == workspace.id, Task.status == "blocked")) or 0
    tasks_in_progress = db.scalar(select(func.count()).select_from(Task).join(Project).where(Project.workspace_id == workspace.id, Task.status == "in_progress")) or 0
    tasks_done = db.scalar(select(func.count()).select_from(Task).join(Project).where(Project.workspace_id == workspace.id, Task.status == "done")) or 0
    leads_new = db.scalar(select(func.count()).select_from(Lead).where(Lead.workspace_id == workspace.id, Lead.status == "new")) or 0
    leads_qualified = db.scalar(select(func.count()).select_from(Lead).where(Lead.workspace_id == workspace.id, Lead.status == "qualified")) or 0
    return BriefOut(workspace=workspace.name, agents_total=agents_total, agents_live=agents_live, approvals_pending=approvals_pending, projects_active=projects_active, tasks_blocked=tasks_blocked, tasks_in_progress=tasks_in_progress, tasks_done=tasks_done, leads_new=leads_new, leads_qualified=leads_qualified)


@app.post("/projects/intake", response_model=IntakeOut, status_code=201)
def project_intake(payload: ProjectIntakeIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> IntakeOut:
    workspace = tag_workspace(db, current_user)
    try:
        plan = build_plan(payload.scope_text)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    agents_by_role = {
        agent.role: agent
        for agent in db.scalars(select(Agent).where(Agent.workspace_id == workspace.id))
    }
    project = Project(
        workspace_id=workspace.id,
        name=payload.name,
        client_name=payload.client_name,
        scope_text=payload.scope_text,
        status="awaiting_approval",
        budget_limit_usd=payload.budget_limit_usd,
    )
    db.add(project)
    db.flush()
    tasks: list[Task] = []
    for position, planned in enumerate(plan, start=1):
        assignee = agents_by_role.get(planned.assignee_role)
        task = Task(
            project_id=project.id,
            assignee_agent_id=assignee.id if assignee else None,
            title=planned.title,
            description=planned.description,
            phase=planned.phase,
            status="todo",
            definition_of_done=planned.definition_of_done,
            position=position,
        )
        db.add(task)
        tasks.append(task)
    approval = Approval(
        workspace_id=workspace.id,
        project_id=project.id,
        kind="plan_approval",
        title=f"Approve delivery plan: {payload.name}",
        why=f"Nishu created a {len(tasks)}-task phased plan from the scope. No external work starts until you approve.",
        cost_usd=0.0,
        risk="low",
        confidence=85,
        recommendation="Nishu recommends approving the plan, then agents start with discovery.",
        status="pending",
    )
    db.add(approval)
    db.add(AuditLog(workspace_id=workspace.id, actor="Nishu", action="project_intake", detail=f"{payload.name}: {len(tasks)} tasks planned, approval queued.", entity_type="project", entity_id=str(project.id)))
    db.commit()
    db.refresh(project)
    db.refresh(approval)
    for task in tasks:
        db.refresh(task)
    return IntakeOut(project=ProjectOut.model_validate(project), tasks=[TaskOut.model_validate(task) for task in tasks], approval=ApprovalOut.model_validate(approval))


@app.get("/projects", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[Project]:
    workspace = tag_workspace(db, current_user)
    return list(db.scalars(select(Project).where(Project.workspace_id == workspace.id).order_by(Project.created_at.desc())))


@app.get("/projects/{project_id}", response_model=ProjectDetailOut)
def get_project(project_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> ProjectDetailOut:
    workspace = tag_workspace(db, current_user)
    project = db.get(Project, project_id)
    if project is None or project.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Project not found")
    tasks = list(
        db.scalars(
            select(Task).where(Task.project_id == project.id).order_by(Task.position)
        )
    )
    return ProjectDetailOut(
        **ProjectOut.model_validate(project).model_dump(),
        tasks=[TaskOut.model_validate(task) for task in tasks],
    )


@app.get("/audit", response_model=list[AuditLogOut])
def list_audit(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[AuditLog]:
    workspace = tag_workspace(db, current_user)
    return list(
        db.scalars(
            select(AuditLog)
            .where(AuditLog.workspace_id == workspace.id)
            .order_by(AuditLog.created_at.desc())
            .limit(20)
        )
    )


@app.post("/tasks/{task_id}/complete", response_model=TaskOut)
def complete_task(task_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Task:
    workspace = tag_workspace(db, current_user)
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    project = db.get(Project, task.project_id)
    if project is None or project.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.status not in {"in_progress", "in_review"}:
        raise HTTPException(status_code=409, detail="Only an in-progress or in-review task can be completed")
    task.status = "done"
    next_task = db.scalar(
        select(Task)
        .where(Task.project_id == project.id, Task.position > task.position)
        .order_by(Task.position)
    )
    if next_task is not None:
        next_task.status = "in_progress"
        detail = f"{project.name}: '{task.title}' done, '{next_task.title}' started."
    else:
        project.status = "ready_for_handover"
        db.add(
            Approval(
                workspace_id=workspace.id,
                project_id=project.id,
                kind="handover_approval",
                title=f"Approve handover: {project.name}",
                why="All planned tasks are done, including independent QA and security review. Final delivery needs the Head's approval.",
                cost_usd=0.0,
                risk="low",
                confidence=90,
                recommendation="Nishu recommends approving handover, then the project is marked done.",
                status="pending",
            )
        )
        detail = f"{project.name}: all tasks done, handover approval queued."
    db.add(
        AuditLog(
            workspace_id=workspace.id,
            actor="Nishu",
            action="task_completed",
            detail=detail,
            entity_type="task",
            entity_id=str(task.id),
        )
    )
    db.commit()
    db.refresh(task)
    return task


@app.post("/intent", response_model=IntentOut)
def intent(payload: IntentIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> IntentOut:
    """Answer the Head's plain-words questions from live company data.

    Rule-based v1: deterministic and honest. An LLM can replace the
    matching later behind this same endpoint.
    """
    workspace = tag_workspace(db, current_user)
    text = payload.text.strip().lower()
    if not text:
        return IntentOut(answer="Ask me: status, who is blocked, what needs me, or projects.")
    if "blocked" in text:
        blocked = list(
            db.scalars(
                select(Task)
                .join(Project)
                .where(Project.workspace_id == workspace.id, Task.status == "blocked")
            )
        )
        if not blocked:
            return IntentOut(answer="Nobody is blocked. All clear, Shashi.")
        titles = ", ".join(task.title for task in blocked)
        return IntentOut(answer=f"{len(blocked)} blocked task(s): {titles}.")
    if "need" in text or "decision" in text or "approve" in text or "approval" in text:
        pending = list(
            db.scalars(
                select(Approval).where(
                    Approval.workspace_id == workspace.id,
                    Approval.status == "pending",
                )
            )
        )
        if not pending:
            return IntentOut(answer="Nothing needs you right now. No decisions waiting.")
        titles = "; ".join(approval.title for approval in pending)
        return IntentOut(answer=f"{len(pending)} decision(s) need you: {titles}.")
    if "project" in text:
        projects = list(
            db.scalars(
                select(Project)
                .where(Project.workspace_id == workspace.id)
                .order_by(Project.created_at.desc())
            )
        )
        if not projects:
            return IntentOut(answer="No projects yet. Hand me a scope below.")
        lines = ", ".join(
            f"{project.name} ({project.status.replace('_', ' ')})" for project in projects
        )
        return IntentOut(answer=f"Projects: {lines}.")
    if "brain" in text or "rule" in text:
        rules = list(
            db.scalars(
                select(BrainItem).where(BrainItem.workspace_id == workspace.id)
            )
        )
        titles = ", ".join(rule.title for rule in rules)
        return IntentOut(answer=f"The Brain holds {len(rules)} rule(s): {titles}.")
    if "agent" in text or "team" in text or "company" in text:
        agents = list(
            db.scalars(select(Agent).where(Agent.workspace_id == workspace.id))
        )
        live = [agent.name for agent in agents if agent.state == "live"]
        return IntentOut(
            answer=f"{len(agents)} agents in {workspace.name}. Live now: {', '.join(live) if live else 'none'}."
        )
    # Default: status summary
    done = db.scalar(select(func.count()).select_from(Task).join(Project).where(Project.workspace_id == workspace.id, Task.status == "done")) or 0
    active = db.scalar(select(func.count()).select_from(Task).join(Project).where(Project.workspace_id == workspace.id, Task.status == "in_progress")) or 0
    pending_count = db.scalar(select(func.count()).select_from(Approval).where(Approval.workspace_id == workspace.id, Approval.status == "pending")) or 0
    return IntentOut(
        answer=f"Status: {done} task(s) done, {active} in progress, {pending_count} decision(s) waiting for you."
    )


@app.post("/brain", response_model=BrainItemOut, status_code=201)
def add_brain_item(payload: BrainItemIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> BrainItem:
    workspace = tag_workspace(db, current_user)
    if payload.visibility not in {"shared", "department", "private"}:
        raise HTTPException(status_code=422, detail="visibility must be shared, department or private")
    if len(payload.title.strip()) < 3 or len(payload.body.strip()) < 10:
        raise HTTPException(status_code=422, detail="Give the rule a title and a clear body")
    item = BrainItem(
        workspace_id=workspace.id,
        title=payload.title.strip(),
        body=payload.body.strip(),
        kind="rule",
        visibility=payload.visibility,
    )
    db.add(item)
    db.add(
        AuditLog(
            workspace_id=workspace.id,
            actor="Shashi",
            action="brain_rule_added",
            detail=item.title,
            entity_type="brain_item",
        )
    )
    db.commit()
    db.refresh(item)
    return item


@app.post("/agents", response_model=AgentOut, status_code=201)
def create_agent(payload: AgentIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Agent:
    workspace = tag_workspace(db, current_user)
    if payload.kind not in {"ai", "human"}:
        raise HTTPException(status_code=422, detail="kind must be ai or human")
    name = payload.name.strip()
    role = payload.role.strip()
    department = payload.department.strip()
    if len(name) < 2 or len(role) < 3 or len(department) < 2:
        raise HTTPException(status_code=422, detail="Give the agent a name, role and department")
    existing = db.scalar(
        select(Agent).where(Agent.workspace_id == workspace.id, Agent.name == name)
    )
    if existing is not None:
        raise HTTPException(status_code=409, detail="An agent with this name already exists")
    agent = Agent(
        workspace_id=workspace.id,
        name=name,
        role=role,
        department=department,
        kind=payload.kind,
        state="idle",
    )
    db.add(agent)
    db.add(
        AuditLog(
            workspace_id=workspace.id,
            actor="Shashi",
            action="agent_created",
            detail=f"{name} joined as {role} ({department}).",
            entity_type="agent",
        )
    )
    db.commit()
    db.refresh(agent)
    return agent


LEAD_SOURCES = {"manual", "sales_agent", "referral", "inbound"}
LEAD_INDUSTRIES = {"general", "healthcare", "automotive", "finance", "real_estate", "education", "retail", "hospitality", "legal", "other"}


@app.post("/leads", response_model=LeadOut, status_code=201)
def create_lead(payload: LeadIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Lead:
    workspace = tag_workspace(db, current_user)
    company = payload.company_name.strip()
    if len(company) < 2:
        raise HTTPException(status_code=422, detail="Company name is too short")
    if payload.source not in LEAD_SOURCES:
        raise HTTPException(status_code=422, detail="Unknown lead source")
    if payload.industry not in LEAD_INDUSTRIES:
        raise HTTPException(status_code=422, detail="Unknown industry")
    if payload.score is not None and not 0 <= payload.score <= 100:
        raise HTTPException(status_code=422, detail="Score must be between 0 and 100")
    lead = Lead(
        workspace_id=workspace.id,
        company_name=company,
        contact_name=payload.contact_name,
        contact_role=payload.contact_role,
        source=payload.source,
        industry=payload.industry,
        status="new",
        score=payload.score,
        notes=payload.notes,
        next_action=payload.next_action,
    )
    db.add(lead)
    db.flush()
    db.add(AuditLog(workspace_id=workspace.id, actor="Shashi", action="lead_created", detail=f"{company} added as a new lead.", entity_type="lead", entity_id=str(lead.id)))
    db.commit()
    db.refresh(lead)
    return lead


@app.get("/leads", response_model=list[LeadOut])
def list_leads(status: str | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[Lead]:
    workspace = tag_workspace(db, current_user)
    query = select(Lead).where(Lead.workspace_id == workspace.id)
    if status:
        query = query.where(Lead.status == status)
    return list(db.scalars(query.order_by(Lead.created_at.desc())))


def get_lead_or_404(lead_id: uuid.UUID, db: Session, current_user: User) -> Lead:
    workspace = tag_workspace(db, current_user)
    lead = db.get(Lead, lead_id)
    if lead is None or lead.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


@app.post("/leads/{lead_id}/qualify", response_model=LeadOut)
def qualify_lead(lead_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Lead:
    lead = get_lead_or_404(lead_id, db, current_user)
    if lead.status != "new":
        raise HTTPException(status_code=409, detail="Only a new lead can be qualified")
    lead.status = "qualified"
    db.add(AuditLog(workspace_id=lead.workspace_id, actor="Shashi", action="lead_qualified", detail=f"{lead.company_name} qualified.", entity_type="lead", entity_id=str(lead.id)))
    db.commit()
    db.refresh(lead)
    return lead


@app.post("/leads/{lead_id}/convert", response_model=IntakeOut, status_code=201)
def convert_lead(lead_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> IntakeOut:
    lead = get_lead_or_404(lead_id, db, current_user)
    if lead.status != "qualified":
        raise HTTPException(status_code=409, detail="Only a qualified lead can convert to a project")
    scope = (
        f"Project for {lead.company_name}. {lead.notes} "
        f"Contact: {lead.contact_name or 'to confirm'} ({lead.contact_role or 'role to confirm'}). "
        f"Next action: {lead.next_action or 'discovery call, Head approves'}. "
        "Goals, users and features to confirm in discovery before any external work."
    )
    intake = project_intake(
        ProjectIntakeIn(name=lead.company_name, client_name=lead.company_name, scope_text=scope, budget_limit_usd=500.0),
        db,
        current_user,
    )
    lead.status = "converted"
    lead.converted_project_id = intake.project.id
    db.add(AuditLog(workspace_id=lead.workspace_id, actor="Nishu", action="lead_converted", detail=f"{lead.company_name} converted to a project; plan approval queued.", entity_type="lead", entity_id=str(lead.id)))
    db.commit()
    return intake



@app.post("/leads/{lead_id}/outreach-draft", response_model=ApprovalOut, status_code=201)
def lead_outreach_draft(lead_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Approval:
    lead = get_lead_or_404(lead_id, db, current_user)
    if lead.status == "converted":
        raise HTTPException(status_code=409, detail="Lead already converted")
    agent_name, draft = draft_outreach(lead.company_name, lead.contact_name, lead.industry, lead.notes)
    pack = pack_for(lead.industry)
    approval = Approval(
        workspace_id=lead.workspace_id,
        kind="outreach_approval",
        title=f"Approve outreach to {lead.company_name} ({lead.industry.replace('_', ' ')})",
        why=draft,
        cost_usd=0.0,
        risk=pack["risk"],
        confidence=70,
        recommendation=f"{agent_name} drafted this. Approve to send manually. Compliance: {pack['compliance']}" + (f" Internal note: {lead.notes.strip()}" if lead.notes.strip() else ""),
        status="pending",
    )
    db.add(approval)
    db.flush()
    db.add(AuditLog(workspace_id=lead.workspace_id, actor=agent_name, action="outreach_drafted", detail=f"Outreach draft for {lead.company_name} queued for Head approval.", entity_type="lead", entity_id=str(lead.id)))
    db.commit()
    db.refresh(approval)
    return approval

def get_task_or_404(task_id: uuid.UUID, db: Session, current_user: User) -> tuple[Task, Project]:
    workspace = tag_workspace(db, current_user)
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    project = db.get(Project, task.project_id)
    if project is None or project.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Task not found")
    return task, project


@app.post("/tasks/{task_id}/block", response_model=TaskOut)
def block_task(task_id: uuid.UUID, payload: TaskBlockIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Task:
    task, project = get_task_or_404(task_id, db, current_user)
    reason = payload.reason.strip()
    if len(reason) < 5:
        raise HTTPException(status_code=422, detail="Give a clear blocked reason")
    if task.status != "in_progress":
        raise HTTPException(status_code=409, detail="Only an in-progress task can be blocked")
    task.status = "blocked"
    task.blocked_reason = reason
    db.add(AuditLog(workspace_id=project.workspace_id, actor="Nishu", action="task_blocked", detail=f"{project.name}: '{task.title}' blocked. {reason}", entity_type="task", entity_id=str(task.id)))
    db.commit()
    db.refresh(task)
    return task


@app.post("/tasks/{task_id}/unblock", response_model=TaskOut)
def unblock_task(task_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Task:
    task, project = get_task_or_404(task_id, db, current_user)
    if task.status != "blocked":
        raise HTTPException(status_code=409, detail="Only a blocked task can be unblocked")
    task.status = "in_progress"
    task.blocked_reason = None
    db.add(AuditLog(workspace_id=project.workspace_id, actor="Shashi", action="task_unblocked", detail=f"{project.name}: '{task.title}' unblocked and back in progress.", entity_type="task", entity_id=str(task.id)))
    db.commit()
    db.refresh(task)
    return task


@app.post("/bookings", response_model=BookingOut, status_code=201)
def create_booking(payload: BookingIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Booking:
    workspace = tag_workspace(db, current_user)
    if payload.industry not in {"healthcare", "automotive", "general"}:
        raise HTTPException(status_code=422, detail="Booking industry must be healthcare, automotive or general")
    if not 5 <= payload.duration_minutes <= 480:
        raise HTTPException(status_code=422, detail="Duration must be 5-480 minutes")
    if len(payload.customer_name.strip()) < 2 or len(payload.service.strip()) < 2:
        raise HTTPException(status_code=422, detail="Customer and service are required")
    starts = payload.starts_at if payload.starts_at.tzinfo else payload.starts_at.replace(tzinfo=timezone.utc)
    ends = starts + timedelta(minutes=payload.duration_minutes)
    existing = db.scalars(
        select(Booking).where(Booking.workspace_id == workspace.id, Booking.status == "booked")
    ).all()
    for other in existing:
        other_start = other.starts_at if other.starts_at.tzinfo else other.starts_at.replace(tzinfo=timezone.utc)
        other_end = other_start + timedelta(minutes=other.duration_minutes)
        if starts < other_end and other_start < ends:
            raise HTTPException(status_code=409, detail=f"Time conflict with {other.customer_name} ({other.service})")
    booking = Booking(
        workspace_id=workspace.id,
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone,
        service=payload.service.strip(),
        industry=payload.industry,
        starts_at=starts,
        duration_minutes=payload.duration_minutes,
        notes=payload.notes,
    )
    db.add(booking)
    db.flush()
    db.add(AuditLog(workspace_id=workspace.id, actor="Nishu", action="booking_created", detail=f"{booking.customer_name} booked {booking.service} ({booking.industry}).", entity_type="booking", entity_id=str(booking.id)))
    db.commit()
    db.refresh(booking)
    return booking


@app.get("/bookings", response_model=list[BookingOut])
def list_bookings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> list[Booking]:
    workspace = tag_workspace(db, current_user)
    return list(db.scalars(select(Booking).where(Booking.workspace_id == workspace.id).order_by(Booking.starts_at)).all())


@app.post("/bookings/{booking_id}/complete", response_model=BookingOut)
def complete_booking(booking_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Booking:
    workspace = tag_workspace(db, current_user)
    booking = db.get(Booking, booking_id)
    if booking is None or booking.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status != "booked":
        raise HTTPException(status_code=409, detail="Booking is not active")
    booking.status = "completed"
    db.add(AuditLog(workspace_id=workspace.id, actor="Shashi", action="booking_completed", detail=f"{booking.customer_name} {booking.service} completed.", entity_type="booking", entity_id=str(booking.id)))
    db.commit()
    db.refresh(booking)
    return booking


@app.post("/bookings/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(booking_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Booking:
    workspace = tag_workspace(db, current_user)
    booking = db.get(Booking, booking_id)
    if booking is None or booking.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status != "booked":
        raise HTTPException(status_code=409, detail="Booking is not active")
    booking.status = "cancelled"
    db.add(AuditLog(workspace_id=workspace.id, actor="Shashi", action="booking_cancelled", detail=f"{booking.customer_name} {booking.service} cancelled.", entity_type="booking", entity_id=str(booking.id)))
    db.commit()
    db.refresh(booking)
    return booking


@app.post("/tasks/{task_id}/execute", response_model=TaskOut)
def execute_task(task_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Task:
    task, project = get_task_or_404(task_id, db, current_user)
    if task.status != "in_progress":
        raise HTTPException(status_code=409, detail="Only an in-progress task can be executed")
    agent = db.get(Agent, task.assignee_agent_id) if task.assignee_agent_id else None
    agent_name = agent.name if agent else "Nishu"
    agent_role = agent.role if agent else "Chief of Staff"
    brain_items = db.scalars(
        select(BrainItem).where(BrainItem.workspace_id == project.workspace_id)
    ).all() if project else []
    scope_lower = (project.scope_text if project else "").lower()
    industry_keywords = {
        "healthcare pack": ("dental", "clinic", "patient", "health"),
        "automotive pack": ("garage", "automotive", "car ", "mot", "vehicle"),
        "finance pack": ("finance", "bank", "loan", "insurance"),
    }
    brain_rules = []
    for item in brain_items:
        if item.kind == "industry_pack":
            keywords = industry_keywords.get(item.title.lower(), ())
            if not any(word in scope_lower for word in keywords):
                continue
        brain_rules.append(item)
    rules_text = "\n".join(f"- {item.title}: {item.body}" for item in brain_rules) or "- Follow the scope exactly."
    previous_tasks = db.scalars(
        select(Task)
        .where(Task.project_id == project.id, Task.position < task.position, Task.deliverable != "")
        .order_by(Task.position)
    ).all() if project else []
    previous_text = "\n\n".join(
        f"[{prev.title}]\n{prev.deliverable[:3000]}" for prev in previous_tasks
    ) or "No previous deliverables yet. You are first."
    system = (
        f"You are {agent_name}, {agent_role} at TAG, working inside Karyvara. "
        "Produce the actual deliverable for your assigned task: concrete, structured, ready for QA review. "
        "Never invent client facts, prices, cost estimates or deadlines. Default TAG stack is Next.js, FastAPI and PostgreSQL unless scope says otherwise. Mark assumptions clearly."
    )
    prompt = (
        f"Project: {project.name if project else 'Unknown'}\n"
        f"Scope: {project.scope_text if project else ''}\n\n"
        f"Your task: {task.title}\n"
        f"Description: {task.description}\n"
        f"Definition of done: {task.definition_of_done}\n\n"
        f"Company Brain rules:\n{rules_text}\n\n"
        f"Previous team deliverables (build on these, do not repeat):\n{previous_text}\n\n"
        + (f"Head feedback on previous attempt (fix exactly this):\n{task.review_feedback}\n\n" if task.review_feedback else "")
        + f"Format rule: {template_for(agent_role)}\n"
        + "Scope rule: do not add features not in scope. List them under Out of Scope or Open Questions.\n"
        + (SANDBOX_INSTRUCTION if task.phase == "build" else "")
        + "Write the deliverable now. Keep it practical."
    )
    try:
        deliverable = generate(system, prompt)
    except LLMUnavailable as exc:
        raise HTTPException(status_code=503, detail=f"Local LLM unavailable. Start Ollama and pull the model. ({exc})") from exc
    written_files: list[str] = []
    if task.phase == "build":
        try:
            written_files = write_files(project.id, deliverable)
        except ValueError as exc:
            deliverable += f"\n\nSandbox: files rejected for safety: {exc}"
        if written_files:
            deliverable += "\n\nSandbox files written:\n" + "\n".join(f"- {name}" for name in written_files)
    task.deliverable = deliverable
    task.review_feedback = ""
    task.status = "in_review"
    db.add(AgentRun(workspace_id=project.workspace_id, agent_id=agent.id if agent else None, task_id=task.id, status="completed", model=settings.llm_model, cost_usd=0.0, summary=f"{agent_name} produced deliverable for '{task.title}'."))
    db.add(AuditLog(workspace_id=project.workspace_id, actor=agent_name, action="task_executed", detail=f"{agent_name} executed '{task.title}' on {project.name}; deliverable in review.", entity_type="task", entity_id=str(task.id)))
    db.commit()
    db.refresh(task)
    return task



@app.post("/tasks/{task_id}/reject", response_model=TaskOut)
def reject_task(task_id: uuid.UUID, payload: TaskRejectIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> Task:
    task, project = get_task_or_404(task_id, db, current_user)
    feedback = payload.feedback.strip()
    if len(feedback) < 5:
        raise HTTPException(status_code=422, detail="Feedback must explain what to fix")
    if task.status != "in_review":
        raise HTTPException(status_code=409, detail="Only an in-review deliverable can be sent back")
    task.status = "in_progress"
    task.review_feedback = feedback
    db.add(AuditLog(workspace_id=project.workspace_id, actor="Shashi", action="deliverable_rejected", detail=f"{project.name}: '{task.title}' sent back. Feedback: {feedback}", entity_type="task", entity_id=task.id))
    db.commit()
    db.refresh(task)
    return task
