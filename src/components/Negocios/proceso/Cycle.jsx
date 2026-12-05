import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PHASES } from "./procesoData";

export default function Cycle() {
  const [activeKey, setActiveKey] = useState("planificacion");
  const [incomplete, setIncomplete] = useState({});
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const active = PHASES.find((fase) => fase.key === activeKey) ?? PHASES[0];
  const activeIndex = PHASES.findIndex((fase) => fase.key === activeKey);
  const incompletePhases = PHASES.filter((fase) => incomplete[fase.key]);

  useEffect(() => {
    if (!running || step >= PHASES.length - 1) return undefined;
    const timer = window.setTimeout(() => {
      const next = step + 1;
      setStep(next);
      setActiveKey(PHASES[next].key);
      /* Al llegar a Control el recorrido termina solo. */
      if (next === PHASES.length - 1) {
        setRunning(false);
        setDone(true);
      }
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  const start = () => {
    setDone(false);
    setStep(0);
    setActiveKey(PHASES[0].key);
    setRunning(true);
  };

  const stop = () => setRunning(false);

  const select = (key) => {
    const index = PHASES.findIndex((fase) => fase.key === key);
    setRunning(false);
    setStep(index);
    setActiveKey(key);
    setDone(false);
  };

  const toggleIncomplete = (key) => {
    setIncomplete((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="pa-cycle-layout">
      <div className="pa-cycle-panel">
        <div className="pa-cycle">
          <div className="pa-cycle__ring" aria-hidden="true" />
          <motion.div
            className={`pa-cycle-token ${running ? "is-running" : ""}`}
            animate={{ rotate: step * 90 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          >
            <span className="pa-cycle-token__dot" />
          </motion.div>

          {PHASES.map((fase, index) => (
            <button
              key={fase.key}
              type="button"
              className={`pa-cycle-node pa-cycle-node--${fase.key} ${
                activeKey === fase.key ? "is-active" : ""
              } ${incomplete[fase.key] ? "is-incomplete" : ""}`}
              style={{ "--phase": fase.color }}
              onClick={() => select(fase.key)}
              aria-pressed={activeKey === fase.key}
            >
              <span className="pa-cycle-node__icon" aria-hidden="true">
                {fase.icon}
              </span>
              <span className="pa-cycle-node__name">{fase.name}</span>
              <span className="pa-cycle-node__number">0{index + 1}</span>
            </button>
          ))}

          <div className="pa-cycle-center">
            <span>Proceso</span>
            <strong>Administrativo</strong>
            <small>{running ? "recorriendo…" : "ciclo continuo"}</small>
          </div>
        </div>

        <div className="pa-cycle-actions">
          <button type="button" className="pa-btn pa-btn--primary" onClick={running ? stop : start}>
            {running ? "⏸ Pausar" : "▶ Recorrer ciclo"}
          </button>
          <span className="pa-muted pa-small">El recorrido ilumina cada fase y vuelve a empezar.</span>
        </div>

        <div className="pa-cycle-status" role="status">
          {incompletePhases.length > 0 ? (
            <span className="is-bad">
              CUELLO DE BOTELLA · {incompletePhases.map((fase) => fase.name).join(", ")}. Un ciclo con una fase
              incompleta pierde continuidad.
            </span>
          ) : done ? (
            <span className="is-good">
              Ciclo completado: Planificación → Organización → Dirección → Control → Planificación.
            </span>
          ) : (
            <span>
              Selecciona una fase o recorre el ciclo. También puedes marcar una fase como incompleta para ver el
              cuello de botella.
            </span>
          )}
        </div>
      </div>

      <div className="pa-cycle-side">
        <AnimatePresence mode="wait">
          <motion.article
            key={active.key}
            className="pa-card pa-phase-detail"
            style={{ "--phase": active.color }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div className="pa-phase-detail__top">
              <span className="pa-phase-detail__icon">{active.icon}</span>
              <div>
                <p className="pa-kicker">Fase {activeIndex + 1} de 4</p>
                <h3>{active.name}</h3>
              </div>
            </div>
            <p>{active.definition}</p>
            <dl className="pa-phase-facts">
              <div>
                <dt>Pregunta guía</dt>
                <dd>{active.question}</dd>
              </div>
              <div>
                <dt>Producto</dt>
                <dd>{active.product}</dd>
              </div>
              <div>
                <dt>Error típico</dt>
                <dd>{active.error}</dd>
              </div>
            </dl>
            <label className="pa-switch">
              <input
                type="checkbox"
                checked={Boolean(incomplete[active.key])}
                onChange={() => toggleIncomplete(active.key)}
              />
              <span className="pa-switch__track" aria-hidden="true" />
              <span>Marcar esta fase como incompleta</span>
            </label>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
