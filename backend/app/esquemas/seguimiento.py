"""Lista de seguimiento (SEG-001 y SEG-003, CONTRATO_DE_API.md)."""

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.esquemas.busqueda import JugadorResumen
from app.modelos.enums import EstadoSeguimiento
from app.modelos.seguimiento import (
    NOTAS_LARGO_MAXIMO,
    ORIGEN_LARGO_MAXIMO,
    VIDEO_URL_LARGO_MAXIMO,
)


class PedidoSeguimiento(BaseModel):
    jugador_id: int


class RespuestaGuardado(BaseModel):
    """POST /seguimiento: 201 si se agregó, 200 si ya estaba. El aviso es el de RN-026."""

    jugador_id: int
    aviso: str


class DatosSeguimiento(BaseModel):
    """SEG-003: lo que el usuario anotó de un jugador de su lista (RN-055). Vacío = null."""

    estado: EstadoSeguimiento
    origen: str | None
    notas: str | None
    video_url: str | None
    actualizado_en: datetime | None


class JugadorSeguido(JugadorResumen):
    """GET /seguimiento: la fila de la búsqueda más lo que el usuario anotó (SEG-003)."""

    seguimiento: DatosSeguimiento


class PedidoActualizarSeguimiento(BaseModel):
    """PATCH /seguimiento/{jugador_id}: solo cambian los campos que vienen. Un texto vacío (o
    solo espacios) se guarda como null (RN-008)."""

    model_config = ConfigDict(extra="forbid")

    estado: EstadoSeguimiento | None = None
    origen: Annotated[str | None, Field(max_length=ORIGEN_LARGO_MAXIMO)] = None
    notas: Annotated[str | None, Field(max_length=NOTAS_LARGO_MAXIMO)] = None
    video_url: Annotated[str | None, Field(max_length=VIDEO_URL_LARGO_MAXIMO)] = None

    @field_validator("origen", "notas", "video_url", mode="before")
    @classmethod
    def vacio_es_null(cls, valor: object) -> object:
        if isinstance(valor, str):
            valor = valor.strip()
            return valor or None
        return valor

    @field_validator("video_url")
    @classmethod
    def solo_links_web(cls, valor: str | None) -> str | None:
        """Solo http y https: nada de `javascript:` ni links sin esquema."""
        if valor is not None and not valor.lower().startswith(("http://", "https://")):
            raise ValueError("El video tiene que ser un link que empiece con http:// o https://.")
        return valor
