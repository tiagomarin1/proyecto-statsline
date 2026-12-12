import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { actualizarSeguimiento } from '../servicios/seguimiento';
import type { DatosSeguimiento } from '../tipos/api';
import NotasSeguimiento from './NotasSeguimiento';

vi.mock('../servicios/seguimiento', () => ({ actualizarSeguimiento: vi.fn() }));
const actualizarMock = vi.mocked(actualizarSeguimiento);

const VACIO: DatosSeguimiento = {
  estado: 'seguido',
  origen: null,
  notas: null,
  video_url: null,
  actualizado_en: null,
};

function ver(datos: DatosSeguimiento = VACIO, onGuardado = vi.fn()) {
  render(
    <NotasSeguimiento
      jugadorId={7}
      nombre="Nahuel Ferreyra"
      datos={datos}
      onGuardado={onGuardado}
    />,
  );
  return onGuardado;
}

describe('SEG-003: notas, estado, origen y video', () => {
  afterEach(() => actualizarMock.mockReset());

  it('test_seg_003_muestra_lo_guardado', () => {
    ver({
      ...VACIO,
      estado: 'ofrecido_por_representante',
      origen: 'Representante Pérez',
      notas: 'Pierde duelos aéreos',
      video_url: 'https://youtu.be/x',
    });
    expect(screen.getByText('Ofrecido por representante')).toBeInTheDocument();
    expect(screen.getByText('Representante Pérez')).toBeInTheDocument();
    expect(screen.getByText('Pierde duelos aéreos')).toBeInTheDocument();
    const video = screen.getByRole('link', { name: /Ver video/ });
    expect(video).toHaveAttribute('href', 'https://youtu.be/x');
    expect(video).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('test_seg_003_sin_notas_invita_a_anotar', () => {
    ver();
    expect(screen.getByText('Seguido')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Anotar sobre Nahuel Ferreyra' }),
    ).toBeInTheDocument();
  });

  it('test_seg_003_editar_y_guardar', async () => {
    const guardado = { ...VACIO, estado: 'visto_en_vivo' as const, notas: 'Buen pie' };
    actualizarMock.mockResolvedValue(guardado);
    const onGuardado = ver();
    fireEvent.click(screen.getByRole('button', { name: 'Anotar sobre Nahuel Ferreyra' }));
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'visto_en_vivo' } });
    fireEvent.change(screen.getByLabelText('Notas'), { target: { value: 'Buen pie' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(onGuardado).toHaveBeenCalledWith(guardado));
    expect(actualizarMock).toHaveBeenCalledWith(7, {
      estado: 'visto_en_vivo',
      origen: '',
      notas: 'Buen pie',
      video_url: '',
    });
    expect(screen.queryByRole('button', { name: 'Guardar' })).toBeNull();
  });

  it('test_seg_003_un_video_que_no_es_link_no_se_manda', () => {
    ver();
    fireEvent.click(screen.getByRole('button', { name: 'Anotar sobre Nahuel Ferreyra' }));
    fireEvent.change(screen.getByLabelText('Link al video'), { target: { value: 'youtube' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('http://');
    expect(actualizarMock).not.toHaveBeenCalled();
  });

  it('test_seg_003_si_falla_avisa_y_no_pierde_lo_escrito', async () => {
    actualizarMock.mockRejectedValue(new Error('caída'));
    ver();
    fireEvent.click(screen.getByRole('button', { name: 'Anotar sobre Nahuel Ferreyra' }));
    fireEvent.change(screen.getByLabelText('Notas'), { target: { value: 'No perder esto' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar');
    expect(screen.getByLabelText('Notas')).toHaveValue('No perder esto');
  });
});
