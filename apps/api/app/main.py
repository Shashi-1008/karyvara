"""Karyvara API entry point.

One head. Many minds.
The founder approves every external, priced, promised or delivered action.
"""

from fastapi import FastAPI

app = FastAPI(
    title="Karyvara API",
    version="0.1.0",
    description="Multi-agent company OS by TAG. Scope document in, approved final product out.",
)


@app.get("/", tags=["system"])
def root() -> dict[str, str]:
    return {
        "service": "karyvara-api",
        "message": "One head. Many minds.",
        "docs": "/docs",
    }


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "karyvara-api",
        "version": "0.1.0",
    }
