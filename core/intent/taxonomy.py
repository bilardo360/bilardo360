"""The fixed Bilardo360 intent taxonomy (§2.2)."""

from __future__ import annotations

from enum import Enum


class Intencion(str, Enum):
    AUTORIZACION_ESTUDIO_PRACTICA = "autorizacion_estudio_practica"
    AUTORIZACION_RECHAZADA = "autorizacion_rechazada"
    MEDICAMENTOS_RECETAS = "medicamentos_recetas"
    REINTEGROS = "reintegros"
    AFILIACION_CAMBIO_OS = "afiliacion_cambio_os"
    CREDENCIAL = "credencial"
    TURNOS = "turnos"
    DISCAPACIDAD_CUD = "discapacidad_cud"
    INTERNACION = "internacion"
    PROTESIS_INSUMOS = "protesis_insumos"
    RECLAMO_FORMAL = "reclamo_formal"
    EMERGENCIA_MEDICA = "emergencia_medica"
    POSIBLE_ESTAFA = "posible_estafa"
    CONSULTA_GENERAL = "consulta_general"
    FUERA_DE_ALCANCE = "fuera_de_alcance"


class ObraSocial(str, Enum):
    PAMI = "pami"
    IOMA = "ioma"
    SINDICAL = "sindical"
    PREPAGA = "prepaga"
    OTRA = "otra"
    DESCONOCIDA = "desconocida"


DATOS_REQUERIDOS: dict[Intencion, tuple[str, ...]] = {
    Intencion.AUTORIZACION_ESTUDIO_PRACTICA: ("obra_social", "que_estudio", "tiene_orden"),
    Intencion.AUTORIZACION_RECHAZADA: (
        "obra_social",
        "que_estudio",
        "tiene_orden",
        "rechazo_por_escrito",
        "fecha_aprox",
    ),
    Intencion.MEDICAMENTOS_RECETAS: ("obra_social", "medicamento_o_tipo", "tiene_receta"),
    Intencion.REINTEGROS: ("obra_social", "que_pago", "tiene_factura"),
    Intencion.AFILIACION_CAMBIO_OS: ("obra_social_actual", "situacion"),
    Intencion.CREDENCIAL: ("obra_social",),
    Intencion.TURNOS: ("obra_social", "especialidad"),
    Intencion.DISCAPACIDAD_CUD: ("tiene_cud", "para_quien"),
    Intencion.INTERNACION: ("obra_social", "situacion_actual"),
    Intencion.PROTESIS_INSUMOS: ("obra_social", "que_insumo", "tiene_prescripcion"),
    Intencion.RECLAMO_FORMAL: ("obra_social", "destino", "ya_reclamo_antes"),
    Intencion.EMERGENCIA_MEDICA: (),
    Intencion.POSIBLE_ESTAFA: (),
    Intencion.CONSULTA_GENERAL: (),
    Intencion.FUERA_DE_ALCANCE: (),
}
