"""Mask sensitive identifiers before provider calls or logging (§5)."""

from __future__ import annotations

import re


PATTERNS = (
    (re.compile(r"\b\d{2}[- ]?\d{8}[- ]?\d\b"), "[CUIL oculto]"),
    (re.compile(r"\b\d{7,8}\b"), "[DNI oculto]"),
    (re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b"), "[email oculto]"),
    (re.compile(r"\b(?:\+?54\s?)?(?:9\s?)?(?:\d{2,4}[- ]?)?\d{6,8}\b"), "[teléfono oculto]"),
    (
        re.compile(r"(?i)\b(clave|contraseña|password|pin)\s*(?:es|:)?\s*\S+"),
        "[clave ocultada]",
    ),
    (
        re.compile(r"(?i)\b(n[uú]mero de afiliad[oa]|afiliad[oa])\s*(?:es|:|n[°º])?\s*\d+"),
        "[número de afiliación oculto]",
    ),
)


def redact(text: str) -> str:
    result = text
    for pattern, replacement in PATTERNS:
        result = pattern.sub(replacement, result)
    return result
