import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QUIZ } from "./procesoData";

/* Quiz de 3 preguntas con explicación y persistencia local.
   Guarda las respuestas elegidas para que el progreso sobreviva al recargar. */
const STORAGE_KEY = "pa-quiz-v1";

const loadAnswers = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
};

const letters = ["A", "B", "C", "D"];

export default function Quiz() {
  const saved = useMemo(() => loadAnswers(), []);
  const [answers, setAnswers] = useState(saved);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = QUIZ[index];
  const chosen = answers[question.id];
  const answered = chosen !== undefined;
  const isCorrect = answered && chosen === question.correct;

  const score = useMemo(
    () => QUIZ.reduce((sum, item) => (answers[item.id] === item.correct ? sum + 1 : sum), 0),
    [answers],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [answers]);

  const choose = (optionIndex) => {
    if (answered) return;
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));
  };

  const next = () => {
    if (index === QUIZ.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setFinished(false);
  };

  const percent = Math.round((score / QUIZ.length) * 100);
  const verdict =
    score === QUIZ.length
      ? "Dominas el proceso administrativo."
      : score >= 2
        ? "Buen resultado: repasa las preguntas falladas."
        : "Vuelve al apunte y prueba otra vez.";

  return (
    <div className="pa-quiz">
      <div className="pa-quiz__top">
        <div>
          <p className="pa-kicker">3 preguntas con explicación</p>
          <h3>Quiz Proceso Administrativo</h3>
        </div>
        <span className="pa-quiz__score">
          Aciertos: <strong>{score}</strong> / {QUIZ.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {finished ? (
          <motion.div
            key="result"
            className="pa-quiz-result"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div className="pa-quiz-result__ring" style={{ "--quiz": percent }}>
              <div>
                <strong>{percent}%</strong>
                <span>{score} de {QUIZ.length}</span>
              </div>
            </div>
            <div>
              <p className="pa-kicker">Resultado final</p>
              <h3>{verdict}</h3>
              <ul className="pa-quiz-review">
                {QUIZ.map((item) => {
                  const ok = answers[item.id] === item.correct;
                  return (
                    <li key={item.id} className={ok ? "is-good" : "is-bad"}>
                      <span>{ok ? "✓" : "✕"}</span>
                      <p>
                        <strong>Pregunta {item.id}:</strong> {item.explanation}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <button type="button" className="pa-btn pa-btn--primary" onClick={restart}>
                ↺ Reiniciar quiz
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22 }}
          >
            <div className="pa-quiz__progress">
              <span>Pregunta {index + 1} de {QUIZ.length}</span>
              <div className="pa-progress">
                <motion.span
                  animate={{ width: `${((index + 1) / QUIZ.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 100, damping: 18 }}
                />
              </div>
            </div>

            <h4 className="pa-quiz__question">{question.question}</h4>

            <div className="pa-quiz__options">
              {question.options.map((option, optionIndex) => {
                const selected = chosen === optionIndex;
                const reveal = answered;
                const correctOption = optionIndex === question.correct;
                const className = [
                  "pa-quiz-option",
                  selected ? "is-selected" : "",
                  reveal && correctOption ? "is-correct" : "",
                  reveal && selected && !correctOption ? "is-wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <motion.button
                    key={option}
                    type="button"
                    className={className}
                    onClick={() => choose(optionIndex)}
                    disabled={answered}
                    whileHover={answered ? undefined : { scale: 1.01 }}
                    whileTap={answered ? undefined : { scale: 0.99 }}
                  >
                    <span className="pa-quiz-option__letter">{letters[optionIndex]}</span>
                    <span>{option}</span>
                    {reveal && correctOption && <span className="pa-quiz-option__mark">✓</span>}
                    {reveal && selected && !correctOption && <span className="pa-quiz-option__mark">✕</span>}
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence>
              {answered && (
                <motion.div
                  className={`pa-quiz__feedback ${isCorrect ? "is-good" : "is-bad"}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <strong>{isCorrect ? "✓ Correcto" : "✕ Revisa el apunte"}</strong>
                  <p>{question.explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pa-quiz__actions">
              <span className="pa-muted pa-small">
                Elige una opción para ver la explicación. Puedes reiniciar al final.
              </span>
              <button
                type="button"
                className="pa-btn pa-btn--primary pa-btn--small"
                onClick={next}
                disabled={!answered}
              >
                {index === QUIZ.length - 1 ? "Ver resultado" : "Siguiente pregunta"} →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
