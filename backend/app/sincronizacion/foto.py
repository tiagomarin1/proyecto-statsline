"""JUG-006: valida la URL de la foto del jugador que trae la fuente. Solo se guarda la URL, nunca
la imagen. Lo que no es una URL https válida queda en None (RN-008): la UI muestra las iniciales.
"""

from typing import Any

from sqlalchemy import ColumnElement, String, cast, func

from app.modelos import Jugador

# JUG-006: el CDN público de API-Football sirve la foto de cada jugador por su id, sin clave. Con
# esto hay foto sin volver a sincronizar; si el id no tiene foto, el CDN da 404 y la UI muestra las
# iniciales.
PREFIJO_FOTO_API_FOOTBALL = "https://media.api-sports.io/football/players/"
SUFIJO_FOTO_API_FOOTBALL = ".png"

# Largo de jugador.foto_url (MODELO_CANONICO_DE_DATOS.md)
LARGO_FOTO_URL = 500
# Sportmonks devuelve una imagen genérica cuando no tiene la foto del jugador
MARCA_IMAGEN_GENERICA = "placeholder"


def url_de_foto(valor: Any) -> str | None:
    if not isinstance(valor, str):
        return None
    url = valor.strip()
    if not url.startswith("https://") or len(url) > LARGO_FOTO_URL:
        return None
    if MARCA_IMAGEN_GENERICA in url.lower():
        return None
    return url


def expresion_foto_url() -> ColumnElement[str | None]:
    """La foto guardada y, si no hay, la de API-Football armada con su id. Sin ninguna de las dos
    (un jugador que solo está en Sportmonks), NULL: en PostgreSQL, texto || NULL es NULL."""
    desde_api_football = (
        PREFIJO_FOTO_API_FOOTBALL + cast(Jugador.id_api_football, String) + SUFIJO_FOTO_API_FOOTBALL
    )
    return func.coalesce(Jugador.foto_url, desde_api_football)
