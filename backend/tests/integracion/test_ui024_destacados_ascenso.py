"""UI-024: GET /jugadores/destacados/ascenso: los destacados del ascenso en un pedido (RN-054)."""

from datetime import date

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.orm import Session

from app.modelos import Liga
from app.modelos.enums import Cobertura
from app.servicios import destacados
from app.servicios.edad import obtener_hoy
from tests.fabricas import crear_estadistica, crear_jugador, crear_liga

pytestmark = pytest.mark.integracion

URL = "/api/v1/jugadores/destacados/ascenso"


@pytest.fixture(autouse=True)
def hoy_fijo_y_cache_vacia(app_test: FastAPI):
    app_test.dependency_overrides[obtener_hoy] = lambda: date(2026, 10, 27)
    destacados.limpiar_cache()
    yield
    destacados.limpiar_cache()


def _jugador(session: Session, liga: Liga, rating: float | None, minutos: int = 1200, nombre=None):
    jugador = crear_jugador(session, nombre=nombre)
    crear_estadistica(session, jugador=jugador, liga=liga, minutos_jugados=minutos, rating=rating)
    return jugador


def _ligas(session: Session):
    primera = crear_liga(session, nombre="Liga Profesional", orden=1)
    nacional = crear_liga(session, nombre="Primera Nacional", orden=2)
    sin_datos = crear_liga(session, nombre="Primera C", orden=3, cobertura=Cobertura.sin_datos)
    federal = crear_liga(session, nombre="Torneo Federal A", orden=4)
    return primera, nacional, sin_datos, federal


def test_ui024_los_3_de_mayor_rating_de_cada_liga_del_ascenso(
    cliente_con_sesion: TestClient, session: Session
):
    primera, nacional, sin_datos, federal = _ligas(session)
    _jugador(session, primera, 8.5)  # primera división: no es ascenso
    a = _jugador(session, nacional, 7.4)
    b = _jugador(session, nacional, 7.2)
    c = _jugador(session, nacional, 7.1)
    _jugador(session, nacional, 7.0)  # cuarto: queda afuera
    _jugador(session, nacional, 9.0, minutos=600)  # menos de 900 minutos
    _jugador(session, nacional, None)  # sin rating
    e = _jugador(session, federal, 7.35)
    _jugador(session, sin_datos, 9.5)  # liga sin datos: no aporta

    respuesta = cliente_con_sesion.get(URL)

    assert respuesta.status_code == 200
    assert [j["id"] for j in respuesta.json()] == [a.id, b.id, c.id, e.id]


def test_ui024_marca_los_que_el_usuario_sigue(cliente_con_sesion: TestClient, session: Session):
    _, nacional, _, _ = _ligas(session)
    seguido = _jugador(session, nacional, 7.4)
    _jugador(session, nacional, 7.2)
    cliente_con_sesion.post("/api/v1/seguimiento", json={"jugador_id": seguido.id})

    filas = cliente_con_sesion.get(URL).json()

    assert {f["id"]: f["en_seguimiento"] for f in filas} == {
        seguido.id: True,
        filas[1]["id"]: False,
    }


def test_ui024_el_segundo_pedido_sale_de_la_memoria(
    cliente_con_sesion: TestClient, session: Session
):
    _, nacional, _, _ = _ligas(session)
    _jugador(session, nacional, 7.4)
    cliente_con_sesion.get(URL)
    sentencias: list[str] = []

    def anotar(_conexion, _cursor, sql, *_args):
        sentencias.append(sql)

    motor = session.get_bind().engine
    event.listen(motor, "before_cursor_execute", anotar)
    try:
        segundo = cliente_con_sesion.get(URL)
    finally:
        event.remove(motor, "before_cursor_execute", anotar)

    assert segundo.status_code == 200
    # Solo la sesión y la lista de seguimiento del usuario: ni ligas ni percentiles
    assert not any("percent_rank" in s or "FROM liga" in s for s in sentencias)


def test_ui024_sin_sesion_401(cliente: TestClient):
    assert cliente.get(URL).status_code == 401
