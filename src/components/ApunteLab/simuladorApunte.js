/* Utilidades compartidas por el simulador visual y el bloque «Ejemplos vivos
   PRO». Todo se deduce del apunte actual: nunca se reutilizan los datos fijos
   de Array.prototype.find(). */

const EMOJIS = [
  '🍎', '🍌', '🍇', '🍊', '🍓', '🍒', '🥝', '🍍', '🍉', '🥑',
  '🍕', '🍔', '🍟', '🌮', '🍩', '🍪', '🍿', '🐉', '🦄', '🤖',
  '👾', '🚀', '⭐', '💎', '🎮', '🕹️', '🎲', '🔥', '🌈', '✨',
];

const PALABRAS = [
  'hola', 'mundo', 'JavaScript', 'texto', 'cadena', 'ejemplo',
  'Hola', 'MUNDO', 'programar', 'navegador', 'datos', 'resultado',
];

const NUMEROS = [1, 2, 3, 4, 5, 10, 42, 3.14, -7, 100];

const FECHAS = [
  '2024-06-15T10:30:00.000Z',
  '2026-12-31T23:59:59.000Z',
  '2000-01-01T00:00:00.000Z',
  '1999-12-31T23:59:59.000Z',
  '2025-03-08T12:00:00.000Z',
];

const PARES = [
  'nombre: Ana', 'edad: 25', 'ciudad: Madrid', 'activo: true',
  'rol: admin', 'puntos: 42',
];

const CADENAS = ['hola', 'mundo', '123', 'abc', 'Hola Mundo', 'test@mail.com'];

const TOKENS = [
  'entrada', 'proceso', 'salida', 'dato', 'resultado', 'elemento',
  'clave', 'valor', 'opción', 'estado',
];

export const textoDe = (item) => {
  if (item == null) return '';
  if (typeof item === 'string') return item;
  if (typeof item === 'object') return item.texto ?? item.descripcion ?? '';
  return String(item);
};

export const limpiarTexto = (item) =>
  textoDe(item)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const recortar = (texto, max = 120) =>
  texto.length <= max ? texto : `${texto.slice(0, max - 1).trimEnd()}…`;

export const nombreCorto = (metodo) => {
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

const argumentosDe = (metodo) => {
  const match = String(metodo?.firma ?? '').match(/\(([^)]*)\)/);
  return match?.[1]?.trim() || '...';
};

export const valorTexto = (valor) => {
  if (typeof valor === 'string') return valor;
  if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor);
  if (valor === null) return 'null';
  if (valor === undefined) return 'undefined';
  try {
    return JSON.stringify(valor);
  } catch {
    return String(valor);
  }
};

/* Convierte el texto del editor en un valor seguro sin ejecutar código. */
export const leerValor = (texto) => {
  const limpio = String(texto ?? '').trim();
  if (limpio === '') return '';
  if (/^-?\d+(?:\.\d+)?$/.test(limpio)) return Number(limpio);
  if (limpio === 'true') return true;
  if (limpio === 'false') return false;
  if (limpio === 'null') return null;
  if (limpio === 'undefined') return undefined;
  try {
    return JSON.parse(limpio);
  } catch {
    return limpio;
  }
};

const unicos = (lista) => {
  const vistos = new Set();
  return lista.filter((valor) => {
    const clave = `${typeof valor}:${valorTexto(valor)}`;
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
};

/* ---------------- Lectura de literales del ejemplo ---------------- */

const literalArreglo = (codigo) => {
  const marca = codigo.search(/=\s*\[/);
  if (marca === -1) return null;
  const inicio = codigo.indexOf('[', marca);
  let profundidad = 0;
  let fin = -1;
  let comilla = null;
  let escape = false;

  for (let i = inicio; i < codigo.length; i += 1) {
    const char = codigo[i];
    if (comilla) {
      if (escape) escape = false;
      else if (char === '\\') escape = true;
      else if (char === comilla) comilla = null;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      comilla = char;
      continue;
    }
    if (char === '[') profundidad += 1;
    if (char === ']') {
      profundidad -= 1;
      if (profundidad === 0) {
        fin = i;
        break;
      }
    }
  }

  if (fin === -1) return null;
  const literal = codigo.slice(inicio, fin + 1);
  try {
    const valor = new Function(`return (${literal});`)();
    return Array.isArray(valor) ? valor : null;
  } catch {
    return null;
  }
};

const literalesMapa = (codigo) => {
  const marca = codigo.search(/new\s+Map\s*\(\s*\[/);
  if (marca === -1) return null;
  const inicio = codigo.indexOf('[', marca);
  let profundidad = 0;
  let fin = -1;
  let comilla = null;
  let escape = false;

  for (let i = inicio; i < codigo.length; i += 1) {
    const char = codigo[i];
    if (comilla) {
      if (escape) escape = false;
      else if (char === '\\') escape = true;
      else if (char === comilla) comilla = null;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      comilla = char;
      continue;
    }
    if (char === '[') profundidad += 1;
    if (char === ']') {
      profundidad -= 1;
      if (profundidad === 0) {
        fin = i;
        break;
      }
    }
  }

  if (fin === -1) return null;
  try {
    const valor = new Function(`return (${codigo.slice(inicio, fin + 1)});`)();
    if (!Array.isArray(valor)) return null;
    return valor
      .filter((par) => Array.isArray(par) && par.length >= 2)
      .map(([clave, val]) => `${valorTexto(clave)}: ${valorTexto(val)}`);
  } catch {
    return null;
  }
};

const literalesString = (codigo) => {
  const regex = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;
  const salida = [];
  let match;
  while ((match = regex.exec(codigo)) !== null) {
    const texto = match[1] ?? match[2] ?? match[3] ?? '';
    if (!texto || texto.length > 80 || texto.includes('\n')) continue;
    salida.push(texto);
  }
  return unicos(salida).slice(0, 10);
};

const literalesNumero = (codigo) => {
  const regex = /(?<![\w.])(-?\d+(?:\.\d+)?)(?![\w.])/g;
  const salida = [];
  let match;
  while ((match = regex.exec(codigo)) !== null) {
    const numero = Number(match[1]);
    if (Number.isFinite(numero)) salida.push(numero);
  }
  return unicos(salida).slice(0, 10);
};

/* ---------------- Categoría visual ---------------- */

export const categoriaVisual = (metodo) => {
  const categoria = String(metodo?.categoria ?? '').toLowerCase();
  const id = String(metodo?.id ?? '').toLowerCase();

  if (categoria.includes('array') || id.includes('typedarray')) return 'array';
  if (categoria.includes('string') || categoria.includes('cadena')) return 'texto';
  if (categoria.includes('número') || categoria.includes('numero') || categoria.includes('math')) {
    return 'numero';
  }
  if (categoria.includes('fecha')) return 'fecha';
  if (categoria.includes('map') || categoria.includes('set')) return 'mapa';
  if (categoria.includes('regexp') || categoria.includes('reg-exp')) return 'regexp';

  if (/^string-|^charcodeat|^codepointat|^startswith|^endswith|^includes$|^search$|^match|^normalize|^localecompare|^fromcharcode|^fromcodepoint|^iswellformed|^towellformed/.test(id)) {
    return 'texto';
  }
  if (/^number-|^math-|^tofixed|^parseint|^parsefloat|^isnan|^isfinite/.test(id)) {
    return 'numero';
  }
  if (/^date-|^getfullyear|^getmonth|^getdate|^getday|^gethours|^getminutes|^getseconds|^setfullyear|^setdate|^sethours|^setminutes|^toiso|^tolocale|^datenow|^gettime/.test(id)) {
    return 'fecha';
  }
  if (/^map-|^set-/.test(id)) return 'mapa';
  if (/^regexp-|^reg-/.test(id)) return 'regexp';
  if (/^typedarray|^uint|^int8|^float/.test(id)) return 'array';

  return 'general';
};

/* ---------------- Código inicial ---------------- */

export const codigoInicial = (metodo) => {
  const sintaxis = metodo?.sintaxis?.find((s) => s?.code)?.code;
  if (sintaxis) return sintaxis;
  const ejemplo = metodo?.ejemplos?.find((e) => e?.code)?.code;
  if (ejemplo) return ejemplo;
  return `${nombreCorto(metodo)}(${argumentosDe(metodo)});`;
};

/* ---------------- Elementos iniciales ---------------- */

export const elementosIniciales = (metodo, categoria, codigo = codigoInicial(metodo)) => {
  if (categoria === 'mapa') {
    const pares = literalesMapa(codigo);
    if (pares?.length) return pares.slice(0, 8);
    return ['nombre: Ana', 'edad: 25', 'ciudad: Madrid', 'activo: true'];
  }

  if (categoria === 'texto' || categoria === 'regexp') {
    const textos = literalesString(codigo);
    if (textos.length === 1) {
      const unico = textos[0];
      if (unico.includes(' ')) return unico.split(/\s+/).filter(Boolean).slice(0, 10);
      if (unico.length > 1 && unico.length <= 16) return unico.split('');
    }
    if (textos.length) return textos.slice(0, 10);
    return categoria === 'regexp' ? ['hola', 'mundo', '123', 'abc'] : ['hola', 'mundo', 'JavaScript'];
  }

  if (categoria === 'numero') {
    const numeros = literalesNumero(codigo);
    if (numeros.length) return numeros.slice(0, 8);
    return [4, 7.5, -2, 0, 123.456];
  }

  if (categoria === 'fecha') {
    const textos = literalesString(codigo).filter((texto) => /\d{4}-\d{2}-\d{2}/.test(texto));
    if (textos.length) return textos.slice(0, 6);
    return ['2024-06-15T10:30:00.000Z', '2000-01-01T00:00:00.000Z'];
  }

  if (categoria === 'array') {
    const arreglo = literalArreglo(codigo);
    if (arreglo?.length) return arreglo.slice(0, 10);
    return ['🍎', '🍌', '🍇', '🍊', '🍓', '🍒', '🥝'];
  }

  const textos = literalesString(codigo);
  const numeros = literalesNumero(codigo);
  const mezcla = [...textos, ...numeros].slice(0, 8);
  return mezcla.length ? mezcla : ['entrada', 'proceso', 'salida'];
};

/* ---------------- Paleta del constructor ---------------- */

export const paletaDe = (metodo, categoria, elementos = []) => {
  const base = {
    array: EMOJIS,
    texto: PALABRAS,
    numero: NUMEROS,
    fecha: FECHAS,
    mapa: PARES,
    regexp: CADENAS,
    general: TOKENS,
  }[categoria] ?? TOKENS;

  return unicos([...elementos, ...base]).slice(0, 30);
};

export const etiquetaColeccion = (categoria) => ({
  array: 'TU ARRAY',
  texto: 'TU TEXTO',
  numero: 'TU LISTA',
  fecha: 'TUS FECHAS',
  mapa: 'TU MAPA',
  regexp: 'TUS CADENAS',
  general: 'TUS DATOS',
}[categoria] ?? 'TUS DATOS');

export const etiquetaElemento = (categoria) => ({
  array: 'elemento',
  texto: 'palabra',
  numero: 'número',
  fecha: 'fecha',
  mapa: 'par',
  regexp: 'cadena',
  general: 'dato',
}[categoria] ?? 'dato');

export const tituloBuilder = (categoria) => ({
  array: '1 · Construye tu array con emojis',
  texto: '1 · Construye tu texto con palabras',
  numero: '1 · Ajusta tu lista de números',
  fecha: '1 · Elige tus fechas de prueba',
  mapa: '1 · Construye tus pares clave-valor',
  regexp: '1 · Construye tus cadenas de prueba',
  general: '1 · Construye tus datos de prueba',
}[categoria] ?? '1 · Construye tus datos de prueba');

export const etiquetaObjetivo = (categoria) => ({
  array: 'Buscar',
  texto: 'Buscar',
  numero: 'Valor',
  fecha: 'Fecha',
  mapa: 'Clave',
  regexp: 'Patrón',
  general: 'Objetivo',
}[categoria] ?? 'Objetivo');

export const iconoDe = (metodo, categoria) => {
  if (metodo?.icon) return metodo.icon;
  return {
    array: '📦',
    texto: '🔤',
    numero: '🔢',
    fecha: '📅',
    mapa: '🗺️',
    regexp: '🧪',
    general: '⚙️',
  }[categoria] ?? '⚙️';
};

/* ---------------- Pasos del método ---------------- */

export const pasosDe = (metodo) => {
  const propios = (metodo?.comoFunciona ?? []).map(limpiarTexto).filter(Boolean);
  if (propios.length) return propios.slice(0, 6);
  return [
    'Recibe los argumentos de la llamada.',
    'Ejecuta la operación principal.',
    'Devuelve el resultado al código.',
  ];
};

export const esBusqueda = (metodo) => {
  const nombre = nombreCorto(metodo).toLowerCase();
  return /find|indexof|includes|some|every|has|search|match|test|startswith|endswith/.test(nombre);
};

export const resultadoDe = (metodo, categoria, elementos, objetivo, encontrado = -1) => {
  const nombre = nombreCorto(metodo).toLowerCase();
  if (esBusqueda(metodo)) {
    if (encontrado >= 0) return valorTexto(elementos[encontrado]);
    if (/findindex|lastindexof|indexof/.test(nombre)) return '-1';
    if (/includes|some|every|has|test|startswith|endswith/.test(nombre)) return 'false';
    return 'undefined';
  }
  if (categoria === 'array' || categoria === 'texto' || categoria === 'regexp') {
    return `[${elementos.map(valorTexto).join(', ')}]`;
  }
  if (categoria === 'numero') return valorTexto(elementos[0] ?? 0);
  if (categoria === 'fecha') return `new Date("${elementos[0] ?? ''}")`;
  return `resultado de ${nombreCorto(metodo)}(${valorTexto(objetivo)})`;
};

/* ---------------- Preludio para ejecutar en el sandbox ---------------- */

const declarada = (codigo, nombre) =>
  new RegExp(`\\b(?:const|let|var)\\s+${nombre}\\s*=`).test(codigo);

export const preludioDatos = (categoria, elementos, codigo = '') => {
  const json = JSON.stringify(elementos);
  const lineas = [];

  if (!declarada(codigo, 'datos')) lineas.push(`const datos = ${json};`);

  if (
    (categoria === 'array' || categoria === 'texto' || categoria === 'regexp') &&
    !declarada(codigo, 'emojis')
  ) {
    lineas.push('const emojis = datos;');
  }

  if (categoria === 'texto' && !declarada(codigo, 'texto')) {
    lineas.push('const texto = datos.join(" ");');
  }

  if (categoria === 'numero' && !declarada(codigo, 'numeros')) {
    lineas.push('const numeros = datos;');
  }

  if (categoria === 'fecha') {
    if (!declarada(codigo, 'fechas')) lineas.push('const fechas = datos;');
    if (!declarada(codigo, 'fecha')) {
      lineas.push('const fecha = new Date(fechas[0] ?? Date.now());');
    }
  }

  if (categoria === 'mapa') {
    if (!declarada(codigo, 'pares')) lineas.push('const pares = datos;');
    if (!declarada(codigo, 'mapa')) {
      lineas.push('const mapa = new Map(pares.map((par, indice) => [par, indice]));');
    }
  }

  if (!declarada(codigo, 'array')) lineas.push('const array = datos;');

  return `${lineas.join('\n')}\n`;
};
