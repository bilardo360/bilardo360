"""HTTP MVP for the Acompanar agent.

Use this locally for a demo UI (including a v0-generated frontend) while the
same domain logic is exposed through Fetch.ai/ASI:One in agent.py. API keys
remain server-side in .env and are never sent to browser code.
"""

from __future__ import annotations

import logging
from collections import defaultdict, deque
import time
from typing import Literal

from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agent import generate_turn
from core.config import get_settings
from core.dialog.policy import limited_turn
from core.dialog.state import TramiteState, merge_turn
from core.intent.taxonomy import Intencion
from core.rag.service import retrieve
from core.safety.emergency import EMERGENCY_MESSAGE, is_emergency
from core.safety.guardrails import possible_injection, safe_post_response
from core.safety.redact import redact
from core.runtime import get_runtime
from domain import classify_text
from luxor_sandbox import LuxorUnavailable, create_packet_in_sandbox, is_packet_request

app = FastAPI(title="Acompanar Agent API", version="0.1.0")
logger = logging.getLogger("acompanar.feedback")
REQUESTS_BY_IP: dict[str, deque[float]] = defaultdict(deque)

# Local development only. In production, replace this with the exact v0 domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class Turn(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[Turn] = Field(default_factory=list, max_length=10)
    estado_tramite: TramiteState = Field(default_factory=TramiteState)


class ChatResponse(BaseModel):
    reply: str
    provider: str
    model: str | None
    action: Literal["chat", "luxor_packet"]
    sandbox_session_id: str | None = None
    mode: Literal["ia", "limitado"]
    intencion: Intencion | None = None
    faltantes: list[str] = Field(default_factory=list)
    pregunta_seguimiento: str | None = None
    chips: list[str] = Field(default_factory=list)
    estado_tramite: TramiteState | None = None
    fuentes: list[dict] = Field(default_factory=list)


class FeedbackRequest(BaseModel):
    """No free text: feedback stays anonymous and cannot carry health data."""

    rating: Literal[1, 2, 3, 4, 5]
    area: Literal["claridad", "velocidad", "tramite_faltante", "dificultad", "otro"]


@app.get("/healthz")
def healthz(
    deep: bool = Query(default=False),
    authorization: str | None = Header(default=None),
):
    settings = get_settings()
    if deep and authorization != f"Bearer {settings.healthz_token}":
        raise HTTPException(status_code=401, detail="deep health requires authorization")
    report = get_runtime().health(force=deep)
    if settings.llm_require_real and report["status"] == "degraded":
        return JSONResponse(status_code=503, content=report)
    return report


def check_rate_limit(request: Request) -> None:
    """Small per-instance limiter; production-wide limiting is future work."""
    now = time.monotonic()
    ip = request.client.host if request.client else "unknown"
    recent = REQUESTS_BY_IP[ip]
    while recent and recent[0] <= now - 60:
        recent.popleft()
    if len(recent) >= get_settings().rate_limit_per_minute:
        raise HTTPException(
            status_code=429,
            detail="Estoy atendiendo muchas consultas juntas. Probá de nuevo en un minuto.",
        )
    recent.append(now)


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest, http_request: Request):
    """Answer a guidance turn or run the explicit Luxor packet action."""
    check_rate_limit(http_request)
    message = redact(request.message)
    safe_history = [
        {"role": turn.role, "text": redact(turn.text)}
        for turn in request.history[-5:]
    ]
    if is_emergency(message):
        return ChatResponse(
            reply=EMERGENCY_MESSAGE,
            provider="rules",
            model=None,
            action="chat",
            mode="limitado",
            intencion=Intencion.EMERGENCIA_MEDICA,
            estado_tramite=request.estado_tramite,
        )

    if is_packet_request(message):
        category = classify_text(message)
        try:
            session_id, packet = create_packet_in_sandbox(message, category)
        except LuxorUnavailable as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except Exception:
            raise HTTPException(
                status_code=502,
                detail=(
                    "No se pudo preparar el paquete en la computadora aislada. "
                    "No se envio ningun tramite."
                ),
            )
        return ChatResponse(
            reply=packet,
            provider=get_runtime().health()["ai"]["active_provider"],
            model=get_runtime().health()["ai"]["active_model"],
            action="luxor_packet",
            sandbox_session_id=session_id,
            mode="ia",
        )

    fragments = retrieve(message + " " + request.estado_tramite.resumen)
    sources = [
        {
            "id": item["id"],
            "titulo": item["title"],
            "url": item["source_url"],
            "fecha_verificacion": item["fecha_verificacion"],
            "verificado": item["verificado"],
        }
        for item in fragments
    ]
    context = "\n\n".join(
        f"[{item['id']}] {item['text'][:800]}" for item in fragments
    )
    reply, provider, model, mode = generate_turn(safe_history, message, context)
    if mode == "limitado":
        turn = limited_turn(
            message,
            request.estado_tramite.intencion,
            request.estado_tramite.obra_social,
            request.estado_tramite.datos,
        )
        reply = turn.respuesta
        if turn.pregunta_seguimiento:
            reply += " " + turn.pregunta_seguimiento
        return ChatResponse(
            reply=reply,
            provider=provider,
            model=model,
            action="chat",
            mode=mode,
            intencion=turn.intencion,
            faltantes=turn.faltantes,
            pregunta_seguimiento=turn.pregunta_seguimiento,
            chips=turn.chips,
            estado_tramite=merge_turn(request.estado_tramite, turn),
            fuentes=sources,
        )
    reply, blocked = safe_post_response(reply)
    if blocked:
        mode = "limitado"
    return ChatResponse(
        reply=reply,
        provider=provider,
        model=model,
        action="chat",
        mode=mode,
        fuentes=sources,
    )


@app.post("/api/feedback", status_code=202)
def feedback(request: FeedbackRequest):
    """Record anonymous aggregate feedback in Vercel logs for the MVP."""
    logger.info("anonymous_feedback rating=%s area=%s", request.rating, request.area)
    return {"ok": True, "message": "Gracias por ayudarnos a mejorarlo."}
