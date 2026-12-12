"""Lista de seguimiento de cada usuario (SEG-001, RN-026).

La lista es por usuario (supuesto), sin repetidos, y se ordena del más reciente al más viejo.
Cada fila es la misma que en los resultados de la búsqueda.
"""

from datetime import date

from sqlalchemy.orm import Session, aliased

from app.errores import ErrorApi
from app.esquemas.seguimiento import (
    DatosSeguimiento,
    JugadorSeguido,
    PedidoActualizarSeguimiento,
    RespuestaGuardado,
)
from app.modelos import Jugador, Seguimiento
from app.modelos.base import ahora_utc
from app.repositorios import jugador as repositorio_jugador
from app.repositorios import seguimiento as repositorio_seguimiento
from app.servicios.busqueda import a_resumenes, consulta_base
from app.servicios.nombre_completo import nombre_completo

# Más que suficiente para una lista personal; se pagina en el frontend si hiciera falta
MAXIMO_JUGADORES_EN_LISTA = 500
# SEG-003: lo que el usuario anota de cada jugador
CAMPOS = ("estado", "origen", "notas", "video_url", "actualizado_en")


def aviso_guardado(nombre: str) -> str:
    """RN-026."""
    return f"{nombre} quedó guardado en la lista de seguimiento."


def aviso_quitado(nombre: str) -> str:
    """RN-026."""
    return f"{nombre} salió de la lista de seguimiento."


def _nombre_completo(jugador: Jugador) -> str:
    """RN-026: los avisos usan el nombre completo (RN-038)."""
    return nombre_completo(jugador.nombre, jugador.nombre_pila, jugador.apellido)


def listar(session: Session, usuario_id: int, hoy: date) -> list[JugadorSeguido]:
    """Los guardados del usuario, del más reciente al más viejo (RN-026).

    Como en la búsqueda, cada jugador sale con su estadística vigente (RN-017): uno sin
    estadística en la temporada actual de su liga no se muestra.
    """
    # Alias: consulta_base ya usa la tabla seguimiento en el EXISTS de en_seguimiento, y sin alias
    # SQLAlchemy correlacionaría ese EXISTS con este join
    guardado = aliased(Seguimiento)
    consulta = (
        consulta_base(usuario_id)
        .join(guardado, (guardado.jugador_id == Jugador.id) & (guardado.usuario_id == usuario_id))
        .add_columns(*(getattr(guardado, campo).label(f"seg_{campo}") for campo in CAMPOS))
        .order_by(guardado.creado_en.desc(), Jugador.id.desc())
    )
    filas = repositorio_jugador.listar(session, consulta, MAXIMO_JUGADORES_EN_LISTA, 0)
    return [
        JugadorSeguido(
            **resumen.model_dump(),
            seguimiento=DatosSeguimiento(**{campo: fila[f"seg_{campo}"] for campo in CAMPOS}),
        )
        for resumen, fila in zip(a_resumenes(session, filas, hoy), filas, strict=True)
    ]


def datos_de(session: Session, usuario_id: int, jugador_id: int) -> DatosSeguimiento | None:
    """SEG-003: lo que el usuario anotó de ese jugador; None si no está en su lista."""
    guardado = session.get(Seguimiento, (usuario_id, jugador_id))
    if guardado is None:
        return None
    return DatosSeguimiento(**{campo: getattr(guardado, campo) for campo in CAMPOS})


def actualizar(
    session: Session, usuario_id: int, jugador_id: int, pedido: PedidoActualizarSeguimiento
) -> DatosSeguimiento:
    """SEG-003: cambia solo los campos que vinieron. 404 si el jugador no está en la lista."""
    guardado = session.get(Seguimiento, (usuario_id, jugador_id))
    if guardado is None:
        raise ErrorApi(404, "no_en_seguimiento", "Ese jugador no está en tu lista de seguimiento.")
    for campo in pedido.model_fields_set:
        valor = getattr(pedido, campo)
        # El estado no se puede vaciar: siempre hay uno (RN-055)
        if campo == "estado" and valor is None:
            continue
        setattr(guardado, campo, valor)
    guardado.actualizado_en = ahora_utc()
    session.commit()
    return DatosSeguimiento(**{campo: getattr(guardado, campo) for campo in CAMPOS})


def guardar(session: Session, usuario_id: int, jugador_id: int) -> tuple[RespuestaGuardado, bool]:
    """Agrega el jugador (idempotente). Devuelve la respuesta y si se agregó recién."""
    jugador = session.get(Jugador, jugador_id)
    if jugador is None:
        raise ErrorApi(404, "jugador_inexistente", "No encontramos a ese jugador.")
    agregado = repositorio_seguimiento.agregar(session, usuario_id, jugador_id)
    session.commit()
    return RespuestaGuardado(
        jugador_id=jugador_id, aviso=aviso_guardado(_nombre_completo(jugador))
    ), agregado


def quitar(session: Session, usuario_id: int, jugador_id: int) -> None:
    """Saca el jugador de la lista. Si no estaba, no hace nada (idempotente)."""
    repositorio_seguimiento.quitar(session, usuario_id, jugador_id)
    session.commit()
