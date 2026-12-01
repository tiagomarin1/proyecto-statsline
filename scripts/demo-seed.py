"""Seed aislado para generar material visual de portfolio (capturas y videos).

NO es parte de la app y no se usa en producción. Carga en una base LOCAL y descartable:
- las 6 ligas del MVP;
- los jugadores de los fixtures grabados (tests/fixtures/api_football), sin llamar a ninguna API;
- los valores de mercado de la muestra de Transfermarkt (tests/fixtures/transfermarkt);
- un usuario ficticio del club "Deportivo Norte" (email @example.com) y 3 jugadores en seguimiento.

Se aborta si la base no es local o si ENTORNO=produccion.

Uso (desde backend/, con DATABASE_URL, SECRET_KEY y DEMO_CONTRASENA en el entorno):
    python ../scripts/demo-seed.py
"""

import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "backend"))

from sqlalchemy import select  # noqa: E402

from app.config import obtener_configuracion  # noqa: E402
from app.db import obtener_fabrica_sesiones  # noqa: E402
from app.modelos import Jugador, Seguimiento, Usuario  # noqa: E402
from app.modelos.base import ahora_utc  # noqa: E402
from app.modelos.enums import Rol  # noqa: E402
from app.seguridad.contrasenas import hashear_contrasena  # noqa: E402
from semillas import demo_e2e  # noqa: E402

EMAIL = "demo@example.com"
NOMBRE = "Usuario Demo"
CLUB = "Deportivo Norte"
SEGUIDOS_INICIALES = ("Colidio", "Driussi", "Di Mar")  # Rojo queda libre para el video


def main() -> None:
    configuracion = obtener_configuracion()
    if not configuracion.demo_contrasena:
        sys.exit("Falta DEMO_CONTRASENA.")
    try:
        demo_e2e.verificar_base_local(configuracion.database_url, configuracion.entorno)
    except demo_e2e.ErrorBaseNoLocal as error:
        sys.exit(str(error))
    with obtener_fabrica_sesiones()() as session:
        # Reutiliza la carga de ligas/jugadores/valores del seed del E2E, pero sin su usuario
        # (cargar_demo_e2e crea otro usuario); se borra y se crea el ficticio de este script.
        demo_e2e.cargar_demo_e2e(session, configuracion.demo_contrasena)
        otro = session.scalars(select(Usuario).where(Usuario.email != EMAIL)).all()
        for usuario in otro:
            session.query(Seguimiento).filter(Seguimiento.usuario_id == usuario.id).delete()
            session.delete(usuario)
        usuario = session.scalars(select(Usuario).where(Usuario.email == EMAIL)).one_or_none()
        if usuario is None:
            usuario = Usuario(email=EMAIL, terminos_aceptados_en=ahora_utc())
            session.add(usuario)
        usuario.nombre = NOMBRE
        usuario.rol = Rol.director_tecnico
        usuario.club = CLUB
        usuario.hash_contrasena = hashear_contrasena(configuracion.demo_contrasena)
        session.flush()
        session.query(Seguimiento).filter(Seguimiento.usuario_id == usuario.id).delete()
        for parte in SEGUIDOS_INICIALES:
            jugador = session.scalars(select(Jugador).where(Jugador.nombre.ilike(f"%{parte}%"))).first()
            if jugador is not None:
                session.add(Seguimiento(usuario_id=usuario.id, jugador_id=jugador.id))
        session.commit()
    print(f"Listo: {EMAIL} / club {CLUB} / {len(SEGUIDOS_INICIALES)} jugadores en seguimiento")


if __name__ == "__main__":
    main()
