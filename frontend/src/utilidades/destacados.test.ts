import type { JugadorResumen, Liga } from '../tipos/api';
import {
  consultaDestacados,
  consultasPorLiga,
  etiquetasDestacados,
  filtrarDestacados,
} from './destacados';

describe('BUS-011 consultaDestacados (RN-050)', () => {
  it('test_bus_011_sin_liga_no_hay_destacados', () => {
    expect(consultaDestacados(new URLSearchParams('posicion=defensor&ver=1'))).toBeNull();
  });

  it('test_bus_011_pide_los_3_de_mayor_rating_con_900_minutos', () => {
    const consulta = consultaDestacados(
      new URLSearchParams('posicion=defensor&liga_id=2&edad_min=20&ver=1&pagina=3&orden=valor'),
    )!;
    expect(consulta.get('posicion')).toBe('defensor');
    expect(consulta.get('liga_id')).toBe('2');
    expect(consulta.get('edad_min')).toBe('20');
    expect(consulta.get('orden')).toBe('rating');
    expect(consulta.get('minutos_min')).toBe('900');
    expect(consulta.get('pagina')).toBe('1');
    expect(consulta.get('tamano')).toBe('3');
    expect(consulta.has('ver')).toBe(false);
  });

  it('test_bus_011_respeta_un_minimo_de_minutos_mayor', () => {
    const consulta = consultaDestacados(new URLSearchParams('liga_id=2&minutos_min=1500'))!;
    expect(consulta.get('minutos_min')).toBe('1500');
  });

  it('test_bus_011_un_minimo_menor_sube_a_900', () => {
    const consulta = consultaDestacados(new URLSearchParams('liga_id=2&minutos_min=300'))!;
    expect(consulta.get('minutos_min')).toBe('900');
  });
});

describe('BUS-011 filtrarDestacados', () => {
  const j = (id: number, rating: number | null) => ({ id, rating }) as JugadorResumen;

  it('test_bus_011_descarta_los_que_no_tienen_rating', () => {
    expect(filtrarDestacados([j(1, 7.1), j(2, null), j(3, 6.5)]).map((x) => x.id)).toEqual([1, 3]);
  });

  it('test_bus_011_como_maximo_3', () => {
    expect(filtrarDestacados([j(1, 8), j(2, 7), j(3, 6), j(4, 5)])).toHaveLength(3);
  });
});

describe('UI-016 etiquetasDestacados', () => {
  const d = (id: number, rating: number | null, minutos: number | null, pases: number | null) =>
    ({ id, rating, minutos_jugados: minutos, pases_precision_pct: pases }) as JugadorResumen;

  it('test_ui_016_puesto_en_rating_y_lo_que_lidera_entre_los_destacados', () => {
    const etiquetas = etiquetasDestacados([
      d(1, 6.88, 3237, 76),
      d(2, 6.88, 1587, 72),
      d(3, 6.87, 2856, 83),
    ]);
    expect(etiquetas.get(1)).toEqual(['#1 en rating', 'Más minutos']);
    expect(etiquetas.get(2)).toEqual(['#2 en rating']);
    expect(etiquetas.get(3)).toEqual(['#3 en rating', 'Mejor % de pases']);
  });

  it('test_ui_016_un_empate_o_un_dato_faltante_no_lleva_etiqueta_extra', () => {
    const etiquetas = etiquetasDestacados([d(1, 7, 2000, null), d(2, 6.5, 2000, null)]);
    expect(etiquetas.get(1)).toEqual(['#1 en rating']);
    expect(etiquetas.get(2)).toEqual(['#2 en rating']);
  });

  it('test_ui_016_con_un_solo_destacado_solo_va_el_puesto', () => {
    expect(etiquetasDestacados([d(1, 7, 2000, 80)]).get(1)).toEqual(['#1 en rating']);
  });
});

describe('BUS-011 consultasPorLiga (RN-050 sin liga)', () => {
  const ligas = [
    { id: 1, nombre: 'Liga Profesional', cobertura: 'completa', temporada_actual: 2026 },
    { id: 2, nombre: 'Primera Nacional', cobertura: 'completa', temporada_actual: 2026 },
  ] as Liga[];

  it('test_ui_021_no_pide_a_las_ligas_sin_datos', () => {
    const conSinDatos = [
      ...ligas,
      { id: 3, nombre: 'Primera C', cobertura: 'sin_datos', temporada_actual: 2026 },
    ] as Liga[];
    const consultas = consultasPorLiga(new URLSearchParams('ver=1'), conSinDatos);
    expect(consultas.map((c) => c.get('liga_id'))).toEqual(['1', '2']);
  });

  it('test_bus_011_un_pedido_por_liga_con_el_mejor_de_cada_una', () => {
    const consultas = consultasPorLiga(new URLSearchParams('posicion=defensor&ver=1'), ligas);
    expect(consultas.map((c) => c.get('liga_id'))).toEqual(['1', '2']);
    for (const c of consultas) {
      expect(c.get('posicion')).toBe('defensor');
      expect(c.get('orden')).toBe('rating');
      expect(c.get('minutos_min')).toBe('900');
      expect(c.get('tamano')).toBe('1');
    }
  });
});
