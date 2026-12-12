"""Shared OpenAI-compatible provider implementation (§1.1 and §1.2)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

from openai import OpenAI


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def error_reason(error: Exception) -> str:
    """Map provider errors to safe, stable health reasons."""
    status = getattr(error, "status_code", None)
    if status == 401:
        return "invalid_key"
    if status == 402:
        return "no_credit"
    if status == 404:
        return "unknown_model"
    if status in (408, 504):
        return "timeout"
    return "provider_error"


@dataclass
class ProviderReport:
    provider: str
    model: str | None
    state: str
    reason: str | None
    checked_at: datetime
    degraded_until: datetime | None = None

    def public_dict(self) -> dict[str, Any]:
        return {
            "provider": self.provider,
            "model": self.model,
            "state": self.state,
            "reason": self.reason,
        }


class OpenAICompatibleProvider:
    """Nebius/OpenAI share this implementation; only settings differ."""

    def __init__(
        self,
        name: str,
        api_key: str | None,
        base_url: str | None,
        model: str | None,
        timeout_s: int,
    ) -> None:
        self.name = name
        self.api_key = api_key
        self.base_url = base_url
        self.model = model
        self.timeout_s = timeout_s
        self._report: ProviderReport | None = None

    def report(self, force: bool = False) -> ProviderReport:
        now = utc_now()
        if not self.api_key:
            return self._set("disabled", "missing_key", now)
        if not self.model:
            return self._set("disabled", "missing_model", now)
        if (
            not force
            and self._report
            and self._report.checked_at + timedelta(minutes=5) > now
        ):
            return self._report
        try:
            client = self._client()
            models = client.models.list()
            model_ids = {item.id for item in models.data}
            if self.model not in model_ids:
                return self._set("degraded", "unknown_model", now)
            return self._set("ok", None, now)
        except Exception as error:
            return self._set("degraded", error_reason(error), now)

    def complete(self, messages: list[dict], max_tokens: int = 700) -> str:
        if not self.model:
            raise RuntimeError("missing_model")
        # OpenAI reasoning models use max_completion_tokens and may reject
        # sampling controls. Other OpenAI-compatible endpoints retain the
        # conservative sampling configuration.
        options = (
            {"max_completion_tokens": max_tokens}
            if self.name == "openai"
            else {"temperature": 0.3, "max_tokens": max_tokens}
        )
        result = self._client().chat.completions.create(
            model=self.model,
            messages=messages,
            **options,
        )
        content = (result.choices[0].message.content or "").strip()
        if not content:
            raise RuntimeError("provider_empty_response")
        self._set("ok", None, utc_now())
        return content

    def degrade(self, error: Exception) -> ProviderReport:
        now = utc_now()
        report = self._set("degraded", error_reason(error), now)
        report.degraded_until = now + timedelta(seconds=60)
        return report

    def _client(self) -> OpenAI:
        return OpenAI(
            api_key=self.api_key,
            base_url=self.base_url,
            timeout=self.timeout_s,
            max_retries=0,
        )

    def _set(self, state: str, reason: str | None, checked_at: datetime) -> ProviderReport:
        self._report = ProviderReport(
            provider=self.name,
            model=self.model,
            state=state,
            reason=reason,
            checked_at=checked_at,
        )
        return self._report
