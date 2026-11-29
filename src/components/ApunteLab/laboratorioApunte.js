/* Prepara los ejemplos que se pueden ejecutar de verdad en el sandbox.
   - Usa los ejemplos del propio apunte cuando son código autónomo.
   - Si el apunte depende de APIs del navegador (DOM, fetch real, storage…),
     cambia a la versión simulada, que ya trae un preludio con `document`,
     `localStorage`, etc. */

import { getLiveExample } from '../AdvancedGame/liveExampleConfigs';

const DATOS_POR_DEFECTO = {
  array: 'const emojis = ["🍎", "🐉", "🍌", "⭐", "🍎"];\n',
  texto:
    'const emojis = ["🍎", "🐉", "🍌", "⭐", "🍎"];\nconst texto = emojis.join(" ");\n',
  numero: 'const numeros = [4, 7.5, -2, 0, 123.456];\n',
  fecha: 'const fecha = new Date(2024, 4, 15, 10, 30, 0);\n',
};

const API_NAVEGADOR =
  /\b(document|window|navigator|localStorage|sessionStorage|fetch|Notification|FileReader|location|history|screen|matchMedia|Audio|SpeechSynthesisUtterance|speechSynthesis|MediaRecorder|getUserMedia|geolocation|requestAnimationFrame|alert|confirm|prompt|URL|Blob|File|Image|Worker|IntersectionObserver|MutationObserver)\b/;

export const esSintaxisValida = (codigo) => {
  try {
    new Function(`return (async () => {\n${codigo}\n})();`);
    return true;
  } catch {
    return false;
  }
};

const usaNavegador = (codigo) => API_NAVEGADOR.test(codigo ?? '');

const preludioDatos = (categoria) =>
  DATOS_POR_DEFECTO[categoria] ?? DATOS_POR_DEFECTO.array;

/* Devuelve [{ titulo, code, preludio }] listo para el Entorno y la Misión. */
export function ejemplosLaboratorio(metodo) {
  const propios = (metodo?.ejemplos ?? []).filter(
    (ejemplo) => ejemplo?.code && esSintaxisValida(ejemplo.code),
  );

  const config = getLiveExample(metodo);
  const necesitaEntorno = propios.some((ejemplo) => usaNavegador(ejemplo.code));

  if (config?.codigo && (necesitaEntorno || propios.length === 0)) {
    return [
      {
        titulo: config.titulo ?? 'Versión ejecutable',
        code: config.codigo,
        preludio: `${preludioDatos(config.categoria)}${
          config.preludio ? `${config.preludio}\n` : ''
        }`,
      },
    ];
  }

  return propios.map((ejemplo) => ({
    titulo: ejemplo.titulo,
    code: ejemplo.code,
    preludio: '',
  }));
}
