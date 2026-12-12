import { diferenciaConPromedio } from './promedio';

describe('UI-020 diferenciaConPromedio', () => {
  it('test_ui_020_los_porcentajes_en_puntos', () => {
    expect(diferenciaConPromedio(77, 68, true)).toEqual({
      texto: '+9 pts sobre el promedio',
      clase: 'sobre',
    });
    expect(diferenciaConPromedio(60, 68, true)).toEqual({
      texto: '−8 pts bajo el promedio',
      clase: 'bajo',
    });
  });

  it('test_ui_020_las_demas_metricas_con_signo', () => {
    expect(diferenciaConPromedio(14, 12.7, false)?.texto).toBe('+1,3 sobre el promedio');
    expect(diferenciaConPromedio(0.2, 0.3, false)?.texto).toBe('−0,1 bajo el promedio');
  });

  it('test_ui_020_igual_o_sin_promedio', () => {
    expect(diferenciaConPromedio(2, 2, false)).toEqual({ texto: 'En el promedio', clase: 'igual' });
    expect(diferenciaConPromedio(2, null, false)).toBeNull();
  });
});

describe('UI-023 diferenciaConPromedio con decimales', () => {
  it('test_ui_023_los_minutos_sin_decimales', () => {
    expect(diferenciaConPromedio(1560, 1141.6, false, 0)?.texto).toBe('+418 sobre el promedio');
  });
});
