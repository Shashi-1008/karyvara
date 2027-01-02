from app.main import app


def test_execute_route_exists() -> None:
    assert "/tasks/{task_id}/execute" in app.openapi()["paths"]
