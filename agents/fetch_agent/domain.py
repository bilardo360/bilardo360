"""Domain logic for the Acompanar consultant agent.

Pure-stdlib, deterministic helpers: intent classification, generic
document checklists per tramite type, and an offline demo response.
This module is intentionally free of network and framework imports so
it can be unit-tested anywhere (locally, in CI, or on Luxor runners).
"""

from __future__ import annotations

CATEGORIES = ("medicamentos", "autorizacion", "credencial", "reclamo", "orientacion")

CATEGORY_LABELS = {
    "medicamentos": "medicamentos",
    "autorizacion": "autorización o turno",
    "credencial": "credencial o afiliación",
    "reclamo": "reintegro o reclamo",
    "orientacion": "orientación general",
}

PROVIDER_ORDER = ("nebius", "openai", "asi-cloud")

_PROVIDER_ALIASES = {
    "nebius": "nebius",
    "token-factory": "nebius",
    "token_factory": "nebius",
    "openai": "openai",
    "asi": "asi-cloud",
    "asi-cloud": "asi-cloud",
    "asicloud": "asi-cloud",
}


def select_provider(preferred, available) -> str:
    """Choose the LLM provider for the agent.

    ``available`` is the set of provider names whose API key is configured.
    ``preferred`` comes from LLM_PROVIDER: empty/"auto" picks Nebius first
    (challenge stack), then OpenAI, then ASI Cloud. An explicit provider
    is honored only when its key exists; otherwise falls back to offline.
    """
    available = set(available or ())
    pref = str(preferred or "").strip().lower()
    if pref in ("", "auto"):
        for name in PROVIDER_ORDER:
            if name in available:
                return name
        return "offline"
    resolved = _PROVIDER_ALIASES.get(pref, pref)
    return resolved if resolved in available else "offline"


_KEYWORDS = {
    "reclamo": (
        "reintegro", "reclamo", "me negaron", "negaron", "rechaz", "me cobraron",
        "pagué", "pague", "devolución", "devolucion",
    ),
    "credencial": (
        "credencial", "carnet", "afiliación", "afiliacion", "constancia",
        "perdí", "perdi", "se me rompió", "nunca la tuve",
    ),
    "medicamentos": (
        "medicamento", "medicación", "medicacion", "receta", "farmacia",
        "crónica", "cronica", "pastilla", "remedio",
    ),
    "autorizacion": (
        "turno", "estudio", "autorizaci", "práctica", "practica", "especialista",
        "análisis", "analisis", "ecograf", "derivación", "derivacion",
    ),
}

CHECKLISTS = {
    "medicamentos": [
        "DNI de la persona afiliada",
        "Credencial de la obra social o número de afiliado/a",
        "Receta vigente firmada por el médico",
        "Resumen o indicación del tratamiento prolongado (para medicación crónica)",
        "Comprobante de la farmacia o de la autorización pedida, si ya la gestionaste",
    ],
    "autorizacion": [
        "DNI de la persona afiliada",
        "Credencial de la obra social o número de afiliado/a",
        "Pedido u orden del médico, firmado y con fecha",
        "Resumen de historia clínica, si te lo piden",
        "Comprobante del turno ya pedido, si lo tenés",
    ],
    "credencial": [
        "DNI de la persona afiliada",
        "Cualquier credencial o constancia anterior que tengas, aunque esté vencida",
        "Datos de afiliación y teléfono de contacto actualizados",
    ],
    "reclamo": [
        "DNI de la persona afiliada",
        "Facturas y recibos de lo pagado, claros y legibles",
        "Indicación médica o resumen que justifica el gasto",
        "Respuesta de negativa o reclamo anterior, si ya presentaste uno",
    ],
    "orientacion": [
        "DNI de la persona afiliada",
        "Todo papel o mensaje que te haya dado la obra social",
        "Pedido o receta del médico, si lo tenés",
    ],
}

NEXT_STEPS = {
    "medicamentos": (
        "Primero confirmá la receta vigente y después consultá la cobertura "
        "en la farmacia o en el canal oficial de tu obra social."
    ),
    "autorizacion": (
        "Primero conseguí la orden del médico completa y firmada; con eso "
        "se pide la autorización y recién después el turno."
    ),
    "credencial": (
        "Primero pedí la reposición o una constancia de afiliación en el canal "
        "oficial, y confirmá cuánto demora y cómo se retira."
    ),
    "reclamo": (
        "Primero armá la carpeta con facturas e indicación médica; sin "
        "comprobantes el reclamo casi no arranca."
    ),
    "orientacion": (
        "Primero confirmá en tu obra social en qué punto está tu caso, "
        "antes de empezar un papel nuevo."
    ),
}


def classify_text(text: str) -> str:
    """Return the tramite category that best matches free text (Spanish)."""
    lowered = (text or "").lower()
    for category in ("reclamo", "credencial", "medicamentos", "autorizacion"):
        if any(keyword in lowered for keyword in _KEYWORDS[category]):
            return category
    return "orientacion"


def checklist_for(category: str) -> list:
    return list(CHECKLISTS.get(category, CHECKLISTS["orientacion"]))


def offline_response(user_text: str) -> str:
    """Deterministic demo answer used when no LLM API key is configured.

    Keeps the agent testable and demonstrable without network access.
    It is guidance only: it always points to official channels and
    never asks for passwords or full identity/banking data.
    """
    category = classify_text(user_text)
    docs = "\n".join("- " + item for item in checklist_for(category))
    return (
        "Te ayudo con eso. Por lo que me contás, parece un trámite de "
        f"{CATEGORY_LABELS[category]}.\n\n"
        "Documentos que normalmente van a hacer falta (pueden variar según "
        "tu obra social y plan):\n"
        f"{docs}\n\n"
        f"Siguiente paso sugerido: {NEXT_STEPS[category]}\n\n"
        "Consejo que ahorra vueltas: pedí siempre el número de trámite, "
        "la fecha y, si te niegan algo, el motivo por escrito. "
        "Confirmá los requisitos en los canales oficiales de tu obra social "
        "(credencial, sucursal, teléfono o sitio oficial). "
        "No me compartas contraseñas ni datos bancarios.\n\n"
        "Contame: ¿cuál es tu obra social (por ejemplo PAMI, IOMA, OSDE) "
        "y ya tenés la orden o receta del médico?"
    )
