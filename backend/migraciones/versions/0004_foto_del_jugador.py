"""Foto del jugador (JUG-006): `jugador.foto_url`.

- `jugador.foto_url`: la URL de la foto en la fuente (API-Football o Sportmonks). NULL = sin foto;
  la UI muestra las iniciales. No se guardan imágenes.

Downgrade: borra la columna.

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-11
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("jugador", sa.Column("foto_url", sa.String(length=500), nullable=True))


def downgrade() -> None:
    op.drop_column("jugador", "foto_url")
