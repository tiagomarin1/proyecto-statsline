import { formatearNumero } from './formato';

/** UI-010 y UI-020: cuánto está el valor sobre o bajo el promedio de la posición (RN-015), con
 *  signo. Los porcentajes se dicen en puntos ("+9 pts"). Resta de los dos valores ya redondeados
 *  (RN-018); sin promedio no hay comparación. */
export function diferenciaConPromedio(
  valor: number,
  promedio: number | null,
  esPorcentaje: boolean,
  /** UI-023: los minutos se comparan sin decimales */
  decimales = 2,
): { texto: string; clase: 'sobre' | 'bajo' | 'igual' } | null {
  if (promedio === null) return null;
  const escala = 10 ** decimales;
  const dif = Math.round((valor - promedio) * escala) / escala;
  if (dif === 0) return { texto: 'En el promedio', clase: 'igual' };
  const cuanto = `${formatearNumero(Math.abs(dif))}${esPorcentaje ? ' pts' : ''}`;
  return dif > 0
    ? { texto: `+${cuanto} sobre el promedio`, clase: 'sobre' }
    : { texto: `−${cuanto} bajo el promedio`, clase: 'bajo' };
}
