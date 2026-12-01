import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (p) => server.ssrLoadModule(p)

const { JS_APUNTES } = await load('/src/data/jsApuntes.js')
const { METODOS_DOCS } = await load('/src/data/metodosDocs.js')
const { METODOS_FECHAS_DOCS } = await load('/src/data/metodosFechas.js')

const docs = { ...METODOS_DOCS, ...METODOS_FECHAS_DOCS, ...JS_APUNTES }
const porCat = new Map()
let total = 0
for (const [id, m] of Object.entries(docs)) {
  if (!m || typeof m !== 'object' || m.curso === 'cinematica') continue
  total += 1
  const c = m.categoria ?? '(sin)'
  if (!porCat.has(c)) porCat.set(c, [])
  porCat.get(c).push({ id, firma: m.firma, simulador: m.simulador })
}

console.log('TOTAL', total, 'CATEGORIAS', porCat.size)
for (const [cat, list] of [...porCat.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`\n### ${cat} (${list.length})`)
  console.log(list.map((x) => `${x.id}${x.firma ? ` [${x.firma}]` : ''}${x.simulador ? ` {sim:${x.simulador}}` : ''}`).join('\n'))
}
await server.close()
