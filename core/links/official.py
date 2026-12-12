"""Official channels registry.

Every entry was manually checked against the linked official domain on
2026-12-12. Keep unknown coverage routes absent rather than guessing URLs.
"""

from __future__ import annotations

from dataclasses import dataclass

from core.intent.taxonomy import Intencion, ObraSocial


@dataclass(frozen=True)
class OfficialLink:
    title: str
    url: str
    verified_at: str

    def public_dict(self) -> dict[str, str]:
        return {
            "title": self.title,
            "url": self.url,
            "verified_at": self.verified_at,
        }


CHECKED = "2026-12-12"

PAMI_TRAMITES = OfficialLink(
    "Trámites PAMI",
    "https://www.pami.org.ar/tramites",
    CHECKED,
)
SSS_RECLAMO = OfficialLink(
    "Reclamar ante la Superintendencia de Servicios de Salud",
    "https://www.argentina.gob.ar/reclamar-por-incumplimiento-de-la-obra-social-o-la-prepaga",
    CHECKED,
)

LINKS: dict[tuple[ObraSocial, Intencion], tuple[OfficialLink, ...]] = {
    (ObraSocial.PAMI, Intencion.TURNOS): (
        OfficialLink("Cartilla médica PAMI", "https://www.pami.org.ar/cartilla", CHECKED),
    ),
    (ObraSocial.PAMI, Intencion.CREDENCIAL): (
        OfficialLink("Credencial PAMI", "https://www.pami.org.ar/credencial", CHECKED),
    ),
    (ObraSocial.PAMI, Intencion.MEDICAMENTOS_RECETAS): (PAMI_TRAMITES,),
    (ObraSocial.PAMI, Intencion.AUTORIZACION_ESTUDIO_PRACTICA): (PAMI_TRAMITES,),
    (ObraSocial.PAMI, Intencion.AUTORIZACION_RECHAZADA): (PAMI_TRAMITES, SSS_RECLAMO),
    (ObraSocial.PAMI, Intencion.RECLAMO_FORMAL): (PAMI_TRAMITES, SSS_RECLAMO),
    (ObraSocial.IOMA, Intencion.CREDENCIAL): (
        OfficialLink(
            "Autogestión de afiliadas y afiliados IOMA",
            "https://sistemas.ioma.gba.gov.ar/Afiliadxs/ioma.html",
            CHECKED,
        ),
    ),
    (ObraSocial.IOMA, Intencion.TURNOS): (
        OfficialLink("Cartilla prestacional IOMA", "https://sistemas.ioma.gba.gov.ar/Cartilla/", CHECKED),
    ),
    (ObraSocial.IOMA, Intencion.AUTORIZACION_ESTUDIO_PRACTICA): (
        OfficialLink(
            "Servicios y prestaciones IOMA",
            "https://autogestion.ioma.gba.gov.ar/TramitesDigitales/Index",
            CHECKED,
        ),
    ),
    (ObraSocial.IOMA, Intencion.AUTORIZACION_RECHAZADA): (
        OfficialLink(
            "Servicios y prestaciones IOMA",
            "https://autogestion.ioma.gba.gov.ar/TramitesDigitales/Index",
            CHECKED,
        ),
        SSS_RECLAMO,
    ),
    (ObraSocial.PREPAGA, Intencion.RECLAMO_FORMAL): (SSS_RECLAMO,),
    (ObraSocial.SINDICAL, Intencion.RECLAMO_FORMAL): (SSS_RECLAMO,),
    (ObraSocial.OTRA, Intencion.RECLAMO_FORMAL): (SSS_RECLAMO,),
    (ObraSocial.DESCONOCIDA, Intencion.RECLAMO_FORMAL): (SSS_RECLAMO,),
}


def links_for(intent: Intencion, obra: ObraSocial) -> list[OfficialLink]:
    """Return only verified action channels; never manufacture an URL."""
    return list(LINKS.get((obra, intent), ()))
