import type { MetricaPercentil, Percentiles, Posicion } from '../tipos/api';

/** RN-051: banda de color de un percentil. */
export type BandaPercentil = 'alto' | 'medio' | 'bajo';

const DESDE_ALTO = 75;
const HASTA_BAJO = 25;

export function bandaPercentil(percentil: number | null | undefined): BandaPercentil | null {
  if (percentil === null || percentil === undefined) return null;
  if (percentil >= DESDE_ALTO) return 'alto';
  if (percentil <= HASTA_BAJO) return 'bajo';
  return 'medio';
}

const POSICIONES_PLURAL: Record<Posicion, string> = {
  arquero: 'arqueros',
  defensor: 'defensores',
  mediocampista: 'mediocampistas',
  delantero: 'delanteros',
};

/** "Percentil 90 entre defensores de Liga Profesional": contra quién se compara (RN-051). */
export function textoPercentil(percentil: number, posicion: Posicion | null, liga: string) {
  return posicion
    ? `Percentil ${percentil} entre ${POSICIONES_PLURAL[posicion]} de ${liga}`
    : `Percentil ${percentil} en ${liga}`;
}

/** RN-052: el orden para desempatar. */
export const ORDEN_METRICAS: MetricaPercentil[] = [
  'rating',
  'pases_precision_pct',
  'duelos_ganados_pct',
  'recuperaciones_por_partido',
];

export const NOMBRES_METRICA: Record<MetricaPercentil, string> = {
  rating: 'Rating',
  pases_precision_pct: '% de pases',
  duelos_ganados_pct: '% de duelos',
  recuperaciones_por_partido: 'Recuperaciones por partido',
};

const MAX_FORTALEZAS = 2;

/** RN-052: hasta 2 fortalezas (banda alta, de mayor a menor) y una debilidad (banda baja, la
 *  menor). Empates en el orden de ORDEN_METRICAS. */
export function fortalezasYDebilidad(percentiles: Percentiles | undefined): {
  fortalezas: MetricaPercentil[];
  debilidad: MetricaPercentil | null;
} {
  const conDato = ORDEN_METRICAS.filter((m) => percentiles?.[m] != null).map((m) => ({
    metrica: m,
    percentil: percentiles![m]!,
  }));
  // sort es estable: con el mismo percentil queda el orden de ORDEN_METRICAS
  const fortalezas = [...conDato]
    .sort((a, b) => b.percentil - a.percentil)
    .filter((x) => bandaPercentil(x.percentil) === 'alto')
    .slice(0, MAX_FORTALEZAS)
    .map((x) => x.metrica);
  const debil = [...conDato]
    .sort((a, b) => a.percentil - b.percentil)
    .find((x) => bandaPercentil(x.percentil) === 'bajo');
  return { fortalezas, debilidad: debil?.metrica ?? null };
}
