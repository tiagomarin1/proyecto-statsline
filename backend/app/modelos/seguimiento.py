from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.modelos.base import Base, Id, columna_creado_en
from app.modelos.enums import EstadoSeguimiento

# SEG-003: límites de lo que el usuario escribe
ORIGEN_LARGO_MAXIMO = 120
NOTAS_LARGO_MAXIMO = 2000
VIDEO_URL_LARGO_MAXIMO = 500


class Seguimiento(Base):
    """Jugador guardado en la lista de seguimiento de un usuario (RN-026).

    La PK compuesta garantiza que un jugador aparezca una sola vez por usuario. SEG-003: cada
    fila guarda además el estado (RN-055), quién lo acercó, las notas y un link de video, que son
    solo de ese usuario.
    """

    __tablename__ = "seguimiento"
    __table_args__ = (
        CheckConstraint(
            "estado IN ('seguido', 'visto_en_vivo', 'ofrecido_por_representante', 'descartado')",
            name="estado",
        ),
    )

    usuario_id: Mapped[int] = mapped_column(Id, ForeignKey("usuario.id"), primary_key=True)
    jugador_id: Mapped[int] = mapped_column(Id, ForeignKey("jugador.id"), primary_key=True)
    # La lista se ordena por este campo, del más reciente al más viejo
    creado_en: Mapped[datetime] = columna_creado_en()
    estado: Mapped[EstadoSeguimiento] = mapped_column(
        String(30), default=EstadoSeguimiento.seguido, server_default=EstadoSeguimiento.seguido
    )
    origen: Mapped[str | None] = mapped_column(String(ORIGEN_LARGO_MAXIMO))
    notas: Mapped[str | None] = mapped_column(Text)
    video_url: Mapped[str | None] = mapped_column(String(VIDEO_URL_LARGO_MAXIMO))
    # Última vez que el usuario cambió estado, origen, notas o video. NULL si nunca
    actualizado_en: Mapped[datetime | None] = mapped_column(DateTime)
