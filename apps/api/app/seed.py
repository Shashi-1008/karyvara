"""Seed workspace #1 (TAG), the Head, and the agent company. Idempotent.

Run `uv run alembic upgrade head` first: migrations own the schema.
"""

from sqlalchemy import select

from app.db import Base, SessionLocal
from app.models import Agent, AuditLog, BrainItem, User, Workspace

AGENTS = [
    ("Nishu", "Chief of Staff", "Executive", "live"),
    ("Sales", "Business Development", "Growth", "idle"),
    ("Product", "Business Analyst", "Product", "idle"),
    ("Architect", "Solution Architect", "Engineering", "idle"),
    ("Design", "UI/UX Designer", "Product", "idle"),
    ("Frontend", "Frontend Developer", "Engineering", "idle"),
    ("Backend", "Backend Developer", "Engineering", "idle"),
    ("AI/ML", "AI/ML Engineer", "Engineering", "idle"),
    ("QA", "QA / Tester", "Quality", "verified"),
    ("DevOps", "DevOps", "Engineering", "idle"),
    ("Project Manager", "Project Manager", "Operations", "idle"),
    ("Client Success", "Client Success", "Growth", "idle"),
    ("Finance", "Finance & Operations", "Operations", "idle"),
    ("Security", "Security Reviewer", "Quality", "idle"),
    ("Healthcare Outreach", "Healthcare Industry Outreach", "Growth", "idle"),
    ("Automotive Outreach", "Automotive Industry Outreach", "Growth", "idle"),
    ("Finance Outreach", "Finance Industry Outreach", "Growth", "idle"),
]

BRAIN = [
    ("Approval rule", "Pricing, proposals, client messages, contracts, payments and final delivery always need the Head's approval.", "rule", "shared"),
    ("No impersonation", "Agents draft; humans send. Agents never impersonate the Head externally.", "rule", "shared"),
    ("Independent verification", "The agent that builds never approves its own work. QA and Security review separately.", "rule", "shared"),
    ("Healthcare pack", "Pain: missed appointments, phone booking load. Offer: online booking and reminders. Compliance: no patient data in outreach, no medical claims.", "industry_pack", "department"),
    ("Automotive pack", "Pain: phone service bookings, no repeat follow-up. Offer: service booking, reminders, local search. Compliance: no pricing promises without Head approval.", "industry_pack", "department"),
    ("Finance pack", "Pain: manual onboarding, slow documents, low trust. Offer: secure onboarding and trust-first website. Compliance: no financial advice or return promises.", "industry_pack", "department"),
]


def main() -> None:
    db = SessionLocal()
    try:
        workspace = db.scalar(select(Workspace).where(Workspace.slug == "tag"))
        if workspace is None:
            workspace = Workspace(name="TAG", slug="tag", plan="company")
            db.add(workspace)
            db.flush()
        head = db.scalar(select(User).where(User.email == "shashi@tag.local"))
        if head is None:
            db.add(User(workspace_id=workspace.id, name="Shashi", email="shashi@tag.local", role="head"))
        existing = {a.name for a in db.scalars(select(Agent).where(Agent.workspace_id == workspace.id))}
        for name, role, department, state in AGENTS:
            if name not in existing:
                db.add(Agent(workspace_id=workspace.id, name=name, role=role, department=department, state=state))
        titles = {b.title for b in db.scalars(select(BrainItem).where(BrainItem.workspace_id == workspace.id))}
        for title, body, kind, visibility in BRAIN:
            if title not in titles:
                db.add(BrainItem(workspace_id=workspace.id, title=title, body=body, kind=kind, visibility=visibility))
        db.add(AuditLog(workspace_id=workspace.id, actor="system", action="seed", detail="Workspace, Head, agents and Brain rules seeded."))
        db.commit()
        agents = db.scalars(select(Agent).where(Agent.workspace_id == workspace.id)).all()
        brain = db.scalars(select(BrainItem).where(BrainItem.workspace_id == workspace.id)).all()
        print("workspace:", workspace.name, workspace.slug)
        print("agents:", len(agents))
        print("brain_items:", len(brain))
        print("tables:", sorted(Base.metadata.tables.keys()))
    finally:
        db.close()


if __name__ == "__main__":
    main()
