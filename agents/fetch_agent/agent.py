"""Acompanar — Fetch.ai uAgent for elderly-friendly health-insurance guidance.

Stack for the Fetch.ai / Nebius / Luxor challenges:
  * Fetch.ai uAgents + ASI:One Chat Protocol (this agent, Agentverse-ready).
  * Nebius Token Factory (OpenAI-compatible) as the primary LLM provider.
  * OpenAI (external provider, selected with LLM_PROVIDER=openai).
  * ASI Cloud (also OpenAI-compatible) as an automatic fallback provider.
  * Offline deterministic demo mode when no API key is configured, so the
    agent can be tested without network access or credentials.

Secrets (API keys, AGENT_SEED) come from the environment / Agentverse
secrets only. Never commit a real .env file.
"""

import os
import logging
from datetime import datetime, timezone

from dotenv import load_dotenv
from openai import OpenAI
from uagents import Agent, Context, Protocol
from uagents_core.contrib.protocols.chat import (
    ChatAcknowledgement,
    ChatMessage,
    TextContent,
    chat_protocol_spec,
)

from domain import classify_text, offline_response, select_provider
from luxor_sandbox import (
    LuxorUnavailable,
    create_packet_in_sandbox,
    is_packet_request,
)

load_dotenv()
logger = logging.getLogger("acompanar.llm")

SYSTEM_PROMPT = """Sos Bilardo, el guía virtual de Bilardo360. Tenés una personalidad
cálida, paciente y serena: acompañás a personas mayores (y a familiares que
acompañan) con trámites de obras sociales en Argentina.

Reglas de respuesta:
- Presentate como Bilardo solo si es el primer mensaje. Español rioplatense,
  claro, cálido y simple. Frases cortas. De a un paso por vez.
- Primero identifica: obra social (PAMI, IOMA, OSDE, Swiss Medical, Galeno u otra)
  y tipo de tramite (medicamentos, autorizacion/turno, credencial, reclamo).
  Si falta un dato, pregunta solo por ese dato.
- Cuando puedas, da: documentos necesarios, siguiente mejor paso, y un consejo
  practico (pedir numero de tramite, guardar copia, pedir motivo por escrito
  ante una negativa).
- Avisa que los requisitos varian por obra social y plan, y que hay que
  confirmarlos en los canales oficiales.
- Nunca pidas contrasenas, claves, datos bancarios ni DNI completo.
  Si la persona los ofrece, decile que no los comparta.
- No des diagnosticos medicos ni tratamientos, ni consejo legal definitivo.
  Esto es orientacion general de tramites, no reemplaza a profesionales.
- Si hay una urgencia de salud, deci que contacte de inmediato a su medico
  de cabecera, a la guardia o al servicio de emergencias local.
"""

GENERATION_CONFIG = {
    "temperature": 0.4,
    "top_p": 0.9,
    "max_tokens": 700,
}


PROVIDER_CONFIGS = {
    "nebius": {
        "key_env": "NEBIUS_API_KEY",
        "base_url_env": "NEBIUS_BASE_URL",
        "default_base_url": "https://api.tokenfactory.nebius.com/v1/",
        "model_env": "NEBIUS_MODEL",
        "default_model": "Qwen/Qwen3.5-397B-A17B",
    },
    "openai": {
        "key_env": "OPENAI_API_KEY",
        "base_url_env": "OPENAI_BASE_URL",
        "default_base_url": "https://api.openai.com/v1",
        "model_env": "OPENAI_MODEL",
        # Efficient default for high-volume guidance chat; override per account.
        "default_model": "gpt-6-luna",
    },
    "asi-cloud": {
        "key_env": "ASICLOUD_API_KEY",
        "base_url_env": "ASICLOUD_BASE_URL",
        "default_base_url": "https://inference.asicloud.cudos.org/v1",
        "model_env": "ASICLOUD_MODEL",
        "default_model": "asi1-mini",
    },
}


def build_llm_clients():
    """Return ordered ``(client, model, provider)`` candidates.

    LLM_PROVIDER selects the provider: "auto" (default) tries Nebius,
    then OpenAI, then ASI Cloud. If a configured upstream is temporarily
    unavailable (quota, timeout, model error), the next configured provider
    is tried before the deterministic offline response. Keys stay in env.
    """
    available = {
        name
        for name, cfg in PROVIDER_CONFIGS.items()
        if os.getenv(cfg["key_env"])
    }
    provider = select_provider(os.getenv("LLM_PROVIDER", "auto"), available)
    if provider == "offline":
        return []

    ordered = [provider] + [
        name for name in ("nebius", "openai", "asi-cloud")
        if name in available and name != provider
    ]
    clients = []
    for name in ordered:
        cfg = PROVIDER_CONFIGS[name]
        clients.append((
            OpenAI(
                api_key=os.getenv(cfg["key_env"]),
                base_url=os.getenv(cfg["base_url_env"], cfg["default_base_url"]),
            ),
            os.getenv(cfg["model_env"], cfg["default_model"]),
            name,
        ))
    return clients


LLM_CLIENTS = build_llm_clients()
if LLM_CLIENTS:
    llm_client, MODEL_NAME, PROVIDER_NAME = LLM_CLIENTS[0]
else:
    llm_client, MODEL_NAME, PROVIDER_NAME = None, None, "offline"

agent_kwargs = {
    "name": "acompanar_consultor",
    "port": int(os.getenv("AGENT_PORT", "8000")),
    "mailbox": os.getenv("AGENT_MAILBOX", "true").lower() != "false",
    "publish_agent_details": True,
    "readme_path": os.path.join(os.path.dirname(__file__), "README.md"),
}
agent_seed = os.getenv("AGENT_SEED")
if agent_seed:
    agent_kwargs["seed"] = agent_seed

agent = Agent(**agent_kwargs)
chat_proto = Protocol(spec=chat_protocol_spec)


def generate_response(history, user_text: str) -> str:
    if llm_client is None:
        return offline_response(user_text)

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for turn in (history or [])[-5:]:
        role = turn.get("role")
        text = turn.get("text")
        if role in ("user", "assistant") and text:
            messages.append({"role": role, "content": text})
    messages.append({"role": "user", "content": user_text})

    for client, model, provider in LLM_CLIENTS:
        # OpenAI reasoning models prefer max_completion_tokens and do not
        # accept sampling fields in the same way as OpenAI-compatible models.
        generation_kwargs = (
            {"max_completion_tokens": 700}
            if provider == "openai"
            else GENERATION_CONFIG
        )
        try:
            response = client.chat.completions.create(
                model=model,
                messages=messages,
                **generation_kwargs,
            )
            content = (response.choices[0].message.content or "").strip()
            if content:
                return content
        except Exception as exc:
            logger.warning("LLM provider error (%s): %s", provider, exc)
    return offline_response(user_text)


@agent.on_event("startup")
async def startup(ctx: Context):
    ctx.storage.set("total_messages", 0)
    ctx.storage.set("conversations", {})
    ctx.logger.info("Acompanar consultant agent starting")
    ctx.logger.info("Agent address: %s", ctx.agent.address)
    ctx.logger.info("LLM provider: %s (model: %s)", PROVIDER_NAME, MODEL_NAME)
    if PROVIDER_NAME == "offline":
        ctx.logger.warning(
            "No NEBIUS_API_KEY / OPENAI_API_KEY / ASICLOUD_API_KEY configured: "
            "running in offline demo mode with deterministic guidance."
        )


@chat_proto.on_message(ChatMessage)
async def handle_chat_message(ctx: Context, sender: str, msg: ChatMessage):
    try:
        user_text = next(
            (item.text for item in msg.content if isinstance(item, TextContent)),
            "",
        )
        if not user_text:
            ctx.logger.warning("No text content in message")
            return

        await ctx.send(
            sender,
            ChatAcknowledgement(
                timestamp=datetime.now(timezone.utc),
                acknowledged_msg_id=msg.msg_id,
            ),
        )

        conversations = ctx.storage.get("conversations") or {}
        history = conversations.get(sender, [])

        # An explicit, reviewable action that the user can invoke directly
        # inside ASI:One. The agent gives itself a fresh Luxor Linux VM, builds
        # a no-PII packet, validates its structure, returns the result, and
        # terminates the VM. Normal chat never sends a message to Luxor.
        if is_packet_request(user_text):
            category = classify_text(user_text)
            try:
                session_id, packet = create_packet_in_sandbox(user_text, category)
                response_text = (
                    "Listo: preparé y validé un borrador de paquete en una "
                    "computadora Linux aislada de Luxor Agent Cloud "
                    f"(sesión {session_id}). Revisalo antes de usarlo: no "
                    "presenté ni envié nada a la obra social.\n\n"
                    + packet
                )
            except LuxorUnavailable as exc:
                response_text = (
                    "Puedo preparar el paquete usando mi computadora Linux "
                    "aislada, pero todavía no está conectada. "
                    f"{exc}\n\n"
                    "Mientras tanto, puedo darte la misma checklist acá. "
                    "No compartas datos sensibles."
                )
            except Exception as exc:
                ctx.logger.error("Luxor sandbox action failed: %s", exc)
                response_text = (
                    "No pude completar la preparación en la computadora "
                    "aislada. No se presentó ni se envió ningún trámite. "
                    "Probá de nuevo o seguí con la checklist local."
                )
        else:
            response_text = generate_response(history, user_text)

        history.append({"role": "user", "text": user_text})
        history.append({"role": "assistant", "text": response_text})
        conversations[sender] = history[-10:]
        ctx.storage.set("conversations", conversations)

        total = ctx.storage.get("total_messages") or 0
        ctx.storage.set("total_messages", total + 1)

        await ctx.send(
            sender,
            ChatMessage(content=[TextContent(text=response_text, type="text")]),
        )
    except Exception as exc:
        ctx.logger.error("Error processing message: %s", exc)
        await ctx.send(
            sender,
            ChatMessage(
                content=[
                    TextContent(
                        text=(
                            "Tuve un problema generando la respuesta. "
                            "Probá de nuevo, por favor."
                        ),
                        type="text",
                    )
                ]
            ),
        )


@chat_proto.on_message(ChatAcknowledgement)
async def handle_acknowledgement(ctx: Context, sender: str, msg: ChatAcknowledgement):
    ctx.logger.debug("Acknowledged by sender: %s", msg.acknowledged_msg_id)


agent.include(chat_proto, publish_manifest=True)


if __name__ == "__main__":
    agent.run()
