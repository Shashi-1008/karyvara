from app.main import app
from app.schemas import LeadIn


def test_lead_routes_exist() -> None:
    paths = app.openapi()["paths"]
    assert "/leads" in paths
    assert "post" in paths["/leads"]
    assert "get" in paths["/leads"]


def test_lead_input_defaults() -> None:
    lead = LeadIn(company_name="Example Dental Group")
    assert lead.source == "manual"
    assert lead.score is None
    assert lead.notes == ""
