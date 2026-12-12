import { useId, useState } from 'react';

import { actualizarSeguimiento } from '../servicios/seguimiento';
import type { DatosSeguimiento, EstadoSeguimiento } from '../tipos/api';
import { ESTADOS_SEGUIMIENTO } from '../utilidades/formato';

interface Props {
  jugadorId: number;
  nombre: string;
  datos: DatosSeguimiento;
  onGuardado: (datos: DatosSeguimiento) => void;
}

const LARGO = { origen: 120, notas: 2000, video_url: 500 } as const;

/** SEG-003: lo que el usuario anota de un jugador de su lista: estado (RN-055), quién lo acercó,
 *  notas y video. Se lee de un vistazo y se edita en el lugar. */
export default function NotasSeguimiento({ jugadorId, nombre, datos, onGuardado }: Props) {
  const id = useId();
  const [editando, setEditando] = useState(false);
  const [estado, setEstado] = useState<EstadoSeguimiento>(datos.estado);
  const [origen, setOrigen] = useState(datos.origen ?? '');
  const [notas, setNotas] = useState(datos.notas ?? '');
  const [video, setVideo] = useState(datos.video_url ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  function abrir() {
    setEstado(datos.estado);
    setOrigen(datos.origen ?? '');
    setNotas(datos.notas ?? '');
    setVideo(datos.video_url ?? '');
    setError('');
    setEditando(true);
  }

  async function guardar() {
    const link = video.trim();
    if (link && !/^https?:\/\//i.test(link)) {
      setError('El video tiene que ser un link que empiece con http:// o https://.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      const guardado = await actualizarSeguimiento(jugadorId, {
        estado,
        origen: origen.trim(),
        notas: notas.trim(),
        video_url: link,
      });
      onGuardado(guardado);
      setEditando(false);
    } catch {
      setError('No se pudo guardar. Probá de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  if (!editando) {
    const vacio = !datos.origen && !datos.notas && !datos.video_url;
    return (
      <div className="notas-seg">
        <div className="notas-seg__cab">
          <span className={`chip notas-seg__estado notas-seg__estado--${datos.estado}`}>
            {ESTADOS_SEGUIMIENTO[datos.estado]}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-label={`${vacio ? 'Anotar sobre' : 'Editar notas de'} ${nombre}`}
            onClick={abrir}
          >
            {vacio ? 'Anotar' : 'Editar'}
          </button>
        </div>
        {datos.origen && (
          <p className="notas-seg__dato">
            <span>Lo acercó</span> <b>{datos.origen}</b>
          </p>
        )}
        {datos.notas && <p className="notas-seg__texto">{datos.notas}</p>}
        {datos.video_url && (
          <a
            className="notas-seg__video"
            href={datos.video_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver video ↗
          </a>
        )}
      </div>
    );
  }

  return (
    <form
      className="notas-seg notas-seg--form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void guardar();
      }}
    >
      <label htmlFor={`${id}-estado`}>Estado</label>
      <select
        id={`${id}-estado`}
        className="input"
        value={estado}
        onChange={(e) => setEstado(e.target.value as EstadoSeguimiento)}
      >
        {Object.entries(ESTADOS_SEGUIMIENTO).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <label htmlFor={`${id}-origen`}>Lo acercó</label>
      <input
        id={`${id}-origen`}
        className="input"
        maxLength={LARGO.origen}
        placeholder="Ej.: representante, DT, un conocido"
        value={origen}
        onChange={(e) => setOrigen(e.target.value)}
      />
      <label htmlFor={`${id}-notas`}>Notas</label>
      <textarea
        id={`${id}-notas`}
        className="input"
        rows={4}
        maxLength={LARGO.notas}
        placeholder="Lo que viste, incluidos los defectos"
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
      />
      <label htmlFor={`${id}-video`}>Link al video</label>
      <input
        id={`${id}-video`}
        className="input"
        type="url"
        inputMode="url"
        maxLength={LARGO.video_url}
        placeholder="https://…"
        value={video}
        onChange={(e) => setVideo(e.target.value)}
      />
      {error && (
        <p className="notas-seg__error" role="alert">
          {error}
        </p>
      )}
      <div className="notas-seg__acciones">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditando(false)}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary btn--sm" disabled={guardando}>
          Guardar
        </button>
      </div>
    </form>
  );
}
