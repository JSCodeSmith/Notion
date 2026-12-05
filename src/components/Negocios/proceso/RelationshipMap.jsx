import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RELATIONS } from "./procesoData";

export default function RelationshipMap() {
  const [selected, setSelected] = useState("teoria");
  const active = RELATIONS.find((item) => item.key === selected) ?? RELATIONS[0];

  return (
    <div className="pa-relation-layout">
      <div className="pa-relation-canvas">
        <svg className="pa-relation-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {RELATIONS.map((item) => (
            <line
              key={item.key}
              x1="50"
              y1="50"
              x2={item.x}
              y2={item.y}
              className={selected === item.key ? "is-active" : ""}
            />
          ))}
        </svg>

        <div className="pa-relation-center">
          <span aria-hidden="true" />
          <strong>Proceso<br />Administrativo</strong>
          <small>nodo central</small>
        </div>

        {RELATIONS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`pa-relation-node ${selected === item.key ? "is-active" : ""}`}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            onClick={() => setSelected(item.key)}
          >
            <span aria-hidden="true">{item.icon}</span>
            <strong>{item.title}</strong>
          </button>
        ))}
      </div>

      <div className="pa-relation-panel">
        <AnimatePresence mode="wait">
          <motion.article
            key={active.key}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
          >
            <p className="pa-kicker">Relación {RELATIONS.findIndex((item) => item.key === active.key) + 1} de 6</p>
            <h3>{active.icon} {active.title}</h3>
            <p>{active.definition}</p>
            <div className="pa-relation-link">
              <span>🔗 Conexión con el proceso</span>
              <p>{active.relation}</p>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
