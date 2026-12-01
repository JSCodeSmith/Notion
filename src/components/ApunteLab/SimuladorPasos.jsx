import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeBlock from '../CodeBlock/CodeBlock';
import '../SimuladorFind/SimuladorFindInteractivo.css';
import './ApunteLab.css';
import {
  categoriaVisual,
  codigoInicial,
  elementosIniciales,
  esBusqueda,
  etiquetaObjetivo,
  iconoDe,
  leerValor,
  nombreCorto,
  pasosDe,
  recortar,
  resultadoDe,
  valorTexto,
} from './simuladorApunte';

const OPERADORES = ['===', '!==', 'includes', '>', '<', '>=', '<='];

const comparar = (valor, objetivo, operador) => {
  const textoValor = String(valorTexto(valor));
  const textoObjetivo = String(objetivo ?? '');
  const numeroValor = Number(valor);
  const numeroObjetivo = Number(textoObjetivo);
  const numerosValidos =
    Number.isFinite(numeroValor) && Number.isFinite(numeroObjetivo);

  switch (operador) {
    case '===':
      return numerosValidos ? numeroValor === numeroObjetivo : textoValor === textoObjetivo;
    case '!==':
      return numerosValidos ? numeroValor !== numeroObjetivo : textoValor !== textoObjetivo;
    case 'includes':
      return textoValor.includes(textoObjetivo);
    case '>':
      return numeroValor > numeroObjetivo;
    case '<':
      return numeroValor < numeroObjetivo;
    case '>=':
      return numeroValor >= numeroObjetivo;
    case '<=':
      return numeroValor <= numeroObjetivo;
    default:
      return false;
  }
};

export default function SimuladorPasos({ metodo }) {
  const config = useMemo(() => {
    const categoria = categoriaVisual(metodo);
    const codigo = codigoInicial(metodo);
    const elementos = elementosIniciales(metodo, categoria, codigo);
    return {
      categoria,
      codigo,
      elementos,
      pasos: pasosDe(metodo),
      icono: iconoDe(metodo, categoria),
      busqueda: esBusqueda(metodo),
      etiquetaObjetivo: etiquetaObjetivo(categoria),
      nombre: nombreCorto(metodo),
      titulo: metodo?.titulo ?? metodo?.id ?? 'este método',
    };
  }, [metodo]);

  const [elementos, setElementos] = useState(config.elementos);
  const [objetivo, setObjetivo] = useState(() => valorTexto(config.elementos[0] ?? ''));
  const [operador, setOperador] = useState('===');
  const [speed, setSpeed] = useState(1000);
  const [indice, setIndice] = useState(-1);
  const [encontrado, setEncontrado] = useState(-1);
  const [noEncontrado, setNoEncontrado] = useState(false);
  const [completado, setCompletado] = useState(false);
  const [auto, setAuto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [historialTam, setHistorialTam] = useState(0);
  const [logs, setLogs] = useState(() => [
    {
      text: `> Simulador de <b>${config.titulo}</b> listo. Edita las tarjetas o pulsa Ejecutar.`,
      type: 'log-info',
    },
  ]);

  const terminalRef = useRef(null);
  const historialRef = useRef([]);
  const arrastradoRef = useRef(null);

  const total = elementos.length;
  const terminado = encontrado !== -1 || noEncontrado || completado;
  const resultado = resultadoDe(metodo, config.categoria, elementos, objetivo, encontrado);
  const resultadoOk = encontrado !== -1 || completado || (!config.busqueda && !noEncontrado);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  const agregarLog = useCallback((text, type = 'log-info') => {
    setLogs((prev) => [...prev, { text, type }]);
  }, []);

  const guardarEstado = useCallback(() => {
    historialRef.current.push({
      indice,
      encontrado,
      noEncontrado,
      completado,
      elementos: [...elementos],
      logs: [...logs],
    });
    setHistorialTam(historialRef.current.length);
  }, [completado, elementos, encontrado, indice, logs, noEncontrado]);

  const reiniciar = useCallback(() => {
    setAuto(false);
    setIndice(-1);
    setEncontrado(-1);
    setNoEncontrado(false);
    setCompletado(false);
    setEditando(null);
    historialRef.current = [];
    setHistorialTam(0);
    setLogs([
      {
        text: `> Simulador reiniciado. <b>${config.titulo}</b> listo para ejecutar.`,
        type: 'log-info',
      },
    ]);
  }, [config.titulo]);

  const avanzar = useCallback(() => {
    if (encontrado !== -1 || noEncontrado || completado) {
      setAuto(false);
      return;
    }

    guardarEstado();
    let actual = indice;

    if (actual === -1) {
      actual = 0;
      setIndice(0);
      agregarLog(
        `<b>Iniciando ${config.nombre}:</b> ${recortar(config.pasos[0] ?? '', 160)}`,
        'log-info',
      );
    }

    if (actual >= total) {
      setCompletado(true);
      setAuto(false);
      agregarLog(
        `✅ <b>${config.nombre}</b> recorrió todo el flujo. Resultado: <code>${resultado}</code>`,
        'log-success',
      );
      return;
    }

    const valor = elementos[actual];
    const paso = config.pasos[actual % config.pasos.length];
    const coincide = comparar(valor, objetivo, operador);
    const etiqueta = valorTexto(valor);

    agregarLog(
      `<b>Paso ${actual + 1}/${Math.max(total, 1)}:</b> ${recortar(paso ?? '', 150)}`,
      'log-eval',
    );

    if (coincide && config.busqueda) {
      setEncontrado(actual);
      setAuto(false);
      agregarLog(
        `✅ <b>¡Coincidencia encontrada!</b> En el índice [${actual}], <code>${etiqueta}</code> ${operador} <code>${objetivo}</code> es TRUE.`,
        'log-success',
      );
      agregarLog(
        `💡 <b>¿Por qué se detiene aquí?</b> ${config.nombre} devuelve el primer resultado que cumple la condición y rompe el recorrido.`,
        'log-highlight',
      );
      agregarLog(`Resultado final: <code>${etiqueta}</code>`, 'log-info');
      return;
    }

    if (coincide) {
      agregarLog(
        `✅ Índice [${actual}]: <code>${etiqueta}</code> ${operador} <code>${objetivo}</code> es TRUE.`,
        'log-success',
      );
    } else {
      agregarLog(
        `❌ Índice [${actual}]: <code>${etiqueta}</code> ${operador} <code>${objetivo}</code> es FALSE. Se descarta y continúa.`,
        'log-error',
      );
    }

    setIndice(actual + 1);

    if (actual + 1 >= total) {
      if (config.busqueda) {
        setNoEncontrado(true);
        setAuto(false);
        agregarLog(
          `⚠️ Fin de la colección. Ningún elemento cumple la condición. Resultado: <code>${resultado}</code>`,
          'log-error',
        );
      } else {
        setCompletado(true);
        setAuto(false);
        agregarLog(
          `✅ <b>${config.nombre}</b> completó el recorrido. Resultado: <code>${resultado}</code>`,
          'log-success',
        );
      }
    }
  }, [
    agregarLog,
    completado,
    config.busqueda,
    config.nombre,
    config.pasos,
    elementos,
    encontrado,
    guardarEstado,
    indice,
    noEncontrado,
    objetivo,
    operador,
    resultado,
    total,
  ]);

  useEffect(() => {
    if (!auto || terminado) return undefined;
    const timer = setTimeout(avanzar, speed);
    return () => clearTimeout(timer);
  }, [auto, avanzar, speed, terminado]);

  const atras = () => {
    const anterior = historialRef.current.pop();
    if (!anterior) return;
    setAuto(false);
    setIndice(anterior.indice);
    setEncontrado(anterior.encontrado);
    setNoEncontrado(anterior.noEncontrado);
    setCompletado(anterior.completado);
    setElementos(anterior.elementos);
    setLogs(anterior.logs);
    setHistorialTam(historialRef.current.length);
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
    if (completado) return 'sfi-found';
    if (i === encontrado) return 'sfi-found';
    if (i === indice && !noEncontrado) return 'sfi-evaluating';
    if (indice > i || noEncontrado) return 'sfi-discarded';
    return '';
  };

  return (
    <div className="sfi-container">
      <div className="sfi-code-panel">
        <CodeBlock code={config.codigo} />
      </div>

      <div className="sfi-controls-bar">
        <div className="sfi-input-group">
          <label>{config.etiquetaObjetivo}:</label>
          <input
            type="text"
            value={objetivo}
            onChange={(evento) => cambiarObjetivo(evento.target.value)}
            disabled={auto}
          />
        </div>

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
          disabled={historialTam === 0 || auto}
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

      <div className="sfi-array-panel">
        {elementos.length === 0 && (
          <div className="sfi-result fail">La colección está vacía. Añade o edita elementos.</div>
        )}

        {elementos.map((valor, i) => (
          <div
            key={`${metodo?.id ?? 'apunte'}-${i}-${valorTexto(valor)}`}
            className={`sfi-array-item ${estadoClase(i)}`}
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
            <div className="sfi-emoji-display">{config.icono}</div>

            {editando === i ? (
              <input
                type="text"
                className="sfi-edit-input"
                defaultValue={valorTexto(valor)}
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
                {valorTexto(valor)}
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
        ))}
      </div>

      {terminado && (
        <div className={`sfi-result ${resultadoOk ? 'success' : 'fail'}`} role="status">
          {resultadoOk
            ? `✅ ${config.nombre} devolvió ${resultado}`
            : `❌ ${config.nombre} recorrió todo y devolvió ${resultado}`}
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
