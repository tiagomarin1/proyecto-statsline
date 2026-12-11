import { useState } from 'react';

import type { Posicion } from '../tipos/api';
import { iniciales } from '../utilidades/formato';

interface Props {
  nombreCompleto: string;
  posicion: Posicion | null;
  /** JUG-006: sin foto, o si la foto no carga, se ven las iniciales (RN-008). */
  fotoUrl?: string | null;
  /** Clases extra, por ejemplo `avatar--xl` en la ficha. */
  className?: string;
}

/** Círculo del jugador (UI-010): su foto o sus iniciales, con el color de la posición. Es
 *  decorativo: el nombre completo ya está escrito al lado. */
export default function AvatarJugador({ nombreCompleto, posicion, fotoUrl, className }: Props) {
  const [fotoFallo, setFotoFallo] = useState(false);
  const conFoto = Boolean(fotoUrl) && !fotoFallo;
  return (
    <span
      className={['avatar', `avatar--${posicion ?? 'nd'}`, conFoto && 'avatar--foto', className]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      {conFoto ? (
        <img src={fotoUrl!} alt="" loading="lazy" onError={() => setFotoFallo(true)} />
      ) : (
        iniciales(nombreCompleto)
      )}
    </span>
  );
}
