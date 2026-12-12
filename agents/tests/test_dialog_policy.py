"""Rules fallback and client-owned state tests (§2.2–§2.5)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.dialog.policy import limited_turn
from core.dialog.state import TramiteState, merge_turn
from core.intent.taxonomy import Intencion, ObraSocial


class LimitedPolicyTests(unittest.TestCase):
    def test_rejected_cardiology_study_is_authorization_not_generic_reclamo(self):
        turn = limited_turn(
            "Me negaron un estudio cardiológico y ya tengo la orden médica"
        )
        self.assertEqual(turn.intencion, Intencion.AUTORIZACION_RECHAZADA)
        self.assertEqual(turn.obra_social, ObraSocial.DESCONOCIDA)
        self.assertEqual(turn.pregunta_seguimiento, "¿Qué obra social tenés?")
        self.assertEqual(turn.chips, ["PAMI", "IOMA", "Otra", "No sé"])

    def test_known_follow_up_does_not_ask_for_same_obra_social(self):
        first = limited_turn("Me negaron una resonancia en PAMI")
        state = merge_turn(TramiteState(), first)
        second = limited_turn(
            "Sí, tengo la orden",
            state.intencion,
            state.obra_social,
            state.datos,
        )
        state = merge_turn(state, second)
        self.assertEqual(state.obra_social, ObraSocial.PAMI)

    def test_turn_request_detects_obvious_turn_intent(self):
        turn = limited_turn("Quiero sacar turno con un cardiólogo")
        self.assertEqual(turn.intencion, Intencion.TURNOS)
        self.assertIn("obra_social", turn.faltantes)


if __name__ == "__main__":
    unittest.main()
