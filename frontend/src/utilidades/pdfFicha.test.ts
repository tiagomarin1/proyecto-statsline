import type { FichaJugador } from '../tipos/api';
import { armarContenidoFicha, nombreArchivoFicha } from './pdfFicha';

const METRICAS = {
  partidos_jugados: 20,
  minutos_jugados: 1560,
  goles: 3,
  asistencias: 2,
  pases_precision_pct: 72,
  duelos_ganados_pct: 61.5,
  recuperaciones_por_partido: 2.6,
  rating: 7.5,
};

const FICHA: FichaJugador = {
  id: 7,
  nombre: 'N. Ferreyra',
  nombre_completo: 'Nahuel Ferreyra',
  posicion: 'defensor',
  edad: 23,
  fecha_nacimiento: '2003-01-01',
  nacionalidad: 'Argentina',
  equipo: 'Deportivo Norte',
  liga: { id: 2, nombre: 'Primera Nacional', cobertura: 'completa' },
  temporada: 2025,
  metricas: METRICAS,
  promedios_posicion: { ...METRICAS, pases_precision_pct: 68, minutos_jugados: 1141.6 },
  valor_mercado: { eur: 1_200_000, fecha: '2026-07-06', fuente: 'Transfermarkt' },
  en_seguimiento: true,
  coincidencia: null,
  trayectoria: null,
  percentiles: {
    pases_precision_pct: 80,
    duelos_ganados_pct: 20,
    recuperaciones_por_partido: 50,
    rating: 90,
  },
  seguimiento: {
    estado: 'ofrecido_por_representante',
    origen: 'Representante Pérez',
    notas: 'Pierde duelos aéreos',
    video_url: 'https://youtu.be/x',
    actualizado_en: null,
  },
};

const base = { ficha: FICHA, club: 'Club Demo', fecha: new Date(2026, 11, 12) };

describe('JUG-009: contenido del PDF de la ficha', () => {
  it('test_jug_009_nombre_del_archivo', () => {
    expect(nombreArchivoFicha('Nahuel Ferreyra')).toBe('StatsLine - Nahuel Ferreyra.pdf');
    expect(nombreArchivoFicha('A/B: "C"')).toBe('StatsLine - A B C.pdf');
  });

  it('test_jug_009_datos_del_jugador_con_temporada', () => {
    const c = armarContenidoFicha(base);
    expect(c.encabezado).toEqual({ club: 'Club Demo', fecha: '12/12/2026' });
    expect(c.jugador).toEqual({
      nombre: 'Nahuel Ferreyra',
      linea: 'Defensor · 23 años · Argentina',
      club: 'Deportivo Norte · Primera Nacional · Temporada 2025',
      cobertura: null,
      valor: 'EUR 1.200.000',
    });
  });

  it('test_jug_009_metricas_con_percentil_y_promedio', () => {
    const c = armarContenidoFicha(base);
    const pases = c.metricas.find((m) => m.etiqueta === '% pases completados')!;
    expect(pases).toEqual({
      etiqueta: '% pases completados',
      valor: '72%',
      percentil: 'Percentil 80 · alto',
      vsPromedio: '+4 pts sobre el promedio',
    });
    const minutos = c.metricas.find((m) => m.etiqueta === 'Minutos jugados')!;
    expect(minutos.valor).toBe('1.560');
    expect(minutos.vsPromedio).toBe('+418 sobre el promedio');
    expect(c.metricas.find((m) => m.etiqueta === 'Rating')!.valor).toBe('7,50');
  });

  it('test_jug_009_fortalezas_debilidad_y_notas', () => {
    const c = armarContenidoFicha(base);
    expect(c.fortalezas).toMatch(/Rating/);
    expect(c.debilidad).toMatch(/duelos/i);
    expect(c.seguimiento).toEqual({
      estado: 'Ofrecido por representante',
      origen: 'Representante Pérez',
      notas: 'Pierde duelos aéreos',
      video: 'https://youtu.be/x',
    });
  });

  it('test_jug_009_dato_faltante_y_sin_seguimiento', () => {
    const c = armarContenidoFicha({
      ...base,
      ficha: {
        ...FICHA,
        valor_mercado: null,
        metricas: { ...METRICAS, rating: null },
        liga: { ...FICHA.liga, cobertura: 'basica' },
        seguimiento: null,
      },
    });
    expect(c.jugador.valor).toBe('Dato no disponible');
    expect(c.jugador.cobertura).toMatch(/Datos básicos/);
    const rating = c.metricas.find((m) => m.etiqueta === 'Rating')!;
    expect(rating.valor).toBe('Dato no disponible');
    expect(rating.vsPromedio).toBeNull();
    expect(c.seguimiento).toBeNull();
    expect(JSON.stringify(c)).not.toMatch(/API-Football|Sportmonks/);
  });
});
