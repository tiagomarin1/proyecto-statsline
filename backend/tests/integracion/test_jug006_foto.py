"""JUG-006: la foto del jugador se guarda al sincronizar y viaja en la búsqueda y el seguimiento."""

from datetime import date

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modelos import Jugador, Seguimiento
from app.modelos.enums import Posicion
from app.repositorios.sincronizacion_api_football import guardar_datos_de_liga
from app.servicios.edad import obtener_hoy
from app.sincronizacion.mapeo import mapear_jugadores
from tests.api_football_falsa import cargar_fixture
from tests.fabricas import crear_estadistica, crear_jugador, crear_liga

pytestmark = pytest.mark.integracion

FOTO = "https://media.api-sports.io/football/players/30.png"


@pytest.fixture(autouse=True)
def hoy_fijo(app_test: FastAPI):
    app_test.dependency_overrides[obtener_hoy] = lambda: date(2026, 10, 27)


def test_jug006_la_sincronizacion_de_api_football_guarda_la_foto(session: Session):
    liga = crear_liga(session, id_api_football=128)
    respuesta = cargar_fixture("players_liga_completa_128_2026_p1")["response"]

    guardar_datos_de_liga(session, mapear_jugadores(respuesta, 128), liga.id, 2026)

    arias = session.scalars(select(Jugador).where(Jugador.id_api_football == 30)).one()
    assert arias.foto_url == FOTO


def _jugador(session: Session, foto_url: str | None, id_api_football: int | None = None) -> Jugador:
    jugador = crear_jugador(session, foto_url=foto_url, id_api_football=id_api_football)
    crear_estadistica(session, jugador=jugador, posicion=Posicion.defensor, minutos_jugados=900)
    return jugador


def _solo_de_sportmonks(session: Session) -> Jugador:
    jugador = _jugador(session, None)
    jugador.id_api_football = None
    jugador.id_sportmonks = 990_001
    session.flush()
    return jugador


def _resultados_por_id(cliente: TestClient) -> dict[int, dict]:
    respuesta = cliente.get("/api/v1/jugadores", params={"tamano": 50})
    assert respuesta.status_code == 200
    return {fila["id"]: fila for fila in respuesta.json()["resultados"]}


def test_jug006_la_foto_guardada_tiene_prioridad(cliente_con_sesion: TestClient, session: Session):
    con_foto = _jugador(session, FOTO, id_api_football=1881)

    assert _resultados_por_id(cliente_con_sesion)[con_foto.id]["foto_url"] == FOTO


def test_jug006_sin_foto_guardada_se_usa_la_de_api_football_por_su_id(
    cliente_con_sesion: TestClient, session: Session
):
    sin_foto = _jugador(session, None, id_api_football=1881)

    assert _resultados_por_id(cliente_con_sesion)[sin_foto.id]["foto_url"] == (
        "https://media.api-sports.io/football/players/1881.png"
    )


def test_jug006_sin_foto_ni_id_de_api_football_queda_en_null(
    cliente_con_sesion: TestClient, session: Session
):
    solo_sportmonks = _solo_de_sportmonks(session)

    assert _resultados_por_id(cliente_con_sesion)[solo_sportmonks.id]["foto_url"] is None


def test_jug006_el_seguimiento_trae_la_foto(
    cliente_con_sesion: TestClient, session: Session, usuario_con_sesion
):
    jugador = _jugador(session, FOTO)
    session.add(Seguimiento(usuario_id=usuario_con_sesion.id, jugador_id=jugador.id))
    session.flush()

    respuesta = cliente_con_sesion.get("/api/v1/seguimiento")

    assert respuesta.status_code == 200
    assert respuesta.json()[0]["foto_url"] == FOTO


def test_jug006_la_ficha_trae_la_foto(cliente_con_sesion: TestClient, session: Session):
    jugador = _jugador(session, None, id_api_football=1881)

    respuesta = cliente_con_sesion.get(f"/api/v1/jugadores/{jugador.id}")

    assert respuesta.status_code == 200
    assert respuesta.json()["foto_url"] == "https://media.api-sports.io/football/players/1881.png"


def test_jug006_la_ficha_sin_foto_trae_null(cliente_con_sesion: TestClient, session: Session):
    jugador = _solo_de_sportmonks(session)

    respuesta = cliente_con_sesion.get(f"/api/v1/jugadores/{jugador.id}")

    assert respuesta.json()["foto_url"] is None


def test_jug006_la_comparacion_trae_la_foto(cliente_con_sesion: TestClient, session: Session):
    con_foto = _jugador(session, FOTO)
    sin_foto = _solo_de_sportmonks(session)

    respuesta = cliente_con_sesion.post(
        "/api/v1/comparaciones", json={"jugador_ids": [con_foto.id, sin_foto.id]}
    )

    assert respuesta.status_code == 200
    assert [j["foto_url"] for j in respuesta.json()["jugadores"]] == [FOTO, None]
