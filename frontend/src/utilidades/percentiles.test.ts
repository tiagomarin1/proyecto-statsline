import type { Percentiles } from '../tipos/api';
import { bandaPercentil, fortalezasYDebilidad, textoPercentil } from './percentiles';

describe('JUG-007 bandaPercentil (RN-051)', () => {
  it('test_jug007_bandas', () => {
    expect(bandaPercentil(100)).toBe('alto');
    expect(bandaPercentil(75)).toBe('alto');
    expect(bandaPercentil(74)).toBe('medio');
    expect(bandaPercentil(26)).toBe('medio');
    expect(bandaPercentil(25)).toBe('bajo');
    expect(bandaPercentil(0)).toBe('bajo');
  });

  it('test_jug007_sin_percentil_no_hay_banda', () => {
    expect(bandaPercentil(null)).toBeNull();
    expect(bandaPercentil(undefined)).toBeNull();
  });
});

describe('JUG-007 textoPercentil', () => {
  it('test_jug007_dice_contra_quien_se_compara', () => {
    expect(textoPercentil(90, 'defensor', 'Liga Profesional')).toBe(
      'Percentil 90 entre defensores de Liga Profesional',
    );
  });

  it('test_jug007_sin_posicion_no_nombra_el_puesto', () => {
    expect(textoPercentil(90, null, 'Liga Profesional')).toBe('Percentil 90 en Liga Profesional');
  });
});

describe('UI-019 fortalezasYDebilidad (RN-052)', () => {
  const p = (
    rating: number | null,
    pases: number | null,
    duelos: number | null,
    recup: number | null,
  ) =>
    ({
      rating,
      pases_precision_pct: pases,
      duelos_ganados_pct: duelos,
      recuperaciones_por_partido: recup,
    }) as Percentiles;

  it('test_ui_019_ejemplo_de_la_regla', () => {
    expect(fortalezasYDebilidad(p(90, 80, 40, 20))).toEqual({
      fortalezas: ['rating', 'pases_precision_pct'],
      debilidad: 'recuperaciones_por_partido',
    });
  });

  it('test_ui_019_solo_cuentan_las_bandas_alta_y_baja', () => {
    expect(fortalezasYDebilidad(p(74, 50, 30, 26))).toEqual({ fortalezas: [], debilidad: null });
  });

  it('test_ui_019_como_maximo_2_fortalezas_y_empate_en_el_orden_de_la_regla', () => {
    expect(fortalezasYDebilidad(p(90, 90, 95, 90)).fortalezas).toEqual([
      'duelos_ganados_pct',
      'rating',
    ]);
  });

  it('test_ui_019_sin_percentiles_no_hay_nada', () => {
    expect(fortalezasYDebilidad(p(null, null, null, null))).toEqual({
      fortalezas: [],
      debilidad: null,
    });
    expect(fortalezasYDebilidad(undefined)).toEqual({ fortalezas: [], debilidad: null });
  });
});
