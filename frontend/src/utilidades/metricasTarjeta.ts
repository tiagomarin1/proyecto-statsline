import type { MetricaPercentil, Posicion } from '../tipos/api';

/** JUG-008: las métricas que puede mostrar una tarjeta. */
export type MetricaTarjeta =
  MetricaPercentil | 'minutos_jugados' | 'partidos_jugados' | 'goles' | 'asistencias';

/** RN-053: las 4 métricas de la tarjeta según la posición, en orden. */
export const METRICAS_POR_POSICION: Record<Posicion | 'nd', MetricaTarjeta[]> = {
  delantero: ['goles', 'asistencias', 'duelos_ganados_pct', 'minutos_jugados'],
  mediocampista: [
    'pases_precision_pct',
    'recuperaciones_por_partido',
    'duelos_ganados_pct',
    'asistencias',
  ],
  defensor: [
    'duelos_ganados_pct',
    'recuperaciones_por_partido',
    'pases_precision_pct',
    'minutos_jugados',
  ],
  // Las fuentes no traen atajadas: duelos y recuperaciones no dicen nada de un arquero
  arquero: ['minutos_jugados', 'partidos_jugados', 'rating', 'pases_precision_pct'],
  nd: [
    'minutos_jugados',
    'pases_precision_pct',
    'duelos_ganados_pct',
    'recuperaciones_por_partido',
  ],
};

export const metricasDeLaTarjeta = (posicion: Posicion | null) =>
  METRICAS_POR_POSICION[posicion ?? 'nd'];

/** Cómo se rotula y se formatea cada métrica en la tarjeta. */
export const FORMATO_METRICA: Record<
  MetricaTarjeta,
  { etiqueta: string; sufijo?: string; decimales?: number }
> = {
  minutos_jugados: { etiqueta: 'Minutos' },
  partidos_jugados: { etiqueta: 'Partidos' },
  goles: { etiqueta: 'Goles' },
  asistencias: { etiqueta: 'Asistencias' },
  pases_precision_pct: { etiqueta: '% pases', sufijo: '%' },
  duelos_ganados_pct: { etiqueta: '% duelos', sufijo: '%' },
  recuperaciones_por_partido: { etiqueta: 'Recup. por partido', decimales: 1 },
  rating: { etiqueta: 'Rating', decimales: 2 },
};

const CON_PERCENTIL: MetricaTarjeta[] = [
  'pases_precision_pct',
  'duelos_ganados_pct',
  'recuperaciones_por_partido',
  'rating',
];

export const tienePercentil = (m: MetricaTarjeta): m is MetricaPercentil =>
  CON_PERCENTIL.includes(m);
