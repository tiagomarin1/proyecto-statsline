"""JUG-007: percentil de cada métrica entre los de la misma liga y posición (RN-051)."""

from datetime import date

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.orm import Session

from app.modelos import Liga
from app.modelos.enums import Posicion
from app.servicios.edad import obtener_hoy
from tests.fabricas import crear_estadistica, crear_jugador, crear_liga

pytestmark = pytest.mark.integracion

URL = "/api/v1/jugadores"


@pytest.fixture(autouse=True)
def hoy_fijo(app_test: FastAPI):
    app_test.dependency_overrides[obtener_hoy] = lambda: date(2026, 10, 27)


def _defensor(
    session: Session,
    liga: Liga,
    duelos_ganados: int,
    *,
    minutos: int = 900,
    posicion: Posicion = Posicion.defensor,
    rating: float | None = 6.5,
):
    jugador = crear_jugador(session)
    crear_estadistica(
        session,
        jugador=jugador,
        liga=liga,
        posicion=posicion,
        minutos_jugados=minutos,
        partidos_jugados=10,
        duelos_totales=100,
        duelos_ganados=duelos_ganados,
        pases_precision_pct=80,
        intercepciones=20,
        rating=rating,
    )
    return jugador


def _percentiles(cliente: TestClient, **params) -> dict[int, dict]:
    respuesta = cliente.get(URL, params={"tamano": 50, **params})
    assert respuesta.status_code == 200
    return {fila["id"]: fila["percentiles"] for fila in respuesta.json()["resultados"]}


def test_jug007_el_mejor_tiene_100_y_el_peor_0(cliente_con_sesion: TestClient, session: Session):
    liga = crear_liga(session)
    jugadores = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(11)]

    percentiles = _percentiles(cliente_con_sesion, liga_id=liga.id)

    assert percentiles[jugadores[-1].id]["duelos_ganados_pct"] == 100
    assert percentiles[jugadores[0].id]["duelos_ganados_pct"] == 0
    assert percentiles[jugadores[5].id]["duelos_ganados_pct"] == 50
    # Mismo % de pases para todos: empate, mismo percentil
    assert {p["pases_precision_pct"] for p in percentiles.values()} == {0}


def test_jug007_con_menos_de_10_comparables_no_hay_percentil(
    cliente_con_sesion: TestClient, session: Session
):
    liga = crear_liga(session)
    jugadores = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(9)]

    percentiles = _percentiles(cliente_con_sesion, liga_id=liga.id)

    assert percentiles[jugadores[0].id] == {
        "pases_precision_pct": None,
        "duelos_ganados_pct": None,
        "recuperaciones_por_partido": None,
        "rating": None,
    }


def test_jug007_con_menos_de_450_minutos_no_tiene_ni_cuenta(
    cliente_con_sesion: TestClient, session: Session
):
    liga = crear_liga(session)
    comparables = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(10)]
    suplente = _defensor(session, liga, duelos_ganados=99, minutos=300)

    percentiles = _percentiles(cliente_con_sesion, liga_id=liga.id)

    assert percentiles[suplente.id]["duelos_ganados_pct"] is None
    # El suplente no cuenta: el mejor de los 10 comparables sigue en 100
    assert percentiles[comparables[-1].id]["duelos_ganados_pct"] == 100


def test_jug007_no_se_mezclan_ligas_ni_posiciones(cliente_con_sesion: TestClient, session: Session):
    liga = crear_liga(session)
    otra = crear_liga(session)
    defensores = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(10)]
    # En otra liga y como delanteros, con más duelos: no cambian el percentil de los defensores
    for i in range(10):
        _defensor(session, otra, duelos_ganados=90 + i)
        _defensor(session, liga, duelos_ganados=90 + i, posicion=Posicion.delantero)

    percentiles = _percentiles(cliente_con_sesion)

    assert percentiles[defensores[-1].id]["duelos_ganados_pct"] == 100


def test_jug007_sin_dato_no_hay_percentil(cliente_con_sesion: TestClient, session: Session):
    liga = crear_liga(session)
    for i in range(10):
        _defensor(session, liga, duelos_ganados=40 + i)
    sin_rating = _defensor(session, liga, duelos_ganados=50, rating=None)

    percentiles = _percentiles(cliente_con_sesion, liga_id=liga.id)

    assert percentiles[sin_rating.id]["rating"] is None
    assert percentiles[sin_rating.id]["duelos_ganados_pct"] is not None


def test_jug007_la_ficha_trae_los_percentiles(cliente_con_sesion: TestClient, session: Session):
    liga = crear_liga(session)
    jugadores = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(11)]

    respuesta = cliente_con_sesion.get(f"{URL}/{jugadores[-1].id}")

    assert respuesta.status_code == 200
    assert respuesta.json()["percentiles"]["duelos_ganados_pct"] == 100


# UI-021: los percentiles se calculan una vez por pedido, solo para las ligas de la página


def test_ui021_con_un_filtro_el_percentil_sigue_siendo_contra_toda_la_liga(
    cliente_con_sesion: TestClient, session: Session
):
    liga = crear_liga(session)
    jugadores = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(11)]

    # El filtro deja uno solo, pero se compara con los 11 de su liga y posición
    percentiles = _percentiles(cliente_con_sesion, liga_id=liga.id, duelos_min=50)

    assert percentiles[jugadores[-1].id]["duelos_ganados_pct"] == 100
    assert percentiles[jugadores[10].id]["duelos_ganados_pct"] == 100


def test_ui021_la_segunda_pagina_tambien_trae_percentiles(
    cliente_con_sesion: TestClient, session: Session
):
    liga = crear_liga(session)
    for i in range(11):
        _defensor(session, liga, duelos_ganados=40 + i)

    respuesta = cliente_con_sesion.get(
        URL, params={"liga_id": liga.id, "tamano": 5, "pagina": 2, "orden": "rating"}
    )

    filas = respuesta.json()["resultados"]
    assert len(filas) == 5
    assert all(f["percentiles"]["duelos_ganados_pct"] is not None for f in filas)


def test_ui021_la_lista_de_seguimiento_trae_percentiles(
    cliente_con_sesion: TestClient, session: Session
):
    liga = crear_liga(session)
    jugadores = [_defensor(session, liga, duelos_ganados=40 + i) for i in range(11)]
    cliente_con_sesion.post("/api/v1/seguimiento", json={"jugador_id": jugadores[-1].id})

    respuesta = cliente_con_sesion.get("/api/v1/seguimiento")

    assert respuesta.json()[0]["percentiles"]["duelos_ganados_pct"] == 100


def test_ui021_los_conteos_no_calculan_percentiles(
    cliente_con_sesion: TestClient, session: Session
):
    liga = crear_liga(session)
    for i in range(11):
        _defensor(session, liga, duelos_ganados=40 + i)
    sentencias: list[str] = []

    def anotar(_conexion, _cursor, sql, *_args):
        sentencias.append(sql)

    motor = session.get_bind().engine
    event.listen(motor, "before_cursor_execute", anotar)
    try:
        cliente_con_sesion.get(URL, params={"liga_id": liga.id, "duelos_min": 45})
    finally:
        event.remove(motor, "before_cursor_execute", anotar)

    # Listado, conteo y excluidos por dato faltante: solo el listado necesita los percentiles
    assert sum("percent_rank" in s for s in sentencias) == 1
