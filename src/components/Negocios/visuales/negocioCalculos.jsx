/* Cálculos y utilidades puras de los visuales de Negocios.
   Sin React ni DOM: se pueden probar con Node. */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export const limpiar = (t = '') =>
  String(t)
    .replace(/\*\*/g, '')
    .replace(/^\s*\d\uFE0F?\u20E3\s*/, '')
    .replace(/^\s*\d+[.)]\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()

export const normalizar = (t = '') =>
  String(t)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/* Los apuntes guardan bloques de código y marcadores de diagrama
   mezclados con el texto: no son "ideas" para mapas ni tarjetas. */
export const esBloque = (t) =>
  typeof t !== 'string' || t.startsWith('```') || t.startsWith('«diagrama:')

export const recortar = (t, n = 56) => {
  if (t.length <= n) return t
  const corte = t.slice(0, n - 1)
  const i = corte.lastIndexOf(' ')
  return (i > n * 0.6 ? corte.slice(0, i) : corte) + '…'
}

/* Parte un texto en líneas de ancho máximo (para SVG, que no ajusta solo). */
export function envolver(texto, ancho = 24, maxLineas = 2) {
  const palabras = limpiar(texto).split(' ').filter(Boolean)
  const lineas = []
  let actual = ''
  for (const p of palabras) {
    if (!actual) actual = p
    else if ((actual + ' ' + p).length <= ancho) actual += ' ' + p
    else {
      lineas.push(actual)
      actual = p
    }
  }
  if (actual) lineas.push(actual)
  if (lineas.length > maxLineas) {
    const resto = lineas.slice(0, maxLineas)
    resto[maxLineas - 1] = recortar(lineas.slice(maxLineas - 1).join(' '), ancho)
    return resto
  }
  return lineas
}

export const fmt = (n, d = 0) =>
  Number.isFinite(n)
    ? n.toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d })
    : '—'

/* ------------------------------ Proceso ------------------------------ */
export function resultadoCiclo(esfuerzos, retro) {
  const s = esfuerzos.map((x) => clamp(x / 6, 0, 1))
  const base = Math.pow(s.reduce((a, b) => a * b, 1), 1 / 4) * 100
  const rondas = [1, 2, 3, 4].map((r) =>
    clamp(base * (retro ? 1 + 0.18 * (r - 1) : 1), 0, 100),
  )
  return { base, rondas }
}

/* ---------------------------- Sociotécnica --------------------------- */
export function sociotecnico(tecnica, social, conjunto) {
  const rendimiento = clamp(Math.sqrt(tecnica * social) * (conjunto ? 1.15 : 1), 0, 100)
  const resistencia = clamp((tecnica - social) * (conjunto ? 0.5 : 1), 0, 100)
  let cuadrante = 'rezago'
  if (tecnica >= 50 && social >= 50) cuadrante = 'optimo'
  else if (tecnica >= 50) cuadrante = 'tecnocratico'
  else if (social >= 50) cuadrante = 'artesanal'
  return { rendimiento, resistencia, cuadrante }
}

/* -------------------------------- KPI -------------------------------- */
export function semaforo(valor, meta, menorEsMejor = false) {
  const ratio = menorEsMejor
    ? valor > 0 ? meta / valor : 1
    : meta > 0 ? valor / meta : 1
  return { ratio, tono: ratio >= 1 ? 'good' : ratio >= 0.8 ? 'warn' : 'risk' }
}

/* -------------------------------- OKR -------------------------------- */
export function progresoKR(inicio, meta, actual) {
  if (meta === inicio) return actual >= meta ? 1 : 0
  return clamp((actual - inicio) / (meta - inicio), 0, 1)
}
export const tonoOKR = (s) => (s >= 0.7 ? 'good' : s >= 0.4 ? 'warn' : 'risk')

/* -------------------------------- SMART ------------------------------ */
const RE_TIEMPO =
  /\b(20\d\d|enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre|trimestre|semestre|semanas?|mes(es)?|d[ií]as|a[nñ]o|q[1-4])\b/i
export function evaluarSmart(texto, { alcanzable = false, relevante = false } = {}) {
  const t = String(texto).trim()
  const palabras = t.split(/\s+/).filter(Boolean)
  const verbo = /^(\p{L}+(ar|er|ir))\b/iu.test(normalizar(palabras[0] ?? ''))
  const criterios = [
    { k: 'S', nombre: 'Específico', ok: palabras.length >= 6 && verbo, pista: 'Empieza con un verbo en infinitivo y di qué, quién y dónde.' },
    { k: 'M', nombre: 'Medible', ok: /\d/.test(t), pista: 'Agrega una cifra: cantidad, porcentaje o monto.' },
    { k: 'A', nombre: 'Alcanzable', ok: alcanzable, pista: 'Confirma que hay recursos y que la meta es retadora pero posible.' },
    { k: 'R', nombre: 'Relevante', ok: relevante, pista: 'Conéctalo con una prioridad real del negocio.' },
    { k: 'T', nombre: 'Temporal', ok: RE_TIEMPO.test(t), pista: 'Pon una fecha límite o un plazo (mes, trimestre, año).' },
  ]
  return { criterios, puntaje: criterios.filter((c) => c.ok).length }
}

/* ------------------------- Matriz de decisión ------------------------ */
export function puntuar(pesos, matriz) {
  const total = pesos.reduce((a, b) => a + b, 0) || 1
  return matriz.map((fila) => fila.reduce((a, v, i) => a + v * pesos[i], 0) / total)
}
export const ganador = (puntajes) => puntajes.indexOf(Math.max(...puntajes))
export function sensibilidad(pesos, matriz) {
  const base = ganador(puntuar(pesos, matriz))
  return pesos.map((_, i) => {
    const nuevos = pesos.map((p, j) => (j === i ? p * 2 : p))
    const g = ganador(puntuar(nuevos, matriz))
    return { criterio: i, cambia: g !== base, ganador: g }
  })
}

/* -------------------------------- VRIO ------------------------------- */
export function vrio({ valioso, raro, dificil, organizado }) {
  if (!valioso)
    return { clave: 'desventaja', tono: 'risk', titulo: 'Desventaja competitiva', texto: 'Si el recurso no aporta valor, cuesta dinero y no ayuda a competir.' }
  if (!raro)
    return { clave: 'paridad', tono: 'warn', titulo: 'Paridad competitiva', texto: 'Es valioso pero común: te mantiene en el juego, no te distingue.' }
  if (!dificil)
    return { clave: 'temporal', tono: 'warn', titulo: 'Ventaja competitiva temporal', texto: 'Es valioso y raro, pero imitable: la ventaja dura hasta que te copien.' }
  if (!organizado)
    return { clave: 'sin-explotar', tono: 'info', titulo: 'Ventaja sin explotar', texto: 'El recurso es excelente, pero la organización no está lista para aprovecharlo.' }
  return { clave: 'sostenida', tono: 'good', titulo: 'Ventaja competitiva sostenida', texto: 'Valioso, raro, difícil de imitar y bien explotado: genera retornos superiores duraderos.' }
}

/* -------------------------------- BCG -------------------------------- */
export function cuadranteBCG(cuota, crecimiento, umbralCuota = 1, umbralCrec = 10) {
  const alta = cuota >= umbralCuota
  const crece = crecimiento >= umbralCrec
  if (alta && crece) return 'estrella'
  if (alta) return 'vaca'
  if (crece) return 'interrogante'
  return 'perro'
}

/* ------------------------------- Porter ------------------------------ */
export const atractivoSector = (fuerzas) => {
  const prom = fuerzas.reduce((a, b) => a + b, 0) / fuerzas.length
  return { prom, atractivo: clamp(100 - ((prom - 1) / 4) * 100, 0, 100) }
}

/* ------------------------------- PESTEL ------------------------------ */
export const prioridadFactor = (impacto, probabilidad) => impacto * probabilidad

/* -------------------- Flujo de valor (VA / NNVA / NVA) --------------- */
export function resumenFlujo(pasos, sinNVA = false) {
  const activos = sinNVA ? pasos.filter((p) => p.tipo !== 'NVA') : pasos
  const suma = (t) => activos.filter((p) => p.tipo === t).reduce((a, p) => a + (+p.min || 0), 0)
  const va = suma('VA')
  const nnva = suma('NNVA')
  const nva = suma('NVA')
  const total = va + nnva + nva
  return { va, nnva, nva, total, pce: total ? va / total : 0 }
}

/* --------------------- Teoría de restricciones (TOC) ----------------- */
export function restriccion(capacidades) {
  const rendimiento = Math.min(...capacidades)
  return { rendimiento, indice: capacidades.indexOf(rendimiento) }
}
export function acumulado(capacidades, horas) {
  return capacidades.map((c, i) => {
    if (i === 0) return 0
    const entra = Math.min(...capacidades.slice(0, i))
    return Math.max(0, entra - c) * horas
  })
}

/* -------------------------------- Kanban ----------------------------- */
export function simularKanban({
  limites = [Infinity, Infinity, Infinity],
  capacidades = [3, 1, 2],
  entrada = 3,
  ticks = 24,
} = {}) {
  const col = [0, 0, 0]
  let hecho = 0
  const historial = []
  for (let t = 0; t < ticks; t++) {
    const sale = Math.min(col[2], capacidades[2])
    col[2] -= sale
    hecho += sale
    for (let i = 1; i >= 0; i--) {
      const hueco = Math.max(0, limites[i + 1] - col[i + 1])
      const mueve = Math.min(col[i], capacidades[i], hueco)
      col[i] -= mueve
      col[i + 1] += mueve
    }
    col[0] += Math.max(0, Math.min(entrada, limites[0] - col[0]))
    historial.push({ col: [...col], wip: col[0] + col[1] + col[2], hecho })
  }
  const wipMedio = historial.reduce((a, h) => a + h.wip, 0) / ticks
  const rendimiento = hecho / ticks
  return { historial, wipMedio, rendimiento, leadTime: rendimiento ? wipMedio / rendimiento : Infinity }
}

/* ------------------------- Inventario (EOQ / JIT) -------------------- */
export const eoq = (D, S, H) => (D > 0 && S >= 0 && H > 0 ? Math.sqrt((2 * D * S) / H) : 0)
export const costoInventario = (D, S, H, Q) => (Q > 0 ? (D / Q) * S + (Q / 2) * H : Infinity)

/* ------------------------------ Liderazgo ---------------------------- */
export const METRICAS_LIDERAZGO = ['Motivación', 'Productividad', 'Innovación', 'Retención']
/* Valores ilustrativos (modelo didáctico), no datos de investigación. */
export const MATRIZ_LIDERAZGO = {
  transaccional: { novato: [55, 75, 30, 50], competente: [50, 70, 35, 45], experto: [35, 60, 25, 35] },
  transformacional: { novato: [65, 60, 60, 65], competente: [80, 75, 80, 75], experto: [85, 80, 90, 80] },
  servicial: { novato: [75, 55, 50, 80], competente: [80, 70, 65, 85], experto: [78, 72, 70, 82] },
}
export const mejorEstilo = (madurez) => {
  let mejor = null
  let max = -1
  for (const [estilo, m] of Object.entries(MATRIZ_LIDERAZGO)) {
    const suma = m[madurez].reduce((a, b) => a + b, 0)
    if (suma > max) { max = suma; mejor = estilo }
  }
  return mejor
}

/* --------------------------- Estudio activo -------------------------- */
export const INTERVALOS_DIAS = [0, 1, 3, 7, 14]
export function repasar(estado, acierto, hoy = Date.now()) {
  const caja = acierto === 'si' ? Math.min(5, (estado?.caja ?? 1) + 1) : acierto === 'dude' ? (estado?.caja ?? 1) : 1
  const dias = INTERVALOS_DIAS[caja - 1] ?? 14
  return { caja, vence: hoy + dias * 86400000 }
}

export function cobertura(respuesta, terminos) {
  const r = normalizar(respuesta)
  const raiz = (w) => normalizar(w).slice(0, Math.max(4, Math.min(7, w.length - 2)))
  const vistos = []
  const faltan = []
  for (const t of terminos) {
    const palabras = normalizar(t).split(/\s+/).filter((w) => w.length > 3)
    const claves = palabras.length ? palabras : [normalizar(t)]
    const ok = claves.some((w) => r.includes(raiz(w)))
    ;(ok ? vistos : faltan).push(t)
  }
  return { vistos, faltan }
}
