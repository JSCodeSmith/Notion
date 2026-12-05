import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FLOW_STEPS, PHASES } from "./procesoData";

export default function FlowDiagram() {
  const [active, setActive] = useState("planificacion");
  const step = FLOW_STEPS.find((item) => item.key === active) ?? FLOW_STEPS[0];
  const phase = PHASES.find((item) => item.key === active) ?? PHASES[0];

  return (
    <div className="pa-flow-layout">
      <div className="pa-flow">
        {FLOW_STEPS.map((item, index) => {
          const color = PHASES[index].color;
          return (
            <div className="pa-flow__unit" key={item.key}>
              <motion.button
                type="button"
                className={`pa-flow__step ${active === item.key ? "is-active" : ""}`}
                style={{ "--phase": color }}
                onClick={() => setActive(item.key)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={active === item.key}
              >
                <span className="pa-flow__number">0{index + 1}</span>
                <strong>{item.title}</strong>
                <small>{item.questions}</small>
              </motion.button>
              {index < FLOW_STEPS.length - 1 && (
                <span className="pa-flow__arrow" aria-hidden="true">
                  <i />
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="pa-flow__loop">
        <span>◀ RETROALIMENTACIÓN CONTINUA ▶</span>
        <p>El control devuelve información a la planificación. El proceso no termina: aprende y vuelve a empezar.</p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step.key}
          className="pa-card pa-flow-detail"
          style={{ "--phase": phase.color }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <div>
            <p className="pa-kicker">¿Cómo funciona?</p>
            <h3>
              {step.title} <span className="pa-flow-detail__q">{step.questions}</span>
            </h3>
            <p>{step.text}</p>
          </div>
          <div className="pa-fn-grid">
            {step.functions.map((fn) => (
              <span key={fn} className="pa-fn">
                {fn}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
