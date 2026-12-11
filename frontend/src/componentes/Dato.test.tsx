import { render, screen } from '@testing-library/react';

import Dato from './Dato';

describe('RN-008: Dato no disponible', () => {
  it('un valor nulo se muestra como "Dato no disponible", nunca como 0', () => {
    render(<Dato valor={null} />);
    expect(screen.getByText('Dato no disponible')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('un 0 real se muestra como 0 (no es dato faltante)', () => {
    render(<Dato valor={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.queryByText('Dato no disponible')).not.toBeInTheDocument();
  });

  it('muestra el valor con su sufijo', () => {
    render(<Dato valor={61} sufijo="%" />);
    expect(screen.getByText('61%')).toBeInTheDocument();
  });
});

describe('UI-017: decimales fijos', () => {
  it('test_ui_017_con_decimales_un_entero_se_muestra_con_su_decimal', () => {
    render(<Dato valor={2} decimales={1} />);
    expect(screen.getByText('2,0')).toBeInTheDocument();
  });

  it('test_ui_017_con_decimales_se_redondea', () => {
    render(<Dato valor={1.66} decimales={1} />);
    expect(screen.getByText('1,7')).toBeInTheDocument();
  });
});
