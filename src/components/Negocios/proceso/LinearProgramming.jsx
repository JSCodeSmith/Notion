import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { LP_INITIAL, solveLP } from "./procesoData";

const fmt = (value, decimals = 0) =>
  Number.isInteger(Number(value)) ? String(value) : Number(value).toFixed(decimals);

export default function LinearProgramming() {
  const [lp, setLp] = useState({ ...LP_INITIAL });
  const result = useMemo(() => solveLP(lp.c1, lp.c2, lp.b1, lp.b2), [lp]);

  const width = 380;
  const height = 250;
  const margin = { top: 18, right: 14, bottom: 34, left: 42 };
  const maxX = Math.max(lp.b1 / 2, lp.b2, 10) * 1.12;
  const maxY = Math.max(lp.b1, lp.b2 / 2, 10) * 1.12;
  const sx = (x) => margin.left + (x / maxX) * (width - margin.left - margin.right);
  const sy = (y) => height - margin.bottom - (y / maxY) * (height - margin.top - margin.bottom);

  const polygon = result.vertices
    .map((point) => `${sx(point.x).toFixed(1)},${sy(point.y).toFixed(1)}`)
    .join(" ");

  const efficiencyColor =
    result.efficiency >= 85 ? "#2ecc71" : result.efficiency >= 55 ? "#f2c14e" : "#e74c3c";

  const update = (key, value) => setLp((prev) => ({ ...prev, [key]: Number(value) }));

  const reset = () => setLp({ ...LP_INITIAL });

  return (
    <div className="pa-lp">
      <div className="pa-lp-controls">
        <div className="pa-lp-model">
          <p className="pa-kicker">Función objetivo</p>
          <strong>
            Max Z = {lp.c1}x + {lp.c2}y
          </strong>
          <span>
            Restricciones: 2x + y ≤ {lp.b1} h · x + 2y ≤ {lp.b2} insumos
          </span>
        </div>

        {[
          { key: "c1", label: "Coeficiente de x", min: 1, max: 9, step: 1, unit: "" },
          { key: "c2", label: "Coeficiente de y", min: 1, max: 9, step: 1, unit: "" },
          { key: "b1", label: "Horas disponibles", min: 40, max: 200, step: 5, unit: " h" },
          { key: "b2", label: "Insumos disponibles", min: 40, max: 160, step: 5, unit: " insumos" },
        ].map((control) => {
          const fill = ((lp[control.key] - control.min) / (control.max - control.min)) * 100;
          return (
            <label className="pa-control" key={control.key}>
              <span className="pa-control__top">
                <span>{control.label}</span>
                <output>
                  {lp[control.key]}
                  {control.unit}
                </output>
              </span>
              <input
                className="pa-range"
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={lp[control.key]}
                onChange={(event) => update(control.key, event.target.value)}
                style={{ "--fill": `${fill}%`, "--range-color": "#4a90e2" }}
              />
            </label>
          );
        })}

        <button type="button" className="pa-btn pa-btn--ghost pa-btn--small" onClick={reset}>
          ↺ Volver al modelo inicial
        </button>
      </div>

      <div className="pa-lp-output">
        <div className="pa-lp-stats">
          <div className="pa-lp-stat pa-lp-stat--main">
            <span>Beneficio máximo</span>
            <strong>{fmt(result.benefit, 1)}</strong>
            <small>
              Z = {lp.c1}x + {lp.c2}y
            </small>
          </div>
          <div className="pa-lp-stat">
            <span>Producto X</span>
            <strong>{fmt(result.x, 1)}</strong>
            <small>unidades a producir</small>
          </div>
          <div className="pa-lp-stat">
            <span>Producto Y</span>
            <strong>{fmt(result.y, 1)}</strong>
            <small>unidades a producir</small>
          </div>
          <div className="pa-lp-usage">
            <div>
              <span>Horas</span>
              <strong>
                {fmt(result.useHours, 1)} / {lp.b1}
              </strong>
            </div>
            <div className="pa-progress">
              <span style={{ width: `${Math.min(100, (result.useHours / lp.b1) * 100)}%`, background: "#4a90e2" }} />
            </div>
          </div>
          <div className="pa-lp-usage">
            <div>
              <span>Insumos</span>
              <strong>
                {fmt(result.useSupplies, 1)} / {lp.b2}
              </strong>
            </div>
            <div className="pa-progress">
              <span style={{ width: `${Math.min(100, (result.useSupplies / lp.b2) * 100)}%`, background: "#e67e22" }} />
            </div>
          </div>
          <div className="pa-lp-efficiency">
            <div>
              <span>Eficiencia en el uso de recursos</span>
              <strong style={{ color: efficiencyColor }}>{fmt(result.efficiency, 1)}%</strong>
            </div>
            <div className="pa-progress">
              <span style={{ width: `${result.efficiency}%`, background: efficiencyColor }} />
            </div>
            <p className="pa-muted pa-small">
              Promedio de utilización de horas e insumos en el vértice óptimo. 100% significa que el plan satura
              ambos recursos.
            </p>
          </div>
        </div>

        <div className="pa-lp-chart">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Región factible y punto óptimo">
            {[0, 1, 2, 3, 4].map((tick) => {
              const x = margin.left + (tick / 4) * (width - margin.left - margin.right);
              const y = height - margin.bottom - (tick / 4) * (height - margin.top - margin.bottom);
              return (
                <g key={tick}>
                  <line x1={x} y1={margin.top} x2={x} y2={height - margin.bottom} stroke="#2f2f2f" strokeWidth="1" />
                  <line x1={margin.left} y1={y} x2={width - margin.right} y2={y} stroke="#2f2f2f" strokeWidth="1" />
                </g>
              );
            })}
            <line
              x1={margin.left}
              y1={height - margin.bottom}
              x2={width - margin.right}
              y2={height - margin.bottom}
              stroke="#666"
            />
            <line x1={margin.left} y1={margin.top} x2={margin.left} y2={height - margin.bottom} stroke="#666" />

            {result.vertices.length > 1 && (
              <polygon points={polygon} fill="rgba(46,204,113,0.16)" stroke="#2ecc71" strokeWidth="1.5" />
            )}

            <line
              x1={sx(0)}
              y1={sy(lp.b1)}
              x2={sx(lp.b1 / 2)}
              y2={sy(0)}
              stroke="#4a90e2"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <line
              x1={sx(0)}
              y1={sy(lp.b2 / 2)}
              x2={sx(lp.b2)}
              y2={sy(0)}
              stroke="#e67e22"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            <motion.circle
              cx={sx(result.x)}
              cy={sy(result.y)}
              r="5.5"
              fill="#fff"
              stroke="#111"
              strokeWidth="2"
              animate={{ cx: sx(result.x), cy: sy(result.y) }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
            />
            <text x={sx(result.x) + 9} y={sy(result.y) - 8} fill="#fff" fontSize="10">
              Óptimo ({fmt(result.x, 1)}, {fmt(result.y, 1)})
            </text>

            <text x={margin.left - 8} y={margin.top + 4} fill="#8a8a8a" fontSize="9" textAnchor="end">
              y
            </text>
            <text
              x={(margin.left + width - margin.right) / 2}
              y={height - margin.bottom + 16}
              fill="#8a8a8a"
              fontSize="9"
              textAnchor="middle"
            >
              x · producto 1
            </text>
            <text x={margin.left} y={height - 6} fill="#8a8a8a" fontSize="9" textAnchor="middle">
              0
            </text>
            <text x={width - margin.right} y={height - 6} fill="#8a8a8a" fontSize="9" textAnchor="middle">
              {Math.round(maxX)}
            </text>
          </svg>
          <div className="pa-lp-legend">
            <span><i style={{ background: "#4a90e2" }} /> 2x + y ≤ {lp.b1} h</span>
            <span><i style={{ background: "#e67e22" }} /> x + 2y ≤ {lp.b2} insumos</span>
            <span><i style={{ background: "#2ecc71" }} /> Región factible</span>
            <span><i style={{ background: "#fff" }} /> Óptimo</span>
          </div>
        </div>
      </div>
    </div>
  );
}
