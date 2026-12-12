import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import BarraSeleccion from '../componentes/BarraSeleccion';

import Esqueleto from '../componentes/Esqueleto';
import NotasSeguimiento from '../componentes/NotasSeguimiento';
import TarjetaJugador from '../componentes/TarjetaJugador';
import { useAvisar } from '../contexto/AvisosContext';
import { useSesion } from '../contexto/SesionContext';
import { alternarSeguimiento, listarSeguimiento } from '../servicios/seguimiento';
import type {
  DatosSeguimiento,
  EstadoSeguimiento,
  JugadorResumen,
  JugadorSeguido,
} from '../tipos/api';
import { ESTADOS_SEGUIMIENTO } from '../utilidades/formato';
import { useSeleccion } from '../utilidades/seleccion';

export default function Seguimiento() {
  const { usuario } = useSesion();
  const avisar = useAvisar();
  const navegar = useNavigate();
  const { seleccion, alternar, quitar: quitarDeSeleccion, limpiar } = useSeleccion(avisar);
  const [jugadores, setJugadores] = useState<JugadorSeguido[] | null>(null);
  const [error, setError] = useState('');
  // SEG-003: filtro por estado (RN-055); null = todos
  const [filtro, setFiltro] = useState<EstadoSeguimiento | null>(null);

  useEffect(() => {
    listarSeguimiento()
      .then(setJugadores)
      .catch(() => setError('No pudimos cargar la lista. Probá de nuevo en un rato.'));
  }, []);

  async function quitar(j: JugadorResumen) {
    try {
      avisar(await alternarSeguimiento(j));
      setJugadores((actuales) => actuales?.filter((x) => x.id !== j.id) ?? null);
      quitarDeSeleccion(j.id);
    } catch {
      avisar('No se pudo actualizar la lista.');
    }
  }

  function guardado(id: number, datos: DatosSeguimiento) {
    setJugadores(
      (actuales) => actuales?.map((x) => (x.id === id ? { ...x, seguimiento: datos } : x)) ?? null,
    );
  }

  const visibles = jugadores?.filter((j) => !filtro || j.seguimiento.estado === filtro) ?? [];
  const cuantos = (estado: EstadoSeguimiento) =>
    jugadores?.filter((j) => j.seguimiento.estado === estado).length ?? 0;

  return (
    <div className="wrap app">
      <div className="app__head">
        <div>
          <h1>Lista de seguimiento</h1>
          <p>Los jugadores que guardó {usuario?.club} para volver a revisarlos.</p>
        </div>
      </div>
      {error && (
        <div className="alert" role="alert">
          <span className="alert__i">!</span>
          <span>{error}</span>
        </div>
      )}
      {!jugadores && !error && <Esqueleto tipo="lista" />}
      {jugadores?.length === 0 && (
        <div className="card empty">
          <h3>Todavía no guardaste ningún jugador</h3>
          <p>Desde los resultados o desde una ficha, tocá la estrella para guardarlo acá.</p>
          <Link className="btn btn--primary" to="/buscar">
            Buscar jugadores
          </Link>
        </div>
      )}
      {!!jugadores?.length && (
        <>
          <div className="seg-filtro" role="group" aria-label="Filtrar por estado">
            <button
              type="button"
              className={`chip${filtro === null ? ' is-on' : ''}`}
              aria-pressed={filtro === null}
              onClick={() => setFiltro(null)}
            >
              Todos ({jugadores.length})
            </button>
            {(Object.keys(ESTADOS_SEGUIMIENTO) as EstadoSeguimiento[]).map((e) => (
              <button
                key={e}
                type="button"
                className={`chip${filtro === e ? ' is-on' : ''}`}
                aria-pressed={filtro === e}
                onClick={() => setFiltro(e)}
              >
                {ESTADOS_SEGUIMIENTO[e]} ({cuantos(e)})
              </button>
            ))}
          </div>
          {visibles.length === 0 ? (
            <p className="muted">No hay jugadores con ese estado.</p>
          ) : (
            <div className="pgrid pgrid--seguimiento">
              {visibles.map((j) => (
                <TarjetaJugador
                  key={j.id}
                  jugador={j}
                  onAlternarSeguimiento={quitar}
                  seleccionado={seleccion.some((x) => x.id === j.id)}
                  onAlternarSeleccion={alternar}
                  extra={
                    <NotasSeguimiento
                      jugadorId={j.id}
                      nombre={j.nombre_completo}
                      datos={j.seguimiento}
                      onGuardado={(d) => guardado(j.id, d)}
                    />
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
      {seleccion.length > 0 && (
        <BarraSeleccion
          seleccion={seleccion}
          onQuitar={quitarDeSeleccion}
          onLimpiar={limpiar}
          onComparar={() => navegar(`/comparar?ids=${seleccion.map((s) => s.id).join(',')}`)}
        />
      )}
    </div>
  );
}
