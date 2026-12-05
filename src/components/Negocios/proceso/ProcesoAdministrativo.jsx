import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Cycle from "./Cycle";
import FlowDiagram from "./FlowDiagram";
import KpiDashboard from "./KpiDashboard";
import SmartTable from "./SmartTable";
import LinearProgramming from "./LinearProgramming";
import HistoryBook from "./HistoryBook";
import Cases from "./Cases";
import RelationshipMap from "./RelationshipMap";
import DetailStages from "./DetailStages";
import Examples from "./Examples";
import Lab from "./Lab";
import Quiz from "./Quiz";
import "./ProcesoAdministrativo.css";

/* Secciones de la página. Cada entrada enlaza con un ref para la navegación local. */
const SECTIONS = [
  { id: "definicion", label: "Definición" },
  { id: "como-funciona", label: "¿Cómo funciona?" },
  { id: "para-que-sirve", label: "Para qué sirve" },
  { id: "historia", label: "Historia" },
  { id: "casos", label: "Casos de uso" },
  { id: "relaciones", label: "Mapa de relaciones" },
  { id: "etapas", label: "4 Etapas" },
  { id: "ejemplos", label: "Ejemplos" },
  { id: "lab", label: "Laboratorio" },
  { id: "quiz", label: "Quiz" },
];

const CHARACTERISTICS = [
  "Dinámico y continuo",
  "Se aplica a todas las organizaciones",
  "Se basa en la toma de decisiones",
  "Se puede evaluar y mejorar",
  "Funciona como ciclo",
];

const PURPOSES = [
  {
    icon: "🤝",
    title: "Coordinar esfuerzos",
    text: "Alinea personas, áreas y recursos hacia un mismo objetivo para evitar trabajo duplicado.",
  },
  {
    icon: "🎯",
    title: "Alcanzar objetivos",
    text: "Convierte propósitos en metas medibles, responsables y resultados verificables.",
  },
  {
    icon: "⚙️",
    title: "Optimizar recursos",
    text: "Reduce desperdicios y usa mejor el tiempo, el dinero, los insumos y el talento.",
  },
  {
    icon: "🧠",
    title: "Tomar decisiones",
    text: "Da criterios, datos y retroalimentación para elegir con información y no por intuición.",
  },
];

const SOURCES = [
  "Fayol (1916)",
  "Koontz y Weihrich (2010)",
  "Robbins y Coulter (2018)",
  "Mintzberg (1973)",
  "Drucker (1954)",
  "Deming (1986)",
];

export default function ProcesoAdministrativo() {
  const [resetKey, setResetKey] = useState(0);
  const [toast, setToast] = useState(null);
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
  const sectionRefs = useRef({});
  const toastTimer = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0 },
    );

    Object.values(sectionRefs.current).forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
    /* Se reconecta cuando el reinicio remonta las secciones. */
  }, [resetKey]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const scrollTo = (id) => {
    setActiveSection(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetAll = () => {
    try {
      window.localStorage.removeItem("pa-progreso-v1");
      window.localStorage.removeItem("pa-quiz-v1");
    } catch {
      /* almacenamiento no disponible */
    }
    setResetKey((value) => value + 1);
    setToast("Progreso reiniciado: simuladores, XP y quiz.");
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  };

  const register = (id) => (node) => {
    sectionRefs.current[id] = node;
  };

  return (
    <div className="pa-page">
      <header className="pa-hero">
        <div className="pa-hero__glow" aria-hidden="true" />
        <div className="pa-hero__content">
          <span className="pa-badge">🧭 Administración y Gestión</span>
          <h1>Proceso Administrativo</h1>
          <p className="pa-hero__lead">
            El ciclo que convierte objetivos en resultados: planificar, organizar, dirigir y controlar.
            Apunte interactivo con simuladores, laboratorio y quiz.
          </p>
          <div className="pa-hero__meta">
            <span>4 etapas</span>
            <span>3 misiones</span>
            <span>3 preguntas</span>
            <span>Henri Fayol · 1916</span>
          </div>
          <div className="pa-hero__actions">
            <button type="button" className="pa-btn pa-btn--primary" onClick={() => scrollTo("como-funciona")}>
              ▶ Empezar recorrido
            </button>
            <button type="button" className="pa-btn pa-btn--ghost" onClick={resetAll}>
              ↺ Reiniciar progreso
            </button>
          </div>
        </div>

        <div className="pa-hero__phases" aria-hidden="true">
          <div className="pa-hero-orbit">
            <span className="pa-hero-orbit__ring" />
            <span className="pa-hero-orbit__token" />
            {[
              { name: "Planificación", color: "#4a90e2" },
              { name: "Organización", color: "#2ecc71" },
              { name: "Dirección", color: "#9b59b6" },
              { name: "Control", color: "#e67e22" },
            ].map((phase, index) => (
              <span
                key={phase.name}
                className={`pa-hero-orbit__node pa-hero-orbit__node--${index + 1}`}
                style={{ "--phase": phase.color }}
              >
                {phase.name}
              </span>
            ))}
            <span className="pa-hero-orbit__center">Ciclo</span>
          </div>
        </div>
      </header>

      <nav className="pa-nav" aria-label="Secciones del apunte">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            className={activeSection === section.id ? "is-active" : ""}
            onClick={() => scrollTo(section.id)}
            aria-current={activeSection === section.id ? "true" : undefined}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div key={resetKey} className="pa-content">
        <motion.section
          id="definicion"
          ref={register("definicion")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">01</span>
            <div>
              <p className="pa-kicker">Punto de partida</p>
              <h2>Definición</h2>
            </div>
          </header>

          <div className="pa-def-grid">
            <article className="pa-card pa-quote-card">
              <span className="pa-quote-mark" aria-hidden="true">“</span>
              <p>
                El proceso administrativo es un <strong>conjunto de etapas o fases interrelacionadas</strong> que
                conforman el ciclo de la administración.
              </p>
              <small>Apunte de Proceso Administrativo</small>
            </article>

            <article className="pa-card">
              <h3>¿Qué es?</h3>
              <p>
                Consiste en la <strong>planificación, organización, dirección y control</strong> de los recursos para
                lograr objetivos organizacionales de manera eficiente y eficaz.
              </p>
              <div className="pa-chips">
                {CHARACTERISTICS.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </article>
          </div>

          <div className="pa-sources">
            <span>Fuentes del apunte</span>
            {SOURCES.map((source) => (
              <em key={source}>{source}</em>
            ))}
          </div>
        </motion.section>

        <motion.section
          id="como-funciona"
          ref={register("como-funciona")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">02</span>
            <div>
              <p className="pa-kicker">El ciclo en movimiento</p>
              <h2>¿Cómo funciona?</h2>
            </div>
          </header>

          <p className="pa-section__lead">
            Las cuatro fases se suceden y se retroalimentan. Haz clic en un nodo, recorre el ciclo o marca una fase
            incompleta para ver el cuello de botella.
          </p>
          <Cycle />

          <div className="pa-subsection">
            <header className="pa-subsection__head">
              <p className="pa-kicker">Flujo de preguntas</p>
              <h3>Del «qué» al «se cumplió»</h3>
            </header>
            <FlowDiagram />
          </div>
        </motion.section>

        <motion.section
          id="para-que-sirve"
          ref={register("para-que-sirve")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">03</span>
            <div>
              <p className="pa-kicker">Utilidad práctica</p>
              <h2>Para qué sirve</h2>
            </div>
          </header>

          <div className="pa-purpose-grid">
            {PURPOSES.map((purpose) => (
              <article className="pa-purpose-card" key={purpose.title}>
                <span aria-hidden="true">{purpose.icon}</span>
                <h3>{purpose.title}</h3>
                <p>{purpose.text}</p>
              </article>
            ))}
          </div>

          <div className="pa-subsection">
            <header className="pa-subsection__head">
              <p className="pa-kicker">Medir desempeño</p>
              <h3>Dashboard de KPIs por empresa</h3>
              <p className="pa-muted">
                Mueve los sliders y observa cómo cambia el estado de cada indicador. Cada KPI se conecta con una fase.
              </p>
            </header>
            <KpiDashboard />
          </div>

          <div className="pa-subsection">
            <header className="pa-subsection__head">
              <p className="pa-kicker">Alcanzar objetivos</p>
              <h3>Tabla SMART editable</h3>
              <p className="pa-muted">
                Edita cada meta y comprueba si conserva acción, cifra y plazo. El indicador se recalcula al escribir.
              </p>
            </header>
            <SmartTable />
          </div>

          <div className="pa-subsection">
            <header className="pa-subsection__head">
              <p className="pa-kicker">Optimizar recursos</p>
              <h3>Programación lineal</h3>
              <p className="pa-muted">
                Maximiza el beneficio con dos restricciones. El modelo resuelve por vértices y redibuja la región
                factible.
              </p>
            </header>
            <LinearProgramming />
          </div>
        </motion.section>

        <motion.section
          id="historia"
          ref={register("historia")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">04</span>
            <div>
              <p className="pa-kicker">Origen del modelo</p>
              <h2>Historia</h2>
            </div>
          </header>
          <HistoryBook />
        </motion.section>

        <motion.section
          id="casos"
          ref={register("casos")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">05</span>
            <div>
              <p className="pa-kicker">Simulaciones con flujo</p>
              <h2>Casos de uso</h2>
            </div>
          </header>
          <p className="pa-section__lead">
            Cinco escenarios reales. Cada pestaña tiene controles, checklists y resultados calculados con estado de
            React.
          </p>
          <Cases />
        </motion.section>

        <motion.section
          id="relaciones"
          ref={register("relaciones")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">06</span>
            <div>
              <p className="pa-kicker">Mapa estrella</p>
              <h2>Mapa de relaciones</h2>
            </div>
          </header>
          <p className="pa-section__lead">
            El proceso administrativo dialoga con otras disciplinas. Selecciona un nodo para ver su definición y la
            relación exacta con el ciclo.
          </p>
          <RelationshipMap />
        </motion.section>

        <motion.section
          id="etapas"
          ref={register("etapas")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">07</span>
            <div>
              <p className="pa-kicker">Contenido del apunte</p>
              <h2>4 Etapas</h2>
            </div>
          </header>
          <p className="pa-section__lead">
            Abre cada tarjeta para revisar elementos, tipos, ejemplos y el detalle de las cuatro fases.
          </p>
          <DetailStages />
        </motion.section>

        <motion.section
          id="ejemplos"
          ref={register("ejemplos")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">08</span>
            <div>
              <p className="pa-kicker">Del concepto a la práctica</p>
              <h2>Ejemplos</h2>
            </div>
          </header>
          <Examples />
        </motion.section>

        <motion.section
          id="lab"
          ref={register("lab")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">09</span>
            <div>
              <p className="pa-kicker">Aprender haciendo</p>
              <h2>Laboratorio</h2>
            </div>
          </header>
          <Lab />
        </motion.section>

        <motion.section
          id="quiz"
          ref={register("quiz")}
          className="pa-section"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4 }}
        >
          <header className="pa-section__head">
            <span className="pa-section__number">10</span>
            <div>
              <p className="pa-kicker">Comprueba lo aprendido</p>
              <h2>Quiz</h2>
            </div>
          </header>
          <Quiz />
        </motion.section>
      </div>

      <footer className="pa-footer">
        <div>
          <strong>Proceso Administrativo</strong>
          <span>Apunte interactivo · Administración y Gestión</span>
        </div>
        <button type="button" className="pa-btn pa-btn--ghost pa-btn--small" onClick={() => scrollTo("definicion")}>
          ↑ Volver al inicio
        </button>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="pa-toast"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            role="status"
          >
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
