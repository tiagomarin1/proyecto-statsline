import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import type { JugadorResumen, MetricaPercentil } from '../tipos/api';
import { formatearEur, POSICIONES } from '../utilidades/formato';
import {
  FORMATO_METRICA,
  metricasDeLaTarjeta,
  tienePercentil,
} from '../utilidades/metricasTarjeta';
import { bandaPercentil, textoPercentil } from '../utilidades/percentiles';
import AvatarJugador from './AvatarJugador';
import Dato from './Dato';

interface Props {
  jugador: JugadorResumen;
  /** Query de la búsqueda, para que la ficha calcule la coincidencia. */
  filtros?: string;
  onAlternarSeguimiento: (jugador: JugadorResumen) => void;
  /** Si se pasa, la tarjeta muestra la casilla para elegirlo en la comparación (CMP-001). */
  seleccionado?: boolean;
  onAlternarSeleccion?: (jugador: JugadorResumen) => void;
  /** BUS-011 y UI-016: si se pasan, la tarjeta es un destacado y muestra por qué ("#1 en
   *  rating", "Más minutos"). */
  etiquetas?: string[];
  /** UI-019: si se pasa, la tarjeta muestra "Vista rápida"; recibe el botón para devolverle el
   *  foco al cerrar el panel. */
  onVistaRapida?: (jugador: JugadorResumen, boton: HTMLButtonElement) => void;
  /** SEG-003: lo que va debajo del pie (las notas del seguimiento). */
  extra?: ReactNode;
}

/** Una métrica con su barra (JUG-007). Con percentil, la barra lo muestra con el color de su banda
 *  (RN-051); sin percentil, un porcentaje muestra su valor de 0 a 100 sin color y las demás
 *  métricas no llevan barra. Sin dato, la barra queda vacía (RN-008). */
function Metrica({
  jugador: j,
  metrica,
  etiqueta,
  sufijo,
  decimales,
}: {
  jugador: JugadorResumen;
  metrica: MetricaPercentil;
  etiqueta: string;
  sufijo?: string;
  decimales?: number;
}) {
  const valor = j[metrica];
  const percentil = j.percentiles?.[metrica] ?? null;
  const banda = bandaPercentil(percentil);
  const esPorcentaje = sufijo === '%';
  const ancho = percentil ?? (esPorcentaje && valor !== null ? valor : null);
  return (
    <div
      className="pcard__m"
      data-metrica={metrica}
      title={percentil === null ? undefined : textoPercentil(percentil, j.posicion, j.liga.nombre)}
    >
      <dt>{etiqueta}</dt>
      <dd>
        <Dato valor={valor} sufijo={sufijo} decimales={decimales} />
      </dd>
      {(percentil !== null || esPorcentaje) && (
        <span
          className={`pcard__barra${banda ? ` pcard__barra--${banda}` : ''}`}
          aria-hidden="true"
        >
          <i style={{ width: `${Math.min(100, Math.max(0, ancho ?? 0))}%` }} />
        </span>
      )}
    </div>
  );
}

/** Tarjeta de jugador (UI-010): la usan los resultados de búsqueda y la lista de seguimiento. */
export default function TarjetaJugador({
  jugador: j,
  filtros = '',
  onAlternarSeguimiento,
  seleccionado,
  onAlternarSeleccion,
  etiquetas,
  onVistaRapida,
  extra,
}: Props) {
  const bandaRating = bandaPercentil(j.percentiles?.rating);
  const clases = ['card', 'pcard', seleccionado && 'is-sel', etiquetas && 'pcard--destacado'];
  return (
    <article className={clases.filter(Boolean).join(' ')}>
      <header className="pcard__cab">
        <AvatarJugador
          nombreCompleto={j.nombre_completo}
          posicion={j.posicion}
          fotoUrl={j.foto_url}
        />
        <div className="pcard__quien">
          {etiquetas && (
            <div className="pcard__etiquetas">
              {etiquetas.map((e) => (
                <span key={e} className="chip chip--destacado">
                  {e}
                </span>
              ))}
            </div>
          )}
          <h3 className="pcard__nombre">
            {/* UI-023: la foto y el nombre abren la vista rápida (el botón cubre la cabecera) */}
            {onVistaRapida ? (
              <button
                className="pcard__abrir"
                type="button"
                aria-label={`Vista rápida de ${j.nombre_completo}`}
                title="Vista rápida"
                onClick={(e) => onVistaRapida(j, e.currentTarget)}
              >
                {j.nombre_completo}
              </button>
            ) : (
              j.nombre_completo
            )}
          </h3>
          <p className="pcard__sub">
            {j.posicion ? POSICIONES[j.posicion] : 'Posición no disponible'} ·{' '}
            {j.edad !== null ? `${j.edad} años` : 'Edad no disponible'}
          </p>
          <p className="pcard__club">
            {/* UI-025: la temporada de los datos, a la vista */}
            {j.equipo} · {j.liga.nombre} · Temporada {j.temporada}{' '}
            {j.liga.cobertura === 'basica' && (
              <span className="chip chip--warn">Datos básicos</span>
            )}
          </p>
        </div>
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
      </header>

      <div className="pcard__kpis">
        <div className="pcard__kpi pcard__kpi--valor">
          <span>Valor de mercado</span>
          <b>
            {j.valor_mercado_eur !== null ? (
              formatearEur(j.valor_mercado_eur)
            ) : (
              <Dato valor={null} />
            )}
          </b>
        </div>
        <div
          className={`pcard__kpi pcard__kpi--rating${bandaRating ? ` pcard__kpi--${bandaRating}` : ''}`}
          title={
            j.percentiles?.rating != null
              ? textoPercentil(j.percentiles.rating, j.posicion, j.liga.nombre)
              : undefined
          }
        >
          <span>Rating</span>
          <b>
            <Dato valor={j.rating} decimales={2} />
          </b>
        </div>
      </div>

      {/* JUG-008: las 4 métricas dependen de la posición (RN-053) */}
      <dl className="pcard__mx">
        {metricasDeLaTarjeta(j.posicion).map((m) => {
          const { etiqueta, sufijo, decimales } = FORMATO_METRICA[m];
          return tienePercentil(m) ? (
            <Metrica
              key={m}
              jugador={j}
              metrica={m}
              etiqueta={etiqueta}
              sufijo={sufijo}
              decimales={decimales}
            />
          ) : (
            <div key={m} className="pcard__m" data-metrica={m}>
              <dt>{etiqueta}</dt>
              <dd>
                <Dato valor={j[m] ?? null} />
              </dd>
            </div>
          );
        })}
      </dl>

      <footer className="pcard__foot">
        {onAlternarSeleccion && (
          <label className="pcard__cmp">
            <input
              type="checkbox"
              aria-label={`Comparar a ${j.nombre_completo}`}
              checked={seleccionado ?? false}
              onChange={() => onAlternarSeleccion(j)}
            />
            <span>Comparar</span>
          </label>
        )}
        <Link
          className="btn btn--primary btn--sm"
          to={`/ficha/${j.id}${filtros ? `?${filtros}` : ''}`}
        >
          Ver ficha
        </Link>
      </footer>
      {extra}
    </article>
  );
}
