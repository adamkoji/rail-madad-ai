"""
Root Entrypoint for Rail Madad (Hugging Face Spaces / ZeroGPU & Local Production Server).
Executes the ZeroGPU _spaces_zero.startup() handshake before importing api.main
and serves the FastAPI application on port 7860.
"""

from __future__ import annotations

import os

try:
    import _spaces_zero  # type: ignore

    if hasattr(_spaces_zero, "startup"):
        _spaces_zero.startup()
except Exception:
    pass

import uvicorn
from api.main import app

__all__ = ["app"]

if __name__ == "__main__":
    port = int(os.getenv("PORT", "7860"))
    uvicorn.run("api.main:app", host="0.0.0.0", port=port, reload=False)
