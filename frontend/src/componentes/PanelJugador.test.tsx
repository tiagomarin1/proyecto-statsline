import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import type { JugadorResumen } from '../tipos/api';
import PanelJugador from './PanelJugador';

const JUGADOR: JugadorResumen = {
  id: 7,
  nombre: 'N. Ferreyra',
  nombre_completo: 'Nahuel Ferreyra',
  posicion: 'defensor',
  edad: 23,
  equipo: 'Deportivo Norte',
  liga: { id: 1, nombre: 'Liga Profesional', cobertura: 'completa' },
  temporada: 2026,
  minutos_jugados: 2410,
  pases_precision_pct: 72,
  duelos_ganados_pct: 61.5,
  recuperaciones_por_partido: 2.6,
  rating: 6.45,
  valor_mercado_eur: 850000,
  en_seguimiento: false,
  percentiles: {
    rating: 90,
    pases_precision_pct: 80,
    duelos_ganados_pct: 40,
    recuperaciones_por_partido: 20,
  },
};

function ver(j: JugadorResumen = JUGADOR, extra: Record<string, unknown> = {}) {
  const props = {
    jugador: j,
    filtros: 'ver=1&posicion=defensor',
    seleccionado: false,
    onAlternarSeleccion: vi.fn(),
    onAlternarSeguimiento: vi.fn(),
    onCerrar: vi.fn(),
    ...extra,
  };
  render(
    <MemoryRouter>
      <PanelJugador {...props} />
    </MemoryRouter>,
  );
  return props;
}

describe('UI-019: panel lateral del jugador', () => {
  it('test_ui_019_es_un_dialogo_con_el_nombre_del_jugador', () => {
    ver();
    const panel = screen.getByRole('dialog', { name: 'Nahuel Ferreyra' });
    expect(panel).toHaveAttribute('aria-modal', 'true');
    expect(within(panel).getByText('Deportivo Norte · Liga Profesional')).toBeInTheDocument();
  });

  it('test_ui_019_muestra_cada_metrica_con_su_percentil', () => {
    ver();
    expect(screen.getByText('Percentil 90 · alto')).toBeInTheDocument();
    expect(screen.getByText('Percentil 20 · bajo')).toBeInTheDocument();
  });

  it('test_ui_019_fortalezas_y_debilidad_rn052', () => {
    ver();
    expect(screen.getByText('Fortalezas: Rating y % de pases.')).toBeInTheDocument();
    expect(screen.getByText('Debilidad: Recuperaciones por partido.')).toBeInTheDocument();
  });

  it('test_ui_019_sin_fortalezas_ni_debilidades', () => {
    ver({
      ...JUGADOR,
      percentiles: {
        rating: 50,
        pases_precision_pct: 50,
        duelos_ganados_pct: 50,
        recuperaciones_por_partido: 50,
      },
    });
    expect(
      screen.getByText('Sin fortalezas ni debilidades marcadas en su liga.'),
    ).toBeInTheDocument();
  });

  it('test_ui_019_con_menos_de_450_minutos_no_se_compara', () => {
    ver({
      ...JUGADOR,
      minutos_jugados: 300,
      percentiles: {
        rating: null,
        pases_precision_pct: null,
        duelos_ganados_pct: null,
        recuperaciones_por_partido: null,
      },
    });
    expect(
      screen.getByText('Jugó menos de 450 minutos: no se compara con su liga.'),
    ).toBeInTheDocument();
  });

  it('test_ui_019_cerrar_con_el_boton_y_con_escape', () => {
    const props = ver();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(props.onCerrar).toHaveBeenCalledTimes(2);
  });

  it('test_ui_019_acciones_ficha_comparar_y_seguimiento', () => {
    const props = ver();
    expect(screen.getByRole('link', { name: 'Ver ficha' })).toHaveAttribute(
      'href',
      '/ficha/7?ver=1&posicion=defensor',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Comparar' }));
    expect(props.onAlternarSeleccion).toHaveBeenCalledWith(JUGADOR);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en la lista de seguimiento' }));
    expect(props.onAlternarSeguimiento).toHaveBeenCalledWith(JUGADOR);
  });
});
