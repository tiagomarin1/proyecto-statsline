import type {
  CambiosSeguimiento,
  DatosSeguimiento,
  JugadorSeguido,
  RespuestaSeguimiento,
} from '../tipos/api';
import { pedirApi } from './api';

export const listarSeguimiento = () => pedirApi<JugadorSeguido[]>('/seguimiento');

/** SEG-003: estado, quién lo acercó, notas y video de un jugador de la lista. */
export const actualizarSeguimiento = (jugador_id: number, cambios: CambiosSeguimiento) =>
  pedirApi<DatosSeguimiento>(`/seguimiento/${jugador_id}`, {
    method: 'PATCH',
    body: JSON.stringify(cambios),
  });

export const seguirJugador = (jugador_id: number) =>
  pedirApi<RespuestaSeguimiento>('/seguimiento', {
    method: 'POST',
    body: JSON.stringify({ jugador_id }),
  });

export const dejarDeSeguir = (jugador_id: number) =>
  pedirApi<void>(`/seguimiento/${jugador_id}`, { method: 'DELETE' });

/** Agrega o quita según el estado actual y devuelve el texto para el aviso. */
export async function alternarSeguimiento(jugador: {
  id: number;
  nombre_completo: string;
  en_seguimiento: boolean;
}) {
  if (jugador.en_seguimiento) {
    await dejarDeSeguir(jugador.id);
    return `${jugador.nombre_completo} salió de la lista de seguimiento.`;
  }
  const { aviso } = await seguirJugador(jugador.id);
  return aviso ?? `${jugador.nombre_completo} quedó guardado en la lista de seguimiento.`;
}
