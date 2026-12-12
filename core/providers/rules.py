"""The deterministic final provider. It never fails (§1.1)."""

from __future__ import annotations

from datetime import datetime, timezone

from .openai_compat import ProviderReport


def report() -> ProviderReport:
    return ProviderReport(
        provider="rules",
        model=None,
        state="ok",
        reason=None,
        checked_at=datetime.now(timezone.utc),
    )
