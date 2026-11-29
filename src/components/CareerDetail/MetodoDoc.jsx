import { useState } from 'react'
import CodeBlock from '../CodeBlock/CodeBlock'
import SimuladorBusqueda from '../SimuladorBusqueda/SimuladorBusqueda'
import './MetodoFindDoc.css' // reutiliza los mismos estilos (.doc-card, .quiz-btn, etc.)

import SimuladorMutador from '../SimuladorMutador/SimuladorMutador'
import SimuladorUtilidad from '../SimuladorUtilidad/SimuladorUtilidad'
import SimuladorString from '../SimuladorString/SimuladorString'
import SimuladorNumero from '../SimuladorNumero/SimuladorNumero'
import SimuladorFecha from '../SimuladorFecha/SimuladorFecha'
import SimuladorJSON from '../SimuladoresJS/SimuladorJSON'
import SimuladorTemporizador from '../SimuladoresJS/SimuladorTemporizador'
import SimuladorPromesa from '../SimuladoresJS/SimuladorPromesa'
import SimuladorWebAPI from '../SimuladoresJS/SimuladorWebAPI'
import SimuladorHistorial from '../SimuladoresJS/SimuladorHistorial'
import SimuladorPerformance from '../SimuladoresJS/SimuladorPerformance'
import SimuladorNotificaciones from '../SimuladoresJS/SimuladorNotificaciones'
import SimuladorFileReader from '../SimuladoresJS/SimuladorFileReader'
import SimuladorFullscreen from '../SimuladoresJS/SimuladorFullscreen'
import SimuladorNavegador from '../SimuladoresJS/SimuladorNavegador'
import SimuladorDOM from '../SimuladoresDOM/SimuladorDOM'
import SimuladorEventos from '../SimuladoresDOM/SimuladorEventos'
import SimuladorDialogos from '../SimuladoresDOM/SimuladorDialogos'
import SimuladorMedia from '../SimuladoresDOM/SimuladorMedia'
import SimuladorGeo from '../SimuladoresDOM/SimuladorGeo'
import SimuladorMath from '../SimuladoresJS/SimuladorMath'
import SimuladorStorage from '../SimuladoresJS/SimuladorStorage'
import SimuladorEstilos from '../SimuladoresJS/SimuladorEstilos'
import SimuladorIntl from '../SimuladoresJS/SimuladorIntl'
import SimuladorVoz from '../SimuladoresJS/SimuladorVoz'
import SimuladorMedios from '../SimuladoresJS/SimuladorMedios'
import SimuladorRed from '../SimuladoresJS/SimuladorRed'
import ReduceLab from '../ReduceLab/ReduceLab'
import ReduceExtras from '../ReduceExtras/ReduceExtras'
import AdvancedGame from '../AdvancedGame/AdvancedGame'
import { ADVANCED_GAME_IDS } from '../AdvancedGame/gameConfigs'
import EntornoApunte from '../ApunteLab/EntornoApunte'
import MisionApunte from '../ApunteLab/MisionApunte'
import QuizApunte from '../SimuladorFind/QuizApunte'

import SimuladorFindDiagrama from '../SimuladorFind/SimuladorFindDiagrama' // <-- NUEVA IMPORTACIÓN

/* Herramientas interactivas de Palabras reservadas, Estructuras y Eventos. */
import TrazaEstructura from '../Estructuras/TrazaEstructura'
import ScopeHoisting from '../Estructuras/ScopeHoisting'
import EditorEstructura from '../Estructuras/EditorEstructura'
import BugsEstructura from '../Estructuras/BugsEstructura'
import ArbolRelacion from '../Estructuras/ArbolRelacion'
import DiagramaAnalogia from '../Estructuras/DiagramaAnalogia'
import QuizReto from '../Estructuras/QuizReto'
import SimuladorEvento from '../Estructuras/SimuladorEvento'

import DiagramaMetodo from '../SimuladorMetodos/DiagramaMetodo'
import SimuladorMetodo from '../SimuladorMetodos/SimuladorMetodo'
import EntornoPruebaMetodo from '../SimuladorMetodos/EntornoPruebaMetodo'
import MisionMetodo from '../SimuladorMetodos/MisionMetodo'
import SandboxMetodo from '../SimuladorMetodos/SandboxMetodo'
import DiagramaComparativo from '../SimuladorMetodos/DiagramaComparativo'
import QuizMetodo from '../SimuladorMetodos/QuizMetodo'
import JuegosEmbebidos from '../SimuladorMetodos/juegos/JuegosEmbebidos'
import { JUEGOS_APUNTES } from '../SimuladorMetodos/juegosApuntes'
import { ARRAY_METHOD_IDS } from '../SimuladorMetodos/metodosMeta'
import { METODOS_ARRAYS } from '../../data/carreras'


/* Claves de simulador que este componente sabe renderizar. */
const SIMULADORES_CONOCIDOS = new Set([
  'mutador',
  'utilidad',
  'string',
  'numero',
  'fecha',
  'json',
  'temporizador',
  'promesa',
  'webapi',
  'history',
  'performance',
  'notification',
  'push',
  'filereader',
  'fullscreen',
  'share',
  'clipboard',
  'cookie',
  'dom',
  'eventos',
  'dialogos',
  'media',
  'geo',
  'math',
  'intl',
  'storage',
  'estilos',
  'voz',
  'medios',
  'red',
  'reduce-lab',
  'fisica',
])

/* Elige el simulador según el campo `simulador` del método.
   `simuladores` permite inyectar simuladores propios desde otras secciones. */
function Simulador({ metodo, simuladores = {} }) {
  
  const IDS_BUSQUEDA = new Set(
    METODOS_ARRAYS.flatMap((g) => g.metodos.map((m) => m.id))
  )
  const Propio = simuladores[metodo.simulador]

  if (Propio) return <Propio key={metodo.id} metodoId={metodo.id} />

  switch (metodo.simulador) {
    case 'mutador':
      return <SimuladorMutador key={metodo.id} metodoId={metodo.id} />
    case 'utilidad':
      return <SimuladorUtilidad key={metodo.id} metodoId={metodo.id} />
    case 'string':
      return <SimuladorString key={metodo.id} metodoId={metodo.id} />
    case 'numero':
      return <SimuladorNumero key={metodo.id} metodoId={metodo.id} />
    case 'fecha':
      return <SimuladorFecha key={metodo.id} metodoId={metodo.id} />
    case 'json':
      return <SimuladorJSON key={metodo.id} metodoId={metodo.id} />
    case 'temporizador':
      return <SimuladorTemporizador key={metodo.id} metodoId={metodo.id} />
    case 'promesa':
      return <SimuladorPromesa key={metodo.id} metodoId={metodo.id} />
    case 'webapi':
      return <SimuladorWebAPI key={metodo.id} metodoId={metodo.id} />
    case 'history':
      return <SimuladorHistorial key={metodo.id} metodoId={metodo.id} />
    case 'performance':
      return <SimuladorPerformance key={metodo.id} metodoId={metodo.id} />
    case 'notification':
    case 'push':
      return <SimuladorNotificaciones key={metodo.id} metodoId={metodo.id} />
    case 'filereader':
      return <SimuladorFileReader key={metodo.id} metodoId={metodo.id} />
    case 'fullscreen':
      return <SimuladorFullscreen key={metodo.id} metodoId={metodo.id} />
    case 'share':
    case 'clipboard':
    case 'cookie':
      return <SimuladorNavegador key={metodo.id} metodoId={metodo.id} />
    case 'dom':
      return <SimuladorDOM key={metodo.id} metodoId={metodo.id} />
    case 'eventos':
      return <SimuladorEventos key={metodo.id} metodoId={metodo.id} />
    case 'dialogos':
      return <SimuladorDialogos key={metodo.id} metodoId={metodo.id} />
    case 'media':
      return <SimuladorMedia key={metodo.id} metodoId={metodo.id} />
    case 'geo':
      return <SimuladorGeo key={metodo.id} metodoId={metodo.id} />
    case 'math':
      return <SimuladorMath key={metodo.id} metodoId={metodo.id} />
    case 'intl':
      return <SimuladorIntl key={metodo.id} metodoId={metodo.id} />
    case 'storage':
      return <SimuladorStorage key={metodo.id} metodoId={metodo.id} />
    case 'estilos':
      return <SimuladorEstilos key={metodo.id} metodoId={metodo.id} />
    case 'voz':
      return <SimuladorVoz key={metodo.id} metodoId={metodo.id} />
    case 'medios':
      return <SimuladorMedios key={metodo.id} metodoId={metodo.id} />
    case 'red':
      return <SimuladorRed key={metodo.id} metodoId={metodo.id} />
   case 'reduce-lab':
      return <ReduceLab key={metodo.id} />

    case "fisica" :
        return null
    default:
      return IDS_BUSQUEDA.has(metodo.id)
        ? <SimuladorBusqueda key={metodo.id} metodoId={metodo.id} />
        : null
  }
}

/* Prepara el banco de preguntas para el Quiz de repaso activo.
   Añade pistas y explicaciones cuando el apunte no las trae. */
const escaparHtml = (texto) =>
  String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const preguntasRepaso = (metodo) =>
  (metodo.quiz ?? []).map((pregunta) => {
    const correcta = pregunta.opciones?.[pregunta.correcta] ?? ''
    return {
      ...pregunta,
      pista:
        pregunta.pista ??
        `Repasa «¿Qué es?» y «¿Cómo funciona?» de ${metodo.titulo ?? 'este apunte'}.`,
      explicacionOk:
        pregunta.explicacionOk ??
        `<p>✅ Correcto: <strong>${escaparHtml(correcta)}</strong>.</p>`,
      explicacionFail:
        pregunta.explicacionFail ??
        `<p>❌ La respuesta correcta es <strong>${escaparHtml(correcta)}</strong>. Vuelve al apunte y contrasta la idea antes de reintentar.</p>`,
    }
  })

/* ---------- Texto con **negrita**, *cursiva* y `código` ---------- */
export function Inline({ text }) {
  const partes = text.split(/(\*\*.+?\*\*|`[^`]+`|\*[^*]+\*)/g)
  return partes.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}><Inline text={p.slice(2, -2)} /></strong>
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>
    return p
  })
}

/* ---------- Lista (items: string o { texto, code, nota }) ---------- */
export function Lista({ items, ordenada = false }) {
  const Tag = ordenada ? 'ol' : 'ul'
  return (
    <Tag>
      {items.map((it, i) => {
        const o = typeof it === 'string' ? { texto: it } : it
        return (
          <li key={i}>
            <Inline text={o.texto} />
            {o.code && <div style={{ margin: '8px 0' }}><CodeBlock code={o.code} /></div>}
            {o.nota && <p className="code-caption"><Inline text={o.nota} /></p>}
          </li>
        )
      })}
    </Tag>
  )
}

export function Contenido({ data }) {
  return Array.isArray(data) ? <Lista items={data} /> : <p><Inline text={data} /></p>
}

export function Quiz({ preguntas }) {
  const [actual, setActual] = useState(0)
  const [respuestas, setRespuestas] = useState([])
  const [terminado, setTerminado] = useState(false)

  const responder = (idx) => {
    setRespuestas([...respuestas, idx])
    if (actual < preguntas.length - 1) setActual(actual + 1)
    else setTerminado(true)
  }
  const reiniciar = () => {
    setActual(0)
    setRespuestas([])
    setTerminado(false)
  }
  const puntos = respuestas.reduce((acc, r, i) => (r === preguntas[i].correcta ? acc + 1 : acc), 0)

  return (
    <div className="doc-card doc-card--full doc-card--quiz" style={{ marginTop: '24px' }}>
      <h3>🧪 Quiz ({preguntas.length} preguntas)</h3>
      {!terminado ? (
        <>
          <div className="quiz-progress">Pregunta {actual + 1} de {preguntas.length}</div>
          <p className="quiz-question">{preguntas[actual].pregunta}</p>
          <div className="quiz-options">
            {preguntas[actual].opciones.map((op, idx) => (
              <button key={idx} className="quiz-btn" onClick={() => responder(idx)}>{op}</button>
            ))}
          </div>
        </>
      ) : (
        <div className="quiz-result">
          <h2>Completado</h2>
          <p className="score-text">Aciertos: <strong>{puntos}</strong> / {preguntas.length}</p>
          <div className="quiz-review">
            {preguntas.map((q, i) => {
              const ok = respuestas[i] === q.correcta
              return (
                <div key={q.id} className={`review-item ${ok ? 'correct' : 'wrong'}`}>
                  <span>{ok ? '✅' : '❌'} Pregunta {i + 1}</span>
                </div>
              )
            })}
          </div>
          <button className="sim-btn primary" onClick={reiniciar} style={{ marginTop: '16px' }}>
            🔄 Reintentar
          </button>
        </div>
      )}
    </div>
  )
}

export default function MetodoDoc({ metodo, onBack, simuladores }) {
  const esFisica = metodo.curso === 'cinematica'
  const esMetodoArray = ARRAY_METHOD_IDS.has(metodo.id) && metodo.id !== 'find'
  const esEstructura = metodo.categoria === 'Palabras Reservadas y Estructuras'
  const esEvento = Boolean(metodo.evento)

  const conLaboratorio = esEstructura || esEvento
  const tieneSimulador = Boolean(
    metodo.simulador &&
      (simuladores?.[metodo.simulador] ||
        SIMULADORES_CONOCIDOS.has(metodo.simulador)),
  )

  return (
    <article className="notion-page detail-page">
      <button type="button" className="notion-back-btn" onClick={onBack}>
        ← Volver a los Métodos
      </button>

      {metodo.obsoleto && (
        <div className="doc-warning">
          ⚠️ {metodo.evento ? 'Este evento está' : 'Este método está'} <strong>obsoleto (deprecated)</strong> y no forma parte del estándar actual. Evita usarlo en código nuevo y revisa las alternativas indicadas en «Relación con otros conceptos».
        </div>
      )}

      <div className="doc-header">
        <h1 className="doc-title" style={{ color: '#ff5a5f' }}>{metodo.titulo}</h1>
      </div>

      <div className="doc-grid">
        <div className="doc-triple">
          <div className="doc-card"><h3>📝 Definición</h3><Contenido data={metodo.definicion} /></div>
          <div className="doc-card"><h3>🧠 ¿Qué es?</h3><Contenido data={metodo.queEs} /></div>
          <div className="doc-card"><h3>🎯 ¿Para qué sirve?</h3><Contenido data={metodo.paraQueSirve} /></div>
        </div>

       {esMetodoArray ? (
         <div
           className="doc-card doc-card--full"
           style={{ padding: 0, background: 'transparent', border: 'none' }}
         >
           <DiagramaMetodo key={`diagrama-${metodo.id}`} metodo={metodo} />
         </div>
       ) : metodo.id === 'find' ? (
          <div
             className="doc-card doc-card--full" 
            style={{ padding: 0, background: 'transparent', border: 'none', gridColumn: '1 / -1', width: '100%' }}
          
          >
            <SimuladorFindDiagrama />
          </div>
        ) : (
          <>
            <div className="doc-card">
              <h3>⚙️ ¿Cómo funciona?</h3>
              <Lista items={metodo.comoFunciona} ordenada={!metodo.comoFuncionaSinNumerar} />
            </div>
            {esEstructura && metodo.demo && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
                <TrazaEstructura key={`traza-${metodo.id}`} metodo={metodo} />
              </div>
            )}
            {esEvento && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
                <SimuladorEvento key={`evento-${metodo.id}`} metodo={metodo} />
              </div>
            )}
          </>
        )}

        <div className="doc-card doc-card--full">
          <h3>📝 Sintaxis / Estructura</h3>
          {metodo.sintaxis?.length ? (
            metodo.sintaxis.map((s, i) => (
              <div key={i}>
                {s.caption && <p className="code-caption">{s.caption}</p>}
                <CodeBlock code={s.code} />
              </div>
            ))
          ) : (
            <p>
              Este apunte no separa una sintaxis propia: la estructura se ve
              directamente en los ejemplos y en el Entorno de Pruebas.
            </p>
          )}
          {metodo.nota && (
            <div style={{ marginTop: '12px', padding: '10px 14px', background: '#202020', borderLeft: '3px solid #eab308', borderRadius: '4px' }}>
              <p style={{ margin: 0 }}>💡 <Inline text={metodo.nota} /></p>
            </div>
          )}
        </div>

        {esEstructura && metodo.scope && (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <ScopeHoisting key={`scope-${metodo.id}`} metodo={metodo} />
          </div>
        )}

        {esMetodoArray && (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <SimuladorMetodo key={`simulador-${metodo.id}`} metodo={metodo} />
          </div>
        )}

        {esMetodoArray ? (
          <>
            <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none', marginTop: '24px' }}>
              <EntornoPruebaMetodo key={`entorno-${metodo.id}`} metodo={metodo} />
            </div>
            <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
              <MisionMetodo key={`mision-${metodo.id}`} metodo={metodo} />
            </div>
            <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
              <SandboxMetodo key={`sandbox-${metodo.id}`} metodo={metodo} />
            </div>
          </>
        ) : (
          <>
            {!conLaboratorio && !esFisica && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none', marginTop: '24px' }}>
                {tieneSimulador ? (
                  <Simulador metodo={metodo} simuladores={simuladores} />
                ) : (
                  <EntornoApunte
                    key={`simulador-apunte-${metodo.id}`}
                    metodo={metodo}
                    modo="simulador"
                  />
                )}
              </div>
            )}

            {!conLaboratorio && !esFisica && tieneSimulador && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
                <EntornoApunte key={`entorno-apunte-${metodo.id}`} metodo={metodo} />
              </div>
            )}

            {!conLaboratorio && !esFisica && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
                <MisionApunte key={`mision-apunte-${metodo.id}`} metodo={metodo} />
              </div>
            )}

            {ADVANCED_GAME_IDS.has(metodo.id) && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
                <AdvancedGame key={`game-${metodo.id}`} metodoId={metodo.id} />
              </div>
            )}
          </>
        )}

        <div className="doc-card doc-card--full">
          <h3>💡 Ejemplos</h3>
          {metodo.ejemplos?.length ? (
            metodo.ejemplos.map((ej, i) => (
              <div key={i}>
                <p className="example-title" style={{ marginTop: i > 0 ? '16px' : 0 }}>
                  <strong>{ej.titulo}</strong>
                </p>
                {ej.descripcion && <p style={{ margin: '0 0 8px 0' }}><Inline text={ej.descripcion} /></p>}
                <CodeBlock code={ej.code} />
              </div>
            ))
          ) : (
            <p>
              Este apunte no incluye ejemplos escritos aparte. Usa el Entorno de
              Pruebas y los Ejemplos vivos PRO para experimentar con el código.
            </p>
          )}
        </div>

        {esEstructura && metodo.editor && (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <EditorEstructura key={`editor-${metodo.id}`} metodo={metodo} />
          </div>
        )}

        {metodo.id === 'reduce' && <ReduceExtras />}

        <div className="doc-card"><h3>⚠️ Errores comunes</h3><Lista items={metodo.errores} /></div>

        {esEstructura && metodo.bugs && (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <BugsEstructura key={`bugs-${metodo.id}`} metodo={metodo} />
          </div>
        )}

        <div className="doc-card"><h3>💼 Casos de uso</h3><Lista items={metodo.casos} /></div>

        {esMetodoArray ? (
          <div className="doc-card doc-card--full" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3>🧩 Relación con otros conceptos</h3>
              <Lista items={metodo.relacion} />
            </div>
            <DiagramaComparativo
              key={`comparativo-${metodo.id}`}
              metodoId={metodo.id}
            />
          </div>
        ) : (
          <>
            <div className="doc-card"><h3>🧩 Relación con otros conceptos</h3><Lista items={metodo.relacion} /></div>
            {metodo.relacionArbol && (
              <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
                <ArbolRelacion key={`arbol-${metodo.id}`} metodo={metodo} />
              </div>
            )}
          </>
        )}

        {JUEGOS_APUNTES[metodo.id]?.map((Juego, i) => (
          <div
            key={`${metodo.id}-juego-${i}`}
            className="doc-card doc-card--full"
            style={{
              padding: 0,
              background: 'transparent',
              border: 'none',
              marginTop: i === 0 ? 0 : '24px',
            }}
          >
            <Juego />
          </div>
        ))}

        {(metodo.id === 'push' || metodo.id === 'reverse') && (
          <div
            className="doc-card doc-card--full"
            style={{ padding: 0, background: 'transparent', border: 'none' }}
          >
            <JuegosEmbebidos key={`juegos-${metodo.id}`} tipo={metodo.id} />
          </div>
        )}

        <div className="doc-card doc-card--full"><h3>🧠 Analogía</h3><p><Inline text={metodo.analogia} /></p></div>

        {metodo.analogiaDiagrama && (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <DiagramaAnalogia key={`analogia-${metodo.id}`} metodo={metodo} />
          </div>
        )}

        {esMetodoArray ? (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <QuizMetodo key={`quiz-${metodo.id}`} metodo={metodo} />
          </div>
        ) : conLaboratorio ? (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <QuizReto key={`quiz-reto-${metodo.id}`} metodo={metodo} />
          </div>
        ) : metodo.quiz?.length ? (
          <div className="doc-card doc-card--full" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <QuizApunte
              key={`quiz-apunte-${metodo.id}`}
              preguntas={preguntasRepaso(metodo)}
              titulo="🚀 Quiz: Repaso Activo"
              subtitulo={`${metodo.quiz.length} preguntas con pista y explicación de cada respuesta.`}
              mensajePerfecto={`¡Perfecto! Dominas ${metodo.titulo}.`}
              mensajeBueno={`Buen intento. Repasa ${metodo.titulo} y vuelve a probar.`}
            />
          </div>
        ) : (
          <div className="doc-card doc-card--full">
            <h3>🚀 Quiz: Repaso Activo</h3>
            <p>
              Este apunte todavía no tiene preguntas de repaso. Usa la Misión #1
              y los Ejemplos vivos PRO para practicar.
            </p>
          </div>
        )}

        <div className="doc-card doc-card--full" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>📚 Fuente:</h3>
          <span style={{ color: 'var(--text-faint)' }}>{metodo.fuente}</span>
        </div>

        {metodo.notasPersonales && (
          <div className="doc-card doc-card--full" style={{ borderLeft: '3px solid #eab308' }}>
            <h3>📝 Notas personales</h3>
            <Contenido data={metodo.notasPersonales} />
          </div>
        )}
      </div>
    </article>
  )
}
