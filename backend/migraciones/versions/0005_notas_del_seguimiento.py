"""Notas, estado, origen y video de cada jugador seguido (SEG-003, RN-055).

Cambio del modelo canónico aprobado por el PO el 12/12/2026.

- `seguimiento.estado`: RN-055, `seguido` por defecto (también para las filas que ya existen).
- `seguimiento.origen`: quién acercó al jugador (hasta 120 caracteres).
- `seguimiento.notas`: notas del usuario (TEXT; la API limita a 2.000 caracteres).
- `seguimiento.video_url`: link al video (hasta 500 caracteres).
- `seguimiento.actualizado_en`: última edición de esos datos.

Downgrade: borra las columnas y el CHECK.

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-12
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0005"
down_revision: str | None = "0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "seguimiento",
        sa.Column("estado", sa.String(length=30), nullable=False, server_default="seguido"),
    )
    op.add_column("seguimiento", sa.Column("origen", sa.String(length=120), nullable=True))
    op.add_column("seguimiento", sa.Column("notas", sa.Text(), nullable=True))
    op.add_column("seguimiento", sa.Column("video_url", sa.String(length=500), nullable=True))
    op.add_column("seguimiento", sa.Column("actualizado_en", sa.DateTime(), nullable=True))
    op.create_check_constraint(
        op.f("ck_seguimiento_estado"),
        "seguimiento",
        "estado IN ('seguido', 'visto_en_vivo', 'ofrecido_por_representante', 'descartado')",
    )


def downgrade() -> None:
    op.drop_constraint(op.f("ck_seguimiento_estado"), "seguimiento", type_="check")
    for columna in ("actualizado_en", "video_url", "notas", "origen", "estado"):
        op.drop_column("seguimiento", columna)
