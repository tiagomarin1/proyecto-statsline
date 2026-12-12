import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import BarraFiltros from '../componentes/BarraFiltros';
import AyudaAtajos from '../componentes/AyudaAtajos';
import BarraSeleccion from '../componentes/BarraSeleccion';
import PanelJugador from '../componentes/PanelJugador';
import ProgresoFlujo from '../componentes/ProgresoFlujo';
import Paginacion from '../componentes/Paginacion';
import TarjetaJugador from '../componentes/TarjetaJugador';
import { useAvisar } from '../contexto/AvisosContext';
import Esqueleto from '../componentes/Esqueleto';
import { buscarDestacados, buscarJugadores, listarLigas } from '../servicios/jugadores';
import { ErrorApi } from '../servicios/api';
import { guardarPerfil, obtenerPerfil } from '../servicios/perfilBusqueda';
import { alternarSeguimiento } from '../servicios/seguimiento';
import type {
  JugadorResumen,
  Liga,
  OrdenBusqueda,
  PerfilBusqueda,
  PerfilBusquedaRequest,
  Posicion,
  RespuestaBusqueda,
} from '../tipos/api';
import {
  ETIQUETAS_FILTRO,
  motivoOrdenNoDisponible,
  NOMBRES_FILTRO,
  ORDENES,
  sinOrdenNoDisponible,
  TAMANO_TARJETAS,
} from '../utilidades/filtros';
import {
  CANTIDAD_DESTACADOS,
  consultaDestacados,
  consultasDelAscenso,
  consultasPorLiga,
  etiquetasAscenso,
  etiquetasDestacados,
  etiquetasPorLiga,
  MINUTOS_MIN_DESTACADO,
} from '../utilidades/destacados';
import { POSICIONES } from '../utilidades/formato';
import { guardarUltimaBusqueda } from '../utilidades/persistencia';
import { MAX_COMPARAR, useSeleccion } from '../utilidades/seleccion';

/** Un 422 trae un mensaje por campo; se muestra con la etiqueta del filtro, no el genérico. */
function mensajeDeError(e: unknown) {
  if (!(e instanceof ErrorApi)) return 'No pudimos conectar con el servidor.';
  if (!e.errores?.length) return e.message;
  return e.errores.map((x) => `${ETIQUETAS_FILTRO[x.campo] ?? x.campo}: ${x.mensaje}`).join(' ');
}

/** Campos obligatorios del perfil (RN-023), como los nombra el 422 del backend. */
const OBLIGATORIOS_PERFIL = ['posicion', 'liga_id', 'edad'];

/** BUS-005: los filtros del formulario como cuerpo del PUT. Lo vacío va en null. */
function perfilDeFiltros(filtros: Record<string, string>): PerfilBusquedaRequest {
  const numero = (nombre: string) =>
    filtros[nombre] === undefined ? null : Number(filtros[nombre]);
  return {
    posicion: (filtros.posicion as Posicion | undefined) ?? null,
    liga_id: numero('liga_id'),
    edad_min: numero('edad_min'),
    edad_max: numero('edad_max'),
    presupuesto_max_eur: numero('presupuesto_max_eur'),
    pases_min: numero('pases_min'),
    duelos_min: numero('duelos_min'),
    recuperaciones_min: numero('recuperaciones_min'),
    minutos_min: numero('minutos_min'),
  };
}

/** "Cargar perfil guardado" copia sus valores a los filtros (RN-023); los null no son filtros. */
function filtrosDePerfil(perfil: PerfilBusqueda): Record<string, string> {
  const filtros: Record<string, string> = {};
  for (const nombre of NOMBRES_FILTRO) {
    // `nombre` (BUS-010) es un filtro pero no es parte del perfil: ahí queda undefined
    const valor = perfil[nombre as keyof PerfilBusqueda] as
      PerfilBusqueda[keyof PerfilBusqueda] | undefined;
    if (valor !== null && valor !== undefined) filtros[nombre] = String(valor);
  }
  return filtros;
}

function resumenDePerfil(perfil: PerfilBusqueda, ligas: Liga[]) {
  const liga = ligas.find((l) => l.id === perfil.liga_id)?.nombre ?? `Liga ${perfil.liga_id}`;
  return `Perfil guardado: ${POSICIONES[perfil.posicion]} · ${perfil.edad_min}-${perfil.edad_max} años · ${liga}`;
}

/** Los filtros viven en la URL: se pueden compartir y sobreviven al "volver" desde la ficha. */
/** UI-022: a partir de cuántos milisegundos de espera se avisa que está tardando. */
export const MS_AVISO_DEMORA = 4000;

export default function Buscar() {
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const avisar = useAvisar();
  const [ligas, setLigas] = useState<Liga[]>([]);
  const [respuesta, setRespuesta] = useState<RespuestaBusqueda | null>(null);
  // BUS-011: los de mejor rendimiento de la búsqueda, arriba de los candidatos (RN-050)
  const [destacados, setDestacados] = useState<JugadorResumen[]>([]);
  // UI-023: destacados del ascenso, en la pantalla de filtros (RN-054)
  const [ascenso, setAscenso] = useState<JugadorResumen[]>([]);
  // UI-019: el jugador del panel lateral y el botón que lo abrió (para devolverle el foco)
  const [panel, setPanel] = useState<{ id: number; boton: HTMLButtonElement } | null>(null);
  const [cargando, setCargando] = useState(true);
  // UI-022: si la primera página tarda, se avisa
  const [demora, setDemora] = useState(false);
  useEffect(() => {
    if (!cargando) {
      setDemora(false);
      return;
    }
    const reloj = setTimeout(() => setDemora(true), MS_AVISO_DEMORA);
    return () => clearTimeout(reloj);
  }, [cargando]);
  const [error, setError] = useState('');
  // Selección para comparar (CMP-001, RN-007)
  const { seleccion, setSeleccion, alternar: alternarSeleccion } = useSeleccion(avisar);
  // CMP-005: "Comparar con…" desde la ficha o el panel llega con el jugador de origen
  const origen = (ubicacion.state as { comparar?: JugadorResumen } | null)?.comparar;
  useEffect(() => {
    if (!origen) return;
    setSeleccion((s) =>
      s.some((x) => x.id === origen.id) ? s : [...s, origen].slice(0, MAX_COMPARAR),
    );
    avisar('Elegí a quién compararlo');
    navegar(`${ubicacion.pathname}${ubicacion.search}`, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origen?.id]);
  const [ayudaAbierta, setAyudaAbierta] = useState(false);
  // UI-007: "Volver a resultados" desde la comparación devuelve a esta misma búsqueda
  const consulta = params.toString();
  useEffect(() => guardarUltimaBusqueda(consulta), [consulta]);
  // BUS-005: el perfil guardado (uno por usuario, RN-023) y lo que falta para guardar uno
  const [perfilGuardado, setPerfilGuardado] = useState<PerfilBusqueda | null>(null);
  const [errorPerfil, setErrorPerfil] = useState('');
  const [camposInvalidos, setCamposInvalidos] = useState<string[]>([]);

  const orden = (params.get('orden') as OrdenBusqueda | null) ?? 'minutos';
  // UI-009: sin `ver=1` la pantalla son solo los filtros; con `ver=1`, los resultados
  const viendo = params.get('ver') === '1';

  useEffect(() => {
    listarLigas()
      .then(setLigas)
      .catch(() => setLigas([]));
    // Si no se puede leer, la pantalla sigue andando: solo no se ofrece cargarlo
    obtenerPerfil()
      .then(setPerfilGuardado)
      .catch(() => setPerfilGuardado(null));
  }, []);

  useEffect(() => {
    // En la pantalla de filtros no se piden resultados (UI-009)
    if (!viendo) {
      setRespuesta(null);
      setError('');
      setCargando(false);
      return;
    }
    let vigente = true;
    setCargando(true);
    setError('');
    // El tamaño de página no es un filtro y `ver` es solo del frontend: van solo en el pedido
    const consulta = new URLSearchParams(params);
    consulta.delete('ver');
    consulta.set('tamano', String(TAMANO_TARJETAS));
    buscarJugadores(consulta)
      .then((r) => vigente && setRespuesta(r))
      .catch((e) => {
        if (!vigente) return;
        // Sin esto quedaban a la vista los resultados de la búsqueda anterior, debajo del error
        setRespuesta(null);
        setError(mensajeDeError(e));
      })
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [params, viendo]);

  // BUS-011: solo en la página 1. Con una liga, los 3 de mayor rating; sin liga, el mejor de cada
  // liga, porque el rating de fuentes distintas no se ordena junto (RN-029, RN-050). Si falla, no
  // hay sección: los candidatos se ven igual.
  const conLiga = Boolean(params.get('liga_id'));
  useEffect(() => {
    setDestacados([]);
    const primeraPagina = (params.get('pagina') ?? '1') === '1';
    if (!viendo || !primeraPagina) return;
    const consulta = consultaDestacados(params);
    const pedido = consulta
      ? buscarDestacados(consulta)
      : Promise.all(
          consultasPorLiga(params, ligas).map((c) => buscarDestacados(c).catch(() => [])),
        ).then((porLiga) => porLiga.flat().slice(0, CANTIDAD_DESTACADOS));
    let vigente = true;
    pedido.then((d) => vigente && setDestacados(d)).catch(() => vigente && setDestacados([]));
    return () => {
      vigente = false;
    };
  }, [params, viendo, ligas]);

  // UI-023: solo dependen de las ligas, así escribir un filtro no los vuelve a pedir (RN-054)
  useEffect(() => {
    if (viendo || ligas.length === 0) return;
    let vigente = true;
    Promise.all(consultasDelAscenso(ligas).map((c) => buscarDestacados(c).catch(() => [])))
      .then((porLiga) => vigente && setAscenso(porLiga.flat()))
      .catch(() => vigente && setAscenso([]));
    return () => {
      vigente = false;
    };
  }, [viendo, ligas]);

  /** Aplica los filtros que llegan y conserva el orden si sigue disponible (RN-029); siempre
   *  vuelve a la página 1. */
  function aplicarFiltros(filtros: Record<string, string>) {
    // Al tocar los filtros, lo que faltaba para guardar el perfil deja de marcarse
    setErrorPerfil('');
    setCamposInvalidos([]);
    const nuevos = new URLSearchParams(filtros);
    if (params.get('orden')) nuevos.set('orden', params.get('orden')!);
    if (viendo) nuevos.set('ver', '1');
    setParams(sinOrdenNoDisponible(nuevos));
  }

  /** UI-009: "Ver resultados" pasa los filtros del formulario a la URL y pide los candidatos. */
  function verResultados(filtros: Record<string, string>) {
    setErrorPerfil('');
    setCamposInvalidos([]);
    const nuevos = new URLSearchParams(filtros);
    if (params.get('orden')) nuevos.set('orden', params.get('orden')!);
    nuevos.set('ver', '1');
    setParams(sinOrdenNoDisponible(nuevos));
  }

  /** UI-009: "Modificar filtros" vuelve a la primera pantalla con los filtros cargados. */
  function modificarFiltros() {
    const nuevos = new URLSearchParams(params);
    nuevos.delete('ver');
    nuevos.delete('pagina');
    setParams(nuevos);
  }

  /** BUS-005: guarda o reemplaza el perfil. Lo obligatorio lo valida el backend (RN-023), que
   *  devuelve el mensaje con todo lo que falta. */
  async function guardarPerfilDeBusqueda(filtros: Record<string, string>) {
    setErrorPerfil('');
    setCamposInvalidos([]);
    const habiaPerfil = perfilGuardado !== null;
    try {
      setPerfilGuardado(await guardarPerfil(perfilDeFiltros(filtros)));
      avisar(
        habiaPerfil
          ? 'Perfil guardado. Reemplaza al anterior: en el MVP hay un solo perfil.'
          : 'Perfil de búsqueda guardado.',
      );
    } catch (e) {
      if (!(e instanceof ErrorApi)) {
        avisar('No se pudo guardar el perfil de búsqueda.');
        return;
      }
      const campos = e.errores?.map((x) => x.campo) ?? [];
      setCamposInvalidos(campos);
      // El 422 de RN-023 ya trae la frase completa; otros 422 (por ejemplo, un rango de edad al
      // revés) se muestran campo por campo, como en la búsqueda
      setErrorPerfil(
        campos.some((c) => OBLIGATORIOS_PERFIL.includes(c)) ? e.message : mensajeDeError(e),
      );
    }
  }

  function cambiar(clave: string, valor: string | null) {
    const nuevos = new URLSearchParams(params);
    if (valor === null) nuevos.delete(clave);
    else nuevos.set(clave, valor);
    if (clave !== 'pagina') nuevos.delete('pagina');
    setParams(sinOrdenNoDisponible(nuevos));
  }

  const ordenesNoDisponibles = Object.fromEntries(
    (Object.keys(ORDENES) as OrdenBusqueda[])
      .map((o) => [o, motivoOrdenNoDisponible(o, params)])
      .filter(([, motivo]) => motivo !== null),
  ) as Partial<Record<OrdenBusqueda, string>>;

  async function alternar(j: JugadorResumen) {
    try {
      avisar(await alternarSeguimiento(j));
      // El mismo jugador puede estar en los destacados y en los candidatos: se actualizan los dos
      const alternado = (x: JugadorResumen) =>
        x.id === j.id ? { ...x, en_seguimiento: !x.en_seguimiento } : x;
      setRespuesta((r) => r && { ...r, resultados: r.resultados.map(alternado) });
      setDestacados((d) => d.map(alternado));
      setAscenso((a) => a.map(alternado));
    } catch {
      avisar('No se pudo actualizar la lista de seguimiento.');
    }
  }

  function compararSeleccion() {
    navegar(`/comparar?ids=${seleccion.map((s) => s.id).join(',')}`);
  }

  // UI-007: atajos de teclado. No actúan mientras se escribe en un campo ni con un diálogo abierto.
  useEffect(() => {
    function alTeclear(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName) || t.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === '/') {
        const campo = document.getElementById('nombre');
        if (campo) {
          e.preventDefault();
          campo.focus();
        }
      } else if (e.key === 'c' && seleccion.length >= 2) {
        compararSeleccion();
      } else if (e.key === '?') {
        setAyudaAbierta(true);
      }
    }
    document.addEventListener('keydown', alTeclear);
    return () => document.removeEventListener('keydown', alTeclear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seleccion]);

  // BUS-011: un destacado no se repite en los candidatos (los destacados solo están en la página 1)
  const idsDestacados = new Set(destacados.map((d) => d.id));
  const candidatos = respuesta?.resultados.filter((j) => !idsDestacados.has(j.id)) ?? [];
  // UI-019: el jugador del panel se busca en lo que se ve, así refleja los cambios de seguimiento
  const jugadorPanel =
    panel &&
    [...destacados, ...ascenso, ...(respuesta?.resultados ?? [])].find((j) => j.id === panel.id);
  function abrirPanel(j: JugadorResumen, boton: HTMLButtonElement) {
    setPanel({ id: j.id, boton });
  }
  function cerrarPanel() {
    panel?.boton.focus();
    setPanel(null);
  }

  const etiquetas = conLiga ? etiquetasDestacados(destacados) : etiquetasPorLiga(destacados);
  const etiquetasAsc = etiquetasAscenso(ascenso);
  const filtrosDeLaBusqueda = new URLSearchParams(params);
  filtrosDeLaBusqueda.delete('ver');
  filtrosDeLaBusqueda.delete('pagina');

  const filtrosSinPaginado = new URLSearchParams(params);
  filtrosSinPaginado.delete('pagina');
  filtrosSinPaginado.delete('orden');

  return (
    <div className="wrap app">
      <div className="app__head">
        <div>
          <h1>Buscar jugadores</h1>
          <p>
            {viendo
              ? 'Estos son los candidatos que cumplen tu búsqueda.'
              : 'Definí el perfil que necesita tu plantel y después mirá a los candidatos.'}
          </p>
        </div>
      </div>

      {/* UI-016: en los resultados el paso actual es Elegir; Buscar vuelve a los filtros */}
      <ProgresoFlujo paso={viendo ? 2 : 1} volverA={`/buscar?${filtrosDeLaBusqueda}`} />

      {!viendo && (
        <BarraFiltros
          modo="filtros"
          params={params}
          ligas={ligas}
          onCambiar={aplicarFiltros}
          onVerResultados={verResultados}
          onGuardarPerfil={guardarPerfilDeBusqueda}
          onCargarPerfil={
            perfilGuardado ? () => aplicarFiltros(filtrosDePerfil(perfilGuardado)) : undefined
          }
          resumenPerfil={perfilGuardado && resumenDePerfil(perfilGuardado, ligas)}
          errorPerfil={errorPerfil}
          camposInvalidos={camposInvalidos}
        />
      )}

      {!viendo && ascenso.length > 0 && (
        <section className="destacados destacados--ascenso" aria-labelledby="titulo-ascenso">
          <div className="destacados__cab">
            <h2 id="titulo-ascenso">Destacados del ascenso</h2>
            <p>
              Los 3 de mayor rating de cada liga del ascenso, con al menos {MINUTOS_MIN_DESTACADO}{' '}
              minutos jugados.
            </p>
          </div>
          <div className="pgrid">
            {ascenso.map((j) => (
              <TarjetaJugador
                key={j.id}
                jugador={j}
                filtros=""
                onAlternarSeguimiento={alternar}
                seleccionado={seleccion.some((s) => s.id === j.id)}
                onAlternarSeleccion={alternarSeleccion}
                etiquetas={etiquetasAsc.get(j.id)}
                onVistaRapida={abrirPanel}
              />
            ))}
          </div>
        </section>
      )}

      {viendo && (
        <>
          <BarraFiltros
            modo="resumen"
            params={params}
            ligas={ligas}
            onCambiar={aplicarFiltros}
            onModificar={modificarFiltros}
          />

          <div className="results">
            {destacados.length > 0 && (
              <section className="destacados" aria-labelledby="titulo-destacados">
                <div className="destacados__cab">
                  <h2 id="titulo-destacados">Destacados</h2>
                  <p>
                    {conLiga ? 'Mejor rating de tu búsqueda' : 'El mejor rating de cada liga'}, con
                    al menos {MINUTOS_MIN_DESTACADO} minutos jugados.
                  </p>
                </div>
                <div className="pgrid">
                  {destacados.map((j) => (
                    <TarjetaJugador
                      key={j.id}
                      jugador={j}
                      filtros={params.toString()}
                      onAlternarSeguimiento={alternar}
                      seleccionado={seleccion.some((s) => s.id === j.id)}
                      onAlternarSeleccion={alternarSeleccion}
                      etiquetas={etiquetas.get(j.id)}
                      onVistaRapida={abrirPanel}
                    />
                  ))}
                </div>
              </section>
            )}

            <div className="results__bar">
              <div>
                <h2 id="titulo-candidatos">Candidatos</h2>
                {respuesta && <p className="results__meta num">{respuesta.total} resultados</p>}
              </div>
              <label className="results__sort">
                Ordenar por
                <select
                  className="input"
                  value={orden}
                  onChange={(e) => cambiar('orden', e.target.value)}
                >
                  {Object.entries(ORDENES)
                    .filter(([v]) => !(v in ordenesNoDisponibles))
                    .map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            {error && (
              <div className="alert" role="alert">
                <span className="alert__i">!</span>
                <span>{error}</span>
              </div>
            )}

            {/* UI-021 y UI-022: en la primera carga no hay resultados anteriores que atenuar. Si
                tarda (el servidor gratis se duerme), se avisa en vez de dejar la espera muda */}
            {!respuesta && cargando && !error && (
              <>
                {demora && (
                  <p className="results__demora" role="status">
                    Está tardando más de lo normal. Seguimos buscando…
                  </p>
                )}
                <Esqueleto tipo="lista" />
              </>
            )}

            {respuesta && (
              <>
                {respuesta.liga_sin_datos && (
                  <div className="alert alert--warn">
                    <span className="alert__i">i</span>
                    <span>
                      Esa liga no está cubierta por nuestra fuente de datos. Elegí otra para seguir.
                    </span>
                  </div>
                )}
                {respuesta.excluidos_por_dato_faltante > 0 && (
                  <div className="alert alert--info">
                    <span className="alert__i">i</span>
                    <span>
                      {respuesta.excluidos_por_dato_faltante} jugador(es) quedaron afuera porque su
                      liga no publica alguna métrica por la que filtrás.
                    </span>
                  </div>
                )}
                {respuesta.excluidos_sin_valor > 0 && (
                  <div className="alert alert--info">
                    <span className="alert__i">i</span>
                    <span>
                      {respuesta.excluidos_sin_valor} jugador(es) quedaron afuera por no tener valor
                      de mercado publicado.
                    </span>
                  </div>
                )}

                {respuesta.total === 0 ? (
                  <div className="card empty">
                    <h3>No hay jugadores que cumplan estos filtros</h3>
                    {respuesta.sugerencia && (
                      <button
                        className="btn btn--primary"
                        type="button"
                        onClick={() => cambiar(respuesta.sugerencia!.filtro, null)}
                      >
                        Relajar {respuesta.sugerencia.etiqueta}
                      </button>
                    )}
                    <button
                      className="btn btn--ghost btn--sm"
                      type="button"
                      onClick={() => setParams({ ver: '1' })}
                    >
                      Limpiar todos los filtros
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mientras llegan los resultados nuevos se siguen viendo los anteriores, atenuados */}
                    <div className={`cuerpo${cargando ? ' is-cargando' : ''}`} aria-busy={cargando}>
                      {/* UI-016: región propia, separada de los destacados */}
                      <div className="pgrid" role="region" aria-labelledby="titulo-candidatos">
                        {candidatos.map((j) => (
                          <TarjetaJugador
                            key={j.id}
                            jugador={j}
                            filtros={params.toString()}
                            onAlternarSeguimiento={alternar}
                            seleccionado={seleccion.some((s) => s.id === j.id)}
                            onAlternarSeleccion={alternarSeleccion}
                            onVistaRapida={abrirPanel}
                          />
                        ))}
                      </div>
                    </div>
                    <Paginacion
                      pagina={respuesta.pagina}
                      totalPaginas={Math.ceil(respuesta.total / respuesta.tamano)}
                      onCambiar={(p) => cambiar('pagina', String(p))}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </>
      )}

      {ayudaAbierta && <AyudaAtajos onCerrar={() => setAyudaAbierta(false)} />}

      {jugadorPanel && (
        <PanelJugador
          jugador={jugadorPanel}
          filtros={params.toString()}
          seleccionado={seleccion.some((s) => s.id === jugadorPanel.id)}
          onAlternarSeleccion={alternarSeleccion}
          onAlternarSeguimiento={alternar}
          onCerrar={cerrarPanel}
        />
      )}

      {seleccion.length > 0 && (
        <BarraSeleccion
          seleccion={seleccion}
          onQuitar={(id) => setSeleccion(seleccion.filter((s) => s.id !== id))}
          onLimpiar={() => setSeleccion([])}
          onComparar={compararSeleccion}
        />
      )}
    </div>
  );
}
