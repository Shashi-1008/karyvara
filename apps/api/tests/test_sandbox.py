import uuid
import pytest
from app.sandbox import parse_files, validate_relative_path, write_files

def test_parse_and_write(tmp_path):
    text = "Summary\n---FILE: backend/main.py---\nprint('hi')\n---END FILE---\n"
    assert parse_files(text)[0][0] == "backend/main.py"
    written = write_files(uuid.uuid4(), text, base=tmp_path)
    assert written == ["backend/main.py"]

def test_rejects_escape():
    with pytest.raises(ValueError):
        validate_relative_path("../secret.py")

def test_rejects_env():
    with pytest.raises(ValueError):
        validate_relative_path(".env")

def test_parse_agent_variant(tmp_path):
    text = "---\nFILE: backend/main.py\n---\n```python\nprint(1)\n```\n---END FILE---"
    written = write_files(uuid.uuid4(), text, base=tmp_path)
    assert written == ["backend/main.py"]
