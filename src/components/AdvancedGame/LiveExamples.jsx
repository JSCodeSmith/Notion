import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getLiveExample } from "./liveExampleConfigs";
import CodeEditor from "../CodeBlock/CodeEditor";
import { escapeHtml, formatValue } from "../SimuladorFind/findTrace";
import {
  categoriaVisual,
  codigoInicial,
  elementosIniciales,
  etiquetaColeccion,
  paletaDe,
  preludioDatos,
  tituloBuilder,
  valorTexto,
} from "../ApunteLab/simuladorApunte";
import "../SimuladorFind/SandboxPro.css";

const TIMEOUT_MS = 4000;

const coincide = (valor, objetivo) => {
  const a = valorTexto(valor).toLowerCase();
  const b = valorTexto(objetivo).toLowerCase();
  return a === b || (b.length > 0 && a.includes(b));
};

export default function LiveExamples({ metodo, metodoId }) {
  const config = useMemo(() => {
    const base = metodo ?? { id: metodoId, titulo: metodoId };
    const live = getLiveExample(base) ?? getLiveExample(metodoId);
    const categoria = live?.categoria ?? categoriaVisual(base);
    const codigo = live?.codigo ?? codigoInicial(base);
    const elementos = elementosIniciales(base, categoria, codigo);

    return {
      categoria,
      codigo,
      elementos,
      etiqueta: live?.etiqueta ?? base.titulo ?? metodoId ?? "Ejemplo",
      titulo: live?.titulo ?? "Ejemplo del apunte",
      descripcion:
        live?.descripcion ??
        "Ejecuta el ejemplo con tus propios datos y observa el resultado.",
      prueba:
        live?.prueba ??
        "Cambia los datos del constructor, edita el código y vuelve a ejecutar.",
      preludio: live?.preludio,
      entorno: live?.entorno,
      estricto: live?.estricto,
    };
  }, [metodo, metodoId]);

  const paleta = useMemo(
    () => paletaDe(metodo ?? { id: metodoId }, config.categoria, config.elementos),
    [metodo, metodoId, config.categoria, config.elementos],
  );

  const [elementos, setElementos] = useState(config.elementos);
  const [codigo, setCodigo] = useState(config.codigo);
  const [logs, setLogs] = useState([
    {
      type: "system",
      html: `Sandbox listo. ${escapeHtml(config.etiqueta)} tiene datos de prueba.`,
    },
  ]);
  const [isJsonOpen, setIsJsonOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState(JSON.stringify(config.elementos));
  const [editorWidth, setEditorWidth] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const [stepModalOpen, setStepModalOpen] = useState(false);
  const [stepTarget, setStepTarget] = useState("");
  const [simulationState, setSimulationState] = useState(null);
  const [running, setRunning] = useState(false);

  const consoleBodyRef = useRef(null);
  const workspaceRef = useRef(null);
  const workerRef = useRef(null);
  const timeoutRef = useRef(null);
  const runIdRef = useRef(0);

  const cancelar = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => () => cancelar(), [cancelar]);

  /* Auto-scroll suave de la consola. */
  useEffect(() => {
    if (consoleBodyRef.current) {
      consoleBodyRef.current.scrollTo({
        top: consoleBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [logs]);

  /* Divisor editor / consola. */
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const percentage = ((e.clientX - rect.left) / rect.width) * 100;
      setEditorWidth(Math.max(20, Math.min(80, percentage)));
    };
    const handleMouseUp = () => setIsResizing(false);

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
    } else {
      document.body.style.cursor = "default";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  const addLog = useCallback(
    (html, type = "info") => setLogs((prev) => [...prev, { type, html }]),
    [],
  );
  const clearConsole = useCallback(() => setLogs([]), []);

  /* ---------------- Constructor de datos ---------------- */

  const agregar = (valor) => {
    if (elementos.length >= 20) return;
    const siguiente = [...elementos, valor];
    setElementos(siguiente);
    setJsonInput(JSON.stringify(siguiente));
  };

  const quitar = (indice) => {
    const siguiente = elementos.filter((_, i) => i !== indice);
    setElementos(siguiente);
    setJsonInput(JSON.stringify(siguiente));
  };

  const aleatorio = () => {
    const cantidad = Math.floor(Math.random() * 8) + 3;
    const siguiente = Array.from(
      { length: cantidad },
      () => paleta[Math.floor(Math.random() * paleta.length)],
    );
    setElementos(siguiente);
    setJsonInput(JSON.stringify(siguiente));
  };

  const mezclar = () => {
    const copia = [...elementos];
    for (let i = copia.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    setElementos(copia);
    setJsonInput(JSON.stringify(copia));
  };

  const vaciar = () => {
    setElementos([]);
    setJsonInput("[]");
  };

  const aplicarJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) throw new Error("No es un array válido");
      const siguiente = parsed.slice(0, 20);
      setElementos(siguiente);
      setJsonInput(JSON.stringify(siguiente));
      addLog("Datos actualizados.", "system");
    } catch (e) {
      addLog(
        `<span class="sp-code-error">Error JSON:</span> ${escapeHtml(e.message)}`,
        "error",
      );
      setJsonInput(JSON.stringify(elementos));
    }
  };

  /* ---------------- Drag & Drop ---------------- */

  const handleDragStart = (e, indice) => {
    e.dataTransfer.setData("text/plain", String(indice));
    e.currentTarget.classList.add("dragging");
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");
  };
  const handleDragLeave = (e) => e.currentTarget.classList.remove("drag-over");
  const handleDrop = (e, destino) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-over");
    const origen = parseInt(e.dataTransfer.getData("text/plain"), 10);
    if (origen === destino || Number.isNaN(origen)) return;
    const copia = [...elementos];
    const [movido] = copia.splice(origen, 1);
    copia.splice(destino, 0, movido);
    setElementos(copia);
    setJsonInput(JSON.stringify(copia));
  };
  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove("dragging");
    document
      .querySelectorAll(".sp-chip.drag-over")
      .forEach((chip) => chip.classList.remove("drag-over"));
  };

  /* ---------------- Ejecución real en worker ---------------- */

  const ejecutar = useCallback(() => {
    if (elementos.length === 0) {
      addLog("La colección está vacía. Añade elementos primero.", "error");
      return;
    }

    if (typeof window === "undefined" || typeof Worker === "undefined") {
      addLog("Este sandbox necesita un navegador con Web Workers.", "error");
      return;
    }

    const source = codigo;
    const preludio = `${preludioDatos(
      config.categoria,
      elementos,
      source,
    )}${config.preludio ? `${config.preludio}\n` : ""}`;

    cancelar();
    const id = runIdRef.current + 1;
    runIdRef.current = id;
    setRunning(true);
    setLogs([
      {
        type: "system",
        html: `▶ Ejecutando ${escapeHtml(config.etiqueta)} en un worker aislado…`,
      },
      {
        type: "info",
        html: `<span class="sp-code-comment">${escapeHtml(preludio.trim())}</span>`,
      },
    ]);

    let worker;
    try {
      worker = new Worker(new URL("./advancedGameWorker.js", import.meta.url), {
        type: "module",
      });
    } catch {
      setRunning(false);
      addLog("No se pudo iniciar el sandbox.", "error");
      return;
    }

    workerRef.current = worker;

    timeoutRef.current = window.setTimeout(() => {
      if (runIdRef.current !== id) return;
      cancelar();
      setRunning(false);
      addLog("⏱️ Tiempo agotado (4 s). Revisa si hay un bucle infinito.", "error");
    }, TIMEOUT_MS);

    worker.onmessage = (evento) => {
      const data = evento.data ?? {};
      if (runIdRef.current !== id) return;
      cancelar();
      setRunning(false);

      const logsWorker = Array.isArray(data.logs)
        ? data.logs.map((log) => ({
            type:
              log?.nivel === "error"
                ? "error"
                : log?.nivel === "warn"
                  ? "system"
                  : "info",
            html: escapeHtml(String(log?.texto ?? "")),
          }))
        : [];

      if (!data.ok) {
        setLogs((prev) => [
          ...prev,
          ...logsWorker,
          {
            type: "error",
            html: `💥 ${escapeHtml(data.error || "Error desconocido")}`,
          },
        ]);
        return;
      }

      setLogs((prev) => [
        ...prev,
        ...logsWorker,
        {
          type: "success",
          html: `✅ Retorna: ${escapeHtml(String(data.texto ?? "undefined"))}`,
        },
      ]);
    };

    worker.onerror = (evento) => {
      if (runIdRef.current !== id) return;
      cancelar();
      setRunning(false);
      addLog(
        `💥 ${escapeHtml(evento?.message || "Fallo del entorno de ejecución.")}`,
        "error",
      );
    };

    worker.postMessage({
      id,
      codigo: source,
      preludio,
      estricto: config.estricto !== false,
      trazar: false,
    });
  }, [addLog, cancelar, codigo, config, elementos]);

  /* ---------------- Paso a paso visual ---------------- */

  const startStepByStep = () => {
    if (elementos.length === 0) {
      addLog("Añade elementos al constructor primero.", "error");
      return;
    }
    setStepTarget(valorTexto(elementos[0]));
    setStepModalOpen(true);
  };

  const executeStepByStep = async () => {
    if (!stepTarget.trim()) return;
    setStepModalOpen(false);
    clearConsole();
    addLog(
      `<span class="sp-code-comment">// 👣 Iniciando simulación visual de ${escapeHtml(config.etiqueta)}</span>`,
      "system",
    );

    let encontrado = false;

    for (let i = 0; i < elementos.length; i += 1) {
      setSimulationState({
        index: i,
        valor: valorTexto(elementos[i]),
        target: stepTarget,
        status: "evaluating",
      });
      await new Promise((r) => setTimeout(r, 700));

      if (coincide(elementos[i], stepTarget)) {
        setSimulationState({
          index: i,
          valor: valorTexto(elementos[i]),
          target: stepTarget,
          status: "success",
        });
        addLog(
          `<span class="sp-code-index">[${i}]</span> <span class="sp-code-str">"${escapeHtml(
            valorTexto(elementos[i]),
          )}"</span> coincide con <span class="sp-code-str">"${escapeHtml(
            stepTarget,
          )}"</span> ➔ <span class="sp-code-success">TRUE</span>. Cortocircuito.`,
          "success",
        );
        encontrado = true;
        await new Promise((r) => setTimeout(r, 1200));
        break;
      }

      setSimulationState({
        index: i,
        valor: valorTexto(elementos[i]),
        target: stepTarget,
        status: "fail",
      });
      addLog(
        `<span class="sp-code-index">[${i}]</span> <span class="sp-code-str">"${escapeHtml(
          valorTexto(elementos[i]),
        )}"</span> no coincide con <span class="sp-code-str">"${escapeHtml(
          stepTarget,
        )}"</span> ➔ <span class="sp-code-error">FALSE</span>. Continúa.`,
        "system",
      );
      await new Promise((r) => setTimeout(r, 300));
    }

    if (!encontrado) {
      addLog(
        `<span class="sp-code-error">❌ Fin de la colección. No se encontró "${escapeHtml(
          stepTarget,
        )}".</span>`,
        "error",
      );
    }

    setSimulationState(null);
  };

  /* ---------------- REPL ---------------- */

  const handleRepl = (e) => {
    if (e.key !== "Enter") return;
    const cmd = e.target.value;
    if (!cmd.trim()) return;
    addLog(`<span class="sp-code-comment">> ${escapeHtml(cmd)}</span>`, "system");

    try {
      const fn = new Function(
        "emojis",
        "texto",
        "numeros",
        "fecha",
        "array",
        "datos",
        `return (${cmd});`,
      );
      const resultado = fn(
        config.categoria === "array" ||
          config.categoria === "texto" ||
          config.categoria === "regexp"
          ? elementos
          : [],
        elementos.join(" "),
        config.categoria === "numero" ? elementos : [],
        config.categoria === "fecha"
          ? new Date(elementos[0] ?? Date.now())
          : new Date(),
        elementos,
        elementos,
      );
      addLog(
        `<span class="sp-code-success">&lt;- ${escapeHtml(formatValue(resultado))}</span>`,
        "success",
      );
    } catch (error) {
      addLog(
        `<span class="sp-code-error">Error: ${escapeHtml(error.message)}</span>`,
        "error",
      );
    }

    e.target.value = "";
  };

  return (
    <div className="sandbox-pro-wrapper">
      <div className="sp-container">
        {/* HEADER */}
        <div className="sp-panel sp-header-panel">
          <div className="sp-header-title">
            <div className="sp-icon-box">🔨</div>
            <div className="sp-header-text">
              <h1>Ejemplos vivos PRO</h1>
              <p>Sandbox interactivo con depuración avanzada · {config.etiqueta}</p>
            </div>
          </div>
        </div>

        {/* BUILDER */}
        <div className="sp-panel sp-builder-section">
          <div className="sp-section-header">
            <span className="sp-section-title">{tituloBuilder(config.categoria)}</span>
            <div className="sp-tools-group">
              <button className="sp-btn-tool" onClick={aleatorio}>
                🎲 Aleatorio
              </button>
              <button
                className="sp-btn-tool"
                onClick={mezclar}
                disabled={elementos.length < 2}
              >
                🔀 Mezclar
              </button>
              <button
                className="sp-btn-tool sp-danger"
                onClick={vaciar}
                disabled={elementos.length === 0}
              >
                🗑 Vaciar
              </button>
            </div>
          </div>

          <div className="sp-emoji-palette">
            {paleta.map((valor, indice) => (
              <span
                key={`${indice}-${valorTexto(valor)}`}
                className="sp-palette-item"
                style={{
                  fontFamily: "monospace",
                  fontSize: "13px",
                  background: "var(--bg-panel-hover)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "6px",
                  padding: "4px 9px",
                }}
                onClick={() => agregar(valor)}
                title={`Añadir ${valorTexto(valor)}`}
              >
                {valorTexto(valor)}
              </span>
            ))}
          </div>

          <div className="sp-array-visualizer">
            <div className="sp-array-info">
              <span>
                {etiquetaColeccion(config.categoria)}{" "}
                <span className="sp-count">{elementos.length}</span> / 20
              </span>
              <button
                className="sp-btn-tool"
                onClick={() => setIsJsonOpen(!isJsonOpen)}
              >
                ✏️ Editar JSON
              </button>
            </div>

            {isJsonOpen && (
              <div className="sp-json-editor">
                <textarea
                  className="sp-json-textarea"
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  onBlur={aplicarJson}
                />
              </div>
            )}

            <div className="sp-chips-container">
              {elementos.length === 0 ? (
                <div className="sp-empty-array">La colección está vacía.</div>
              ) : (
                elementos.map((valor, indice) => {
                  const resaltado =
                    simulationState && simulationState.index === indice;
                  let chipClass = "sp-chip";
                  if (resaltado) {
                    if (simulationState.status === "success") {
                      chipClass += " sp-chip-success";
                    } else if (simulationState.status === "fail") {
                      chipClass += " sp-chip-error";
                    } else {
                      chipClass += " sp-chip-scanning";
                    }
                  }

                  return (
                    <div
                      key={`${indice}-${valorTexto(valor)}`}
                      className={chipClass}
                      draggable
                      onDragStart={(e) => handleDragStart(e, indice)}
                      onDragEnd={handleDragEnd}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, indice)}
                    >
                      <span className="sp-chip-index">[{indice}]</span>
                      <span
                        className="sp-chip-emoji"
                        style={{ fontSize: "13px", fontFamily: "monospace" }}
                      >
                        {valorTexto(valor)}
                      </span>
                      <button
                        className="sp-chip-close"
                        onClick={() => quitar(indice)}
                        aria-label={`Quitar ${valorTexto(valor)}`}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* WORKSPACE */}
        <div className="sp-workspace" ref={workspaceRef}>
          <div className="sp-editor-wrapper" style={{ width: `${editorWidth}%` }}>
            <div className="sp-window-header">
              <div className="sp-dots">
                <div className="sp-dot r" />
                <div className="sp-dot y" />
                <div className="sp-dot g" />
              </div>
              <span>ejemplo.js</span>
            </div>
            <div className="sp-editor-container">
              <CodeEditor
                value={codigo}
                onChange={setCodigo}
                onRun={ejecutar}
                readOnly={running || !!simulationState}
                className="code-editor--fill"
                ariaLabel={`Editor de ${config.etiqueta}`}
              />
            </div>
            <div className="sp-editor-footer">
              <button
                className="sp-btn-run"
                onClick={ejecutar}
                disabled={running || !!simulationState}
              >
                ▶ Ejecutar
              </button>
              <button
                className="sp-btn-action"
                onClick={startStepByStep}
                disabled={running || !!simulationState}
              >
                👣 Paso a Paso
              </button>
            </div>
          </div>

          <div
            className={`sp-resizer ${isResizing ? "resizing" : ""}`}
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
          />

          <div
            className="sp-console-wrapper"
            style={{ width: `${100 - editorWidth}%` }}
          >
            <div className="sp-window-header">
              <div className="sp-dots">
                <div className="sp-dot r" />
                <div className="sp-dot y" />
                <div className="sp-dot g" />
              </div>
              <span>Consola</span>
            </div>
            <div className="sp-console-output" ref={consoleBodyRef}>
              {logs.map((log, i) => (
                <div
                  key={`${config.etiqueta}-log-${i}`}
                  className={`sp-log-line sp-log-${log.type}`}
                >
                  <span
                    className="sp-log-text"
                    dangerouslySetInnerHTML={{ __html: log.html }}
                  />
                </div>
              ))}
            </div>
            <div className="sp-console-repl">
              <div className="sp-repl-prompt">&gt;</div>
              <input
                type="text"
                className="sp-repl-input"
                placeholder="Escribe código aquí..."
                onKeyDown={handleRepl}
                disabled={running || !!simulationState}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MODAL PASO A PASO */}
      {stepModalOpen && (
        <div className="sp-modal-overlay">
          <div className="sp-modal">
            <h3>👣 Simulador Paso a Paso</h3>
            <p>¿Qué valor quieres seguir visualmente en el tablero?</p>
            <input
              type="text"
              value={stepTarget}
              onChange={(e) => setStepTarget(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && executeStepByStep()}
            />
            <div className="sp-modal-actions">
              <button
                className="sp-btn-action"
                onClick={() => setStepModalOpen(false)}
              >
                Cancelar
              </button>
              <button className="sp-btn-run" onClick={executeStepByStep}>
                Iniciar Simulación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALERTA VISUAL */}
      {simulationState && (
        <div className="sp-simulation-alert">
          <div className={`sp-sim-box sp-sim-${simulationState.status}`}>
            <div className="sp-sim-icon">
              {simulationState.status === "evaluating"
                ? "🔍"
                : simulationState.status === "success"
                  ? "🎉"
                  : "❌"}
            </div>
            <div className="sp-sim-content">
              <div className="sp-sim-title">
                {simulationState.status === "evaluating"
                  ? "Evaluando elemento..."
                  : simulationState.status === "success"
                    ? "¡Encontrado!"
                    : "Descartado"}
              </div>
              <div className="sp-sim-code">
                <span className="sp-sim-idx">[{simulationState.index}]</span>{" "}
                {simulationState.valor} === {simulationState.target} ?
              </div>
              {simulationState.status === "success" && (
                <div className="sp-sim-sub">
                  Se detiene la ejecución (Cortocircuito)
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
