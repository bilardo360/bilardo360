"""Official action links must be exact, present only when verified."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from core.intent.taxonomy import Intencion, ObraSocial
from core.links.official import links_for


class OfficialLinksTests(unittest.TestCase):
    def test_pami_turn_points_to_official_cartilla(self):
        links = links_for(Intencion.TURNOS, ObraSocial.PAMI)
        self.assertEqual(links[0].url, "https://www.pami.org.ar/cartilla")

    def test_ioma_credential_points_to_official_autogestion(self):
        links = links_for(Intencion.CREDENCIAL, ObraSocial.IOMA)
        self.assertTrue(links[0].url.startswith("https://sistemas.ioma.gba.gov.ar/"))

    def test_formal_claim_uses_official_superintendence_route(self):
        links = links_for(Intencion.RECLAMO_FORMAL, ObraSocial.PREPAGA)
        self.assertEqual(
            links[0].url,
            "https://www.argentina.gob.ar/reclamar-por-incumplimiento-de-la-obra-social-o-la-prepaga",
        )

    def test_unknown_route_has_no_invented_link(self):
        self.assertEqual(links_for(Intencion.TURNOS, ObraSocial.OTRA), [])


if __name__ == "__main__":
    unittest.main()
