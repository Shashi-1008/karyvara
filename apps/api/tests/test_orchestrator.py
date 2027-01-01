import pytest

from app.orchestrator import build_plan


def test_plan_has_phases_and_independent_review() -> None:
    plan = build_plan("Build a booking website for a dental clinic with payments.")
    phases = [task.phase for task in plan]
    roles = [task.assignee_role for task in plan]
    assert phases[0] == "discovery"
    assert phases[-1] == "handover"
    assert "QA / Tester" in roles
    assert "Security Reviewer" in roles
    assert all(task.definition_of_done for task in plan)


def test_short_scope_is_rejected() -> None:
    with pytest.raises(ValueError):
        build_plan("make app")
