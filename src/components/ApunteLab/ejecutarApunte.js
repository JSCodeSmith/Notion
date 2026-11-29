/* Ejecuta código de un apunte en el worker aislado del laboratorio.
   Devuelve una promesa con los logs, el valor devuelto y el posible error.
   Se usa tanto en el Entorno de Pruebas como en la Misión #1. */

const TIMEOUT_MS = 4000;

const MENSAJE_SIN_WORKER =
  'Este laboratorio necesita un navegador con soporte de Web Workers.';

export function ejecutarEnSandbox(codigo, { preludio = '', estricto = true } = {}) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      resolve({ ok: false, error: MENSAJE_SIN_WORKER, logs: [], texto: 'undefined' });
      return;
    }

    let worker;
    try {
      worker = new Worker(
        new URL('../AdvancedGame/advancedGameWorker.js', import.meta.url),
        { type: 'module' },
      );
    } catch {
      resolve({
        ok: false,
        error: 'No se pudo iniciar el sandbox de ejecución.',
        logs: [],
        texto: 'undefined',
      });
      return;
    }

    const id = `${Date.now()}-${Math.random()}`;
    let terminado = false;

    const finalizar = (resultado) => {
      if (terminado) return;
      terminado = true;
      window.clearTimeout(timer);
      try {
        worker.terminate();
      } catch {
        /* el worker ya estaba cerrado */
      }
      resolve(resultado);
    };

    const timer = window.setTimeout(() => {
      finalizar({
        ok: false,
        error: '⏱️ Tiempo agotado (4 s). Revisa si hay un bucle infinito.',
        logs: [],
        texto: 'undefined',
      });
    }, TIMEOUT_MS);

    worker.onmessage = (evento) => {
      const datos = evento.data ?? {};
      const logs = Array.isArray(datos.logs)
        ? datos.logs.map((log) => ({
            nivel: log?.nivel ?? 'log',
            texto: String(log?.texto ?? ''),
          }))
        : [];

      finalizar({
        ok: Boolean(datos.ok),
        logs,
        texto: datos.texto ?? 'undefined',
        valor: datos.valor ?? null,
        error: datos.error ?? null,
        linea: Number.isFinite(datos.linea) ? datos.linea : null,
      });
    };

    worker.onerror = (evento) => {
      finalizar({
        ok: false,
        error: evento?.message || 'El sandbox no pudo ejecutar el código.',
        logs: [],
        texto: 'undefined',
      });
    };

    worker.postMessage({ id, codigo, preludio, estricto, trazar: false });
  });
}

/* Texto plano de la salida: los console.log del worker, o el valor devuelto. */
export function salidaDe(resultado) {
  if (!resultado) return '';
  const logs = (resultado.logs ?? [])
    .filter((log) => log.nivel !== 'sistema')
    .map((log) => log.texto)
    .join('\n')
    .trim();
  if (logs) return logs;
  return String(resultado.texto ?? '').trim();
}

/* Compara dos salidas ignorando espacios sobrantes. */
export function mismaSalida(a, b) {
  const normalizar = (texto) =>
    String(texto ?? '')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .trim();
  return normalizar(a) === normalizar(b);
}
