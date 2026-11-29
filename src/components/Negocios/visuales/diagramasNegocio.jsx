/* Diagramas curados de los apuntes de Negocios.
   Se fusionan con el registro de NegocioDiagrama.jsx, así que también se
   pueden insertar dentro de un apunte con el marcador «diagrama:id». */

export const DIAGRAMAS_NEGOCIO = {
  /* ------------------------ Proceso administrativo ----------------------- */
  'proceso-ciclo': {
    kicker: 'Ciclo de gestión', titulo: 'Las 4 etapas del proceso administrativo', variante: 'cycle',
    centro: { icon: '🔄', titulo: 'Mejora continua' },
    pasos: [
      { icon: '🧭', titulo: 'Planeación', texto: '¿Qué queremos lograr, cómo y cuándo? Define objetivos, estrategias y presupuesto.' },
      { icon: '🏗️', titulo: 'Organización', texto: '¿Quién hace qué y con qué recursos? Estructura, roles, autoridad y recursos.' },
      { icon: '🎯', titulo: 'Dirección', texto: '¿Cómo se ejecuta? Liderazgo, motivación y comunicación para mover al equipo.' },
      { icon: '📏', titulo: 'Control', texto: '¿Se cumplió? Mide, compara contra lo planeado y corrige.' },
    ],
    pie: 'El control alimenta la siguiente planeación: sin retroalimentación el ciclo se rompe.',
  },
  'proceso-funciones': {
    kicker: 'Qué incluye cada etapa', titulo: 'Funciones típicas por etapa', variante: 'layers',
    capas: [
      { icon: '🧭', titulo: 'Planeación', texto: 'Diagnóstico, misión y visión, objetivos, estrategias, políticas y presupuestos.', meta: 'Antes de actuar' },
      { icon: '🏗️', titulo: 'Organización', texto: 'División del trabajo, jerarquía, descripción de puestos y asignación de recursos.', meta: 'Estructura' },
      { icon: '🎯', titulo: 'Dirección', texto: 'Liderazgo, motivación, comunicación y toma de decisiones del día a día.', meta: 'Ejecución' },
      { icon: '📏', titulo: 'Control', texto: 'Estándares, medición del desempeño, comparación y acciones correctivas.', meta: 'Verificación' },
    ],
  },

  /* ---------------------------- Teoría sociotécnica ---------------------- */
  'sociotecnico-hub': {
    kicker: 'Dos sistemas, un diseño', titulo: 'Sistema social + sistema técnico', variante: 'hub',
    centro: { icon: '🤝', titulo: 'Ajuste sociotécnico', texto: 'Optimización conjunta' },
    nodos: [
      { icon: '👥', titulo: 'Sistema social', texto: 'Las personas y su forma de trabajar', items: ['Cultura', 'Roles y equipos', 'Autonomía', 'Capacitación'] },
      { icon: '⚙️', titulo: 'Sistema técnico', texto: 'Las herramientas y los procesos', items: ['Tecnología', 'Procesos', 'Datos', 'Equipos'] },
      { icon: '🌐', titulo: 'Entorno', texto: 'Lo que presiona desde afuera', items: ['Clientes', 'Mercado', 'Regulación'] },
    ],
    pie: 'Cambiar solo uno de los dos sistemas suele fracasar: el otro reacciona.',
  },
  'sociotecnico-matriz': {
    kicker: 'Diagnóstico', titulo: 'Cuatro combinaciones posibles', variante: 'matrix',
    ejeX: { titulo: 'Sistema técnico', izq: 'Débil', der: 'Fuerte' },
    ejeY: { titulo: 'Sistema social', arriba: 'Fuerte', abajo: 'Débil' },
    celdas: [
      { icon: '🫶', titulo: 'Artesanal', tono: 'warn', texto: 'Equipo comprometido, pero herramientas y procesos limitan la eficiencia.' },
      { icon: '🏆', titulo: 'Optimización conjunta', tono: 'good', texto: 'Tecnología y personas se diseñan a la vez: rendimiento y bienestar.' },
      { icon: '🧱', titulo: 'Rezago', tono: 'risk', texto: 'Ni procesos ni cultura sostienen el trabajo.' },
      { icon: '🤖', titulo: 'Tecnocrático', tono: 'warn', texto: 'Mucha tecnología sin personas: resistencia, rotación y subuso del sistema.' },
    ],
  },

  /* ---------------------------- Medición y objetivos --------------------- */
  'kpi-flujo': {
    kicker: 'De la meta a la acción', titulo: 'Cómo nace y se usa un KPI', variante: 'flow',
    pasos: [
      { icon: '🎯', titulo: 'Objetivo', texto: 'Qué resultado importa al negocio.' },
      { icon: '📊', titulo: 'Indicador', texto: 'La métrica que lo representa.' },
      { icon: '🏁', titulo: 'Meta', texto: 'Valor objetivo y plazo.' },
      { icon: '🔎', titulo: 'Medición', texto: 'Datos confiables y periódicos.' },
      { icon: '🛠️', titulo: 'Acción', texto: 'Corregir o ampliar según el semáforo.' },
    ],
  },
  'kpi-tipos': {
    kicker: 'Tipos de indicador', titulo: 'De resultado vs. de proceso', variante: 'compare',
    izquierda: { icon: '🏁', titulo: 'De resultado (lagging)', items: ['Miden lo que ya pasó', 'Ejemplo: ingresos del mes', 'Confirman si se logró', 'Llegan tarde para corregir'] },
    derecha: { icon: '🧭', titulo: 'De proceso (leading)', items: ['Anticipan el resultado', 'Ejemplo: reuniones de venta agendadas', 'Permiten actuar a tiempo', 'Dependen de acciones del equipo'] },
    pie: 'Un buen tablero combina ambos: los de proceso predicen, los de resultado confirman.',
  },
  'okr-arbol': {
    kicker: 'Estructura de un OKR', titulo: 'Objetivo → Resultados Clave → Iniciativas', variante: 'tree',
    raiz: {
      icon: '🎯', titulo: 'Objetivo', texto: 'Ser la app favorita de nuestros clientes',
      hijos: [
        { icon: '📈', titulo: 'KR1: NPS de 40 a 60', hijos: [{ titulo: 'Encuesta post-compra' }, { titulo: 'Programa de feedback' }] },
        { icon: '🔁', titulo: 'KR2: Retención a 30 días de 35% a 50%', hijos: [{ titulo: 'Onboarding guiado' }, { titulo: 'Notificaciones útiles' }] },
        { icon: '⚡', titulo: 'KR3: Tiempo de carga de 3 s a 1,5 s', hijos: [{ titulo: 'Optimizar imágenes' }, { titulo: 'Caché en el servidor' }] },
      ],
    },
    pie: 'El objetivo inspira (cualitativo); los resultados clave se miden (cuantitativos); las iniciativas son el cómo.',
  },
  'smart-grid': {
    kicker: 'Checklist de objetivos', titulo: 'Los cinco criterios SMART', variante: 'grid',
    tarjetas: [
      { icon: '🔍', titulo: 'S · Específico', texto: 'Qué, quién y dónde. Sin ambigüedad.' },
      { icon: '📐', titulo: 'M · Medible', texto: 'Una cifra que permita saber si se logró.' },
      { icon: '🧗', titulo: 'A · Alcanzable', texto: 'Retador pero posible con los recursos.' },
      { icon: '🧩', titulo: 'R · Relevante', texto: 'Conectado con la estrategia del negocio.' },
      { icon: '⏳', titulo: 'T · Temporal', texto: 'Con fecha límite o plazo claro.' },
    ],
  },
  'dikw-piramide': {
    kicker: 'Del dato a la decisión', titulo: 'Pirámide DIKW', variante: 'pyramid',
    niveles: [
      { icon: '🧠', titulo: 'Decisión / sabiduría', texto: 'Se actúa con criterio y se aprende del resultado.' },
      { icon: '💡', titulo: 'Conocimiento', texto: 'Se entienden patrones y causas.' },
      { icon: '📈', titulo: 'Información', texto: 'Los datos se organizan y se les da contexto.' },
      { icon: '🧱', titulo: 'Datos', texto: 'Hechos crudos, sin interpretar.' },
    ],
  },
  'datos-flujo': {
    kicker: 'Transformación de datos', titulo: 'Ciclo de datos a decisiones', variante: 'flow',
    pasos: [
      { icon: '📥', titulo: 'Recolectar', texto: 'Captura datos de las fuentes.' },
      { icon: '🧹', titulo: 'Limpiar', texto: 'Corrige errores y duplicados.' },
      { icon: '🔬', titulo: 'Analizar', texto: 'Busca patrones y relaciones.' },
      { icon: '📊', titulo: 'Visualizar', texto: 'Comunica con gráficos y tableros.' },
      { icon: '✅', titulo: 'Decidir', texto: 'Actúa y mide el efecto.' },
    ],
  },
  'etps-hub': {
    kicker: 'Marco de gestión', titulo: 'Los cuatro pilares del modelo ETPS', variante: 'hub',
    centro: { icon: '🧩', titulo: 'ETPS', texto: 'Cuatro elementos interconectados' },
    nodos: [
      { icon: '🎯', titulo: 'Estrategia', texto: 'Hacia dónde va la organización', items: ['Misión y visión', 'Objetivos', 'Ventaja competitiva'] },
      { icon: '💻', titulo: 'Tecnología', texto: 'Con qué herramientas lo logra', items: ['Infraestructura', 'Software', 'Datos'] },
      { icon: '👥', titulo: 'Personas', texto: 'Quiénes lo hacen posible', items: ['Talento', 'Cultura', 'Liderazgo'] },
      { icon: '⚙️', titulo: 'Sistemas', texto: 'Cómo se organiza el trabajo', items: ['Procesos', 'Políticas', 'Controles'] },
    ],
    pie: 'Un cambio en uno de los cuatro exige ajustes en los otros tres.',
  },

  /* -------------------------------- Estrategia --------------------------- */
  'foda-matriz': {
    kicker: 'Diagnóstico', titulo: 'Matriz FODA', variante: 'matrix',
    ejeX: { titulo: 'Origen', izq: 'Interno', der: 'Externo' },
    ejeY: { titulo: 'Efecto', arriba: 'Positivo', abajo: 'Negativo' },
    celdas: [
      { icon: '💪', titulo: 'Fortalezas', tono: 'good', texto: 'Lo que hacemos mejor y controlamos.' },
      { icon: '🌅', titulo: 'Oportunidades', tono: 'info', texto: 'Factores del entorno que podemos aprovechar.' },
      { icon: '🩹', titulo: 'Debilidades', tono: 'warn', texto: 'Lo que nos limita y podemos corregir.' },
      { icon: '⛈️', titulo: 'Amenazas', tono: 'risk', texto: 'Riesgos del entorno que no controlamos.' },
    ],
  },
  'foda-estrategias': {
    kicker: 'Del diagnóstico a la acción', titulo: 'Cruces del FODA', variante: 'matrix',
    ejeX: { titulo: 'Entorno', izq: 'Oportunidades', der: 'Amenazas' },
    ejeY: { titulo: 'Capacidades', arriba: 'Fortalezas', abajo: 'Debilidades' },
    celdas: [
      { icon: '🚀', titulo: 'FO · Ofensiva', tono: 'good', texto: 'Usar fortalezas para aprovechar oportunidades.' },
      { icon: '🛡️', titulo: 'FA · Defensiva', tono: 'info', texto: 'Usar fortalezas para neutralizar amenazas.' },
      { icon: '🔧', titulo: 'DO · Reorientación', tono: 'warn', texto: 'Corregir debilidades para captar oportunidades.' },
      { icon: '🧯', titulo: 'DA · Supervivencia', tono: 'risk', texto: 'Reducir debilidades y evitar amenazas.' },
    ],
  },
  'pestel-grid': {
    kicker: 'Análisis del macroentorno', titulo: 'Los seis factores PESTEL', variante: 'grid',
    tarjetas: [
      { icon: '🏛️', titulo: 'Político', texto: 'Estabilidad, políticas públicas, aranceles.' },
      { icon: '💰', titulo: 'Económico', texto: 'Inflación, tipo de cambio, poder adquisitivo.' },
      { icon: '👥', titulo: 'Social', texto: 'Demografía, valores, hábitos de consumo.' },
      { icon: '🤖', titulo: 'Tecnológico', texto: 'Innovación, automatización, adopción digital.' },
      { icon: '🌱', titulo: 'Ecológico', texto: 'Clima, recursos, sostenibilidad.' },
      { icon: '⚖️', titulo: 'Legal', texto: 'Normas laborales, tributarias y de protección de datos.' },
    ],
  },
  'porter-hub': {
    kicker: 'Atractivo del sector', titulo: 'Las 5 Fuerzas de Porter', variante: 'hub',
    centro: { icon: '⚔️', titulo: 'Rivalidad entre competidores', texto: 'Intensidad de la competencia' },
    nodos: [
      { icon: '🆕', titulo: 'Nuevos entrantes', texto: 'Qué tan fácil es entrar', items: ['Barreras de entrada', 'Capital requerido', 'Economías de escala'] },
      { icon: '🔁', titulo: 'Sustitutos', texto: 'Otras formas de cubrir la necesidad', items: ['Precio relativo', 'Costo de cambio'] },
      { icon: '🛒', titulo: 'Poder de compradores', texto: 'Cuánto presionan precios', items: ['Concentración', 'Información', 'Alternativas'] },
      { icon: '🏭', titulo: 'Poder de proveedores', texto: 'Cuánto condicionan costos', items: ['Pocos proveedores', 'Insumos únicos'] },
    ],
    pie: 'Mientras más intensas son las fuerzas, menos atractivo (y rentable) es el sector.',
  },
  'vrio-flujo': {
    kicker: 'Árbol de decisión', titulo: 'Cómo se evalúa un recurso con VRIO', variante: 'steps',
    pasos: [
      { icon: '💎', titulo: '¿Es valioso?', meta: 'No → desventaja', texto: 'Ayuda a aprovechar oportunidades o neutralizar amenazas.' },
      { icon: '🦄', titulo: '¿Es raro?', meta: 'No → paridad', texto: 'Pocos competidores lo tienen.' },
      { icon: '🔒', titulo: '¿Es costoso de imitar?', meta: 'No → ventaja temporal', texto: 'Copiarlo requiere tiempo, historia o recursos únicos.' },
      { icon: '🏢', titulo: '¿Está organizado para explotarlo?', meta: 'No → ventaja sin explotar', texto: 'Procesos, cultura y estructura lo respaldan.' },
      { icon: '🏆', titulo: 'Ventaja competitiva sostenida', meta: 'Sí a las cuatro', texto: 'Retornos superiores que perduran.' },
    ],
  },
  'bcg-matriz': {
    kicker: 'Portafolio de productos', titulo: 'Matriz BCG', variante: 'matrix',
    ejeX: { titulo: 'Cuota de mercado relativa', izq: 'Alta', der: 'Baja' },
    ejeY: { titulo: 'Crecimiento del mercado', arriba: 'Alto', abajo: 'Bajo' },
    celdas: [
      { icon: '⭐', titulo: 'Estrella', tono: 'good', texto: 'Líder en mercado que crece: invertir para sostener la posición.' },
      { icon: '❓', titulo: 'Interrogante', tono: 'warn', texto: 'Mercado atractivo, poca cuota: invertir selectivamente o salir.' },
      { icon: '🐄', titulo: 'Vaca lechera', tono: 'info', texto: 'Líder en mercado maduro: genera caja para financiar otras apuestas.' },
      { icon: '🐕', titulo: 'Perro', tono: 'risk', texto: 'Poca cuota y poco crecimiento: desinvertir o reposicionar.' },
    ],
  },
  'genericas-matriz': {
    kicker: 'Cómo competir', titulo: 'Estrategias genéricas de Porter', variante: 'matrix',
    ejeX: { titulo: 'Fuente de ventaja', izq: 'Menor costo', der: 'Diferenciación' },
    ejeY: { titulo: 'Alcance', arriba: 'Mercado amplio', abajo: 'Nicho' },
    celdas: [
      { icon: '💲', titulo: 'Liderazgo en costos', tono: 'info', texto: 'Precio bajo gracias a eficiencia y escala.' },
      { icon: '✨', titulo: 'Diferenciación', tono: 'good', texto: 'Valor percibido único por el que se paga más.' },
      { icon: '🎯', titulo: 'Enfoque en costos', tono: 'warn', texto: 'Costo bajo en un segmento específico.' },
      { icon: '💎', titulo: 'Enfoque en diferenciación', tono: 'warn', texto: 'Propuesta única para un nicho.' },
    ],
    pie: 'Quedar «a medias» entre estrategias, sin ser claro en ninguna, es el mayor riesgo.',
  },
  'oceano-compare': {
    kicker: 'Dos formas de competir', titulo: 'Océano rojo vs. océano azul', variante: 'compare',
    izquierda: { icon: '🔴', titulo: 'Océano rojo', items: ['Mercado existente y saturado', 'Se compite contra rivales', 'Se explota la demanda actual', 'Valor o bajo costo (uno u otro)'] },
    derecha: { icon: '🔵', titulo: 'Océano azul', items: ['Espacio de mercado nuevo', 'La competencia se vuelve irrelevante', 'Se crea y captura nueva demanda', 'Valor y bajo costo a la vez'] },
  },
  'errc-matriz': {
    kicker: 'Innovación en valor', titulo: 'Marco ERRC', variante: 'matrix',
    celdas: [
      { icon: '🗑️', titulo: 'Eliminar', tono: 'risk', texto: '¿Qué factores que el sector da por sentados deben desaparecer?' },
      { icon: '⬆️', titulo: 'Incrementar', tono: 'good', texto: '¿Qué factores deben subir muy por encima del estándar?' },
      { icon: '⬇️', titulo: 'Reducir', tono: 'warn', texto: '¿Qué factores deben bajar muy por debajo del estándar?' },
      { icon: '🌟', titulo: 'Crear', tono: 'info', texto: '¿Qué factores nunca se han ofrecido y se pueden crear?' },
    ],
  },
  'bmc-canvas': {
    kicker: 'Modelo de negocio', titulo: 'Business Model Canvas', variante: 'canvas',
    bloques: {
      socios: { icon: '🤝', titulo: 'Socios clave', items: ['Proveedores', 'Aliados estratégicos'] },
      actividades: { icon: '⚙️', titulo: 'Actividades clave', items: ['Producción', 'Resolución de problemas', 'Plataforma'] },
      recursos: { icon: '🏗️', titulo: 'Recursos clave', items: ['Físicos', 'Intelectuales', 'Humanos', 'Financieros'] },
      propuesta: { icon: '💎', titulo: 'Propuesta de valor', items: ['Qué problema resolvemos', 'Qué valor entregamos'] },
      relaciones: { icon: '💬', titulo: 'Relación con clientes', items: ['Personal', 'Autoservicio', 'Comunidad'] },
      canales: { icon: '🚚', titulo: 'Canales', items: ['Tienda', 'Web / app', 'Distribuidores'] },
      segmentos: { icon: '👥', titulo: 'Segmentos de clientes', items: ['Masivo', 'Nicho', 'Plataforma multilateral'] },
      costos: { icon: '🧾', titulo: 'Estructura de costos', items: ['Fijos y variables', 'Economías de escala'] },
      ingresos: { icon: '💵', titulo: 'Fuentes de ingresos', items: ['Venta', 'Suscripción', 'Licencias', 'Comisiones'] },
    },
    pie: 'Se lee de derecha a izquierda: primero a quién sirves, luego qué valor entregas y al final cómo lo haces posible.',
  },
  'vpc-compare': {
    kicker: 'Encaje producto–cliente', titulo: 'Canvas de la propuesta de valor', variante: 'compare',
    izquierda: { icon: '🗺️', titulo: 'Mapa de valor (tu oferta)', items: ['Productos y servicios', 'Aliviadores de frustraciones', 'Generadores de alegrías'] },
    derecha: { icon: '👤', titulo: 'Perfil del cliente', items: ['Trabajos por hacer', 'Frustraciones (pains)', 'Alegrías (gains)'] },
    pie: 'Hay «encaje» cuando tus aliviadores y generadores responden a lo que el cliente realmente siente y necesita.',
  },
  'mvp-tipos': {
    kicker: 'Validar sin construir', titulo: 'Tres tipos de MVP', variante: 'grid',
    tarjetas: [
      { icon: '💨', titulo: 'De humo', texto: 'Se anuncia el producto (landing, video) para medir interés antes de construirlo.' },
      { icon: '🧙', titulo: 'Mago de Oz', texto: 'Parece automático al cliente, pero detrás las personas hacen el trabajo manualmente.' },
      { icon: '🛎️', titulo: 'Conserje', texto: 'Se presta el servicio de forma manual y personalizada para aprender del cliente.' },
    ],
  },
  'lean-ciclo': {
    kicker: 'Aprendizaje validado', titulo: 'Ciclo Construir – Medir – Aprender', variante: 'cycle',
    centro: { icon: '🧪', titulo: 'Hipótesis' },
    pasos: [
      { icon: '💡', titulo: 'Idea', texto: 'Formula una hipótesis que se pueda comprobar.' },
      { icon: '🛠️', titulo: 'Construir', texto: 'Crea el MVP más pequeño que permita probarla.' },
      { icon: '📏', titulo: 'Medir', texto: 'Obtén datos reales de clientes reales.' },
      { icon: '🔄', titulo: 'Aprender', texto: 'Decide: perseverar, ajustar o pivotar.' },
    ],
    pie: 'El objetivo no es construir rápido, sino aprender rápido con el menor gasto.',
  },
  'efectos-red-loop': {
    kicker: 'Bucle de refuerzo', titulo: 'Cómo crece el valor con cada usuario', variante: 'loop',
    pasos: [
      { icon: '👤', titulo: 'Más usuarios', texto: 'Llega un nuevo usuario a la plataforma.' },
      { icon: '🔗', titulo: 'Más conexiones', texto: 'Hay más con quién interactuar o intercambiar.' },
      { icon: '📈', titulo: 'Más valor', texto: 'El servicio es más útil para todos.' },
      { icon: '🧲', titulo: 'Más atracción', texto: 'Se vuelve más atractivo para nuevos usuarios.' },
    ],
    pie: 'Es un bucle que se refuerza solo: quien llega primero a masa crítica es difícil de alcanzar.',
  },

  /* ------------------------------- Operaciones --------------------------- */
  'cadena-valor-capas': {
    kicker: 'Modelo de Porter', titulo: 'Cadena de valor', variante: 'layers',
    capas: [
      { icon: '🏛️', titulo: 'Infraestructura de la empresa', texto: 'Gestión general, finanzas, planificación, legal.', meta: 'Apoyo' },
      { icon: '👥', titulo: 'Gestión de recursos humanos', texto: 'Reclutamiento, formación, compensación.', meta: 'Apoyo' },
      { icon: '💻', titulo: 'Desarrollo tecnológico', texto: 'I+D, automatización, sistemas.', meta: 'Apoyo' },
      { icon: '🛒', titulo: 'Abastecimiento', texto: 'Compra de insumos, negociación con proveedores.', meta: 'Apoyo' },
      { icon: '📥', titulo: 'Logística interna → Operaciones → Logística externa', texto: 'Recibir, transformar y entregar el producto.', meta: 'Primarias' },
      { icon: '📣', titulo: 'Marketing y ventas → Servicio', texto: 'Hacer que el cliente compre y quede satisfecho.', meta: 'Primarias' },
      { icon: '💹', titulo: 'Margen', texto: 'Lo que queda cuando el valor creado supera el costo de las actividades.', meta: 'Resultado' },
    ],
  },
  'va-nva-grid': {
    kicker: 'Lean', titulo: 'Tres tipos de actividad', variante: 'grid',
    tarjetas: [
      { icon: '✅', titulo: 'VA · Valor agregado', texto: 'Transforma el producto y el cliente pagaría por ello. Maximizar.' },
      { icon: '📎', titulo: 'NNVA · Necesario sin valor', texto: 'No agrega valor, pero hoy es obligatorio (normas, controles). Reducir.' },
      { icon: '🗑️', titulo: 'NVA · Sin valor agregado', texto: 'Desperdicio puro: esperas, retrabajos, trámites inútiles. Eliminar.' },
    ],
  },
  'muda-grid': {
    kicker: 'Lean · MUDA', titulo: 'Los 7 desperdicios', variante: 'grid',
    tarjetas: [
      { icon: '🏭', titulo: 'Sobreproducción', texto: 'Producir más o antes de lo que se pide.' },
      { icon: '⏳', titulo: 'Esperas', texto: 'Personas o materiales detenidos.' },
      { icon: '🚚', titulo: 'Transporte', texto: 'Mover materiales sin necesidad.' },
      { icon: '🔧', titulo: 'Sobreprocesamiento', texto: 'Hacer más trabajo del que el cliente valora.' },
      { icon: '📦', titulo: 'Inventario', texto: 'Stock excesivo que inmoviliza capital.' },
      { icon: '🚶', titulo: 'Movimientos', texto: 'Desplazamientos innecesarios de las personas.' },
      { icon: '❌', titulo: 'Defectos', texto: 'Errores que obligan a retrabajar o descartar.' },
    ],
  },
  'toc-loop': {
    kicker: 'Teoría de restricciones', titulo: 'Los 5 pasos de enfoque', variante: 'loop',
    pasos: [
      { icon: '🔍', titulo: '1. Identificar', texto: 'Encuentra la restricción que limita al sistema.' },
      { icon: '🔥', titulo: '2. Explotar', texto: 'Aprovecha al máximo lo que ya tiene la restricción.' },
      { icon: '🔗', titulo: '3. Subordinar', texto: 'Ajusta todo lo demás al ritmo de la restricción.' },
      { icon: '⬆️', titulo: '4. Elevar', texto: 'Aumenta su capacidad con inversión si hace falta.' },
      { icon: '🔁', titulo: '5. Repetir', texto: 'Cuando se rompe, aparece otra: vuelve al paso 1.' },
    ],
  },
  'ishikawa-cuello': {
    kicker: 'Análisis de causas (6M)', titulo: 'Diagrama de Ishikawa: ¿por qué hay un cuello de botella?', variante: 'ishikawa',
    efecto: 'Retraso en la línea de producción',
    causas: [
      { categoria: 'Máquina', items: ['Capacidad insuficiente', 'Averías frecuentes', 'Cambios de preparación largos'] },
      { categoria: 'Método', items: ['Proceso mal secuenciado', 'Lotes demasiado grandes', 'Reprocesos'] },
      { categoria: 'Mano de obra', items: ['Falta de capacitación', 'Turnos mal cubiertos'] },
      { categoria: 'Material', items: ['Entregas tardías', 'Calidad variable'] },
      { categoria: 'Medición', items: ['Sin datos de tiempos', 'Indicadores equivocados'] },
      { categoria: 'Medio ambiente', items: ['Distribución de planta deficiente', 'Espacio insuficiente'] },
    ],
    pie: 'Se lee desde las espinas hacia la cabeza: cada rama es una hipótesis de causa que debes verificar con datos.',
  },
  'kanban-flujo': {
    kicker: 'Método Kanban', titulo: 'Tablero con límites de trabajo en curso (WIP)', variante: 'flow',
    pasos: [
      { icon: '📋', titulo: 'Pendiente', texto: 'Backlog priorizado.' },
      { icon: '🔍', titulo: 'En análisis', texto: 'WIP limitado.' },
      { icon: '🛠️', titulo: 'En desarrollo', texto: 'WIP limitado.' },
      { icon: '🧪', titulo: 'En pruebas', texto: 'WIP limitado.' },
      { icon: '✅', titulo: 'Hecho', texto: 'Entregado al cliente.' },
    ],
    pie: 'Se jala trabajo cuando hay espacio, no se empuja: limitar el WIP acorta los tiempos de entrega.',
  },
  'sdlc-flujo': {
    kicker: 'Desarrollo de software', titulo: 'Fases del SDLC', variante: 'flow',
    pasos: [
      { icon: '📝', titulo: 'Planificación', texto: 'Alcance, recursos y plan.' },
      { icon: '🔎', titulo: 'Análisis', texto: 'Requisitos del usuario.' },
      { icon: '🎨', titulo: 'Diseño', texto: 'Arquitectura y prototipos.' },
      { icon: '💻', titulo: 'Implementación', texto: 'Programación.' },
      { icon: '🧪', titulo: 'Pruebas', texto: 'Calidad y errores.' },
      { icon: '🚀', titulo: 'Despliegue y mantenimiento', texto: 'Salida a producción y mejoras.' },
    ],
  },
  'itsm-swimlane': {
    kicker: 'Proceso de atención', titulo: 'Gestión de un incidente (ITSM)', variante: 'swimlane',
    carriles: [
      { icon: '🙋', nombre: 'Usuario' },
      { icon: '🎧', nombre: 'Service Desk (N1)' },
      { icon: '🛠️', nombre: 'Soporte especializado (N2/N3)' },
    ],
    pasos: [
      { carril: 0, tipo: 'inicio', titulo: 'Reporta incidente' },
      { carril: 1, tipo: 'tarea', titulo: 'Registra y clasifica el ticket' },
      { carril: 1, tipo: 'decision', titulo: '¿Se resuelve en N1?', sig: [{ a: 3, etiqueta: 'Sí' }, { a: 4, etiqueta: 'No' }] },
      { carril: 1, tipo: 'tarea', titulo: 'Resuelve con la base de conocimiento', sig: [{ a: 5 }] },
      { carril: 2, tipo: 'tarea', titulo: 'Diagnostica y resuelve', sig: [{ a: 5 }] },
      { carril: 0, tipo: 'tarea', titulo: 'Confirma la solución' },
      { carril: 1, tipo: 'tarea', titulo: 'Cierra el ticket' },
      { carril: 1, tipo: 'fin', titulo: 'Fin' },
    ],
    pie: 'El escalamiento entre niveles es lo que más se ve en un diagrama de carriles: cada cruce de línea es un traspaso.',
  },
  'sipoc-atencion': {
    kicker: 'Vista de alto nivel', titulo: 'SIPOC del proceso de atención al cliente', variante: 'sipoc',
    columnas: [
      { titulo: 'Suppliers · Proveedores', items: ['Usuarios', 'Áreas internas', 'Proveedores de TI'] },
      { titulo: 'Inputs · Entradas', items: ['Solicitud o incidente', 'Datos del usuario', 'Catálogo de servicios'] },
      { titulo: 'Process · Proceso', items: ['Registrar', 'Clasificar', 'Diagnosticar', 'Resolver', 'Cerrar'] },
      { titulo: 'Outputs · Salidas', items: ['Incidente resuelto', 'Ticket documentado', 'Base de conocimiento'] },
      { titulo: 'Customers · Clientes', items: ['Usuarios finales', 'Gerencia de TI'] },
    ],
  },
  'docs-swimlane': {
    kicker: 'Ciclo de venta', titulo: 'Documentos comerciales a lo largo de una venta', variante: 'swimlane',
    carriles: [
      { icon: '🧑‍💼', nombre: 'Cliente' },
      { icon: '🤝', nombre: 'Ventas' },
      { icon: '📦', nombre: 'Almacén' },
      { icon: '🧮', nombre: 'Contabilidad' },
    ],
    pasos: [
      { carril: 0, tipo: 'inicio', titulo: 'Solicita precio' },
      { carril: 1, tipo: 'tarea', titulo: 'Emite cotización' },
      { carril: 0, tipo: 'tarea', titulo: 'Envía orden de compra' },
      { carril: 2, tipo: 'tarea', titulo: 'Despacha con guía de remisión' },
      { carril: 3, tipo: 'tarea', titulo: 'Emite factura' },
      { carril: 0, tipo: 'tarea', titulo: 'Paga la factura' },
      { carril: 3, tipo: 'fin', titulo: 'Recibo / conciliación' },
    ],
    pie: 'Cada documento respalda una etapa: cotización (oferta), orden (compromiso), guía (traslado), factura (cobro) y recibo (pago).',
  },
  'erp-hub': {
    kicker: 'Sistema integrado', titulo: 'Un solo sistema para toda la empresa', variante: 'hub',
    centro: { icon: '🏭', titulo: 'ERP', texto: 'Base de datos única' },
    nodos: [
      { icon: '💰', titulo: 'Finanzas', texto: 'Contabilidad y tesorería', items: ['Cuentas por cobrar', 'Cuentas por pagar'] },
      { icon: '🛒', titulo: 'Ventas y CRM', texto: 'Clientes y pedidos', items: ['Cotizaciones', 'Facturación'] },
      { icon: '📦', titulo: 'Compras e inventario', texto: 'Abastecimiento', items: ['Proveedores', 'Almacenes'] },
      { icon: '🏗️', titulo: 'Producción', texto: 'Planificación', items: ['Órdenes', 'Capacidad'] },
      { icon: '👥', titulo: 'Recursos humanos', texto: 'Personas', items: ['Planilla', 'Asistencia'] },
    ],
  },

  /* ------------------------------- Liderazgo ----------------------------- */
  'liderazgo-grid': {
    kicker: 'Tres estilos', titulo: 'Transaccional, transformacional y servicial', variante: 'grid',
    tarjetas: [
      { icon: '📋', titulo: 'Transaccional', texto: 'Intercambio de recompensas por cumplimiento. Reglas claras y control de resultados.' },
      { icon: '🔥', titulo: 'Transformacional', texto: 'Inspira con una visión y estimula la innovación y el crecimiento del equipo.' },
      { icon: '🤲', titulo: 'Servicial', texto: 'Pone primero las necesidades del equipo; el líder sirve para que otros rindan.' },
    ],
  },
  'org-funcional': {
    kicker: 'Organigrama', titulo: 'Estructura funcional', variante: 'tree',
    raiz: {
      icon: '👔', titulo: 'Dirección general',
      hijos: [
        { icon: '📣', titulo: 'Marketing', hijos: [{ titulo: 'Publicidad' }, { titulo: 'Ventas' }] },
        { icon: '⚙️', titulo: 'Operaciones', hijos: [{ titulo: 'Producción' }, { titulo: 'Logística' }] },
        { icon: '💰', titulo: 'Finanzas', hijos: [{ titulo: 'Contabilidad' }, { titulo: 'Tesorería' }] },
        { icon: '👥', titulo: 'RR. HH.', hijos: [{ titulo: 'Selección' }, { titulo: 'Capacitación' }] },
      ],
    },
    pie: 'Agrupa por especialidad: gana eficiencia técnica, pero puede crear silos entre áreas.',
  },
  'org-divisional': {
    kicker: 'Organigrama', titulo: 'Estructura divisional', variante: 'tree',
    raiz: {
      icon: '👔', titulo: 'Dirección corporativa',
      hijos: [
        { icon: '🧴', titulo: 'División Producto A', hijos: [{ titulo: 'Marketing' }, { titulo: 'Operaciones' }, { titulo: 'Finanzas' }] },
        { icon: '🌎', titulo: 'División Región Sur', hijos: [{ titulo: 'Marketing' }, { titulo: 'Operaciones' }, { titulo: 'Finanzas' }] },
        { icon: '👥', titulo: 'División Cliente Corporativo', hijos: [{ titulo: 'Marketing' }, { titulo: 'Operaciones' }, { titulo: 'Finanzas' }] },
      ],
    },
    pie: 'Cada división tiene sus propias funciones: autonomía y foco, a costa de duplicar recursos.',
  },
  'org-matricial': {
    kicker: 'Doble autoridad', titulo: 'Estructura matricial', variante: 'table',
    columnas: ['Proyecto A', 'Proyecto B', 'Proyecto C'],
    filas: [
      { titulo: 'Ingeniería', celdas: ['●', '●', '○'] },
      { titulo: 'Marketing', celdas: ['●', '○', '●'] },
      { titulo: 'Finanzas', celdas: ['○', '●', '●'] },
      { titulo: 'Gerente de proyecto', celdas: ['A', 'B', 'C'] },
    ],
    pie: 'Cada persona responde a un jefe funcional (vertical) y a un gerente de proyecto (horizontal). ● = participa.',
  },
  'org-horizontal': {
    kicker: 'Organigrama', titulo: 'Estructura horizontal (plana)', variante: 'tree',
    raiz: {
      icon: '🎯', titulo: 'Dirección',
      hijos: [
        { icon: '🧑‍🤝‍🧑', titulo: 'Equipo autogestionado 1' },
        { icon: '🧑‍🤝‍🧑', titulo: 'Equipo autogestionado 2' },
        { icon: '🧑‍🤝‍🧑', titulo: 'Equipo autogestionado 3' },
        { icon: '🧑‍🤝‍🧑', titulo: 'Equipo autogestionado 4' },
      ],
    },
    pie: 'Pocos niveles jerárquicos: decisiones más rápidas y más autonomía en los equipos.',
  },
  'holocracia-hub': {
    kicker: 'Autoridad distribuida', titulo: 'Círculos y roles en la holocracia', variante: 'hub',
    centro: { icon: '⭕', titulo: 'Círculo ancla', texto: 'Propósito de la organización' },
    nodos: [
      { icon: '⭕', titulo: 'Círculo de producto', texto: 'Autogobernado', items: ['Roles propios', 'Reuniones tácticas'] },
      { icon: '⭕', titulo: 'Círculo de operaciones', texto: 'Autogobernado', items: ['Roles propios', 'Reuniones de gobernanza'] },
      { icon: '🎭', titulo: 'Roles', texto: 'Se asignan personas a roles, no a puestos', items: ['Propósito', 'Dominios', 'Responsabilidades'] },
    ],
  },
}

/* Qué visuales corresponden a cada apunte.
   diagramas: ids de DIAGRAMAS_NEGOCIO · sim: clave de SIMULADORES. */
export const VISUALES_POR_NOTA = {
  'proceso-administrativo': { diagramas: ['proceso-ciclo', 'proceso-funciones'], sim: 'proceso' },
  'teoria-sociotecnica': { diagramas: ['sociotecnico-hub', 'sociotecnico-matriz'], sim: 'sociotecnico' },
  kpis: { diagramas: ['kpi-flujo', 'kpi-tipos'], sim: 'kpis' },
  okr: { diagramas: ['okr-arbol'], sim: 'okr' },
  smart: { diagramas: ['smart-grid'], sim: 'smart' },
  'transformacion-datos-decisiones': { diagramas: ['dikw-piramide', 'datos-flujo'], sim: 'decision' },
  etps: { diagramas: ['etps-hub'] },
  foda: { diagramas: ['foda-matriz', 'foda-estrategias'], sim: 'foda' },
  pestel: { diagramas: ['pestel-grid'], sim: 'pestel' },
  septe: { sim: 'pestel' },
  'cinco-fuerzas-porter': { diagramas: ['porter-hub'], sim: 'porter' },
  vrio: { diagramas: ['vrio-flujo'], sim: 'vrio' },
  'matriz-bcg': { diagramas: ['bcg-matriz'], sim: 'bcg' },
  'estrategias-genericas-porter': { diagramas: ['genericas-matriz'] },
  'oceanos-azules': { diagramas: ['oceano-compare'] },
  'marco-errc': { diagramas: ['errc-matriz'] },
  'business-model-canvas': { diagramas: ['bmc-canvas'], sim: 'canvas' },
  'canvas-propuesta-valor': { diagramas: ['vpc-compare'] },
  'tipos-mvp': { diagramas: ['mvp-tipos'] },
  'lean-startup': { diagramas: ['lean-ciclo'], sim: 'lean' },
  mvp: { sim: 'lean' },
  'efectos-red': { diagramas: ['efectos-red-loop'] },
  'cadena-de-valor': { diagramas: ['cadena-valor-capas'], sim: 'flujoValor' },
  va: { diagramas: ['va-nva-grid'], sim: 'flujoValor' },
  nva: { diagramas: ['va-nva-grid'], sim: 'flujoValor' },
  nnva: { diagramas: ['va-nva-grid'], sim: 'flujoValor' },
  vsm: { diagramas: ['va-nva-grid'], sim: 'flujoValor' },
  muda: { diagramas: ['muda-grid'], sim: 'flujoValor' },
  toc: { diagramas: ['toc-loop'], sim: 'restricciones' },
  'cuello-botella': { diagramas: ['ishikawa-cuello'], sim: 'restricciones' },
  kanban: { diagramas: ['kanban-flujo'], sim: 'kanban' },
  jit: { sim: 'inventario' },
  sdlc: { diagramas: ['sdlc-flujo'] },
  'atencion-cliente-itsm': { diagramas: ['itsm-swimlane', 'sipoc-atencion'] },
  'documentos-comerciales': { diagramas: ['docs-swimlane'] },
  erp: { diagramas: ['erp-hub'] },
  'estilos-liderazgo': { diagramas: ['liderazgo-grid'], sim: 'liderazgo' },
  'estructura-funcional': { diagramas: ['org-funcional'] },
  'estructura-divisional': { diagramas: ['org-divisional'] },
  'estructura-matricial': { diagramas: ['org-matricial'] },
  'estructura-horizontal': { diagramas: ['org-horizontal'] },
  holocracia: { diagramas: ['holocracia-hub'] },
}
