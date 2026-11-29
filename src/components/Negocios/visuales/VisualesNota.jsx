import { useState } from 'react'
import NegocioDiagrama from '../NegocioDiagrama'
import SimuladorNegocio from './SimuladoresNegocio'
import MapaMental from './MapaMental'
import { VISUALES_POR_NOTA } from './diagramasNegocio'
import { cobertura, limpiar, esBloque, repasar } from './negocioCalculos'
import './Visuales.css'

/* Estudio activo: el estudiante responde con sus palabras y se comprueba
   cuántos términos clave de la definición aparecen. Guarda un repaso espaciado. */
function EstudioActivo({ nota }) {
  const [resp, setResp] = useState('')
  const [revisado, setRevisado] = useState(false)
  const [caja, setCaja] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`negocio-repaso-${nota.id}`))?.caja ?? 1 } catch { return 1 }
  })
  const base = (nota.definicion ?? []).filter((t) => !esBloque(t))
  const terminos = [...new Set(
    base.join(' ').match(/\*\*([^*]{3,40})\*\*/g)?.map((x) => limpiar(x)) ?? [],
  )].slice(0, 6)
  const res = cobertura(resp, terminos)

  const marcar = (acierto) => {
    const est = repasar({ caja }, acierto)
    setCaja(est.caja)
    try { localStorage.setItem(`negocio-repaso-${nota.id}`, JSON.stringify(est)) } catch { /* sin almacenamiento */ }
  }

  return (
    <div className="vestudio">
      <strong>📝 Explica «{limpiar(nota.titulo ?? '')}» con tus palabras</strong>
      <textarea rows={4} value={resp} onChange={(e) => { setResp(e.target.value); setRevisado(false) }} placeholder="Escribe tu definición sin mirar el apunte…" />
      <div className="nv-seg">
        <button type="button" onClick={() => setRevisado(true)} disabled={!resp.trim()}>Comprobar</button>
      </div>
      {revisado && (
        terminos.length ? (
          <div className="vestudio__terms">
            {res.vistos.map((t) => <span key={t} className="ok">✔ {t}</span>)}
            {res.faltan.map((t) => <span key={t} className="no">✘ {t}</span>)}
          </div>
        ) : <small>Este apunte no tiene términos clave marcados en la definición.</small>
      )}
      <div className="nv-seg" role="group" aria-label="¿Lo recordaste?">
        <button type="button" onClick={() => marcar('si')}>Lo sabía</button>
        <button type="button" onClick={() => marcar('dude')}>Dudé</button>
        <button type="button" onClick={() => marcar('no')}>No lo sabía</button>
        <small>Caja de repaso: {caja}/5</small>
      </div>
    </div>
  )
}

export default function VisualesNota({ nota }) {
  const v = VISUALES_POR_NOTA[nota.id] ?? {}
  const tabs = [
    v.diagramas?.length && ['diagramas', '🧭 Diagramas'],
    v.sim && ['sim', '🎛 Simulador'],
    ['mapa', '🗺 Mapa mental'],
    ['estudio', '🧠 Estudio activo'],
  ].filter(Boolean)
  const [tab, setTab] = useState(tabs[0][0])

  return (
    <section className="vnota">
      <div className="vnota__tabs" role="tablist">
        {tabs.map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{n}</button>
        ))}
      </div>
      {tab === 'diagramas' && (
        <div className="vnota__diagramas">
          {v.diagramas.map((id) => <NegocioDiagrama key={id} tipo={id} />)}
        </div>
      )}
      {tab === 'sim' && <SimuladorNegocio clave={v.sim} nota={nota} />}
      {tab === 'mapa' && <MapaMental nota={nota} />}
      {tab === 'estudio' && <EstudioActivo nota={nota} />}
    </section>
  )
}
