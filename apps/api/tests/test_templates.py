from app.templates import template_for

def test_qa_requires_evidence():
    text = template_for("QA / Tester")
    assert "NOT RUN" in text
    assert "Pass/Fail" in text

def test_security_requires_evidence():
    assert "never claim" in template_for("Security Reviewer").lower()

def test_unknown_role_fallback():
    assert "Evidence" in template_for("Unknown")
