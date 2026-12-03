"""
Vercel Python Serverless Function Entrypoint for Rail Madad FastAPI Backend.
Exposes the FastAPI ASGI `app` directly for all `/api/*` and legacy routes.
"""

from __future__ import annotations

import os
import sys

_API_DIR = os.path.dirname(os.path.abspath(__file__))
_FRONTEND_DIR = os.path.abspath(os.path.join(_API_DIR, ".."))

for _path in (_API_DIR, _FRONTEND_DIR):
    if _path not in sys.path:
        sys.path.insert(0, _path)

from main import app  # noqa: E402

__all__ = ["app"]
