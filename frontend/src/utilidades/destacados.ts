import type { JugadorResumen, Liga } from '../tipos/api';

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

/** RN-050 sin liga elegida: un pedido por liga con datos, cada uno con su mejor jugador (tamaño 1). El
 *  rating nunca se ordena mezclando ligas de fuentes distintas (RN-029). */
export function consultasPorLiga(params: URLSearchParams, ligas: Liga[]): URLSearchParams[] {
  // UI-021: una liga sin datos no tiene rating: no se le pide nada
  return ligas
    .filter((liga) => liga.cobertura !== 'sin_datos')
    .map((liga) => {
      const conLiga = new URLSearchParams(params);
      conLiga.set('liga_id', String(liga.id));
      const consulta = consultaDestacados(conLiga)!;
      consulta.set('tamano', '1');
      return consulta;
    });
}

/** UI-016 sin liga: cada destacado es el mejor de su liga. */
export function etiquetasPorLiga(destacados: JugadorResumen[]): Map<number, string[]> {
  return new Map(destacados.map((j) => [j.id, [`Mejor rating · ${j.liga.nombre}`]]));
}

/** El único destacado con el valor más alto de una métrica; con empate o sin datos, ninguno. */
function lider(
  destacados: JugadorResumen[],
  valor: (j: JugadorResumen) => number | null,
): number | null {
  const conDato = destacados.filter((j) => valor(j) !== null);
  if (conDato.length < 2) return null;
  const maximo = Math.max(...conDato.map((j) => valor(j)!));
  const lideres = conDato.filter((j) => valor(j) === maximo);
  return lideres.length === 1 ? lideres[0].id : null;
}

/** UI-016: las etiquetas de cada destacado (vienen ordenados por rating, RN-021): su puesto en
 *  rating y, entre los destacados, si es el único con más minutos o mejor % de pases. */
export function etiquetasDestacados(destacados: JugadorResumen[]): Map<number, string[]> {
  const masMinutos = lider(destacados, (j) => j.minutos_jugados);
  const mejoresPases = lider(destacados, (j) => j.pases_precision_pct);
  return new Map(
    destacados.map((j, i) => [
      j.id,
      [
        `#${i + 1} en rating`,
        ...(j.id === masMinutos ? ['Más minutos'] : []),
        ...(j.id === mejoresPases ? ['Mejor % de pases'] : []),
      ],
    ]),
  );
}

/** El backend deja los rating nulos al final (RN-021): un jugador sin rating no es destacado. */
export function filtrarDestacados(jugadores: JugadorResumen[]): JugadorResumen[] {
  return jugadores.filter((j) => j.rating !== null).slice(0, CANTIDAD_DESTACADOS);
}

/** RN-054: la liga de primera división. El resto de las ligas del MVP son el ascenso. */
export const LIGA_PRIMERA = 'Liga Profesional';

/** RN-054: las ligas del ascenso que tienen datos, en el orden del selector. */
export function ligasDelAscenso(ligas: Liga[]): Liga[] {
  return ligas.filter((l) => l.nombre !== LIGA_PRIMERA && l.cobertura !== 'sin_datos');
}

/** RN-054: un pedido por liga del ascenso, con sus 3 de mayor rating y 900 minutos (RN-050). No
 *  depende de los filtros que se estén cargando. */
export function consultasDelAscenso(ligas: Liga[]): URLSearchParams[] {
  return ligasDelAscenso(ligas).map((l) =>
    consultaDestacados(new URLSearchParams({ liga_id: String(l.id) }))!,
  );
}

/** UI-023: "#1 en rating · Primera Nacional": el puesto dentro de su liga (RN-029). */
export function etiquetasAscenso(destacados: JugadorResumen[]): Map<number, string[]> {
  const puestos = new Map<number, number>();
  return new Map(
    destacados.map((j) => {
      const puesto = (puestos.get(j.liga.id) ?? 0) + 1;
      puestos.set(j.liga.id, puesto);
      return [j.id, [`#${puesto} en rating · ${j.liga.nombre}`]];
    }),
  );
}
