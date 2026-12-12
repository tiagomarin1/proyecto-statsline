"""Estadística vigente de cada jugador (RN-017) y métricas derivadas (RN-018), en SQL.

La búsqueda filtra y pagina en la base (ENGINEERING_STANDARDS.md §3), así que estas reglas se
arman como expresiones de SQLAlchemy que se agregan a la consulta. También las pueden usar la
ficha (JUG-001) y el comparador (CMP-001), para que haya un solo lugar con cada regla.
"""

from decimal import ROUND_HALF_UP, Decimal

from sqlalchemy import ColumnElement, Numeric, Subquery, and_, case, cast, func, select

from app.modelos import EstadisticaTemporada, Liga

DECIMALES_PORCENTAJE = 0
DECIMALES_RECUPERACIONES = 1
DECIMALES_RATING = 2


def consulta_estadistica_vigente() -> Subquery:
    """RN-017: una fila por jugador, entre las de la temporada actual de cada liga.

    Si tiene más de una (por ejemplo, porque cambió de equipo), gana la de más minutos jugados;
    con empate, la de mayor id.
    """
    orden_de_vigencia = (
        func.row_number()
        .over(
            partition_by=EstadisticaTemporada.jugador_id,
            order_by=(
                EstadisticaTemporada.minutos_jugados.desc().nulls_last(),
                EstadisticaTemporada.id.desc(),
            ),
        )
        .label("orden_de_vigencia")
    )
    candidatas = (
        select(EstadisticaTemporada, orden_de_vigencia)
        .join(Liga, Liga.id == EstadisticaTemporada.liga_id)
        .where(EstadisticaTemporada.temporada == Liga.temporada_actual)
        .subquery("candidatas")
    )
    return select(candidatas).where(candidatas.c.orden_de_vigencia == 1).subquery("vigente")


def duelos_ganados_pct(vigente: Subquery) -> ColumnElement:
    """RN-018: duelos_ganados / duelos_totales * 100. None si falta un dato o no hubo duelos."""
    return cast(vigente.c.duelos_ganados, Numeric) * 100 / func.nullif(vigente.c.duelos_totales, 0)


def recuperaciones_por_partido(vigente: Subquery) -> ColumnElement:
    """RN-018: intercepciones / partidos_jugados. None si falta un dato o no jugó partidos."""
    return cast(vigente.c.intercepciones, Numeric) / func.nullif(vigente.c.partidos_jugados, 0)


def redondear(valor: Decimal | float | None, decimales: int) -> float | None:
    """RN-018: redondeo para mostrar (mitad hacia arriba). Nunca convierte None en 0."""
    if valor is None:
        return None
    cuanto = Decimal(1).scaleb(-decimales)
    return float(Decimal(str(valor)).quantize(cuanto, rounding=ROUND_HALF_UP))


# RN-051: percentil dentro de la misma liga y posición
MINUTOS_MIN_PERCENTIL = 450
COMPARABLES_MIN_PERCENTIL = 10
METRICAS_PERCENTIL = (
    "pases_precision_pct",
    "duelos_ganados_pct",
    "recuperaciones_por_partido",
    "rating",
)


def consulta_percentiles() -> Subquery:
    """RN-051: una fila por jugador con el percentil (0 a 100) de cada métrica entre los de su
    misma liga y posición con al menos 450 minutos. NULL si no es comparable o si hay menos de 10.
    Las columnas se llaman `percentil_<métrica>`."""
    vigente = consulta_estadistica_vigente()
    metricas = {
        "pases_precision_pct": vigente.c.pases_precision_pct,
        "duelos_ganados_pct": duelos_ganados_pct(vigente),
        "recuperaciones_por_partido": recuperaciones_por_partido(vigente),
        "rating": vigente.c.rating,
    }
    columnas = [vigente.c.jugador_id]
    for nombre, valor in metricas.items():
        comparable = and_(
            vigente.c.minutos_jugados >= MINUTOS_MIN_PERCENTIL,
            vigente.c.posicion.is_not(None),
            valor.is_not(None),
        )
        grupo = (vigente.c.liga_id, vigente.c.posicion, comparable)
        puesto = func.percent_rank().over(partition_by=grupo, order_by=valor)
        cantidad = func.count().over(partition_by=grupo)
        columnas.append(
            case(
                (
                    and_(comparable, cantidad >= COMPARABLES_MIN_PERCENTIL),
                    func.round(puesto * 100),
                ),
                else_=None,
            ).label(f"percentil_{nombre}")
        )
    return select(*columnas).subquery("percentiles")


def columnas_percentil(percentiles: Subquery) -> list[ColumnElement]:
    """Las columnas `percentil_<métrica>` de consulta_percentiles, para sumarlas a un select."""
    return [percentiles.c[f"percentil_{metrica}"] for metrica in METRICAS_PERCENTIL]


def percentiles_de_fila(fila) -> dict[str, int | None]:
    """RN-051: los percentiles de una fila como enteros; NULL sigue siendo None (RN-008)."""
    valores = {metrica: fila[f"percentil_{metrica}"] for metrica in METRICAS_PERCENTIL}
    return {metrica: None if valor is None else int(valor) for metrica, valor in valores.items()}
