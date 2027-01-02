"""LLM adapter. Local Ollama first: free, private, no API key."""

import json
import urllib.error
import urllib.request

from app.config import settings


class LLMUnavailable(Exception):
    pass


def generate(system: str, prompt: str) -> str:
    body = json.dumps(
        {
            "model": settings.llm_model,
            "stream": False,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
        }
    ).encode()
    request = urllib.request.Request(
        f"{settings.ollama_url}/api/chat",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            data = json.loads(response.read())
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise LLMUnavailable(str(exc)) from exc
    content = (data.get("message") or {}).get("content", "").strip()
    if not content:
        raise LLMUnavailable("Empty model response")
    return content
