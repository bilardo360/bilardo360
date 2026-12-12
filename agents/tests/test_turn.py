"""Core turn contract tests (§2.1–§2.5), offline through rules."""

import sys
import os
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.config import get_settings
from core.dialog.state import TramiteState
from core.intent.taxonomy import Intencion
from core.runtime import get_runtime
from core.turn import run_turn


class TurnTests(unittest.TestCase):
    def test_rules_turn_returns_valid_structured_rejection_and_question(self):
        previous = os.environ.get("LLM_CHAIN")
        os.environ["LLM_CHAIN"] = "rules"
        get_settings.cache_clear()
        get_runtime.cache_clear()
        try:
            turn, state, provider, model, mode, _sources = run_turn(
                "Me negaron un estudio cardiológico y ya tengo la orden médica",
                TramiteState(),
                [],
            )
        finally:
            if previous is None:
                os.environ.pop("LLM_CHAIN", None)
            else:
                os.environ["LLM_CHAIN"] = previous
            get_settings.cache_clear()
            get_runtime.cache_clear()
        self.assertEqual(turn.intencion, Intencion.AUTORIZACION_RECHAZADA)
        self.assertEqual(turn.pregunta_seguimiento, "¿Qué obra social tenés?")
        self.assertEqual(provider, "rules")
        self.assertIsNone(model)
        self.assertEqual(mode, "limitado")
        self.assertEqual(state.intencion, Intencion.AUTORIZACION_RECHAZADA)


if __name__ == "__main__":
    unittest.main()
