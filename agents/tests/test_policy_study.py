"""Modo reglas: toma el nombre del estudio y no inventa que falta la orden."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.dialog.policy import classify_limited, limited_turn  # noqa: E402


class StudyNameTests(unittest.TestCase):
    def test_toma_el_estudio_del_rechazo(self):
        _intent, _conf, data = classify_limited(
            "PAMI no autoriza una resonancia de rodilla porque falta la firma"
        )
        self.assertEqual(data["que_estudio"], "resonancia de rodilla")

    def test_si_no_nombra_la_orden_la_pregunta(self):
        turn = limited_turn("Tengo IOMA y me negaron una ecografía")
        self.assertNotIn("tiene_orden", turn.datos)
        self.assertEqual(turn.pregunta_seguimiento, "¿Ya tenés la orden del médico?")


if __name__ == "__main__":
    unittest.main()
