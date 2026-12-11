"""JUG-006: la URL de la foto del jugador se toma de la fuente, validada (RN-008)."""

import pytest

from app.sincronizacion.foto import LARGO_FOTO_URL, url_de_foto
from app.sincronizacion.mapeo import mapear_jugadores
from app.sincronizacion.mapeo_sportmonks import mapear_liga
from tests.api_football_falsa import cargar_fixture
from tests.sportmonks_falsa import equipo, estadisticas, fila, jugador

LIGA_PROFESIONAL = 128
TEMPORADA = 25000
EQUIPOS = [equipo(10, "Club Uno")]


def test_jug006_una_url_https_se_conserva():
    url = "https://media.api-sports.io/football/players/1881.png"
    assert url_de_foto(url) == url


def test_jug006_se_sacan_los_espacios_de_los_bordes():
    assert url_de_foto("  https://cdn.sportmonks.com/images/soccer/players/1/1.png ") == (
        "https://cdn.sportmonks.com/images/soccer/players/1/1.png"
    )


@pytest.mark.parametrize(
    "valor",
    [
        None,
        "",
        "   ",
        123,
        "http://media.api-sports.io/football/players/1.png",
        "javascript:alert(1)",
        "/imagenes/1.png",
        "https://cdn.sportmonks.com/images/soccer/placeholder.png",
        "https://ejemplo.com/" + "a" * LARGO_FOTO_URL,
    ],
)
def test_jug006_lo_que_no_es_una_url_https_valida_queda_en_null(valor):
    assert url_de_foto(valor) is None


def test_jug006_api_football_trae_la_foto_del_jugador():
    respuesta = cargar_fixture("players_liga_completa_128_2026_p1")["response"]
    datos = mapear_jugadores(respuesta, LIGA_PROFESIONAL)

    arias = next(j for j in datos.jugadores if j.id_api_football == 30)
    assert arias.foto_url == "https://media.api-sports.io/football/players/30.png"


def test_jug006_api_football_sin_foto_queda_en_null():
    respuesta = cargar_fixture("players_liga_completa_128_2026_p1")["response"]
    respuesta[0]["player"]["photo"] = None
    datos = mapear_jugadores(respuesta, LIGA_PROFESIONAL)

    id_primero = respuesta[0]["player"]["id"]
    assert next(j for j in datos.jugadores if j.id_api_football == id_primero).foto_url is None


def _mapear_sportmonks(foto):
    datos_jugador = jugador(
        1,
        "Juan Pérez",
        filas=[fila(10, TEMPORADA, estadisticas(t119=900))],
        foto=foto,
    )
    return mapear_liga(EQUIPOS, [datos_jugador], TEMPORADA, {}).jugadores[0]


def test_jug006_sportmonks_trae_la_foto_del_jugador():
    url = "https://cdn.sportmonks.com/images/soccer/players/1/1.png"
    assert _mapear_sportmonks(url).foto_url == url


def test_jug006_sportmonks_con_la_imagen_generica_queda_en_null():
    generica = "https://cdn.sportmonks.com/images/soccer/placeholder.png"
    assert _mapear_sportmonks(generica).foto_url is None
