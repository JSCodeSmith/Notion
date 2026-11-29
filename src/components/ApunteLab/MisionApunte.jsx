import { useEffect, useMemo, useRef, useState } from 'react';
import { ejecutarEnSandbox, mismaSalida, salidaDe } from './ejecutarApunte';
import { ejemplosLaboratorio } from './laboratorioApunte';
import './ApunteLab.css';

/* Cadena que representa al método en el código: `JSON.stringify`,
   `document.querySelector`, `padStart`… y su nombre simple (`set`). */
const cadenaDelMetodo = (metodo) => {
  const firma = String(metodo?.firma ?? '').trim();
  const antes = firma.split('(')[0].trim();
  const cadena = antes.match(/([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+)\s*$/);
  const simple = antes.match(/([A-Za-z_$][\w$]*)\s*$/);
  return {
    cadena: cadena ? cadena[1] : simple ? simple[1] : '',
    simple: simple ? simple[1] : '',
  };
};

const escaparRegex = (texto) =>
  String(texto).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const contieneToken = (codigo, token) =>
  Boolean(token) &&
  new RegExp(`\\b${escaparRegex(token)}\\b`).test(codigo ?? '');

/* Elige qué texto se convierte en hueco: primero la cadena completa
   (`JSON.stringify`), luego el nombre simple (`set`). */
const tokenDelCodigo = (codigo, nombre) => {
  if (contieneToken(codigo, nombre.cadena)) return nombre.cadena;
  if (contieneToken(codigo, nombre.simple)) return nombre.simple;
  return '';
};

const crearStarter = (codigo, token) => {
  if (!codigo || !token) return codigo;
  const re = new RegExp(`\\b${escaparRegex(token)}\\b`, 'g');
  return codigo.replace(re, '___');
};

export default function MisionApunte({ metodo }) {
  const ejemplos = useMemo(() => ejemplosLaboratorio(metodo), [metodo]);
  const nombre = useMemo(() => cadenaDelMetodo(metodo), [metodo]);
  const starterDe = (codigo) => crearStarter(codigo, tokenDelCodigo(codigo, nombre));
  const [indice, setIndice] = useState(0);
  const [codigo, setCodigo] = useState(() => starterDe(ejemplos[0]?.code ?? ''));
  const [objetivo, setObjetivo] = useState(null);
  const [errorObjetivo, setErrorObjetivo] = useState(null);
  const [calculando, setCalculando] = useState(true);
  const [logs, setLogs] = useState([]);
  const [corriendo, setCorriendo] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [comprobado, setComprobado] = useState(null);
  const [pista, setPista] = useState(false);
  const [intentos, setIntentos] = useState(0);
  const activoRef = useRef(0);

  const referencia = ejemplos[indice]?.code ?? '';
  const preludio = ejemplos[indice]?.preludio ?? '';
  const tokenMision = tokenDelCodigo(referencia, nombre);
  const tieneHueco = codigo.includes('___');

  /* Calcula la salida de la solución de referencia para usarla como objetivo. */
  useEffect(() => {
    if (!referencia) {
      setCalculando(false);
      return;
    }
    const activo = activoRef.current + 1;
    activoRef.current = activo;
    setCalculando(true);
    setObjetivo(null);
    setErrorObjetivo(null);
    setResultado(null);
    setComprobado(null);

    ejecutarEnSandbox(referencia, { preludio }).then((salida) => {
      if (activoRef.current !== activo) return;
      setCalculando(false);
      if (salida.ok) {
        setObjetivo(salidaDe(salida) || salida.texto || '(sin salida)');
      } else {
        setErrorObjetivo(salida.error);
      }
    });
  }, [referencia, preludio]);

  if (ejemplos.length === 0) {
    return (
      <section className="ap-lab ap-lab--mision">
        <header className="ap-lab__hero ap-lab__hero--mision">
          <div className="ap-lab__hero-main">
            <span className="ap-lab__hero-icon" aria-hidden="true">
              🎯
            </span>
            <div>
              <p className="ap-lab__eyebrow">MISIÓN #1</p>
              <h3 className="ap-lab__title">
                Misión #1: Domina {metodo.titulo ?? 'el concepto'}
              </h3>
              <p className="ap-lab__desc">
                Este apunte todavía no tiene un reto ejecutable. Repasa la
                sintaxis y los ejemplos; cuando se añada un ejemplo, la misión
                aparecerá aquí con su salida objetivo.
              </p>
            </div>
          </div>
        </header>
      </section>
    );
  }

  const cargarMision = (nuevoIndice) => {
    if (corriendo) return;
    const ejemplo = ejemplos[nuevoIndice];
    if (!ejemplo) return;
    setIndice(nuevoIndice);
    setCodigo(starterDe(ejemplo.code));
    setLogs([]);
    setResultado(null);
    setComprobado(null);
    setPista(false);
    setIntentos(0);
  };

  const comprobar = async () => {
    if (corriendo || calculando) return;
    if (tieneHueco) {
      setComprobado({
        ok: false,
        mensaje: 'Todavía queda un hueco «___». Sustitúyelo por el método correcto.',
      });
      return;
    }

    setCorriendo(true);
    setComprobado(null);
    setResultado(null);
    setIntentos((valor) => valor + 1);
    setLogs([
      {
        nivel: 'sistema',
        texto: `▶ Comprobando la misión de ${metodo.titulo ?? 'este apunte'}…`,
      },
    ]);

    const salida = await ejecutarEnSandbox(codigo, { preludio });
    setLogs((prev) => [
      ...prev,
      ...salida.logs,
      ...(salida.ok
        ? [{ nivel: 'resultado', texto: `return → ${salida.texto}` }]
        : [{ nivel: 'error', texto: `💥 ${salida.error}` }]),
    ]);
    setResultado(salida.ok ? salida : null);
    setCorriendo(false);

    if (!salida.ok) {
      setComprobado({
        ok: false,
        mensaje: `El código lanzó un error: ${salida.error}`,
      });
      return;
    }

    if (errorObjetivo) {
      setComprobado({
        ok: true,
        mensaje:
          'El código se ejecuta sin errores. No se pudo calcular la salida de referencia, pero la práctica ya está hecha.',
      });
      return;
    }

    const obtenido = salidaDe(salida) || salida.texto || '';
    if (mismaSalida(obtenido, objetivo)) {
      setComprobado({
        ok: true,
        mensaje: '¡Misión completada! La salida coincide exactamente con el objetivo.',
      });
    } else {
      setComprobado({
        ok: false,
        mensaje: 'La salida todavía no coincide. Compara tu consola con el objetivo y ajusta el código.',
      });
    }
  };

  const verSolucion = () => {
    if (corriendo) return;
    setCodigo(referencia);
    setComprobado(null);
    setLogs([
      {
        nivel: 'info',
        texto: '👁️ Solución cargada en el editor. Pulsa «Comprobar» para ejecutarla.',
      },
    ]);
  };

  const reiniciar = () => {
    if (corriendo) return;
    setCodigo(starterDe(referencia));
    setLogs([]);
    setResultado(null);
    setComprobado(null);
    setPista(false);
    setIntentos(0);
  };

  const salidaTexto = salidaDe(resultado);

  return (
    <section className="ap-lab ap-lab--mision">
      <header className="ap-lab__hero ap-lab__hero--mision">
        <div className="ap-lab__hero-main">
          <span className="ap-lab__hero-icon" aria-hidden="true">
            🎯
          </span>
          <div>
            <p className="ap-lab__eyebrow">MISIÓN #1 · RETO GUIADO</p>
            <h3 className="ap-lab__title">
              Misión #1: Domina {metodo.titulo ?? 'el concepto'}
            </h3>
            <p className="ap-lab__desc">
              {tokenMision ? (
                <>
                  Reconstruye el código sustituyendo el hueco <code>___</code>{' '}
                  por el método correcto. La misión termina cuando tu salida
                  coincide con el objetivo.
                </>
              ) : (
                <>
                  Ejecuta el ejemplo y comprueba que la salida coincide con el
                  objetivo. Después modifica un dato y vuelve a intentarlo.
                </>
              )}
            </p>
          </div>
        </div>
        <div className="ap-lab__hero-side">
          <span className="ap-lab__chip ap-lab__chip--xp">
            ⚡ {intentos === 0 ? 'Sin intentos' : `${intentos} intento${intentos === 1 ? '' : 's'}`}
          </span>
          <span className="ap-lab__lock">🏆 +120 XP</span>
        </div>
      </header>

      {ejemplos.length > 1 && (
        <div className="ap-lab__tabs" role="tablist" aria-label="Retos de la misión">
          {ejemplos.map((item, i) => (
            <button
              key={`${metodo.id}-mision-${i}`}
              type="button"
              role="tab"
              aria-selected={i === indice}
              className={`ap-lab__tab ${i === indice ? 'is-active' : ''}`}
              onClick={() => cargarMision(i)}
              disabled={corriendo}
            >
              <span>{i + 1}</span>
              {item.titulo ?? `Reto ${i + 1}`}
            </button>
          ))}
        </div>
      )}

      <div className="ap-mision__brief">
        <div className="ap-mision__objective">
          <div className="ap-mision__objective-head">
            <span>🎯 Salida objetivo</span>
            <span className="ap-lab__lock">Calculada con la solución real</span>
          </div>
          <pre>
            {calculando
              ? '⏳ Calculando la salida de referencia…'
              : errorObjetivo
                ? `⚠️ No se pudo calcular: ${errorObjetivo}`
                : objetivo}
          </pre>
        </div>

        {pista && (
          <div className="ap-mision__hint">
            <strong>💡 Pista:</strong> el método que buscas es{' '}
            <code>{metodo.firma ?? metodo.titulo}</code>. Sustituye{' '}
            <code>___</code> por{' '}
            <code>{tokenMision || 'el método'}</code> y vuelve a comprobar.
          </div>
        )}
      </div>

      {errorObjetivo ? (
        <div className="ap-mision__fallback">
          <div className="ap-mision__fallback-head">
            ⚠️ Esta misión necesita un entorno simulado
          </div>
          <p>
            El ejemplo de este apunte usa APIs del navegador que no existen en el
            worker aislado. Lee la solución de referencia y contrasta la idea con
            los ejemplos del apunte antes de reintentar.
          </p>
          <pre className="ap-mision__code">{referencia}</pre>
        </div>
      ) : (
      <div className="ap-lab__grid">
        <div className="ap-lab__panel">
          <div className="ap-lab__panel-head">
            <span className="ap-lab__dots" aria-hidden="true">
              <i className="red" />
              <i className="yellow" />
              <i className="green" />
            </span>
            <span className="ap-lab__file">mision_{metodo.id}.js</span>
            <button
              type="button"
              className="ap-lab__mini"
              onClick={reiniciar}
              disabled={corriendo}
            >
              ↺ Reiniciar
            </button>
          </div>

          <textarea
            className="ap-lab__editor"
            value={codigo}
            onChange={(evento) => setCodigo(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) {
                evento.preventDefault();
                comprobar();
              }
            }}
            spellCheck={false}
            disabled={corriendo}
            aria-label={`Editor de la misión de ${metodo.titulo}`}
          />

          <div className="ap-lab__actions">
            <button
              type="button"
              className="ap-lab__btn ap-lab__btn--primary"
              onClick={comprobar}
              disabled={corriendo || calculando}
            >
              {calculando
                ? '⏳ Calculando objetivo…'
                : corriendo
                  ? '⏳ Comprobando…'
                  : '✅ Comprobar misión'}
            </button>
            <button
              type="button"
              className="ap-lab__btn"
              onClick={() => setPista((valor) => !valor)}
              disabled={corriendo}
            >
              💡 {pista ? 'Ocultar pista' : 'Ver pista'}
            </button>
            <button
              type="button"
              className="ap-lab__btn"
              onClick={verSolucion}
              disabled={corriendo}
            >
              👁️ Ver solución
            </button>
          </div>
        </div>

        <div className="ap-lab__panel">
          <div className="ap-lab__panel-head">
            <span className="ap-lab__file">Consola de la misión</span>
            <span
              className={`ap-lab__estado ${
                corriendo ? 'is-running' : comprobado ? (comprobado.ok ? 'is-ok' : 'is-error') : ''
              }`}
            >
              {corriendo ? 'Comprobando' : comprobado ? (comprobado.ok ? 'Completada' : 'Ajustar') : 'Listo'}
            </span>
          </div>

          <div className="ap-lab__console" aria-live="polite">
            {logs.length === 0 && (
              <div className="ap-lab__log ap-lab__log--sistema">
                Escribe tu solución y pulsa «Comprobar misión». La salida
                objetivo está arriba.
              </div>
            )}
            {logs.map((log, i) => (
              <div
                key={`${metodo.id}-mision-log-${i}`}
                className={`ap-lab__log ap-lab__log--${log.nivel ?? 'log'}`}
              >
                {log.nivel === 'resultado' ? '📦 ' : ''}
                {log.texto}
              </div>
            ))}
          </div>

          {comprobado && (
            <div
              className={`ap-mision__feedback ${comprobado.ok ? 'is-ok' : 'is-error'}`}
              role="status"
            >
              <strong>{comprobado.ok ? '✅ ¡Misión completada!' : '❌ Todavía no'}</strong>
              <p>{comprobado.mensaje}</p>
            </div>
          )}

          {resultado && salidaTexto && !comprobado && (
            <div className="ap-lab__result" role="status">
              <span>Tu salida</span>
              <code>{salidaTexto}</code>
            </div>
          )}
        </div>
      </div>
      )}
    </section>
  );
}
