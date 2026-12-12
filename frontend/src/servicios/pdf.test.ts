import { armarContenidoPdf } from '../utilidades/pdfComparacion';
import { armarContenidoFicha } from '../utilidades/pdfFicha';
import type { FichaJugador } from '../tipos/api';
import { generarPdf, generarPdfFicha } from './pdf';

const liga = { id: 1, nombre: 'Liga Profesional', cobertura: 'completa' as const };
const jugador = (id: number, nombre_completo: string) => ({
  id,
  nombre: 'X.',
  nombre_completo,
  posicion: 'defensor' as const,
  edad: 24,
  equipo: 'Club',
  liga,
  temporada: 2026,
  valor_mercado_eur: id === 1 ? 900_000 : null,
});

describe('CMP-002: humo del PDF', () => {
  it('genera un Blob PDF (empieza con %PDF) de 1 o 2 páginas', async () => {
    const contenido = armarContenidoPdf({
      comparacion: {
        jugadores: [jugador(1, 'Ángel Fabián Di María Hernández'), jugador(2, 'Ñandú Pérez')],
        filas: [
          { metrica: 'goles', etiqueta: 'Goles', valores: [3, null], mejor: [], peor: [] },
          { metrica: 'rating', etiqueta: 'Rating', valores: [7, 6.5], mejor: [1], peor: [2] },
        ],
        metricas_ganadas: {},
        diferencia_valor_eur: null,
        mas_barato_id: null,
        aviso_fuentes: null,
      },
      club: 'Deportivo Norte',
      fecha: new Date(2026, 10, 27),
      busqueda: ['Defensor', 'Liga Profesional'],
      notas: 'Ver en vivo el sábado. '.repeat(20),
    });
    const { blob, paginas } = await generarPdf(contenido);
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
    // jsdom no trae Blob.arrayBuffer(): se lee con FileReader
    const bytes = await new Promise<ArrayBuffer>((resolver) => {
      const lector = new FileReader();
      lector.onload = () => resolver(lector.result as ArrayBuffer);
      lector.readAsArrayBuffer(blob.slice(0, 4));
    });
    const inicio = new TextDecoder().decode(new Uint8Array(bytes));
    expect(inicio).toBe('%PDF');
    expect(paginas).toBeGreaterThanOrEqual(1);
    expect(paginas).toBeLessThanOrEqual(2);
  });
});

describe('JUG-009: dibujo del PDF de la ficha', () => {
  const M = {
    partidos_jugados: 24,
    minutos_jugados: 1707,
    goles: 2,
    asistencias: 4,
    pases_precision_pct: 88,
    duelos_ganados_pct: 66,
    recuperaciones_por_partido: 0.8,
    rating: 7.49,
  };
  const FICHA: FichaJugador = {
    id: 5,
    nombre: 'L. Paredes',
    nombre_completo: 'Leandro Daniel Paredes',
    posicion: 'mediocampista',
    edad: 32,
    fecha_nacimiento: '1994-06-29',
    nacionalidad: 'Argentina',
    equipo: 'Boca Juniors',
    liga,
    temporada: 2026,
    metricas: M,
    promedios_posicion: { ...M, minutos_jugados: 1228, pases_precision_pct: 79, rating: 6.8 },
    valor_mercado: { eur: 6_000_000, fecha: '2026-07-06', fuente: 'Transfermarkt' },
    en_seguimiento: true,
    coincidencia: null,
    trayectoria: null,
    percentiles: {
      pases_precision_pct: 92,
      duelos_ganados_pct: 81,
      recuperaciones_por_partido: 12,
      rating: 95,
    },
    seguimiento: {
      estado: 'ofrecido_por_representante',
      origen: 'Representante Pérez',
      notas: 'Buen pase largo. Pierde duelos aéreos y le cuesta volver. '.repeat(3),
      video_url: 'https://www.youtube.com/watch?v=ejemplo',
      actualizado_en: null,
    },
  };

  it('test_jug_009_es_un_pdf_de_una_hoja', async () => {
    const contenido = armarContenidoFicha({
      ficha: FICHA,
      club: 'Deportivo Norte',
      fecha: new Date(2026, 11, 12),
    });
    const { blob, paginas } = await generarPdfFicha(contenido);
    expect(blob.type).toBe('application/pdf');
    expect(paginas).toBe(1);
  });
});
