import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PHASES } from "./procesoData";

const STORAGE_KEY = "pa-progreso-v1";

const RANKS = [
  { name: "Novato", min: 0 },
  { name: "Aprendiz", min: 100 },
  { name: "Experto", min: 250 },
  { name: "Maestro", min: 500 },
];

const MATCH_PAIRS = PHASES.map((phase) => ({
  key: phase.key,
  concept: phase.name,
  definition: phase.definition,
}));

const MATCH_ORDER = [2, 0, 3, 1];

const ACTIVITIES = [
  { text: "Definir objetivos y metas", phase: "planificacion" },
  { text: "Asignar responsables por área", phase: "organizacion" },
  { text: "Motivar al equipo", phase: "direccion" },
  { text: "Comparar resultados con estándares", phase: "control" },
  { text: "Elaborar el presupuesto", phase: "planificacion" },
  { text: "Diseñar el organigrama", phase: "organizacion" },
  { text: "Comunicar la visión", phase: "direccion" },
  { text: "Aplicar acciones correctivas", phase: "control" },
];

const shuffleOrder = ["organizacion", "control", "planificacion", "direccion"];

const loadProgress = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { xp: 0, completed: [] };
    const data = JSON.parse(raw);
    return {
      xp: Number.isFinite(data.xp) ? data.xp : 0,
      completed: Array.isArray(data.completed) ? data.completed : [],
    };
  } catch {
    return { xp: 0, completed: [] };
  }
};

const normalize = (value) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export default function Lab() {
  const [open, setOpen] = useState(false);
  const [mission, setMission] = useState("match");
  const initial = useMemo(() => loadProgress(), []);
  const [xp, setXp] = useState(initial.xp);
  const [completed, setCompleted] = useState(initial.completed);
  const [feedback, setFeedback] = useState("");
  /* Evita premiar dos veces la misma misión sin anidar setState. */
  const awardedRef = useRef(new Set(initial.completed));

  const [matchConcept, setMatchConcept] = useState(null);
  const [matchSolved, setMatchSolved] = useState({});
  const [matchError, setMatchError] = useState("");

  const [answer, setAnswer] = useState("");
  const [completeError, setCompleteError] = useState("");

  const [assignments, setAssignments] = useState({});
  const [order, setOrder] = useState(shuffleOrder);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ xp, completed }));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [xp, completed]);

  const rankIndex = RANKS.reduce((acc, rank, index) => (xp >= rank.min ? index : acc), 0);
  const rank = RANKS[rankIndex];
  const nextRank = RANKS[rankIndex + 1];
  const xpToNext = nextRank ? nextRank.min - xp : 0;
  const barMax = nextRank ? nextRank.min : 500;

  const award = (id, points) => {
    if (awardedRef.current.has(id)) return;
    awardedRef.current.add(id);
    setXp((current) => current + points);
    setCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setFeedback(`+${points} XP · misión completada`);
  };

  const resetLab = () => {
    awardedRef.current = new Set();
    setXp(0);
    setCompleted([]);
    setFeedback("");
    setMatchConcept(null);
    setMatchSolved({});
    setMatchError("");
    setAnswer("");
    setCompleteError("");
    setAssignments({});
    setOrder(shuffleOrder);
  };

  const matchDefinitions = MATCH_ORDER.map((index) => MATCH_PAIRS[index]);
  const solvedCount = Object.values(matchSolved).filter(Boolean).length;

  const tryDefinition = (pair) => {
    if (!matchConcept || matchSolved[pair.key]) return;
    if (matchConcept === pair.key) {
      const nextSolved = { ...matchSolved, [pair.key]: true };
      setMatchSolved(nextSolved);
      setMatchConcept(null);
      setMatchError("");
      if (Object.values(nextSolved).filter(Boolean).length === MATCH_PAIRS.length) {
        award("match", 80);
      }
    } else {
      setMatchError("Esa descripción pertenece a otra fase. Intenta de nuevo.");
    }
  };

  const submitComplete = (event) => {
    event.preventDefault();
    if (normalize(answer) === normalize("marco conceptual")) {
      setCompleteError("");
      award("complete", 60);
    } else {
      setCompleteError("Todavía no. Pista: son dos palabras y empieza por «marco».");
    }
  };

  const assign = (index, phase) => {
    setAssignments((prev) => ({ ...prev, [index]: phase }));
  };

  const move = (index, direction) => {
    setOrder((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const classifyCorrect = ACTIVITIES.every((item, index) => assignments[index] === item.phase);
  const orderCorrect = order.join(",") === PHASES.map((phase) => phase.key).join(",");

  useEffect(() => {
    if (classifyCorrect && orderCorrect) award("classify", 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classifyCorrect, orderCorrect]);

  const missions = [
    { key: "match", label: "Emparejar", points: 80, done: completed.includes("match") },
    { key: "complete", label: "Completar", points: 60, done: completed.includes("complete") },
    { key: "classify", label: "Clasificar y ordenar", points: 100, done: completed.includes("classify") },
  ];

  return (
    <div className="pa-lab-block">
      <div className="pa-lab-cta">
        <span aria-hidden="true">🧪</span>
        <div>
          <p className="pa-kicker">Laboratorio de este apunte</p>
          <h3>3 misiones interactivas</h3>
          <p>
            Empareja conceptos, completa definiciones y clasifica actividades. Gana XP, sube de rango y guarda tu
            progreso en el navegador.
          </p>
        </div>
        <button type="button" className="pa-btn pa-btn--lab" onClick={() => setOpen((value) => !value)}>
          {open ? "Cerrar laboratorio" : "Abrir laboratorio"}
        </button>
      </div>

      {open && (
        <motion.div
          className="pa-lab"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.25 }}
        >
          <div className="pa-lab__top">
            <div className="pa-xp">
              <div>
                <strong>{rank.name}</strong>
                <span>{xp} XP {nextRank ? `· faltan ${xpToNext} para ${nextRank.name}` : "· rango máximo"}</span>
              </div>
              <div className="pa-progress">
                <motion.span
                  animate={{ width: `${Math.min(100, (xp / barMax) * 100)}%` }}
                  transition={{ type: "spring", stiffness: 120 }}
                />
              </div>
            </div>
            <button type="button" className="pa-btn pa-btn--ghost pa-btn--small" onClick={resetLab}>
              ↺ Reiniciar laboratorio
            </button>
          </div>

          <div className="pa-lab__nav" role="tablist" aria-label="Misiones del laboratorio">
            {missions.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={mission === item.key}
                className={`pa-lab__tab ${mission === item.key ? "is-active" : ""} ${item.done ? "is-done" : ""}`}
                onClick={() => setMission(item.key)}
              >
                <span>{item.done ? "✓" : "•"}</span>
                <strong>{item.label}</strong>
                <small>+{item.points} XP</small>
              </button>
            ))}
          </div>

          {feedback && <div className="pa-lab__feedback">{feedback}</div>}

          {mission === "match" && (
            <div className="pa-mission">
              <div className="pa-mission__head">
                <div>
                  <h4>Misión 1 · Empareja concepto y definición</h4>
                  <p className="pa-muted">Haz clic en una fase y luego en su definición. {solvedCount}/4 resueltas.</p>
                </div>
                <span className="pa-status pa-status--good">+80 XP</span>
              </div>
              <div className="pa-match-grid">
                <div className="pa-match-col">
                  {MATCH_PAIRS.map((pair) => (
                    <button
                      key={pair.key}
                      type="button"
                      className={`pa-match-item ${matchConcept === pair.key ? "is-selected" : ""} ${
                        matchSolved[pair.key] ? "is-solved" : ""
                      }`}
                      onClick={() => !matchSolved[pair.key] && setMatchConcept(pair.key)}
                      disabled={matchSolved[pair.key]}
                    >
                      {pair.concept}
                      {matchSolved[pair.key] ? " ✓" : ""}
                    </button>
                  ))}
                </div>
                <div className="pa-match-col">
                  {matchDefinitions.map((pair) => (
                    <button
                      key={pair.key}
                      type="button"
                      className={`pa-match-item pa-match-item--definition ${
                        matchSolved[pair.key] ? "is-solved" : ""
                      }`}
                      onClick={() => tryDefinition(pair)}
                      disabled={matchSolved[pair.key]}
                    >
                      {pair.definition}
                    </button>
                  ))}
                </div>
              </div>
              {matchError && <p className="pa-error">{matchError}</p>}
            </div>
          )}

          {mission === "complete" && (
            <div className="pa-mission">
              <div className="pa-mission__head">
                <div>
                  <h4>Misión 2 · Completa la definición</h4>
                  <p className="pa-muted">Escribe la palabra o expresión que falta.</p>
                </div>
                <span className="pa-status pa-status--good">+60 XP</span>
              </div>
              <blockquote className="pa-cloze">
                “Es el <mark>__________</mark> que describe lo que hacen los administradores y cómo lo hacen.”
              </blockquote>
              <form className="pa-cloze-form" onSubmit={submitComplete}>
                <input
                  className="pa-input"
                  type="text"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Escribe la respuesta…"
                  aria-label="Respuesta para completar la definición"
                />
                <button type="submit" className="pa-btn pa-btn--primary pa-btn--small">
                  Comprobar
                </button>
              </form>
              {completed.includes("complete") ? (
                <p className="pa-success">✓ Correcto: «marco conceptual».</p>
              ) : (
                <p className="pa-muted pa-small">Pista: empieza por «marco…» y tiene dos palabras.</p>
              )}
              {completeError && <p className="pa-error">{completeError}</p>}
            </div>
          )}

          {mission === "classify" && (
            <div className="pa-mission">
              <div className="pa-mission__head">
                <div>
                  <h4>Misión 3 · Clasifica y ordena</h4>
                  <p className="pa-muted">Asigna cada actividad a su etapa y ordena las fases del ciclo.</p>
                </div>
                <span className="pa-status pa-status--good">+100 XP</span>
              </div>

              <div className="pa-classify">
                {ACTIVITIES.map((item, index) => {
                  const chosen = assignments[index];
                  const correct = chosen === item.phase;
                  return (
                    <div className={`pa-classify-row ${correct ? "is-correct" : ""}`} key={item.text}>
                      <span>{item.text}</span>
                      <div>
                        {PHASES.map((phase) => (
                          <button
                            key={phase.key}
                            type="button"
                            className={chosen === phase.key ? "is-selected" : ""}
                            style={{ "--phase": phase.color }}
                            onClick={() => assign(index, phase.key)}
                          >
                            {phase.name}
                          </button>
                        ))}
                      </div>
                      {chosen && <small className={correct ? "is-good" : "is-bad"}>{correct ? "✓" : "✕"}</small>}
                    </div>
                  );
                })}
              </div>

              <div className="pa-order">
                <p className="pa-kicker">Ordena el ciclo</p>
                <div className="pa-order-list">
                  {order.map((key, index) => {
                    const phase = PHASES.find((item) => item.key === key);
                    return (
                      <div className="pa-order-item" key={key} style={{ "--phase": phase.color }}>
                        <span>{index + 1}</span>
                        <strong>{phase.name}</strong>
                        <div>
                          <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Subir">
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => move(index, 1)}
                            disabled={index === order.length - 1}
                            aria-label="Bajar"
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className={orderCorrect ? "pa-success" : "pa-muted pa-small"}>
                  {orderCorrect ? "✓ Orden correcto." : "Usa las flechas hasta lograr el orden del proceso."}
                </p>
              </div>

              {completed.includes("classify") && (
                <p className="pa-success">✓ Misión completada: clasificación y orden correctos.</p>
              )}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
