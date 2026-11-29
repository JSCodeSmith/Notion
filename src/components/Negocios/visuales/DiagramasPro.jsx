import { envolver } from './negocioCalculos'
import './Visuales.css'

/* Variantes nuevas de NegocioDiagrama. Las antiguas (hub, flow, steps, layers,
   compare, grid, duo-grid, loop) siguen en NegocioDiagrama.jsx. */
export const VARIANTES_PRO = new Set([
  'matrix', 'cycle', 'swimlane', 'sipoc', 'ishikawa',
  'tree', 'pyramid', 'canvas', 'table',
])

/* ------------------------------ Matriz 2×2 ------------------------------ */
function Matriz({ d }) {
  return (
    <div className="ndp-matrix">
      {d.ejeY && (
        <div className="ndp-matrix__y" aria-hidden="true">
          <span>{d.ejeY.arriba}</span>
          <b>{d.ejeY.titulo}</b>
          <span>{d.ejeY.abajo}</span>
        </div>
      )}
      <div className="ndp-matrix__body">
        <div className="ndp-matrix__grid">
          {d.celdas.map((c) => (
            <article key={c.titulo} className={`ndp-cell is-${c.tono ?? 'info'}`}>
              <span className="ndp-cell__icon">{c.icon}</span>
              <strong>{c.titulo}</strong>
              <p>{c.texto}</p>
            </article>
          ))}
        </div>
        {d.ejeX && (
          <div className="ndp-matrix__x" aria-hidden="true">
            <span>{d.ejeX.izq}</span>
            <b>{d.ejeX.titulo}</b>
            <span>{d.ejeX.der}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* -------------------------------- Ciclo ---------------------------------- */
function Ciclo({ d, tipo }) {
  const n = d.pasos.length
  const cx = 260, cy = 190, rx = 180, ry = 120
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n
  const punto = (a, k = 1) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]
  const id = `ndp-arrow-${tipo ?? d.titulo.replace(/[^a-z0-9]+/gi, '-')}-${n}` // <-- ÚNICO
  return (
    <>
      <svg className="ndp-cycle" viewBox="0 0 520 390" role="img" aria-label={d.titulo}>
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#6ea8fe" />
          </marker>
        </defs>
        {d.pasos.map((_, i) => {
          const a1 = ang(i) + 0.42
          const a2 = ang((i + 1) % n) - 0.42
          const aMid = ang(i) + Math.PI / n
          const [x1, y1] = punto(a1)
          const [x2, y2] = punto(a2)
          const [qx, qy] = punto(aMid, 1.18)
          return (
            <path key={i} d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`}
              fill="none" stroke="#6ea8fe" strokeWidth="2" markerEnd={`url(#${id})`} opacity="0.85" />
          )
        })}
        <circle cx={cx} cy={cy} r="52" fill="#151c2c" stroke="#3a5488" />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="26">{d.centro?.icon}</text>
        {envolver(d.centro?.titulo ?? '', 14, 2).map((l, k) => (
          <text key={k} x={cx} y={cy + 18 + k * 12} textAnchor="middle" fontSize="10" fill="#dbe4f5" fontWeight="700">{l}</text>
        ))}
        {d.pasos.map((p, i) => {
          const [x, y] = punto(ang(i))
          return (
            <g key={p.titulo}>
              <circle cx={x} cy={y} r="31" fill="#1d2537" stroke="#6ea8fe" strokeWidth="1.5" />
              <text x={x} y={y + 8} textAnchor="middle" fontSize="22">{p.icon}</text>
              <text x={x - 22} y={y - 22} textAnchor="middle" fontSize="11" fontWeight="800" fill="#9b8cff">{i + 1}</text>
              <text x={x} y={y + (Math.sin(ang(i)) > 0.5 ? 50 : -39)} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{p.titulo}</text>
            </g>
          )
        })}
      </svg>
      <ol className="ndp-cycle__list">
        {d.pasos.map((p, i) => (
          <li key={p.titulo}>
            <b>{i + 1}. {p.titulo}</b>
            <span>{p.texto}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

/* ------------------------------- Swimlane -------------------------------- */
function Carriles({ d }) {
  const LABEL = 118, COL = 132, LANE = 98
  const W = LABEL + d.pasos.length * COL + 10
  const H = d.carriles.length * LANE
  const pos = d.pasos.map((p, i) => ({
    x: LABEL + i * COL + COL / 2,
    y: p.carril * LANE + LANE / 2,
    w: p.tipo === 'inicio' || p.tipo === 'fin' ? 44 : 112,
  }))
  const id = `ndp-sl-${d.titulo.length}`
  const salidas = (p, i) => p.sig ?? (i < d.pasos.length - 1 ? [{ a: i + 1 }] : [])
  return (
    <div className="ndp-scroll">
      <svg className="ndp-swim" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: W }} role="img" aria-label={d.titulo}>
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#94a3bd" />
          </marker>
        </defs>
        {d.carriles.map((c, i) => (
          <g key={c.nombre}>
            <rect x="0" y={i * LANE} width={W} height={LANE} fill={i % 2 ? '#141a27' : '#171e2c'} stroke="#2a3348" />
            <rect x="0" y={i * LANE} width={LABEL - 8} height={LANE} fill="#1b2538" stroke="#2a3348" />
            <text x={(LABEL - 8) / 2} y={i * LANE + LANE / 2 - 6} textAnchor="middle" fontSize="20">{c.icon}</text>
            {envolver(c.nombre, 13, 2).map((l, k) => (
              <text key={k} x={(LABEL - 8) / 2} y={i * LANE + LANE / 2 + 14 + k * 12} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#dbe4f5">{l}</text>
            ))}
          </g>
        ))}
        {d.pasos.map((p, i) =>
          salidas(p, i).map((s, k) => {
            const a = pos[i], b = pos[s.a]
            const x1 = a.x + a.w / 2, x2 = b.x - b.w / 2
            const xm = (x1 + x2) / 2
            const path = a.y === b.y ? `M${x1} ${a.y} H${x2}` : `M${x1} ${a.y} H${xm} V${b.y} H${x2}`
            return (
              <g key={`${i}-${k}`}>
                <path d={path} fill="none" stroke="#94a3bd" strokeWidth="1.6" markerEnd={`url(#${id})`} />
                {s.etiqueta && (
                  <text x={a.y === b.y ? (x1 + x2) / 2 : xm + 5} y={a.y === b.y ? a.y - 7 : (a.y + b.y) / 2}
                    textAnchor={a.y === b.y ? 'middle' : 'start'} fontSize="10.5" fontWeight="800" fill="#f0c56a">{s.etiqueta}</text>
                )}
              </g>
            )
          }),
        )}
        {d.pasos.map((p, i) => {
          const { x, y, w } = pos[i]
          if (p.tipo === 'inicio' || p.tipo === 'fin') {
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="17" fill={p.tipo === 'inicio' ? '#16382b' : '#3a1a22'}
                  stroke={p.tipo === 'inicio' ? '#4fd19b' : '#ff7a8a'} strokeWidth={p.tipo === 'fin' ? 3 : 1.5} />
                {envolver(p.titulo, 16, 2).map((l, k) => (
                  <text key={k} x={x} y={y + 32 + k * 11} textAnchor="middle" fontSize="10" fill="#b9c6de">{l}</text>
                ))}
              </g>
            )
          }
          const lineas = envolver(p.titulo, p.tipo === 'decision' ? 14 : 17, 3)
          const y0 = y - (lineas.length - 1) * 6.5
          return (
            <g key={i}>
              {p.tipo === 'decision' ? (
                <polygon points={`${x},${y - 40} ${x + w / 2},${y} ${x},${y + 40} ${x - w / 2},${y}`} fill="#2b2a1a" stroke="#f0c56a" strokeWidth="1.5" />
              ) : (
                <rect x={x - w / 2} y={y - 28} width={w} height="56" rx="10" fill="#1d2740" stroke="#6ea8fe" strokeWidth="1.4" />
              )}
              {lineas.map((l, k) => (
                <text key={k} x={x} y={y0 + k * 13 + 4} textAnchor="middle" fontSize="10.5" fill="#fff" fontWeight="600">{l}</text>
              ))}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* --------------------------------- SIPOC --------------------------------- */
function Sipoc({ d }) {
  return (
    <div className="ndp-sipoc">
      {d.columnas.map((c, i) => (
        <div key={c.titulo} className={`ndp-sipoc__col ${c.titulo.startsWith('P') ? 'is-core' : ''}`}>
          <h5><b>{c.titulo[0]}</b>{c.titulo.slice(1)}</h5>
          <ul>{c.items.map((it) => <li key={it}>{it}</li>)}</ul>
          {i < d.columnas.length - 1 && <span className="ndp-sipoc__arrow" aria-hidden="true">→</span>}
        </div>
      ))}
    </div>
  )
}

/* -------------------------------- Ishikawa ------------------------------- */
function Ishikawa({ d }) {
  const W = 940, H = 440, SY = 220
  const arriba = d.causas.filter((_, i) => i % 2 === 0)
  const abajo = d.causas.filter((_, i) => i % 2 === 1)
  const hueso = (c, i, sup) => {
    const ax = 230 + i * 230
    const x0 = ax - 90, y0 = sup ? 38 : H - 38
    const huesoX = (y) => x0 + ((y - y0) / (SY - y0)) * (ax - x0)
    return (
      <g key={c.categoria}>
        <line x1={x0} y1={y0} x2={ax} y2={SY} stroke="#6ea8fe" strokeWidth="2" />
        <rect x={x0 - 62} y={y0 - (sup ? 26 : -2)} width="124" height="24" rx="12" fill="#2a3f69" stroke="#6ea8fe" />
        <text x={x0} y={y0 - (sup ? 10 : -18)} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fff">{c.categoria}</text>
        {c.items.slice(0, 4).map((it, j) => {
          const y = sup ? 74 + j * 30 : H - 74 - j * 30
          const x = huesoX(y)
          return (
            <g key={it}>
              <line x1={x - 104} y1={y} x2={x} y2={y} stroke="#2a3348" />
              <text x={x - 100} y={y - 5} fontSize="10.5" fill="#c4d0e5">{it}</text>
            </g>
          )
        })}
      </g>
    )
  }
  return (
    <div className="ndp-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: 760 }} className="ndp-fish" role="img" aria-label={d.titulo}>
        <line x1="30" y1={SY} x2="735" y2={SY} stroke="#9b8cff" strokeWidth="3.5" />
        <polygon points={`735,${SY - 10} 755,${SY} 735,${SY + 10}`} fill="#9b8cff" />
        <rect x="755" y={SY - 40} width="170" height="80" rx="14" fill="#3a1a22" stroke="#ff7a8a" strokeWidth="1.6" />
        <text x="840" y={SY - 18} textAnchor="middle" fontSize="10" fontWeight="800" fill="#ff7a8a" letterSpacing="1.5">EFECTO</text>
        {envolver(d.efecto, 20, 3).map((l, k) => (
          <text key={k} x="840" y={SY + k * 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{l}</text>
        ))}
        {arriba.map((c, i) => hueso(c, i, true))}
        {abajo.map((c, i) => hueso(c, i, false))}
      </svg>
    </div>
  )
}

/* --------------------------------- Árbol --------------------------------- */
const Nodo = ({ n }) => (
  <li>
    <div className="ndp-node">
      {n.icon && <span>{n.icon}</span>}
      <strong>{n.titulo}</strong>
      {n.texto && <small>{n.texto}</small>}
    </div>
    {n.hijos?.length > 0 && (
      <ul>{n.hijos.map((h, i) => <Nodo key={`${h.titulo}-${i}`} n={h} />)}</ul>
    )}
  </li>
)
const Arbol = ({ d }) => (
  <div className="ndp-scroll">
    <div className="ndp-tree"><ul><Nodo n={d.raiz} /></ul></div>
  </div>
)

/* -------------------------------- Pirámide ------------------------------- */
const Piramide = ({ d }) => (
  <div className="ndp-pyr">
    {d.niveles.map((n, i) => (
      <div key={n.titulo} className="ndp-pyr__row"
        style={{ '--w': `${34 + (i * 66) / Math.max(1, d.niveles.length - 1)}%`, '--i': i }}>
        <div className="ndp-pyr__bar"><span>{n.icon}</span><strong>{n.titulo}</strong></div>
        <p>{n.texto}</p>
      </div>
    ))}
  </div>
)

/* ---------------------------- Business Model Canvas ---------------------- */
const AREAS = {
  socios: 's', actividades: 'a', recursos: 'q', propuesta: 'p',
  relaciones: 'r', canales: 'n', segmentos: 'c', costos: 'o', ingresos: 'i',
}
const Lienzo = ({ d }) => (
  <div className="ndp-canvas">
    {Object.entries(d.bloques).map(([k, b]) => (
      <article key={k} className={`ndp-canvas__box ${k === 'propuesta' ? 'is-core' : ''}`} style={{ gridArea: AREAS[k] }}>
        <h5><span>{b.icon}</span> {b.titulo}</h5>
        <ul>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
      </article>
    ))}
  </div>
)

/* --------------------------------- Tabla --------------------------------- */
const Tabla = ({ d }) => (
  <div className="ndp-scroll">
    <table className="ndp-table">
      <thead><tr><th />{d.columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>
        {d.filas.map((f) => (
          <tr key={f.titulo}>
            <th>{f.titulo}</th>
            {f.celdas.map((c, i) => (
              <td key={i} className={c === '●' || c === 'A' || c === 'B' || c === 'C' ? 'is-on' : ''}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const RENDER = {
  matrix: Matriz, cycle: Ciclo, swimlane: Carriles, sipoc: Sipoc,
  ishikawa: Ishikawa, tree: Arbol, pyramid: Piramide, canvas: Lienzo, table: Tabla,
}

export default function DiagramaPro({ d, tipo }) {
  const Cuerpo = RENDER[d.variante]
  if (!Cuerpo) return null
  const claveTipo = tipo ?? d.variante
  return (
    <figure className={`ndg ndg--pro ndg--${d.variante}`}>
      <header className="ndg__head">
        <span className="ndg__kicker">{d.kicker}</span>
        <h4 className="ndg__title">{d.titulo}</h4>
      </header>
      <Cuerpo d={d} tipo={claveTipo} />

      {d.pie && <figcaption className="ndg__pie">💡 {d.pie}</figcaption>}
    </figure>
  )
}