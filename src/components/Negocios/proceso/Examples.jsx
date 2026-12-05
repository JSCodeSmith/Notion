import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EXAMPLES, PHASES } from "./procesoData";

export default function Examples() {
  const [exampleKey, setExampleKey] = useState("startup");
  const [step, setStep] = useState(0);
  const example = EXAMPLES.find((item) => item.key === exampleKey) ?? EXAMPLES[0];
  const active = example.steps[step] ?? example.steps[0];
  const phase = PHASES.find((item) => item.key === active.phase) ?? PHASES[0];

  const changeExample = (key) => {
    setExampleKey(key);
    setStep(0);
  };

  return (
    <div className="pa-examples">
      <div className="pa-example-tabs" role="tablist" aria-label="Ejemplos">
        {EXAMPLES.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={exampleKey === item.key}
            className={`pa-example-tab ${exampleKey === item.key ? "is-active" : ""}`}
            onClick={() => changeExample(item.key)}
          >
            <strong>{item.title}</strong>
            <small>{item.subtitle}</small>
          </button>
        ))}
      </div>

      <div className="pa-example-layout">
        <div className="pa-example-flow">
          {example.steps.map((item, index) => {
            const itemPhase = PHASES.find((p) => p.key === item.phase) ?? PHASES[0];
            return (
              <div className="pa-example-unit" key={item.title}>
                <button
                  type="button"
                  className={`pa-example-step ${step === index ? "is-active" : ""}`}
                  style={{ "--phase": itemPhase.color }}
                  onClick={() => setStep(index)}
                >
                  <span>0{index + 1}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{itemPhase.name}</small>
                  </div>
                </button>
                {index < example.steps.length - 1 && <span className="pa-example-arrow" aria-hidden="true">↓</span>}
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${example.key}-${step}`}
            className="pa-card pa-example-detail"
            style={{ "--phase": phase.color }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <p className="pa-kicker">Paso {step + 1} · {phase.name}</p>
            <h3>{active.title}</h3>
            <p>{active.detail}</p>
            <span className="pa-example-stage">{phase.question}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pa-notes">
        <article>
          <h4>El proceso es cíclico, no lineal</h4>
          <p>En la práctica las etapas se superponen. Un buen administrador planifica, organiza, dirige y controla casi al mismo tiempo.</p>
        </article>
        <article>
          <h4>Contexto y tecnología</h4>
          <p>No hay una receta única: el tamaño, el sector y la cultura cambian la aplicación. ERPs, dashboards y metodologías ágiles son apoyo, no sustituto del criterio.</p>
        </article>
        <article>
          <h4>Habilidades del administrador</h4>
          <p>Técnicas para el área, humanas para liderar y conceptuales para ver el sistema completo. La ética atraviesa las cuatro etapas.</p>
        </article>
      </div>
    </div>
  );
}
