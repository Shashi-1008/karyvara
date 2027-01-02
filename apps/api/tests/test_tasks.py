from app.main import app
from app.schemas import TaskBlockIn


def test_task_block_routes_exist() -> None:
    paths = app.openapi()["paths"]
    assert "/tasks/{task_id}/block" in paths
    assert "/tasks/{task_id}/unblock" in paths
    assert "/tasks/{task_id}/complete" in paths


def test_task_block_input() -> None:
    payload = TaskBlockIn(reason="Waiting for client assets")
    assert payload.reason.startswith("Waiting")
