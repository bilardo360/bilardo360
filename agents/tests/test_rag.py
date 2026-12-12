"""BM25 retrieval tests (§2.6)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.rag.bm25 import BM25, build_index, tokenize


class BM25Tests(unittest.TestCase):
    def setUp(self):
        self.index = BM25(build_index([
            {
                "id": "pami-medicamentos",
                "title": "PAMI medicamentos",
                "text": "Medicamentos, receta y farmacia para PAMI.",
                "source_url": None,
                "fecha_verificacion": "2026-12-12",
                "verificado": False,
            },
            {
                "id": "ioma-estudios",
                "title": "IOMA estudios",
                "text": "Autorización de estudios y orden médica en IOMA.",
                "source_url": None,
                "fecha_verificacion": "2026-12-12",
                "verificado": False,
            },
        ]))

    def test_synonym_remedio_matches_medicamento(self):
        self.assertIn("medicamento", tokenize("remedios"))
        results = self.index.search("remedio receta PAMI")
        self.assertEqual(results[0]["id"], "pami-medicamentos")

    def test_returns_unverified_source_metadata_without_inventing_url(self):
        result = self.index.search("autorización de estudio")[0]
        self.assertEqual(result["id"], "ioma-estudios")
        self.assertFalse(result["verificado"])
        self.assertIsNone(result["source_url"])


if __name__ == "__main__":
    unittest.main()
