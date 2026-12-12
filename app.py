"""Vercel entrypoint: public Acompanar MVP (static UI + Python agent API)."""

from pathlib import Path
import sys

from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parent
AGENT_DIR = ROOT / "agents" / "fetch_agent"
sys.path.insert(0, str(AGENT_DIR))

# Import after adding the agent directory, so its existing Fetch/Nebius logic
# remains the single source of truth for both ASI:One and the web MVP.
from web_api import app  # noqa: E402

@app.get("/", include_in_schema=False)
def home():
    """Make the shared Vercel URL open the real agent, not the old prototype."""
    return RedirectResponse(url="/agent.html", status_code=307)

# Vite emits browser-only assets to dist/; local development stays source-based.
static_dir = ROOT / "dist" if (ROOT / "dist").exists() else ROOT
# API and /docs routes were registered before this catch-all static mount.
app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="static")
