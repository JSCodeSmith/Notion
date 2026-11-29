import { useEffect, useMemo, useState } from 'react'
import * as C from './negocioCalculos'
import './Visuales.css'

const { fmt, clamp } = C

/* Guarda el trabajo del estudiante en el navegador (localStorage). */
function useLocal(clave, inicial) {
  const [valor, setValor] = useState(() => {
    try {
      const crudo = localStorage.getItem(clave)
      return crudo ? JSON.parse(crudo) : inicial
    } catch {
      return inicial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor))
    } catch {
      /* sin almacenamiento: el simulador sigue funcionando en memoria */
    }
  }, [clave, valor])
  return [valor, setValor]
}

/* ------------------------------ Piezas comunes --------------------------- */
const Panel = ({ titulo, desc, pie, children }) => (
  <section className="nsim">
    <header className="nsim__head">
      <span className="nsim__kicker">🎛️ Simulador</span>
      <h4>{titulo}</h4>
      {desc && <p>{desc}</p>}
    </header>
    {children}
    {pie && <p className="nsim__pie">💡 {pie}</p>}
  </section>
)

const Slider = ({ label, value, onChange, min = 0, max = 100, step = 1, f = (v) => v, hint }) => (
  <label className="nsim-slider">
    <span className="nsim-slider__top"><span>{label}</span><b>{f(value)}</b></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    {hint && <small>{hint}</small>}
  </label>
)

const Barra = ({ valor, max = 100, tono = 'info', etiqueta, derecha }) => (
  <div className="nsim-bar">
    {etiqueta && <span className="nsim-bar__l">{etiqueta}</span>}
    <span className="nsim-bar__track">
      <span className={`is-${tono}`} style={{ width: `${clamp((valor / max) * 100, 0, 100)}%` }} />
    </span>
    <b className="nsim-bar__v">{derecha ?? fmt(valor)}</b>
  </div>
)

const Veredicto = ({ tono = 'info', titulo, children }) => (
  <div className={`nsim-veredicto is-${tono}`} role="status">
    <strong>{titulo}</strong>
    {children && <p>{children}</p>}
  </div>
)

const Interruptor = ({ checked, onChange, children }) => (
  <label className="nsim-check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>{children}</span>
  </label>
)

const Chips = ({ opciones, valor, onChange }) => (
  <div className="nv-seg" role="group">
    {opciones.map(([k, texto]) => (
      <button key={k} type="button" className={valor === k ? 'is-on' : ''} onClick={() => onChange(k)}>{texto}</button>
    ))}
  </div>
)

/* ------------------------------- 1 · Proceso ----------------------------- */
const ETAPAS = [
  { icon: '🧭', n: 'Planeación', falla: 'Sin planeación se actúa sin rumbo: objetivos difusos y recursos mal dimensionados.' },
  { icon: '🏗️', n: 'Organización', falla: 'Sin organización hay roles difusos, trabajo duplicado y nadie responde por nada.' },
  { icon: '🎯', n: 'Dirección', falla: 'Sin dirección el plan se queda en papel: equipo desmotivado y órdenes sin liderazgo.' },
  { icon: '📏', n: 'Control', falla: 'Sin control no sabes si te desvías ni aprendes para la siguiente ronda.' },
]
function SimProceso() {
  const [esf, setEsf] = useState([6, 6, 6, 6])
  const [retro, setRetro] = useState(true)
  const r = useMemo(() => C.resultadoCiclo(esf, retro), [esf, retro])
  const fin = r.rondas[3]
  const tono = fin >= 75 ? 'good' : fin >= 45 ? 'warn' : 'risk'
  return (
    <Panel
      titulo="¿Qué pasa si descuidas una etapa?"
      desc="Reparte esfuerzo entre las cuatro etapas para lanzar una tienda en línea. Con 6 puntos una etapa queda bien cubierta."
      pie="El resultado se mide como media geométrica: una sola etapa en cero hunde todo el ciclo, aunque las otras sean excelentes."
    >
      <div className="nsim-grid">
        <div>
          {ETAPAS.map((e, i) => (
            <Slider key={e.n} label={`${e.icon} ${e.n}`} value={esf[i]} min={0} max={10}
              onChange={(v) => setEsf(esf.map((x, j) => (j === i ? v : x)))} />
          ))}
          <Interruptor checked={retro} onChange={setRetro}>Cerrar el ciclo con retroalimentación (el control alimenta la siguiente planeación)</Interruptor>
        </div>
        <div>
          <h5 className="nsim-sub">Resultado por ronda</h5>
          {r.rondas.map((v, i) => (
            <Barra key={i} etiqueta={`Ronda ${i + 1}`} valor={v} tono={v >= 75 ? 'good' : v >= 45 ? 'warn' : 'risk'} derecha={`${fmt(v)}%`} />
          ))}
          <Veredicto tono={tono} titulo={tono === 'good' ? 'Ciclo sano' : tono === 'warn' ? 'Ciclo frágil' : 'Ciclo roto'}>
            {esf.some((x) => x < 3)
              ? ETAPAS.filter((_, i) => esf[i] < 3).map((e) => e.falla).join(' ')
              : retro ? 'Cada ronda mejora porque lo aprendido en el control vuelve a la planeación.' : 'Sin retroalimentación el resultado se estanca: cada ronda repite los mismos errores.'}
          </Veredicto>
        </div>
      </div>
    </Panel>
  )
}

/* ---------------------------- 2 · Sociotécnica --------------------------- */
const CUADRANTES = {
  optimo: ['good', 'Optimización conjunta', 'Tecnología y personas se refuerzan: alto rendimiento y bienestar.'],
  tecnocratico: ['warn', 'Tecnocrático', 'Mucha tecnología para un equipo poco preparado: aparece resistencia al cambio y subuso del sistema.'],
  artesanal: ['warn', 'Artesanal', 'Hay compromiso y buen clima, pero las herramientas limitan la eficiencia.'],
  rezago: ['risk', 'Rezago', 'Ni la tecnología ni las personas sostienen el trabajo: toca invertir en ambos.'],
}
function SimSociotecnico() {
  const [t, setT] = useState(80)
  const [s, setS] = useState(30)
  const [conj, setConj] = useState(false)
  const r = C.sociotecnico(t, s, conj)
  const [tono, nombre, texto] = CUADRANTES[r.cuadrante]
  const x = 30 + (t / 100) * 250
  const y = 270 - (s / 100) * 250
  return (
    <Panel
      titulo="Ajuste entre tecnología y personas"
      desc="Mueve cada sistema y activa el diseño conjunto. Mira dónde cae tu organización y cuánta resistencia genera."
      pie="El rendimiento sube cuando ambos sistemas crecen juntos; diseñarlos en conjunto reduce la resistencia al cambio."
    >
      <div className="nsim-grid">
        <div>
          <Slider label="⚙️ Sistema técnico (automatización, herramientas)" value={t} onChange={setT} f={(v) => `${v}%`} />
          <Slider label="👥 Sistema social (autonomía, capacitación, participación)" value={s} onChange={setS} f={(v) => `${v}%`} />
          <Interruptor checked={conj} onChange={setConj}>Diseñar ambos sistemas de forma conjunta y participativa</Interruptor>
          <Barra etiqueta="Rendimiento" valor={r.rendimiento} tono="good" derecha={`${fmt(r.rendimiento)}%`} />
          <Barra etiqueta="Resistencia" valor={r.resistencia} tono="risk" derecha={`${fmt(r.resistencia)}%`} />
          <Veredicto tono={tono} titulo={nombre}>{texto}</Veredicto>
        </div>
        <svg className="nsim-svg" viewBox="0 0 300 300" role="img" aria-label="Mapa técnico–social">
          <rect x="30" y="20" width="125" height="125" fill="#3a2f12" opacity=".55" /><rect x="155" y="20" width="125" height="125" fill="#12372a" opacity=".6" />
          <rect x="30" y="145" width="125" height="125" fill="#3a1a22" opacity=".55" /><rect x="155" y="145" width="125" height="125" fill="#3a2f12" opacity=".55" />
          <text x="92" y="84" textAnchor="middle" fontSize="11" fill="#e8dab7">Artesanal</text><text x="217" y="84" textAnchor="middle" fontSize="11" fill="#bff3dc">Óptimo</text>
          <text x="92" y="209" textAnchor="middle" fontSize="11" fill="#ffc9d0">Rezago</text><text x="217" y="209" textAnchor="middle" fontSize="11" fill="#e8dab7">Tecnocrático</text>
          <rect x="30" y="20" width="250" height="250" fill="none" stroke="#2a3348" />
          <text x="155" y="292" textAnchor="middle" fontSize="11" fill="#94a3bd">Sistema técnico →</text>
          <text x="12" y="145" textAnchor="middle" fontSize="11" fill="#94a3bd" transform="rotate(-90 12 145)">Sistema social →</text>
          <circle cx={x} cy={y} r="11" fill="#6ea8fe" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
    </Panel>
  )
}

/* ---------------------------------- 3 · KPIs ----------------------------- */
function SimKpis() {
  const [visitas, setVisitas] = useState(12000)
  const [conv, setConv] = useState(2.4)
  const [ticket, setTicket] = useState(65)
  const [inv, setInv] = useState(3000)
  const clientes = (visitas * conv) / 100
  const ingresos = clientes * ticket
  const cac = clientes ? inv / clientes : Infinity
  const roas = inv ? ingresos / inv : 0
  const filas = [
    { n: 'Tasa de conversión', tipo: 'Proceso', v: conv, meta: 3, u: '%', d: 1, menor: false },
    { n: 'Costo por cliente (CAC)', tipo: 'Proceso', v: cac, meta: 15, u: ' S/', d: 1, menor: true },
    { n: 'Retorno publicitario (ROAS)', tipo: 'Resultado', v: roas, meta: 5, u: '×', d: 1, menor: false },
    { n: 'Ingresos del mes', tipo: 'Resultado', v: ingresos, meta: 20000, u: ' S/', d: 0, menor: false },
  ]
  return (
    <Panel
      titulo="Tablero de KPIs con semáforo"
      desc="Mueve las variables de una tienda en línea y observa cómo cada indicador cambia frente a su meta."
      pie="Verde: cumple la meta · Ámbar: entre 80% y 99% · Rojo: por debajo del 80%. Los indicadores de proceso anticipan a los de resultado."
    >
      <div className="nsim-grid">
        <div>
          <Slider label="Visitas al mes" value={visitas} min={1000} max={50000} step={500} onChange={setVisitas} f={fmt} />
          <Slider label="Conversión" value={conv} min={0.5} max={8} step={0.1} onChange={setConv} f={(v) => `${fmt(v, 1)}%`} />
          <Slider label="Ticket promedio (S/)" value={ticket} min={20} max={200} step={5} onChange={setTicket} f={(v) => `S/ ${v}`} />
          <Slider label="Inversión en publicidad (S/)" value={inv} min={500} max={10000} step={100} onChange={setInv} f={(v) => `S/ ${fmt(v)}`} />
        </div>
        <table className="nsim-table">
          <thead><tr><th>KPI</th><th>Tipo</th><th>Valor</th><th>Meta</th><th /></tr></thead>
          <tbody>
            {filas.map((f) => {
              const sm = C.semaforo(f.v, f.meta, f.menor)
              return (
                <tr key={f.n}>
                  <td>{f.n}</td><td><small>{f.tipo}</small></td>
                  <td><b>{fmt(f.v, f.d)}{f.u}</b></td>
                  <td>{f.menor ? '≤ ' : '≥ '}{fmt(f.meta, f.d)}{f.u}</td>
                  <td><span className={`nsim-dot is-${sm.tono}`} title={`${fmt(sm.ratio * 100)}% de la meta`} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

/* ---------------------------------- 4 · OKR ------------------------------ */
function SimOKR() {
  const [objetivo, setObjetivo] = useState('Ser la app favorita de nuestros clientes')
  const [krs, setKrs] = useState([
    { n: 'Subir el NPS', inicio: 20, meta: 60, actual: 45 },
    { n: 'Bajar el tiempo de respuesta (horas)', inicio: 24, meta: 4, actual: 12 },
    { n: 'Subir la retención a 30 días (%)', inicio: 30, meta: 50, actual: 38 },
  ])
  const puntajes = krs.map((k) => C.progresoKR(k.inicio, k.meta, k.actual))
  const total = puntajes.reduce((a, b) => a + b, 0) / puntajes.length
  const tono = C.tonoOKR(total)
  return (
    <Panel
      titulo="Puntúa tu OKR"
      desc="Edita el objetivo y mueve el avance real de cada resultado clave. Cada KR se califica de 0,0 a 1,0."
      pie="En OKR ambiciosos, 0,7 ya es un buen resultado: si siempre llegas a 1,0, tus metas eran demasiado fáciles."
    >
      <label className="nsim-field"><span>🎯 Objetivo</span>
        <input value={objetivo} onChange={(e) => setObjetivo(e.target.value)} />
      </label>
      {krs.map((k, i) => {
        const lo = Math.min(k.inicio, k.meta), hi = Math.max(k.inicio, k.meta)
        return (
          <div key={i} className="nsim-kr">
            <Slider label={`KR${i + 1}: ${k.n}`} value={k.actual} min={lo} max={hi} step={(hi - lo) / 100}
              f={(v) => fmt(v, 1)} hint={`Inicio ${k.inicio} → Meta ${k.meta}`}
              onChange={(v) => setKrs(krs.map((x, j) => (j === i ? { ...x, actual: v } : x)))} />
            <Barra valor={puntajes[i]} max={1} tono={C.tonoOKR(puntajes[i])} derecha={fmt(puntajes[i], 2)} />
          </div>
        )
      })}
      <Veredicto tono={tono} titulo={`Puntaje del objetivo: ${fmt(total, 2)}`}>
        {tono === 'good' ? 'Avance sobresaliente: el objetivo va por buen camino.' : tono === 'warn' ? 'Avance parcial: revisa qué KR frena el objetivo.' : 'Avance bajo: reprioriza iniciativas o ajusta el alcance.'}
      </Veredicto>
    </Panel>
  )
}

/* --------------------------------- 5 · SMART ----------------------------- */
const EJEMPLOS_SMART = [
  ['Mal planteado', 'Mejorar las ventas'],
  ['Bien planteado', 'Aumentar las ventas en línea en 15% antes de diciembre de 2026'],
]
function SimSmart() {
  const [texto, setTexto] = useState(EJEMPLOS_SMART[0][1])
  const [a, setA] = useState(false)
  const [r, setR] = useState(false)
  const ev = C.evaluarSmart(texto, { alcanzable: a, relevante: r })
  return (
    <Panel
      titulo="¿Tu objetivo es SMART?"
      desc="Escribe un objetivo. Específico, Medible y Temporal se detectan solos; Alcanzable y Relevante los decides tú."
      pie="La detección es una guía: revisa siempre el sentido del objetivo, no solo la forma."
    >
      <div className="nv-seg">
        {EJEMPLOS_SMART.map(([n, t]) => <button key={n} type="button" onClick={() => setTexto(t)}>{n}</button>)}
      </div>
      <textarea className="nsim-textarea" rows={2} value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Objetivo" />
      <div className="nsim-checks">
        <Interruptor checked={a} onChange={setA}>Es alcanzable con nuestros recursos</Interruptor>
        <Interruptor checked={r} onChange={setR}>Es relevante para la estrategia</Interruptor>
      </div>
      <div className="nsim-smart">
        {ev.criterios.map((c) => (
          <div key={c.k} className={`nsim-smart__c ${c.ok ? 'is-ok' : ''}`}>
            <b>{c.k}</b><span>{c.nombre}</span><small>{c.ok ? '✔ Cumple' : c.pista}</small>
          </div>
        ))}
      </div>
      <Veredicto tono={ev.puntaje === 5 ? 'good' : ev.puntaje >= 3 ? 'warn' : 'risk'} titulo={`${ev.puntaje} de 5 criterios`}>
        {ev.puntaje === 5 ? 'Objetivo SMART completo.' : 'Corrige los criterios marcados y vuelve a evaluar.'}
      </Veredicto>
    </Panel>
  )
}

/* ------------------------- 6 · Decisión ponderada ------------------------ */
function SimDecision() {
  const [crit, setCrit] = useState([
    { n: 'Costo', p: 4 }, { n: 'Facilidad de uso', p: 3 }, { n: 'Escalabilidad', p: 5 }, { n: 'Soporte', p: 2 },
  ])
  const opciones = ['Herramienta A', 'Herramienta B', 'Herramienta C']
  const [m, setM] = useState([[8, 6, 5, 7], [5, 9, 9, 6], [7, 7, 6, 9]])
  const pesos = crit.map((c) => c.p)
  const puntajes = C.puntuar(pesos, m)
  const gan = C.ganador(puntajes)
  const sens = C.sensibilidad(pesos, m)
  return (
    <Panel
      titulo="Matriz de decisión ponderada"
      desc="Pondera cada criterio (1–5), califica cada opción (1–10) y mira quién gana. Luego prueba qué pasa si un criterio pesa el doble."
      pie="Si el ganador cambia al duplicar un peso, la decisión es sensible a ese criterio: conviene discutirlo antes de decidir."
    >
      <div className="nsim-scroll">
        <table className="nsim-table nsim-table--matriz">
          <thead>
            <tr><th>Criterio</th><th>Peso</th>{opciones.map((o) => <th key={o}>{o}</th>)}</tr>
          </thead>
          <tbody>
            {crit.map((c, i) => (
              <tr key={c.n}>
                <td>{c.n}</td>
                <td><input type="number" min="1" max="5" value={c.p} aria-label={`Peso de ${c.n}`}
                  onChange={(e) => setCrit(crit.map((x, j) => (j === i ? { ...x, p: clamp(+e.target.value || 1, 1, 5) } : x)))} /></td>
                {opciones.map((o, k) => (
                  <td key={o}><input type="number" min="1" max="10" value={m[k][i]} aria-label={`${o} en ${c.n}`}
                    onChange={(e) => setM(m.map((fila, a) => (a === k ? fila.map((v, b) => (b === i ? clamp(+e.target.value || 1, 1, 10) : v)) : fila)))} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {opciones.map((o, k) => (
        <Barra key={o} etiqueta={o} valor={puntajes[k]} max={10} tono={k === gan ? 'good' : 'info'} derecha={fmt(puntajes[k], 2)} />
      ))}
      <Veredicto tono="good" titulo={`Gana ${opciones[gan]}`}>
        {sens.some((s) => s.cambia)
          ? `Sensibilidad: si "${sens.filter((s) => s.cambia).map((s) => crit[s.criterio].n).join('" o "')}" pesara el doble, el ganador cambiaría.`
          : 'Sensibilidad: el ganador se mantiene aunque cualquier criterio pese el doble.'}
      </Veredicto>
    </Panel>
  )
}

/* ---------------------------------- 7 · FODA ----------------------------- */
const FODA_VACIO = { F: [], O: [], D: [], A: [] }
const FODA_EJEMPLO = {
  F: ['Café de especialidad propio', 'Clientes fieles en el barrio'],
  O: ['Más oficinas cerca', 'Crece el consumo de café de origen'],
  D: ['Local pequeño', 'Sin ventas en línea'],
  A: ['Cadena grande abre al lado', 'Sube el precio del grano'],
}
const FODA_META = {
  F: ['💪', 'Fortalezas', 'good'], O: ['🌅', 'Oportunidades', 'info'],
  D: ['🩹', 'Debilidades', 'warn'], A: ['⛈️', 'Amenazas', 'risk'],
}
function SimFoda() {
  const [datos, setDatos] = useLocal('negocio-sim-foda', FODA_VACIO)
  const [nuevo, setNuevo] = useState({ F: '', O: '', D: '', A: '' })
  const agregar = (k) => {
    const t = nuevo[k].trim()
    if (!t) return
    setDatos({ ...datos, [k]: [...datos[k], t] })
    setNuevo({ ...nuevo, [k]: '' })
  }
  const cruces = [
    ['FO', 'Ofensiva', 'F', 'O', 'Usar «{a}» para aprovechar «{b}»'],
    ['FA', 'Defensiva', 'F', 'A', 'Usar «{a}» para neutralizar «{b}»'],
    ['DO', 'Reorientación', 'D', 'O', 'Corregir «{a}» para captar «{b}»'],
    ['DA', 'Supervivencia', 'D', 'A', 'Reducir «{a}» para evitar «{b}»'],
  ]
  return (
    <Panel
      titulo="Construye tu matriz FODA"
      desc="Agrega ideas con Enter. El simulador propone los cruces estratégicos FO, FA, DO y DA con lo que escribas. Se guarda en tu navegador."
      pie="Un FODA sin cruces es solo una lista: las estrategias nacen de combinar interno con externo."
    >
      <div className="nv-seg">
        <button type="button" onClick={() => setDatos(FODA_EJEMPLO)}>Cargar ejemplo (cafetería)</button>
        <button type="button" onClick={() => setDatos(FODA_VACIO)}>Vaciar</button>
      </div>
      <div className="nsim-foda">
        {Object.entries(FODA_META).map(([k, [icon, nombre, tono]]) => (
          <div key={k} className={`nsim-foda__box is-${tono}`}>
            <h5>{icon} {nombre} <small>{datos[k].length}</small></h5>
            <ul>
              {datos[k].map((t, i) => (
                <li key={`${t}-${i}`}>{t}
                  <button type="button" aria-label={`Quitar ${t}`} onClick={() => setDatos({ ...datos, [k]: datos[k].filter((_, j) => j !== i) })}>✕</button>
                </li>
              ))}
            </ul>
            <input value={nuevo[k]} placeholder="Agregar…" aria-label={`Agregar a ${nombre}`}
              onChange={(e) => setNuevo({ ...nuevo, [k]: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && agregar(k)} />
          </div>
        ))}
      </div>
      <div className="nsim-cruces">
        {cruces.map(([sigla, nombre, a, b, plantilla]) => (
          <div key={sigla} className="nsim-cruces__c">
            <h5>{sigla} · {nombre}</h5>
            {datos[a].length && datos[b].length ? (
              <ul>
                {datos[a].slice(0, 2).flatMap((x) => datos[b].slice(0, 2).map((y) => (
                  <li key={`${x}-${y}`}>{plantilla.replace('{a}', x).replace('{b}', y)}</li>
                )))}
              </ul>
            ) : <small>Completa {FODA_META[a][1].toLowerCase()} y {FODA_META[b][1].toLowerCase()} para ver cruces.</small>}
          </div>
        ))}
      </div>
    </Panel>
  )
}

/* --------------------------- 8 · PESTEL / SEPTE -------------------------- */
const FACTORES = [
  ['P', '🏛️', 'Político'], ['E', '💰', 'Económico'], ['S', '👥', 'Social'],
  ['T', '🤖', 'Tecnológico'], ['E2', '🌱', 'Ecológico'], ['L', '⚖️', 'Legal'],
]
function SimPestel({ nota }) {
  const esSepte = nota?.id === 'septe'
  const lista = esSepte ? FACTORES.filter((f) => f[0] !== 'L') : FACTORES
  const [v, setV] = useState(() => Object.fromEntries(FACTORES.map(([k], i) => [k, { i: 2 + (i % 3), p: 3 }])))
  const ranking = lista.map(([k, icon, n]) => ({ k, icon, n, score: C.prioridadFactor(v[k].i, v[k].p) }))
    .sort((a, b) => b.score - a.score)
  const set = (k, campo, val) => setV({ ...v, [k]: { ...v[k], [campo]: val } })
  return (
    <Panel
      titulo={esSepte ? 'Prioriza los factores del entorno (SEPTE)' : 'Prioriza los factores del entorno (PESTEL)'}
      desc="Evalúa el impacto y la probabilidad de cada factor (1–5). La prioridad es impacto × probabilidad."
      pie="Enfoca la estrategia en los dos o tres factores con mayor prioridad; el resto solo se monitorea."
    >
      <div className="nsim-grid">
        <div>
          {lista.map(([k, icon, n]) => (
            <div key={k} className="nsim-par">
              <b>{icon} {n}</b>
              <Slider label="Impacto" value={v[k].i} min={1} max={5} onChange={(x) => set(k, 'i', x)} />
              <Slider label="Probabilidad" value={v[k].p} min={1} max={5} onChange={(x) => set(k, 'p', x)} />
            </div>
          ))}
        </div>
        <div>
          <h5 className="nsim-sub">Ranking de prioridad</h5>
          {ranking.map((r, i) => (
            <Barra key={r.k} etiqueta={`${r.icon} ${r.n}`} valor={r.score} max={25} tono={i < 2 ? 'risk' : i < 4 ? 'warn' : 'info'} derecha={`${r.score}`} />
          ))}
          <Veredicto tono="info" titulo={`Prioridad 1: ${ranking[0].n}`}>
            Es el factor que más conviene vigilar y convertir en oportunidad o amenaza dentro del FODA.
          </Veredicto>
        </div>
      </div>
    </Panel>
  )
}

/* -------------------------------- 9 · Porter ----------------------------- */
const FUERZAS = ['Rivalidad entre competidores', 'Nuevos entrantes', 'Productos sustitutos', 'Poder de compradores', 'Poder de proveedores']
function SimPorter() {
  const [f, setF] = useState([4, 2, 3, 4, 2])
  const { prom, atractivo } = C.atractivoSector(f)
  const R = 100, cx = 150, cy = 130
  const pto = (i, val) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    return [cx + Math.cos(a) * R * (val / 5), cy + Math.sin(a) * R * (val / 5)]
  }
  const poligono = f.map((x, i) => pto(i, x).join(',')).join(' ')
  const max = f.indexOf(Math.max(...f))
  const tono = atractivo >= 60 ? 'good' : atractivo >= 35 ? 'warn' : 'risk'
  return (
    <Panel
      titulo="¿Qué tan atractivo es tu sector?"
      desc="Califica la intensidad de cada fuerza (1 = débil, 5 = muy fuerte). El radar muestra la presión competitiva."
      pie="Un radar grande significa mucha presión: menores márgenes y mayor dificultad para ganar dinero en el sector."
    >
      <div className="nsim-grid">
        <div>
          {FUERZAS.map((n, i) => (
            <Slider key={n} label={n} value={f[i]} min={1} max={5} onChange={(v) => setF(f.map((x, j) => (j === i ? v : x)))} />
          ))}
        </div>
        <div>
          <svg className="nsim-svg" viewBox="0 0 300 270" role="img" aria-label="Radar de fuerzas">
            {[1, 2, 3, 4, 5].map((k) => (
              <polygon key={k} points={f.map((_, i) => pto(i, k).join(',')).join(' ')} fill="none" stroke="#2a3348" />
            ))}
            {f.map((_, i) => <line key={i} x1={cx} y1={cy} x2={pto(i, 5)[0]} y2={pto(i, 5)[1]} stroke="#2a3348" />)}
            <polygon points={poligono} fill="rgba(110,168,254,.28)" stroke="#6ea8fe" strokeWidth="2" />
            {f.map((x, i) => <circle key={i} cx={pto(i, x)[0]} cy={pto(i, x)[1]} r="4" fill={i === max ? '#ff7a8a' : '#6ea8fe'} />)}
            {FUERZAS.map((n, i) => {
              const [x, y] = pto(i, 5.9)
              return <text key={n} x={x} y={y + 3} textAnchor="middle" fontSize="9.5" fill="#b9c6de">{C.envolver(n, 16, 1)[0]}</text>
            })}
          </svg>
          <Barra etiqueta="Atractivo" valor={atractivo} tono={tono} derecha={`${fmt(atractivo)}%`} />
          <Veredicto tono={tono} titulo={atractivo >= 60 ? 'Sector atractivo' : atractivo >= 35 ? 'Sector exigente' : 'Sector poco atractivo'}>
            Intensidad media {fmt(prom, 1)} de 5. La fuerza más intensa es «{FUERZAS[max]}»: define allí tu defensa principal.
          </Veredicto>
        </div>
      </div>
    </Panel>
  )
}

/* --------------------------------- 10 · VRIO ----------------------------- */
const PREGUNTAS_VRIO = [
  ['valioso', '💎 ¿Es valioso?', 'Ayuda a aprovechar oportunidades o neutralizar amenazas'],
  ['raro', '🦄 ¿Es raro?', 'Pocos competidores lo poseen'],
  ['dificil', '🔒 ¿Es costoso de imitar?', 'Copiarlo exige tiempo, historia o recursos únicos'],
  ['organizado', '🏢 ¿Está organizada la empresa para explotarlo?', 'Procesos, cultura y estructura lo respaldan'],
]
const EJEMPLOS_VRIO = {
  'Ubicación en una calle comercial': { valioso: true, raro: false, dificil: false, organizado: true },
  'Software propio con patente': { valioso: true, raro: true, dificil: true, organizado: false },
  'Marca con 50 años de historia': { valioso: true, raro: true, dificil: true, organizado: true },
}
function SimVrio() {
  const [r, setR] = useState({ valioso: true, raro: true, dificil: false, organizado: true })
  const res = C.vrio(r)
  return (
    <Panel
      titulo="Clasifica un recurso con VRIO"
      desc="Responde las cuatro preguntas en orden o carga un ejemplo. El resultado cambia en cuanto una respuesta es «no»."
      pie="Solo la combinación de las cuatro respuestas afirmativas produce una ventaja competitiva sostenida."
    >
      <div className="nv-seg">
        {Object.entries(EJEMPLOS_VRIO).map(([n, v]) => <button key={n} type="button" onClick={() => setR(v)}>{n}</button>)}
      </div>
      <div className="nsim-vrio">
        {PREGUNTAS_VRIO.map(([k, q, ayuda], i) => {
          const bloqueada = PREGUNTAS_VRIO.slice(0, i).some(([kk]) => !r[kk])
          return (
            <div key={k} className={`nsim-vrio__q ${bloqueada ? 'is-off' : ''}`}>
              <div><strong>{q}</strong><small>{ayuda}</small></div>
              <div className="nv-seg">
                <button type="button" className={r[k] ? 'is-on' : ''} disabled={bloqueada} onClick={() => setR({ ...r, [k]: true })}>Sí</button>
                <button type="button" className={!r[k] ? 'is-on' : ''} disabled={bloqueada} onClick={() => setR({ ...r, [k]: false })}>No</button>
              </div>
            </div>
          )
        })}
      </div>
      <Veredicto tono={res.tono} titulo={res.titulo}>{res.texto}</Veredicto>
    </Panel>
  )
}

/* ---------------------------------- 11 · BCG ----------------------------- */
const BCG_META = {
  estrella: ['⭐', 'Estrella', '#4fd19b', 'Invertir para sostener el liderazgo.'],
  vaca: ['🐄', 'Vaca lechera', '#6ea8fe', 'Cosechar la caja y financiar otras apuestas.'],
  interrogante: ['❓', 'Interrogante', '#f0c56a', 'Decidir: invertir fuerte o salir.'],
  perro: ['🐕', 'Perro', '#ff7a8a', 'Desinvertir o reposicionar.'],
}
function SimBcg() {
  const [prods, setProds] = useState([
    { n: 'Línea Pro', c: 0.6, g: 18, v: 40 },
    { n: 'Línea Clásica', c: 0.5, g: 3, v: 70 },
    { n: 'Línea Nueva', c: -0.7, g: 22, v: 15 },
    { n: 'Línea Antigua', c: -0.6, g: 1, v: 20 },
  ])
  const X0 = 60, Y0 = 20, AW = 480, AH = 300
  const px = (v) => X0 + ((1 - v) / 2) * AW
  const py = (g) => Y0 + AH - ((g + 5) / 30) * AH
  const set = (i, campo, val) => setProds(prods.map((p, j) => (j === i ? { ...p, [campo]: val } : p)))
  return (
    <Panel
      titulo="Ubica tus productos en la matriz BCG"
      desc="Ajusta la cuota de mercado relativa (escala logarítmica) y el crecimiento del mercado. El tamaño del círculo es la venta."
      pie="Una cuota relativa de 1,0 equivale a igualar al mayor competidor; el crecimiento de corte es 10%."
    >
      <div className="nsim-grid nsim-grid--wide">
        <div>
          {prods.map((p, i) => {
            const q = C.cuadranteBCG(10 ** p.c, p.g)
            return (
              <div key={i} className="nsim-par">
                <b>{BCG_META[q][0]} {p.n} <small>{BCG_META[q][1]}</small></b>
                <Slider label="Cuota relativa" value={p.c} min={-1} max={1} step={0.05} f={(v) => fmt(10 ** v, 2)} onChange={(v) => set(i, 'c', v)} />
                <Slider label="Crecimiento del mercado" value={p.g} min={-5} max={25} f={(v) => `${v}%`} onChange={(v) => set(i, 'g', v)} />
                <Slider label="Ventas" value={p.v} min={5} max={100} f={(v) => `${v} M`} onChange={(v) => set(i, 'v', v)} />
              </div>
            )
          })}
        </div>
        <svg className="nsim-svg nsim-svg--bcg" viewBox="0 0 560 370" role="img" aria-label="Matriz BCG">
          <rect x={X0} y={Y0} width={AW / 2} height={AH / 2} fill="#12372a" opacity=".55" /><rect x={X0 + AW / 2} y={Y0} width={AW / 2} height={AH / 2} fill="#3a2f12" opacity=".5" />
          <rect x={X0} y={Y0 + AH / 2} width={AW / 2} height={AH / 2} fill="#1a2740" opacity=".6" /><rect x={X0 + AW / 2} y={Y0 + AH / 2} width={AW / 2} height={AH / 2} fill="#3a1a22" opacity=".5" />
          {['⭐ Estrellas', '❓ Interrogantes', '🐄 Vacas lecheras', '🐕 Perros'].map((t, i) => (
            <text key={t} x={X0 + (i % 2) * (AW / 2) + 10} y={Y0 + Math.floor(i / 2) * (AH / 2) + 20} fontSize="12" fontWeight="700" fill="#dbe4f5" opacity=".8">{t}</text>
          ))}
          <rect x={X0} y={Y0} width={AW} height={AH} fill="none" stroke="#2a3348" />
          <text x={X0 + AW / 2} y="352" textAnchor="middle" fontSize="11" fill="#94a3bd">← Cuota de mercado relativa (alta · baja) →</text>
          <text x="14" y={Y0 + AH / 2} textAnchor="middle" fontSize="11" fill="#94a3bd" transform={`rotate(-90 14 ${Y0 + AH / 2})`}>Crecimiento del mercado →</text>
          {prods.map((p) => {
            const q = C.cuadranteBCG(10 ** p.c, p.g)
            const r = 9 + Math.sqrt(p.v) * 2
            return (
              <g key={p.n}>
                <circle cx={px(p.c)} cy={py(p.g)} r={r} fill={BCG_META[q][2]} opacity=".75" stroke="#fff" />
                <text x={px(p.c)} y={py(p.g) + r + 12} textAnchor="middle" fontSize="10.5" fill="#fff">{p.n}</text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="nsim-cruces">
        {prods.map((p) => {
          const q = C.cuadranteBCG(10 ** p.c, p.g)
          return <div key={p.n} className="nsim-cruces__c"><h5>{BCG_META[q][0]} {p.n}</h5><small>{BCG_META[q][3]}</small></div>
        })}
      </div>
    </Panel>
  )
}

/* ------------------------------ 12 · Canvas BMC -------------------------- */
const BLOQUES = [
  ['socios', '🤝', 'Socios clave', 's'], ['actividades', '⚙️', 'Actividades clave', 'a'], ['recursos', '🏗️', 'Recursos clave', 'q'],
  ['propuesta', '💎', 'Propuesta de valor', 'p'], ['relaciones', '💬', 'Relación con clientes', 'r'], ['canales', '🚚', 'Canales', 'n'],
  ['segmentos', '👥', 'Segmentos de clientes', 'c'], ['costos', '🧾', 'Estructura de costos', 'o'], ['ingresos', '💵', 'Fuentes de ingresos', 'i'],
]
function SimCanvas() {
  const [d, setD] = useLocal('negocio-sim-bmc', {})
  const llenos = BLOQUES.filter(([k]) => (d[k] ?? '').trim()).length
  const tips = []
  if ((d.segmentos ?? '').trim() && !(d.propuesta ?? '').trim()) tips.push('Tienes clientes pero no dijiste qué valor les entregas (propuesta de valor).')
  if ((d.propuesta ?? '').trim() && !(d.ingresos ?? '').trim()) tips.push('Defines un valor, pero ¿cómo lo conviertes en ingresos?')
  if ((d.ingresos ?? '').trim() && !(d.costos ?? '').trim()) tips.push('Hay ingresos sin costos: calcula si el modelo es rentable.')
  if ((d.canales ?? '').trim() && !(d.segmentos ?? '').trim()) tips.push('Los canales dependen de a quién llegas: define primero el segmento.')
  return (
    <Panel
      titulo="Completa tu Business Model Canvas"
      desc="Escribe una idea por línea en cada bloque. Se guarda en tu navegador y el simulador revisa la coherencia."
      pie="Empieza por segmentos de clientes y propuesta de valor; el resto del lienzo se deriva de ellos."
    >
      <Barra etiqueta="Completitud" valor={llenos} max={9} tono={llenos === 9 ? 'good' : 'info'} derecha={`${llenos}/9`} />
      <div className="ndp-canvas nsim-canvas">
        {BLOQUES.map(([k, icon, nombre, area]) => (
          <label key={k} className={`ndp-canvas__box ${k === 'propuesta' ? 'is-core' : ''}`} style={{ gridArea: area }}>
            <h5><span>{icon}</span> {nombre}</h5>
            <textarea value={d[k] ?? ''} rows={3} onChange={(e) => setD({ ...d, [k]: e.target.value })} aria-label={nombre} />
          </label>
        ))}
      </div>
      {tips.length > 0 && <Veredicto tono="warn" titulo="Revisa la coherencia">{tips.join(' ')}</Veredicto>}
      <div className="nv-seg"><button type="button" onClick={() => setD({})}>Vaciar lienzo</button></div>
    </Panel>
  )
}

/* ----------------------------- 13 · Lean Startup ------------------------- */
function SimLean() {
  const [capital, setCapital] = useState(30000)
  const [costo, setCosto] = useState(6000)
  const [meta, setMeta] = useState(5)
  const [med, setMed] = useState([1.5, 2.8, 4.2, 5.6])
  const filas = med.map((m, i) => {
    const restante = capital - costo * (i + 1)
    const dec = m >= meta ? ['good', 'Perseverar'] : m >= meta * 0.5 ? ['warn', 'Iterar / ajustar'] : ['risk', 'Pivotar']
    return { i, m, restante, dec }
  })
  return (
    <Panel
      titulo="Construir – Medir – Aprender con fondos limitados"
      desc="Define la meta de tu hipótesis y lo que mediste en cada ciclo. La decisión (perseverar, iterar o pivotar) sale de comparar contra la meta."
      pie="Cada ciclo cuesta dinero: cuanto más rápido aprendes, más ciclos puedes pagar antes de quedarte sin fondos."
    >
      <div className="nsim-grid">
        <div>
          <Slider label="Capital disponible (S/)" value={capital} min={10000} max={100000} step={1000} onChange={setCapital} f={(v) => `S/ ${fmt(v)}`} />
          <Slider label="Costo por ciclo (S/)" value={costo} min={1000} max={20000} step={500} onChange={setCosto} f={(v) => `S/ ${fmt(v)}`} />
          <Slider label="Hipótesis: conversión mínima" value={meta} min={1} max={10} step={0.5} onChange={setMeta} f={(v) => `${v}%`} />
        </div>
        <div>
          {filas.map((f) => (
            <div key={f.i} className="nsim-ciclo">
              <Slider label={`Ciclo ${f.i + 1}: conversión medida`} value={f.m} min={0} max={10} step={0.1}
                onChange={(v) => setMed(med.map((x, j) => (j === f.i ? v : x)))} f={(v) => `${fmt(v, 1)}%`} />
              <span className={`nsim-tag is-${f.dec[0]}`}>{f.dec[1]}</span>
              <small>{f.restante >= 0 ? `Quedan S/ ${fmt(f.restante)}` : '⚠ Sin fondos'}</small>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}

/* ------------------------ 14 · Flujo de valor (VA/NVA) ------------------- */
const FLUJO_INICIAL = [
  { n: 'Armar el pedido', min: 20, tipo: 'VA' }, { n: 'Esperar aprobación del jefe', min: 120, tipo: 'NVA' },
  { n: 'Verificar stock a mano', min: 15, tipo: 'NVA' }, { n: 'Empacar', min: 10, tipo: 'VA' },
  { n: 'Llenar formulario de despacho', min: 10, tipo: 'NNVA' }, { n: 'Esperar transporte', min: 180, tipo: 'NVA' },
  { n: 'Entregar al cliente', min: 30, tipo: 'VA' },
]
const TONO_TIPO = { VA: 'good', NNVA: 'warn', NVA: 'risk' }
const Tira = ({ r }) => (
  <div className="nsim-tira" aria-hidden="true">
    {['VA', 'NNVA', 'NVA'].map((t) => {
      const val = t === 'VA' ? r.va : t === 'NNVA' ? r.nnva : r.nva
      return val > 0 ? <span key={t} className={`is-${TONO_TIPO[t]}`} style={{ flexGrow: val }}>{t}</span> : null
    })}
  </div>
)
function SimFlujoValor() {
  const [pasos, setPasos] = useState(FLUJO_INICIAL)
  const hoy = C.resumenFlujo(pasos)
  const sin = C.resumenFlujo(pasos, true)
  const edit = (i, campo, v) => setPasos(pasos.map((p, j) => (j === i ? { ...p, [campo]: v } : p)))
  return (
    <Panel
      titulo="Mapa de flujo de valor: ¿cuánto del tiempo agrega valor?"
      desc="Clasifica cada paso y mira la eficiencia del ciclo (tiempo VA ÷ tiempo total). Compara el proceso actual con uno sin desperdicios (NVA)."
      pie="En muchos procesos administrativos, menos del 10% del tiempo total agrega valor: el resto son esperas y trámites."
    >
      <div className="nsim-scroll">
        <table className="nsim-table nsim-table--flujo">
          <thead><tr><th>#</th><th>Paso</th><th>Minutos</th><th>Tipo</th><th /></tr></thead>
          <tbody>
            {pasos.map((p, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td><input value={p.n} aria-label={`Paso ${i + 1}`} onChange={(e) => edit(i, 'n', e.target.value)} /></td>
                <td><input type="number" min="0" value={p.min} aria-label={`Minutos del paso ${i + 1}`} onChange={(e) => edit(i, 'min', Math.max(0, +e.target.value || 0))} /></td>
                <td>
                  <select value={p.tipo} aria-label={`Tipo del paso ${i + 1}`} onChange={(e) => edit(i, 'tipo', e.target.value)}>
                    <option>VA</option><option>NNVA</option><option>NVA</option>
                  </select>
                </td>
                <td><button type="button" className="nsim-x" aria-label={`Quitar paso ${i + 1}`} onClick={() => setPasos(pasos.filter((_, j) => j !== i))}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="nv-seg">
        <button type="button" onClick={() => setPasos([...pasos, { n: 'Nuevo paso', min: 10, tipo: 'NNVA' }])}>+ Agregar paso</button>
        <button type="button" onClick={() => setPasos(FLUJO_INICIAL)}>Restablecer</button>
      </div>
      <div className="nsim-compara">
        <div><h5>Hoy</h5><Tira r={hoy} />
          <p>Tiempo total <b>{fmt(hoy.total)} min</b> · Eficiencia del ciclo <b>{fmt(hoy.pce * 100, 1)}%</b></p></div>
        <div><h5>Sin desperdicios (sin NVA)</h5><Tira r={sin} />
          <p>Tiempo total <b>{fmt(sin.total)} min</b> · Eficiencia del ciclo <b>{fmt(sin.pce * 100, 1)}%</b></p></div>
      </div>
      <Veredicto tono={hoy.pce >= 0.5 ? 'good' : hoy.pce >= 0.2 ? 'warn' : 'risk'} titulo={`Eliminar el NVA reduciría el tiempo en ${fmt(hoy.total ? (1 - sin.total / hoy.total) * 100 : 0)}%`}>
        El NNVA (trámites necesarios) no se elimina de golpe: se automatiza, simplifica o estandariza.
      </Veredicto>
    </Panel>
  )
}

/* ----------------------- 15 · Restricciones (TOC) ------------------------ */
const ESTACIONES = ['Corte', 'Ensamble', 'Pintura', 'Empaque', 'Despacho']
const CAPS_INICIALES = [40, 30, 12, 25, 35]
function SimRestricciones() {
  const [caps, setCaps] = useState(CAPS_INICIALES)
  const [horas, setHoras] = useState(8)
  const [margen, setMargen] = useState(20)
  const [log, setLog] = useState('')
  const { rendimiento, indice } = C.restriccion(caps)
  const acum = C.acumulado(caps, horas)
  const elevar = () => {
    const sig = caps.map((c, i) => (i === indice ? c + 6 : c))
    const nueva = C.restriccion(sig)
    setCaps(sig)
    setLog(nueva.indice !== indice
      ? `Elevaste «${ESTACIONES[indice]}»: la restricción se movió a «${ESTACIONES[nueva.indice]}». Vuelve al paso 1.`
      : `Elevaste «${ESTACIONES[indice]}»: sigue siendo la restricción, pero el sistema produce más.`)
  }
  return (
    <Panel
      titulo="Encuentra y rompe el cuello de botella"
      desc="Cada estación procesa unidades por hora; el sistema solo produce lo que permite la más lenta. Eleva la restricción y mira cómo se mueve."
      pie="Mejorar una estación que no es la restricción no aumenta la producción: solo crea más inventario."
    >
      <div className="nsim-grid">
        <div>
          {ESTACIONES.map((n, i) => (
            <Slider key={n} label={`${i === indice ? '🔻 ' : ''}${n}`} value={caps[i]} min={5} max={60}
              onChange={(v) => setCaps(caps.map((x, j) => (j === i ? v : x)))} f={(v) => `${v} u/h`} />
          ))}
          <Slider label="Horas de operación" value={horas} min={1} max={24} onChange={setHoras} f={(v) => `${v} h`} />
          <Slider label="Margen por unidad (S/)" value={margen} min={1} max={100} onChange={setMargen} f={(v) => `S/ ${v}`} />
        </div>
        <div>
          <h5 className="nsim-sub">Capacidad por estación</h5>
          {ESTACIONES.map((n, i) => (
            <Barra key={n} etiqueta={n} valor={caps[i]} max={60} tono={i === indice ? 'risk' : 'info'}
              derecha={`${caps[i]} · uso ${fmt((rendimiento / caps[i]) * 100)}%${acum[i] ? ` · cola ${fmt(acum[i])}` : ''}`} />
          ))}
          <Veredicto tono="warn" titulo={`Rendimiento del sistema: ${rendimiento} u/h · S/ ${fmt(rendimiento * margen * horas)} al día`}>
            Restricción: «{ESTACIONES[indice]}». {log || 'Aplica los 5 pasos: identificar, explotar, subordinar, elevar y repetir.'}
          </Veredicto>
          <div className="nv-seg">
            <button type="button" onClick={elevar}>⬆️ Elevar la restricción (+6 u/h)</button>
            <button type="button" onClick={() => { setCaps(CAPS_INICIALES); setLog('') }}>Restablecer</button>
          </div>
        </div>
      </div>
    </Panel>
  )
}

/* -------------------------------- 16 · Kanban ---------------------------- */
function SimKanban() {
  const [limites, setLimites] = useState([4, 3, 3])
  const sin = useMemo(() => C.simularKanban(), [])
  const con = useMemo(() => C.simularKanban({ limites }), [limites])
  const W = 520, H = 150
  const maxWip = Math.max(...sin.historial.map((h) => h.wip), 1)
  const linea = (r) => r.historial.map((h, i) => `${(i / (r.historial.length - 1)) * (W - 40) + 30},${H - 20 - (h.wip / maxWip) * (H - 40)}`).join(' ')
  const NOMBRES = ['Análisis', 'Desarrollo', 'Pruebas']
  return (
    <Panel
      titulo="Límites de trabajo en curso (WIP)"
      desc="Entran 3 tareas por turno; Desarrollo solo termina 1. Compara qué pasa sin límites y con los límites que elijas."
      pie="Ley de Little: tiempo de entrega = WIP ÷ rendimiento. El cuello de botella no cambia, pero el WIP y la espera se reducen."
    >
      <div className="nsim-grid">
        <div>
          {NOMBRES.map((n, i) => (
            <Slider key={n} label={`Límite WIP · ${n}`} value={limites[i]} min={1} max={8}
              onChange={(v) => setLimites(limites.map((x, j) => (j === i ? v : x)))} />
          ))}
          <div className="nsim-compara nsim-compara--v">
            <div><h5>Sin límites</h5>
              <p>WIP medio <b>{fmt(sin.wipMedio, 1)}</b> · Rendimiento <b>{fmt(sin.rendimiento, 2)}</b>/turno</p>
              <p>Tiempo de entrega <b>{fmt(sin.leadTime, 1)}</b> turnos</p></div>
            <div><h5>Con límites</h5>
              <p>WIP medio <b>{fmt(con.wipMedio, 1)}</b> · Rendimiento <b>{fmt(con.rendimiento, 2)}</b>/turno</p>
              <p>Tiempo de entrega <b>{fmt(con.leadTime, 1)}</b> turnos</p></div>
          </div>
        </div>
        <div>
          <svg className="nsim-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="WIP en el tiempo">
            <line x1="30" y1={H - 20} x2={W - 10} y2={H - 20} stroke="#2a3348" /><line x1="30" y1="10" x2="30" y2={H - 20} stroke="#2a3348" />
            <polyline points={linea(sin)} fill="none" stroke="#ff7a8a" strokeWidth="2.5" />
            <polyline points={linea(con)} fill="none" stroke="#4fd19b" strokeWidth="2.5" />
            <text x="40" y="22" fontSize="10.5" fill="#ff7a8a">Sin límites</text><text x="120" y="22" fontSize="10.5" fill="#4fd19b">Con límites</text>
            <text x={W / 2} y={H - 4} textAnchor="middle" fontSize="10" fill="#94a3bd">Turnos →</text>
          </svg>
          <Veredicto tono="good" titulo={`El tiempo de entrega baja ${fmt(sin.leadTime ? (1 - con.leadTime / sin.leadTime) * 100 : 0)}%`}>
            Con la misma capacidad de entrega, limitar el trabajo en curso evita acumular tareas a medio hacer.
          </Veredicto>
        </div>
      </div>
    </Panel>
  )
}

/* ------------------------ 17 · Inventario (JIT / EOQ) -------------------- */
function SimInventario() {
  const [D, setD] = useState(12000)
  const [S, setS] = useState(50)
  const [H, setH] = useState(2)
  const [Q, setQ] = useState(1500)
  const q0 = C.eoq(D, S, H)
  const costoQ = C.costoInventario(D, S, H, Q)
  const costo0 = C.costoInventario(D, S, H, q0)
  const lo = Math.max(20, Math.min(Q, q0) * 0.7), hi = Math.max(Q, q0) * 1.5
  const pts = Array.from({ length: 40 }, (_, i) => lo + ((hi - lo) * i) / 39)
  const cmax = Math.max(...pts.map((p) => C.costoInventario(D, S, H, p)))
  const cmin = costo0
  const X = (q) => 30 + ((q - lo) / (hi - lo)) * 500
  const Y = (c) => 130 - ((c - cmin) / (cmax - cmin || 1)) * 100
  const alto = clamp((Q / 3000) * 90, 8, 90)
  return (
    <Panel
      titulo="Lote económico (EOQ) y justo a tiempo"
      desc="Elige cuánto pedir cada vez. El EOQ equilibra el costo de pedir con el costo de mantener inventario; el JIT busca bajar el costo por pedido para trabajar con lotes pequeños."
      pie="Si reduces el costo por pedido (S), el lote óptimo se encoge: esa es la lógica del justo a tiempo."
    >
      <div className="nsim-grid">
        <div>
          <Slider label="Demanda anual (unidades)" value={D} min={1000} max={50000} step={500} onChange={setD} f={fmt} />
          <Slider label="Costo por pedido (S/)" value={S} min={5} max={500} step={5} onChange={setS} f={(v) => `S/ ${v}`} />
          <Slider label="Costo de mantener por unidad/año (S/)" value={H} min={0.5} max={10} step={0.5} onChange={setH} f={(v) => `S/ ${fmt(v, 1)}`} />
          <Slider label="Tu tamaño de lote" value={Q} min={50} max={3000} step={50} onChange={setQ} f={(v) => `${fmt(v)} u`} />
        </div>
        <div>
          <svg className="nsim-svg" viewBox="0 0 560 150" role="img" aria-label="Costo total según el lote">
            <polyline points={pts.map((q) => `${X(q)},${Y(C.costoInventario(D, S, H, q))}`).join(' ')} fill="none" stroke="#6ea8fe" strokeWidth="2.5" />
            <line x1={X(q0)} y1="20" x2={X(q0)} y2="135" stroke="#4fd19b" strokeDasharray="4 3" />
            <line x1={X(Q)} y1="20" x2={X(Q)} y2="135" stroke="#f0c56a" strokeDasharray="4 3" />
            <text x={X(q0)} y="14" textAnchor="middle" fontSize="10" fill="#4fd19b">EOQ {fmt(q0)}</text>
            <text x={X(Q)} y="148" textAnchor="middle" fontSize="10" fill="#f0c56a">Tu lote {fmt(Q)}</text>
          </svg>
          <svg className="nsim-svg" viewBox="0 0 560 110" role="img" aria-label="Nivel de inventario">
            {[0, 1, 2].map((i) => (
              <polyline key={i} points={`${20 + i * 175},${100 - alto} ${20 + (i + 1) * 175},100`} fill="none" stroke="#9b8cff" strokeWidth="2.5" />
            ))}
            <line x1="20" y1="100" x2="545" y2="100" stroke="#2a3348" />
            <text x="22" y="14" fontSize="10" fill="#94a3bd">Inventario (3 ciclos de reposición)</text>
          </svg>
          <Barra etiqueta="Tu costo anual" valor={costoQ} max={Math.max(costoQ, costo0) * 1.1} tono={costoQ <= costo0 * 1.05 ? 'good' : 'warn'} derecha={`S/ ${fmt(costoQ)}`} />
          <Barra etiqueta="Costo con EOQ" valor={costo0} max={Math.max(costoQ, costo0) * 1.1} tono="good" derecha={`S/ ${fmt(costo0)}`} />
          <Veredicto tono="info" titulo={`Pedirías ${fmt(D / Q, 1)} veces al año; con el EOQ, ${fmt(D / q0, 1)}`}>
            {costoQ > costo0 * 1.02 ? `Ahorrarías S/ ${fmt(costoQ - costo0)} al año usando el lote económico.` : 'Estás casi en el lote óptimo.'}
          </Veredicto>
        </div>
      </div>
    </Panel>
  )
}

/* ------------------------------ 18 · Liderazgo --------------------------- */
const ESTILOS = { transaccional: '📋 Transaccional', transformacional: '🔥 Transformacional', servicial: '🤲 Servicial' }
const MADUREZ = { novato: 'Equipo nuevo', competente: 'Equipo competente', experto: 'Equipo experto y autónomo' }
function SimLiderazgo() {
  const [estilo, setEstilo] = useState('transformacional')
  const [madurez, setMadurez] = useState('competente')
  const vals = C.MATRIZ_LIDERAZGO[estilo][madurez]
  const mejor = C.mejorEstilo(madurez)
  return (
    <Panel
      titulo="¿Qué estilo conviene a tu equipo?"
      desc="Elige la madurez del equipo y el estilo del líder. Los valores son un modelo didáctico (ilustrativo), no datos de una investigación."
      pie="No hay un estilo universalmente mejor: el líder eficaz adapta su estilo a la madurez del equipo y al contexto."
    >
      <h5 className="nsim-sub">Madurez del equipo</h5>
      <Chips opciones={Object.entries(MADUREZ)} valor={madurez} onChange={setMadurez} />
      <h5 className="nsim-sub">Estilo del líder</h5>
      <Chips opciones={Object.entries(ESTILOS)} valor={estilo} onChange={setEstilo} />
      <div className="nsim-lider">
        {C.METRICAS_LIDERAZGO.map((m, i) => <Barra key={m} etiqueta={m} valor={vals[i]} tono={vals[i] >= 70 ? 'good' : vals[i] >= 45 ? 'warn' : 'risk'} derecha={`${vals[i]}`} />)}
      </div>
      <Veredicto tono={estilo === mejor ? 'good' : 'info'} titulo={estilo === mejor ? 'Buen ajuste de estilo' : `Para este equipo rinde más: ${ESTILOS[mejor]}`}>
        {estilo === mejor ? 'Este estilo combina bien con la madurez de tu equipo.' : 'Prueba cambiar de estilo y compara las cuatro métricas.'}
      </Veredicto>
    </Panel>
  )
}

/* -------------------------------- Registro ------------------------------- */
export const SIMULADORES = {
  proceso: SimProceso, sociotecnico: SimSociotecnico, kpis: SimKpis, okr: SimOKR,
  smart: SimSmart, decision: SimDecision, foda: SimFoda, pestel: SimPestel,
  porter: SimPorter, vrio: SimVrio, bcg: SimBcg, canvas: SimCanvas, lean: SimLean,
  flujoValor: SimFlujoValor, restricciones: SimRestricciones, kanban: SimKanban,
  inventario: SimInventario, liderazgo: SimLiderazgo,
}

export default function SimuladorNegocio({ clave, nota }) {
  const Sim = SIMULADORES[clave]
  return Sim ? <Sim nota={nota} /> : null
}
