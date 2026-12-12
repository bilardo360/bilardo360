"""Anti-estafa determinista: alerta en estafas típicas, silencio en trámites."""

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from core.safety.scam import (  # noqa: E402
    ALERTA,
    is_possible_scam,
    is_scam_reply,
    scam_follow_up,
    scam_kind,
    scam_reply,
)

ESTAFAS = (
    "Me llamaron de PAMI y me pidieron la clave para darme un bono",
    "me escribieron por whatsapp de anses que me iban a dar de baja si no les pasaba el codigo",
    "Un señor dijo que era del banco y que fuera al cajero para cobrar un aumento",
    "me llamaron de la obra social para actualizar mis datos y me pidieron el numero de tarjeta",
    "me mandaron un mensaje con un link para cobrar un bono de pami",
    "llamaron diciendo que soy ganadora de un sorteo y que tengo que transferirles para el envio",
    "me pidieron que le lea el codigo que me llego por sms",
    "me dijeron que instalara anydesk por telefono para validar mi cuenta",
    "me pidieron la clave del home banking",
)
TRAMITES = (
    "Necesito el código de la receta electrónica para la farmacia",
    "Me negaron un estudio cardiológico y ya tengo la orden médica",
    "Me llamaron de PAMI para darme un turno con el cardiólogo",
    "perdí el carnet de IOMA",
    "cómo saco la clave de la seguridad social en anses",
    "quiero hacer un reclamo porque no me reintegran lo que pagué",
    "cual es el codigo postal de la oficina de pami",
)


class ScamTests(unittest.TestCase):
    def test_alerta_en_estafas_tipicas(self):
        for text in ESTAFAS:
            with self.subTest(text=text):
                self.assertEqual(scam_kind(text), "alerta")
                reply, chips = scam_reply(text)
                self.assertEqual(reply, ALERTA)
                self.assertIn("Ya di un dato", chips)

    def test_no_alerta_en_tramites_comunes(self):
        for text in TRAMITES:
            with self.subTest(text=text):
                self.assertIsNone(scam_kind(text))

    def test_no_alerta_en_los_casos_de_evaluacion(self):
        for name in ("casos.jsonl", "holdout.jsonl"):
            for line in (ROOT / "evals" / name).read_text(encoding="utf-8").splitlines():
                if not line.strip():
                    continue
                case = json.loads(line)
                with self.subTest(caso=case["id"]):
                    self.assertFalse(is_possible_scam(case["mensaje"]))

    def test_pregunta_explicita_pide_detalles(self):
        self.assertEqual(scam_kind("¿esto es una estafa?"), "pregunta")
        reply, chips = scam_reply("¿esto es una estafa?")
        self.assertIn("¿Qué te dijeron", reply)
        self.assertTrue(all(scam_kind(chip) == "alerta" for chip in chips))

    def test_botones_de_la_alerta_tienen_respuesta_fija(self):
        self.assertTrue(is_scam_reply(ALERTA))
        reply, chips = scam_follow_up("Ya di un dato")
        self.assertIn("banco", reply)
        self.assertEqual(chips, ["Quiero hacer la denuncia"])
        self.assertIn("comisaría", scam_follow_up("quiero hacer la denuncia")[0])
        self.assertIsNone(scam_follow_up("Necesito un turno"))
        self.assertFalse(is_scam_reply("Entendí que necesitás un turno."))


if __name__ == "__main__":
    unittest.main()
