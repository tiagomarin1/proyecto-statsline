import type { JugadorResumen } from '../tipos/api';

/** RN-050: cuántos destacados se muestran y desde cuántos minutos cuenta el rating. */
export const CANTIDAD_DESTACADOS = 3;
export const MINUTOS_MIN_DESTACADO = 900;

/** BUS-011: los filtros de la búsqueda, ordenados por rating y con el mínimo de minutos de
 *  RN-050. Sin liga no hay destacados (RN-029): devuelve null. */
export function consultaDestacados(params: URLSearchParams): URLSearchParams | null {
  if (!params.get('liga_id')) return null;
  const consulta = new URLSearchParams(params);
  consulta.delete('ver');
  const minutosUsuario = Number(consulta.get('minutos_min') ?? 0);
  consulta.set('minutos_min', String(Math.max(MINUTOS_MIN_DESTACADO, minutosUsuario)));
  consulta.set('orden', 'rating');
  consulta.set('pagina', '1');
  consulta.set('tamano', String(CANTIDAD_DESTACADOS));
  return consulta;
}

/** El backend deja los rating nulos al final (RN-021): un jugador sin rating no es destacado. */
export function filtrarDestacados(jugadores: JugadorResumen[]): JugadorResumen[] {
  return jugadores.filter((j) => j.rating !== null).slice(0, CANTIDAD_DESTACADOS);
}
