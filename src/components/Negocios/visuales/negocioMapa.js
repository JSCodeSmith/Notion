import { esBloque, limpiar, recortar } from "./negocioCalculos.jsx";

/* Convierte un apunte en un árbol: ramas = secciones, hojas = ideas.
   Es pura (sin React) para poder probarla con los apuntes reales. */

const SECCIONES = [
  ["definicion", "📝", "Definición", 1],
  ["queEs", "🧠", "¿Qué es?", 6],
  ["paraQueSirve", "🎯", "¿Para qué sirve?", 3],
  ["comoFunciona", "⚙️", "¿Cómo funciona?", 2],
  ["errores", "⚠️", "Errores comunes", 5],
  ["casos", "💼", "Casos de uso", 4],
  ["relacion", "🧩", "Relación", 7],
];

export function etiqueta(t) {
  const negrita = String(t).match(/\*\*([^*]{3,70})\*\*/);
  if (negrita) return recortar(limpiar(negrita[1]).replace(/[:.]$/, ""), 56);
  const dos = String(t).indexOf(":");
  if (dos > 3 && dos <= 56) return limpiar(String(t).slice(0, dos));
  return recortar(limpiar(t), 56);
}

const empiezaConNegrita = (t) => /^\s*(\d\uFE0F?\u20E3\s*)?\*\*/.test(t);

export function hojasDe(items, max = 5) {
  const texto = (items ?? []).filter(
    (t) => !esBloque(t) && limpiar(t).length > 3,
  );
  const estructurados = texto.filter(empiezaConNegrita);
  const base = estructurados.length >= 2 ? estructurados : texto;
  const vistos = new Set();
  const hojas = [];
  for (const t of base) {
    const label = etiqueta(t);
    if (!label || vistos.has(label.toLowerCase())) continue;
    vistos.add(label.toLowerCase());
    hojas.push({ label, detalle: limpiar(t) });
    if (hojas.length >= max) break;
  }
  return hojas;
}

export function construirMapa(nota, maxRamas = 8) {
  const ramas = [];
  let orden = 0;

  for (const [campo, icon, titulo, prio] of SECCIONES) {
    const hojas = hojasDe(nota[campo], campo === "definicion" ? 3 : 5);
    if (hojas.length)
      ramas.push({ id: campo, icon, titulo, hojas, prio, orden: orden++ });
  }

  for (const parte of nota.partes ?? []) {
    const hojas = (parte.bloques ?? [])
      .map((b) => ({
        label: recortar(limpiar(b.seccion), 56),
        detalle: (b.textos ?? [])
          .filter((t) => !esBloque(t))
          .map(limpiar)
          .join(" · "),
      }))
      .filter((h) => h.label)
      .slice(0, 5);
    if (hojas.length)
      ramas.push({
        id: `parte-${orden}`,
        icon: "🧩",
        titulo: recortar(limpiar(parte.titulo), 40),
        hojas,
        prio: 2.5,
        orden: orden++,
      });
  }

  for (const extra of (nota.extras ?? []).slice(0, 3)) {
    const hojas = hojasDe(extra.textos, 4);
    if (hojas.length)
      ramas.push({
        id: `extra-${orden}`,
        icon: "📎",
        titulo: recortar(
          limpiar(extra.seccion).replace(/^[^\p{L}\d¿]+/u, ""),
          40,
        ),
        hojas,
        prio: 8 + orden / 100,
        orden: orden++,
      });
  }

  const elegidas = [...ramas]
    .sort((a, b) => a.prio - b.prio)
    .slice(0, maxRamas);
  elegidas.sort((a, b) => a.orden - b.orden);

  return {
    centro: { icon: nota.icon ?? "📌", titulo: limpiar(nota.titulo ?? "") },
    ramas: elegidas,
  };
}

/* El mismo contenido como árbol de clasificación (variante `tree`). */
export const mapaComoArbol = (mapa) => ({
  kicker: "Árbol de clasificación",
  titulo: mapa.centro.titulo,
  variante: "tree",
  raiz: {
    icon: mapa.centro.icon,
    titulo: recortar(mapa.centro.titulo, 48),
    hijos: mapa.ramas.map((r) => ({
      icon: r.icon,
      titulo: r.titulo,
      hijos: r.hojas.map((h) => ({ titulo: h.label })),
    })),
  },
});
