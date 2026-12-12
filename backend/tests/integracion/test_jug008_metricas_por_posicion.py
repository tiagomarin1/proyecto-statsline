"""JUG-008: la búsqueda trae goles, asistencias y partidos para la tarjeta según la posición."""

from datetime import date

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.modelos.enums import Posicion
from app.servicios.edad import obtener_hoy
from tests.fabricas import crear_estadistica, crear_jugador

pytestmark = pytest.mark.integracion


@pytest.fixture(autouse=True)
def hoy_fijo(app_test: FastAPI):
    app_test.dependency_overrides[obtener_hoy] = lambda: date(2026, 10, 27)


def test_jug008_la_busqueda_trae_goles_asistencias_y_partidos(
    cliente_con_sesion: TestClient, session: Session
):
    villa = crear_jugador(session, nombre="S. Villa")
    crear_estadistica(
        session,
        jugador=villa,
        posicion=Posicion.delantero,
        minutos_jugados=1142,
        partidos_jugados=14,
        goles=0,
        asistencias=5,
    )
    sin_datos = crear_jugador(session)
    crear_estadistica(session, jugador=sin_datos, minutos_jugados=900)

    respuesta = cliente_con_sesion.get("/api/v1/jugadores", params={"tamano": 50})

    por_id = {fila["id"]: fila for fila in respuesta.json()["resultados"]}
    assert (por_id[villa.id]["goles"], por_id[villa.id]["asistencias"]) == (0, 5)
    assert por_id[villa.id]["partidos_jugados"] == 14
    # Dato faltante: null, nunca 0 (RN-008)
    assert por_id[sin_datos.id]["goles"] is None
    assert por_id[sin_datos.id]["partidos_jugados"] is None
