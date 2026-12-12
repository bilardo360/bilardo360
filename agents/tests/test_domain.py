"""Offline unit tests for the Acompanar agent domain logic.

Stdlib only: no network, no API keys, no uagents installation required.
Run from the repository root:

    python -m unittest discover -s agents/tests -v
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "fetch_agent"))

from domain import checklist_for, classify_text, offline_response, select_provider  # noqa: E402
from luxor_sandbox import build_packet_payload, is_packet_request  # noqa: E402


class ClassifyTextTests(unittest.TestCase):
    def test_medicamentos_por_receta_y_cronica(self):
        self.assertEqual(
            classify_text("Necesito la receta de mi medicacion cronica de PAMI"),
            "medicamentos",
        )

    def test_autorizacion_por_turno_y_estudio(self):
        self.assertEqual(
            classify_text("Tengo que autorizar un estudio y conseguir un turno"),
            "autorizacion",
        )

    def test_credencial_por_perdida(self):
        self.assertEqual(
            classify_text("Perdi la credencial, necesito una constancia"),
            "credencial",
        )

    def test_reclamo_por_negativa(self):
        self.assertEqual(
            classify_text("Me negaron la cobertura y pague de mi bolsillo"),
            "reclamo",
        )

    def test_orientacion_por_defecto(self):
        self.assertEqual(classify_text("Hola, necesito ayuda"), "orientacion")
        self.assertEqual(classify_text(""), "orientacion")


class ChecklistTests(unittest.TestCase):
    def test_medicamentos_incluye_dni_y_receta(self):
        docs = checklist_for("medicamentos")
        self.assertTrue(any("DNI" in d for d in docs))
        self.assertTrue(any("Receta vigente" in d for d in docs))

    def test_todas_las_categorias_tienen_documentos(self):
        for category in ("medicamentos", "autorizacion", "credencial", "reclamo", "orientacion"):
            with self.subTest(category=category):
                self.assertGreaterEqual(len(checklist_for(category)), 3)

    def test_categoria_desconocida_cae_a_orientacion(self):
        self.assertEqual(checklist_for("otra"), checklist_for("orientacion"))


class OfflineResponseTests(unittest.TestCase):
    def test_respuesta_medicamentos_es_guia_segura(self):
        text = offline_response("Quiero pedir mi medicacion cronica en PAMI")
        self.assertIn("medicamentos", text.lower())
        self.assertIn("canales oficiales", text)
        self.assertIn("número de trámite", text)
        # Guidance must never ask for secrets.
        self.assertIn("No me compartas contraseñas", text)

    def test_respuesta_pide_obra_social(self):
        text = offline_response("Hola")
        self.assertIn("obra social", text.lower())


class SelectProviderTests(unittest.TestCase):
    def test_auto_prioriza_nebius_sobre_openai(self):
        self.assertEqual(select_provider("auto", {"openai", "nebius"}), "nebius")
        self.assertEqual(select_provider("", {"openai", "asi-cloud"}), "openai")

    def test_explicito_openai_manda_cuando_hay_key(self):
        self.assertEqual(select_provider("openai", {"nebius", "openai"}), "openai")

    def test_explicito_sin_key_cae_a_offline(self):
        self.assertEqual(select_provider("openai", {"nebius"}), "offline")
        self.assertEqual(select_provider("nebius", set()), "offline")

    def test_alias_asi(self):
        self.assertEqual(select_provider("asicloud", {"asi-cloud"}), "asi-cloud")


class LuxorToolBoundaryTests(unittest.TestCase):
    def test_packet_trigger_requires_explicit_action(self):
        self.assertTrue(is_packet_request("Preparar paquete para mi receta"))
        self.assertTrue(is_packet_request("/sandbox reclamo"))
        self.assertFalse(is_packet_request("Necesito una receta"))

    def test_payload_excludes_original_user_message(self):
        payload = build_packet_payload(
            "Mi DNI es 123 y necesito ayuda", "medicamentos"
        )
        self.assertEqual(payload["category"], "medicamentos")
        self.assertIn("Receta vigente", " ".join(payload["checklist"]))
        self.assertNotIn("Mi DNI", str(payload))
        self.assertNotIn("123", str(payload))


if __name__ == "__main__":
    unittest.main()
