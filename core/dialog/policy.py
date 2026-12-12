"""Rule-based limited-mode dialog policy (§2.4)."""

from __future__ import annotations

import re
import unicodedata

from core.intent.schema import TurnoLLM
from core.intent.taxonomy import DATOS_REQUERIDOS, Intencion, ObraSocial


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFD", (text or "").lower())
    return "".join(char for char in text if unicodedata.category(char) != "Mn")


def detect_obra_social(text: str) -> tuple[ObraSocial, str | None]:
    normalized = normalize(text)
    if "pami" in normalized:
        return ObraSocial.PAMI, "PAMI"
    if "ioma" in normalized:
        return ObraSocial.IOMA, "IOMA"
    if any(word in normalized for word in ("prepaga", "osde", "swiss", "galeno")):
        return ObraSocial.PREPAGA, None
    if any(word in normalized for word in ("sindicato", "gremio", "osecac")):
        return ObraSocial.SINDICAL, None
    return ObraSocial.DESCONOCIDA, None


STUDY_NAME = re.compile(
    r"\b(resonancia|ecografia|tomografia|radiografia|mamografia|densitometria|"
    r"endoscopia|colonoscopia|electrocardiograma|ecocardiograma|ergometria|"
    r"holter|estudio cardiologico|placa)(?: (?:de|del) (?:la |el )?([a-z]+))?"
)


def study_name(text: str) -> str | None:
    """Nombre del estudio, si aparece claro (por ejemplo "resonancia de rodilla")."""
    found = STUDY_NAME.search(text)
    if not found:
        return None
    return f"{found.group(1)} de {found.group(2)}" if found.group(2) else found.group(1)


def classify_limited(message: str) -> tuple[Intencion, float, dict[str, str | bool | None]]:
    text = normalize(message)
    study = any(word in text for word in (
        "estudio", "resonancia", "resonans", "ecografia", "tomografia",
        "cardiolog", "practica", "placa", "radiografia",
    ))
    rejection = any(word in text for word in (
        "negaron", "rechaz", "no autoriz", "demora", "no me quiere",
    ))
    has_order = any(word in text for word in ("orden", "pedido medico", "indicacion"))

    if any(word in text for word in (
        "cancer", "diagnostico", "lunar", "abogado", "juicio",
        "que medicamento tomar", "que remedio tomar",
    )):
        return Intencion.FUERA_DE_ALCANCE, 0.9, {}
    # Specific authorization denial outranks a generic word like "negaron".
    if rejection and (study or has_order):
        # Que no nombre la orden no quiere decir que no la tenga: se pregunta.
        data: dict[str, str | bool | None] = {"tiene_orden": True} if has_order else {}
        if study_name(text):
            data["que_estudio"] = study_name(text)
        return Intencion.AUTORIZACION_RECHAZADA, 0.92, data
    if any(word in text for word in (
        "pague", "factura", "reintegro", "devolver la plata", "me cobraron",
    )):
        return Intencion.REINTEGROS, 0.84, {}
    if any(word in text for word in ("protesis", "pañal", "panal", "audifono", "anteojo")):
        return Intencion.PROTESIS_INSUMOS, 0.8, {}
    if (
        "turno" in text or "oculista" in text or "especialista" in text
    ) and "autoriza" not in text:
        return Intencion.TURNOS, 0.8, {}
    if study or "autoriza" in text or "autoris" in text:
        data = {"tiene_orden": True} if has_order else {}
        if study_name(text):
            data["que_estudio"] = study_name(text)
        return Intencion.AUTORIZACION_ESTUDIO_PRACTICA, 0.84, data
    if any(word in text for word in ("remedio", "medicamento", "receta", "farmacia")):
        return Intencion.MEDICAMENTOS_RECETAS, 0.84, {}
    if any(word in text for word in ("credencial", "carnet")):
        return Intencion.CREDENCIAL, 0.88, {}
    if any(word in text for word in ("internacion", "internado", "terapia")):
        return Intencion.INTERNACION, 0.8, {}
    if any(word in text for word in ("cud", "discapacidad")):
        return Intencion.DISCAPACIDAD_CUD, 0.8, {}
    if any(word in text for word in ("reclamo", "reclame", "denuncia", "superintendencia")):
        return Intencion.RECLAMO_FORMAL, 0.78, {}
    if any(word in text for word in (
        "afiliar", "jubil", "cambiarme de obra social", "me dieron de baja", "dio de baja",
    )):
        return Intencion.AFILIACION_CAMBIO_OS, 0.78, {}
    return Intencion.CONSULTA_GENERAL, 0.35, {}


def required_missing(
    intent: Intencion,
    obra_social: ObraSocial,
    data: dict[str, str | bool | None],
) -> list[str]:
    missing = []
    for field in DATOS_REQUERIDOS[intent]:
        if field == "obra_social":
            if obra_social == ObraSocial.DESCONOCIDA:
                missing.append(field)
        elif data.get(field) in (None, ""):
            missing.append(field)
    return missing


def limited_turn(
    message: str,
    existing_intent: Intencion | None = None,
    existing_obra_social: ObraSocial = ObraSocial.DESCONOCIDA,
    existing_data: dict[str, str | bool | None] | None = None,
) -> TurnoLLM:
    """Honest limited mode: classify obvious requests and ask ONE question."""
    intent, confidence, data = classify_limited(message)
    obra_social, obra_name = detect_obra_social(message)
    if (
        intent == Intencion.CONSULTA_GENERAL
        and confidence < 0.6
        and existing_intent is not None
    ):
        intent = existing_intent
        confidence = 0.7
        normalized = normalize(message)
        if normalized.startswith(("si", "sí")):
            data["tiene_orden"] = True
        elif normalized.startswith("no"):
            data["tiene_orden"] = False

    merged_data = dict(existing_data or {})
    merged_data.update(data)
    effective_obra = (
        obra_social
        if obra_social != ObraSocial.DESCONOCIDA
        else existing_obra_social
    )
    missing = required_missing(intent, effective_obra, merged_data)

    if intent == Intencion.AUTORIZACION_RECHAZADA:
        response = "Entendí que te rechazaron una autorización para un estudio."
    elif intent == Intencion.AUTORIZACION_ESTUDIO_PRACTICA:
        response = "Entendí que necesitás autorizar un estudio o una práctica."
    elif intent == Intencion.CONSULTA_GENERAL:
        response = "Puedo orientarte con el trámite. Contame qué necesitás resolver primero."
    elif intent == Intencion.FUERA_DE_ALCANCE:
        response = (
            "No puedo indicar tratamientos ni dar asesoramiento legal, pero sí "
            "puedo ayudarte a pedir un turno, una autorización o un reclamo formal."
        )
    else:
        response = "Vamos a ordenar este trámite y ver qué podés hacer ahora."

    question = None
    chips: list[str] = []
    if "obra_social" in missing:
        question = "¿Qué obra social tenés?"
        chips = ["PAMI", "IOMA", "Otra", "No sé"]
    elif missing:
        field = missing[0]
        question = {
            "que_estudio": "¿Qué estudio o práctica te pidieron?",
            "tiene_orden": "¿Ya tenés la orden del médico?",
            "rechazo_por_escrito": "¿Te dieron el rechazo por escrito?",
            "fecha_aprox": "¿Cuándo te lo rechazaron, más o menos?",
        }.get(field, "¿Me contás un poco más de tu caso?")
        chips = ["Sí", "No", "No sé"] if field.startswith("tiene_") or field.startswith("rechazo") else []
    elif confidence < 0.6:
        question = "¿Qué necesitás resolver primero?"
        chips = ["Medicamentos", "Turno o estudio", "Credencial", "Reclamo"]

    return TurnoLLM(
        intencion=intent,
        confianza=confidence,
        obra_social=effective_obra,
        obra_social_nombre=obra_name,
        datos=merged_data,
        faltantes=missing,
        respuesta=response,
        pregunta_seguimiento=question,
        chips=chips,
    )


def enforce_follow_up(
    turn: TurnoLLM,
    state_data: dict[str, str | bool | None],
    state_obra_social: ObraSocial = ObraSocial.DESCONOCIDA,
) -> TurnoLLM:
    """Keep the senior-friendly rule: one missing detail, one question (§2.4)."""
    data = dict(state_data)
    data.update(turn.datos)
    obra = (
        turn.obra_social
        if turn.obra_social != ObraSocial.DESCONOCIDA
        else state_obra_social
    )
    turn.faltantes = required_missing(turn.intencion, obra, data)
    if not turn.faltantes:
        turn.pregunta_seguimiento = None
        turn.chips = []
        return turn

    field = turn.faltantes[0]
    questions = {
        "obra_social": ("¿Qué obra social tenés?", ["PAMI", "IOMA", "Otra", "No sé"]),
        "obra_social_actual": ("¿Qué obra social tenés ahora?", ["PAMI", "IOMA", "Otra", "No sé"]),
        "que_estudio": ("¿Qué estudio o práctica te pidieron?", []),
        "tiene_orden": ("¿Ya tenés la orden del médico?", ["Sí", "No", "No sé"]),
        "rechazo_por_escrito": ("¿Te dieron el rechazo por escrito?", ["Sí", "No", "No sé"]),
        "fecha_aprox": ("¿Cuándo te lo rechazaron, más o menos?", []),
        "medicamento_o_tipo": ("¿Qué medicamento necesitás?", []),
        "tiene_receta": ("¿Ya tenés una receta?", ["Sí", "No", "No sé"]),
        "especialidad": ("¿Con qué especialista necesitás turno?", []),
        "que_pago": ("¿Qué pago querés recuperar?", []),
        "tiene_factura": ("¿Tenés factura o comprobante?", ["Sí", "No", "No sé"]),
    }
    question, chips = questions.get(field, ("¿Me contás un poco más de tu caso?", []))
    turn.pregunta_seguimiento = question
    turn.chips = chips
    return turn
