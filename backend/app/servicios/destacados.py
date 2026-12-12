"""UI-024: destacados del ascenso en un solo pedido, guardados unos minutos en memoria (RN-054).

Los destacados no dependen del usuario ni de sus filtros, y los datos cambian solo con la
sincronización. Se calculan una vez y se guardan `SEGUNDOS_EN_MEMORIA`; a cada usuario solo se le
marca cuáles sigue. Así la pantalla de filtros no espera tres pedidos pesados en fila.
"""

import time
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.esquemas.busqueda import JugadorResumen, OrdenBusqueda
from app.modelos import Seguimiento
from app.modelos.enums import Cobertura
from app.repositorios import jugador as repositorio_jugador
from app.repositorios import liga as repositorio_liga
from app.servicios.busqueda import a_resumenes, consulta_base, filtrar_por_liga, ordenar

# RN-054: el ascenso son todas las ligas menos la de primera división
LIGA_PRIMERA = "Liga Profesional"
# RN-050 y RN-054: mismo criterio que los destacados de la búsqueda
CANTIDAD_POR_LIGA = 3
MINUTOS_MIN_DESTACADO = 900
SEGUNDOS_EN_MEMORIA = 600

# Por proceso: {día: (cuándo se calculó, destacados sin marcar el seguimiento)}. El día cuenta
# porque la edad cambia con la fecha.
_memoria: dict[date, tuple[float, list[JugadorResumen]]] = {}


def limpiar_cache() -> None:
    """Para los tests y para forzar el recálculo."""
    _memoria.clear()


def destacados_del_ascenso(session: Session, usuario_id: int, hoy: date) -> list[JugadorResumen]:
    """RN-054: de cada liga del ascenso con datos, en el orden del selector, los 3 de mayor rating
    con al menos 900 minutos. Nunca se ordenan ligas distintas entre sí (RN-029)."""
    guardado = _memoria.get(hoy)
    if guardado is None or time.monotonic() - guardado[0] > SEGUNDOS_EN_MEMORIA:
        guardado = (time.monotonic(), _calcular(session, hoy))
        _memoria.clear()
        _memoria[hoy] = guardado
    seguidos = set(
        session.scalars(select(Seguimiento.jugador_id).where(Seguimiento.usuario_id == usuario_id))
    )
    return [j.model_copy(update={"en_seguimiento": j.id in seguidos}) for j in guardado[1]]


def _calcular(session: Session, hoy: date) -> list[JugadorResumen]:
    ligas = [
        liga
        for liga in repositorio_liga.listar_en_orden(session)
        if liga.nombre != LIGA_PRIMERA and liga.cobertura != Cobertura.sin_datos
    ]
    filas = []
    for liga in ligas:
        # El usuario no importa acá: el seguimiento se marca después, para cada uno
        consulta = filtrar_por_liga(consulta_base(usuario_id=0), liga.id)
        columnas = consulta.selected_columns
        consulta = consulta.where(
            columnas.minutos_jugados >= MINUTOS_MIN_DESTACADO, columnas.rating.is_not(None)
        )
        filas += repositorio_jugador.listar(
            session, ordenar(consulta, OrdenBusqueda.rating), CANTIDAD_POR_LIGA, 0
        )
    return a_resumenes(session, filas, hoy)
