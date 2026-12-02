import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeBlock from '../CodeBlock/CodeBlock';
import '../SimuladorFind/SimuladorFindInteractivo.css';
import './ApunteLab.css';
import {
  categoriaVisual,
  codigoInicial,
  comparar,
  elementosIniciales,
  etiquetaObjetivo,
  familiaDe,
  iconoDe,
  leerValor,
  nombreCorto,
  planDeSimulacion,
  valorTexto,
} from './simuladorApunte';

const OPERADORES = ['===', '!==', 'includes', '>', '<', '>=', '<='];

export default function SimuladorPasos({ metodo }) {
  const config = useMemo(() => {
    const categoria = categoriaVisual(metodo);
    const familia = familiaDe(metodo);
    const codigo = codigoInicial(metodo);
    const elementos = elementosIniciales(metodo, categoria, codigo);
    return {
      categoria,
      familia,
      codigo,
      elementos,
      icono: iconoDe(metodo, categoria),
      nombre: nombreCorto(metodo),
      titulo: metodo?.titulo ?? metodo?.id ?? 'este método',
      etiqueta: etiquetaObjetivo(categoria, metodo),
    };
  }, [metodo]);

  const [elementos, setElementos] = useState(config.elementos);
  const [objetivo, setObjetivo] = useState(() => {
    const plan = planDeSimulacion(metodo, {
      elementos: config.elementos,
      categoria: config.categoria,
    });
    return plan.parametro.valor;
  });
  const [operador, setOperador] = useState('===');
  const [speed, setSpeed] = useState(1000);
  const [pasoActual, setPasoActual] = useState(-1);
  const [auto, setAuto] = useState(false);
  const [editando, setEditando] = useState(null);

  const terminalRef = useRef(null);
  const arrastradoRef = useRef(null);

  const plan = useMemo(
    () =>
      planDeSimulacion(metodo, {
        elementos,
        objetivo,
        operador,
        categoria: config.categoria,
      }),
    [metodo, elementos, objetivo, operador, config.categoria],
  );

  const totalPasos = plan.pasos.length;
  const terminado = pasoActual >= totalPasos - 1;
  const iniciado = pasoActual >= 0;
  const actual = plan.pasos[pasoActual] ?? null;
  const vista = actual?.vista ?? plan.originales;
  const estados = actual?.estados ?? {};

  const logs = useMemo(() => {
    const inicial = {
      text: `> Simulador de <b>${config.titulo}</b> listo. Familia: <b>${plan.familiaEtiqueta}</b> · ${plan.familiaDescripcion}.`,
      type: 'log-info',
    };
    if (!iniciado) return [inicial];
    return [
      inicial,
      ...plan.pasos.slice(0, pasoActual + 1).map((paso) => ({
        text: paso.mensaje,
        type:
          paso.tipo === 'exito'
            ? 'log-success'
            : paso.tipo === 'fallo'
              ? 'log-error'
              : paso.tipo === 'final'
                ? 'log-error'
                : paso.tipo === 'acumulacion'
                  ? 'log-return'
                  : paso.tipo === 'transformacion'
                    ? 'log-eval'
                    : 'log-info',
      })),
    ];
  }, [config.titulo, iniciado, pasoActual, plan]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  const reiniciar = useCallback(() => {
    setAuto(false);
    setPasoActual(-1);
    setEditando(null);
  }, []);

  const avanzar = useCallback(() => {
    if (terminado) {
      setAuto(false);
      return;
    }
    setPasoActual((prev) => Math.min(prev + 1, totalPasos - 1));
  }, [terminado, totalPasos]);

  useEffect(() => {
    if (!auto || terminado) return undefined;
    const timer = setTimeout(avanzar, speed);
    return () => clearTimeout(timer);
  }, [auto, avanzar, speed, terminado]);

  const atras = () => {
    if (pasoActual < 0) return;
    setAuto(false);
    setPasoActual((prev) => Math.max(prev - 1, -1));
  };

  const alternarAuto = () => {
    if (auto) {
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
    if (auto) return;
    avanzar();
  };

  const cambiarObjetivo = (valor) => {
    setObjetivo(valor);
    reiniciar();
  };

  const cambiarOperador = (valor) => {
    setOperador(valor);
    reiniciar();
  };

  const editarElemento = (indiceElemento, texto) => {
    setElementos((prev) =>
      prev.map((valor, i) => (i === indiceElemento ? leerValor(texto) : valor)),
    );
    setEditando(null);
    reiniciar();
  };

  const eliminarElemento = (indiceElemento) => {
    setElementos((prev) => prev.filter((_, i) => i !== indiceElemento));
    reiniciar();
  };

  const soltar = (indiceDestino) => {
    const origen = arrastradoRef.current;
    arrastradoRef.current = null;
    if (origen === null || origen === indiceDestino) return;
    const copia = [...elementos];
    const [movido] = copia.splice(origen, 1);
    copia.splice(indiceDestino, 0, movido);
    setElementos(copia);
    reiniciar();
  };

  const estadoClase = (i) => {
    const estado = estados[i];
    if (estado === 'success') return 'sfi-found';
    if (estado === 'evaluating') return 'sfi-evaluating';
    if (estado === 'discarded') return 'sfi-discarded';
    if (estado === 'processed') return 'sfi-processed';
    if (estado === 'mutated') return 'sfi-mutated';
    return '';
  };

  const coincideObjetivo = (i) => {
    const valor = elementos[i];
    const clave = /map-|storage-|set-has|has$/.test(String(metodo?.id ?? ''))
      ? String(valorTexto(valor)).split(':')[0].trim()
      : valor;
    return comparar(clave, objetivo, operador);
  };

  return (
    <div className="sfi-container">
      <div className="sfi-code-panel">
        <div className="sfi-code-meta">
          <span className={`sfi-family-badge sfi-family-${plan.familia}`}>
            {plan.familiaIcono} {plan.familiaEtiqueta}
          </span>
          <span className="sfi-code-method">{config.titulo}</span>
          <span className="sfi-code-count">
            {iniciado ? `paso ${pasoActual + 1}/${totalPasos}` : `${totalPasos} pasos`}
          </span>
        </div>
        <CodeBlock code={plan.codigo} />
      </div>

      <div className="sfi-controls-bar">
        <div className="sfi-input-group">
          <label>{config.etiqueta}:</label>
          <input
            type="text"
            value={objetivo}
            onChange={(evento) => cambiarObjetivo(evento.target.value)}
            disabled={auto}
          />
        </div>

        {plan.necesitaOperador ? (
          <div className="sfi-input-group">
            <label>Operador:</label>
            <select
              value={operador}
              onChange={(evento) => cambiarOperador(evento.target.value)}
              disabled={auto}
            >
              {OPERADORES.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="sfi-input-group">
            <label>Modo:</label>
            <span className="sfi-static-value">
              {plan.familia === 'proceso' || plan.familia === 'estructura'
                ? 'fase a fase'
                : plan.familiaEtiqueta.toLowerCase()}
            </span>
          </div>
        )}

        <div style={{ flexGrow: 1 }} />

        <div className="sfi-input-group">
          <label>Velocidad:</label>
          <select
            value={speed}
            onChange={(evento) => setSpeed(Number(evento.target.value))}
          >
            <option value={2000}>0.5x</option>
            <option value={1000}>1x</option>
            <option value={500}>2x</option>
          </select>
        </div>

        <button type="button" className="sfi-btn" onClick={reiniciar}>
          🔄 Reset
        </button>
        <button
          type="button"
          className="sfi-btn"
          onClick={atras}
          disabled={!iniciado || auto}
        >
          ⏪ Atrás
        </button>
        <button
          type="button"
          className="sfi-btn sfi-primary"
          onClick={pasoManual}
          disabled={auto || terminado}
        >
          ⏭️ Paso a Paso
        </button>
        <button type="button" className="sfi-btn sfi-primary" onClick={alternarAuto}>
          {auto ? '⏸️ Pausar' : '▶️ Ejecutar'}
        </button>
      </div>

      {plan.familia === 'reduccion' && (
        <div className="sfi-accumulator">
          <span className="sfi-accumulator-label">ACUMULADOR</span>
          <code>{actual?.acumulado ?? (terminado ? plan.resultado : '0')}</code>
        </div>
      )}

      <div className="sfi-array-panel">
        {elementos.length === 0 && (
          <div className="sfi-result fail">La colección está vacía. Añade o edita elementos.</div>
        )}

        {elementos.map((valor, i) => {
          const visible = vista[i] ?? valorTexto(valor);
          const original = plan.originales[i] ?? valorTexto(valor);
          const transformado = visible !== original;
          return (
            <div
              key={`${metodo?.id ?? 'apunte'}-${i}-${valorTexto(valor)}`}
              className={`sfi-array-item ${estadoClase(i)} ${
                coincideObjetivo(i) && plan.necesitaOperador ? 'sfi-coincide' : ''
              }`}
              draggable
              onDragStart={(evento) => {
                arrastradoRef.current = i;
                evento.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(evento) => evento.preventDefault()}
              onDrop={(evento) => {
                evento.preventDefault();
                soltar(i);
              }}
            >
              <div className="sfi-index-badge">[{i}]</div>
              <div className="sfi-emoji-display">{plan.familiaIcono || config.icono}</div>

              {editando === i ? (
                <input
                  type="text"
                  className="sfi-edit-input"
                  defaultValue={original}
                  autoFocus
                  onBlur={(evento) => editarElemento(i, evento.target.value)}
                  onKeyDown={(evento) => {
                    if (evento.key === 'Enter') editarElemento(i, evento.currentTarget.value);
                    if (evento.key === 'Escape') setEditando(null);
                  }}
                />
              ) : (
                <div
                  className="sfi-value-display"
                  style={{ fontSize: '.9rem', wordBreak: 'break-word' }}
                  onClick={() => setEditando(i)}
                  title="Clic para editar"
                >
                  {visible}
                </div>
              )}

              {transformado && (
                <div className="sfi-value-original">antes: {original}</div>
              )}

              {plan.necesitaOperador && (
                <div className={`sfi-condition ${coincideObjetivo(i) ? 'ok' : 'no'}`}>
                  {coincideObjetivo(i) ? 'TRUE' : 'FALSE'}
                </div>
              )}

              <div className="sfi-item-actions">
                <button type="button" className="sfi-btn-edit" onClick={() => setEditando(i)}>
                  ✏️ Edit
                </button>
                <button
                  type="button"
                  className="sfi-btn-delete"
                  onClick={() => eliminarElemento(i)}
                  aria-label={`Eliminar el elemento ${i}`}
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {terminado && (
        <div className={`sfi-result ${plan.ok ? 'success' : 'fail'}`} role="status">
          {plan.mensajeFinal}
        </div>
      )}

      <div className="sfi-terminal-panel">
        <div className="sfi-terminal-header">TERMINAL DE SALIDA &amp; DEPURACIÓN</div>
        <div className="sfi-terminal-body" ref={terminalRef}>
          {logs.map((log, i) => (
            <div
              key={`${metodo?.id ?? 'apunte'}-log-${i}`}
              className={`sfi-log-line ${log.type}`}
              dangerouslySetInnerHTML={{ __html: log.text }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
