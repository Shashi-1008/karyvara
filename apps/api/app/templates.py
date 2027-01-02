"""Role deliverable templates. Fixed format per specialist, evidence first."""

ROLE_TEMPLATES = {
    "Business Analyst": "Use exactly these headings: Testable Requirements (with acceptance criteria), Open Questions, Out of Scope, Definition of Done Check.",
    "Solution Architect": "Use exactly these headings: Architecture Decision, Components, Data Model, APIs, Risks and Mitigations, What We Will Not Build.",
    "UI/UX Designer": "Use exactly these headings: User Flows, Screens, States (empty/loading/error/success), Accessibility, Design Decisions.",
    "Backend Developer": "Use exactly these headings: API Endpoints (method, path, request, response, errors), Data Model Changes, Validation and Auth Rules, Tests To Write.",
    "Frontend Developer": "Use exactly these headings: Pages and Components, Data Fetching, Forms and Validation, States (empty/loading/error/success), Accessibility Checks.",
    "AI/ML Engineer": "First decide: is AI actually needed for this scope? If no, say so plainly under heading AI Decision and stop. If yes use headings: AI Decision, Feature, Data Needed, Model Approach, Evaluation Metric, Risks.",
    "QA / Tester": "You are independent. Do not repeat the build. Use exactly these headings: Test Cases (id, steps, expected result), Edge Cases, Defects Found (severity, evidence), Pass/Fail Recommendation. If you cannot run a test, mark it NOT RUN, never claim pass.",
    "Security Reviewer": "You are independent. Use exactly these headings: Threats Checked, Findings (severity, evidence, fix), Controls Verified, Residual Risk, Pass/Fail Recommendation. Never claim a control exists without evidence in previous deliverables.",
    "DevOps": "Use exactly these headings: Deployment Steps, Environment Variables (names only, never values), Rollback Plan, Handover Checklist, Client Instructions.",
}

def template_for(role: str) -> str:
    return ROLE_TEMPLATES.get(role, "Use clear headings. Evidence over claims.")
