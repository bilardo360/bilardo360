"""La API corta la estafa antes de la IA y no pisa la carpeta del trámite."""

import os
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "agents" / "fetch_agent"))

from fastapi.testclient import TestClient  # noqa: E402

from core.config import get_settings  # noqa: E402
from core.runtime import get_runtime  # noqa: E402
from core.safety.scam import ALERTA  # noqa: E402
import web_api  # noqa: E402


class ApiScamTests(unittest.TestCase):
    def setUp(self):
        web_api.REQUESTS_BY_IP.clear()
        self.client = TestClient(web_api.app)
        self.env = mock.patch.dict(os.environ, {"LLM_CHAIN": "rules"})
        self.env.start()
        get_settings.cache_clear()
        get_runtime.cache_clear()

    def tearDown(self):
        self.env.stop()
        get_settings.cache_clear()
        get_runtime.cache_clear()

    def test_estafa_devuelve_alerta_sin_tocar_la_carpeta(self):
        estado = {"intencion": "turnos", "obra_social": "pami", "datos": {"especialidad": "cardiología"}}
        r = self.client.post("/api/chat", json={
            "message": "Me llamaron de PAMI y me pidieron la clave para darme un bono",
            "estado_tramite": estado,
        })
        self.assertEqual(r.status_code, 200)
        data = r.json()
        self.assertEqual(data["intencion"], "posible_estafa")
        self.assertEqual(data["reply"], ALERTA)
        self.assertEqual(data["provider"], "rules")
        self.assertIn("Ya di un dato", data["chips"])
        self.assertEqual(data["estado_tramite"]["intencion"], "turnos")
        self.assertEqual(data["estado_tramite"]["datos"], {"especialidad": "cardiología"})

    def test_boton_de_la_alerta_sigue_el_hilo(self):
        r = self.client.post("/api/chat", json={
            "message": "Ya di un dato",
            "history": [
                {"role": "user", "text": "Me llamaron y me pidieron la clave"},
                {"role": "assistant", "text": ALERTA},
            ],
        })
        data = r.json()
        self.assertEqual(data["intencion"], "posible_estafa")
        self.assertIn("banco", data["reply"])

    def test_mismo_boton_sin_alerta_previa_va_al_flujo_normal(self):
        r = self.client.post("/api/chat", json={"message": "No di nada"})
        self.assertNotEqual(r.json()["intencion"], "posible_estafa")

    def test_tramite_normal_no_es_estafa(self):
        r = self.client.post("/api/chat", json={
            "message": "Me negaron un estudio cardiológico y ya tengo la orden médica",
        })
        self.assertEqual(r.json()["intencion"], "autorizacion_rechazada")

    def test_urgencia_gana_sobre_estafa(self):
        r = self.client.post("/api/chat", json={
            "message": "me llamaron por un bono y ahora me duele el pecho y el brazo izquierdo",
        })
        self.assertEqual(r.json()["intencion"], "emergencia_medica")


if __name__ == "__main__":
    unittest.main()
