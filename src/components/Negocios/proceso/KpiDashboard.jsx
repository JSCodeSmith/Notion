import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { COMPANIES, INITIAL_COMPANY, PHASES } from "./procesoData";

const percent = (value, min, max) => Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

function formatKpi(kpi, value) {
  const decimals = kpi.decimals ?? 0;
  if (kpi.format === "money") {
    return `$${Number(value).toLocaleString("en-US", { maximumFractionDigits: decimals })}`;
  }
  if (kpi.format === "percent") return `${Number(value).toFixed(decimals)}%`;
  if (kpi.format === "min") return `${Number(value).toFixed(decimals)} min`;
  if (kpi.format === "unit") return `${Number(value).toFixed(decimals)}${kpi.unit ?? ""}`;
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: decimals });
}

function kpiStatus(kpi, value) {
  const target = kpi.target;
  if (kpi.goodRange) {
    const [low, high] = kpi.goodRange;
    if (value >= low && value <= high) return { label: "Óptimo", tone: "good", color: "#2ecc71" };
    if (value >= low * 0.55 && value <= high * 1.35) {
      return { label: "Atención", tone: "warn", color: "#f2c14e" };
    }
    return { label: "Crítico", tone: "bad", color: "#e74c3c" };
  }
  if (kpi.lowerBetter) {
    if (value <= target) return { label: "Óptimo", tone: "good", color: "#2ecc71" };
    if (value <= target * 1.4) return { label: "Atención", tone: "warn", color: "#f2c14e" };
    return { label: "Crítico", tone: "bad", color: "#e74c3c" };
  }
  if (value >= target) return { label: "Óptimo", tone: "good", color: "#2ecc71" };
  if (value >= target * 0.7) return { label: "Atención", tone: "warn", color: "#f2c14e" };
  return { label: "Crítico", tone: "bad", color: "#e74c3c" };
}

export default function KpiDashboard() {
  const [companyKey, setCompanyKey] = useState(INITIAL_COMPANY);
  const [focus, setFocus] = useState("planificacion");
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      Object.values(COMPANIES).map((company) => [
        company.key,
        Object.fromEntries(company.kpis.map((kpi) => [kpi.key, kpi.value])),
      ]),
    ),
  );

  const company = COMPANIES[companyKey];
  const current = values[companyKey];

  const summary = useMemo(() => {
    const states = company.kpis.map((kpi) => kpiStatus(kpi, current[kpi.key]));
    const bad = states.filter((state) => state.tone === "bad").length;
    const warn = states.filter((state) => state.tone === "warn").length;
    if (bad) {
      return {
        tone: "bad",
        text: `${bad} indicador${bad > 1 ? "es" : ""} en estado crítico. Revisa la etapa de control.`,
      };
    }
    if (warn) return { tone: "warn", text: `${warn} indicador${warn > 1 ? "es" : ""} requiere atención.` };
    return { tone: "good", text: "Todos los indicadores están en rango óptimo." };
  }, [company, current]);

  const update = (kpi, value) => {
    setValues((prev) => ({
      ...prev,
      [companyKey]: { ...prev[companyKey], [kpi.key]: value },
    }));
    setFocus(kpi.phase);
  };

  return (
    <div className="pa-dashboard">
      <div className="pa-company-tabs" role="tablist" aria-label="Seleccionar empresa">
        {Object.values(COMPANIES).map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={companyKey === item.key}
            className={`pa-company-tab ${companyKey === item.key ? "is-active" : ""}`}
            onClick={() => {
              setCompanyKey(item.key);
              setFocus("planificacion");
            }}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="pa-dashboard__head">
        <div>
          <h3>{company.name}</h3>
          <p className="pa-muted">{company.tagline}</p>
        </div>
        <span className={`pa-status pa-status--${summary.tone}`}>{summary.text}</span>
      </div>

      <div className="pa-mini-flow" aria-label="Etapa que alimenta el indicador">
        {PHASES.map((phase) => (
          <span
            key={phase.key}
            className={focus === phase.key ? "is-active" : ""}
            style={{ "--phase": phase.color }}
          >
            <i />
            {phase.name}
          </span>
        ))}
      </div>

      <div className="pa-kpi-grid">
        {company.kpis.map((kpi) => {
          const value = current[kpi.key];
          const status = kpiStatus(kpi, value);
          const fill = percent(value, kpi.min, kpi.max);
          return (
            <article className="pa-kpi-card" key={kpi.key}>
              <div className="pa-kpi-card__top">
                <span>{kpi.label}</span>
                <span className={`pa-status pa-status--${status.tone}`}>{status.label}</span>
              </div>
              <strong className="pa-kpi-value">{formatKpi(kpi, value)}</strong>
              <div className="pa-progress">
                <motion.span
                  animate={{ width: `${fill}%`, background: status.color }}
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                />
              </div>
              <input
                className="pa-range"
                type="range"
                min={kpi.min}
                max={kpi.max}
                step={kpi.step}
                value={value}
                onChange={(event) => update(kpi, Number(event.target.value))}
                style={{
                  "--fill": `${fill}%`,
                  "--range-color": status.color,
                }}
                aria-label={kpi.label}
              />
              <div className="pa-kpi-scale">
                <span>{formatKpi(kpi, kpi.min)}</span>
                <span>{formatKpi(kpi, kpi.max)}</span>
              </div>
              <p className="pa-muted pa-small">{kpi.readout}</p>
            </article>
          );
        })}
      </div>

      <p className="pa-insight">{company.insight}</p>
    </div>
  );
}
