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

const OBJETOS = [
  'nombre: Ana', 'edad: 25', 'ciudad: Madrid', 'activo: true',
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

export const idDe = (metodo) => String(metodo?.id ?? '').toLowerCase();

export const nombreCorto = (metodo) => {
  const firma = String(metodo?.firma ?? '').trim();
  if (firma) {
    return firma
      .split('(')[0]
      .trim()
      .replace(/^.*\.prototype\./, '')
      .replace(/^.*\./, '');
  }
  return String(metodo?.titulo ?? 'método')
    .replace(/\s*\(.*\)\s*$/, '')
    .trim()
    .replace(/^.*\.prototype\./, '')
    .replace(/^.*\./, '') || 'método';
};

const argumentosDe = (metodo) => {
  const match = String(metodo?.firma ?? '').match(/\(([^)]*)\)/);
  return match?.[1]?.trim() || '...';
};

const primerArgumento = (metodo) => {
  const args = argumentosDe(metodo)
    .split(',')
    .map((arg) => arg.replace(/\.\.\./g, '').trim())
    .filter(Boolean);
  return args[0] ?? 'valor';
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

const CATEGORIA_POR_SIMULADOR = {
  string: 'texto',
  numero: 'numero',
  fecha: 'fecha',
  json: 'json',
  dom: 'dom',
  eventos: 'evento',
  dialogos: 'evento',
  temporizador: 'temporizador',
  promesa: 'promesa',
  math: 'numero',
  object: 'objeto',
  intl: 'intl',
  storage: 'storage',
  regexp: 'regexp',
  webapi: 'webapi',
  performance: 'proceso',
  media: 'proceso',
  medios: 'proceso',
  geo: 'proceso',
  voz: 'proceso',
  notificacion: 'proceso',
  share: 'proceso',
  clipboard: 'proceso',
  cookie: 'proceso',
  fullscreen: 'proceso',
  history: 'proceso',
  red: 'proceso',
  filereader: 'proceso',
  typedarray: 'array',
  function: 'funcion',
  print: 'proceso',
  estructura: 'estructura',
  mutador: 'array',
  utilidad: 'array',
  'reduce-lab': 'array',
  true: 'array',
};

const IDS_TEXTO = /^(string-|touppercase|tolowercase|tolocaleuppercase|tolocalelowercase|trim|trimstart|trimend|trimleft|trimright|padstart|padend|substring|substr|charat|at|split|replace|replaceall|repeat|normalize|startswith|endswith|includes|search|match|matchall|localecompare|charcodeat|codepointat|fromcharcode|fromcodepoint|iswellformed|towellformed|raw)/;
const IDS_NUMERO = /^(number-|math-|tofixed|parseint|parsefloat|isnan|isfinite|isinteger|issafeinteger)/;
const IDS_FECHA = /^(newdate|datenow|gettime|getfullyear|getmonth|getdate|getday|gethours|getminutes|getseconds|getmilliseconds|gettimezoneoffset|setfullyear|setmonth|setdate|sethours|setminutes|setseconds|toiso|tolocale|todatestring|totimestring|toutcstring)/;
const IDS_MAPA = /^(map-|set-)/;
const IDS_REGEXP = /^(regexp-|reg-)/;
const IDS_PROMESA = /^promise-/;
const IDS_INTL = /^intl-/;
const IDS_STORAGE = /^storage-/;
const IDS_OBJETO = /^(js-object-|js-new-object|js-hasownproperty|js-getelementsbyname)/;
const IDS_EVENTO = /^(ev-|evn-|dlg-)/;
const IDS_DOM = /^(dom-|js-document|js-getelements|js-parentnode|js-nextsibling|js-previoussibling|js-propiedad|js-clientwidth)/;
const IDS_ESTRUCTURA = /^js-(var|if|switch|while|do|for|funcion|return|op-)/;
const IDS_PROCESO = /^(media-|medios-|geo-|voz-|notification|push-|navigator-|clipboard-|red-|history-|performance-|filereader-|fullscreen-|url-|fetch|structuredclone|btoa|atob|encodeuricomponent|decodeuricomponent|storage-localstorage|storage-sessionstorage)/;

export const categoriaVisual = (metodo) => {
  const categoria = String(metodo?.categoria ?? '').toLowerCase();
  const id = idDe(metodo);
  const simulador = String(metodo?.simulador ?? '').toLowerCase();

  if (id.startsWith('set-')) return 'set';

  if (categoria.includes('array') || id.includes('typedarray')) return 'array';
  if (categoria.includes('string') || categoria.includes('cadena')) return 'texto';
  if (categoria.includes('número') || categoria.includes('numero') || categoria.includes('math')) {
    return 'numero';
  }
  if (categoria.includes('fecha')) return 'fecha';
  if (categoria.includes('map') || categoria.includes('set')) return 'mapa';
  if (categoria.includes('regexp') || categoria.includes('reg-exp')) return 'regexp';
  if (categoria.includes('json')) return 'json';
  if (categoria.includes('dom')) return 'dom';
  if (categoria.includes('evento') || categoria.includes('diálogo') || categoria.includes('dialogo')) {
    return 'evento';
  }
  if (categoria.includes('temporizador')) return 'temporizador';
  if (categoria.includes('promesa')) return 'promesa';
  if (categoria.includes('intl')) return 'intl';
  if (categoria.includes('storage') || categoria.includes('web storage')) return 'storage';
  if (categoria.includes('object')) return 'objeto';
  if (categoria.includes('estructura')) return 'estructura';
  if (
    categoria.includes('web api') ||
    categoria.includes('navegador') ||
    categoria.includes('media') ||
    categoria.includes('voz') ||
    categoria.includes('notificaci') ||
    categoria.includes('fullscreen') ||
    categoria.includes('history') ||
    categoria.includes('performance') ||
    categoria.includes('red') ||
    categoria.includes('file') ||
    categoria.includes('compartir') ||
    categoria.includes('portapapeles') ||
    categoria.includes('cookies')
  ) {
    return 'proceso';
  }

  if (CATEGORIA_POR_SIMULADOR[simulador]) {
    return CATEGORIA_POR_SIMULADOR[simulador];
  }

  if (IDS_TEXTO.test(id)) return 'texto';
  if (IDS_NUMERO.test(id)) return 'numero';
  if (IDS_FECHA.test(id)) return 'fecha';
  if (IDS_MAPA.test(id)) return 'mapa';
  if (IDS_REGEXP.test(id)) return 'regexp';
  if (IDS_PROMESA.test(id)) return 'promesa';
  if (IDS_INTL.test(id)) return 'intl';
  if (IDS_STORAGE.test(id)) return 'storage';
  if (IDS_OBJETO.test(id)) return 'objeto';
  if (IDS_EVENTO.test(id)) return 'evento';
  if (IDS_DOM.test(id)) return 'dom';
  if (IDS_ESTRUCTURA.test(id)) return 'estructura';
  if (IDS_PROCESO.test(id)) return 'proceso';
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
  const id = idDe(metodo);

  if (categoria === 'proceso' || categoria === 'estructura' || categoria === 'evento') {
    return pasosDe(metodo).slice(0, 6);
  }
  if (categoria === 'temporizador' || categoria === 'promesa' || categoria === 'dom') {
    return pasosDe(metodo).slice(0, 6);
  }

  if (categoria === 'mapa') {
    const pares = literalesMapa(codigo);
    if (pares?.length) return pares.slice(0, 8);
    return ['nombre: Ana', 'edad: 25', 'ciudad: Madrid', 'activo: true'];
  }

  if (categoria === 'set') {
    const arreglo = literalArreglo(codigo);
    if (arreglo?.length) return unicos(arreglo).slice(0, 10);
    return ['🍎', '🍌', '🍇', '🍊', '🍓'];
  }

  if (categoria === 'storage') {
    const textos = literalesString(codigo);
    const clave = textos.find((texto) => texto.length > 0 && texto.length <= 24) ?? 'usuario';
    const pares = [
      `${clave}: Ana`,
      'usuario: Ana',
      'tema: dark',
      'carrito: []',
      'idioma: es',
    ];
    return unicos(pares).slice(0, 6);
  }

  if (categoria === 'texto' || categoria === 'regexp') {
    const textos = literalesString(codigo);
    const unicosTexto = textos.length ? textos : literalesString(metodo?.ejemplos?.[0]?.code ?? '');
    if (unicosTexto.length === 1) {
      const unico = unicosTexto[0];
      const conservarEntero = /trim|padstart|padend|replace|split|repeat|normalize/i.test(id);
      if (!conservarEntero) {
        if (unico.includes(' ')) return unico.split(/\s+/).filter(Boolean).slice(0, 10);
        if (unico.length > 1 && unico.length <= 16) return unico.split('');
      }
      return [unico];
    }
    if (unicosTexto.length) return unicosTexto.slice(0, 10);
    return categoria === 'regexp' ? ['hola', 'mundo', '123', 'abc'] : ['hola', 'mundo', 'JavaScript'];
  }

  if (categoria === 'numero') {
    const numeros = literalesNumero(codigo);
    if (numeros.length) return numeros.slice(0, 8);
    const delEjemplo = literalesNumero(metodo?.ejemplos?.[0]?.code ?? '');
    if (delEjemplo.length) return delEjemplo.slice(0, 8);
    return [4, 7.5, -2, 0, 123.456];
  }

  if (categoria === 'intl') {
    const numeros = literalesNumero(codigo);
    if (numeros.length) return numeros.slice(0, 8);
    const delEjemplo = literalesNumero(metodo?.ejemplos?.[0]?.code ?? '');
    if (delEjemplo.length) return delEjemplo.slice(0, 8);
    return [1234.56, 0.87, 1000];
  }

  if (categoria === 'fecha') {
    const textos = literalesString(codigo).filter((texto) => /\d{4}-\d{2}-\d{2}/.test(texto));
    if (textos.length) return textos.slice(0, 6);
    const delEjemplo = literalesString(metodo?.ejemplos?.[0]?.code ?? '').filter((texto) =>
      /\d{4}-\d{2}-\d{2}/.test(texto),
    );
    if (delEjemplo.length) return delEjemplo.slice(0, 6);
    return ['2024-06-15T10:30:00.000Z', '2000-01-01T00:00:00.000Z'];
  }

  if (categoria === 'json') {
    const textos = literalesString(codigo);
    if (textos.length) return textos.slice(0, 6);
    return ['{"nombre":"Ana","edad":25}', '[10,20,30]', '"texto"', 'true'];
  }

  if (categoria === 'array') {
    const arreglo = literalArreglo(codigo);
    if (arreglo?.length) return arreglo.slice(0, 10);
    const delEjemplo = literalArreglo(metodo?.ejemplos?.[0]?.code ?? '');
    if (delEjemplo?.length) return delEjemplo.slice(0, 10);
    return ['🍎', '🍌', '🍇', '🍊', '🍓', '🍒', '🥝'];
  }

  if (categoria === 'objeto' || categoria === 'mapa') {
    return [...OBJETOS];
  }

  const textos = literalesString(codigo);
  const numeros = literalesNumero(codigo);
  const mezcla = [...textos, ...numeros].slice(0, 8);
  return mezcla.length ? mezcla : [...TOKENS];
};

/* ---------------- Paleta del constructor ---------------- */

export const paletaDe = (metodo, categoria, elementos = []) => {
  const base = {
    array: EMOJIS,
    texto: PALABRAS,
    numero: NUMEROS,
    fecha: FECHAS,
    mapa: PARES,
    set: EMOJIS,
    regexp: CADENAS,
    json: ['{"nombre":"Ana","edad":25}', '[10,20,30]', '"texto"', 'true'],
    objeto: OBJETOS,
    intl: ['1234.56', '0.87', '2024-06-15'],
    dom: ['#titulo', '.item', 'div', 'p', 'miCaja'],
    evento: ['click', 'keydown', 'submit', 'load'],
    temporizador: ['0', '100', '500', '1000', '2000'],
    promesa: ['éxito', 'error', 'pendiente', 'resuelta'],
    storage: ['usuario: Ana', 'tema: dark', 'carrito: []', 'idioma: es'],
    estructura: [
      'evaluar condición', 'bloque true', 'bloque false',
      'siguiente iteración', 'salida',
    ],
    proceso: [
      'entrada', 'validar', 'procesar', 'resultado', 'salida',
    ],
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
  set: 'TU SET',
  regexp: 'TUS CADENAS',
  json: 'TUS DATOS JSON',
  objeto: 'TU OBJETO',
  intl: 'TUS VALORES',
  dom: 'TUS NODOS',
  evento: 'TUS EVENTOS',
  temporizador: 'TUS RETARDOS',
  promesa: 'TUS PROMESAS',
  storage: 'TUS CLAVES',
  estructura: 'TUS FASES',
  proceso: 'TUS DATOS',
  general: 'TUS DATOS',
}[categoria] ?? 'TUS DATOS');

export const etiquetaElemento = (categoria) => ({
  array: 'elemento',
  texto: 'palabra',
  numero: 'número',
  fecha: 'fecha',
  mapa: 'par',
  set: 'valor',
  regexp: 'cadena',
  json: 'dato JSON',
  objeto: 'propiedad',
  intl: 'valor',
  dom: 'nodo',
  evento: 'evento',
  temporizador: 'retardo',
  promesa: 'promesa',
  storage: 'clave',
  estructura: 'fase',
  proceso: 'dato',
  general: 'dato',
}[categoria] ?? 'dato');

export const tituloBuilder = (categoria) => ({
  array: '1 · Construye tu array con emojis',
  texto: '1 · Construye tu texto con palabras',
  numero: '1 · Ajusta tu lista de números',
  fecha: '1 · Elige tus fechas de prueba',
  mapa: '1 · Construye tus pares clave-valor',
  set: '1 · Construye tu Set de valores únicos',
  regexp: '1 · Construye tus cadenas de prueba',
  json: '1 · Construye tus datos JSON',
  objeto: '1 · Ajusta las propiedades del objeto',
  intl: '1 · Ajusta los valores a formatear',
  dom: '1 · Elige los nodos de prueba',
  evento: '1 · Elige los eventos de prueba',
  temporizador: '1 · Ajusta los retardos',
  promesa: '1 · Elige los estados de la promesa',
  storage: '1 · Elige las claves de prueba',
  estructura: '1 · Ajusta las fases del flujo',
  proceso: '1 · Ajusta los datos de prueba',
  general: '1 · Construye tus datos de prueba',
}[categoria] ?? '1 · Construye tus datos de prueba');

export const iconoDe = (metodo, categoria) => {
  if (metodo?.icon) return metodo.icon;
  return {
    array: '📦',
    texto: '🔤',
    numero: '🔢',
    fecha: '📅',
    mapa: '🗺️',
    set: '🧺',
    regexp: '🧪',
    json: '🧾',
    objeto: '🧱',
    intl: '🌍',
    dom: '🌳',
    evento: '🖱️',
    temporizador: '⏳',
    promesa: '⏱️',
    storage: '💾',
    estructura: '🧩',
    proceso: '⚙️',
    general: '⚙️',
  }[categoria] ?? '⚙️';
};

/* ---------------- Familias de comportamiento ---------------- */

export const FAMILIAS = {
  busqueda: {
    etiqueta: 'Búsqueda',
    icono: '🔎',
    descripcion: 'recorre la colección y se detiene al encontrar una coincidencia',
  },
  transformacion: {
    etiqueta: 'Transformación',
    icono: '🔁',
    descripcion: 'aplica una operación a cada elemento y produce un resultado nuevo',
  },
  reduccion: {
    etiqueta: 'Acumulación',
    icono: '➕',
    descripcion: 'combina los elementos en un único valor acumulado',
  },
  mutacion: {
    etiqueta: 'Mutación',
    icono: '🔧',
    descripcion: 'modifica la colección original y devuelve su nuevo estado',
  },
  lectura: {
    etiqueta: 'Lectura / cálculo',
    icono: '📖',
    descripcion: 'lee o calcula un valor a partir de los datos de entrada',
  },
  iteracion: {
    etiqueta: 'Iteración',
    icono: '🔄',
    descripcion: 'recorre cada elemento y ejecuta una acción o produce una secuencia',
  },
  proceso: {
    etiqueta: 'Proceso del API',
    icono: '⚙️',
    descripcion: 'ejecuta las fases internas del API paso a paso',
  },
  estructura: {
    etiqueta: 'Flujo de ejecución',
    icono: '🧩',
    descripcion: 'evalúa el flujo del lenguaje paso a paso',
  },
};

const ES_BUSQUEDA = /(find|findindex|findlast|findlastindex|indexof|lastindexof|includes|some|every|has|test|search|match|startswith|endswith|localecompare|contains)/;
const ES_REDUCCION = /(reduce|reduceright|join)/;
const ES_MUTACION = /(push|pop|shift|unshift|splice|sort|reverse|fill|copywithin|setitem|removeitem|clear|delete|add|set$|freeze|seal|preventextensions|setprototypeof)/;
const ES_LECTURA = /(at$|charat|charcodeat|codepointat|length|isarray|isinteger|issafeinteger|isfinite|isnan|parseint|parsefloat|tofixed|gettime|getfullyear|getmonth|getdate|getday|gethours|getminutes|getseconds|getmilliseconds|gettimezoneoffset|iswellformed|towellformed|is$|hasown|isfrozen|issealed|isextensible|getownpropertydescriptor|getprototypeof|tostring|valueof|random|pi$|get$|key$|entries$|keys$|values$|groupby|fromentries)/;
const ES_ITERACION = /(foreach|entries|keys|values|iterator|next$)/;
const ES_TRANSFORMACION = /(map|filter|flatmap|slice|substring|substr|concat|flat|with|toreversed|tosorted|tospliced|from$|fromcharcode|fromcodepoint|touppercase|tolowercase|tolocaleuppercase|tolocalelowercase|trim|trimstart|trimend|trimleft|trimright|padstart|padend|repeat|split|replace|replaceall|normalize|stringify|parse$|format$|create|assign|defineproperty|defineproperties|createelement|createtextnode|btoa|atob|encodeuricomponent|decodeuricomponent|structuredclone)/;

export const familiaDe = (metodo) => {
  const id = idDe(metodo);
  const simulador = String(metodo?.simulador ?? '').toLowerCase();
  const categoria = categoriaVisual(metodo);

  if (categoria === 'estructura') return 'estructura';
  if (categoria === 'proceso' || categoria === 'evento' || categoria === 'temporizador' || categoria === 'promesa') {
    if (ES_TRANSFORMACION.test(id) && !/fetch|abort|stop|start|subscribe|request|show|speak|print|write|scroll|share|clipboard/.test(id)) {
      return 'transformacion';
    }
    return 'proceso';
  }
  if (categoria === 'dom') return 'proceso';
  if (categoria === 'json') return 'transformacion';
  if (categoria === 'intl') return 'transformacion';
  if (categoria === 'storage') return ES_MUTACION.test(id) ? 'mutacion' : 'lectura';
  if (categoria === 'objeto' || categoria === 'funcion') {
    if (ES_TRANSFORMACION.test(id) || /object-(keys|values|entries|assign|create|defineproperty|defineproperties|fromentries|groupby)/.test(id)) {
      return 'transformacion';
    }
    if (ES_MUTACION.test(id)) return 'mutacion';
    return 'lectura';
  }
  if (categoria === 'mapa') {
    if (ES_MUTACION.test(id)) return 'mutacion';
    if (ES_ITERACION.test(id)) return 'iteracion';
    return 'busqueda';
  }
  if (categoria === 'set') {
    if (ES_MUTACION.test(id)) return 'mutacion';
    if (ES_ITERACION.test(id)) return 'iteracion';
    return 'busqueda';
  }
  if (categoria === 'regexp') {
    if (/(replace|replaceall|split)/.test(id)) return 'transformacion';
    return 'busqueda';
  }
  if (simulador === 'mutador') return 'mutacion';
  if (simulador === 'reduce-lab') return 'reduccion';
  if (simulador === 'string' || categoria === 'texto') {
    if (ES_BUSQUEDA.test(id) && !/matchall|replace/.test(id)) return 'busqueda';
    if (ES_REDUCCION.test(id)) return 'reduccion';
    if (ES_LECTURA.test(id) && !/string-slice/.test(id)) return 'lectura';
    return 'transformacion';
  }
  if (simulador === 'numero' || categoria === 'numero') {
    if (/tofixed|math-(?!random|pi)/.test(id) && !/is|parse/.test(id)) return 'lectura';
    return 'lectura';
  }
  if (simulador === 'fecha' || categoria === 'fecha') return 'lectura';
  if (simulador === 'true') {
    if (ES_REDUCCION.test(id)) return 'reduccion';
    if (ES_MUTACION.test(id)) return 'mutacion';
    if (ES_ITERACION.test(id)) return 'iteracion';
    if (ES_LECTURA.test(id)) return 'lectura';
    return 'busqueda';
  }
  if (simulador === 'utilidad') {
    if (ES_REDUCCION.test(id)) return 'reduccion';
    if (ES_ITERACION.test(id)) return 'iteracion';
    if (/at$|length|isarray|of$/.test(id)) return 'lectura';
    if (ES_BUSQUEDA.test(id)) return 'busqueda';
    return 'transformacion';
  }
  if (ES_BUSQUEDA.test(id)) return 'busqueda';
  if (ES_REDUCCION.test(id)) return 'reduccion';
  if (ES_MUTACION.test(id)) return 'mutacion';
  if (ES_ITERACION.test(id)) return 'iteracion';
  if (ES_LECTURA.test(id)) return 'lectura';

  return 'proceso';
};

export const familiaEtiqueta = (familia) => FAMILIAS[familia]?.etiqueta ?? 'Proceso';
export const familiaIcono = (familia) => FAMILIAS[familia]?.icono ?? '⚙️';
export const familiaDescripcion = (familia) => FAMILIAS[familia]?.descripcion ?? '';

/* ---------------- Comparaciones ---------------- */

export const comparar = (valor, objetivo, operador) => {
  const textoValor = String(valorTexto(valor));
  const textoObjetivo = String(objetivo ?? '');
  const numeroValor = Number(textoValor);
  const numeroObjetivo = Number(textoObjetivo);
  const numerosValidos =
    Number.isFinite(numeroValor) && Number.isFinite(numeroObjetivo);

  switch (operador) {
    case '===':
      return numerosValidos
        ? numeroValor === numeroObjetivo
        : textoValor === textoObjetivo;
    case '!==':
      return numerosValidos
        ? numeroValor !== numeroObjetivo
        : textoValor !== textoObjetivo;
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

const claveDe = (valor) => String(valorTexto(valor)).split(':')[0].trim();
const valorDe = (valor) => {
  const texto = String(valorTexto(valor));
  const indice = texto.indexOf(':');
  return indice === -1 ? undefined : texto.slice(indice + 1).trim();
};

export const esBusqueda = (metodo) => familiaDe(metodo) === 'busqueda';

export const necesitaOperador = (metodo) =>
  familiaDe(metodo) === 'busqueda' || /filter|every|some|includes|has|test|startswith|endswith|search|match/.test(idDe(metodo));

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

/* ---------------- Parámetro del simulador ---------------- */

const VALORES_POR_ID = {
  settimeout: '1000',
  setinterval: '1000',
  cleartimeout: 'timeoutID',
  clearinterval: 'intervalID',
  'map-get': 'España',
  'map-has': 'España',
  'map-delete': 'España',
  'map-set': 'España',
  'set-add': '🍎',
  'set-has': '🍎',
  'set-delete': '🍎',
  'storage-getitem': 'usuario',
  'storage-setitem': 'usuario',
  'storage-removeitem': 'usuario',
  'storage-key': '0',
  'dom-queryselector': '#titulo',
  'dom-queryselectorall': '.item',
  'dom-getelementbyid': 'titulo',
  'dom-getelementsbyclassname': 'item',
  'dom-getelementsbytagname': 'li',
  fetch: 'https://api.ejemplo.com/datos',
  'navigator-share': 'Mi página de JavaScript',
  'clipboard-writetext': 'Texto copiado desde JS',
  'notification-constructor': '¡Hola desde JavaScript!',
  padstart: '0',
  padend: '0',
  repeat: '3',
  tofixed: '2',
  substring: '2',
  substr: '2',
  'string-slice': '2',
  charat: '2',
  'string-at': '2',
  at: '2',
  replace: 'a',
  replaceall: 'a',
  split: ' ',
  join: ', ',
};

export const parametroDe = (metodo, elementos = []) => {
  const id = idDe(metodo);
  const categoria = categoriaVisual(metodo);
  const firma = String(metodo?.firma ?? '').trim();
  const etiqueta = firma ? primerArgumento(metodo) : etiquetaObjetivo(categoria);
  const primero = elementos[0];

  if (/^(map-|storage-|set-has|set-delete)/.test(id)) {
    return { etiqueta, valor: claveDe(primero ?? ''), tipo: 'texto' };
  }
  if (id.startsWith('set-')) {
    return { etiqueta, valor: valorTexto(primero ?? ''), tipo: 'texto' };
  }
  if (VALORES_POR_ID[id] !== undefined) {
    return { etiqueta, valor: VALORES_POR_ID[id], tipo: 'texto' };
  }
  return { etiqueta, valor: valorTexto(primero ?? ''), tipo: 'texto' };
};

/* ---------------- Utilidades de transformación ---------------- */

const numeroSeguro = (valor, defecto = 0) => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : defecto;
};

const fechaSegura = (valor) => {
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? new Date() : fecha;
};

const transformarNumero = (id, valor, objetivo) => {
  const numero = numeroSeguro(valor);
  const arg = numeroSeguro(objetivo, 0);
  if (id === 'math-abs') return Math.abs(numero);
  if (id === 'math-ceil') return Math.ceil(numero);
  if (id === 'math-floor') return Math.floor(numero);
  if (id === 'math-round') return Math.round(numero);
  if (id === 'math-trunc') return Math.trunc(numero);
  if (id === 'math-sqrt') return Math.sqrt(numero);
  if (id === 'math-log') return Math.log(numero);
  if (id === 'math-pow') return Math.pow(numero, arg);
  if (id === 'math-sin') return Math.sin(numero);
  if (id === 'math-cos') return Math.cos(numero);
  if (id === 'math-atan2') return Math.atan2(numero, arg);
  if (id === 'math-min' || id === 'math-max') return numero;
  return numero;
};

const transformarFecha = (id, valor) => {
  const fecha = fechaSegura(valor);
  if (id === 'toisoString' || id === 'toisostring') return fecha.toISOString();
  if (id === 'tolocalestring') return fecha.toLocaleString('es-ES');
  if (id === 'tolocaledatestring') return fecha.toLocaleDateString('es-ES');
  if (id === 'tolocaletimestring') return fecha.toLocaleTimeString('es-ES');
  if (id === 'gettime') return fecha.getTime();
  if (id === 'getfullyear') return fecha.getFullYear();
  if (id === 'getmonth') return fecha.getMonth();
  if (id === 'getdate') return fecha.getDate();
  if (id === 'getday') return fecha.getDay();
  if (id === 'gethours') return fecha.getHours();
  if (id === 'getminutes') return fecha.getMinutes();
  if (id === 'getseconds') return fecha.getSeconds();
  return fecha.toISOString();
};

export const transformarValor = (metodo, valor, indice, objetivo = '') => {
  const id = idDe(metodo);
  const categoria = categoriaVisual(metodo);
  const texto = String(valorTexto(valor));

  if (id === 'touppercase' || id === 'tolocaleuppercase') return texto.toUpperCase();
  if (id === 'tolowercase' || id === 'tolocalelowercase') return texto.toLowerCase();
  if (id === 'trim') return texto.trim();
  if (id === 'trimstart' || id === 'trimleft') return texto.trimStart();
  if (id === 'trimend' || id === 'trimright') return texto.trimEnd();
  if (id === 'padstart') return texto.padStart(8, String(objetivo || '0')[0] ?? '0');
  if (id === 'padend') return texto.padEnd(8, String(objetivo || '0')[0] ?? '0');
  if (id === 'repeat') return texto.repeat(Math.max(1, numeroSeguro(objetivo, 2)));
  if (id === 'replace') return texto.replace(String(objetivo || 'a'), '✨');
  if (id === 'replaceall') return texto.replaceAll(String(objetivo || 'a'), '✨');
  if (id === 'split') return texto.split(String(objetivo || ' '));
  if (id === 'substring') return texto.substring(0, Math.max(0, numeroSeguro(objetivo, 2)));
  if (id === 'substr') return texto.substr(0, Math.max(0, numeroSeguro(objetivo, 2)));
  if (id === 'string-slice') return texto.slice(0, Math.max(0, numeroSeguro(objetivo, 2)));
  if (id === 'charat') return texto.charAt(numeroSeguro(objetivo, 0));
  if (id === 'string-at' || id === 'at') {
    const posicion = numeroSeguro(objetivo, 0);
    return texto.at(posicion);
  }
  if (id === 'normalize') return texto.normalize('NFC');
  if (id === 'fromcharcode') return String.fromCharCode(numeroSeguro(valor));
  if (id === 'fromcodepoint') return String.fromCodePoint(numeroSeguro(valor));
  if (id === 'raw') return texto;
  if (id === 'tofixed') return numeroSeguro(valor).toFixed(Math.max(0, Math.min(100, numeroSeguro(objetivo, 2))));
  if (id === 'parseint') return Number.parseInt(texto, 10);
  if (id === 'parsefloat') return Number.parseFloat(texto);
  if (id === 'math-random') return Math.random();
  if (id === 'math-pi') return Math.PI;
  if (id.startsWith('math-')) return transformarNumero(id, valor, objetivo);
  if (categoria === 'fecha' || IDS_FECHA.test(id)) return transformarFecha(id, valor);
  if (id === 'json-stringify') {
    let dato = valor;
    if (typeof valor === 'string') {
      try {
        dato = JSON.parse(valor);
      } catch {
        dato = valor;
      }
    }
    try {
      return JSON.stringify(dato);
    } catch {
      return texto;
    }
  }
  if (id === 'json-parse') {
    try {
      return JSON.parse(texto);
    } catch {
      return texto;
    }
  }
  if (/object-(keys|values|entries)/.test(id)) {
    const objeto = typeof valor === 'object' && valor !== null ? valor : { valor };
    if (id.endsWith('keys')) return Object.keys(objeto);
    if (id.endsWith('values')) return Object.values(objeto);
    return Object.entries(objeto);
  }
  if (id === 'js-object-fromentries' || id === 'fromentries') {
    try {
      return Object.fromEntries(JSON.parse(texto));
    } catch {
      return texto;
    }
  }
  if (id === 'btoa') return btoa(texto);
  if (id === 'atob') {
    try {
      return atob(texto);
    } catch {
      return texto;
    }
  }
  if (id === 'encodeuricomponent') return encodeURIComponent(texto);
  if (id === 'decodeuricomponent') {
    try {
      return decodeURIComponent(texto);
    } catch {
      return texto;
    }
  }
  if (id === 'intl-format' || id.startsWith('intl-')) {
    const numero = Number(texto);
    if (Number.isFinite(numero)) {
      if (id === 'intl-currency') {
        return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(numero);
      }
      if (id === 'intl-percent') {
        return new Intl.NumberFormat('es-ES', { style: 'percent' }).format(numero);
      }
      return new Intl.NumberFormat('es-ES').format(numero);
    }
    return texto;
  }
  if (id === 'concat') return `${texto}${objetivo ?? ''}`;
  if (id === 'flatmap' || id === 'map') {
    if (typeof valor === 'number') return valor * 2;
    return texto.toUpperCase();
  }
  if (id === 'filter') return valor;
  if (categoria === 'objeto') return { ...(typeof valor === 'object' ? valor : { valor }), revisado: true };
  return texto.toUpperCase();
};

/* ---------------- Código dinámico ---------------- */

const literalDe = (texto) => {
  const limpio = String(texto ?? '').trim();
  const numero = Number(limpio);
  if (limpio !== '' && Number.isFinite(numero) && String(numero) === limpio) return limpio;
  return JSON.stringify(String(texto ?? ''));
};

const RECEPTORES = {
  Array: 'array',
  String: 'texto',
  Number: 'numero',
  Date: 'fecha',
  Map: 'mapa',
  Set: 'set',
  Object: 'objeto',
  JSON: 'JSON',
  Math: 'Math',
  Intl: 'Intl',
  RegExp: 'regex',
  Promise: 'Promise',
  Reflect: 'Reflect',
  Function: 'funcion',
  Error: 'error',
  BigInt: 'numero',
  Symbol: 'simbolo',
  localStorage: 'localStorage',
  sessionStorage: 'sessionStorage',
  document: 'document',
  window: 'window',
  navigator: 'navigator',
};

const receptorDe = (metodo, categoria) => {
  const fuente = String(metodo?.firma ?? '').trim() || String(metodo?.titulo ?? '').trim();
  const antes = fuente.split('(')[0].trim();
  const partes = antes.split('.');
  const base = partes.length > 1 ? partes[0] : '';

  if (base && RECEPTORES[base]) return RECEPTORES[base];
  if (base && base !== 'prototype') return base.toLowerCase();

  if (categoria === 'texto') return 'texto';
  if (categoria === 'numero') return 'numero';
  if (categoria === 'fecha') return 'fecha';
  if (categoria === 'mapa') return 'mapa';
  if (categoria === 'regexp') return 'regex';
  if (categoria === 'storage') return 'localStorage';
  return 'resultado';
};

const condicionDe = (objetivo, operador) => {
  if (operador === 'includes') return `elemento.includes(${literalDe(objetivo)})`;
  if (operador === '===' || operador === '!==') {
    return `elemento ${operador} ${literalDe(objetivo)}`;
  }
  return `elemento ${operador || '==='} ${literalDe(objetivo)}`;
};

export const codigoDeSimulacion = (metodo, opciones = {}) => {
  const familia = opciones.familia ?? familiaDe(metodo);
  const categoria = opciones.categoria ?? categoriaVisual(metodo);
  const id = idDe(metodo);
  const nombre = nombreCorto(metodo);
  const receptor = receptorDe(metodo, categoria);
  const objetivo = opciones.objetivo ?? '';
  const operador = opciones.operador ?? '===';

  if (familia === 'busqueda') {
    if (id === 'map-get' || id === 'map-has') {
      return `const resultado = ${receptor}.${nombre}(${literalDe(objetivo)});`;
    }
    if (id === 'set-has') {
      return `const resultado = ${receptor}.has(${literalDe(objetivo)});`;
    }
    if (id === 'storage-getitem') {
      return `const resultado = ${receptor}.getItem(${literalDe(objetivo)});`;
    }
    if (categoria === 'regexp' || id === 'regexp-test-method') {
      return `const resultado = ${receptor}.test(${literalDe(objetivo)});`;
    }
    if (id.startsWith('string-') || categoria === 'texto') {
      return `const resultado = ${receptor}.${nombre}(${literalDe(objetivo)});`;
    }
    if (id === 'includes' || id === 'indexof' || id === 'lastindexof') {
      return `const resultado = ${receptor}.${nombre}(${literalDe(objetivo)});`;
    }
    if (
      id === 'find' ||
      id === 'findindex' ||
      id === 'findlast' ||
      id === 'findlastindex' ||
      id === 'some' ||
      id === 'every' ||
      id === 'filter'
    ) {
      return `const resultado = ${receptor}.${nombre}((elemento) => ${condicionDe(objetivo, operador)});`;
    }
    return `const resultado = ${receptor}.${nombre}(${condicionDe(objetivo, operador)});`;
  }

  if (familia === 'transformacion') {
    if (id === 'map') return `const resultado = ${receptor}.map((elemento) => elemento * 2);`;
    if (id === 'filter') return `const resultado = ${receptor}.filter((elemento) => ${condicionDe(objetivo, operador)});`;
    if (id === 'flatmap') return `const resultado = ${receptor}.flatMap((elemento) => [elemento, elemento]);`;
    if (id === 'touppercase') return `const resultado = ${receptor}.toUpperCase();`;
    if (id === 'tolowercase') return `const resultado = ${receptor}.toLowerCase();`;
    if (id === 'trim') return `const resultado = ${receptor}.trim();`;
    if (id === 'padstart') return `const resultado = ${receptor}.padStart(8, ${literalDe(objetivo || '0')});`;
    if (id === 'padend') return `const resultado = ${receptor}.padEnd(8, ${literalDe(objetivo || '0')});`;
    if (id === 'repeat') return `const resultado = ${receptor}.repeat(${Math.max(1, numeroSeguro(objetivo, 2))});`;
    if (id === 'replace' || id === 'replaceall') {
      return `const resultado = ${receptor}.${nombre}(${literalDe(objetivo || 'a')}, "✨");`;
    }
    if (id === 'split') return `const resultado = ${receptor}.split(${literalDe(objetivo || ' ')});`;
    if (id === 'substring' || id === 'substr' || id === 'string-slice') {
      return `const resultado = ${receptor}.${nombre}(0, ${Math.max(0, numeroSeguro(objetivo, 2))});`;
    }
    if (id === 'tofixed') return `const resultado = ${receptor}.toFixed(${Math.max(0, numeroSeguro(objetivo, 2))});`;
    if (id === 'json-stringify') return 'const resultado = JSON.stringify(valor);';
    if (id === 'json-parse') return 'const resultado = JSON.parse(textoJSON);';
    if (id === 'regexp-string-replace' || id === 'regexp-string-replaceall') {
      return `const resultado = ${receptor}.${nombre}(regex, "✨");`;
    }
    if (id === 'regexp-string-split') return `const resultado = ${receptor}.split(regex, ${Math.max(1, numeroSeguro(objetivo, 3))});`;
    if (id.startsWith('intl-')) return `const resultado = formateador.format(valor);`;
    if (id.startsWith('object-keys')) return `const resultado = Object.keys(objeto);`;
    if (id.startsWith('object-values')) return `const resultado = Object.values(objeto);`;
    if (id.startsWith('object-entries')) return `const resultado = Object.entries(objeto);`;
    if (id === 'btoa') return `const resultado = btoa(${literalDe(objetivo || 'hola')});`;
    if (id === 'atob') return `const resultado = atob(${literalDe(objetivo || 'aG9sYQ==')});`;
    if (id === 'encodeuricomponent') return `const resultado = encodeURIComponent(${literalDe(objetivo || 'hola mundo')});`;
    if (id === 'decodeuricomponent') return `const resultado = decodeURIComponent(${literalDe(objetivo || 'hola%20mundo')});`;
    return `const resultado = ${receptor}.${nombre}();`;
  }

  if (familia === 'reduccion') {
    if (id === 'join') return `const resultado = ${receptor}.join(${literalDe(objetivo || ', ')});`;
    const inicial = opciones.inicial ?? 0;
    return `const resultado = ${receptor}.${nombre}((acc, elemento) => acc + elemento, ${literalDe(inicial)});`;
  }

  if (familia === 'mutacion') {
    if (id === 'push') return `${receptor}.push(${literalDe(objetivo)});`;
    if (id === 'unshift') return `${receptor}.unshift(${literalDe(objetivo)});`;
    if (id === 'splice') return `${receptor}.splice(${Math.max(0, numeroSeguro(objetivo, 0))}, 1);`;
    if (id === 'fill') return `${receptor}.fill(${literalDe(objetivo)});`;
    if (id === 'map-set') return `${receptor}.set(${literalDe(objetivo || 'clave')}, "valor");`;
    if (id === 'set-add') return `${receptor}.add(${literalDe(objetivo)});`;
    if (id === 'storage-setitem') return `${receptor}.setItem(${literalDe(objetivo || 'usuario')}, "Ana");`;
    if (id === 'storage-removeitem') return `${receptor}.removeItem(${literalDe(objetivo || 'usuario')});`;
    return `${receptor}.${nombre}();`;
  }

  if (familia === 'lectura') {
    if (id === 'at' || id === 'string-at') return `const resultado = ${receptor}.at(${numeroSeguro(objetivo, 0)});`;
    if (id === 'charat') return `const resultado = ${receptor}.charAt(${numeroSeguro(objetivo, 0)});`;
    if (id === 'charcodeat' || id === 'codepointat') return `const resultado = ${receptor}.${nombre}(${numeroSeguro(objetivo, 0)});`;
    if (id === 'length' || id === 'string-length') return `const resultado = ${receptor}.length;`;
    if (id === 'tofixed') return `const resultado = ${receptor}.toFixed(${Math.max(0, numeroSeguro(objetivo, 2))});`;
    if (id === 'map-get' || id === 'storage-getitem') return `const resultado = ${receptor}.${nombre}(${literalDe(objetivo)});`;
    if (id === 'map-has' || id === 'set-has') return `const resultado = ${receptor}.has(${literalDe(objetivo)});`;
    if (id.startsWith('math-')) return `const resultado = ${receptor}.${nombre}(${numeroSeguro(objetivo, 4)});`;
    if (categoria === 'fecha' || IDS_FECHA.test(id)) return `const resultado = ${receptor}.${nombre}();`;
    if (id.startsWith('object-is') || id === 'js-object-hasown') return `const resultado = ${receptor}.${nombre}(objeto, "clave");`;
    return `const resultado = ${receptor}.${nombre}();`;
  }

  return codigoInicial(metodo);
};

/* ---------------- Resultados ---------------- */

const resultadoBusqueda = (metodo, elementos, objetivo, encontrado, _operador) => {
  const id = idDe(metodo);
  const valor = encontrado >= 0 ? elementos[encontrado] : undefined;

  if (id === 'map-get' || id === 'storage-getitem') {
    if (encontrado < 0) return id === 'storage-getitem' ? 'null' : 'undefined';
    const valorInterno = valorDe(valor);
    if (valorInterno !== undefined) return valorTexto(valorInterno);
    return id === 'storage-getitem' ? valorTexto(claveDe(valor)) : 'undefined';
  }
  if (id === 'storage-key') {
    if (encontrado < 0) return 'null';
    return valorTexto(claveDe(valor));
  }
  if (id === 'map-has' || id === 'set-has') {
    return encontrado >= 0 ? 'true' : 'false';
  }
  if (/(findindex|findlastindex|indexof|lastindexof|search)/.test(id)) {
    return encontrado >= 0 ? String(encontrado) : '-1';
  }
  if (/(includes|some|every|has|test|startswith|endswith|contains)/.test(id)) {
    return encontrado >= 0 ? 'true' : 'false';
  }
  if (id === 'localecompare') return encontrado >= 0 ? '0' : '-1';
  if (id === 'match' || id === 'matchall') {
    return encontrado >= 0 ? valorTexto(valor) : 'null';
  }
  if (id === 'lastindexof' || id === 'findlast') {
    return encontrado >= 0 ? valorTexto(valor) : 'undefined';
  }
  if (id === 'every' && encontrado === -1) return 'true';
  return encontrado >= 0 ? valorTexto(valor) : 'undefined';
};

const resultadoTransformacion = (metodo, categoria, transformados, _objetivo) => {
  const id = idDe(metodo);
  if (id === 'json-stringify' || id === 'json-parse') {
    return transformados.length === 1
      ? valorTexto(transformados[0])
      : `[${transformados.map(valorTexto).join(', ')}]`;
  }
  if (id === 'split') {
    const plano = transformados.flat();
    return `[${plano.map(valorTexto).join(', ')}]`;
  }
  if (id === 'intl-format' || id.startsWith('intl-')) {
    return transformados.length === 1
      ? valorTexto(transformados[0])
      : `[${transformados.map(valorTexto).join(', ')}]`;
  }
  if (categoria === 'texto' && !/split|charat|at$|string-slice|substring|substr|length/.test(id)) {
    return `"${transformados.map(valorTexto).join(' ')}"`;
  }
  if (transformados.length === 1 && (id === 'tofixed' || id === 'parseint' || id === 'parsefloat')) {
    return valorTexto(transformados[0]);
  }
  return `[${transformados.map(valorTexto).join(', ')}]`;
};

const esNumerico = (valor) =>
  typeof valor === 'number' ||
  (typeof valor === 'string' && valor.trim() !== '' && Number.isFinite(Number(valor)));

/* Valor inicial coherente con el tipo real de la colección: cadena vacía
   cuando se acumulan textos/join y cero cuando todo es numérico. */
const acumuladoInicial = (metodo, elementos) => {
  const id = idDe(metodo);
  if (id === 'join') return '';
  if (elementos.length && elementos.every(esNumerico)) return 0;
  return '';
};

const acumular = (acc, valor, id, opciones = {}) => {
  const separador = opciones.separador ?? ', ';
  const primero = opciones.primero ?? false;

  if (id === 'join') {
    return primero
      ? String(valorTexto(valor))
      : `${acc}${separador}${valorTexto(valor)}`;
  }
  if (typeof acc === 'number') {
    const numero = Number(valor);
    if (Number.isFinite(numero) && String(valor).trim() !== '') return acc + numero;
    return acc;
  }
  return `${acc}${valorTexto(valor)}`;
};

const mutarColeccion = (metodo, elementos, objetivo) => {
  const id = idDe(metodo);
  const copia = [...elementos];
  const valor = leerValor(objetivo);

  if (id === 'push') {
    copia.push(valor === '' ? 'nuevo' : valor);
    return { elementos: copia, resultado: String(copia.length) };
  }
  if (id === 'unshift') {
    copia.unshift(valor === '' ? 'nuevo' : valor);
    return { elementos: copia, resultado: String(copia.length) };
  }
  if (id === 'pop') {
    const eliminado = copia.pop();
    return { elementos: copia, resultado: valorTexto(eliminado) };
  }
  if (id === 'shift') {
    const eliminado = copia.shift();
    return { elementos: copia, resultado: valorTexto(eliminado) };
  }
  if (id === 'splice') {
    const indice = Math.max(0, numeroSeguro(objetivo, 0));
    const eliminados = copia.splice(indice, 1);
    return { elementos: copia, resultado: `[${eliminados.map(valorTexto).join(', ')}]` };
  }
  if (id === 'sort') {
    copia.sort((a, b) => {
      if (typeof a === 'number' && typeof b === 'number') return a - b;
      return String(a).localeCompare(String(b), 'es');
    });
    return { elementos: copia, resultado: `[${copia.map(valorTexto).join(', ')}]` };
  }
  if (id === 'reverse') {
    copia.reverse();
    return { elementos: copia, resultado: `[${copia.map(valorTexto).join(', ')}]` };
  }
  if (id === 'fill') {
    const relleno = valor === '' ? 'relleno' : valor;
    return { elementos: copia.map(() => relleno), resultado: `[${copia.map(() => valorTexto(relleno)).join(', ')}]` };
  }
  if (id === 'copywithin') {
    const mitad = Math.floor(copia.length / 2);
    for (let i = 0; i < mitad; i += 1) copia[mitad + i] = copia[i];
    return { elementos: copia, resultado: `[${copia.map(valorTexto).join(', ')}]` };
  }
  if (id === 'map-set' || id === 'storage-setitem' || id === 'set-add') {
    const clave = objetivo || 'clave';
    if (id === 'set-add') {
      if (!copia.some((item) => valorTexto(item) === clave)) copia.push(clave);
    } else if (!copia.some((item) => claveDe(item) === clave)) {
      copia.push(`${clave}: ${id === 'storage-setitem' ? 'Ana' : 'valor'}`);
    }
    return { elementos: copia, resultado: `[${copia.map(valorTexto).join(', ')}]` };
  }
  if (id === 'map-delete' || id === 'set-delete' || id === 'storage-removeitem') {
    const clave = objetivo || 'clave';
    const filtrado = copia.filter((item) => claveDe(item) !== clave);
    return { elementos: filtrado, resultado: filtrado.length < copia.length ? 'true' : 'false' };
  }
  if (id === 'storage-clear') {
    return { elementos: [], resultado: 'undefined' };
  }
  if (id === 'freeze' || id === 'seal' || id === 'preventextensions') {
    return { elementos: copia, resultado: 'objeto bloqueado' };
  }
  return { elementos: copia, resultado: `[${copia.map(valorTexto).join(', ')}]` };
};

const resultadoLectura = (metodo, categoria, elementos, objetivo) => {
  const id = idDe(metodo);
  const primero = elementos[0];
  const indice = Math.max(0, numeroSeguro(objetivo, 0));

  if (id === 'at' || id === 'string-at') {
    const texto = String(valorTexto(primero));
    const posicion = Number(objetivo);
    return valorTexto(texto.at(Number.isFinite(posicion) ? posicion : 0));
  }
  if (id === 'charat') return valorTexto(String(valorTexto(primero)).charAt(indice));
  if (id === 'charcodeat') return String(String(valorTexto(primero)).charCodeAt(indice));
  if (id === 'codepointat') return String(String(valorTexto(primero)).codePointAt(indice));
  if (id === 'length' || id === 'string-length') {
    return String(categoria === 'texto' ? String(valorTexto(primero)).length : elementos.length);
  }
  if (id === 'tofixed') return valorTexto(numeroSeguro(primero).toFixed(Math.max(0, numeroSeguro(objetivo, 2))));
  if (id === 'parseint') return String(Number.parseInt(String(valorTexto(primero)), 10));
  if (id === 'parsefloat') return String(Number.parseFloat(String(valorTexto(primero))));
  if (id === 'map-get' || id === 'storage-getitem') {
    const clave = objetivo || '';
    const encontrado = elementos.find((item) => claveDe(item) === clave);
    if (!encontrado) return id === 'storage-getitem' ? 'null' : 'undefined';
    const valor = valorDe(encontrado);
    if (valor !== undefined) return valorTexto(valor);
    return id === 'storage-getitem' ? valorTexto(clave) : 'undefined';
  }
  if (id === 'storage-key') {
    if (elementos.length === 0) return 'null';
    const item = elementos[Math.min(indice, elementos.length - 1)];
    return valorTexto(claveDe(item));
  }
  if (id === 'storage-length') return String(elementos.length);
  if (id === 'map-has' || id === 'set-has') {
    const clave = objetivo || '';
    return elementos.some((item) => claveDe(item) === clave) ? 'true' : 'false';
  }
  if (id === 'isinteger') return Number.isInteger(numeroSeguro(primero)) ? 'true' : 'false';
  if (id === 'issafeinteger') return Number.isSafeInteger(numeroSeguro(primero)) ? 'true' : 'false';
  if (id === 'isfinite') return Number.isFinite(numeroSeguro(primero)) ? 'true' : 'false';
  if (id === 'isnan') return Number.isNaN(Number(primero)) ? 'true' : 'false';
  if (id.startsWith('math-')) return valorTexto(transformarNumero(id, primero, objetivo));
  if (categoria === 'fecha' || IDS_FECHA.test(id)) return valorTexto(transformarFecha(id, primero));
  if (id === 'object-is') return String(Object.is(primero, objetivo));
  if (id.startsWith('object-keys')) return `[${Object.keys(primero ?? {}).join(', ')}]`;
  if (id.startsWith('object-values')) return `[${Object.values(primero ?? {}).map(valorTexto).join(', ')}]`;
  if (id.startsWith('object-entries')) return `[${Object.entries(primero ?? {}).map(([k, v]) => `${k}: ${valorTexto(v)}`).join(', ')}]`;
  return valorTexto(primero);
};

const RESULTADOS_PROCESO = {
  settimeout: 'timeoutID (number)',
  setinterval: 'intervalID (number)',
  cleartimeout: 'undefined',
  clearinterval: 'undefined',
  fetch: 'Promise<Response>',
  'json-parse': 'objeto JavaScript',
  'json-stringify': 'string JSON',
  'dom-queryselector': 'Element | null',
  'dom-queryselectorall': 'NodeList',
  'dom-getelementbyid': 'Element | null',
  'dom-createelement': 'HTMLElement',
  'ev-addlistener': 'undefined',
  'ev-removelistener': 'undefined',
  'ev-dispatchevent': 'boolean',
  'media-gettracks': 'MediaStreamTrack[]',
  'geo-getcurrentposition': 'undefined (callback)',
  'voz-speak': 'undefined',
  'notification-requestpermission': 'Promise<string>',
  'history-pushstate': 'undefined',
  'history-back': 'undefined',
  'storage-setitem': 'undefined',
  'storage-getitem': 'string | null',
  'storage-removeitem': 'undefined',
  'intl-format': 'string',
  'promise-all': 'Promise<Array>',
  'promise-resolve': 'Promise',
  'regexp-test-method': 'boolean',
};

const resultadoProceso = (metodo) => {
  const id = idDe(metodo);
  if (RESULTADOS_PROCESO[id]) return RESULTADOS_PROCESO[id];
  const nota = limpiarTexto(metodo?.nota ?? '');
  const retorno = nota.match(/retorno:\s*([^.]*)/i);
  if (retorno?.[1]) return retorno[1].trim();
  return `resultado de ${nombreCorto(metodo)}()`;
};

/* ---------------- Plan de simulación ---------------- */

const crearPlan = (metodo, opciones = {}) => {
  const elementos = Array.isArray(opciones.elementos) ? opciones.elementos : [];
  const objetivo = opciones.objetivo ?? '';
  const operador = opciones.operador ?? '===';
  const categoria = opciones.categoria ?? categoriaVisual(metodo);
  const familia = familiaDe(metodo);
  const id = idDe(metodo);
  const nombre = nombreCorto(metodo);
  const originales = elementos.map((valor) => valorTexto(valor));
  const vista = [...originales];
  const estados = {};
  const pasos = [];

  const agregar = (paso) => {
    pasos.push({
      ...paso,
      vista: [...vista],
      estados: { ...estados },
    });
  };

  let resultado = 'undefined';
  let ok = true;
  let mensajeFinal = '';

  if (familia === 'busqueda') {
    const invertir = /lastindexof|findlast|findlastindex/.test(id);
    const indices = elementos.map((_, i) => i);
    if (invertir) indices.reverse();
    const esEvery = id === 'every';
    let encontrado = -1;
    let fallo = false;

    for (const i of indices) {
      const valor = elementos[i];
      const clave = /map-|storage-|set-has|has$/.test(id) ? claveDe(valor) : valor;
      const coincide = comparar(clave, objetivo, operador);
      estados[i] = 'evaluating';
      const etiqueta = valorTexto(valor);

      if (coincide) {
        estados[i] = 'success';
        encontrado = i;
        agregar({
          indice: i,
          tipo: 'exito',
          estado: 'success',
          mensaje: `✅ <b>Coincidencia en [${i}].</b> <code>${etiqueta}</code> ${operador} <code>${objetivo}</code> es TRUE.${esEvery ? ' Continúa porque every exige que todos cumplan.' : ` <b>${nombre}</b> se detiene aquí.`}`,
        });
        if (!esEvery) break;
      } else {
        estados[i] = 'discarded';
        agregar({
          indice: i,
          tipo: 'fallo',
          estado: 'discarded',
          mensaje: `❌ <b>Índice [${i}].</b> <code>${etiqueta}</code> ${operador} <code>${objetivo}</code> es FALSE.${esEvery ? ` <b>every</b> se detiene y devuelve false.` : ' Se descarta y continúa.'}`,
        });
        if (esEvery) {
          fallo = true;
          encontrado = -1;
          break;
        }
      }
    }

    if (esEvery && !fallo) encontrado = 0;
    if (esEvery && fallo) encontrado = -1;
    resultado = resultadoBusqueda(metodo, elementos, objetivo, encontrado, operador);
    ok = resultado !== 'false' && resultado !== '-1' && resultado !== 'undefined';
    if (id === 'every') ok = !fallo;
    if (id === 'some' || id === 'includes') ok = encontrado >= 0;
    mensajeFinal = ok
      ? `✅ <b>${nombre}</b> devolvió <code>${resultado}</code>`
      : `❌ <b>${nombre}</b> recorrió la colección y devolvió <code>${resultado}</code>`;
    if (encontrado === -1 && !esEvery) {
      agregar({
        indice: -1,
        tipo: 'final',
        estado: 'fail',
        mensaje: `⚠️ <b>Fin de la colección.</b> Ningún elemento cumple la condición. <b>${nombre}</b> devuelve <code>${resultado}</code>.`,
      });
    }
  } else if (familia === 'transformacion') {
    const transformados = [];
    for (let i = 0; i < elementos.length; i += 1) {
      const valor = elementos[i];
      estados[i] = 'evaluating';
      let conservar = true;
      if (id === 'filter') conservar = comparar(valor, objetivo, operador);
      if (!conservar) {
        estados[i] = 'discarded';
        agregar({
          indice: i,
          tipo: 'fallo',
          estado: 'discarded',
          mensaje: `❌ <b>Índice [${i}].</b> <code>${valorTexto(valor)}</code> ${operador} <code>${objetivo}</code> es FALSE. <b>filter</b> lo descarta.`,
        });
        continue;
      }
      const transformado = transformarValor(metodo, valor, i, objetivo);
      transformados.push(transformado);
      vista[i] = valorTexto(transformado);
      estados[i] = 'processed';
      agregar({
        indice: i,
        tipo: 'transformacion',
        estado: 'processed',
        mensaje: `🔁 <b>Índice [${i}].</b> <code>${valorTexto(valor)}</code> → <code>${valorTexto(transformado)}</code>`,
      });
    }
    resultado = resultadoTransformacion(metodo, categoria, transformados, objetivo);
    mensajeFinal = `✅ <b>${nombre}</b> transformó ${transformados.length} elemento(s) y devolvió <code>${resultado}</code>`;
  } else if (familia === 'reduccion') {
    const separador = objetivo || ', ';
    const inverso = /reduceright/.test(id);
    const orden = elementos.map((_, i) => i);
    if (inverso) orden.reverse();
    let acumulado = acumuladoInicial(metodo, elementos);

    if (elementos.length === 0) {
      resultado = valorTexto(acumulado);
      mensajeFinal = `⚠️ <b>${nombre}</b> no recibió elementos. Devolvió <code>${resultado}</code>`;
      agregar({
        indice: -1,
        tipo: 'final',
        estado: 'processed',
        acumulado: resultado,
        mensaje: `⚠️ <b>Colección vacía.</b> <b>${nombre}</b> devuelve el acumulador inicial <code>${resultado}</code>.`,
      });
    } else {
      orden.forEach((i, posicion) => {
        const valor = elementos[i];
        estados[i] = 'evaluating';
        const anterior = acumulado;
        acumulado = acumular(anterior, valor, id, {
          separador,
          primero: posicion === 0,
        });
        estados[i] = 'processed';
        const operacion =
          id === 'join'
            ? posicion === 0
              ? `<code>${valorTexto(valor)}</code>`
              : `<code>${valorTexto(anterior)}</code> + <code>${literalDe(separador)}</code> + <code>${valorTexto(valor)}</code>`
            : `<code>${valorTexto(anterior)}</code> + <code>${valorTexto(valor)}</code>`;
        agregar({
          indice: i,
          tipo: 'acumulacion',
          estado: 'processed',
          acumulado: valorTexto(acumulado),
          mensaje: `➕ <b>Índice [${i}].</b> Acumulado: ${operacion} = <code>${valorTexto(acumulado)}</code>`,
        });
      });
      resultado = valorTexto(acumulado);
      mensajeFinal = `✅ <b>${nombre}</b> acumuló todo en <code>${resultado}</code>`;
    }
  } else if (familia === 'mutacion') {
    const fases = pasosDe(metodo);
    const mutacion = mutarColeccion(metodo, elementos, objetivo);
    const indiceClave = Math.max(0, elementos.length - 1);
    for (let i = 0; i < fases.length; i += 1) {
      const final = i === fases.length - 1;
      if (final) {
        vista.splice(0, vista.length, ...mutacion.elementos.map(valorTexto));
        Object.keys(estados).forEach((clave) => {
          estados[clave] = 'processed';
        });
      }
      estados[indiceClave] = final ? 'mutated' : 'evaluating';
      agregar({
        indice: indiceClave,
        tipo: 'proceso',
        estado: final ? 'mutated' : 'evaluating',
        mensaje: `• <b>Fase ${i + 1}:</b> ${fases[i]}${final ? ` <br/>🔧 Resultado: <code>${mutacion.resultado}</code>` : ''}`,
      });
    }
    resultado = mutacion.resultado;
    mensajeFinal = `🔧 <b>${nombre}</b> modificó la colección. Resultado: <code>${resultado}</code>`;
  } else if (familia === 'lectura') {
    const fases = pasosDe(metodo);
    for (let i = 0; i < fases.length; i += 1) {
      const indice = elementos.length ? Math.min(i, elementos.length - 1) : -1;
      if (indice >= 0) estados[indice] = i === fases.length - 1 ? 'processed' : 'evaluating';
      agregar({
        indice,
        tipo: 'proceso',
        estado: i === fases.length - 1 ? 'processed' : 'evaluating',
        mensaje: `📖 <b>Fase ${i + 1}:</b> ${fases[i]}`,
      });
    }
    resultado = resultadoLectura(metodo, categoria, elementos, objetivo);
    mensajeFinal = `📖 <b>${nombre}</b> devolvió <code>${resultado}</code>`;
  } else if (familia === 'iteracion') {
    const resultados = [];
    for (let i = 0; i < elementos.length; i += 1) {
      estados[i] = 'evaluating';
      const valor = elementos[i];
      resultados.push(valor);
      estados[i] = 'processed';
      agregar({
        indice: i,
        tipo: 'transformacion',
        estado: 'processed',
        mensaje: `🔄 <b>Índice [${i}].</b> Callback ejecutado con <code>${valorTexto(valor)}</code>${id === 'entries' ? ` → <code>[${i}, ${valorTexto(valor)}]</code>` : ''}`,
      });
    }
    if (id === 'foreach') {
      resultado = 'undefined';
      mensajeFinal = `🔄 <b>${nombre}</b> ejecutó el callback ${elementos.length} vez/veces y devolvió <code>undefined</code>`;
    } else if (id === 'entries') {
      resultado = `[${resultados.map((valor, i) => `[${i}, ${valorTexto(valor)}]`).join(', ')}]`;
      mensajeFinal = `🔄 <b>${nombre}</b> produjo <code>${resultado}</code>`;
    } else {
      resultado = `[${resultados.map(valorTexto).join(', ')}]`;
      mensajeFinal = `🔄 <b>${nombre}</b> produjo <code>${resultado}</code>`;
    }
  } else {
    const fases = pasosDe(metodo);
    for (let i = 0; i < fases.length; i += 1) {
      const indice = elementos.length ? Math.min(i, elementos.length - 1) : -1;
      if (indice >= 0) estados[indice] = i === fases.length - 1 ? 'success' : 'evaluating';
      agregar({
        indice,
        tipo: 'proceso',
        estado: i === fases.length - 1 ? 'success' : 'evaluating',
        mensaje: `${familia === 'estructura' ? '🧩' : '⚙️'} <b>Fase ${i + 1}:</b> ${fases[i]}`,
      });
    }
    resultado = resultadoProceso(metodo);
    mensajeFinal = `${familia === 'estructura' ? '🧩' : '✅'} <b>${nombre}</b> completó su flujo. Resultado: <code>${resultado}</code>`;
    ok = true;
  }

  return {
    familia,
    familiaEtiqueta: familiaEtiqueta(familia),
    familiaIcono: familiaIcono(familia),
    familiaDescripcion: familiaDescripcion(familia),
    nombre,
    categoria,
    parametro: parametroDe(metodo, elementos),
    necesitaOperador: necesitaOperador(metodo),
    codigo: codigoDeSimulacion(metodo, {
      familia,
      categoria,
      objetivo,
      operador,
      inicial: familia === 'reduccion' ? acumuladoInicial(metodo, elementos) : 0,
    }),
    pasos,
    resultado,
    ok,
    mensajeFinal,
    originales,
  };
};

export const planDeSimulacion = (metodo, opciones = {}) => {
  return crearPlan(metodo, opciones);
};

/* ---------------- Compatibilidad con los componentes existentes ---------------- */

export const etiquetaObjetivo = (categoria, metodo) => {
  if (metodo) {
    const familia = familiaDe(metodo);
    if (familia === 'busqueda' || familia === 'transformacion' || familia === 'lectura') {
      return primerArgumento(metodo);
    }
    if (familia === 'reduccion') return 'Separador';
    if (familia === 'mutacion') return 'Valor';
  }
  return {
    array: 'Buscar',
    texto: 'Buscar',
    numero: 'Valor',
    fecha: 'Fecha',
    mapa: 'Clave',
    regexp: 'Patrón',
    json: 'Dato JSON',
    objeto: 'Propiedad',
    intl: 'Valor',
    dom: 'Selector',
    evento: 'Evento',
    temporizador: 'Retardo',
    promesa: 'Estado',
    storage: 'Clave',
    estructura: 'Entrada',
    proceso: 'Argumento',
    general: 'Objetivo',
  }[categoria] ?? 'Objetivo';
};

export const resultadoDe = (metodo, categoria, elementos, objetivo, encontrado = -1) => {
  const familia = familiaDe(metodo);
  const id = idDe(metodo);
  if (familia === 'busqueda') {
    return resultadoBusqueda(metodo, elementos, objetivo, encontrado, '===');
  }
  if (familia === 'transformacion') {
    const transformados = elementos
      .filter((valor) => id !== 'filter' || comparar(valor, objetivo, '==='))
      .map((valor, i) => transformarValor(metodo, valor, i, objetivo));
    return resultadoTransformacion(metodo, categoria, transformados, objetivo);
  }
  if (familia === 'reduccion') {
    const id = idDe(metodo);
    const separador = objetivo || ', ';
    const inverso = /reduceright/.test(id);
    const orden = elementos.map((_, i) => i);
    if (inverso) orden.reverse();
    let acumulado = acumuladoInicial(metodo, elementos);
    orden.forEach((indice, posicion) => {
      acumulado = acumular(acumulado, elementos[indice], id, {
        separador,
        primero: posicion === 0,
      });
    });
    return valorTexto(acumulado);
  }
  if (familia === 'mutacion') return mutarColeccion(metodo, elementos, objetivo).resultado;
  if (familia === 'lectura') return resultadoLectura(metodo, categoria, elementos, objetivo);
  if (familia === 'iteracion') return id === 'foreach' ? 'undefined' : `[${elementos.map(valorTexto).join(', ')}]`;
  return resultadoProceso(metodo);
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

  if (categoria === 'set') {
    if (!declarada(codigo, 'set')) lineas.push('const set = new Set(datos);');
  }

  if (categoria === 'json') {
    if (!declarada(codigo, 'textoJSON')) lineas.push(`const textoJSON = ${JSON.stringify(json)};`);
    if (!declarada(codigo, 'valor')) lineas.push(`const valor = ${json};`);
  }

  if (categoria === 'objeto') {
    if (!declarada(codigo, 'objeto')) lineas.push(`const objeto = ${json};`);
  }

  if (categoria === 'dom') {
    if (!declarada(codigo, 'nodos')) lineas.push('const nodos = datos;');
  }

  if (!declarada(codigo, 'array')) lineas.push('const array = datos;');

  return `${lineas.join('\n')}\n`;
};
