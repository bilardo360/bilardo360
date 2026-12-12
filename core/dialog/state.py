"""Stateless-server conversation state that travels with each request (§2.5)."""

from __future__ import annotations

from datetime import datetime, timezone

from pydantic import BaseModel, Field

from core.intent.schema import TurnoLLM
from core.intent.taxonomy import Intencion, ObraSocial


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class TramitePrevio(BaseModel):
    intencion: Intencion
    resumen: str


class TramiteState(BaseModel):
    version: int = 1
    intencion: Intencion | None = None
    obra_social: ObraSocial = ObraSocial.DESCONOCIDA
    obra_social_nombre: str | None = None
    datos: dict[str, str | bool | None] = Field(default_factory=dict)
    faltantes: list[str] = Field(default_factory=list)
    resumen: str = Field(default="", max_length=300)
    pasos_dados: list[str] = Field(default_factory=list)
    tramites_previos: list[TramitePrevio] = Field(default_factory=list, max_length=3)
    actualizado: str = Field(default_factory=now_iso)


def merge_turn(state: TramiteState, turn: TurnoLLM) -> TramiteState:
    """Merge a turn without persisting data server-side."""
    previous = list(state.tramites_previos)
    if (
        state.intencion
        and state.intencion != turn.intencion
        and turn.confianza >= 0.7
    ):
        previous.append(TramitePrevio(intencion=state.intencion, resumen=state.resumen))
        previous = previous[-3:]

    data = dict(state.datos)
    data.update({key: value for key, value in turn.datos.items() if value is not None})
    return TramiteState(
        intencion=turn.intencion,
        obra_social=turn.obra_social
        if turn.obra_social != ObraSocial.DESCONOCIDA
        else state.obra_social,
        obra_social_nombre=turn.obra_social_nombre or state.obra_social_nombre,
        datos=data,
        faltantes=turn.faltantes,
        resumen=(turn.respuesta + (" " + turn.pregunta_seguimiento if turn.pregunta_seguimiento else ""))[:300],
        pasos_dados=state.pasos_dados,
        tramites_previos=previous,
        actualizado=now_iso(),
    )
