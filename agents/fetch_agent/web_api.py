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

from core.config import get_settings
from core.dialog.state import TramiteState
from core.intent.taxonomy import Intencion
from core.safety.emergency import EMERGENCY_MESSAGE, is_emergency
from core.safety.redact import redact
from core.safety.scam import is_possible_scam, is_scam_reply, scam_follow_up, scam_reply
from core.turn import run_turn
from core.runtime import get_runtime
from core.vision.document import (
    TIPOS,
    ImagenInvalida,
    VisionUnavailable,
    chat_message,
    get_vision_runtime,
    parse_image,
)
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
    enlaces: list[dict] = Field(default_factory=list)


class DocumentoRequest(BaseModel):
    """Una foto ya achicada en el navegador, como data URL. No se guarda."""

    imagen: str = Field(min_length=32, max_length=4_200_000)


class DocumentoResponse(BaseModel):
    legible: bool
    tipo: str
    tipo_texto: str
    que_dice: str | None = None
    mensaje: str | None = None
    provider: str
    model: str | None = None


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


@app.get("/api/config")
def public_config():
    """Only client-safe feature flags; secrets never leave the server."""
    settings = get_settings()
    return {
        "asr_mode": settings.asr_mode,
        "asr_browser_model": settings.asr_browser_model,
        "asr_browser_revision": settings.asr_browser_revision,
        "vision": settings.vision_enabled,
    }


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

    # Estafas: se mira el texto ORIGINAL, porque redact() borra la palabra
    # "clave". Nada de esto se guarda ni se manda a un proveedor de IA.
    last_assistant = next(
        (turn.text for turn in reversed(request.history) if turn.role == "assistant"),
        "",
    )
    follow_up = scam_follow_up(request.message) if is_scam_reply(last_assistant) else None
    if follow_up or is_possible_scam(request.message):
        reply, chips = follow_up or scam_reply(request.message)
        return ChatResponse(
            reply=reply,
            provider="rules",
            model=None,
            action="chat",
            mode="limitado",
            intencion=Intencion.POSIBLE_ESTAFA,
            chips=chips,
            estado_tramite=request.estado_tramite,
        )

    if is_packet_request(message):
        if not get_settings().enable_luxor:
            raise HTTPException(
                status_code=503,
                detail=(
                    "La computadora aislada todavía no está habilitada. "
                    "Podés seguir con la orientación general."
                ),
            )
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

    turn, next_state, provider, model, mode, fragments, action_links = run_turn(
        message,
        request.estado_tramite,
        safe_history,
    )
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
        estado_tramite=next_state,
        fuentes=sources,
        enlaces=action_links,
    )


@app.post("/api/documento", response_model=DocumentoResponse)
def documento(request: DocumentoRequest, http_request: Request):
    """Leer la foto de un papel. La persona confirma el texto antes del chat."""
    check_rate_limit(http_request)
    settings = get_settings()
    if not settings.vision_enabled:
        raise HTTPException(
            status_code=503,
            detail="Todavía no puedo leer fotos. Contame con tus palabras qué dice el papel.",
        )
    try:
        mime, raw = parse_image(request.imagen, settings.vision_max_bytes)
    except ImagenInvalida:
        raise HTTPException(
            status_code=422,
            detail="No pude abrir esa imagen. Probá con otra foto del papel.",
        )
    try:
        doc, provider, model = get_vision_runtime().read(mime, raw)
    except VisionUnavailable:
        raise HTTPException(
            status_code=502,
            detail="No pude leer la foto recién. Probá de nuevo o contame qué dice el papel.",
        )
    return DocumentoResponse(
        legible=doc.legible,
        tipo=doc.tipo,
        tipo_texto=TIPOS[doc.tipo],
        que_dice=doc.que_dice or None,
        mensaje=chat_message(doc) if doc.legible else None,
        provider=provider,
        model=model,
    )


@app.post("/api/feedback", status_code=202)
def feedback(request: FeedbackRequest):
    """Record anonymous aggregate feedback in Vercel logs for the MVP."""
    logger.info("anonymous_feedback rating=%s area=%s", request.rating, request.area)
    return {"ok": True, "message": "Gracias por ayudarnos a mejorarlo."}
