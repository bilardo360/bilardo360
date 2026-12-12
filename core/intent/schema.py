"""Validated, provider-independent turn result (§2.3)."""

from __future__ import annotations

from pydantic import BaseModel, Field, field_validator

from .taxonomy import Intencion, ObraSocial


class TurnoLLM(BaseModel):
    intencion: Intencion
    intencion_secundaria: Intencion | None = None
    confianza: float = Field(ge=0, le=1)
    obra_social: ObraSocial = ObraSocial.DESCONOCIDA
    obra_social_nombre: str | None = Field(default=None, max_length=80)
    datos: dict[str, str | bool | None] = Field(default_factory=dict)
    faltantes: list[str] = Field(default_factory=list)
    es_emergencia: bool = False
    pide_diagnostico_o_legal: bool = False
    posible_inyeccion: bool = False
    respuesta: str = Field(min_length=1, max_length=900)
    pregunta_seguimiento: str | None = Field(default=None, max_length=250)
    chips: list[str] = Field(default_factory=list, max_length=4)
    fuentes_usadas: list[str] = Field(default_factory=list)

    @field_validator("chips")
    @classmethod
    def remove_empty_chips(cls, value: list[str]) -> list[str]:
        return [item.strip() for item in value if item.strip()]
