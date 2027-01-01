from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root() -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "One head. Many minds."


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_openapi_has_core_routes() -> None:
    paths = client.get("/openapi.json").json()["paths"]
    for route in ["/agents", "/brain", "/approvals", "/brief"]:
        assert route in paths
