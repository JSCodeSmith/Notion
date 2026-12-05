import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HISTORY } from "./procesoData";

export default function HistoryBook() {
  const [active, setActive] = useState(2);
  const item = HISTORY[active];

  return (
    <div className="pa-book">
      <aside className="pa-book__page pa-book__page--left">
        <div className="pa-book__seal" aria-hidden="true">
          <span>HF</span>
          <small>1841 — 1925</small>
        </div>
        <p className="pa-kicker">Retrato biográfico</p>
        <h3>Henri Fayol</h3>
        <p className="pa-book__role">Ingeniero de minas y teórico de la administración</p>
        <blockquote>
          “Administrar es prever, organizar, mandar, coordinar y controlar.”
        </blockquote>
        <div className="pa-book__facts">
          <span><strong>1841</strong> Estambul</span>
          <span><strong>1916</strong> Obra clave</span>
          <span><strong>1925</strong> París</span>
        </div>
      </aside>

      <article className="pa-book__page pa-book__page--right">
        <p className="pa-kicker">Capítulo I</p>
        <h3 className="pa-book__title">Henri Fayol, creador del proceso administrativo</h3>
        <p>
          Nace en Estambul en 1841, estudia Ingeniería de Minas en la École des Mines de Saint-Étienne y dirige la
          compañía minera Commentry-Fourchambault, a la que recupera de una situación crítica. En 1916 publica
          <em> Administration Industrielle et Générale</em>, donde formaliza prever, organizar, mandar, coordinar y
          controlar.
        </p>

        <div className="pa-timeline-wrap">
          <p className="pa-book__label">Línea de tiempo · selecciona un hito</p>
          <div className="pa-timeline" role="tablist" aria-label="Línea de tiempo de Henri Fayol">
            {HISTORY.map((hito, index) => (
              <button
                key={hito.year}
                type="button"
                role="tab"
                aria-selected={active === index}
                className={`pa-history-step ${active === index ? "is-active" : ""}`}
                onClick={() => setActive(index)}
              >
                <span>{hito.year}</span>
                <small>{hito.title}</small>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={item.year}
              className="pa-history-detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <strong>{item.year} · {item.title}</strong>
              <p>{item.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </article>
    </div>
  );
}
