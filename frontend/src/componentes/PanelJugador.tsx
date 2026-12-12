import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { obtenerFicha } from '../servicios/jugadores';
import type { FichaJugador, JugadorResumen, Metricas, MetricaPercentil } from '../tipos/api';
import { POSICIONES } from '../utilidades/formato';
import { diferenciaConPromedio } from '../utilidades/promedio';
import {
  bandaPercentil,
  fortalezasYDebilidad,
  NOMBRES_METRICA,
  ORDEN_METRICAS,
  textoPercentil,
} from '../utilidades/percentiles';
import AvatarJugador from './AvatarJugador';
import Dato from './Dato';

interface Props {
  jugador: JugadorResumen;
  /** Query de la búsqueda, para el link a la ficha. */
  filtros: string;
  seleccionado: boolean;
  onAlternarSeleccion: (jugador: JugadorResumen) => void;
  onAlternarSeguimiento: (jugador: JugadorResumen) => void;
  onCerrar: () => void;
}

/** RN-051: con menos de 450 minutos no se compara con su liga. */
const MINUTOS_MIN_PERCENTIL = 450;

/** UI-020: las métricas del panel: las de percentil (RN-051) más goles y asistencias. */
type MetricaPanel = MetricaPercentil | 'goles' | 'asistencias';
const METRICAS_PANEL: MetricaPanel[] = [...ORDEN_METRICAS, 'goles', 'asistencias'];
const NOMBRES_PANEL: Record<MetricaPanel, string> = {
  ...NOMBRES_METRICA,
  goles: 'Goles',
  asistencias: 'Asistencias',
};

/** UI-023: rating con 2 decimales y recuperaciones con 1, siempre. */
const DECIMALES: Partial<Record<MetricaPanel, number>> = {
  rating: 2,
  recuperaciones_por_partido: 1,
};

const SUFIJOS: Partial<Record<MetricaPanel, string>> = {
  pases_precision_pct: '%',
  duelos_ganados_pct: '%',
};

/** "Rating y % de pases": las métricas unidas como en una oración. */
function enumerar(metricas: MetricaPercentil[]) {
  const nombres = metricas.map((m) => NOMBRES_METRICA[m]);
  return nombres.length > 1
    ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
    : (nombres[0] ?? '');
}

/** UI-019: panel lateral con el resumen del jugador, sin salir de los resultados. Es un diálogo:
 *  se cierra con "Cerrar", con Escape o tocando afuera, y quien lo abre le devuelve el foco al
 *  botón que lo abrió. */
export default function PanelJugador({
  jugador: j,
  filtros,
  seleccionado,
  onAlternarSeleccion,
  onAlternarSeguimiento,
  onCerrar,
}: Props) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => panel.current?.focus(), []);

  // UI-020: la ficha trae goles, asistencias y los promedios de la posición. Si falla, quedan los
  // datos del resultado.
  const [ficha, setFicha] = useState<FichaJugador | null>(null);
  useEffect(() => {
    let vigente = true;
    obtenerFicha(String(j.id), new URLSearchParams())
      .then((f) => vigente && setFicha(f))
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [j.id]);

  const percentiles = ficha?.percentiles ?? j.percentiles;
  const valorDe = (m: MetricaPanel): number | null =>
    ficha ? ficha.metricas[m as keyof Metricas] : (j[m] ?? null);
  const { fortalezas, debilidad } = fortalezasYDebilidad(percentiles);
  const sinComparar = (j.minutos_jugados ?? 0) < MINUTOS_MIN_PERCENTIL;
  const idTitulo = `panel-jugador-${j.id}`;

  return (
    <div className="panelj__fondo" onClick={onCerrar}>
      <div
        ref={panel}
        className="panelj"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && onCerrar()}
      >
        <header className="panelj__cab">
          <AvatarJugador
            nombreCompleto={j.nombre_completo}
            posicion={j.posicion}
            fotoUrl={j.foto_url}
            className="avatar--xl"
          />
          <div className="panelj__quien">
            <h2 id={idTitulo}>{j.nombre_completo}</h2>
            <p>
              {j.posicion ? POSICIONES[j.posicion] : 'Posición no disponible'} ·{' '}
              {j.edad !== null ? `${j.edad} años` : 'Edad no disponible'}
            </p>
            <p className="panelj__club">
              {j.equipo} · {j.liga.nombre}
            </p>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCerrar}>
            Cerrar
          </button>
        </header>

        <section className="panelj__sec" aria-label="Métricas contra su liga">
          {sinComparar && (
            <p className="panelj__aviso">Jugó menos de 450 minutos: no se compara con su liga.</p>
          )}
          <dl className="panelj__metricas">
            {METRICAS_PANEL.map((m) => {
              const valor = valorDe(m);
              const percentil = (percentiles?.[m as MetricaPercentil] ?? null) as number | null;
              const banda = bandaPercentil(percentil);
              const promedio = ficha?.promedios_posicion[m as keyof Metricas] ?? null;
              // Sin percentil, el contexto es el promedio de la posición (como en la ficha)
              const dif =
                percentil === null && valor !== null
                  ? diferenciaConPromedio(valor, promedio, SUFIJOS[m] === '%')
                  : null;
              return (
                <div key={m} className="panelj__m">
                  <dt>{NOMBRES_PANEL[m]}</dt>
                  <dd>
                    <b>
                      <Dato valor={valor} sufijo={SUFIJOS[m]} decimales={DECIMALES[m]} />
                    </b>
                    {percentil !== null && banda !== null && (
                      <span
                        className={`mitem__pct mitem__pct--${banda}`}
                        title={textoPercentil(percentil, j.posicion, j.liga.nombre)}
                      >
                        Percentil {percentil} · {banda}
                      </span>
                    )}
                    {dif && (
                      <span className={`mitem__dif mitem__dif--${dif.clase}`}>{dif.texto}</span>
                    )}
                  </dd>
                  {percentil !== null && (
                    <span className={`pcard__barra pcard__barra--${banda}`} aria-hidden="true">
                      <i style={{ width: `${percentil}%` }} />
                    </span>
                  )}
                </div>
              );
            })}
          </dl>
        </section>

        {!sinComparar && (
          <section className="panelj__sec" aria-label="Fortalezas y debilidad">
            {fortalezas.length === 0 && debilidad === null ? (
              <p>Sin fortalezas ni debilidades marcadas en su liga.</p>
            ) : (
              <>
                {fortalezas.length > 0 && (
                  <p className="panelj__fuerte">Fortalezas: {enumerar(fortalezas)}.</p>
                )}
                {debilidad && (
                  <p className="panelj__debil">Debilidad: {NOMBRES_METRICA[debilidad]}.</p>
                )}
              </>
            )}
          </section>
        )}

        <footer className="panelj__pie">
          <button
            className="fav"
            type="button"
            aria-pressed={j.en_seguimiento}
            aria-label={
              j.en_seguimiento
                ? 'Quitar de la lista de seguimiento'
                : 'Guardar en la lista de seguimiento'
            }
            onClick={() => onAlternarSeguimiento(j)}
          >
            ★
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-pressed={seleccionado}
            onClick={() => onAlternarSeleccion(j)}
          >
            Comparar
          </button>
          <Link
            className="btn btn--primary btn--sm"
            to={`/ficha/${j.id}${filtros ? `?${filtros}` : ''}`}
          >
            Ver ficha
          </Link>
        </footer>
      </div>
    </div>
  );
}
