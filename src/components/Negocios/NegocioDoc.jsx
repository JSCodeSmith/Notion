import { Fragment, useState } from 'react'
import { Lista, Inline } from '../CareerDetail/MetodoDoc'
import CodeBlock from '../CodeBlock/CodeBlock'
import NegociosLab from './NegociosLab'
import SimuladorAritmetica from './SimuladorAritmetica'
import LaboratorioAritmetica from './LaboratorioAritmetica'
import QuizNegocio from './QuizNegocio'
import VisualesNota from './visuales/VisualesNota'
import QuizApunte from '../SimuladorFind/QuizApunte'
import NegocioDiagrama from './NegocioDiagrama'
import BpmnLab from './bpmn/BpmnLab'
import BpmnComoFunciona from './bpmn/BpmnComoFunciona'
import BpmnProcesos from './bpmn/BpmnProcesos'
import BpmnSimbolos from './bpmn/BpmnSimbolos'
import BpmnRelacion from './bpmn/BpmnRelacion'
import BpmnCasosUso from './bpmn/BpmnCasosUso'
import { BPMN_QUIZ } from '../../data/bpmnQuiz'
import { SIMULADORES_INNOVACION } from './simuladoresInnovacion'
import { misionesDeNota } from './labMisiones'
import ProcesoAdministrativo from './proceso/ProcesoAdministrativo'
import './Negocios.css'

const LARGO = 24

const esTituloNumerado = (t) => /^\**\s*\d\uFE0F?\u20E3/.test(t)
const limpiarTitulo = (t) =>
  t.replace(/^\**\s*\d\uFE0F?\u20E3\s*/, '').replace(/\*\*/g, '')

function Elementos({ items }) {
  const trozos = []
  let pendientes = []

  const cerrar = () => {
    if (pendientes.length) trozos.push({ tipo: 'texto', items: pendientes })
    pendientes = []
  }

  for (const item of items ?? []) {
    if (typeof item === 'string' && item.startsWith('«diagrama:')) {
      cerrar()
      const tipo = item.replace(/^«diagrama:/, '').replace(/»\s*$/, '').trim()
      trozos.push({ tipo: 'diagrama', tipoDiagrama: tipo })
    } else if (typeof item === 'string' && item.startsWith('```')) {
      cerrar()
      const code = item
        .replace(/^```[a-zA-Z]*\n?/, '')
        .replace(/\n?```$/, '')
        .replace(/\n+$/, '')
      trozos.push({ tipo: 'codigo', code })
    } else {
      pendientes.push(item)
    }
  }
  cerrar()

  return trozos.map((trozo, i) => {
    if (trozo.tipo === 'diagrama') {
      return <NegocioDiagrama key={i} tipo={trozo.tipoDiagrama} />
    }
    if (trozo.tipo === 'codigo') {
      return (
        <div key={i} className="negocio-codigo">
          <CodeBlock code={trozo.code} />
        </div>
      )
    }
    return <Lista key={i} items={trozo.items} />
  })
}

export function ListaAgrupada({ items }) {
  if (!items?.length) return null

  const bloques = []
  for (const item of items) {
    if (esTituloNumerado(item)) {
      bloques.push({ titulo: limpiarTitulo(item), items: [] })
    } else if (bloques.length) {
      bloques[bloques.length - 1].items.push(item)
    } else {
      bloques.push({ titulo: '', items: [item] })
    }
  }

  if (bloques.length === 1 && !bloques[0].titulo) {
    return <Elementos items={bloques[0].items} />
  }

  return (
    <div className="negocio-como">
      {bloques.map((bloque, i) =>
        bloque.titulo ? (
          <div key={i} className="negocio-bloque">
            <h4>{bloque.titulo}</h4>
            <Elementos items={bloque.items} />
          </div>
        ) : (
          <Elementos key={i} items={bloque.items} />
        )
      )}
    </div>
  )
}

function Seccion({ titulo, items, full = false, ordenada = false }) {
  const [abierto, setAbierto] = useState(true)
  if (!items?.length) return null
  const largo = items.length > LARGO

  return (
    <div className={`doc-card ${full ? 'doc-card--full' : ''}`}>
      <h3>{titulo}</h3>
      {largo && (
        <button
          type="button"
          className="negocio-toggle"
          onClick={() => setAbierto((v) => !v)}
        >
          {abierto ? '▾' : '▸'} {items.length} puntos
        </button>
      )}
      {abierto &&
        (ordenada ? (
          <Lista items={items} ordenada />
        ) : (
          <ListaAgrupada items={items} />
        ))}
    </div>
  )
}

export default function NegocioDoc({ nota, onBack }) {
  const [labAbierto, setLabAbierto] = useState(false)
  const partes = nota.partes ?? []
  const extras = nota.extras ?? []
  const extrasVisibles = nota.lab?.pasoAPaso?.length
    ? extras.filter((extra) => !/paso a paso/i.test(extra.seccion))
    : extras
  const misiones =
    misionesDeNota(nota.id).length + (nota.lab?.misiones.length ?? 0)

  /* El apunte de Proceso Administrativo usa una página interactiva propia.
     Se monta aquí para conservar la ruta y el botón de volver al curso. */
  if (nota.id === 'proceso-administrativo') {
    return (
      <article className="notion-page detail-page negocio-doc negocio-doc--proceso">
        <button type="button" className="notion-back-btn" onClick={onBack}>
          ← Volver al curso
        </button>
        <ProcesoAdministrativo />
      </article>
    )
  }

  if (labAbierto) {
    return <NegociosLab nota={nota} onCerrar={() => setLabAbierto(false)} />
  }

  return (
    <article className="notion-page detail-page negocio-doc">
      <button type="button" className="notion-back-btn" onClick={onBack}>
        ← Volver al curso
      </button>

      <header className="negocio-doc__header">
        <span className="negocio-doc__icon">{nota.icon}</span>
        <div>
          <p className="negocio-doc__eyebrow">
            📚 Administración y Negocios · {nota.cursoLabel}
          </p>
          <h1 className="doc-title negocio-doc__title">{nota.titulo}</h1>
        </div>
      </header>

      <p className="negocio-doc__lead">
        <Inline text={nota.resumen} />
      </p>

      <div className="doc-grid">
        {/* 📝 Definición */}
        <Seccion titulo="📝 Definición" items={nota.definicion} full />

        {/* 🧠 ¿Qué es? */}
        <Seccion titulo="🧠 ¿Qué es?" items={nota.queEs} />

        {/* 🎯 ¿Para qué sirve? */}
        <Seccion titulo="🎯 ¿Para qué sirve?" items={nota.paraQueSirve} />

        {/* ⚙ ¿Cómo funciona? + simuladores + visuales */}
        <Seccion titulo="⚙ ¿Cómo funciona?" items={nota.comoFunciona} full />
        <VisualesNota key={`diag-${nota.id}`} nota={nota} solo="diagramas" />
       

        {nota.simulador === 'aritmetica' && (
          <SimuladorAritmetica key={nota.id} tipo={nota.simuladorTipo} />
        )}

        {nota.simulador === 'innovacion' && (
          <SimuladorAritmetica
            key={nota.id}
            tipo={nota.simuladorTipo}
            registro={SIMULADORES_INNOVACION}
            eyebrow="💡 Innovación interactiva"
          />
        )}

        {nota.simulador === 'aritmetica' && (
          <LaboratorioAritmetica key={`lab-${nota.id}`} nota={nota} />
        )}

        {nota.id === 'bpmn' && <BpmnLab key="bpmn-lab" />}

      

        {nota.id === 'bpmn' && <BpmnComoFunciona key="bpmn-como" />}

        {partes.map((parte, i) => (
          <div key={i} className="doc-card doc-card--full negocio-parte">
            <h3>🧩 {parte.titulo.replace(/^\**\s*\d\uFE0F?\u20E3\s*/, '').replace(/\*\*/g, '')}</h3>
            <span className="negocio-parte__numero">
              {parte.titulo.match(/^\**\s*(\d\uFE0F?\u20E3)/)?.[1] ?? ''}
            </span>
            <div className="negocio-parte__bloques">
              {parte.bloques.map((bloque, j) => (
                <div key={j} className="negocio-subseccion">
                  <h4>{bloque.seccion.replace(/\*\*/g, '')}</h4>
                  <ListaAgrupada items={bloque.textos} />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* ⚠ Errores comunes */}
        <Seccion titulo="⚠ Errores comunes" items={nota.errores} />

        {/* 💼 Casos de uso */}
        <Seccion titulo="💼 Casos de uso" items={nota.casos} />

        {nota.id === 'bpmn' && <BpmnCasosUso key="bpmn-casos" />}

        {/* 🧩 Relación con otros conceptos */}
        <Seccion
          titulo="🧩 Relación con otros conceptos"
          items={nota.relacion}
          full
        />

        {nota.id === 'bpmn' && <BpmnRelacion key="bpmn-relacion" />}

        {/* 🧠 Analogía */}
        {nota.analogia && (
          <div className="doc-card doc-card--full">
            <h3>🧠 Analogía</h3>
            <p>
              <Inline text={nota.analogia} />
            </p>
          </div>
        )}

        {extrasVisibles.map((extra, i) => (
          <Fragment key={i}>
            <Seccion
              titulo={extra.seccion.replace(/\*\*/g, '')}
              items={extra.textos}
              full
            />
            {nota.id === 'bpmn' &&
              /Elementos esenciales/i.test(extra.seccion) && (
                <BpmnSimbolos key={`bpmn-simbolos-${i}`} />
              )}
          </Fragment>
        ))}

        {nota.id === 'bpmn' && <BpmnProcesos key="bpmn-procesos" />}

        {/* 📝 Notas personales */}
        <Seccion
          titulo="📝 Notas personales"
          items={nota.notasPersonales}
          full
        />

        {/* 🧪 Laboratorio de misiones (al final, antes del quiz) */}
        {misiones > 0 && (
          <div className="negocio-lab">
            <div className="negocio-lab__text">
              <span className="negocio-lab__icono">🧪</span>
              <div>
                <strong>Laboratorio de este apunte</strong>
                <p>
                  {misiones} misiones interactivas: emparejar conceptos,
                  completar definiciones, clasificar y ordenar. Gana XP, sube de
                  rango y guarda tu progreso.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="negocio-lab__btn"
              onClick={() => setLabAbierto(true)}
            >
              🧪 Abrir laboratorio
            </button>
          </div>
        )}

        {/* 🧠 QUIZ */}
        {nota.quiz?.length > 0 && (
          <div
            className="doc-card doc-card--full"
            style={{ padding: 0, background: 'transparent', border: 'none' }}
          >
            {nota.id === 'bpmn' ? (
              <QuizApunte
                preguntas={BPMN_QUIZ}
                titulo="🧠 Quiz · BPMN"
                subtitulo="14 preguntas con pistas ampliadas y explicación de cada respuesta."
                mensajePerfecto="¡Perfecto! Dominas los símbolos, las compuertas y las reglas de BPMN."
                mensajeBueno="Buen intento. Repasa los eventos, las compuertas y la diferencia entre flujo de secuencia y de mensaje; luego vuelve a probar."
              />
            ) : (
              <QuizNegocio
                preguntas={nota.quiz.map((q) => ({
                  ...q,
                  explicacion:
                    q.explicacion ??
                    `La respuesta correcta es «${q.opciones?.[q.correcta] ?? ''}». Vuelve a la sección correspondiente del apunte para reforzar esta idea y contrástala con los demás conceptos.`,
                }))}
                titulo={`🧠 Quiz · ${nota.titulo}`}
                subtitulo={`${nota.quiz.length} preguntas con explicación`}
              />
            )}
          </div>
        )}

        {/* 📚 Fuente */}
        <div className="doc-card doc-card--full negocio-fuente">
          <h3>📚 Fuente:</h3>
          <span>{nota.fuente}</span>
        </div>
      </div>
    </article>
  )
}