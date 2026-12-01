import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (p) => server.ssrLoadModule(p)

const { JS_APUNTES } = await load('/src/data/jsApuntes.js')
const { METODOS_DOCS } = await load('/src/data/metodosDocs.js')
const { METODOS_FECHAS_DOCS } = await load('/src/data/metodosFechas.js')
const {
  categoriaVisual, codigoInicial, elementosIniciales, nombreCorto, pasosDe,
} = await load('/src/components/ApunteLab/simuladorApunte.js')

const docs = { ...METODOS_DOCS, ...METODOS_FECHAS_DOCS, ...JS_APUNTES }
const porCat = new Map()
for (const [id, m] of Object.entries(docs)) {
  if (!m || typeof m !== 'object' || m.curso === 'cinematica') continue
  const c = m.categoria ?? '(sin)'
  if (!porCat.has(c)) porCat.set(c, [])
  if (porCat.get(c).length < 2) porCat.get(c).push(id)
}

for (const [cat, ids] of porCat) {
  console.log(`\n### ${cat}`)
  for (const id of ids) {
    const m = docs[id]
    const categoria = categoriaVisual(m)
    const codigo = codigoInicial(m)
    const elementos = elementosIniciales(m, categoria, codigo)
    console.log(`- ${id} | ${nombreCorto(m)} | cat=${categoria} | elems=${JSON.stringify(elementos).slice(0, 120)}`)
    console.log(`  code: ${JSON.stringify(codigo.split('\n')[0]).slice(0, 140)}`)
  }
}
await server.close()
