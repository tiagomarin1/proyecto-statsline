"""Búsqueda de jugadores: BUS-001 (posición y edad), BUS-002 (liga), BUS-003 (métricas) y
BUS-006 (orden, paginado y sugerencia sin resultados).

Cada filtro es una función que recibe la consulta y la devuelve filtrada (PLAN_BACKEND.md). El de
BUS-004 (presupuesto) vive en servicios/presupuesto.py y el de BUS-010 (nombre), en
servicios/busqueda_por_nombre.py.
"""

from datetime import date

from sqlalchemy import RowMapping, Select, and_, exists, or_, select
from sqlalchemy.orm import Session

from app.errores import ErrorApi, ErrorValidacion
from app.esquemas.busqueda import (
    FiltrosBusqueda,
    JugadorResumen,
    LigaResumen,
    OrdenBusqueda,
    Percentiles,
    RespuestaBusqueda,
    Sugerencia,
)
from app.modelos import Equipo, Jugador, Liga, Seguimiento
from app.modelos.enums import Cobertura, Posicion
from app.repositorios import jugador as repositorio_jugador
from app.repositorios import liga as repositorio_liga
from app.servicios.busqueda_por_nombre import filtrar_por_nombre
from app.servicios.edad import calcular_edad, rango_fechas_de_nacimiento
from app.servicios.estadistica_vigente import (
    DECIMALES_PORCENTAJE,
    DECIMALES_RATING,
    DECIMALES_RECUPERACIONES,
    SIN_PERCENTILES,
    consulta_estadistica_vigente,
    duelos_ganados_pct,
    percentiles_por_jugador,
    recuperaciones_por_partido,
    redondear,
)
from app.servicios.nombre_completo import nombre_completo
from app.servicios.presupuesto import filtrar_por_presupuesto, sin_valor_de_mercado
from app.sincronizacion.foto import expresion_foto_url

# Filtro de BUS-003 → columna de la consulta con la que se compara (RN-001)
METRICAS_TACTICAS = {
    "pases_min": "pases_precision_pct",
    "duelos_min": "duelos_ganados_pct",
    "recuperaciones_min": "recuperaciones_por_partido",
    "minutos_min": "minutos_jugados",
}

# RN-016: filtros que se prueban relajar, en orden de prioridad, con su texto para la UI
FILTROS_PARA_RELAJAR = {
    "posicion": "la posición",
    "liga_id": "la liga",
    "presupuesto_max_eur": "el presupuesto",
    "pases_min": "el mínimo de pases",
    "duelos_min": "el mínimo de duelos",
    "recuperaciones_min": "el mínimo de recuperaciones",
    "minutos_min": "el mínimo de minutos",
}

# RN-021: columna de cada orden y si va de mayor a menor. "Edad, menor primero" es la fecha de
# nacimiento más reciente primero.
ORDENES = {
    OrdenBusqueda.minutos: ("minutos_jugados", True),
    OrdenBusqueda.valor: ("valor_mercado_eur", False),
    OrdenBusqueda.edad: ("fecha_nacimiento", True),
    OrdenBusqueda.pases: ("pases_precision_pct", True),
    OrdenBusqueda.rating: ("rating", True),
}


def consulta_base(usuario_id: int) -> Select:
    """Un jugador por fila, con su estadística vigente (RN-017) y las métricas de RN-018."""
    vigente = consulta_estadistica_vigente()
    en_seguimiento = exists().where(
        Seguimiento.usuario_id == usuario_id, Seguimiento.jugador_id == Jugador.id
    )
    return (
        select(
            Jugador.id,
            Jugador.nombre,
            Jugador.nombre_pila,
            Jugador.apellido,
            expresion_foto_url().label("foto_url"),
            Jugador.fecha_nacimiento,
            Jugador.valor_mercado_eur,
            vigente.c.posicion,
            vigente.c.temporada,
            vigente.c.minutos_jugados,
            vigente.c.partidos_jugados,
            vigente.c.goles,
            vigente.c.asistencias,
            vigente.c.pases_precision_pct,
            vigente.c.rating,
            duelos_ganados_pct(vigente).label("duelos_ganados_pct"),
            recuperaciones_por_partido(vigente).label("recuperaciones_por_partido"),
            Liga.id.label("liga_id"),
            Liga.nombre.label("liga_nombre"),
            Liga.cobertura.label("liga_cobertura"),
            Equipo.nombre.label("equipo"),
            en_seguimiento.label("en_seguimiento"),
        )
        .join(vigente, vigente.c.jugador_id == Jugador.id)
        .join(Liga, Liga.id == vigente.c.liga_id)
        .join(Equipo, Equipo.id == vigente.c.equipo_id)
    )


def filtrar_por_posicion(consulta: Select, posicion: Posicion | None) -> Select:
    """BUS-001: sin posición = todas (RN-019)."""
    if posicion is None:
        return consulta
    return consulta.where(consulta.selected_columns.posicion == posicion)


def filtrar_por_liga(consulta: Select, liga_id: int | None) -> Select:
    """BUS-002: la liga de la estadística vigente (RN-017). Sin liga = todas las del MVP."""
    if liga_id is None:
        return consulta
    return consulta.where(consulta.selected_columns.liga_id == liga_id)


def filtrar_por_edad(
    consulta: Select, edad_min: int | None, edad_max: int | None, hoy: date
) -> Select:
    """BUS-001 y RN-009: rango inclusivo. Sin fecha de nacimiento, el jugador queda afuera."""
    desde, hasta = rango_fechas_de_nacimiento(edad_min, edad_max, hoy)
    fecha_nacimiento = consulta.selected_columns.fecha_nacimiento
    if desde is not None:
        consulta = consulta.where(fecha_nacimiento >= desde)
    if hasta is not None:
        consulta = consulta.where(fecha_nacimiento <= hasta)
    return consulta


def _minimos_cargados(filtros: FiltrosBusqueda) -> dict[str, float]:
    return {
        columna: getattr(filtros, filtro)
        for filtro, columna in METRICAS_TACTICAS.items()
        if getattr(filtros, filtro) is not None
    }


def filtrar_por_metricas(consulta: Select, filtros: FiltrosBusqueda) -> Select:
    """BUS-003: cada mínimo se combina con AND. Si falta la métrica, el jugador queda afuera
    (RN-008): en SQL, NULL >= x nunca es verdadero."""
    for columna, minimo in _minimos_cargados(filtros).items():
        consulta = consulta.where(consulta.selected_columns[columna] >= minimo)
    return consulta


def con_dato_faltante(consulta: Select, filtros: FiltrosBusqueda) -> Select | None:
    """RN-008: los que cumplen todos los demás filtros y quedan afuera solo porque no tienen
    alguna métrica filtrada. None si no hay mínimos cargados."""
    minimos = _minimos_cargados(filtros)
    if not minimos:
        return None
    columnas = {nombre: consulta.selected_columns[nombre] for nombre in minimos}
    return consulta.where(
        and_(*(or_(columnas[n].is_(None), columnas[n] >= m) for n, m in minimos.items())),
        or_(*(columna.is_(None) for columna in columnas.values())),
    )


def ordenar(consulta: Select, orden: OrdenBusqueda) -> Select:
    """RN-021: los nulos siempre al final y, con empate, por nombre."""
    columnas = consulta.selected_columns
    nombre_columna, descendente = ORDENES[orden]
    columna = columnas[nombre_columna]
    criterio = columna.desc() if descendente else columna.asc()
    return consulta.order_by(criterio.nulls_last(), columnas.nombre, columnas.id)


def elegir_sugerencia(cantidades: dict[str, int]) -> Sugerencia | None:
    """RN-016: el filtro cuya eliminación da más resultados; con empate, el primero del orden.
    Si ninguno da resultados, no se sugiere nada."""
    mejor: tuple[str, int] | None = None
    for filtro in FILTROS_PARA_RELAJAR:
        cantidad = cantidades.get(filtro, 0)
        if cantidad > 0 and (mejor is None or cantidad > mejor[1]):
            mejor = (filtro, cantidad)
    if mejor is None:
        return None
    filtro, cantidad = mejor
    return Sugerencia(filtro=filtro, etiqueta=FILTROS_PARA_RELAJAR[filtro], cantidad=cantidad)


def a_resumenes(session: Session, filas: list[RowMapping], hoy: date) -> list[JugadorResumen]:
    """Filas de consulta_base → JugadorResumen, con sus percentiles (RN-051) calculados en una sola
    consulta para toda la página (UI-021). También la usa la lista de seguimiento."""
    percentiles = percentiles_por_jugador(session, filas)
    return [
        a_jugador_resumen(fila, hoy, percentiles.get(fila["id"], SIN_PERCENTILES)) for fila in filas
    ]


def a_jugador_resumen(
    fila: RowMapping, hoy: date, percentiles: dict[str, int | None]
) -> JugadorResumen:
    """Fila de consulta_base y sus percentiles → JugadorResumen."""
    return JugadorResumen(
        id=fila["id"],
        nombre=fila["nombre"],
        nombre_completo=nombre_completo(fila["nombre"], fila["nombre_pila"], fila["apellido"]),
        foto_url=fila["foto_url"],
        posicion=fila["posicion"],
        edad=calcular_edad(fila["fecha_nacimiento"], hoy),
        equipo=fila["equipo"],
        liga=LigaResumen(
            id=fila["liga_id"], nombre=fila["liga_nombre"], cobertura=fila["liga_cobertura"]
        ),
        temporada=fila["temporada"],
        minutos_jugados=fila["minutos_jugados"],
        partidos_jugados=fila["partidos_jugados"],
        goles=fila["goles"],
        asistencias=fila["asistencias"],
        pases_precision_pct=redondear(fila["pases_precision_pct"], DECIMALES_PORCENTAJE),
        duelos_ganados_pct=redondear(fila["duelos_ganados_pct"], DECIMALES_PORCENTAJE),
        recuperaciones_por_partido=redondear(
            fila["recuperaciones_por_partido"], DECIMALES_RECUPERACIONES
        ),
        rating=redondear(fila["rating"], DECIMALES_RATING),
        valor_mercado_eur=fila["valor_mercado_eur"],
        en_seguimiento=fila["en_seguimiento"],
        percentiles=Percentiles(**percentiles),
    )


MENSAJE_RATING_SIN_LIGA = "Elegí una liga para ordenar por rating."


def validar_orden(filtros: FiltrosBusqueda) -> None:
    """RN-029: el orden por rating solo se puede usar con una liga elegida. Cada liga sale de una
    sola fuente; sin liga se mezclan, y el rating de cada proveedor no es comparable. Solo aplica a
    la búsqueda: la ficha recibe los filtros nada más que para la coincidencia (RN-012)."""
    if filtros.orden == OrdenBusqueda.rating and filtros.liga_id is None:
        raise ErrorValidacion([{"campo": "orden", "mensaje": MENSAJE_RATING_SIN_LIGA}])


def buscar_jugadores(
    session: Session, filtros: FiltrosBusqueda, usuario_id: int, hoy: date
) -> RespuestaBusqueda:
    validar_orden(filtros)
    liga = None
    if filtros.liga_id is not None:
        liga = repositorio_liga.obtener_por_id(session, filtros.liga_id)
        if liga is None:
            raise ErrorApi(404, "liga_inexistente", "No existe esa liga.")

    consulta, sin_minimos = _aplicar_filtros(filtros, usuario_id, hoy)
    total = repositorio_jugador.contar(session, consulta)
    filas = repositorio_jugador.listar(
        session,
        ordenar(consulta, filtros.orden),
        filtros.tamano,
        (filtros.pagina - 1) * filtros.tamano,
    )
    excluidos = con_dato_faltante(sin_minimos, filtros)

    return RespuestaBusqueda(
        resultados=a_resumenes(session, filas, hoy),
        total=total,
        pagina=filtros.pagina,
        tamano=filtros.tamano,
        excluidos_por_dato_faltante=(
            repositorio_jugador.contar(session, excluidos) if excluidos is not None else 0
        ),
        excluidos_sin_valor=_contar_excluidos_sin_valor(session, filtros, usuario_id, hoy),
        liga_sin_datos=liga is not None and liga.cobertura == Cobertura.sin_datos,
        sugerencia=_sugerir(session, filtros, usuario_id, hoy) if total == 0 else None,
    )


def _aplicar_filtros(filtros: FiltrosBusqueda, usuario_id: int, hoy: date) -> tuple[Select, Select]:
    """Devuelve la consulta con todos los filtros y la misma sin los mínimos tácticos."""
    consulta = consulta_base(usuario_id)
    consulta = filtrar_por_nombre(consulta, filtros.nombre)
    consulta = filtrar_por_posicion(consulta, filtros.posicion)
    consulta = filtrar_por_liga(consulta, filtros.liga_id)
    consulta = filtrar_por_edad(consulta, filtros.edad_min, filtros.edad_max, hoy)
    consulta = filtrar_por_presupuesto(consulta, filtros.presupuesto_max_eur)
    return filtrar_por_metricas(consulta, filtros), consulta


def _contar_excluidos_sin_valor(
    session: Session, filtros: FiltrosBusqueda, usuario_id: int, hoy: date
) -> int:
    """RN-005: cumplen todos los demás filtros y quedan afuera solo por no tener valor."""
    sin_presupuesto = filtros.model_copy(update={"presupuesto_max_eur": None})
    consulta, _ = _aplicar_filtros(sin_presupuesto, usuario_id, hoy)
    sin_valor = sin_valor_de_mercado(consulta, filtros.presupuesto_max_eur)
    return repositorio_jugador.contar(session, sin_valor) if sin_valor is not None else 0


def _sugerir(
    session: Session, filtros: FiltrosBusqueda, usuario_id: int, hoy: date
) -> Sugerencia | None:
    """RN-016: prueba sacar de a uno cada filtro activo y cuenta cuántos aparecerían."""
    cantidades = {}
    for filtro in FILTROS_PARA_RELAJAR:
        if getattr(filtros, filtro, None) is None:
            continue
        relajados = filtros.model_copy(update={filtro: None})
        consulta, _ = _aplicar_filtros(relajados, usuario_id, hoy)
        cantidades[filtro] = repositorio_jugador.contar(session, consulta)
    return elegir_sugerencia(cantidades)
