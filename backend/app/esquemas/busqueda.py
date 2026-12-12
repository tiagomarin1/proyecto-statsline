"""Filtros y respuesta de GET /jugadores (CONTRATO_DE_API.md). Rangos de RN-024."""

from enum import StrEnum
from typing import Annotated, Any

from pydantic import BaseModel, BeforeValidator, Field, model_validator

from app.errores import ValorInvalido
from app.modelos.enums import Cobertura, Posicion

EDAD_MINIMA = 15
EDAD_MAXIMA = 45
PORCENTAJE_MAXIMO = 100
RECUPERACIONES_MAXIMAS = 15
MINUTOS_MAXIMOS = 5000
# RN-003: cualquier monto mayor que 0. El tope no es de negocio: perfil_busqueda guarda el
# presupuesto en un Integer de PostgreSQL, y mil millones de euros supera cualquier valor real
LIMITE_TECNICO_PRESUPUESTO_EUR = 1_000_000_000
NOMBRE_LARGO_MAXIMO = 60  # RN-035
TAMANO_PAGINA_POR_DEFECTO = 6  # RN-021
TAMANO_PAGINA_MAXIMO = 50


class OrdenBusqueda(StrEnum):
    """RN-021: opciones de orden de los resultados."""

    minutos = "minutos"
    valor = "valor"
    edad = "edad"
    pases = "pases"
    rating = "rating"


def _vacio_a_none(valor: Any) -> Any:
    """RN-024: un filtro vacío equivale a "sin filtro"."""
    return None if valor == "" else valor


SinFiltroSiVacio = BeforeValidator(_vacio_a_none)
# Los rangos van dentro del Optional: así "" → None no choca con ge/le
Edad = Annotated[Annotated[int, Field(ge=EDAD_MINIMA, le=EDAD_MAXIMA)] | None, SinFiltroSiVacio]
MENSAJE_EDAD_INVERTIDA = "La edad mínima no puede ser mayor que la edad máxima."


def validar_rango_de_edad(edad_min: int | None, edad_max: int | None) -> None:
    """RN-024: edad_min <= edad_max. El error se marca en edad_max."""
    if edad_min is not None and edad_max is not None and edad_min > edad_max:
        raise ValorInvalido(MENSAJE_EDAD_INVERTIDA, campo="edad_max")


Porcentaje = Annotated[Annotated[float, Field(ge=0, le=PORCENTAJE_MAXIMO)] | None, SinFiltroSiVacio]
Recuperaciones = Annotated[
    Annotated[float, Field(ge=0, le=RECUPERACIONES_MAXIMAS)] | None, SinFiltroSiVacio
]
Minutos = Annotated[Annotated[int, Field(ge=0, le=MINUTOS_MAXIMOS)] | None, SinFiltroSiVacio]
Presupuesto = Annotated[
    Annotated[int, Field(gt=0, le=LIMITE_TECNICO_PRESUPUESTO_EUR)] | None,
    SinFiltroSiVacio,
]

# BUS-010: viaja tal como se escribió; la normalización de RN-035 se hace en el servicio
Nombre = Annotated[Annotated[str, Field(max_length=NOMBRE_LARGO_MAXIMO)] | None, SinFiltroSiVacio]


class FiltrosBusqueda(BaseModel):
    nombre: Nombre = None
    posicion: Annotated[Posicion | None, SinFiltroSiVacio] = None
    edad_min: Edad = None
    edad_max: Edad = None
    liga_id: Annotated[int | None, SinFiltroSiVacio] = None
    # BUS-004: apagado por defecto (RN-003, supuesto)
    presupuesto_max_eur: Presupuesto = None
    pases_min: Porcentaje = None
    duelos_min: Porcentaje = None
    recuperaciones_min: Recuperaciones = None
    minutos_min: Minutos = None
    orden: Annotated[
        OrdenBusqueda, BeforeValidator(lambda valor: valor or OrdenBusqueda.minutos)
    ] = OrdenBusqueda.minutos
    pagina: Annotated[int, Field(ge=1)] = 1
    tamano: Annotated[int, Field(ge=1, le=TAMANO_PAGINA_MAXIMO)] = TAMANO_PAGINA_POR_DEFECTO

    @model_validator(mode="after")
    def edad_min_hasta_edad_max(self) -> "FiltrosBusqueda":
        validar_rango_de_edad(self.edad_min, self.edad_max)
        return self


class LigaResumen(BaseModel):
    id: int
    nombre: str
    cobertura: Cobertura


class LigaRespuesta(LigaResumen):
    temporada_actual: int


class Percentiles(BaseModel):
    """JUG-007, RN-051: percentil de 0 a 100 entre los de la misma liga y posición. null = no
    comparable (menos de 450 minutos, métrica faltante o menos de 10 comparables)."""

    pases_precision_pct: int | None
    duelos_ganados_pct: int | None
    recuperaciones_por_partido: int | None
    rating: int | None


class JugadorResumen(BaseModel):
    """Fila de resultados. null = dato no disponible, nunca 0 (RN-008)."""

    id: int
    nombre: str
    nombre_completo: str  # JUG-004, RN-038
    foto_url: str | None  # JUG-006: null = sin foto, la UI muestra las iniciales
    posicion: Posicion | None
    edad: int | None
    equipo: str
    liga: LigaResumen
    temporada: int
    minutos_jugados: int | None
    partidos_jugados: int | None  # JUG-008, RN-053
    goles: int | None  # JUG-008
    asistencias: int | None  # JUG-008
    pases_precision_pct: float | None
    duelos_ganados_pct: float | None
    recuperaciones_por_partido: float | None
    rating: float | None
    valor_mercado_eur: int | None
    en_seguimiento: bool
    percentiles: Percentiles  # JUG-007


class Sugerencia(BaseModel):
    """RN-016: qué filtro relajar cuando no hay resultados y cuántos aparecerían."""

    filtro: str
    etiqueta: str
    cantidad: int


class RespuestaBusqueda(BaseModel):
    resultados: list[JugadorResumen]
    total: int
    pagina: int
    tamano: int
    excluidos_por_dato_faltante: int  # RN-008
    excluidos_sin_valor: int  # RN-005 (BUS-004)
    liga_sin_datos: bool  # BUS-002
    sugerencia: Sugerencia | None  # RN-016
