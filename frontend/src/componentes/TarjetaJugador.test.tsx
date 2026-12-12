import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import type { JugadorResumen } from '../tipos/api';
import TarjetaJugador from './TarjetaJugador';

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
};

function ver(
  j: JugadorResumen = JUGADOR,
  extra: Partial<Parameters<typeof TarjetaJugador>[0]> = {},
) {
  return render(
    <MemoryRouter>
      <TarjetaJugador
        jugador={j}
        filtros="ver=1&posicion=defensor"
        onAlternarSeguimiento={vi.fn()}
        {...extra}
      />
    </MemoryRouter>,
  );
}

describe('UI-010: tarjeta de jugador', () => {
  it('muestra el nombre completo, la posición, la edad, el equipo y la liga', () => {
    ver();
    expect(screen.getByRole('heading', { name: 'Nahuel Ferreyra' })).toBeInTheDocument();
    expect(screen.getByText(/Defensor/)).toBeInTheDocument();
    expect(screen.getByText(/23 años/)).toBeInTheDocument();
    expect(screen.getByText(/Deportivo Norte/)).toBeInTheDocument();
    expect(screen.getByText(/Liga Profesional/)).toBeInTheDocument();
  });

  it('tiene un avatar con las iniciales que no se anuncia a lectores de pantalla', () => {
    const { container } = ver();
    const avatar = container.querySelector('.avatar') as HTMLElement;
    expect(avatar).toHaveTextContent('NF');
    expect(avatar).toHaveAttribute('aria-hidden', 'true');
    expect(avatar).toHaveClass('avatar--defensor');
  });

  it('JUG-004: usa el nombre completo y no el abreviado de la fuente, también en las iniciales', () => {
    const { container } = ver(
      {
        ...JUGADOR,
        nombre: 'M. Rojo',
        nombre_completo: 'Faustino Marcos Alberto Rojo',
      },
      { onAlternarSeleccion: vi.fn() },
    );
    expect(
      screen.getByRole('heading', { name: 'Faustino Marcos Alberto Rojo' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('M. Rojo')).toBeNull();
    expect(container.querySelector('.avatar')).toHaveTextContent('FM');
    expect(
      screen.getByRole('checkbox', { name: 'Comparar a Faustino Marcos Alberto Rojo' }),
    ).toBeInTheDocument();
  });

  it('muestra todos los datos con formato argentino', () => {
    ver();
    expect(screen.getByText('EUR 850.000')).toBeInTheDocument();
    expect(screen.getByText('6,45')).toBeInTheDocument(); // rating
    expect(screen.getByText('2.410')).toBeInTheDocument(); // minutos
    expect(screen.getByText('72%')).toBeInTheDocument();
    expect(screen.getByText('61,5%')).toBeInTheDocument();
    expect(screen.getByText('2,6')).toBeInTheDocument();
    for (const etiqueta of [
      'Valor de mercado',
      'Rating',
      'Minutos',
      '% pases',
      '% duelos',
      'Recup. por partido',
    ]) {
      expect(screen.getByText(etiqueta)).toBeInTheDocument();
    }
  });

  it('los porcentajes llevan una barra que muestra el valor', () => {
    const { container } = ver();
    const barras = [...container.querySelectorAll<HTMLElement>('.pcard__barra i')];
    // RN-053: en un defensor van primero % duelos y después % pases
    expect(barras.map((b) => b.style.width)).toEqual(['61.5%', '72%']);
    barras.forEach((b) =>
      expect(b.closest('.pcard__barra')).toHaveAttribute('aria-hidden', 'true'),
    );
  });

  it('un dato que falta dice "Dato no disponible", nunca 0, y su barra queda vacía (RN-008)', () => {
    const { container } = ver({
      ...JUGADOR,
      pases_precision_pct: null,
      valor_mercado_eur: null,
      rating: null,
    });
    expect(screen.getAllByText('Dato no disponible')).toHaveLength(3);
    expect(screen.queryByText('0')).toBeNull();
    const pases = container.querySelector('[data-metrica="pases_precision_pct"] .pcard__barra i');
    expect((pases as HTMLElement).style.width).toBe('0%');
  });

  it('el chip "Datos básicos" aparece en ligas de cobertura básica', () => {
    ver({ ...JUGADOR, liga: { id: 2, nombre: 'Primera Nacional', cobertura: 'basica' } });
    expect(screen.getByText('Datos básicos')).toBeInTheDocument();
  });

  it('"Ver ficha" lleva a la ficha con los filtros de la búsqueda', () => {
    ver();
    expect(screen.getByRole('link', { name: /Ver ficha/ })).toHaveAttribute(
      'href',
      '/ficha/7?ver=1&posicion=defensor',
    );
  });

  it('la estrella guarda en seguimiento y refleja el estado', () => {
    const alternar = vi.fn();
    ver(JUGADOR, { onAlternarSeguimiento: alternar });
    const estrella = screen.getByRole('button', { name: 'Guardar en la lista de seguimiento' });
    expect(estrella).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(estrella);
    expect(alternar).toHaveBeenCalledWith(JUGADOR);
  });

  it('sin selección para comparar no hay casilla; con ella, se elige y se resalta', () => {
    const { container, rerender } = ver();
    expect(screen.queryByRole('checkbox')).toBeNull();

    const alternarSeleccion = vi.fn();
    rerender(
      <MemoryRouter>
        <TarjetaJugador
          jugador={JUGADOR}
          onAlternarSeguimiento={vi.fn()}
          seleccionado
          onAlternarSeleccion={alternarSeleccion}
        />
      </MemoryRouter>,
    );
    const casilla = screen.getByRole('checkbox', { name: 'Comparar a Nahuel Ferreyra' });
    expect(casilla).toBeChecked();
    expect(container.querySelector('article')).toHaveClass('is-sel');
    fireEvent.click(casilla);
    expect(alternarSeleccion).toHaveBeenCalledWith(JUGADOR);
    expect(within(container.querySelector('article')!).getByText('Comparar')).toBeInTheDocument();
  });
});

describe('JUG-006: foto del jugador', () => {
  const FOTO = 'https://media.api-sports.io/football/players/1881.png';

  it('test_jug006_con_foto_se_ve_la_foto', () => {
    const { container } = ver({ ...JUGADOR, foto_url: FOTO });
    const foto = container.querySelector('.avatar img');
    expect(foto).toHaveAttribute('src', FOTO);
    expect(foto).toHaveAttribute('alt', '');
    expect(container.querySelector('.avatar')).not.toHaveTextContent('NF');
  });

  it('test_jug006_sin_foto_se_ven_las_iniciales', () => {
    const { container } = ver({ ...JUGADOR, foto_url: null });
    expect(container.querySelector('.avatar img')).toBeNull();
    expect(container.querySelector('.avatar')).toHaveTextContent('NF');
  });

  it('test_jug006_si_la_foto_no_carga_se_ven_las_iniciales', () => {
    const { container } = ver({ ...JUGADOR, foto_url: FOTO });
    fireEvent.error(container.querySelector('.avatar img')!);
    expect(container.querySelector('.avatar img')).toBeNull();
    expect(container.querySelector('.avatar')).toHaveTextContent('NF');
  });
});

describe('UI-016: etiquetas del destacado', () => {
  it('test_ui_016_la_tarjeta_destacada_muestra_sus_etiquetas', () => {
    const { container } = ver(JUGADOR, { etiquetas: ['#1 en rating', 'Más minutos'] });
    expect(screen.getByText('#1 en rating')).toBeInTheDocument();
    expect(screen.getByText('Más minutos')).toBeInTheDocument();
    expect(screen.queryByText('Destacado')).toBeNull();
    expect(container.querySelector('.pcard--destacado')).not.toBeNull();
  });

  it('test_ui_016_una_tarjeta_comun_no_lleva_etiquetas', () => {
    const { container } = ver();
    expect(screen.queryByText(/en rating/)).toBeNull();
    expect(container.querySelector('.pcard--destacado')).toBeNull();
  });
});

describe('UI-017: recuperaciones con un decimal', () => {
  it('test_ui_017_un_entero_se_ve_con_un_decimal', () => {
    ver({ ...JUGADOR, recuperaciones_por_partido: 2 });
    expect(screen.getByText('2,0')).toBeInTheDocument();
  });
});

describe('JUG-007: percentiles en la tarjeta', () => {
  const CON_PERCENTILES: JugadorResumen = {
    ...JUGADOR,
    percentiles: {
      pases_precision_pct: 50,
      duelos_ganados_pct: 90,
      recuperaciones_por_partido: 10,
      rating: 80,
    },
  };

  it('test_jug007_la_barra_muestra_el_percentil_con_su_color', () => {
    const { container } = ver(CON_PERCENTILES);
    const duelos = container.querySelector('[data-metrica="duelos_ganados_pct"]')!;
    expect(duelos).toHaveTextContent('61,5%');
    expect(duelos.querySelector('.pcard__barra i')).toHaveStyle({ width: '90%' });
    expect(duelos.querySelector('.pcard__barra')).toHaveClass('pcard__barra--alto');
    expect(duelos).toHaveAttribute('title', 'Percentil 90 entre defensores de Liga Profesional');
  });

  it('test_jug007_recuperaciones_tienen_barra_y_el_rating_color', () => {
    const { container } = ver(CON_PERCENTILES);
    const recup = container.querySelector('[data-metrica="recuperaciones_por_partido"]')!;
    expect(recup.querySelector('.pcard__barra')).toHaveClass('pcard__barra--bajo');
    expect(container.querySelector('.pcard__kpi--rating')).toHaveClass('pcard__kpi--alto');
  });

  it('test_jug007_sin_percentil_la_barra_muestra_el_valor_sin_color', () => {
    const { container } = ver(JUGADOR);
    const duelos = container.querySelector('[data-metrica="duelos_ganados_pct"]')!;
    expect(duelos.querySelector('.pcard__barra i')).toHaveStyle({ width: '61.5%' });
    expect(duelos.querySelector('.pcard__barra')).not.toHaveClass('pcard__barra--alto');
    expect(duelos).not.toHaveAttribute('title');
    const recup = container.querySelector('[data-metrica="recuperaciones_por_partido"]')!;
    expect(recup.querySelector('.pcard__barra')).toBeNull();
  });
});

describe('UI-019: botón de vista rápida', () => {
  it('test_ui_019_vista_rapida_avisa_que_jugador_abrir', () => {
    const onVistaRapida = vi.fn();
    ver(JUGADOR, { onVistaRapida });
    fireEvent.click(screen.getByRole('button', { name: 'Vista rápida de Nahuel Ferreyra' }));
    expect(onVistaRapida).toHaveBeenCalledWith(JUGADOR, expect.anything());
  });

  it('test_ui_019_sin_callback_no_hay_boton', () => {
    ver();
    expect(screen.queryByRole('button', { name: /Vista rápida/ })).toBeNull();
  });
});

describe('JUG-008: métricas según la posición (RN-053)', () => {
  const etiquetas = (container: HTMLElement) =>
    [...container.querySelectorAll('.pcard__mx dt')].map((dt) => dt.textContent);

  it('test_jug008_delantero', () => {
    const { container } = ver({
      ...JUGADOR,
      posicion: 'delantero',
      goles: 0,
      asistencias: 5,
      partidos_jugados: 14,
    });
    expect(etiquetas(container)).toEqual(['Goles', 'Asistencias', '% duelos', 'Minutos']);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('test_jug008_arquero_sin_duelos_ni_recuperaciones', () => {
    const { container } = ver({ ...JUGADOR, posicion: 'arquero', partidos_jugados: 30 });
    expect(etiquetas(container)).toEqual(['Minutos', 'Partidos', 'Rating', '% pases']);
  });

  it('test_jug008_mediocampista_y_defensor', () => {
    const { container, unmount } = ver({ ...JUGADOR, posicion: 'mediocampista', asistencias: 2 });
    expect(etiquetas(container)).toEqual([
      '% pases',
      'Recup. por partido',
      '% duelos',
      'Asistencias',
    ]);
    unmount();
    const defensor = ver(JUGADOR);
    expect(etiquetas(defensor.container)).toEqual([
      '% duelos',
      'Recup. por partido',
      '% pases',
      'Minutos',
    ]);
  });

  it('test_jug008_sin_posicion_como_antes', () => {
    const { container } = ver({ ...JUGADOR, posicion: null });
    expect(etiquetas(container)).toEqual(['Minutos', '% pases', '% duelos', 'Recup. por partido']);
  });

  it('test_jug008_dato_faltante', () => {
    ver({ ...JUGADOR, posicion: 'delantero', goles: null, asistencias: undefined });
    expect(screen.getAllByText('Dato no disponible').length).toBeGreaterThanOrEqual(2);
  });
});

describe('UI-023: la foto o el nombre abren la vista rápida y el rating lleva 2 decimales', () => {
  it('test_ui_023_el_nombre_abre_la_vista_rapida', () => {
    const onVistaRapida = vi.fn();
    render(
      <MemoryRouter>
        <TarjetaJugador
          jugador={JUGADOR}
          filtros=""
          onAlternarSeguimiento={vi.fn()}
          onVistaRapida={onVistaRapida}
        />
      </MemoryRouter>,
    );
    fireEvent.click(
      screen.getByRole('button', { name: `Vista rápida de ${JUGADOR.nombre_completo}` }),
    );
    expect(onVistaRapida).toHaveBeenCalledWith(JUGADOR, expect.any(HTMLButtonElement));
    // el pie ya no tiene el botón con texto "Vista rápida"
    expect(screen.queryByText('Vista rápida')).toBeNull();
  });

  it('test_ui_023_rating_con_dos_decimales', () => {
    render(
      <MemoryRouter>
        <TarjetaJugador
          jugador={{ ...JUGADOR, rating: 7.5 }}
          filtros=""
          onAlternarSeguimiento={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText('7,50')).toBeInTheDocument();
  });
});

describe('UI-025: la tarjeta dice de qué temporada son los datos', () => {
  it('test_ui_025_liga_y_temporada', () => {
    render(
      <MemoryRouter>
        <TarjetaJugador
          jugador={{ ...JUGADOR, temporada: 2025 }}
          filtros=""
          onAlternarSeguimiento={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Liga Profesional · Temporada 2025/)).toBeInTheDocument();
  });
});
