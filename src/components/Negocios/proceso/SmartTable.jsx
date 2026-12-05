import { useState } from "react";
import { COMPANIES, SMART_INITIAL, evaluateSmart } from "./procesoData";

const abbreviation = (name) => (name === "Coca-Cola" ? "CC" : name.slice(0, 2).toUpperCase());

export default function SmartTable() {
  const [goals, setGoals] = useState({ ...SMART_INITIAL });

  const update = (key, value) => {
    setGoals((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="pa-smart">
      <div className="pa-table-wrap">
        <table className="pa-smart-table">
          <thead>
            <tr>
              <th scope="col">Empresa</th>
              <th scope="col">Meta SMART</th>
              <th scope="col">Indicador actualizado</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(COMPANIES).map((company) => {
              const result = evaluateSmart(goals[company.key]);
              return (
                <tr key={company.key}>
                  <td data-label="Empresa">
                    <div className="pa-smart-company">
                      <i>{abbreviation(company.name)}</i>
                      <span>{company.name}</span>
                    </div>
                  </td>
                  <td data-label="Meta SMART">
                    <textarea
                      className="pa-smart-input"
                      rows={3}
                      value={goals[company.key]}
                      onChange={(event) => update(company.key, event.target.value)}
                      aria-label={`Meta SMART de ${company.name}`}
                    />
                  </td>
                  <td data-label="Indicador actualizado">
                    <div className="pa-smart-output">
                      <span className={`pa-status pa-status--${result.tone}`}>{result.label}</span>
                      <div className="pa-smart-chips">
                        {result.chips.length > 0 ? (
                          result.chips.map((chip, index) => <span key={`${chip}-${index}`}>{chip}</span>)
                        ) : (
                          <span className="is-muted">sin cifras ni plazo</span>
                        )}
                      </div>
                      <p className="pa-muted pa-small">{result.message}</p>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="pa-note">
        ✎ Prueba a borrar los números o el plazo de una meta para ver cómo el indicador pierde calidad.
      </p>
    </div>
  );
}
