import type { Metricas } from '../tipos/api';

/** UI-023: `decimales` fija cuántos lleva el valor, su promedio y la diferencia ("7,50", "2,0",
 *  minutos sin decimales). */
export const METRICAS_FICHA: {
  clave: keyof Metricas;
  label: string;
  sufijo?: string;
  decimales?: number;
}[] = [
  { clave: 'partidos_jugados', label: 'Partidos jugados' },
  { clave: 'minutos_jugados', label: 'Minutos jugados', decimales: 0 },
  { clave: 'goles', label: 'Goles' },
  { clave: 'asistencias', label: 'Asistencias' },
  { clave: 'pases_precision_pct', label: '% pases completados', sufijo: '%' },
  { clave: 'duelos_ganados_pct', label: 'Duelos ganados', sufijo: '%' },
  { clave: 'recuperaciones_por_partido', label: 'Recuperaciones por partido', decimales: 1 },
  { clave: 'rating', label: 'Rating', decimales: 2 },
];
