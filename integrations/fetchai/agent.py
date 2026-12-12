"""Bilardo360 ACP agent, separate from the Vercel Function (§7)."""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from core.config import get_settings
from core.dialog.state import TramiteState
from core.safety.emergency import EMERGENCY_MESSAGE, is_emergency
from core.safety.redact import redact
from core.turn import run_turn


def create_agent():
    """Create the uAgent lazily so Vercel never imports its long-running SDK."""
    settings = get_settings()
    if not settings.enable_uagents:
        raise RuntimeError("ENABLE_UAGENTS=1 is required to start the Fetch agent")
    if not settings.agent_seed:
        raise RuntimeError("AGENT_SEED is required for a stable Fetch address")

    from uagents import Agent, Context, Protocol
    from uagents_core.contrib.protocols.chat import (
        ChatAcknowledgement,
        ChatMessage,
        TextContent,
        chat_protocol_spec,
    )

    agent = Agent(
        name=settings.agent_name,
        seed=settings.agent_seed,
        port=settings.agent_port,
        mailbox=True,
        publish_agent_details=True,
        readme_path=str(ROOT / "agents" / "fetch_agent" / "README.md"),
    )
    protocol = Protocol(spec=chat_protocol_spec)

    @protocol.on_message(ChatMessage)
    async def on_message(ctx: Context, sender: str, msg: ChatMessage):
        text = next(
            (item.text for item in msg.content if isinstance(item, TextContent)),
            "",
        )
        if not text:
            return
        await ctx.send(
            sender,
            ChatAcknowledgement(
                timestamp=datetime.now(timezone.utc),
                acknowledged_msg_id=msg.msg_id,
            ),
        )
        safe_text = redact(text)
        if is_emergency(safe_text):
            reply = EMERGENCY_MESSAGE
        else:
            turn, _, _, _, _, _ = run_turn(safe_text, TramiteState(), [])
            reply = turn.respuesta
            if turn.pregunta_seguimiento:
                reply += " " + turn.pregunta_seguimiento
        await ctx.send(
            sender,
            ChatMessage(content=[TextContent(type="text", text=reply)]),
        )

    agent.include(protocol, publish_manifest=True)
    return agent


if __name__ == "__main__":
    create_agent().run()
