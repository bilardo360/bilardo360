"""Central, environment-only configuration for Bilardo360 (§1.1)."""

from __future__ import annotations

from functools import lru_cache
import os
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SUPPORTED_PROVIDERS = ("nebius", "openai", "rules")
LOCAL_ENV_FILES: tuple[Path, ...] = (
    ()
    if os.getenv("VERCEL")
    else (
        PROJECT_ROOT / ".env",
        PROJECT_ROOT / "agents" / "fetch_agent" / ".env",
    )
)


class Settings(BaseSettings):
    """All runtime settings. Models and credentials never have code defaults."""

    model_config = SettingsConfigDict(
        env_file=LOCAL_ENV_FILES,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    llm_chain: str = "rules"
    nebius_api_key: str | None = None
    nebius_base_url: str | None = None
    nebius_model: str | None = None
    openai_api_key: str | None = None
    openai_base_url: str | None = None
    openai_model: str | None = None
    llm_timeout_s: int = 20
    llm_total_budget_s: int = 45
    llm_require_real: bool = False
    healthz_token: str | None = None
    rate_limit_per_minute: int = 20
    enable_uagents: bool = False
    enable_luxor: bool = False
    agent_name: str = "bilardo360"
    agent_seed: str | None = None
    agent_port: int = 8000
    asr_mode: str = "off"
    asr_browser_model: str | None = None
    asr_browser_revision: str | None = None
    # Leer fotos de papeles: apagado si VISION_CHAIN está vacío.
    vision_chain: str = ""
    nebius_vision_model: str | None = None
    openai_vision_model: str | None = None
    vision_max_bytes: int = 3_000_000

    @field_validator("asr_mode")
    @classmethod
    def validate_asr_mode(cls, value: str) -> str:
        if value not in {"off", "browser", "server"}:
            raise ValueError("ASR_MODE must be off, browser or server")
        return value

    @field_validator("llm_chain")
    @classmethod
    def validate_chain(cls, value: str) -> str:
        items = [item.strip().lower() for item in value.split(",") if item.strip()]
        if not items:
            raise ValueError("LLM_CHAIN must contain at least one provider")
        unknown = set(items) - set(SUPPORTED_PROVIDERS)
        if unknown:
            raise ValueError(f"Unsupported providers in LLM_CHAIN: {sorted(unknown)}")
        if items[-1] != "rules":
            items.append("rules")
        return ",".join(dict.fromkeys(items))

    @field_validator("vision_chain")
    @classmethod
    def validate_vision_chain(cls, value: str) -> str:
        items = [item.strip().lower() for item in value.split(",") if item.strip()]
        unknown = set(items) - {"nebius", "openai"}
        if unknown:
            raise ValueError(f"Unsupported providers in VISION_CHAIN: {sorted(unknown)}")
        return ",".join(dict.fromkeys(items))

    @property
    def chain(self) -> tuple[str, ...]:
        return tuple(self.llm_chain.split(","))

    @property
    def vision(self) -> tuple[str, ...]:
        return tuple(item for item in self.vision_chain.split(",") if item)

    @property
    def vision_enabled(self) -> bool:
        models = {"nebius": self.nebius_vision_model, "openai": self.openai_vision_model}
        return any(models.get(name) for name in self.vision)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
