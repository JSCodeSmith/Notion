import { useMemo, useRef, useState } from 'react';
import { ejecutarEnSandbox, salidaDe } from './ejecutarApunte';
import { ejemplosLaboratorio } from './laboratorioApunte';
import './ApunteLab.css';

export default function EntornoApunte({ metodo, modo = 'entorno' }) {
  const esSimulador = modo === 'simulador';
  const ejemplos = useMemo(() => ejemplosLaboratorio(metodo), [metodo]);
  const [indice, setIndice] = useState(0);
  const [codigo, setCodigo] = useState(() => ejemplos[0]?.code ?? '');
  const [logs, setLogs] = useState(() => [
    {
      nivel: 'sistema',
      texto: '🧪 Entorno listo. Edita el código y pulsa «Ejecutar» para probarlo.',
    },
  ]);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(null);
  const [corriendo, setCorriendo] = useState(false);
  const consolaRef = useRef(null);

  if (ejemplos.length === 0) {
    return (
      <section className="ap-lab ap-lab--entorno">
        <header className="ap-lab__hero">
          <div className="ap-lab__hero-main">
            <span className="ap-lab__hero-icon" aria-hidden="true">
              {esSimulador ? '🎮' : '🧪'}
            </span>
            <div>
              <p className="ap-lab__eyebrow">
                {esSimulador ? 'SIMULADOR INTERACTIVO' : 'ENTORNO DE PRUEBAS'}
              </p>
              <h3 className="ap-lab__title">
                {esSimulador ? 'Simulador interactivo' : 'Entorno de Pruebas'}
              </h3>
              <p className="ap-lab__desc">
                Este apunte todavía no incluye un ejemplo ejecutable. Lee la
                sintaxis y los ejemplos de arriba; cuando se añada un ejemplo,
                aparecerá aquí listo para probar.
              </p>
            </div>
          </div>
        </header>
      </section>
    );
  }

  const ejemplo = ejemplos[indice] ?? ejemplos[0];

  const cargarEjemplo = (nuevoIndice) => {
    if (corriendo) return;
    const siguiente = ejemplos[nuevoIndice];
    if (!siguiente) return;
    setIndice(nuevoIndice);
    setCodigo(siguiente.code);
    setResultado(null);
    setError(null);
    setLogs([
      {
        nivel: 'sistema',
        texto: `📥 Ejemplo ${nuevoIndice + 1} cargado en el editor.`,
      },
      ...(siguiente.titulo
        ? [{ nivel: 'info', texto: siguiente.titulo }]
        : []),
    ]);
  };

  const ejecutar = async () => {
    if (corriendo) return;
    setCorriendo(true);
    setResultado(null);
    setError(null);
    setLogs([
      {
        nivel: 'sistema',
        texto: `▶ Ejecutando ${metodo.titulo ?? 'el ejemplo'} en un worker aislado…`,
      },
    ]);

    const salida = await ejecutarEnSandbox(codigo, {
      preludio: ejemplo.preludio,
    });
    setLogs((prev) => [
      ...prev,
      ...salida.logs,
      ...(salida.ok
        ? [{ nivel: 'resultado', texto: `return → ${salida.texto}` }]
        : [{ nivel: 'error', texto: `💥 ${salida.error}` }]),
    ]);
    setResultado(salida.ok ? salida : null);
    setError(salida.ok ? null : salida.error);
    setCorriendo(false);
  };

  const restaurar = () => {
    if (corriendo) return;
    setCodigo(ejemplo.code);
    setResultado(null);
    setError(null);
    setLogs([
      {
        nivel: 'sistema',
        texto: '↺ Código del ejemplo restaurado. Tus pruebas anteriores se limpiaron.',
      },
    ]);
  };

  const salidaTexto = salidaDe(resultado);

  return (
    <section className="ap-lab ap-lab--entorno">
      <header className="ap-lab__hero">
        <div className="ap-lab__hero-main">
          <span className="ap-lab__hero-icon" aria-hidden="true">
            {esSimulador ? '🎮' : '🧪'}
          </span>
          <div>
            <p className="ap-lab__eyebrow">
              {esSimulador
                ? 'SIMULADOR INTERACTIVO · WORKER AISLADO'
                : 'ENTORNO DE PRUEBAS · WORKER AISLADO'}
            </p>
            <h3 className="ap-lab__title">
              {esSimulador ? 'Simulador interactivo' : 'Entorno de Pruebas'}
            </h3>
            <p className="ap-lab__desc">
              {esSimulador
                ? 'Prueba el ejemplo real, modifícalo y observa la salida en una consola segura. El simulador ejecuta el código en un worker aislado, así que nada de lo que escribas afecta a la página.'
                : 'Ejecuta el ejemplo real, cámbialo y observa cada salida en una consola segura. Nada de lo que escribas afecta a la página. Si el apunte usa APIs del navegador (DOM, storage, voz…), el laboratorio carga automáticamente una versión simulada.'}
            </p>
          </div>
        </div>
        <div className="ap-lab__hero-side">
          <span className="ap-lab__chip">{metodo.titulo}</span>
          <span className="ap-lab__lock">🔒 4 s · sin red</span>
        </div>
      </header>

      <div className="ap-lab__tabs" role="tablist" aria-label="Ejemplos del apunte">
        {ejemplos.map((item, i) => (
          <button
            key={`${metodo.id}-entorno-${i}`}
            type="button"
            role="tab"
            aria-selected={i === indice}
            className={`ap-lab__tab ${i === indice ? 'is-active' : ''}`}
            onClick={() => cargarEjemplo(i)}
            disabled={corriendo}
          >
            <span>{i + 1}</span>
            {item.titulo ?? `Ejemplo ${i + 1}`}
          </button>
        ))}
      </div>

      <div className="ap-lab__grid">
        <div className="ap-lab__panel">
          <div className="ap-lab__panel-head">
            <span className="ap-lab__dots" aria-hidden="true">
              <i className="red" />
              <i className="yellow" />
              <i className="green" />
            </span>
            <span className="ap-lab__file">
              {esSimulador ? 'sim' : 'live'}_{metodo.id}.js
            </span>
            <button
              type="button"
              className="ap-lab__mini"
              onClick={restaurar}
              disabled={corriendo}
            >
              ↺ Restaurar
            </button>
          </div>

          <textarea
            className="ap-lab__editor"
            value={codigo}
            onChange={(evento) => setCodigo(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) {
                evento.preventDefault();
                ejecutar();
              }
            }}
            spellCheck={false}
            disabled={corriendo}
            aria-label={`Editor de ${metodo.titulo}`}
          />

          <div className="ap-lab__actions">
            <button
              type="button"
              className="ap-lab__btn ap-lab__btn--primary"
              onClick={ejecutar}
              disabled={corriendo}
            >
              {corriendo ? '⏳ Ejecutando…' : '▶ Ejecutar'}
            </button>
            <span className="ap-lab__hint">Ctrl/Cmd + Enter para ejecutar</span>
          </div>
        </div>

        <div className="ap-lab__panel">
          <div className="ap-lab__panel-head">
            <span className="ap-lab__file">Consola de salida</span>
            <span
              className={`ap-lab__estado ${
                corriendo ? 'is-running' : error ? 'is-error' : resultado ? 'is-ok' : ''
              }`}
            >
              {corriendo ? 'Ejecutando' : error ? 'Con error' : resultado ? 'Sin errores' : 'Listo'}
            </span>
          </div>

          <div className="ap-lab__console" ref={consolaRef} aria-live="polite">
            {logs.map((log, i) => (
              <div
                key={`${metodo.id}-entorno-log-${i}`}
                className={`ap-lab__log ap-lab__log--${log.nivel ?? 'log'}`}
              >
                {log.nivel === 'resultado' ? '📦 ' : ''}
                {log.texto}
              </div>
            ))}
          </div>

          {resultado && salidaTexto && (
            <div className="ap-lab__result" role="status">
              <span>Resultado</span>
              <code>{salidaTexto}</code>
            </div>
          )}

          {error && (
            <div className="ap-lab__fallback">
              <p>
                Este código necesita funciones que el worker no tiene. Prueba
                con otro ejemplo del apunte o repasa la sintaxis para adaptarlo
                al entorno aislado.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
