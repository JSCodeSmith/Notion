import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STAGES } from "./procesoData";

export default function DetailStages() {
  const [open, setOpen] = useState("planificacion");

  const toggle = (key) => setOpen((prev) => (prev === key ? null : key));

  return (
    <div className="pa-accordion">
      {STAGES.map((stage, index) => {
        const isOpen = open === stage.key;
        return (
          <section
            className={`pa-stage ${isOpen ? "is-open" : ""}`}
            key={stage.key}
            style={{ "--phase": stage.color }}
          >
            <button
              type="button"
              className="pa-stage__head"
              onClick={() => toggle(stage.key)}
              aria-expanded={isOpen}
            >
              <span className="pa-stage__number">0{index + 1}</span>
              <span className="pa-stage__title">
                <strong>{stage.name}</strong>
                <small>{stage.intro}</small>
              </span>
              <span className="pa-stage__toggle" aria-hidden="true">{isOpen ? "−" : "+"}</span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  className="pa-stage__body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="pa-stage__inner">
                    <div className="pa-stage-elements">
                      {stage.elements.map((element) => (
                        <article key={element.title}>
                          <strong>{element.title}</strong>
                          <p>{element.text}</p>
                        </article>
                      ))}
                    </div>
                    <div className="pa-stage-types">
                      <p className="pa-kicker">Tipos o estilos</p>
                      {stage.types.map((type) => (
                        <div className="pa-type" key={type.name}>
                          <div>
                            <strong>{type.name}</strong>
                            <span>{type.horizon}</span>
                          </div>
                          <p>{type.example}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}
    </div>
  );
}
