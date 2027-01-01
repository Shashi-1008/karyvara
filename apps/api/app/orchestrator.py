"""Orchestrator v1: scope text -> phased, assigned task plan.

Deterministic and testable on purpose. An LLM planner can replace
build_plan later behind the same interface, with the same approval
gate before anything external happens.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class PlannedTask:
    title: str
    description: str
    phase: str
    assignee_role: str
    definition_of_done: str


BASE_PLAN: list[PlannedTask] = [
    PlannedTask("Analyse scope and clarify requirements", "Turn the scope into testable requirements and open questions.", "discovery", "Business Analyst", "Requirements list approved by Nishu; open questions logged."),
    PlannedTask("Design solution architecture", "Stack, data model, integrations, risks and cost estimate.", "discovery", "Solution Architect", "Architecture note with stack, data model and risks."),
    PlannedTask("Design UI/UX flows", "Key screens and flows using the design system.", "design", "UI/UX Designer", "Flows reviewed against scope; no dead ends."),
    PlannedTask("Build backend API", "Typed endpoints, validation, auth and audit logging.", "build", "Backend Developer", "Endpoints tested; CI green."),
    PlannedTask("Build frontend", "Screens wired to the API with loading, empty and error states.", "build", "Frontend Developer", "Lint and production build green; states designed."),
    PlannedTask("AI/ML features", "Model or automation features named in the scope, with evaluation.", "build", "AI/ML Engineer", "Evaluation results recorded; fallback behaviour defined."),
    PlannedTask("Independent QA review", "Test against requirements; builder does not pass own work.", "verify", "QA / Tester", "QA report with pass/fail per requirement."),
    PlannedTask("Security review", "Permissions, secrets, data exposure and approval gates.", "verify", "Security Reviewer", "Security checklist signed off or risks logged."),
    PlannedTask("Deployment and handover package", "Deploy, document, and assemble the handover checklist.", "handover", "DevOps", "Live URL or package plus handover checklist complete."),
]


def build_plan(scope_text: str) -> list[PlannedTask]:
    """Return the phased plan. Scope keywords can refine it later."""
    if len(scope_text.strip()) < 20:
        raise ValueError("Scope is too short to plan. Add goals, users and features.")
    return list(BASE_PLAN)
