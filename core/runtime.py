"""LLM provider chain and public health state for Bilardo360 (§1)."""

from __future__ import annotations

from datetime import datetime, timezone
from functools import lru_cache
import os
from typing import Callable

from .config import Settings, get_settings
from .providers import rules
from .providers.openai_compat import OpenAICompatibleProvider, ProviderReport


class LLMRuntime:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.providers = {
            "nebius": OpenAICompatibleProvider(
                "nebius",
                settings.nebius_api_key,
                settings.nebius_base_url,
                settings.nebius_model,
                settings.llm_timeout_s,
            ),
            "openai": OpenAICompatibleProvider(
                "openai",
                settings.openai_api_key,
                settings.openai_base_url,
                settings.openai_model,
                settings.llm_timeout_s,
            ),
        }

    def health(self, force: bool = False) -> dict:
        reports: list[ProviderReport] = []
        for name in self.settings.chain:
            if name == "rules":
                reports.append(rules.report())
            else:
                reports.append(self.providers[name].report(force=force))

        active = next((item for item in reports if item.state == "ok"), rules.report())
        status = "ok" if active.provider != "rules" else "degraded"
        return {
            "status": status,
            "commit": os.getenv("VERCEL_GIT_COMMIT_SHA", "local")[:7],
            "deployed_at": os.getenv("VERCEL_DEPLOYMENT_ID", "local"),
            "ai": {
                "active_provider": active.provider,
                "active_model": active.model,
                "chain": [item.public_dict() for item in reports],
                "checked_at": datetime.now(timezone.utc).isoformat(),
            },
            "modules": {
                "uagents": "on" if self.settings.enable_uagents else "off",
                "luxor": "on" if self.settings.enable_luxor else "off",
                "asr_server": "on" if self.settings.asr_mode == "server" else "off",
            },
        }

    def complete(
        self,
        messages: list[dict[str, str]],
        rules_fallback: Callable[[], str],
    ) -> tuple[str, str, str | None, str]:
        """Return content, provider, model and mode; never fail silently."""
        for name in self.settings.chain:
            if name == "rules":
                break
            provider = self.providers[name]
            report = provider.report()
            if report.state != "ok":
                continue
            try:
                return provider.complete(messages), name, provider.model, "ia"
            except Exception as error:
                provider.degrade(error)
        return rules_fallback(), "rules", None, "limitado"


@lru_cache(maxsize=1)
def get_runtime() -> LLMRuntime:
    return LLMRuntime(get_settings())
