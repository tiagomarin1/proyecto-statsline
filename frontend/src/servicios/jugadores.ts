import type { FichaJugador, JugadorResumen, Liga, RespuestaBusqueda } from '../tipos/api';
import { filtrarDestacados } from '../utilidades/destacados';
import { pedirApi } from './api';

export const listarLigas = () => pedirApi<Liga[]>('/ligas');

/** Recibe los filtros tal cual están en la URL de /buscar; los vacíos ya no viajan. */
export const buscarJugadores = (filtros: URLSearchParams) =>
  pedirApi<RespuestaBusqueda>(`/jugadores?${filtros}`);

/** BUS-011: recibe la consulta de `consultaDestacados` y devuelve solo los destacados (RN-050). */
export const buscarDestacados = (consulta: URLSearchParams): Promise<JugadorResumen[]> =>
  buscarJugadores(consulta).then((r) => filtrarDestacados(r.resultados));

/** UI-024: los destacados del ascenso de la pantalla de filtros (RN-054), en un solo pedido. */
export const buscarDestacadosAscenso = () =>
  pedirApi<JugadorResumen[]>('/jugadores/destacados/ascenso');

/** Los filtros opcionales hacen que el backend calcule la coincidencia (RN-012). */
export const obtenerFicha = (id: string, filtros: URLSearchParams) =>
  pedirApi<FichaJugador>(`/jugadores/${id}?${filtros}`);
