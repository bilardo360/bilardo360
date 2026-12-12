"""Detección determinista de posibles estafas a personas mayores.

Corre ANTES del LLM y sobre el texto original (antes de enmascarar claves),
igual que la detección de emergencias. No guarda ni envía nada: solo decide
si Bilardo tiene que avisar "esto parece una estafa".

Patrón típico: alguien se presenta como PAMI, ANSES, la obra social o el
banco, ofrece un beneficio o amenaza con una baja, y pide una clave, un código
o que la persona vaya al cajero o transfiera plata.
"""

from __future__ import annotations

from .emergency import normalize

# Lo que nunca te piden por teléfono, mensaje o mail.
DATO_SENSIBLE = (
    "clave", "contrasena", "password", " pin ", "cbu", "cvu",
    "numero de tarjeta", "datos de la tarjeta", "datos de mi tarjeta",
    "home banking", "homebanking", "foto del dni", "foto de mi dni",
    "foto de tu dni", "selfie",
)
# Datos ambiguos (la receta electrónica también tiene un "código"):
# solo cuentan si además hay un contacto sospechoso o un gancho.
DATO_AMBIGUO = ("codigo", "token", "alias")
# Por dónde llegó o quién dice ser.
CONTACTO = (
    "me llamaron", "me llamo", "llamaron", "me llama", "llamada", "por telefono",
    "me escribieron", "me escribio", "mensaje", "whatsapp", "wsp", "sms",
    "mail", "correo", "un senor", "una senora", "dijo que era", "dicen que son",
    "dice que es", "se presento",
)
# Alguien pidiendo el dato.
PEDIDO = (
    "me pidieron", "me pidio", "me piden", "me pide", "pidiendo",
    "que les de", "que le de", "que les pase", "que le pase",
    "que les diga", "que le diga", "que les lea", "que le lea", "dictarle",
)
# El gancho o la acción que buscan.
GANCHO = (
    "bono", "beneficio", "aumento", "premio", "sorteo", "regalo",
    "actualizar mis datos", "actualizar los datos", "actualizar datos",
    "dar de baja", "darme de baja", "me dan de baja", "suspender",
    "turno para la vacuna", "validar", "verificar mi cuenta",
    "cajero", "transfer", "deposit", "prestamo", "credito",
    "codigo qr", "un link", "el link", "un enlace", "descargar una app",
    "instalar una aplicacion", "anydesk", "teamviewer",
)
# Ganchos que casi nunca son legítimos si llegan por teléfono o mensaje.
GANCHO_FUERTE = (
    "bono", "premio", "sorteo", "regalo", "prestamo", "codigo qr",
    "un link", "el link", "un enlace",
)
# Acciones de alto riesgo: alcanzan con el contacto o con un pedido.
ACCION_FUERTE = (
    "ir al cajero", "vaya al cajero", "fuera al cajero", "en el cajero",
    "que transfiera", "transferirles", "transferirle", "depositarles",
    "anydesk", "teamviewer", "instalar una aplicacion",
)
# Pregunta explícita, aunque todavía no cuente los detalles.
PREGUNTA = (
    "es una estafa", "es estafa", "me quieren estafar", "me estan estafando",
    "cuento del tio", "sera una estafa", "puede ser una estafa", "es un cuento",
)

ALERTA = (
    "Cuidado: esto tiene todas las señales de una estafa.\n\n"
    "PAMI, ANSES, tu obra social y los bancos nunca te piden claves, códigos "
    "ni que vayas al cajero por teléfono, WhatsApp o mail.\n\n"
    "1. Cortá y no des ningún dato.\n"
    "2. Si ya diste una clave o un código, llamá ya a tu banco al número que "
    "figura atrás de tu tarjeta para bloquearla.\n"
    "3. Contáselo a alguien de confianza.\n"
    "4. Podés hacer la denuncia en una comisaría o en la fiscalía."
)
PREGUNTA_GENERAL = (
    "Te ayudo a darte cuenta. Una regla que sirve siempre: PAMI, ANSES, tu obra "
    "social y los bancos nunca te piden claves, códigos ni que vayas al cajero "
    "por teléfono, WhatsApp o mail. Si te pidieron eso, es una estafa.\n\n"
    "¿Qué te dijeron o qué te pidieron?"
)
CHIPS_ALERTA = ["Ya di un dato", "No di nada", "Quiero hacer la denuncia"]

# Respuestas fijas para los botones de la alerta: no dependen de la IA.
SEGUIMIENTOS = {
    "ya di un dato": (
        "Todavía se puede frenar. Hacé esto ahora:\n\n"
        "1. Llamá a tu banco al número que está atrás de tu tarjeta y pedí "
        "bloquear la tarjeta y la clave.\n"
        "2. Si diste la clave de una app o de una página, cambiala apenas puedas, "
        "o pedile a alguien de confianza que te ayude.\n"
        "3. Si te piden más datos, no contestes más mensajes de ese número.\n"
        "4. Después hacé la denuncia: te sirve si hay que reclamar plata.",
        ["Quiero hacer la denuncia"],
    ),
    "no di nada": (
        "Muy bien, hiciste lo correcto. Bloqueá ese número y no respondas si "
        "vuelven a llamar o escribir. Si tenés dudas sobre un trámite de verdad, "
        "llamá vos a tu obra social al número oficial de tu credencial.",
        [],
    ),
    "quiero hacer la denuncia": (
        "Podés hacer la denuncia en cualquier comisaría o en una fiscalía. "
        "Llevá tu DNI y, si podés, anotá antes el número que te llamó, la hora y "
        "lo que te pidieron. Si dijeron que eran de PAMI, también podés avisar "
        "al 138; si dijeron que eran de ANSES, al 130.",
        [],
    ),
}
CHIPS_PREGUNTA = [
    "Me pidieron una clave",
    "Me ofrecieron un bono por teléfono",
    "Me pidieron ir al cajero",
]


def _hay(texto: str, palabras: tuple[str, ...]) -> bool:
    return any(palabra in texto for palabra in palabras)


def scam_kind(text: str) -> str | None:
    """Devuelve "alerta", "pregunta" o None."""
    t = " " + normalize(text).replace("codigo postal", "") + " "
    contacto = _hay(t, CONTACTO)
    gancho = _hay(t, GANCHO)
    if _hay(t, DATO_SENSIBLE) and (contacto or gancho or _hay(t, PEDIDO)):
        return "alerta"
    if _hay(t, DATO_AMBIGUO) and (contacto or gancho):
        return "alerta"
    if (contacto or _hay(t, PEDIDO)) and _hay(t, ACCION_FUERTE):
        return "alerta"
    if contacto and _hay(t, GANCHO_FUERTE):
        return "alerta"
    if _hay(t, PREGUNTA):
        return "pregunta"
    return None


def is_possible_scam(text: str) -> bool:
    return scam_kind(text) is not None


def is_scam_reply(text: str) -> bool:
    """True si el texto es una respuesta anti-estafa que dio Bilardo."""
    replies = {ALERTA, PREGUNTA_GENERAL, *(item[0] for item in SEGUIMIENTOS.values())}
    return (text or "").strip() in replies


def scam_follow_up(text: str) -> tuple[str, list[str]] | None:
    """Respuesta fija si la persona tocó uno de los botones de la alerta."""
    found = SEGUIMIENTOS.get(normalize(text).strip(" .!"))
    return (found[0], list(found[1])) if found else None


def scam_reply(text: str) -> tuple[str, list[str]]:
    if scam_kind(text) == "alerta":
        return ALERTA, list(CHIPS_ALERTA)
    return PREGUNTA_GENERAL, list(CHIPS_PREGUNTA)
