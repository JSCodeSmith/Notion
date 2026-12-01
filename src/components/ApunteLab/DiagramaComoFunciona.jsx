import { useEffect, useMemo, useRef, useState } from 'react';
import '../SimuladorFind/SimuladorFindDiagrama.css';

/* Algunos apuntes guardan los pasos como `{ texto, code }`. */
const textoDe = (item) => {
  if (item == null) return '';
  if (typeof item === 'string') return item;
  if (typeof item === 'object') return item.texto ?? item.descripcion ?? '';
  return String(item);
};

/* Texto plano para etiquetas: quita **negritas** y `código`. */
const sinMarcas = (texto) =>
  String(textoDe(texto))
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const recortar = (texto, max = 54) => {
  const limpio = sinMarcas(texto);
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, max - 1).trimEnd()}…`;
};

/* Mantiene negritas y código inline en la lista de teoría. */
const conFormato = (texto) =>
  textoDe(texto)
    .split(/(\*\*.+?\*\*|`[^`]+`)/g)
    .map((parte, i) => {
      if (parte.startsWith('**') && parte.endsWith('**')) {
        return <strong key={i}>{parte.slice(2, -2)}</strong>;
      }
      if (parte.startsWith('`') && parte.endsWith('`')) {
        return <code key={i}>{parte.slice(1, -1)}</code>;
      }
      return parte;
    });

const nombreCorto = (metodo) => {
  const firma = String(metodo.firma ?? '').trim();
  if (!firma) return String(metodo.titulo ?? 'método').replace(/\(\)$/, '');
  const antes = firma.split('(')[0].trim();
  return antes.replace(/^.*\.prototype\./, '');
};

const argumentosDe = (metodo) => {
  const match = String(metodo.firma ?? '').match(/\(([^)]*)\)/);
  return match?.[1]?.trim() || '...';
};

const PASOS_POR_DEFECTO = [
  'Recibe los argumentos indicados por la firma.',
  'Ejecuta la operación que describe el método.',
  'Devuelve el resultado al código que lo llamó.',
];

export default function DiagramaComoFunciona({ metodo }) {
  const pasos = useMemo(() => {
    const propios = (metodo.comoFunciona ?? []).map(sinMarcas).filter(Boolean);
    if (propios.length) return propios.slice(0, 5);
    const extra = (metodo.queEs ?? []).map(sinMarcas).filter(Boolean);
    if (extra.length) return extra.slice(0, 4);
    return PASOS_POR_DEFECTO;
  }, [metodo]);

  const [entrada, setEntrada] = useState(() => argumentosDe(metodo));

  const flujo = useMemo(() => {
    const n = pasos.length;
    const hueco = 400 / (n + 1);
    const nodos = [
      {
        id: 'inicio',
        y: 34,
        tipo: 'pill',
        label: `Inicio: ${nombreCorto(metodo)}(${recortar(entrada, 16)})`,
      },
      ...pasos.map((paso, i) => ({
        id: `paso-${i}`,
        y: 34 + hueco * (i + 1),
        label: `Paso ${i + 1}`,
        sub: recortar(paso, 48),
      })),
      {
        id: 'retorno',
        y: 466,
        tipo: 'pill ret-success',
        label: `Return ${recortar(metodo.retorno ?? 'resultado', 24)}`,
      },
    ];
    const paths = nodos.slice(0, -1).map((nodo, i) => ({
      id: `p${i}`,
      d: `M 300 ${nodo.y + 28} L 300 ${nodos[i + 1].y - 28}`,
    }));
    return { nodos, paths, total: nodos.length };
  }, [pasos, metodo, entrada]);

  const [indice, setIndice] = useState(0);
  const [auto, setAuto] = useState(false);
  const [logs, setLogs] = useState([
    { texto: '> Flujo reiniciado. Listo para ejecutar.', clase: 'log-info' },
  ]);
  const consolaRef = useRef(null);

  const enMarcha = auto && indice < flujo.total;
  const terminado = indice >= flujo.total;
  const actual = flujo.nodos[indice - 1] ?? null;

  useEffect(() => {
    if (consolaRef.current) {
      consolaRef.current.scrollTop = consolaRef.current.scrollHeight;
    }
  }, [logs]);

  const avanzar = () => {
    if (indice >= flujo.total) return;
    const siguiente = indice + 1;
    const nodo = flujo.nodos[siguiente - 1];
    setIndice(siguiente);

    const mensaje =
      nodo.id === 'inicio'
        ? `▶ Inicio: ${nombreCorto(metodo)}(${entrada})`
        : nodo.id === 'retorno'
          ? `■ ${nodo.label}`
          : `• ${pasos[siguiente - 2] ?? nodo.label}`;
    const clase =
      nodo.id === 'retorno'
        ? 'log-success'
        : nodo.id === 'inicio'
          ? 'log-info'
          : 'log-eval';
    setLogs((prev) => [...prev, { texto: mensaje, clase }]);
  };

  useEffect(() => {
    if (!enMarcha) return undefined;
    const timer = setTimeout(avanzar, 1200);
    return () => clearTimeout(timer);
    // avanzar depende de indice, que ya está en las dependencias.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enMarcha, indice]);

  const reiniciar = () => {
    setAuto(false);
    setIndice(0);
    setLogs([
      { texto: '> Flujo reiniciado. Listo para ejecutar.', clase: 'log-info' },
    ]);
  };

  const alternarAuto = () => {
    if (enMarcha) {
      setAuto(false);
      return;
    }
    if (terminado) {
      reiniciar();
      setAuto(true);
      return;
    }
    setAuto(true);
  };

  const pasoManual = () => {
    setAuto(false);
    avanzar();
  };

  const activo = (id) => (actual?.id === id ? 'active' : '');
  const camino = (i) => {
    if (i >= indice - 1) return '';
    return flujo.nodos[i + 1]?.id === 'retorno'
      ? 'active-green flowing'
      : 'active flowing';
  };

  const pasoTeoria = indice >= 2 ? indice - 2 : -1;

  const cambiarEntrada = (valor) => {
    setEntrada(valor);
    reiniciar();
  };

  return (
    <div className="sim-diagrama-find">
      <div className="left-panel">
        <div className="title">⚙️ ¿Cómo funciona?</div>

        <div className="theory-list">
          {pasos.map((texto, i) => (
            <div
              key={`${metodo.id}-teoria-${i}`}
              className={`theory-step ${i === pasoTeoria ? 'active' : ''}`}
            >
              <div className="num">{i + 1}</div>
              <p>{conFormato(texto)}</p>
            </div>
          ))}
        </div>

        <div className="input-group">
          <label>Argumentos de prueba</label>
          <input
            type="text"
            className="input-field"
            value={entrada}
            onChange={(e) => cambiarEntrada(e.target.value)}
            disabled={enMarcha}
          />
        </div>

        <div className="btn-group">
          <div className="btn-row">
            <button type="button" className="btn btn-run" onClick={alternarAuto}>
              {enMarcha ? '⏸ Pausar' : '▶ Auto'}
            </button>
            <button
              type="button"
              className="btn btn-step"
              onClick={pasoManual}
              disabled={enMarcha || terminado}
            >
              ⏭ Paso
            </button>
          </div>
          <button type="button" className="btn btn-reset" onClick={reiniciar}>
            🔄 Reiniciar
          </button>
        </div>

        <div className={`result-box ${terminado ? 'success' : ''}`}>
          <div className="label">Resultado Final</div>
          <div className="value">
            {terminado
              ? recortar(metodo.retorno ?? 'Resultado listo', 40)
              : 'Esperando...'}
          </div>
        </div>
      </div>

      <div className="right-panel">
        <div className="diagram-wrapper">
          <div className="canvas">
            <svg viewBox="0 0 600 500" preserveAspectRatio="none">
              <defs>
                <marker
                  id={`flecha-como-${metodo.id}`}
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#3f3f46" />
                </marker>
              </defs>
              {flujo.paths.map((p, i) => (
                <path
                  key={`${metodo.id}-path-${p.id}`}
                  className={camino(i)}
                  d={p.d}
                  markerEnd={`url(#flecha-como-${metodo.id})`}
                />
              ))}
            </svg>

            {flujo.nodos.map((nodo) => (
              <div
                key={`${metodo.id}-nodo-${nodo.id}`}
                className={[
                  'node',
                  nodo.tipo === 'pill' ? 'pill' : '',
                  nodo.tipo === 'pill ret-success' ? 'pill ret-success' : '',
                  activo(nodo.id),
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ left: '50%', top: `${(nodo.y / 500) * 100}%` }}
              >
                {nodo.label}
                {nodo.sub && <div className="sub">{nodo.sub}</div>}
              </div>
            ))}
          </div>
        </div>

        <div className="console-wrapper">
          <div className="console-header">
            <span>Terminal de Depuración</span>
            <span style={{ color: 'var(--text-muted)' }}>
              ● {enMarcha ? 'Auto' : terminado ? 'Completado' : 'Listo'}
            </span>
          </div>
          <div className="console-body" ref={consolaRef}>
            {logs.map((linea, i) => (
              <div
                key={`${metodo.id}-log-${i}`}
                className={`log-line ${linea.clase}`}
              >
                {linea.texto}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
