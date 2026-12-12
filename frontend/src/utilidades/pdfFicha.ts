/** JUG-009: arma el contenido del PDF de la ficha para la comisión (función pura). Lo dibuja
 *  servicios/pdf.ts. Con la temporada (UI-025), sin nombres de proveedores (RN-014). */
import type { FichaJugador, MetricaPercentil } from '../tipos/api';
import {
  ESTADOS_SEGUIMIENTO,
  formatearConDecimales,
  formatearEur,
  formatearNumero,
  POSICIONES,
} from './formato';
import { METRICAS_FICHA } from './metricasFicha';
import { textoSeguro } from './pdfComparacion';
import { bandaPercentil, fortalezasYDebilidad, NOMBRES_METRICA } from './percentiles';
import { diferenciaConPromedio } from './promedio';

const DATO_NO_DISPONIBLE = 'Dato no disponible'; // RN-008

export interface MetricaPdfFicha {
  etiqueta: string;
  valor: string;
  /** "Percentil 80 · alto"; null si no es comparable (RN-051) */
  percentil: string | null;
  /** "+4 pts sobre el promedio"; null sin dato o sin promedio (RN-015) */
  vsPromedio: string | null;
}

export interface ContenidoPdfFicha {
  nombreArchivo: string;
  encabezado: { club: string | null; fecha: string };
  jugador: {
    nombre: string;
    linea: string;
    club: string;
    cobertura: string | null;
    valor: string;
  };
  metricas: MetricaPdfFicha[];
  fortalezas: string | null;
  debilidad: string | null;
  seguimiento: {
    estado: string;
    origen: string | null;
    notas: string | null;
    video: string | null;
  } | null;
  pie: string;
}

const dos = (n: number) => String(n).padStart(2, '0');
const fechaCorta = (f: Date) => `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()}`;

/** "StatsLine - Nahuel Ferreyra.pdf", sin los caracteres que no puede llevar un archivo. */
export function nombreArchivoFicha(nombre: string): string {
  const limpio = nombre
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `StatsLine - ${limpio}.pdf`;
}

/** El signo menos tipográfico no está en la fuente del PDF: va el guion medio. */
const seguro = (texto: string) => textoSeguro(texto.replace(/\u2212/g, '–'));

function enumerar(metricas: MetricaPercentil[]) {
  const nombres = metricas.map((m) => NOMBRES_METRICA[m]);
  return nombres.length > 1
    ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
    : (nombres[0] ?? '');
}

export function armarContenidoFicha({
  ficha,
  club,
  fecha,
}: {
  ficha: FichaJugador;
  club: string | null | undefined;
  fecha: Date;
}): ContenidoPdfFicha {
  const datos = [
    ficha.posicion ? (POSICIONES[ficha.posicion] as string) : 'Posición no disponible',
    ficha.edad !== null ? `${ficha.edad} años` : 'Edad no disponible',
    ficha.nacionalidad,
  ].filter(Boolean);
  const metricas = METRICAS_FICHA.map((m): MetricaPdfFicha => {
    const valor = ficha.metricas[m.clave];
    const promedio = ficha.promedios_posicion[m.clave];
    const percentil = (ficha.percentiles?.[m.clave as MetricaPercentil] ?? null) as number | null;
    const banda = bandaPercentil(percentil);
    const dif =
      valor === null
        ? null
        : diferenciaConPromedio(valor, promedio, m.sufijo === '%', m.decimales ?? 2);
    return {
      etiqueta: m.label,
      valor:
        valor === null
          ? DATO_NO_DISPONIBLE
          : `${m.decimales === undefined ? formatearNumero(valor) : formatearConDecimales(valor, m.decimales)}${m.sufijo ?? ''}`,
      percentil: percentil !== null && banda ? `Percentil ${percentil} · ${banda}` : null,
      vsPromedio: dif ? seguro(dif.texto) : null,
    };
  });
  const { fortalezas, debilidad } = fortalezasYDebilidad(ficha.percentiles);
  const s = ficha.seguimiento;
  return {
    nombreArchivo: nombreArchivoFicha(ficha.nombre_completo),
    encabezado: { club: club?.trim() ? seguro(club.trim()) : null, fecha: fechaCorta(fecha) },
    jugador: {
      nombre: seguro(ficha.nombre_completo),
      linea: seguro(datos.join(' · ')),
      club: seguro(`${ficha.equipo} · ${ficha.liga.nombre} · Temporada ${ficha.temporada}`),
      cobertura:
        ficha.liga.cobertura === 'basica'
          ? 'Datos básicos: esta liga publica solo minutos, partidos y goles.'
          : null,
      valor: ficha.valor_mercado
        ? seguro(formatearEur(ficha.valor_mercado.eur))
        : DATO_NO_DISPONIBLE,
    },
    metricas,
    fortalezas: fortalezas.length ? `Fortalezas en su liga: ${enumerar(fortalezas)}.` : null,
    debilidad: debilidad ? `Debilidad en su liga: ${NOMBRES_METRICA[debilidad]}.` : null,
    seguimiento: s
      ? {
          estado: ESTADOS_SEGUIMIENTO[s.estado],
          origen: s.origen ? seguro(s.origen) : null,
          notas: s.notas ? seguro(s.notas) : null,
          video: s.video_url ? seguro(s.video_url) : null,
        }
      : null,
    pie: `Generado por StatsLine el ${fechaCorta(fecha)}. Datos de rendimiento de la temporada indicada; valor de referencia de Transfermarkt.`,
  };
}
