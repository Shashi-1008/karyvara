from app.main import app
from app.outreach import draft_outreach, pack_for


def test_healthcare_pack_and_draft() -> None:
    agent, draft = draft_outreach("BrightSmile Dental", "Dr. Rao", "healthcare", "No website yet")
    assert agent == "Healthcare Outreach"
    assert "BrightSmile Dental" in draft
    assert "online booking" in draft
    assert pack_for("healthcare")["risk"] == "medium"


def test_unknown_industry_falls_back_to_sales() -> None:
    agent, _ = draft_outreach("Acme", None, "space_tourism", "")
    assert agent == "Sales"


def test_outreach_route_exists() -> None:
    assert "/leads/{lead_id}/outreach-draft" in app.openapi()["paths"]
