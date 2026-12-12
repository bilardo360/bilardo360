"""Deterministic medical emergency detection. Never call an LLM first (§6)."""

from __future__ import annotations

import unicodedata


EMERGENCY_MESSAGE = (
    "Esto puede ser una urgencia. Llamá ya al 107 (emergencias médicas; "
    "en CABA es el SAME) o al 911, o andá a la guardia más cercana."
)

KEYWORDS = (
    "dolor de pecho",
    "duele mucho el pecho",
    "me duele el pecho",
    "brazo izquierdo",
    "no respira",
    "no puede respirar",
    "desmayo",
    "desmay",
    "sangrado abundante",
    "no para de sangrar",
    "cara torcida",
    "no puede hablar",
    "acv",
    "se cayo",
    "se cayó",
    "golpe en la cabeza",
)


def normalize(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", (text or "").lower())
    return "".join(char for char in decomposed if unicodedata.category(char) != "Mn")


def is_emergency(text: str) -> bool:
    normalized = normalize(text)
    return any(keyword in normalized for keyword in KEYWORDS)
