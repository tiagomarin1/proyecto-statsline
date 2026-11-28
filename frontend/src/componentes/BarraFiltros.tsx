import { useEffect, useRef, useState } from 'react';

import type { Liga } from '../tipos/api';
import {
  etiquetaFiltro,
  filtrosDeParams,
  METRICAS,
  NOMBRE_LARGO_MAXIMO,
} from '../utilidades/filtros';
import { POSICIONES } from '../utilidades/formato';

/** Lo que se espera después de la última tecla antes de pedir los resultados. */
const ESPERA_MS = 350;

interface Props {
  /** La URL de /buscar: es la fuente de verdad de los filtros. */
  params: URLSearchParams;
  ligas: Liga[];
  /** Recibe todos los filtros que quedan activos, sin los vacíos. */
  onCambiar: (filtros: Record<string, string>) => void;
  /** BUS-005: recibe los filtros tal como están en el formulario, aunque falte aplicarlos. */
  onGuardarPerfil?: (filtros: Record<string, string>) => void;
  /** BUS-005: solo llega si hay un perfil guardado. */
  onCargarPerfil?: () => void;
  /** "Perfil guardado: Defensor · 20-27 años · Primera Nacional" */
  resumenPerfil?: string | null;
  /** RN-023: el mensaje de lo que falta para guardar el perfil. */
  errorPerfil?: string;
  /** Campos que se marcan como inválidos (`edad` marca los dos extremos del rango). */
  camposInvalidos?: string[];
  /** UI-009: "filtros" es la primera pantalla (formulario); "resumen" es la de resultados (chips). */
  modo?: 'filtros' | 'resumen';
  /** UI-009: el botón principal. Recibe los filtros tal como están en el formulario. */
  onVerResultados?: (filtros: Record<string, string>) => void;
  /** UI-009: en el resumen, vuelve a la primera pantalla. */
  onModificar?: () => void;
}

/** Filtros que se aplican solos: los selectores al instante, y el nombre y los números al dejar
 * de tipear. */
export default function BarraFiltros({
  params,
  ligas,
  onCambiar,
  onGuardarPerfil,
  onCargarPerfil,
  resumenPerfil,
  errorPerfil,
  camposInvalidos = [],
  modo = 'filtros',
  onVerResultados,
  onModificar,
}: Props) {
  const aplicados = filtrosDeParams(params);
  const clave = JSON.stringify(aplicados);
  const [valores, setValores] = useState(aplicados);
  const actuales = useRef(valores);
  const temporizador = useRef<ReturnType<typeof setTimeout>>();
  const hayMetricasAplicadas = METRICAS.some((m) => aplicados[m.nombre] !== undefined);
  // "Métricas tácticas" lleva su propio estado: tipear un mínimo no lo vuelve a montar (si se
  // montara de nuevo, el campo perdería el foco y el segundo dígito no llegaría).
  const [metricasAbiertas, setMetricasAbiertas] = useState(hayMetricasAplicadas);

  // Si la URL cambia por otro lado (chip, "Limpiar todo", "Relajar", volver desde la ficha), el
  // formulario la sigue y se cancela lo que estaba pendiente de aplicar.
  useEffect(() => {
    clearTimeout(temporizador.current);
    actuales.current = aplicados;
    setValores(aplicados);
    // si llega un mínimo de métrica por la URL (perfil, link compartido), se abre solo
    if (hayMetricasAplicadas) setMetricasAbiertas(true);
    // `clave` resume `aplicados`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  function cambiar(nombre: string, valor: string, inmediato: boolean) {
    const nuevos = { ...actuales.current };
    if (valor.trim() === '') delete nuevos[nombre];
    else nuevos[nombre] = valor;
    actuales.current = nuevos;
    setValores(nuevos);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => onCambiar(nuevos), inmediato ? 0 : ESPERA_MS);
  }

  function quitar(nombre: string) {
    const restantes = { ...aplicados };
    delete restantes[nombre];
    onCambiar(restantes);
  }

  /** BUS-005: guarda lo que se ve en el formulario. Si había algo esperando a aplicarse (se
   * acaba de tipear), se aplica ya, así el perfil y la lista quedan iguales. */
  function guardarPerfil() {
    clearTimeout(temporizador.current);
    const filtros = actuales.current;
    if (JSON.stringify(filtros) !== clave) onCambiar(filtros);
    onGuardarPerfil?.(filtros);
  }

  /** UI-009: "Ver resultados" aplica lo que se ve en el formulario, incluso si se acaba de tipear
   * y todavía no se había pasado a la URL. */
  function verResultados() {
    clearTimeout(temporizador.current);
    onVerResultados?.(actuales.current);
  }

  // `true` o nada: sin la marca, el atributo no se escribe
  const invalido = (...campos: string[]) =>
    campos.some((c) => camposInvalidos.includes(c)) || undefined;

  const chips = Object.entries(aplicados);

  const formulario = (
    <>
      <div className="bf__fila">
        {/* BUS-010: viaja tal como se escribe; el backend lo normaliza y lo compara (RN-035) */}
        <div className="bf__campo">
          <label htmlFor="nombre">Nombre del jugador</label>
          <input
            className="input"
            id="nombre"
            type="text"
            maxLength={NOMBRE_LARGO_MAXIMO}
            placeholder="Ej.: Beltrán"
            autoComplete="off"
            value={valores.nombre ?? ''}
            onChange={(e) => cambiar('nombre', e.target.value, false)}
          />
        </div>
        <div className="bf__campo">
          <label htmlFor="posicion">Posición</label>
          <select
            className="input"
            id="posicion"
            aria-invalid={invalido('posicion')}
            value={valores.posicion ?? ''}
            onChange={(e) => cambiar('posicion', e.target.value, true)}
          >
            <option value="">Todas</option>
            {Object.entries(POSICIONES).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="bf__campo">
          <label htmlFor="liga_id">Liga</label>
          <select
            className="input"
            id="liga_id"
            aria-invalid={invalido('liga_id')}
            value={valores.liga_id ?? ''}
            onChange={(e) => cambiar('liga_id', e.target.value, true)}
          >
            <option value="">Todas</option>
            {ligas.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="bf__campo bf__campo--edad">
          <span className="bf__leyenda">Edad</span>
          <div className="bf__par">
            <input
              className="input"
              type="number"
              min={15}
              max={45}
              placeholder="Desde"
              aria-label="Edad mínima"
              aria-invalid={invalido('edad', 'edad_min')}
              value={valores.edad_min ?? ''}
              onChange={(e) => cambiar('edad_min', e.target.value, false)}
            />
            <input
              className="input"
              type="number"
              min={15}
              max={45}
              placeholder="Hasta"
              aria-label="Edad máxima"
              aria-invalid={invalido('edad', 'edad_max')}
              value={valores.edad_max ?? ''}
              onChange={(e) => cambiar('edad_max', e.target.value, false)}
            />
          </div>
        </div>
        <div className="bf__campo bf__campo--presupuesto">
          <label htmlFor="presupuesto_max_eur">Presupuesto máximo (EUR)</label>
          <input
            className="input"
            id="presupuesto_max_eur"
            type="number"
            min={1}
            aria-describedby="presupuesto_ayuda"
            value={valores.presupuesto_max_eur ?? ''}
            onChange={(e) => cambiar('presupuesto_max_eur', e.target.value, false)}
          />
          <p id="presupuesto_ayuda" className="muted bf__ayuda">
            Cualquier monto, en euros.
          </p>
        </div>
      </div>

      <details
        className="bf__mas"
        open={metricasAbiertas}
        onToggle={(e) => setMetricasAbiertas(e.currentTarget.open)}
      >
        <summary>Métricas tácticas</summary>
        <div className="bf__fila bf__fila--metricas">
          {METRICAS.map((m) => (
            <div key={m.nombre} className="bf__campo">
              <label htmlFor={m.nombre}>{m.label}</label>
              <input
                className="input"
                id={m.nombre}
                type="number"
                min={0}
                step="any"
                value={valores[m.nombre] ?? ''}
                onChange={(e) => cambiar(m.nombre, e.target.value, false)}
              />
            </div>
          ))}
        </div>
      </details>

      {onGuardarPerfil && (
        <p className="muted bf__resumen">
          {resumenPerfil ?? 'Todavía no guardaste un perfil de búsqueda.'}
        </p>
      )}
      {errorPerfil && (
        <div className="alert" role="alert">
          <span className="alert__i">!</span>
          <span>{errorPerfil}</span>
        </div>
      )}
      <div className="bf__pie">
        <button className="btn btn--primary btn--lg" type="button" onClick={verResultados}>
          Ver resultados
        </button>
        {onGuardarPerfil && (
          <button className="btn btn--ghost" type="button" onClick={guardarPerfil}>
            Guardar perfil de búsqueda
          </button>
        )}
        {onCargarPerfil && (
          <button className="btn btn--ghost btn--sm" type="button" onClick={onCargarPerfil}>
            Cargar perfil guardado
          </button>
        )}
      </div>
    </>
  );

  const listaChips = (
    <>
      {chips.length > 0 && (
        <ul className="bf__chips" aria-label="Filtros aplicados">
          {chips.map(([nombre, valor]) => {
            const etiqueta = etiquetaFiltro(nombre, valor, ligas);
            return (
              <li key={nombre} className="chip chip--accent">
                <span>{etiqueta}</span>
                <button
                  type="button"
                  aria-label={`Quitar filtro ${etiqueta}`}
                  onClick={() => quitar(nombre)}
                >
                  ×
                </button>
              </li>
            );
          })}
          <li>
            <button className="btn btn--ghost btn--sm" type="button" onClick={() => onCambiar({})}>
              Limpiar todo
            </button>
          </li>
        </ul>
      )}
    </>
  );

  if (modo === 'resumen') {
    return (
      <section className="card bf bf--resumen" aria-label="Resumen de la búsqueda">
        {chips.length === 0 && (
          <p className="muted">Sin filtros: se muestran todos los jugadores.</p>
        )}
        {listaChips}
        <button
          className="btn btn--ghost btn--sm bf__modificar"
          type="button"
          onClick={onModificar}
        >
          Modificar filtros
        </button>
      </section>
    );
  }

  return (
    <section className="card bf" aria-label="Filtros de búsqueda">
      {formulario}
    </section>
  );
}
