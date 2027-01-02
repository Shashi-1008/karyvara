"""Agent sandbox v1: agents write files only inside isolated project folder.

Safety rules:
- root is ~/Developer/karyvara-workspaces/<project-id> by default
- relative paths only, no .., no absolute paths, no hidden files
- allowed extensions only, max 20 files, max 100KB each
- no shell execution from agent output
"""
import re
import uuid
from pathlib import Path

ALLOWED_EXTENSIONS = {".py", ".ts", ".tsx", ".js", ".jsx", ".css", ".html", ".md", ".json", ".toml", ".yml", ".yaml", ".txt", ".sql"}
MAX_FILES = 20
MAX_BYTES = 100_000
FILE_BLOCK = re.compile(r"-{2,}\s*FILE:\s*(?P<path>[^\n-]+?)(?:\s*-{2,})?\n(?P<body>.*?)---END FILE---", re.DOTALL)

def sandbox_root(project_id: uuid.UUID, base: Path | None = None) -> Path:
    root_base = base or (Path.home() / "Developer" / "karyvara-workspaces")
    return root_base / str(project_id)

def parse_files(text: str) -> list[tuple[str, str]]:
    files = []
    for m in FILE_BLOCK.finditer(text):
        body = m.group("body").strip("\n")
        body = re.sub(r"^```[a-zA-Z]*\n", "", body)
        body = re.sub(r"\n```\s*$", "", body)
        body = body.strip("-\n ")
        files.append((m.group("path").strip(), body))
    return files

def validate_relative_path(raw: str) -> Path:
    path = Path(raw)
    if path.is_absolute() or ".." in path.parts or not path.parts:
        raise ValueError(f"Unsafe path: {raw}")
    if any(part.startswith(".") and part != ".dockerignore" for part in path.parts):
        raise ValueError(f"Hidden path not allowed: {raw}")
    if path.name != "Dockerfile" and path.suffix not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Extension not allowed: {raw}")
    return path

def write_files(project_id: uuid.UUID, text: str, base: Path | None = None) -> list[str]:
    files = parse_files(text)
    if len(files) > MAX_FILES:
        raise ValueError("Too many files")
    root = sandbox_root(project_id, base)
    written: list[str] = []
    rejected: list[str] = []
    for raw_path, body in files:
        try:
            relative = validate_relative_path(raw_path)
        except ValueError as exc:
            rejected.append(str(exc))
            continue
        data = body.encode("utf-8")
        if len(data) > MAX_BYTES:
            rejected.append(f"File too large: {raw_path}")
            continue
        target = (root / relative).resolve()
        if root.resolve() not in target.parents and target != root.resolve():
            raise ValueError(f"Path escapes sandbox: {raw_path}")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(body.rstrip() + "\n", encoding="utf-8")
        written.append(str(relative))
    if rejected:
        written.extend(f"REJECTED: {item}" for item in rejected)
    return written

SANDBOX_INSTRUCTION = (
    "Sandbox rule: after your summary, output real code files using exactly this format for each file:\n"
    "---FILE: relative/path.ext---\n<file content>\n---END FILE---\n"
    "Maximum 8 files. Only .py .ts .tsx .js .jsx .css .html .md .json .toml .yml .yaml .txt .sql. "
    "No secrets, no .env, no shell commands, no absolute paths.\n"
)
