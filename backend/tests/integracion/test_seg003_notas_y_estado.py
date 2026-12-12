"""SEG-003: notas, estado (RN-055), origen y video de cada jugador seguido."""

from datetime import date

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.modelos import Seguimiento
from app.servicios.edad import obtener_hoy
from tests.fabricas import crear_estadistica, crear_jugador, crear_usuario

pytestmark = pytest.mark.integracion

URL = "/api/v1/seguimiento"
VACIO = {"estado": "seguido", "origen": None, "notas": None, "video_url": None}


@pytest.fixture(autouse=True)
def hoy_fijo(app_test: FastAPI):
    app_test.dependency_overrides[obtener_hoy] = lambda: date(2026, 10, 27)


def _seguido(cliente: TestClient, session: Session):
    jugador = crear_jugador(session, nombre="Nahuel Ferreyra")
    crear_estadistica(session, jugador=jugador, minutos_jugados=900)
    cliente.post(URL, json={"jugador_id": jugador.id})
    return jugador


def _sin_fecha(seguimiento: dict) -> dict:
    return {k: v for k, v in seguimiento.items() if k != "actualizado_en"}


def test_seg003_un_jugador_nuevo_esta_seguido_y_sin_notas(
    cliente_con_sesion: TestClient, session: Session
):
    _seguido(cliente_con_sesion, session)

    [fila] = cliente_con_sesion.get(URL).json()

    assert _sin_fecha(fila["seguimiento"]) == VACIO
    assert fila["seguimiento"]["actualizado_en"] is None


def test_seg003_guardar_estado_origen_notas_y_video(
    cliente_con_sesion: TestClient, session: Session
):
    jugador = _seguido(cliente_con_sesion, session)
    datos = {
        "estado": "ofrecido_por_representante",
        "origen": "Representante Pérez",
        "notas": "Pierde duelos aéreos. Buen pie.",
        "video_url": "https://www.youtube.com/watch?v=abc",
    }

    respuesta = cliente_con_sesion.patch(f"{URL}/{jugador.id}", json=datos)

    assert respuesta.status_code == 200
    assert _sin_fecha(respuesta.json()) == datos
    assert respuesta.json()["actualizado_en"] is not None
    [fila] = cliente_con_sesion.get(URL).json()
    assert _sin_fecha(fila["seguimiento"]) == datos


def test_seg003_se_puede_cambiar_un_solo_campo_y_vaciar_otro(
    cliente_con_sesion: TestClient, session: Session
):
    jugador = _seguido(cliente_con_sesion, session)
    cliente_con_sesion.patch(f"{URL}/{jugador.id}", json={"notas": "Rápido", "origen": "DT"})

    respuesta = cliente_con_sesion.patch(
        f"{URL}/{jugador.id}", json={"estado": "descartado", "origen": "  "}
    )

    assert _sin_fecha(respuesta.json()) == {
        "estado": "descartado",
        "origen": None,  # vacío = null (RN-008)
        "notas": "Rápido",
        "video_url": None,
    }


@pytest.mark.parametrize(
    "datos",
    [
        {"estado": "fichado"},
        {"video_url": "javascript:alert(1)"},
        {"video_url": "www.youtube.com/x"},
        {"notas": "x" * 2001},
        {"origen": "x" * 121},
    ],
)
def test_seg003_datos_invalidos_responden_422(
    cliente_con_sesion: TestClient, session: Session, datos
):
    jugador = _seguido(cliente_con_sesion, session)

    respuesta = cliente_con_sesion.patch(f"{URL}/{jugador.id}", json=datos)

    assert respuesta.status_code == 422


def test_seg003_un_jugador_que_no_sigo_responde_404(
    cliente_con_sesion: TestClient, session: Session
):
    jugador = crear_jugador(session)

    respuesta = cliente_con_sesion.patch(f"{URL}/{jugador.id}", json={"notas": "x"})

    assert respuesta.status_code == 404
    assert respuesta.json()["codigo"] == "no_en_seguimiento"


def test_seg003_las_notas_son_de_cada_usuario(cliente_con_sesion: TestClient, session: Session):
    jugador = _seguido(cliente_con_sesion, session)
    otro = crear_usuario(session)
    session.add(Seguimiento(usuario_id=otro.id, jugador_id=jugador.id, notas="del otro"))
    session.flush()

    [fila] = cliente_con_sesion.get(URL).json()

    assert fila["seguimiento"]["notas"] is None


def test_seg003_la_ficha_trae_mi_seguimiento(cliente_con_sesion: TestClient, session: Session):
    jugador = _seguido(cliente_con_sesion, session)
    cliente_con_sesion.patch(f"{URL}/{jugador.id}", json={"notas": "Ver en vivo"})
    no_seguido = crear_jugador(session)
    crear_estadistica(session, jugador=no_seguido, minutos_jugados=900)

    ficha = cliente_con_sesion.get(f"/api/v1/jugadores/{jugador.id}").json()
    otra = cliente_con_sesion.get(f"/api/v1/jugadores/{no_seguido.id}").json()

    assert ficha["seguimiento"]["notas"] == "Ver en vivo"
    assert otra["seguimiento"] is None


def test_seg003_sin_sesion_401(cliente: TestClient):
    assert cliente.patch(f"{URL}/1", json={"notas": "x"}).status_code == 401
