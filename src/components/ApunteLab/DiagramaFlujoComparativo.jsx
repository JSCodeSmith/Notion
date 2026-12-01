import { useEffect, useMemo, useRef, useState } from 'react';
import CodeBlock from '../CodeBlock/CodeBlock';
import '../SimuladorFind/DiagramaFlujoMetodos.css';
import { METODOS_DOCS } from '../../data/metodosDocs';
import { METODOS_FECHAS_DOCS } from '../../data/metodosFechas';
import { JS_APUNTES } from '../../data/jsApuntes';

const STEPS = [
  'node-start',
  'path-to-iter',
  'node-iter',
  'path-to-cond',
  'node-cond',
  'path-yes',
  'node-action',
  'path-to-return',
  'node-return',
];
const STEP_COUNT = STEPS.length;
const PALETA = ['#58a6ff', '#3fb950', '#d2a8ff'];
const SLOTS = ['find', 'filter', 'findindex'];

const TODOS_LOS_APUNTES = [
  ...Object.values(METODOS_DOCS),
  ...Object.values(METODOS_FECHAS_DOCS),
  ...Object.values(JS_APUNTES),
];

const textoDe = (item) => {
  if (item == null) return '';
  if (typeof item === 'string') return item;
  if (typeof item === 'object') return item.texto ?? item.descripcion ?? '';
  return String(item);
};

const limpiar = (item) =>
  textoDe(item)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const recortar = (texto, max = 28) =>
  texto.length <= max ? texto : `${texto.slice(0, max - 1).trimEnd()}…`;

const nombreCorto = (metodo) => {
  const firma = String(metodo?.firma ?? '').trim();
  if (firma) {
    return firma
      .split('(')[0]
      .trim()
      .replace(/^.*\.prototype\./, '')
      .replace(/^.*\./, '');
  }
  return String(metodo?.titulo ?? 'método').replace(/\s*\(.*\)\s*$/, '');
};

const normalizar = (texto) =>
  String(texto ?? '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s*\(.*?\)\s*/g, '')
    .replace(/^(array|string|number|date|object|function|typedarray)\.prototype\./i, '')
    .trim()
    .toLowerCase();

const buscarApunte = (nombre) => {
  const buscado = normalizar(nombre);
  if (!buscado) return null;
  return (
    TODOS_LOS_APUNTES.find((doc) => {
      const titulo = normalizar(doc?.titulo);
      const firma = normalizar(doc?.firma ?? doc?.titulo);
      return (
        titulo === buscado ||
        firma === buscado ||
        titulo.endsWith(`.${buscado}`) ||
        firma.endsWith(`.${buscado}`)
      );
    }) ?? null
  );
};

/* Extrae el primer método citado en cada línea de «Relación». */
const relacionadosDe = (metodo) =>
  (metodo?.relacion ?? [])
    .map((item) => {
      const texto = textoDe(item);
      const negrita = texto.match(/\*\*`?([^`*]+)`?\*\*/);
      const codigo = texto.match(/`([^`()]{2,}(?:\(\))?)`/);
      const nombre = (negrita?.[1] ?? codigo?.[1] ?? '')
        .replace(/\(\)$/, '')
        .trim();
      return {
        nombre,
        descripcion: limpiar(texto),
      };
    })
    .filter((item) => item.nombre)
    .slice(0, 2);

const pasosDe = (doc) => {
  const lista = (doc?.comoFunciona ?? []).map(limpiar).filter(Boolean);
  return (lista.length ? lista : ['Recibe la entrada.', 'Ejecuta la operación.', 'Devuelve el resultado.']).slice(
    0,
    3,
  );
};

const codigoDe = (doc, relacion) => {
  const sintaxis = doc?.sintaxis?.find((item) => item?.code)?.code;
  if (sintaxis) return sintaxis;
  const ejemplo = doc?.ejemplos?.find((item) => item?.code)?.code;
  if (ejemplo) return ejemplo;
  if (relacion) {
    return `// ${relacion.nombre}\n// ${relacion.descripcion}`;
  }
  return `// ${doc?.titulo ?? 'Método'}\n// Selecciona una pestaña para ver su código.`;
};

export default function DiagramaFlujoComparativo({ metodo }) {
  const slots = useMemo(() => {
    const actual = {
      key: 'find',
      label: nombreCorto(metodo),
      color: PALETA[0],
      doc: metodo,
      descripcion: limpiar(metodo?.definicion),
      pasos: pasosDe(metodo),
      code: codigoDe(metodo),
    };

    const relacionados = relacionadosDe(metodo).map((relacion, indice) => {
      const doc = buscarApunte(relacion.nombre);
      return {
        key: SLOTS[indice + 1] ?? 'findindex',
        label: relacion.nombre,
        color: PALETA[indice + 1] ?? PALETA[2],
        doc,
        descripcion: relacion.descripcion,
        pasos: pasosDe(doc),
        code: codigoDe(doc, relacion),
      };
    });

    const lista = [actual, ...relacionados];

    if (lista.length < 2) {
      lista.push({
        key: 'filter',
        label: 'Alternativa',
        color: PALETA[1],
        doc: null,
        descripcion:
          'No hay un método hermano declarado en este apunte. Compara el flujo actual con una alternativa equivalente de la misma categoría.',
        pasos: pasosDe(null),
        code: '// Alternativa equivalente\n// Revisa «Relación con otros conceptos».',
      });
    }

    return lista;
  }, [metodo]);

  const [activeKey, setActiveKey] = useState(slots[0]?.key ?? 'find');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const timerRef = useRef(null);

  const seleccionado =
    slots.find((slot) => slot.key === activeKey) ?? slots[0];
  const isRunning = isPlaying && currentStep < STEP_COUNT;

  const handleSelect = (slot) => {
    setActiveKey(slot.key);
    setIsPlaying(false);
    setCurrentStep(0);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const playSimulation = () => {
    if (isRunning) {
      setIsPlaying(false);
      setCurrentStep(0);
      return;
    }
    setIsPlaying(true);
    setCurrentStep(0);
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    timerRef.current = setInterval(() => {
      setCurrentStep((prev) => Math.min(prev + 1, STEP_COUNT));
    }, 800);
    return () => clearInterval(timerRef.current);
  }, [isPlaying]);

  const isActive = (elementIds) => {
    if (!isRunning) return true;
    const stepIds = elementIds.split(' ');
    return stepIds.some((id) => {
      const index = STEPS.indexOf(id);
      return index !== -1 && index <= currentStep;
    });
  };

  const nombres = slots.map((slot) => slot.label);

  return (
    <div
      className="df-container"
      style={{
        '--find': slots[0]?.color ?? PALETA[0],
        '--filter': slots[1]?.color ?? PALETA[1],
        '--findindex': slots[2]?.color ?? PALETA[2],
      }}
    >
      <div className="df-header">
        <h2>Diagrama de Flujo Comparativo</h2>
        <p>
          Compara <b>{nombres[0]}</b>
          {nombres.length > 1
            ? ` con ${nombres.slice(1).map((n) => `«${n}»`).join(' y ')}`
            : ' con sus alternativas'}
          . Pulsa <b>Simular Flujo</b> y observa cuándo decide y qué devuelve.
        </p>
      </div>

      <div className="df-controls">
        <div className="df-tabs">
          {slots.map((slot) => (
            <button
              key={slot.key}
              type="button"
              className={`df-btn ${activeKey === slot.key ? 'active' : ''}`}
              onClick={() => handleSelect(slot)}
              style={{ '--btn-color': slot.color }}
            >
              {slot.key === 'find' ? `Actual: ${slot.label}` : slot.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`df-play-btn ${isRunning ? 'playing' : ''}`}
          onClick={playSimulation}
        >
          {isRunning ? '⏹ Detener' : '▶ Simular Flujo'}
        </button>
      </div>

      {isRunning && (
        <div className="df-progress-bar">
          <div
            className="df-progress-fill"
            style={{ width: `${(currentStep / (STEP_COUNT - 1)) * 100}%` }}
          />
          <span className="df-progress-text">
            Paso {currentStep} de {STEP_COUNT - 1}
          </span>
        </div>
      )}

      <div className="df-workspace">
        <div className="df-diagram">
          <div className="df-scroll-area">
            <div className="df-canvas">
              <svg>
                <defs>
                  <marker
                    id="flecha-comparativo"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
                  </marker>
                </defs>

                <path
                  className={`df-path common ${isActive('node-start path-to-iter') ? 'visible' : ''}`}
                  d="M 280 80 L 280 110"
                  markerEnd="url(#flecha-comparativo)"
                />
                <path
                  className={`df-path common ${isActive('node-iter path-to-cond') ? 'visible' : ''}`}
                  d="M 280 160 L 280 200"
                  markerEnd="url(#flecha-comparativo)"
                />

                <path
                  className={`df-path no ${isActive('node-cond') ? 'visible' : ''}`}
                  d="M 200 260 L 110 260 L 110 320"
                  markerEnd="url(#flecha-comparativo)"
                />
                <path
                  className={`df-path no ${isActive('node-cond') ? 'visible' : ''}`}
                  d="M 110 320 L 110 390"
                  markerEnd="url(#flecha-comparativo)"
                />

                <path
                  className={`df-path yes ${isActive('node-cond path-yes') ? 'visible' : ''}`}
                  d="M 360 260 L 450 260 L 450 320"
                  markerEnd="url(#flecha-comparativo)"
                />

                <path
                  className={`df-path ${seleccionado.key} ${isActive('node-action path-to-return') ? 'visible' : ''}`}
                  d="M 530 340 L 610 340"
                  markerEnd="url(#flecha-comparativo)"
                />
              </svg>

              <div
                className={`df-node ${isActive('node-start') ? 'active' : ''}`}
                style={{ left: '280px', top: '45px' }}
              >
                🏁 Inicio
              </div>

              <div
                className={`df-node ${isActive('node-iter') ? 'active' : ''}`}
                style={{ left: '280px', top: '135px' }}
              >
                🔁 {recortar(seleccionado.pasos[0] ?? 'Recibir entrada', 24)}
              </div>

              <div
                className={`df-node decision ${isActive('node-cond') ? 'active' : ''}`}
                style={{ left: '280px', top: '260px' }}
              >
                ¿Se cumple?
              </div>

              <div
                className={`df-label no ${isActive('node-cond') ? 'active' : ''}`}
                style={{ left: '150px', top: '245px' }}
              >
                No
              </div>
              <div
                className={`df-label yes ${isActive('node-cond path-yes') ? 'active' : ''}`}
                style={{ left: '410px', top: '245px' }}
              >
                Sí
              </div>

              <div
                className={`df-node ${isActive('node-cond') ? 'active' : ''}`}
                style={{ left: '110px', top: '350px', width: '130px' }}
              >
                ¿Fin?
              </div>
              <div
                className={`df-node ${isActive('node-cond') ? 'active' : ''}`}
                style={{
                  left: '110px',
                  top: '440px',
                  borderColor: 'var(--red)',
                  width: '130px',
                }}
              >
                🚦 Sin resultado
              </div>

              <div
                className={`df-node ${seleccionado.key} ${isActive('node-action') ? 'active' : ''}`}
                style={{ left: '450px', top: '340px' }}
              >
                <span style={{ color: seleccionado.color }}>
                  {recortar(seleccionado.label, 18)}:
                </span>{' '}
                {recortar(seleccionado.pasos[1] ?? 'Ejecutar', 16)}
              </div>

              <div
                className={`df-node ${seleccionado.key} ${isActive('node-action node-return') ? 'active' : ''}`}
                style={{ left: '680px', top: '340px', width: '130px' }}
              >
                {recortar(seleccionado.pasos[2] ?? '✅ Resultado', 18)}
              </div>
            </div>
          </div>
        </div>

        <div className="df-code-panel">
          <div className="df-code-header">
            <span>💻 Código del Método</span>
            <span className="df-code-lang">JavaScript</span>
          </div>
          <div className="df-code-content">
            <CodeBlock code={seleccionado.code} />
            {seleccionado.descripcion && (
              <p
                style={{
                  margin: '14px 0 0',
                  color: '#8b949e',
                  fontSize: '0.8rem',
                  lineHeight: 1.55,
                }}
              >
                {seleccionado.descripcion}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
