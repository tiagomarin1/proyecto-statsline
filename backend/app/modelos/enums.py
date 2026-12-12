"""Enums del modelo canónico. El valor es el que se guarda en PostgreSQL y viaja en el JSON."""

from enum import StrEnum


class Posicion(StrEnum):
    """RN-019: las 4 posiciones de API-Football."""

    arquero = "arquero"
    defensor = "defensor"
    mediocampista = "mediocampista"
    delantero = "delantero"


class Rol(StrEnum):
    director_tecnico = "director_tecnico"
    director_deportivo = "director_deportivo"
    dirigente = "dirigente"
    ojeador = "ojeador"


class Cobertura(StrEnum):
    """RN-020."""

    completa = "completa"
    basica = "basica"
    sin_datos = "sin_datos"


class FuenteDatos(StrEnum):
    """De dónde salen las estadísticas de una liga (RN-029, ADR-0011)."""

    api_football = "api_football"
    sportmonks = "sportmonks"


class OrigenSincronizacion(StrEnum):
    api_football = "api_football"
    transfermarkt = "transfermarkt"
    api_football_trayectoria = "api_football_trayectoria"
    sportmonks = "sportmonks"


class EstadoSincronizacion(StrEnum):
    en_curso = "en_curso"
    ok = "ok"
    error = "error"


class EstadoSeguimiento(StrEnum):
    """RN-055: en qué punto está un jugador de la lista de seguimiento (SEG-003)."""

    seguido = "seguido"
    visto_en_vivo = "visto_en_vivo"
    ofrecido_por_representante = "ofrecido_por_representante"
    descartado = "descartado"
