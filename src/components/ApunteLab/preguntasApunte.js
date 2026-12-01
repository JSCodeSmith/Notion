/* Prepara el banco de preguntas para el Quiz de repaso activo.
   Añade pistas y explicaciones cuando el apunte no las trae.
   Garantiza siempre 11 preguntas con opciones A/B/C/D distintas. */
const MINIMO_PREGUNTAS = 11

const escaparHtml = (texto) =>
  String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const textoDe = (item) => {
  if (item == null) return ''
  if (typeof item === 'string') return item
  if (typeof item === 'object') return item.texto ?? item.descripcion ?? ''
  return String(item)
}

const limpiarTexto = (item) =>
  textoDe(item)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const listaTexto = (valor) => {
  if (Array.isArray(valor)) return valor.map(limpiarTexto).filter(Boolean)
  const texto = limpiarTexto(valor)
  return texto ? [texto] : []
}

const abreviar = (texto) =>
  texto.length > 150 ? `${texto.slice(0, 149).trimEnd()}…` : texto

const mezclar = (lista, semilla) => {
  const copia = [...lista]
  let estado = semilla || 1
  for (let i = copia.length - 1; i > 0; i -= 1) {
    estado = (estado * 1103515245 + 12345) % 2147483648
    const j = estado % (i + 1)
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

const semillaDe = (texto) => {
  let h = 0
  for (let i = 0; i < texto.length; i += 1) {
    h = (h * 31 + texto.charCodeAt(i)) % 1000003
  }
  return h || 1
}

/* Construye 4 opciones únicas y devuelve el índice de la correcta. */
const opcionesConCorrecta = (correcta, distractores = [], semilla = 1) => {
  const correctaTexto = abreviar(String(correcta ?? '').trim())
  const vistos = new Set()
  const opciones = []

  const agregar = (valor) => {
    const texto = abreviar(String(valor ?? '').trim())
    if (!texto || vistos.has(texto)) return
    vistos.add(texto)
    opciones.push(texto)
  }

  agregar(correctaTexto)
  distractores.forEach(agregar)
  ;['Ninguna de las anteriores', 'Depende del navegador', 'Solo en modo estricto', 'No aplica'].forEach(
    agregar,
  )

  const cuatro = opciones.slice(0, 4)
  const mezcladas = mezclar(cuatro, semilla)
  return {
    opciones: mezcladas,
    correcta: mezcladas.indexOf(correctaTexto),
  }
}

const categoriaDe = (metodo) => {
  if (metodo.categoria) return metodo.categoria
  const id = String(metodo.id ?? '')
  if (/^string-/.test(id)) return 'Strings'
  if (/^number-|^math-/.test(id)) return 'Números'
  if (/^date-/.test(id)) return 'Fechas'
  if (/^json-/.test(id)) return 'JSON'
  if (/^reg-|^regexp-/.test(id)) return 'RegExp'
  if (/^map-|^set-/.test(id)) return 'Map/Set'
  if (/^intl-/.test(id)) return 'Intl'
  if (/^dom-/.test(id)) return 'DOM'
  if (/^event-/.test(id)) return 'Eventos'
  if (/^promise-|^async-/.test(id)) return 'Promesas'
  if (/^storage-/.test(id)) return 'Web Storage'
  return 'JavaScript'
}

const normalizarPregunta = (pregunta, metodo, indice) => {
  const originales = Array.isArray(pregunta.opciones) ? pregunta.opciones : []
  const correctaTexto = String(
    originales[pregunta.correcta] ?? originales[0] ?? '',
  ).trim()
  const vistos = new Set()
  const opciones = []

  const agregar = (valor) => {
    const texto = abreviar(String(valor ?? '').trim())
    if (!texto || vistos.has(texto)) return
    vistos.add(texto)
    opciones.push(texto)
  }

  agregar(correctaTexto)
  originales.forEach(agregar)
  ;['Ninguna de las anteriores', 'Depende del navegador', 'Solo en modo estricto', 'No aplica'].forEach(
    agregar,
  )

  const cuatro = opciones.slice(0, 4)
  const mezcladas = mezclar(
    cuatro,
    semillaDe(`${metodo.id ?? 'apunte'}-base-${indice}-${pregunta.pregunta ?? ''}`),
  )

  return {
    ...pregunta,
    opciones: mezcladas,
    correcta: mezcladas.indexOf(correctaTexto),
    pista:
      pregunta.pista ??
      `Repasa «¿Qué es?» y «¿Cómo funciona?» de ${metodo.titulo ?? 'este apunte'}.`,
    explicacionOk:
      pregunta.explicacionOk ??
      `<p>✅ Correcto: <strong>${escaparHtml(correctaTexto)}</strong>.</p>`,
    explicacionFail:
      pregunta.explicacionFail ??
      `<p>❌ La respuesta correcta es <strong>${escaparHtml(correctaTexto)}</strong>. Vuelve al apunte y contrasta la idea antes de reintentar.</p>`,
  }
}

const preguntasGeneradas = (metodo) => {
  const titulo = metodo.titulo ?? metodo.id ?? 'este concepto'
  const pasos = listaTexto(metodo.comoFunciona)
  const errores = listaTexto(metodo.errores)
  const casos = listaTexto(metodo.casos)
  const definicion = listaTexto(metodo.definicion)
  const queEs = listaTexto(metodo.queEs)
  const paraQueSirve = listaTexto(metodo.paraQueSirve)
  const relacion = listaTexto(metodo.relacion)
  const nota = limpiarTexto(metodo.nota)
  const analogia = limpiarTexto(metodo.analogia)
  const firma = limpiarTexto(metodo.firma)
  const icono = limpiarTexto(metodo.icon)
  const fuente = limpiarTexto(metodo.fuente)
  const categoria = categoriaDe(metodo)
  const lista = []
  const vistos = new Set()

  const crear = (pregunta, correcta, distractores, pista) => {
    if (vistos.has(pregunta)) return
    if (!String(correcta ?? '').trim()) return
    const { opciones, correcta: indice } = opcionesConCorrecta(
      correcta,
      distractores,
      semillaDe(`${metodo.id ?? 'apunte'}-${pregunta}`),
    )
    if (opciones.length < 4 || indice < 0) return
    vistos.add(pregunta)
    lista.push({
      id: `generada-${metodo.id ?? 'apunte'}-${lista.length + 1}`,
      pregunta,
      opciones,
      correcta: indice,
      pista:
        pista ??
        `Vuelve a «¿Cómo funciona?» y al diagrama de ${escaparHtml(titulo)} antes de responder.`,
      explicacionOk: `<p>✅ Correcto: <strong>${escaparHtml(correcta)}</strong>.</p>`,
      explicacionFail: `<p>❌ La respuesta correcta es <strong>${escaparHtml(correcta)}</strong>. Contrástalo con el diagrama y la sintaxis del apunte.</p>`,
    })
  }

  if (pasos.length >= 2) {
    crear(
      `¿Cuál es el <strong>primer paso</strong> del funcionamiento de <code>${escaparHtml(titulo)}</code>?`,
      pasos[0],
      pasos.slice(1),
      'El primer paso es el que aparece arriba del todo en el diagrama de flujo.',
    )
  }

  if (errores.length >= 1) {
    crear(
      `¿Cuál de estas afirmaciones describe un <strong>error común</strong> al usar <code>${escaparHtml(titulo)}</code>?`,
      errores[0],
      [...casos.slice(0, 3), ...errores.slice(1, 3)],
      'Un error común es una práctica que rompe el método o produce un resultado inesperado.',
    )
  }

  if (pasos.length >= 2) {
    crear(
      `¿Cuál es el <strong>último paso</strong> que muestra el flujo de <code>${escaparHtml(titulo)}</code>?`,
      pasos[pasos.length - 1],
      [pasos[0], ...pasos.slice(1, -1)],
      'Recorre el diagrama hasta el nodo final, justo antes del retorno.',
    )
  }

  if (pasos.length >= 1) {
    crear(
      `¿Cuántos pasos tiene el diagrama de <code>${escaparHtml(titulo)}</code> en este apunte?`,
      String(pasos.length),
      [String(pasos.length + 1), String(pasos.length + 2), String(pasos.length + 3)],
      'Cuenta los nodos numerados de la sección «¿Cómo funciona?».',
    )
  }

  crear(
    `¿A qué categoría pertenece <code>${escaparHtml(titulo)}</code>?`,
    categoria,
    ['Arrays', 'Strings', 'Números', 'DOM y Eventos', 'Promesas', 'Red'].filter(
      (item) => item !== categoria,
    ),
    'Mira la pestaña o el grupo desde el que abriste este apunte.',
  )

  crear(
    `¿<code>${escaparHtml(titulo)}</code> está marcado como obsoleto en este apunte?`,
    metodo.obsoleto ? 'Sí, está obsoleto' : 'No, es una API vigente',
    [
      metodo.obsoleto ? 'No, es una API vigente' : 'Sí, está obsoleto',
      'Solo en navegadores antiguos',
      'Solo en Node.js',
    ],
    'Revisa el aviso amarillo de la parte superior de la ficha.',
  )

  crear(
    `¿Esta ficha de <code>${escaparHtml(titulo)}</code> incluye un simulador interactivo propio?`,
    metodo.simulador
      ? 'Sí, declara un simulador propio'
      : 'No, usa el simulador genérico de pasos',
    [
      metodo.simulador
        ? 'No, usa el simulador genérico de pasos'
        : 'Sí, declara un simulador propio',
      'Solo si el navegador lo permite',
      'Solo en la versión móvil',
    ],
    'Busca la sección del simulador después de la sintaxis.',
  )

  crear(
    `¿Cuál es el nombre exacto de la API de este apunte?`,
    titulo,
    [
      metodo.id,
      String(metodo.firma ?? '').split('(')[0],
      'Array.prototype.find()',
      'document.querySelector()',
    ],
    'El nombre aparece en el título grande y en la firma del apunte.',
  )

  crear(
    `¿La ficha de <code>${escaparHtml(titulo)}</code> incluye ejemplos de código?`,
    metodo.ejemplos?.length ? 'Sí, incluye ejemplos' : 'No, no incluye ejemplos',
    [
      metodo.ejemplos?.length ? 'No, no incluye ejemplos' : 'Sí, incluye ejemplos',
      'Solo incluye pseudocódigo',
      'Solo en la documentación externa',
    ],
    'Los ejemplos aparecen en la sección «💡 Ejemplos».',
  )

  crear(
    `¿Cuál es el <strong>identificador interno</strong> de este apunte?`,
    String(metodo.id ?? 'sin-id'),
    [titulo, firma || 'sin-firma', 'find', 'document-queryselector'],
    'Aparece en la URL y en la clave interna de la ficha.',
  )

  crear(
    `¿Cuál es el <strong>título exacto</strong> que se muestra en la cabecera de esta ficha?`,
    titulo,
    [String(metodo.id ?? 'sin-id'), 'Array.prototype.find()', 'document.querySelector()'],
    'Es el texto grande de la parte superior del apunte.',
  )

  crear(
    `¿En qué sección se explica el <strong>flujo paso a paso</strong> de <code>${escaparHtml(titulo)}</code>?`,
    'En «¿Cómo funciona?», junto al diagrama interactivo',
    [
      'Solo en el quiz final',
      'En la fuente externa, no en el apunte',
      'Únicamente en los errores comunes',
    ],
    'Busca el diagrama numerado que aparece antes de la sintaxis.',
  )

  crear(
    `¿Qué conviene revisar <strong>antes de responder el quiz</strong> de <code>${escaparHtml(titulo)}</code>?`,
    'El diagrama, la sintaxis y los ejemplos del apunte',
    [
      'Solo la puntuación del quiz anterior',
      'Nada: el quiz se responde al azar',
      'Únicamente la fuente externa',
    ],
    'El quiz evalúa lo que explican las secciones anteriores de la ficha.',
  )

  crear(
    `¿Sobre qué trata principalmente esta ficha de <code>${escaparHtml(titulo)}</code>?`,
    `Sobre ${titulo}`,
    [categoria, 'Sobre CSS y maquetación', 'Sobre bases de datos SQL'],
    'El título y la definición resumen el tema central.',
  )

  crear(
    `¿<code>${escaparHtml(titulo)}</code> pertenece al ecosistema de JavaScript?`,
    'Sí, es un concepto de JavaScript',
    ['No, es HTML', 'No, es CSS', 'No, es SQL'],
    'Este apunte forma parte de la ruta de JavaScript.',
  )

  crear(
    `¿Qué tipo de contenido ofrece esta ficha de <code>${escaparHtml(titulo)}</code>?`,
    'Definición, cómo funciona, ejemplos y quiz de repaso',
    [
      'Solo un enlace externo',
      'Solo una lista de errores sin explicación',
      'Solo el código fuente completo de una librería',
    ],
    'Recorre la ficha de arriba abajo para reconocer sus secciones.',
  )

  crear(
    `¿Dónde se encuentra el <strong>quiz de repaso activo</strong>?`,
    'Al final de la ficha',
    ['Antes de la definición', 'Dentro de la fuente externa', 'En la primera tarjeta'],
    'El quiz cierra el apunte después de los ejemplos y la relación con otros conceptos.',
  )

  crear(
    `¿En qué sección aparece el <strong>código de ejemplo</strong> de <code>${escaparHtml(titulo)}</code>?`,
    'En «💡 Ejemplos» y en el simulador',
    ['Solo en la fuente externa', 'Únicamente en el quiz', 'En la analogía final'],
    'Busca los bloques de código con el botón de copiar.',
  )

  if (casos.length >= 1) {
    crear(
      `¿Cuál de estas opciones es un <strong>caso de uso</strong> de <code>${escaparHtml(titulo)}</code>?`,
      casos[0],
      errores.slice(0, 3),
      'Un caso de uso describe una situación real donde el método aporta valor.',
    )
  }

  if (definicion.length >= 1) {
    crear(
      `¿Cuál de estas afirmaciones corresponde a la <strong>definición</strong> de <code>${escaparHtml(titulo)}</code>?`,
      definicion[0],
      [...queEs.slice(0, 2), ...paraQueSirve.slice(0, 2), ...casos.slice(0, 2)],
      'La definición es la primera tarjeta de la ficha.',
    )
  }

  if (firma) {
    crear(
      `¿Cuál es la <strong>firma</strong> de <code>${escaparHtml(titulo)}</code>?`,
      firma,
      ['Array.prototype.find(callback)', 'document.querySelector(selector)', 'new Promise(executor)'],
      'La firma aparece en la sección de sintaxis / estructura.',
    )
  }

  if (icono) {
    crear(
      `¿Qué icono representa a <code>${escaparHtml(titulo)}</code> en este apunte?`,
      icono,
      ['🧪', '⚙️', '📦', '🔍'],
      'El icono acompaña al título del apunte.',
    )
  }

  if (fuente) {
    crear(
      `¿Qué fuente documental se cita al final de esta ficha?`,
      fuente,
      ['Wikipedia', 'Stack Overflow', 'Un blog sin autor'],
      'Revisa la línea «📚 Fuente» al final del apunte.',
    )
  }

  if (relacion.length >= 1) {
    crear(
      `¿Con qué otro concepto se relaciona directamente <code>${escaparHtml(titulo)}</code>?`,
      relacion[0],
      [...errores.slice(0, 2), ...casos.slice(0, 2)],
      'La sección «Relación con otros conceptos» enumera las conexiones.',
    )
  }

  if (nota) {
    crear(
      `¿Qué <strong>nota importante</strong> destaca el apunte sobre <code>${escaparHtml(titulo)}</code>?`,
      nota,
      [...definicion.slice(0, 2), ...errores.slice(0, 2)],
      'La nota aparece resaltada junto a la sintaxis.',
    )
  }

  if (analogia) {
    crear(
      `¿Qué <strong>analogía</strong> usa el apunte para explicar <code>${escaparHtml(titulo)}</code>?`,
      analogia,
      [...definicion.slice(0, 2), ...paraQueSirve.slice(0, 2)],
      'La analogía es la última tarjeta explicativa antes del quiz.',
    )
  }

  if (queEs.length >= 1) {
    crear(
      `¿Cuál de estas afirmaciones responde a <strong>«¿Qué es?»</strong> <code>${escaparHtml(titulo)}</code>?`,
      queEs[0],
      [...definicion.slice(0, 2), ...casos.slice(0, 2)],
      'La tarjeta «¿Qué es?» aparece junto a la definición.',
    )
  }

  if (paraQueSirve.length >= 1) {
    crear(
      `¿Para qué sirve <code>${escaparHtml(titulo)}</code> según este apunte?`,
      paraQueSirve[0],
      [...queEs.slice(0, 2), ...errores.slice(0, 2)],
      'La tarjeta «¿Para qué sirve?» enumera sus usos principales.',
    )
  }

  return lista
}

export const preguntasRepaso = (metodo) => {
  const base = (metodo.quiz ?? []).map((pregunta, indice) =>
    normalizarPregunta(pregunta, metodo, indice)
  )

  const vistos = new Set()
  const unicas = base.filter((pregunta) => {
    if (!pregunta.pregunta || vistos.has(pregunta.pregunta)) return false
    vistos.add(pregunta.pregunta)
    return true
  })

  if (unicas.length >= MINIMO_PREGUNTAS) return unicas.slice(0, MINIMO_PREGUNTAS)

  const generadas = preguntasGeneradas(metodo).filter((pregunta) => {
    if (vistos.has(pregunta.pregunta)) return false
    vistos.add(pregunta.pregunta)
    return true
  })

  return [...unicas, ...generadas].slice(0, MINIMO_PREGUNTAS)
}
