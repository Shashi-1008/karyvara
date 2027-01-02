from app.auth import create_token, decode_token, hash_password, verify_password
from app.main import app
from app.models import User


def test_password_hash_round_trip() -> None:
    stored = hash_password("correct horse battery")
    assert stored.startswith("pbkdf2_sha256$")
    assert verify_password("correct horse battery", stored)
    assert not verify_password("wrong password", stored)
    assert not verify_password("correct horse battery", None)


def test_token_round_trip() -> None:
    user = User(name="Shashi", email="shashi@example.com", role="head")
    import uuid

    user.id = uuid.uuid4()
    user.workspace_id = uuid.uuid4()
    payload = decode_token(create_token(user))
    assert payload["sub"] == str(user.id)
    assert payload["role"] == "head"


def test_auth_routes_exist() -> None:
    paths = app.openapi()["paths"]
    assert "/auth/register" in paths
    assert "/auth/login" in paths
    assert "/auth/me" in paths
