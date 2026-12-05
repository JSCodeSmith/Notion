/* Datos y cálculos del apunte interactivo de Proceso Administrativo.
   Todo es puro: los componentes solo leen estos datos y guardan estado React. */

export const PHASES = [
  {
    key: "planificacion",
    name: "Planificación",
    color: "#4a90e2",
    icon: "🎯",
    question: "¿Qué, cómo y cuándo?",
    definition:
      "Fase en la que se definen los objetivos, se establecen las estrategias y se asignan los recursos necesarios para alcanzarlos.",
    product: "Plan, objetivos SMART, presupuesto y cronograma.",
    error: "Planear sin ejecutar o fijar metas sin indicador.",
    detail:
      "Responde a las preguntas: ¿qué queremos lograr?, ¿cómo lo vamos a lograr? y ¿cuándo? Es la base de todo el ciclo.",
  },
  {
    key: "organizacion",
    name: "Organización",
    color: "#2ecc71",
    icon: "🧩",
    question: "¿Quién y dónde?",
    definition:
      "Fase en la que se diseña la estructura, se dividen las tareas y se asignan responsabilidades y recursos para ejecutar los planes.",
    product: "Organigrama, funciones, equipos y matriz de responsabilidades.",
    error: "Organizar sin dirección o crear silos entre áreas.",
    detail:
      "Responde a: ¿quién hace qué?, ¿dónde se hace? y ¿cómo se coordinan los equipos?",
  },
  {
    key: "direccion",
    name: "Dirección",
    color: "#9b59b6",
    icon: "🧭",
    question: "¿Cómo se ejecuta?",
    definition:
      "Fase humana en la que se lidera, motiva y comunica para que las personas ejecuten los planes y tomen decisiones.",
    product: "Equipos motivados, decisiones oportunas y comunicación clara.",
    error: "Dirigir sin escuchar o delegar sin autoridad.",
    detail:
      "Responde a: ¿cómo logramos que la gente haga lo que se necesita? Integra liderazgo, motivación, comunicación y gestión de conflictos.",
  },
  {
    key: "control",
    name: "Control",
    color: "#e67e22",
    icon: "📈",
    question: "¿Se cumplió?",
    definition:
      "Fase en la que se mide el desempeño, se compara con los estándares y se corrigen las desviaciones para retroalimentar el ciclo.",
    product: "Indicadores, informes, acciones correctivas y aprendizaje.",
    error: "Controlar sin retroalimentación o medir sin criterio.",
    detail:
      "Responde a: ¿estamos logrando lo planeado?, ¿qué debemos ajustar? Cierra el ciclo y alimenta una nueva planificación.",
  },
];

export const FLOW_STEPS = [
  {
    key: "planificacion",
    title: "Planificación",
    questions: "¿Qué? ¿Cómo? ¿Cuándo?",
    text: "Define el rumbo: objetivos, estrategias, políticas, procedimientos y presupuesto.",
    functions: ["Misión y visión", "Objetivos SMART", "Estrategias", "Presupuesto"],
  },
  {
    key: "organizacion",
    title: "Organización",
    questions: "¿Quién? ¿Dónde?",
    text: "Convierte el plan en una estructura: divide el trabajo, delega y coordina recursos.",
    functions: ["Estructura", "División del trabajo", "Delegación", "Coordinación"],
  },
  {
    key: "direccion",
    title: "Dirección",
    questions: "¿Cómo se ejecuta?",
    text: "Activa a las personas con liderazgo, motivación, comunicación y decisiones.",
    functions: ["Liderazgo", "Motivación", "Comunicación", "Decisiones"],
  },
  {
    key: "control",
    title: "Control",
    questions: "¿Se cumplió? ¿Cómo mejorar?",
    text: "Mide, compara y corrige. La retroalimentación vuelve a la planificación.",
    functions: ["Estándares", "Medición", "Comparación", "Corrección"],
  },
];

export const INITIAL_COMPANY = "farmacia";

export const COMPANIES = {
  farmacia: {
    key: "farmacia",
    name: "Farmacia",
    tagline: "Salud y consumo diario",
    kpis: [
      {
        key: "ventas",
        label: "Ventas diarias",
        phase: "planificacion",
        value: 1250,
        min: 0,
        max: 3000,
        step: 50,
        target: 2000,
        format: "money",
        readout: "Resultado comercial observado por el control.",
      },
      {
        key: "stock",
        label: "Stock crítico",
        phase: "control",
        value: 5,
        min: 0,
        max: 20,
        step: 1,
        target: 10,
        goodRange: [6, 15],
        format: "unit",
        unit: " SKU",
        readout: "SKU por debajo del punto de reposición.",
      },
      {
        key: "atencion",
        label: "Tiempo de atención",
        phase: "direccion",
        value: 6.2,
        min: 0,
        max: 15,
        step: 0.1,
        target: 5,
        lowerBetter: true,
        decimals: 1,
        format: "min",
        readout: "Minutos promedio para completar una venta.",
      },
    ],
    insight:
      "El tablero equilibra volumen de ventas, disponibilidad de stock y rapidez de atención. Valores didácticos para el ejercicio.",
  },
  deportes: {
    key: "deportes",
    name: "Deportes",
    tagline: "Comunidad y rendimiento",
    kpis: [
      {
        key: "asistencia",
        label: "Asistencia mensual",
        phase: "planificacion",
        value: 500,
        min: 100,
        max: 1200,
        step: 10,
        target: 800,
        format: "unit",
        unit: " usuarios",
        readout: "Personas que participan en actividades cada mes.",
      },
      {
        key: "lesiones",
        label: "Lesiones por mes",
        phase: "control",
        value: 1,
        min: 0,
        max: 10,
        step: 0.1,
        target: 1,
        lowerBetter: true,
        decimals: 1,
        format: "unit",
        unit: " casos",
        readout: "Registro mensual del área médica y prevención.",
      },
      {
        key: "satisfaccion",
        label: "Satisfacción",
        phase: "direccion",
        value: 86,
        min: 0,
        max: 100,
        step: 1,
        target: 90,
        format: "percent",
        readout: "Encuesta de experiencia de los participantes.",
      },
    ],
    insight:
      "La asistencia crece si el equipo dirige bien la experiencia y el control reduce lesiones. Ningún indicador se lee aislado.",
  },
  restaurante: {
    key: "restaurante",
    name: "Restaurante",
    tagline: "Servicio y margen",
    kpis: [
      {
        key: "ticket",
        label: "Ticket promedio",
        phase: "planificacion",
        value: 22,
        min: 5,
        max: 60,
        step: 1,
        target: 30,
        format: "money",
        readout: "Venta media por cliente en el periodo.",
      },
      {
        key: "satisfaccion",
        label: "Satisfacción",
        phase: "direccion",
        value: 4.7,
        min: 1,
        max: 5,
        step: 0.1,
        target: 4.5,
        decimals: 1,
        format: "unit",
        unit: " / 5",
        readout: "Calificación promedio del servicio.",
      },
      {
        key: "merma",
        label: "Merma de insumos",
        phase: "control",
        value: 8,
        min: 0,
        max: 25,
        step: 0.5,
        target: 5,
        lowerBetter: true,
        decimals: 1,
        format: "percent",
        readout: "Porcentaje de insumos perdidos por desperdicio.",
      },
    ],
    insight:
      "Subir el ticket sin cuidar la satisfacción desgasta la marca. La merma muestra si el control realmente corrige.",
  },
  coca: {
    key: "coca",
    name: "Coca-Cola",
    tagline: "Producción y distribución",
    kpis: [
      {
        key: "produccion",
        label: "Producción mensual",
        phase: "planificacion",
        value: 150000,
        min: 50000,
        max: 300000,
        step: 5000,
        target: 200000,
        format: "number",
        readout: "Botellas producidas y planificadas por demanda.",
      },
      {
        key: "merma",
        label: "Merma de línea",
        phase: "control",
        value: 1,
        min: 0,
        max: 10,
        step: 0.1,
        target: 2,
        lowerBetter: true,
        decimals: 1,
        format: "percent",
        readout: "Pérdida de producto durante el embotellado.",
      },
      {
        key: "entrega",
        label: "Entrega a tiempo",
        phase: "direccion",
        value: 98,
        min: 50,
        max: 100,
        step: 1,
        target: 95,
        format: "percent",
        readout: "Pedidos entregados dentro de la ventana prometida.",
      },
    ],
    insight:
      "La escala exige planificación de demanda, dirección de la operación y control estadístico del proceso.",
  },
};

export const SMART_INITIAL = {
  farmacia:
    "Reducir a 3 SKU el stock crítico y atender en menos de 5 minutos al 90% de los clientes para diciembre de 2026.",
  deportes:
    "Aumentar la asistencia mensual a 500 usuarios y reducir las lesiones a 1 caso por mes en el próximo semestre.",
  restaurante:
    "Elevar el ticket promedio a $22 y mantener una satisfacción de 4.7/5 durante el próximo trimestre.",
  coca:
    "Producir 150,000 botellas mensuales con una merma de 1.0% y una distribución a tiempo de 98% en 2026.",
};

const TIME_WORDS =
  /\b(20\d{2}|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|trimestre|semestre|mes|meses|semana|semanas|día|días|diario|semanal|mensual|anual)\b/i;

export function evaluateSmart(text) {
  const limpio = String(text ?? "").trim();
  const numeros = limpio.match(/\d+(?:[.,]\d+)?/g) ?? [];
  const tieneNumero = numeros.length > 0;
  const tienePlazo = TIME_WORDS.test(limpio);
  const tieneVerbo =
    /\b(reducir|aumentar|mejorar|lograr|alcanzar|producir|elevar|disminuir|mantener|implementar|atender|crecer)\b/i.test(
      limpio,
    );

  if (limpio.length < 20) {
    return {
      tone: "bad",
      label: "Meta incompleta",
      message: "Escribe una meta con acción, cifra y plazo.",
      chips: [],
    };
  }
  if (tieneNumero && tienePlazo) {
    return {
      tone: "good",
      label: "Meta medible",
      message: "La meta incluye una cifra y un plazo: puedes verificarla.",
      chips: [...numeros.slice(0, 4), tieneVerbo ? "verbo de acción" : "acción"],
    };
  }
  if (tieneNumero) {
    return {
      tone: "warn",
      label: "Falta el plazo",
      message: "Hay una cifra, pero no queda claro cuándo se cumplirá.",
      chips: numeros.slice(0, 4),
    };
  }
  if (tienePlazo) {
    return {
      tone: "warn",
      label: "Falta la cifra",
      message: "Hay un plazo, pero falta el resultado numérico que se medirá.",
      chips: ["plazo definido"],
    };
  }
  return {
    tone: "bad",
    label: "Sin indicador ni plazo",
    message: "Agrega una cifra, una unidad y una fecha para volverla SMART.",
    chips: [],
  };
}

export const LP_INITIAL = { c1: 3, c2: 4, b1: 100, b2: 80 };

const intersection = (a, b) => {
  const det = a.a * b.b - b.a * a.b;
  if (Math.abs(det) < 1e-9) return null;
  return {
    x: (a.c * b.b - b.c * a.b) / det,
    y: (a.a * b.c - b.a * a.c) / det,
  };
};

export function lpVertices(b1, b2) {
  const bounds = [
    { a: 2, b: 1, c: b1 },
    { a: 1, b: 2, c: b2 },
    { a: 1, b: 0, c: 0 },
    { a: 0, b: 1, c: 0 },
  ];
  const points = [];
  for (let i = 0; i < bounds.length; i += 1) {
    for (let j = i + 1; j < bounds.length; j += 1) {
      const p = intersection(bounds[i], bounds[j]);
      if (!p || p.x < -1e-7 || p.y < -1e-7) continue;
      if (
        2 * p.x + p.y > b1 + 1e-7 ||
        p.x + 2 * p.y > b2 + 1e-7
      ) {
        continue;
      }
      if (!points.some((q) => Math.abs(q.x - p.x) < 1e-6 && Math.abs(q.y - p.y) < 1e-6)) {
        points.push(p);
      }
    }
  }
  const cx = points.reduce((s, p) => s + p.x, 0) / (points.length || 1);
  const cy = points.reduce((s, p) => s + p.y, 0) / (points.length || 1);
  return points.sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx),
  );
}

export function solveLP(c1, c2, b1, b2) {
  const points = lpVertices(b1, b2);
  if (!points.length) {
    return {
      x: 0,
      y: 0,
      benefit: 0,
      useHours: 0,
      useSupplies: 0,
      efficiency: 0,
      vertices: [],
    };
  }
  const optimum = points.reduce((best, p) =>
    c1 * p.x + c2 * p.y > c1 * best.x + c2 * best.y ? p : best,
  );
  const useHours = 2 * optimum.x + optimum.y;
  const useSupplies = optimum.x + 2 * optimum.y;
  return {
    x: optimum.x,
    y: optimum.y,
    benefit: c1 * optimum.x + c2 * optimum.y,
    useHours,
    useSupplies,
    efficiency: Math.max(0, Math.min(100, ((useHours / b1 + useSupplies / b2) / 2) * 100)),
    vertices: points,
  };
}

export const HISTORY = [
  {
    year: "1841",
    title: "Nace en Estambul",
    text: "Henri Fayol nace el 29 de julio de 1841. Su formación como ingeniero de minas lo llevará a observar la administración desde dentro de la industria.",
  },
  {
    year: "1860",
    title: "Entra a la minería",
    text: "Ingresa a la compañía minera Commentry-Fourchambault. Con el tiempo dirige la empresa y la rescata de una situación crítica.",
  },
  {
    year: "1916",
    title: "Publica su obra",
    text: "Publica Administration Industrielle et Générale. Allí formaliza las funciones de prever, organizar, mandar, coordinar y controlar, y presenta los 14 principios de la administración.",
  },
  {
    year: "1925",
    title: "Fallece en París",
    text: "Muere en París en 1925. Su modelo se convierte en la base de la síntesis contemporánea: Planificación, Organización, Dirección y Control.",
  },
  {
    year: "Hoy",
    title: "Un ciclo vigente",
    text: "Las organizaciones siguen usando el proceso administrativo, ahora apoyado por ERPs, dashboards, metodologías ágiles y equipos distribuidos.",
  },
];

export const PROJECT_PHASES = [
  {
    key: "inicio",
    name: "Inicio",
    description: "Autoriza el proyecto y define el propósito.",
    tasks: ["Documentar el problema", "Identificar al patrocinador", "Definir el alcance inicial", "Aprobar el acta de inicio"],
  },
  {
    key: "planificacion",
    name: "Planificación",
    description: "Convierte el propósito en un plan ejecutable.",
    tasks: ["Definir entregables", "Estimar tiempos y costos", "Asignar responsables", "Acordar criterios de aceptación"],
  },
  {
    key: "ejecucion",
    name: "Ejecución",
    description: "Coordina personas y recursos para producir.",
    tasks: ["Ejecutar las actividades", "Comunicar avances", "Resolver bloqueos", "Controlar la calidad"],
  },
  {
    key: "monitoreo",
    name: "Monitoreo",
    description: "Mide el avance y corrige desviaciones.",
    tasks: ["Actualizar indicadores", "Comparar plan vs. real", "Gestionar riesgos", "Aplicar acciones correctivas"],
  },
  {
    key: "cierre",
    name: "Cierre",
    description: "Entrega, documenta y aprende.",
    tasks: ["Validar entregables", "Cerrar contratos", "Documentar lecciones", "Transferir el resultado"],
  },
];

export const COUNTRIES = {
  peru: {
    key: "peru",
    name: "Perú",
    capital: "Lima",
    currency: "Sol",
    region: "Mercado andino",
    summary:
      "Economía abierta con consumo interno resiliente y digitalización acelerada. El plan de entrada debe cuidar la formalización y la logística urbana.",
    pestel: [
      { letter: "P", title: "Político", text: "Democracia con agenda de inversión en infraestructura y formalización." },
      { letter: "E", title: "Económico", text: "Consumo interno resiliente, inflación controlada y tipo de cambio gestionado." },
      { letter: "S", title: "Social", text: "Población joven, clase media creciente y adopción digital acelerada." },
      { letter: "T", title: "Tecnológico", text: "Alta penetración móvil y billeteras digitales en expansión." },
      { letter: "E", title: "Ecológico", text: "Exigencias ambientales en minería, agro y gestión de residuos." },
      { letter: "L", title: "Legal", text: "Régimen laboral flexible para pymes y tributación simplificada." },
    ],
    trends: ["Formalización del comercio electrónico y de los pagos digitales.", "Auge del consumo saludable, conveniencia y marcas locales.", "Expansión de logística urbana y entrega de última milla."],
    kpis: [
      { label: "Costo de entrada", value: "$45 mil", score: 62, note: "Inversión inicial estimada para operar." },
      { label: "Tiempo de registro", value: "12 días", score: 78, note: "Trámites para constituir la operación." },
      { label: "Riesgo cambiario", value: "Medio", score: 55, note: "Volatilidad del tipo de cambio." },
      { label: "Tamaño de mercado", value: "Medio-alto", score: 74, note: "Potencial de demanda addressable." },
    ],
  },
  mexico: {
    key: "mexico",
    name: "México",
    capital: "Ciudad de México",
    currency: "Peso mexicano",
    region: "Norteamérica",
    summary:
      "Mercado grande y conectado a Estados Unidos. La escala es atractiva, pero exige adaptación regulatoria y una red de distribución robusta.",
    pestel: [
      { letter: "P", title: "Político", text: "Estabilidad macroeconómica con agendas cambiantes de regulación sectorial." },
      { letter: "E", title: "Económico", text: "Manufactura de exportación y consumo interno amplio; inflación moderada." },
      { letter: "S", title: "Social", text: "Población joven, urbanización alta y fuerte cultura de marca." },
      { letter: "T", title: "Tecnológico", text: "Ecosistema fintech y comercio móvil en crecimiento." },
      { letter: "E", title: "Ecológico", text: "Presión por eficiencia energética y economía circular." },
      { letter: "L", title: "Legal", text: "Regulación laboral y fiscal estricta; protección al consumidor." },
    ],
    trends: ["Nearshoring y cadenas de suministro regionales.", "Crecimiento del comercio digital en ciudades medias.", "Demanda de conveniencia y servicios financieros digitales."],
    kpis: [
      { label: "Costo de entrada", value: "$80 mil", score: 44, note: "Inversión inicial estimada para operar." },
      { label: "Tiempo de registro", value: "18 días", score: 60, note: "Trámites para constituir la operación." },
      { label: "Riesgo cambiario", value: "Medio", score: 58, note: "Volatilidad del tipo de cambio." },
      { label: "Tamaño de mercado", value: "Alto", score: 92, note: "Potencial de demanda addressable." },
    ],
  },
  espana: {
    key: "espana",
    name: "España",
    capital: "Madrid",
    currency: "Euro",
    region: "Unión Europea",
    summary:
      "Puerta de entrada a Europa con consumidores sofisticados y alta exigencia regulatoria. El plan debe priorizar cumplimiento y experiencia de marca.",
    pestel: [
      { letter: "P", title: "Político", text: "Marco democrático estable dentro de la Unión Europea." },
      { letter: "E", title: "Económico", text: "Recuperación del turismo, consumo europeo y mercado laboral dinámico." },
      { letter: "S", title: "Social", text: "Población envejecida, alta urbanización y sensibilidad ambiental." },
      { letter: "T", title: "Tecnológico", text: "Infraestructura digital madura y adopción de servicios cloud." },
      { letter: "E", title: "Ecológico", text: "Regulación europea exigente en residuos, energía y etiquetado." },
      { letter: "L", title: "Legal", text: "RGPD, normativa laboral y protección al consumidor de alta exigencia." },
    ],
    trends: ["Recuperación del turismo y del consumo urbano.", "Auge de marcas sostenibles y trazabilidad.", "Digitalización de pymes y servicios públicos."],
    kpis: [
      { label: "Costo de entrada", value: "$95 mil", score: 38, note: "Inversión inicial estimada para operar." },
      { label: "Tiempo de registro", value: "21 días", score: 52, note: "Trámites para constituir la operación." },
      { label: "Riesgo cambiario", value: "Bajo", score: 82, note: "Volatilidad del tipo de cambio." },
      { label: "Tamaño de mercado", value: "Medio-alto", score: 76, note: "Potencial de demanda addressable." },
    ],
  },
  brasil: {
    key: "brasil",
    name: "Brasil",
    capital: "Brasilia",
    currency: "Real",
    region: "Sudamérica",
    summary:
      "La mayor economía de la región, con un mercado interno enorme y complejidad fiscal. La entrada requiere socios locales y paciencia regulatoria.",
    pestel: [
      { letter: "P", title: "Político", text: "Federalismo complejo y agenda de reformas económicas." },
      { letter: "E", title: "Económico", text: "Mercado interno amplio, tasas altas y consumo sensible al crédito." },
      { letter: "S", title: "Social", text: "Sociedad diversa, fuerte identidad regional y alta penetración móvil." },
      { letter: "T", title: "Tecnológico", text: "Ecosistema fintech avanzado y pagos instantáneos masivos." },
      { letter: "E", title: "Ecológico", text: "Presión internacional por preservación amazónica y energía limpia." },
      { letter: "L", title: "Legal", text: "Sistema tributario complejo y legislación laboral en evolución." },
    ],
    trends: ["Pagos instantáneos y banca digital masiva.", "Crecimiento del agronegocio y de la logística regional.", "Demanda de marcas con propósito ambiental."],
    kpis: [
      { label: "Costo de entrada", value: "$110 mil", score: 34, note: "Inversión inicial estimada para operar." },
      { label: "Tiempo de registro", value: "30 días", score: 38, note: "Trámites para constituir la operación." },
      { label: "Riesgo cambiario", value: "Alto", score: 32, note: "Volatilidad del tipo de cambio." },
      { label: "Tamaño de mercado", value: "Alto", score: 95, note: "Potencial de demanda addressable." },
    ],
  },
  chile: {
    key: "chile",
    name: "Chile",
    capital: "Santiago",
    currency: "Peso chileno",
    region: "Cono sur",
    summary:
      "Mercado estable, abierto y con consumidores exigentes. Es una buena plaza piloto para probar el modelo antes de escalar en la región.",
    pestel: [
      { letter: "P", title: "Político", text: "Instituciones sólidas y debate constitucional con alta participación." },
      { letter: "E", title: "Económico", text: "Economía abierta, exportadora y con banca central autónoma." },
      { letter: "S", title: "Social", text: "Clase media consolidada, alta urbanización y foco en calidad." },
      { letter: "T", title: "Tecnológico", text: "Infraestructura digital líder en la región y adopción cloud." },
      { letter: "E", title: "Ecológico", text: "Transición energética y minería sostenible como prioridad." },
      { letter: "L", title: "Legal", text: "Regulación clara, protección al consumidor y competencia activa." },
    ],
    trends: ["Transición energética y electromovilidad.", "Consumidores exigentes con trazabilidad y calidad.", "Banca digital y servicios financieros abiertos."],
    kpis: [
      { label: "Costo de entrada", value: "$70 mil", score: 50, note: "Inversión inicial estimada para operar." },
      { label: "Tiempo de registro", value: "15 días", score: 70, note: "Trámites para constituir la operación." },
      { label: "Riesgo cambiario", value: "Medio", score: 60, note: "Volatilidad del tipo de cambio." },
      { label: "Tamaño de mercado", value: "Medio", score: 63, note: "Potencial de demanda addressable." },
    ],
  },
};

export const LAUNCH_CHANNELS = {
  ecommerce: {
    key: "ecommerce",
    name: "E-commerce",
    optimalBudget: 60000,
    minLead: 6,
    base: 86,
    note: "El canal digital premia una preparación temprana y un presupuesto concentrado.",
  },
  retail: {
    key: "retail",
    name: "Retail físico",
    optimalBudget: 90000,
    minLead: 8,
    base: 78,
    note: "Retail exige negociación con tiendas y reposición; necesita más meses de preparación.",
  },
  marketplace: {
    key: "marketplace",
    name: "Marketplace",
    optimalBudget: 35000,
    minLead: 3,
    base: 82,
    note: "El marketplace acelera la entrada, pero compite por visibilidad y precio.",
  },
};

export const STRUCTURES = {
  funcional: {
    key: "funcional",
    name: "Funcional",
    root: "Dirección General",
    rootSub: "Estrategia y asignación global",
    nodes: [
      { title: "Finanzas", sub: "Presupuesto y control" },
      { title: "Operaciones", sub: "Producción y logística" },
      { title: "Marketing", sub: "Mercado y clientes" },
      { title: "Personas", sub: "Talento y cultura" },
    ],
    resuelve: "Agrupa por especialidad y concentra la autoridad en la dirección general.",
    conviene: "Cuando la operación es relativamente estable y la eficiencia por especialidad es prioritaria.",
    ventajas: ["Clara especialización técnica.", "Economías de escala por área.", "Autoridad y reporte simples."],
    riesgos: ["Silos entre áreas.", "Lentitud para decisiones transversales.", "Poca cercanía al cliente final."],
  },
  divisional: {
    key: "divisional",
    name: "Divisional",
    root: "Dirección General",
    rootSub: "Resultado corporativo",
    nodes: [
      { title: "División Norte", sub: "Ventas · Operaciones" },
      { title: "División Centro", sub: "Ventas · Operaciones" },
      { title: "División Sur", sub: "Ventas · Operaciones" },
    ],
    resuelve: "Agrupa por producto, región o cliente, con un responsable integral por unidad.",
    conviene: "Cuando la empresa está diversificada o dispersa geográficamente.",
    ventajas: ["Mayor foco en el cliente o mercado.", "Responsabilidad clara por resultados.", "Decisiones locales más rápidas."],
    riesgos: ["Duplicación de recursos.", "Competencia interna entre divisiones.", "Pérdida de sinergias corporativas."],
  },
  matricial: {
    key: "matricial",
    name: "Matricial",
    root: "Dirección General",
    rootSub: "Prioridades y recursos",
    nodes: [
      { title: "Dirección de Proyectos", sub: "Entregables y plazos" },
      { title: "Dirección Funcional", sub: "Estándares técnicos" },
    ],
    resuelve: "Combina la especialización funcional con la responsabilidad por proyecto o producto.",
    conviene: "Cuando hay proyectos complejos que necesitan especialistas de varias áreas.",
    ventajas: ["Uso flexible de especialistas.", "Foco simultáneo en proyecto y función.", "Buena para entornos cambiantes."],
    riesgos: ["Doble jefatura y conflictos.", "Más reuniones y coordinación.", "Riesgo de diluir la responsabilidad."],
  },
  horizontal: {
    key: "horizontal",
    name: "Horizontal",
    root: "Cliente / flujo de valor",
    rootSub: "Propósito compartido",
    nodes: [
      { title: "Equipo comercial", sub: "Escucha y vende" },
      { title: "Equipo de producto", sub: "Diseña y mejora" },
      { title: "Equipo de soporte", sub: "Atiende y aprende" },
      { title: "Mejora continua", sub: "Mide y ajusta" },
    ],
    resuelve: "Reduce jerarquía y organiza el trabajo alrededor del flujo de valor y del cliente.",
    conviene: "En startups, equipos ágiles y procesos donde la velocidad importa.",
    ventajas: ["Menos niveles y más autonomía.", "Comunicación directa.", "Respuesta rápida al cliente."],
    riesgos: ["Roles ambiguos.", "Dificultad para escalar.", "Requiere alta madurez del equipo."],
  },
};

export const CRISIS = {
  financiera: {
    key: "financiera",
    label: "Financiera",
    title: "Liquidez bajo presión",
    summary:
      "La empresa enfrenta una caída de caja, vencimientos difíciles y presión de proveedores. El protocolo prioriza oxígeno financiero y control diario.",
    actions: [
      { phase: "planificacion", label: "Activar comité financiero" },
      { phase: "planificacion", label: "Negociar líneas de crédito" },
      { phase: "organizacion", label: "Nombrar CFO de emergencia" },
      { phase: "organizacion", label: "Designar enlace con bancos" },
      { phase: "direccion", label: "Comunicar plan a proveedores" },
      { phase: "direccion", label: "Priorizar pagos críticos" },
      { phase: "control", label: "Revisar flujo de caja diario" },
      { phase: "control", label: "Ajustar forecast semanal" },
    ],
    kpis: [
      { label: "Liquidez", initial: 18, target: 45, unit: " días", tone: "#e74c3c", lowerIsBetter: false },
      { label: "Deuda / EBITDA", initial: 5.8, target: 3.2, unit: "×", tone: "#e74c3c", lowerIsBetter: true, decimals: 1 },
      { label: "Cobranza", initial: 62, target: 90, unit: "%", tone: "#e67e22", lowerIsBetter: false },
    ],
  },
  reputacional: {
    key: "reputacional",
    label: "Reputacional",
    title: "Confianza en riesgo",
    summary:
      "Una crisis pública disparó menciones negativas y frenó las ventas. El protocolo busca transparencia, vocería única y recuperación de confianza.",
    actions: [
      { phase: "planificacion", label: "Evaluar alcance del daño" },
      { phase: "planificacion", label: "Definir mensajes clave" },
      { phase: "organizacion", label: "Nombrar vocero único" },
      { phase: "organizacion", label: "Activar célula de monitoreo" },
      { phase: "direccion", label: "Publicar disculpa y plan" },
      { phase: "direccion", label: "Capacitar al equipo de atención" },
      { phase: "control", label: "Medir sentimiento cada hora" },
      { phase: "control", label: "Revisar tiempo de respuesta" },
    ],
    kpis: [
      { label: "Menciones negativas", initial: 78, target: 30, unit: "%", tone: "#e74c3c", lowerIsBetter: true },
      { label: "Confianza", initial: 34, target: 75, unit: "%", tone: "#e74c3c", lowerIsBetter: false },
      { label: "Tiempo de respuesta", initial: 48, target: 6, unit: " h", tone: "#e67e22", lowerIsBetter: true },
    ],
  },
  operativa: {
    key: "operativa",
    label: "Operativa",
    title: "Operación interrumpida",
    summary:
      "Un fallo en la cadena de suministro detuvo entregas y elevó incidentes. El protocolo restablece capacidad, prioriza clientes y estandariza la contingencia.",
    actions: [
      { phase: "planificacion", label: "Mapear el punto de falla" },
      { phase: "planificacion", label: "Definir plan de contingencia" },
      { phase: "organizacion", label: "Crear equipo de respuesta" },
      { phase: "organizacion", label: "Reasignar proveedores" },
      { phase: "direccion", label: "Comunicar entregas alternas" },
      { phase: "direccion", label: "Priorizar clientes críticos" },
      { phase: "control", label: "Medir entregas a tiempo" },
      { phase: "control", label: "Auditar causas raíz" },
    ],
    kpis: [
      { label: "Entregas a tiempo", initial: 61, target: 95, unit: "%", tone: "#e74c3c", lowerIsBetter: false },
      { label: "Incidentes", initial: 14, target: 2, unit: "", tone: "#e74c3c", lowerIsBetter: true },
      { label: "Capacidad", initial: 72, target: 90, unit: "%", tone: "#e67e22", lowerIsBetter: false },
    ],
  },
};

export const RELATIONS = [
  {
    key: "teoria",
    title: "Teoría General",
    icon: "🏛️",
    x: 22,
    y: 16,
    definition: "Marco que estudia la administración como disciplina y explica sus funciones, principios y evolución.",
    relation: "El proceso administrativo es el núcleo operativo de la Teoría General de la Administración.",
  },
  {
    key: "pdca",
    title: "Ciclo PDCA",
    icon: "🔄",
    x: 78,
    y: 16,
    definition: "Plan-Do-Check-Act: ciclo de mejora continua popularizado por W. Edwards Deming.",
    relation: "PDCA es una versión ágil y japonesa del proceso administrativo: planificar, hacer, verificar y actuar.",
  },
  {
    key: "apo",
    title: "APO",
    icon: "🎯",
    x: 91,
    y: 50,
    definition: "Administración por Objetivos: enfoque que alinea metas, responsabilidades y evaluación del desempeño.",
    relation: "APO conecta la planificación con el control mediante objetivos medibles y retroalimentación.",
  },
  {
    key: "proyectos",
    title: "Gerencia de Proyectos",
    icon: "📋",
    x: 78,
    y: 84,
    definition: "Disciplina que aplica conocimientos, habilidades y herramientas para entregar proyectos.",
    relation: "Cada fase del proyecto usa el proceso administrativo para iniciar, planificar, ejecutar y cerrar.",
  },
  {
    key: "competencias",
    title: "Gestión por Competencias",
    icon: "🧠",
    x: 22,
    y: 84,
    definition: "Modelo que identifica y desarrolla las capacidades necesarias para un desempeño superior.",
    relation: "Complementa la dirección: no basta con organizar; hay que desarrollar a las personas.",
  },
  {
    key: "lean",
    title: "Lean Management",
    icon: "⚙️",
    x: 9,
    y: 50,
    definition: "Filosofía de mejora que elimina desperdicios y maximiza el valor para el cliente.",
    relation: "Lean optimiza la ejecución del proceso y alimenta el control con datos del flujo de valor.",
  },
];

export const STAGES = [
  {
    key: "planificacion",
    name: "Planificación",
    color: "#4a90e2",
    intro:
      "Define el rumbo. Sin objetivos claros, la organización trabaja sin dirección y el control no tiene contra qué comparar.",
    elements: [
      { title: "Misión y visión", text: "Propósito actual y aspiración de futuro de la organización." },
      { title: "Objetivos SMART", text: "Metas específicas, medibles, alcanzables, relevantes y con plazo." },
      { title: "Estrategias", text: "Cursos de acción para alcanzar los objetivos." },
      { title: "Políticas", text: "Guías generales para tomar decisiones coherentes." },
      { title: "Procedimientos", text: "Pasos específicos para ejecutar tareas." },
      { title: "Presupuestos", text: "Asignación de recursos financieros y materiales." },
    ],
    types: [
      { name: "Estratégica", horizon: "3-5 años", example: "Entrar a un nuevo mercado." },
      { name: "Táctica", horizon: "1-2 años", example: "Lanzar una nueva línea de producto." },
      { name: "Operativa", horizon: "Días o meses", example: "Plan de producción semanal." },
    ],
  },
  {
    key: "organizacion",
    name: "Organización",
    color: "#2ecc71",
    intro:
      "Diseña la estructura y asigna responsabilidades para que el plan tenga quién lo ejecute.",
    elements: [
      { title: "Estructura organizacional", text: "Jerarquía, departamentos y niveles de autoridad." },
      { title: "División del trabajo", text: "Especialización de tareas para ganar eficiencia." },
      { title: "Delegación", text: "Asignar autoridad y responsabilidad con claridad." },
      { title: "Coordinación", text: "Mecanismos para alinear esfuerzos entre áreas." },
      { title: "Asignación de recursos", text: "Distribución de personas, presupuesto y equipos." },
      { title: "Cultura y roles", text: "Normas informales y expectativas de comportamiento." },
    ],
    types: [
      { name: "Funcional", horizon: "Por especialidad", example: "Marketing, finanzas y operaciones." },
      { name: "Divisional", horizon: "Por producto o región", example: "División Norte y División Sur." },
      { name: "Matricial", horizon: "Doble jefatura", example: "Proyecto + área funcional." },
      { name: "Horizontal", horizon: "Equipos autónomos", example: "Células por flujo de valor." },
    ],
  },
  {
    key: "direccion",
    name: "Dirección",
    color: "#9b59b6",
    intro:
      "Es la etapa más humana: activa el plan mediante liderazgo, motivación, comunicación y decisiones.",
    elements: [
      { title: "Liderazgo", text: "Inspirar y guiar a las personas hacia el objetivo." },
      { title: "Motivación", text: "Generar compromiso y energía sostenida." },
      { title: "Comunicación", text: "Transmitir información clara, oportuna y bidireccional." },
      { title: "Delegación", text: "Dar autonomía con autoridad y seguimiento." },
      { title: "Toma de decisiones", text: "Elegir entre alternativas con información y criterio." },
      { title: "Gestión de conflictos", text: "Resolver desacuerdos de forma constructiva." },
    ],
    types: [
      { name: "Autocrático", horizon: "Decisión centralizada", example: "Crisis o equipos sin experiencia." },
      { name: "Democrático", horizon: "Participación", example: "Equipos capacitados y creativos." },
      { name: "Laissez-Faire", horizon: "Autonomía máxima", example: "Expertos altamente autónomos." },
      { name: "Situacional", horizon: "Adaptativo", example: "Ajustar el estilo al contexto." },
    ],
  },
  {
    key: "control",
    name: "Control",
    color: "#e67e22",
    intro:
      "Mide y corrige. El control no castiga: genera información para mejorar y reiniciar el ciclo.",
    elements: [
      { title: "Establecer estándares", text: "Definir criterios de desempeño esperados." },
      { title: "Medir resultados", text: "Recolectar datos sobre el desempeño real." },
      { title: "Comparar", text: "Confrontar el resultado con el estándar." },
      { title: "Corregir", text: "Aplicar acciones para reducir la desviación." },
      { title: "Retroalimentar", text: "Usar la información para mejorar la planeación." },
      { title: "Aprender", text: "Documentar lecciones y ajustar el siguiente ciclo." },
    ],
    types: [
      { name: "Preliminar", horizon: "Antes", example: "Revisar el presupuesto antes de gastar." },
      { name: "Concurrente", horizon: "Durante", example: "Supervisar la producción en tiempo real." },
      { name: "Posterior", horizon: "Después", example: "Evaluar resultados financieros trimestrales." },
    ],
  },
];

export const EXAMPLES = [
  {
    key: "startup",
    title: "Startup tecnológica",
    subtitle: "Lanzar una app de finanzas en 6 meses.",
    steps: [
      { phase: "planificacion", title: "Definir el objetivo", detail: "Lanzar una app de finanzas en 6 meses. Crear hoja de ruta, presupuesto y métricas de éxito." },
      { phase: "organizacion", title: "Crear los equipos", detail: "Separar desarrollo, diseño, marketing y finanzas. Definir responsables y ritos de coordinación." },
      { phase: "direccion", title: "Liderar la ejecución", detail: "Comunicar la visión, motivar con hitos claros y resolver bloqueos en reuniones diarias." },
      { phase: "control", title: "Revisar y ajustar", detail: "Evaluar avances semanales, comparar con el cronograma y corregir el alcance si es necesario." },
    ],
  },
  {
    key: "manufactura",
    title: "Empresa de manufactura",
    subtitle: "Producir 10,000 unidades este trimestre.",
    steps: [
      { phase: "planificacion", title: "Fijar la meta", detail: "Producir 10,000 unidades en el trimestre. Definir cómo, con qué recursos y en qué secuencia." },
      { phase: "organizacion", title: "Asignar la operación", detail: "Distribuir personal por línea, definir turnos y nombrar un responsable de calidad." },
      { phase: "direccion", title: "Supervisar y motivar", detail: "Acompañar la producción, resolver problemas en tiempo real y reconocer el avance." },
      { phase: "control", title: "Medir la calidad", detail: "Comparar unidades producidas y defectos con el estándar; corregir desviaciones." },
    ],
  },
];

export const QUIZ = [
  {
    id: 1,
    question: "Según tus apuntes, ¿qué describe mejor el Proceso Administrativo?",
    options: [
      "Un indicador clave para medir el desempeño financiero.",
      "Un enfoque que solo estudia la tecnología y los sistemas.",
      "Un conjunto de etapas o fases interrelacionadas que conforman el ciclo de la administración.",
      "Una metodología para fijar objetivos trimestrales.",
    ],
    correct: 2,
    explanation:
      "El proceso administrativo es un conjunto de etapas o fases interrelacionadas que conforman el ciclo de la administración.",
  },
  {
    id: 2,
    question: "¿Cuál es el orden correcto de las cuatro etapas?",
    options: [
      "Organización → Planificación → Control → Dirección.",
      "Planificación → Organización → Dirección → Control.",
      "Control → Dirección → Organización → Planificación.",
      "Dirección → Control → Planificación → Organización.",
    ],
    correct: 1,
    explanation:
      "El ciclo avanza de Planificación a Organización, luego Dirección y finalmente Control, que retroalimenta el inicio.",
  },
  {
    id: 3,
    question: "¿Qué aportó Henri Fayol con su obra de 1916?",
    options: [
      "Creó el primer ERP para empresas mineras.",
      "Formalizó las funciones de prever, organizar, mandar, coordinar y controlar.",
      "Diseñó el ciclo PDCA junto con Deming.",
      "Propuso únicamente la etapa de control estadístico.",
    ],
    correct: 1,
    explanation:
      "Fayol formalizó las funciones administrativas y presentó los 14 principios de la administración en Administration Industrielle et Générale.",
  },
];
