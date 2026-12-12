"""Safe, optional Luxor Sandbox tool for the Acompanar Fetch agent.

The tool gives the agent a disposable Linux computer to build and validate a
generic *tramite packet*. It deliberately receives no personal identifiers,
medical history, passwords, PDFs, or account credentials. Its output is a
reviewable checklist and next-step document; the person still completes every
official action through their obra social.
"""

from __future__ import annotations

import base64
import json
import os
from textwrap import dedent

from domain import CATEGORY_LABELS, checklist_for


class LuxorUnavailable(RuntimeError):
    """Raised when the optional Luxor SDK/key has not been configured."""


def is_packet_request(text: str) -> bool:
    """Whether the user explicitly asked the agent to use its Linux computer."""
    normalized = (text or "").lower()
    triggers = (
        "preparar paquete",
        "armar paquete",
        "crear paquete",
        "generar paquete",
        "/paquete",
        "/sandbox",
    )
    return any(trigger in normalized for trigger in triggers)


def build_packet_payload(user_text: str, category: str) -> dict:
    """Build a minimal, no-PII payload sent to the sandbox."""
    return {
        "category": category,
        "category_label": CATEGORY_LABELS[category],
        "checklist": checklist_for(category),
        "requested_action": "generate_reviewable_tramite_packet",
        "privacy_notice": (
            "No incluir nombres completos, DNI, número de afiliado, recetas, "
            "contraseñas, datos bancarios ni historia clínica."
        ),
        # The exact user prose is intentionally NOT sent to Luxor. It can
        # contain sensitive data. The deterministic category is enough.
        "source": "Acompanar Fetch agent",
    }


def _sandbox_program(payload: dict) -> str:
    """Return a self-contained Python program to run inside the Linux VM."""
    encoded = base64.b64encode(
        json.dumps(payload, ensure_ascii=False).encode("utf-8")
    ).decode("ascii")
    return dedent(
        f"""\
        import base64, json
        from pathlib import Path

        payload = json.loads(base64.b64decode("{encoded}").decode("utf-8"))
        required = {{"category", "category_label", "checklist", "privacy_notice"}}
        missing = required - set(payload)
        if missing:
            raise SystemExit("Invalid packet payload: missing " + ", ".join(sorted(missing)))
        if not isinstance(payload["checklist"], list) or not payload["checklist"]:
            raise SystemExit("Invalid packet payload: checklist is empty")

        lines = [
            "# Acompañar — paquete de trámite (borrador)",
            "",
            f"**Trámite:** {{payload['category_label']}}",
            "**Estado:** preparatorio — revisar antes de presentar",
            "",
            "## Documentos a reunir",
        ]
        lines.extend(f"- [ ] {{document}}" for document in payload["checklist"])
        lines.extend([
            "",
            "## Pasos de presentación",
            "1. Confirmar requisitos y canal oficial en la credencial, sitio o sucursal de la obra social.",
            "2. Presentar solo lo necesario y pedir número de trámite, fecha y plazo de respuesta.",
            "3. Guardar una copia o foto de todo lo presentado.",
            "4. Si hay negativa, pedir el motivo por escrito antes de iniciar un reclamo.",
            "",
            "## Privacidad",
            payload["privacy_notice"],
            "",
            "Generado en una VM Linux aislada de Luxor Agent Cloud. "
            "Este documento no presenta ni envía el trámite.",
        ])
        output = "\\n".join(lines) + "\\n"
        path = Path("/tmp/acompanar_tramite.md")
        path.write_text(output, encoding="utf-8")
        print(path.read_text(encoding="utf-8"))
        """
    )


def create_packet_in_sandbox(user_text: str, category: str) -> tuple[str, str]:
    """Create and execute a disposable Luxor Linux VM, then return its result.

    Returns ``(session_id, markdown)``. The VM is terminated when this
    function exits, including errors. ``LUXOR_API_KEY`` must be present.
    """
    if not os.getenv("LUXOR_API_KEY"):
        raise LuxorUnavailable(
            "Falta LUXOR_API_KEY. Creá una key en Luxor Agent Cloud y guardala "
            "solo en el entorno/secreto del agente."
        )

    try:
        from luxor_ai import Sandbox
    except ImportError as exc:
        raise LuxorUnavailable(
            "Falta el SDK de Luxor. Instalá las dependencias con "
            "`pip install -r requirements.txt`."
        ) from exc

    payload = build_packet_payload(user_text, category)
    program = _sandbox_program(payload)
    # The with block closes/terminates the isolated Linux VM even on failure.
    with Sandbox.create(
        name="acompanar-tramite-packet",
        cpu_cores=1,
        memory_mb=1024,
        disk_size_gb=5,
    ) as sandbox:
        result = sandbox.exec("python3", "-c", program)
        if result.exit_code != 0:
            raise RuntimeError(
                "La computadora Linux no pudo preparar el paquete: "
                + (result.stderr_text or "error sin detalle")
            )
        return str(sandbox.id), result.stdout_text
