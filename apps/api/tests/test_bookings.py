from app.main import app
from app.schemas import BookingIn


def test_booking_defaults() -> None:
    payload = BookingIn(customer_name="Asha", service="Dental checkup", starts_at="2027-01-03T10:00:00Z")
    assert payload.industry == "healthcare"
    assert payload.duration_minutes == 30


def test_booking_routes_exist() -> None:
    paths = app.openapi()["paths"]
    assert "/bookings" in paths
    assert "/bookings/{booking_id}/complete" in paths
    assert "/bookings/{booking_id}/cancel" in paths
