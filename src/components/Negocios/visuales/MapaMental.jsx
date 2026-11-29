import { useMemo, useState } from 'react'
import { envolver, recortar } from './negocioCalculos'
import { construirMapa, mapaComoArbol } from './negocioMapa'
import DiagramaPro from './DiagramasPro'
import './Visuales.css'

const COLORES = ['#6ea8fe', '#9b8cff', '#4fd19b', '#f0c56a', '#ff7a8a', '#5fd4e8', '#ff9f68', '#c58bff']

const W = 1120
const CX = W / 2
const RAMA_W = 168
const RAMA_H = 54
const HOJA_W = 200
const HOJA_H = 38
const GAP = 9
const SEP = 20

/* Reparte las ramas a izquierda y derecha equilibrando el número de hojas. */
function repartir(ramas, cerradas) {
  const lados = { izq: [], der: [] }
  const peso = { izq: 0, der: 0 }
  ramas.forEach((r, i) => {
    const n = cerradas.has(r.id) ? 1 : r.hojas.length
    const lado = peso.der <= peso.izq ? 'der' : 'izq'
    lados[lado].push({ rama: r, color: COLORES[i % COLORES.length] })
    peso[lado] += n
  })
  return lados
}

function disponer(lados, cerradas) {
  const bloques = (lista) =>
    lista.map((it) => {
      const abierta = !cerradas.has(it.rama.id)
      const hojasH = abierta ? it.rama.hojas.length * (HOJA_H + GAP) - GAP : 0
      return { ...it, abierta, h: Math.max(RAMA_H, hojasH), hojasH }
    })
  const izq = bloques(lados.izq)
  const der = bloques(lados.der)
  const alto = (b) => b.reduce((a, x) => a + x.h, 0) + Math.max(0, b.length - 1) * SEP
  const H = Math.max(alto(izq), alto(der), 220) + 50
  const colocar = (lista, signo) => {
    let y = (H - alto(lista)) / 2
    return lista.map((b) => {
      const by = y + b.h / 2
      const hy0 = y + (b.h - b.hojasH) / 2
      y += b.h + SEP
      const xRama = signo > 0 ? CX + 135 : CX - 135 - RAMA_W
      const xHoja = signo > 0 ? CX + 135 + RAMA_W + 44 : CX - 135 - RAMA_W - 44 - HOJA_W
      return {
        ...b, signo, by, xRama, xHoja,
        hojas: b.abierta
          ? b.rama.hojas.map((h, i) => ({ ...h, y: hy0 + i * (HOJA_H + GAP) + HOJA_H / 2 }))
          : [],
      }
    })
  }
  return { H, items: [...colocar(der, 1), ...colocar(izq, -1)] }
}

const Texto = ({ x, y, lineas, tam = 12, peso = 600, ancla = 'middle', fill = '#fff' }) =>
  lineas.map((l, k) => (
    <text key={k} x={x} y={y + (k - (lineas.length - 1) / 2) * (tam + 2) + tam / 3}
      textAnchor={ancla} fontSize={tam} fontWeight={peso} fill={fill}>{l}</text>
  ))

export default function MapaMental({ nota }) {
  const mapa = useMemo(() => construirMapa(nota), [nota])
  const [cerradas, setCerradas] = useState(() => new Set())
  const [sel, setSel] = useState(null)
  const [vista, setVista] = useState('mapa')

  const lados = useMemo(() => repartir(mapa.ramas, cerradas), [mapa, cerradas])
  const { H, items } = useMemo(() => disponer(lados, cerradas), [lados, cerradas])
  const alternar = (id) =>
    setCerradas((prev) => {
      const sig = new Set(prev)
      sig.has(id) ? sig.delete(id) : sig.add(id)
      return sig
    })

  if (!mapa.ramas.length) {
    return <p className="nv-vacio">Este apunte aún no tiene secciones para mapear.</p>
  }

  const cy = H / 2
  const activar = (fn) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }

  return (
    <div className="nv-mapa">
      <div className="nv-toolbar">
        <div className="nv-seg" role="group" aria-label="Tipo de vista">
          <button type="button" className={vista === 'mapa' ? 'is-on' : ''} onClick={() => setVista('mapa')}>🗺️ Mapa mental</button>
          <button type="button" className={vista === 'arbol' ? 'is-on' : ''} onClick={() => setVista('arbol')}>🌳 Árbol de clasificación</button>
        </div>
        {vista === 'mapa' && (
          <div className="nv-seg">
            <button type="button" onClick={() => setCerradas(new Set())}>Expandir todo</button>
            <button type="button" onClick={() => setCerradas(new Set(mapa.ramas.map((r) => r.id)))}>Contraer todo</button>
          </div>
        )}
      </div>

      {vista === 'arbol' ? (
        <DiagramaPro d={mapaComoArbol(mapa)} />
      ) : (
        <>
          <div className="nv-scroll">
            <svg className="nv-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mapa mental de ${mapa.centro.titulo}`}>
              {items.map((b) => {
                const xi = CX + b.signo * 85
                const xr = b.signo > 0 ? b.xRama : b.xRama + RAMA_W
                const xo = b.signo > 0 ? b.xRama + RAMA_W : b.xRama
                const xh = b.signo > 0 ? b.xHoja : b.xHoja + HOJA_W
                return (
                  <g key={b.rama.id}>
                    <path d={`M${xi} ${cy} C${(xi + xr) / 2} ${cy} ${(xi + xr) / 2} ${b.by} ${xr} ${b.by}`} fill="none" stroke={b.color} strokeWidth="2.4" opacity="0.8" />
                    {b.hojas.map((h) => (
                      <path key={h.label} d={`M${xo} ${b.by} C${(xo + xh) / 2} ${b.by} ${(xo + xh) / 2} ${h.y} ${xh} ${h.y}`} fill="none" stroke={b.color} strokeWidth="1.5" opacity="0.55" />
                    ))}
                  </g>
                )
              })}

              <g>
                <rect x={CX - 85} y={cy - 46} width="170" height="92" rx="22" fill="#1d2b4a" stroke="#6ea8fe" strokeWidth="2" />
                <text x={CX} y={cy - 22} textAnchor="middle" fontSize="22">{mapa.centro.icon}</text>
                <Texto x={CX} y={cy + 12} lineas={envolver(mapa.centro.titulo, 20, 3)} tam={11.5} peso={800} />
              </g>

              {items.map((b) => (
                <g key={`n-${b.rama.id}`}>
                  <g role="button" tabIndex={0} className="nv-rama" aria-expanded={b.abierta}
                    onClick={() => alternar(b.rama.id)} onKeyDown={activar(() => alternar(b.rama.id))}>
                    <rect x={b.xRama} y={b.by - RAMA_H / 2} width={RAMA_W} height={RAMA_H} rx="14" fill="#171e2c" stroke={b.color} strokeWidth="2" />
                    <Texto x={b.xRama + RAMA_W / 2} y={b.by} lineas={envolver(`${b.rama.icon} ${b.rama.titulo}`, 21, 2)} tam={13} peso={800} />
                    <text x={b.xRama + (b.signo > 0 ? RAMA_W - 11 : 11)} y={b.by + 4} textAnchor="middle" fontSize="11" fill={b.color}>{b.abierta ? '−' : '+'}</text>
                  </g>
                  {b.hojas.map((h) => {
                    const activa = sel?.rama === b.rama.id && sel?.label === h.label
                    const elegir = () => setSel({ rama: b.rama.id, titulo: b.rama.titulo, color: b.color, ...h })
                    return (
                      <g key={h.label} role="button" tabIndex={0} className="nv-hoja" onClick={elegir} onKeyDown={activar(elegir)}>
                        <title>{h.detalle}</title>
                        <rect x={b.xHoja} y={h.y - HOJA_H / 2} width={HOJA_W} height={HOJA_H} rx="9" fill={activa ? '#25324f' : '#141a27'} stroke={b.color} strokeWidth={activa ? 2 : 1} />
                        <Texto x={b.xHoja + HOJA_W / 2} y={h.y} lineas={envolver(h.label, 30, 2)} tam={11.5} peso={500} fill="#dbe4f5" />
                      </g>
                    )
                  })}
                </g>
              ))}
            </svg>
          </div>
          <div className={`nv-detalle ${sel ? 'is-on' : ''}`} style={sel ? { '--c': sel.color } : undefined} aria-live="polite">
            {sel ? (
              <>
                <small>{sel.titulo}</small>
                <strong>{sel.label}</strong>
                <p>{recortar(sel.detalle, 420)}</p>
              </>
            ) : (
              <span>👆 Toca una idea para leerla completa. Toca una rama para plegarla.</span>
            )}
          </div>
        </>
      )}
    </div>
  )
}
