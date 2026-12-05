import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  COUNTRIES,
  CRISIS,
  LAUNCH_CHANNELS,
  PROJECT_PHASES,
  STRUCTURES,
} from "./procesoData";

const CASE_TABS = [
  { key: "projects", number: "01", name: "Gestión de proyectos", short: "Proyectos", icon: "📋" },
  { key: "expansion", number: "02", name: "Expansión internacional", short: "Expansión", icon: "🌎" },
  { key: "launch", number: "03", name: "Lanzamiento de producto", short: "Lanzamiento", icon: "🚀" },
  { key: "restructure", number: "04", name: "Reestructuración", short: "Estructura", icon: "🏗️" },
  { key: "crisis", number: "05", name: "Crisis empresarial", short: "Crisis", icon: "⚠️" },
];

const metricColor = (score) => (score >= 70 ? "#2ecc71" : score >= 45 ? "#f2c14e" : "#e74c3c");

function CaseHeader({ item, tag }) {
  return (
    <header className="pa-case-head">
      <span className="pa-case-head__icon" aria-hidden="true">{item.icon}</span>
      <div>
        <p className="pa-kicker">Caso {item.number}</p>
        <h3>{item.name}</h3>
        <p className="pa-muted">{tag}</p>
      </div>
    </header>
  );
}

function ProjectCase() {
  const [current, setCurrent] = useState(0);
  const [checked, setChecked] = useState({});
  const [finished, setFinished] = useState(false);

  const total = PROJECT_PHASES.reduce((sum, phase) => sum + phase.tasks.length, 0);
  const done = Object.values(checked).filter(Boolean).length;
  const progress = Math.round((done / total) * 100);
  const phaseDone = (index) =>
    PROJECT_PHASES[index].tasks.every((_, taskIndex) => checked[`${index}:${taskIndex}`]);
  const boundary = PROJECT_PHASES.findIndex((_, index) => !phaseDone(index));
  const maxUnlocked = boundary === -1 ? PROJECT_PHASES.length - 1 : boundary;
  const currentPhase = PROJECT_PHASES[current];

  const toggle = (index, taskIndex) => {
    setChecked((prev) => ({
      ...prev,
      [`${index}:${taskIndex}`]: !prev[`${index}:${taskIndex}`],
    }));
  };

  const next = () => {
    if (!phaseDone(current)) return;
    if (current === PROJECT_PHASES.length - 1) {
      setFinished(true);
      return;
    }
    setCurrent((value) => value + 1);
  };

  const reset = () => {
    setCurrent(0);
    setChecked({});
    setFinished(false);
  };

  return (
    <div className="pa-case-shell">
      <CaseHeader item={CASE_TABS[0]} tag="Checklist secuencial: no avanza sin completar la fase anterior." />
      <div className="pa-case-body">
        <div className="pa-project-progress">
          <div>
            <span>Avance total · {done}/{total} tareas</span>
            <strong>{progress}%</strong>
          </div>
          <div className="pa-progress">
            <motion.span animate={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 100 }} />
          </div>
        </div>

        <div className="pa-project-timeline">
          {PROJECT_PHASES.map((phase, index) => {
            const complete = phaseDone(index);
            const locked = index > maxUnlocked && !complete;
            return (
              <button
                key={phase.key}
                type="button"
                className={`pa-project-phase ${complete ? "is-done" : ""} ${
                  current === index ? "is-current" : ""
                } ${locked ? "is-locked" : ""}`}
                onClick={() => !locked && setCurrent(index)}
                disabled={locked}
              >
                <span>{complete ? "✓" : String(index + 1).padStart(2, "0")}</span>
                <strong>{phase.name}</strong>
                <small>{complete ? "Completada" : current === index ? "En curso" : locked ? "Bloqueada" : "Pendiente"}</small>
              </button>
            );
          })}
        </div>

        {finished ? (
          <div className="pa-finish">
            <strong>✓ Proyecto cerrado.</strong>
            <p>
              Las cinco fases se completaron en orden. El acta de cierre y las lecciones aprendidas alimentan el
              siguiente ciclo.
            </p>
            <button type="button" className="pa-btn pa-btn--ghost pa-btn--small" onClick={reset}>
              ↺ Reiniciar caso
            </button>
          </div>
        ) : (
          <div className="pa-project-workspace">
            <div className="pa-project-workspace__head">
              <h4>Fase {String(current + 1).padStart(2, "0")} · {currentPhase.name}</h4>
              <span>{currentPhase.description}</span>
            </div>
            <div className="pa-checklist">
              {currentPhase.tasks.map((task, taskIndex) => {
                const id = `${current}:${taskIndex}`;
                return (
                  <label className="pa-check" key={id}>
                    <input
                      type="checkbox"
                      checked={Boolean(checked[id])}
                      onChange={() => toggle(current, taskIndex)}
                    />
                    <span className="pa-check__box" aria-hidden="true" />
                    <span>{task}</span>
                  </label>
                );
              })}
            </div>
            <div className="pa-project-actions">
              <p className="pa-muted pa-small">
                {phaseDone(current)
                  ? "Fase completa. Ya puedes avanzar."
                  : "Completa todas las tareas para desbloquear la siguiente fase."}
              </p>
              <button
                type="button"
                className="pa-btn pa-btn--primary pa-btn--small"
                onClick={next}
                disabled={!phaseDone(current)}
              >
                {current === PROJECT_PHASES.length - 1 ? "Cerrar proyecto" : "Completar y avanzar"} →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ExpansionCase() {
  const [countryKey, setCountryKey] = useState("peru");
  const country = COUNTRIES[countryKey];
  const average = Math.round(country.kpis.reduce((sum, kpi) => sum + kpi.score, 0) / country.kpis.length);
  const verdict = average >= 70 ? "Contexto favorable" : average >= 55 ? "Requiere adaptación" : "Entrada exigente";

  return (
    <div className="pa-case-shell">
      <CaseHeader item={CASE_TABS[1]} tag="Evalúa el contexto con PESTEL y decide si acompaña al plan." />
      <div className="pa-case-body">
        <div className="pa-country-tabs" role="tablist" aria-label="Seleccionar país">
          {Object.values(COUNTRIES).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={countryKey === item.key}
              className={`pa-country-tab ${countryKey === item.key ? "is-active" : ""}`}
              onClick={() => setCountryKey(item.key)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="pa-country-summary">
          <div>
            <strong>{country.name}</strong>
            <span><b>Capital:</b> {country.capital}</span>
            <span><b>Moneda:</b> {country.currency}</span>
            <span><b>Región:</b> {country.region}</span>
          </div>
          <span className={`pa-status pa-status--${average >= 70 ? "good" : average >= 55 ? "warn" : "bad"}`}>
            {verdict} · {average}/100
          </span>
        </div>
        <p className="pa-muted">{country.summary}</p>

        <div className="pa-pestel-grid">
          {country.pestel.map((item, index) => (
            <article className="pa-pestel-card" key={`${item.letter}-${index}`}>
              <div>
                <span>{item.letter}</span>
                <strong>{item.title}</strong>
              </div>
              <p>{item.text}</p>
            </article>
          ))}
        </div>

        <div className="pa-expansion-bottom">
          <div className="pa-subcard">
            <div className="pa-subcard__head">
              <h4>Tendencias específicas</h4>
              <span>Señales para el plan de entrada</span>
            </div>
            <ul className="pa-trends">
              {country.trends.map((trend) => <li key={trend}>{trend}</li>)}
            </ul>
          </div>
          <div className="pa-subcard">
            <div className="pa-subcard__head">
              <h4>Dashboard de entrada</h4>
              <span>Barras de favorabilidad · datos didácticos</span>
            </div>
            <div className="pa-metric-grid">
              {country.kpis.map((kpi) => (
                <div className="pa-metric-card" key={kpi.label}>
                  <span>{kpi.label}</span>
                  <strong>{kpi.value}</strong>
                  <div className="pa-progress">
                    <span style={{ width: `${kpi.score}%`, background: metricColor(kpi.score) }} />
                  </div>
                  <small>{kpi.note}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const monthsUntil = (dateString) => {
  const target = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.max(0, (target.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30.44));
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function LaunchCase() {
  const [budget, setBudget] = useState(60000);
  const [date, setDate] = useState("2027-06-05");
  const [channelKey, setChannelKey] = useState("ecommerce");

  const metrics = useMemo(() => {
    const channel = LAUNCH_CHANNELS[channelKey];
    const months = monthsUntil(date);
    const budgetScore = clamp(100 - (Math.abs(budget - channel.optimalBudget) / channel.optimalBudget) * 100, 0, 100);
    const leadScore = clamp((months / channel.minLead) * 100, 0, 100);
    const channelScore = channel.base;
    const compliance = Math.round(budgetScore * 0.4 + leadScore * 0.3 + channelScore * 0.3);
    const deviation = 100 - compliance;
    const phases = [
      { key: "planificacion", name: "Planear lanzamiento", score: Math.round(budgetScore * 0.6 + leadScore * 0.4), note: "Presupuesto, fecha y alcance definidos." },
      { key: "organizacion", name: "Organizar equipos", score: Math.round(channelScore), note: "Canal, proveedores y responsables listos." },
      { key: "direccion", name: "Dirigir ejecución", score: Math.round(budgetScore * 0.35 + leadScore * 0.35 + channelScore * 0.3), note: "Coordinación de marketing, ventas y operación." },
      { key: "control", name: "Controlar resultados", score: compliance, note: "Seguimiento de metas y desviación." },
    ];
    let label = "Lanzamiento viable";
    let tone = "good";
    if (compliance < 65) {
      label = "Lanzamiento en riesgo";
      tone = "bad";
    } else if (compliance < 85) {
      label = "Requiere ajustes";
      tone = "warn";
    }
    const recommendation =
      budgetScore <= leadScore && budgetScore <= channelScore
        ? `Ajusta el presupuesto hacia $${channel.optimalBudget.toLocaleString("en-US")}: es el punto de inversión más eficiente para ${channel.name.toLowerCase()}.`
        : leadScore <= channelScore
          ? `La fecha deja ${months.toFixed(1)} meses de preparación. El canal necesita al menos ${channel.minLead} meses.`
          : channel.note;
    return { channel, months, budgetScore, leadScore, channelScore, compliance, deviation, phases, label, tone, recommendation };
  }, [budget, date, channelKey]);

  const gaugeColor = metrics.compliance >= 85 ? "#2ecc71" : metrics.compliance >= 65 ? "#f2c14e" : "#e74c3c";
  /* La fecha mínima se fija una sola vez al montar el caso. */
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  return (
    <div className="pa-case-shell">
      <CaseHeader item={CASE_TABS[2]} tag="Ajusta presupuesto, fecha y canal para estimar el cumplimiento." />
      <div className="pa-case-body">
        <div className="pa-launch-grid">
          <div className="pa-launch-controls">
            <label className="pa-control">
              <span className="pa-control__top">
                <span>Presupuesto de lanzamiento</span>
                <output>${budget.toLocaleString("en-US")}</output>
              </span>
              <input
                className="pa-range"
                type="range"
                min="10000"
                max="150000"
                step="5000"
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                style={{
                  "--fill": `${((budget - 10000) / 140000) * 100}%`,
                  "--range-color": "#4a90e2",
                }}
              />
            </label>

            <label className="pa-control">
              <span className="pa-control__top">
                <span>Fecha de lanzamiento</span>
                <output>{date}</output>
              </span>
              <input
                className="pa-input"
                type="date"
                min={today}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>

            <label className="pa-control">
              <span className="pa-control__top">
                <span>Canal principal</span>
                <output>{metrics.channel.name}</output>
              </span>
              <select
                className="pa-input"
                value={channelKey}
                onChange={(event) => setChannelKey(event.target.value)}
              >
                {Object.values(LAUNCH_CHANNELS).map((channel) => (
                  <option key={channel.key} value={channel.key}>{channel.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="pa-launch-phases">
            {metrics.phases.map((phase) => (
              <article className={`pa-launch-phase is-${phase.key}`} key={phase.key}>
                <div>
                  <strong>{phase.name}</strong>
                  <span>{phase.score}%</span>
                </div>
                <div className="pa-progress">
                  <span style={{ width: `${phase.score}%` }} />
                </div>
                <p className="pa-muted pa-small">{phase.note}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="pa-launch-result">
          <div className="pa-gauge" style={{ "--gauge": metrics.compliance, "--gauge-color": gaugeColor }}>
            <div>
              <strong>{metrics.compliance}%</strong>
              <span>cumplimiento</span>
            </div>
          </div>
          <div className="pa-result-summary">
            <div className="pa-result-summary__top">
              <h4>{metrics.label}</h4>
              <span className={`pa-status pa-status--${metrics.tone}`}>
                {metrics.compliance >= 85 ? "Viable" : metrics.compliance >= 65 ? "Ajustar" : "Riesgo"}
              </span>
            </div>
            <div className="pa-result-metrics">
              <div><span>Cumplimiento</span><strong className="is-good">{metrics.compliance}%</strong></div>
              <div><span>Desviación</span><strong className={metrics.deviation > 30 ? "is-bad" : "is-warn"}>{metrics.deviation}%</strong></div>
              <div><span>Preparación</span><strong>{metrics.months.toFixed(1)} meses</strong></div>
            </div>
            <p><b>Lectura:</b> {metrics.recommendation}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StructureDiagram({ structure }) {
  if (structure.key === "horizontal") {
    return (
      <div className="pa-org pa-org--horizontal">
        <div className="pa-org-node pa-org-node--accent">
          <strong>{structure.root}</strong>
          <small>{structure.rootSub}</small>
        </div>
        <span className="pa-org-arrow">→</span>
        <div className="pa-org-horizontal-row">
          {structure.nodes.map((node) => (
            <div className="pa-org-node" key={node.title}>
              <strong>{node.title}</strong>
              <small>{node.sub}</small>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (structure.key === "matricial") {
    return (
      <div className="pa-org pa-org--matricial">
        <div className="pa-org-node pa-org-node--root">
          <strong>{structure.root}</strong>
          <small>{structure.rootSub}</small>
        </div>
        <span className="pa-org-line" />
        <div className="pa-org-axes">
          {structure.nodes.map((node) => (
            <div className="pa-org-node pa-org-node--accent" key={node.title}>
              <strong>{node.title}</strong>
              <small>{node.sub}</small>
            </div>
          ))}
        </div>
        <span className="pa-org-line" />
        <div className="pa-matrix">
          <span className="pa-matrix__corner">Proyecto / Área</span>
          {["Finanzas", "Operaciones", "Marketing", "Personas"].map((area) => (
            <span className="pa-matrix__head" key={area}>{area}</span>
          ))}
          {["Proyecto A", "Proyecto B"].map((project) => (
            <div className="pa-matrix__row" key={project}>
              <span className="pa-matrix__label">{project}</span>
              {["Finanzas", "Operaciones", "Marketing", "Personas"].map((area) => (
                <span className="pa-matrix__cell" key={`${project}-${area}`}>•</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pa-org">
      <div className="pa-org-node pa-org-node--root">
        <strong>{structure.root}</strong>
        <small>{structure.rootSub}</small>
      </div>
      <span className="pa-org-line" />
      <span className="pa-org-bus" />
      <div className="pa-org-row">
        {structure.nodes.map((node) => (
          <div className="pa-org-node" key={node.title}>
            <strong>{node.title}</strong>
            <small>{node.sub}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function RestructureCase() {
  const [structureKey, setStructureKey] = useState("funcional");
  const structure = STRUCTURES[structureKey];

  return (
    <div className="pa-case-shell">
      <CaseHeader item={CASE_TABS[3]} tag="Compara estructuras y observa cómo cambia la coordinación." />
      <div className="pa-case-body">
        <div className="pa-structure-tabs" role="tablist" aria-label="Tipo de estructura">
          {Object.values(STRUCTURES).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={structureKey === item.key}
              className={`pa-structure-tab ${structureKey === item.key ? "is-active" : ""}`}
              onClick={() => setStructureKey(item.key)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="pa-structure-layout">
          <div className="pa-org-stage">
            <StructureDiagram structure={structure} />
          </div>
          <div className="pa-structure-info">
            <article>
              <h4>Qué resuelve</h4>
              <p>{structure.resuelve}</p>
            </article>
            <article>
              <h4>Cuándo conviene</h4>
              <p>{structure.conviene}</p>
            </article>
            <article>
              <h4>Ventajas</h4>
              <ul>{structure.ventajas.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article>
              <h4>Riesgos</h4>
              <ul>{structure.riesgos.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

function CrisisCase() {
  const [typeKey, setTypeKey] = useState("financiera");
  const [checked, setChecked] = useState({});
  const data = CRISIS[typeKey];
  const currentChecks = checked[typeKey] ?? {};
  const completed = data.actions.filter((_, index) => currentChecks[index]).length;
  const progress = Math.round((completed / data.actions.length) * 100);
  const level = progress >= 67 ? "Estabilizado" : progress >= 34 ? "En control" : "Nivel alto";
  const levelTone = progress >= 67 ? "good" : progress >= 34 ? "warn" : "bad";

  const toggle = (index) => {
    setChecked((prev) => ({
      ...prev,
      [typeKey]: { ...(prev[typeKey] ?? {}), [index]: !(prev[typeKey]?.[index]) },
    }));
  };

  const phases = ["planificacion", "organizacion", "direccion", "control"];
  const phaseNames = {
    planificacion: "Plan de contingencia",
    organizacion: "Equipo de crisis",
    direccion: "Dirigir respuesta",
    control: "Controlar avances",
  };

  return (
    <div className="pa-case-shell">
      <CaseHeader item={CASE_TABS[4]} tag="Activa un protocolo de respuesta y sigue la evolución de los indicadores." />
      <div className="pa-case-body">
        <div className="pa-crisis-tabs" role="tablist" aria-label="Tipo de crisis">
          {Object.values(CRISIS).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={typeKey === item.key}
              className={`pa-crisis-tab ${typeKey === item.key ? "is-active" : ""}`}
              onClick={() => setTypeKey(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="pa-crisis-banner">
          <span className={`pa-status pa-status--${levelTone}`}>{level}</span>
          <div>
            <strong>{data.title}</strong>
            <p>{data.summary}</p>
            <small>Protocolo activado: {progress}% ({completed}/{data.actions.length} acciones).</small>
          </div>
        </div>

        <div className="pa-crisis-layout">
          <div className="pa-crisis-actions">
            {phases.map((phase) => {
              const actions = data.actions
                .map((action, index) => ({ ...action, index }))
                .filter((action) => action.phase === phase);
              return (
                <article className="pa-crisis-group" key={phase}>
                  <div className="pa-crisis-group__head">
                    <strong>{phaseNames[phase]}</strong>
                    <span>{actions.filter((action) => currentChecks[action.index]).length}/{actions.length}</span>
                  </div>
                  {actions.map((action) => (
                    <label className="pa-check" key={action.index}>
                      <input
                        type="checkbox"
                        checked={Boolean(currentChecks[action.index])}
                        onChange={() => toggle(action.index)}
                      />
                      <span className="pa-check__box" aria-hidden="true" />
                      <span>{action.label}</span>
                    </label>
                  ))}
                </article>
              );
            })}
          </div>

          <div className="pa-crisis-kpis">
            {data.kpis.map((kpi) => {
              const value = kpi.initial + (kpi.target - kpi.initial) * (progress / 100);
              const decimals = kpi.decimals ?? 0;
              const barColor = progress >= 67 ? "#2ecc71" : progress >= 34 ? "#f2c14e" : kpi.tone;
              return (
                <article className="pa-crisis-kpi" key={kpi.label}>
                  <div>
                    <span>{kpi.label}</span>
                    <strong style={{ color: barColor }}>
                      {Number(value).toFixed(decimals)}{kpi.unit}
                    </strong>
                  </div>
                  <div className="pa-progress">
                    <span style={{ width: `${progress}%`, background: barColor }} />
                  </div>
                  <small>Meta: {kpi.target}{kpi.unit}</small>
                </article>
              );
            })}
          </div>
        </div>
        <p className="pa-note">
          Completa acciones para mejorar los indicadores. La simulación prioriza aprender el orden del proceso:
          plan, equipo, dirección y control.
        </p>
      </div>
    </div>
  );
}

export default function Cases() {
  const [active, setActive] = useState("projects");

  const renderCase = () => {
    if (active === "expansion") return <ExpansionCase />;
    if (active === "launch") return <LaunchCase />;
    if (active === "restructure") return <RestructureCase />;
    if (active === "crisis") return <CrisisCase />;
    return <ProjectCase />;
  };

  return (
    <div className="pa-cases">
      <div className="pa-case-tabs" role="tablist" aria-label="Casos de uso">
        {CASE_TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active === item.key}
            className={`pa-case-tab ${active === item.key ? "is-active" : ""}`}
            onClick={() => setActive(item.key)}
          >
            <span>{item.number}</span>
            <strong>{item.name}</strong>
            <small>{item.short}</small>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          {renderCase()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
