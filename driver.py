"""
Backward-compatible clean wrapper around api.main.
All legacy hardcoded credentials and MongoDB URIs have been removed.
"""

from __future__ import annotations

import os
import uvicorn
from api.main import app

__all__ = ["app"]

if __name__ == "__main__":
    port = int(os.getenv("PORT", "7860"))
    uvicorn.run("api.main:app", host="0.0.0.0", port=port, reload=False)
