import {
  getCachedConfiguradorModels,
  getConfiguradorModels,
} from "../../../services/configuradorService";
import { FAQ_CATEGORY_IDS } from "../types/faqTypes";

const formatCurrencyMxn = (value) =>
  `$${(Number(value) || 0).toLocaleString("es-MX", {
    maximumFractionDigits: 0,
  })} MXN`;

/**
 * Extrae un resumen verificado de los modelos y extras activos en la base de datos.
 * @param {Array} models
 * @returns {import("../types/faqTypes").FaqDbSummary | null}
 */
export const summarizeDbCatalog = (models) => {
  if (!Array.isArray(models) || models.length === 0) return null;

  const validPrices = models
    .map((m) => Number(m.basePrice))
    .filter((p) => Number.isFinite(p) && p > 0);

  const tinacoCapacities = Array.from(
    new Set(
      models.flatMap((m) =>
        (m.extras || [])
          .map((me) => me.extra)
          .filter((ex) => ex?.isTinaco && ex?.tinacoCapacityLiters)
          .map((ex) => Number(ex.tinacoCapacityLiters))
      )
    )
  ).sort((a, b) => a - b);

  const hasAlcalinaOption = models.some((m) =>
    (m.extras || []).some((me) =>
      `${me.extra?.code || ""} ${me.extra?.name || ""}`
        .toLowerCase()
        .includes("alcalin")
    )
  );

  return {
    modelCount: models.length,
    minBasePrice: validPrices.length > 0 ? Math.min(...validPrices) : null,
    modelNames: models.map((m) => m.name).filter(Boolean),
    tinacoCapacities,
    hasAlcalinaOption,
  };
};

/**
 * Lee el resumen cacheado síncronamente si ya fue cargado en la sesión.
 */
export const getCachedFaqDbSummary = () =>
  summarizeDbCatalog(getCachedConfiguradorModels());

/**
 * Consulta los modelos activos en la base de datos para enriquecer las respuestas con datos vigentes.
 * @returns {Promise<import("../types/faqTypes").FaqDbSummary | null>}
 */
export const fetchFaqDbSummary = async () => {
  try {
    const models = await getConfiguradorModels();
    return summarizeDbCatalog(models);
  } catch (error) {
    console.warn("No se pudo enriquecer el FAQ desde la API:", error);
    return null;
  }
};

/**
 * Construye el catálogo completo de Preguntas Frecuentes combinando conocimiento técnico
 * verificado del proyecto con información en vivo de la base de datos cuando está disponible.
 * @param {import("../types/faqTypes").FaqDbSummary | null} dbSummary
 * @returns {import("../types/faqTypes").FaqItem[]}
 */
export const buildFaqItems = (dbSummary = null) => {
  const minPriceText = dbSummary?.minBasePrice
    ? formatCurrencyMxn(dbSummary.minBasePrice)
    : "$54,950 MXN";

  const modelsCatalogAnswer = dbSummary
    ? `Actualmente contamos con ${dbSummary.modelCount} soluciones configurables en plataforma (${dbSummary.modelNames.slice(0, 6).join(", ")}${dbSummary.modelNames.length > 6 ? ", entre otras" : ""}), con inversión base desde ${minPriceText}${dbSummary.hasAlcalinaOption ? " y opción de agua alcalina en modelos compatibles" : ""}. Puedes cotizar y personalizar cada equipo al instante en nuestro configurador.`
    : `Contamos con máquinas Vending Tradicional y Touch, Purificadoras de Mostrador (Tradicional y Ósmosis Inversa), Vending de Limpieza de 5 y 8 líneas, y paquetes integrales como Dúo Emprendedor, Tridente y Megalodón, con inversión inicial desde ${minPriceText} según modelo y equipamiento.`;

  const tinacoAnswerNote =
    dbSummary?.tinacoCapacities?.length > 0
      ? ` En nuestro configurador puedes seleccionar capacidades de almacenamiento como ${dbSummary.tinacoCapacities.map((c) => `${c.toLocaleString("es-MX")} L`).join(" o ")} según la demanda de tu zona.`
      : "";

  return [
    // 1. EQUIPOS DE PURIFICACIÓN
    {
      id: "eq-modelos-bd",
      categoryId: FAQ_CATEGORY_IDS.EQUIPOS,
      isLiveDb: Boolean(dbSummary),
      q: "¿Qué modelos de equipos manejan actualmente y desde qué inversión inician?",
      a: modelsCatalogAnswer,
      action: { label: "Ir al configurador", to: "/#catalogo" },
    },
    {
      id: "eq-tradicional-vs-touch",
      categoryId: FAQ_CATEGORY_IDS.EQUIPOS,
      q: "¿Qué diferencia hay entre una Vending Tradicional y una Vending Touch?",
      a: "La Vending Tradicional opera con interfaz de botones físicos y 3 modos de llenado (Garrafón, Medio y Galón/Personalizado) por temporizado. La Vending Touch integra pantalla interactiva a color de 8 pulgadas, 4 modos de llenado, audio guía que orienta al cliente, sensado digital por litros, dispensador de tapas integrado y diagnóstico automático de fallas.",
      action: { label: "Ver detalle Vending", to: "/vending-info" },
    },
    {
      id: "eq-osmosis",
      categoryId: FAQ_CATEGORY_IDS.EQUIPOS,
      q: "¿Cuándo es necesaria la Ósmosis Inversa?",
      a: "Se recomienda cuando el agua de tu localidad presenta altos niveles de sarro, sales disueltas o minerales pesados. El sistema de Ósmosis Inversa industrial con bomba multietapas elimina hasta el 99% de sales y sarro, entregando agua con sabor ligero y pureza de nivel embotelladora premium.",
    },
    {
      id: "eq-mostrador",
      categoryId: FAQ_CATEGORY_IDS.EQUIPOS,
      q: "¿Cuál es la capacidad de la Purificadora de Mostrador y qué la distingue?",
      a: "Dependiendo de la configuración (Mostrador Tradicional o Mostrador Ósmosis Inversa), alcanza entre ~600 y ~800 garrafones diarios. Integra en una sola unidad de acero inoxidable 304 grado alimenticio el lavado interior, lavado exterior y llenado doble simultáneo, junto con desinfección UV de 30 LPM, ozono y presurizador automático.",
      action: { label: "Ver Purificadora de Mostrador", to: "/purificadora-info" },
    },
    {
      id: "eq-limpieza",
      categoryId: FAQ_CATEGORY_IDS.EQUIPOS,
      q: "¿Qué productos puedo despachar en la Vending de Limpieza y cómo se configuran los precios?",
      a: "Disponemos de versiones de 5 u 8 canales con bombas independientes de 1/2 HP y válvulas check para despachar cloro, suavizante, detergente líquido, desengrasante o limpiador multiusos a granel. Cada línea permite ajustar su propio precio por litro directamente desde el panel de control interno e incluye su paquete inicial de bidones de 20 litros.",
      action: { label: "Ver Vending Limpieza", to: "/vending-limpieza-info" },
    },
    {
      id: "eq-paquetes",
      categoryId: FAQ_CATEGORY_IDS.EQUIPOS,
      q: "¿En qué se diferencian Dúo Emprendedor, Tridente y Megalodón?",
      a: "Son soluciones híbridas para diversificar ingresos: Dúo Emprendedor combina Vending de Agua + Vending Clean 5 de forma independiente; Tridente integra Purificadora de Mostrador, Vending de Agua y Vending de Limpieza en un local de 30 a 40 m²; y Megalodón escala a zonas de tráfico masivo sumando 8 canales de limpieza y doble almacenamiento de gran capacidad.",
    },

    // 2. INICIAR UN NEGOCIO
    {
      id: "neg-incluye",
      categoryId: FAQ_CATEGORY_IDS.NEGOCIO,
      isLiveDb: Boolean(dbSummary?.tinacoCapacities?.length),
      q: "¿Qué incluye el precio de inversión de mi equipo?",
      a: `Incluye el equipo configurado con sistema de purificación, gabinete o tarja en acero inoxidable 304, materiales de instalación hidráulica en PVC cédula 40 (hasta 10 metros), capacitación completa y seguimiento postventa. Según el modelo o paquete seleccionado, también incluye kit de regalo como tinaco de 2,500 L grado alimenticio o bidones de 20 L.${tinacoAnswerNote}`,
    },
    {
      id: "neg-roi",
      categoryId: FAQ_CATEGORY_IDS.NEGOCIO,
      q: "¿En cuánto tiempo puedo recuperar mi inversión?",
      a: "De acuerdo con nuestras proyecciones operativas, el retorno estimado (ROI) promedio es de alrededor de 12 meses, variando según la ubicación del punto, flujo peatonal, precio local por garrafón y si integras un modelo híbrido de agua con productos de limpieza.",
      action: { label: "Calcular en Inicio", to: "/" },
    },
    {
      id: "neg-operacion",
      categoryId: FAQ_CATEGORY_IDS.NEGOCIO,
      q: "¿Necesito estar presente todo el día para operar el negocio?",
      a: "En modelos Vending el despacho opera 24/7 de forma totalmente automatizada mediante monedero electrónico blindado con entrega de cambio y contador digital de ventas. Si eliges un esquema híbrido con mostrador, puedes atender venta directa o reparto por la mañana mientras la máquina sigue vendiendo automáticamente día y noche.",
    },
    {
      id: "neg-empresarial",
      categoryId: FAQ_CATEGORY_IDS.NEGOCIO,
      q: "¿Desarrollan proyectos para hoteles, plazas comerciales o franquicias?",
      a: "Sí. Contamos con un área de Proyectos Empresariales para soluciones llave en mano: vending personalizado con imagen corporativa para hoteles, plantas purificadoras de +10,000 L/día para centros comerciales, franquicias DarmaxAgua, presurización e ingeniería hidráulica.",
      action: { label: "Ver Proyectos Empresariales", to: "/proyectos-empresariales" },
    },

    // 3. INSTALACIÓN
    {
      id: "inst-tiempos",
      categoryId: FAQ_CATEGORY_IDS.INSTALACION,
      q: "¿Cuál es el tiempo estimado de entrega e instalación?",
      a: "El tiempo estimado de entrega es de 15 a 20 días naturales a partir de la firma del contrato y el registro del anticipo, coordinando con tu asesor la fecha de instalación técnica en sitio.",
    },
    {
      id: "inst-requisitos",
      categoryId: FAQ_CATEGORY_IDS.INSTALACION,
      q: "¿Qué espacio y adecuaciones necesito preparar en mi local?",
      a: "Los requisitos dependen del equipo: una Vending de Agua requiere mínimo 12 m² y muro de empotre de 81 × 81 cm a 90 cm de altura; una Vending de Limpieza necesita desde 2 m² y muro de 96 × 58 cm a 75 cm del suelo; y una Purificadora de Mostrador o paquete integral sugiere 30 a 45 m². En todos los casos requieres toma de agua de red, drenaje (3/4\" o 2\" según equipo) y contactos eléctricos 127V con tierra física y regulador de voltaje.",
    },
    {
      id: "inst-no-incluye",
      categoryId: FAQ_CATEGORY_IDS.INSTALACION,
      q: "¿El precio incluye obra civil, plomería externa o fletes foráneos?",
      a: "La instalación técnica incluye el montaje del equipo, fijación de vending con espárragos y ángulos, y tubería de interconexión interna en PVC cédula 40 hasta 10 metros. No incluye obra civil (construcción de muros o acabados), adecuaciones eléctricas/hidráulicas previas del local, ni fletes o viáticos fuera de la zona metropolitana.",
    },
    {
      id: "inst-cobertura",
      categoryId: FAQ_CATEGORY_IDS.INSTALACION,
      q: "¿Hacen envíos e instalaciones en toda la República Mexicana?",
      a: "Sí. Desde nuestras instalaciones en Nezahualcóyotl, Estado de México, contamos con logística, envíos y equipo técnico especializado con cobertura nacional.",
    },

    // 4. MANTENIMIENTO
    {
      id: "mant-capacitacion",
      categoryId: FAQ_CATEGORY_IDS.MANTENIMIENTO,
      q: "¿Incluyen capacitación para operar y mantener la purificadora?",
      a: "Sí. Durante la entrega realizamos capacitación práctica completa donde enseñamos paso a paso cómo lavar los tinacos, cambiar cartuchos filtrantes y hacer retrolavados. Además, recibes acceso a videotutoriales privados de la comunidad Darmax Agua para resolver cualquier duda operativa.",
    },
    {
      id: "mant-diario",
      categoryId: FAQ_CATEGORY_IDS.MANTENIMIENTO,
      q: "¿Qué cuidados diarios o periódicos requiere un equipo Darmax?",
      a: "El mantenimiento preventivo diario es muy sencillo: mantener limpio el gabinete o zona de llenado en acero inoxidable 304, revisar la reposición de sal en el tanque suavizador, monitorear la calidad del agua y realizar periódicamente los retrolavados de filtros y lavado de tinacos.",
    },
    {
      id: "mant-filtros",
      categoryId: FAQ_CATEGORY_IDS.MANTENIMIENTO,
      q: "¿Cada cuándo se cambian los cartuchos y consumibles?",
      a: "La frecuencia de cambio de cartuchos pulidores, medios filtrantes o lámpara UV depende de la dureza del agua de entrada y del volumen mensual de ventas. En tu capacitación técnica te indicamos cómo detectar el momento óptimo de reemplazo y puedes solicitar consumibles directamente con tu asesor.",
    },

    // 5. GARANTÍAS Y SOPORTE
    {
      id: "gar-cobertura",
      categoryId: FAQ_CATEGORY_IDS.GARANTIAS,
      q: "¿Qué cubre la garantía de los equipos Darmax?",
      a: "Nuestros equipos cuentan con garantía limitada contra defectos de fabricación conforme a nuestros Términos y Condiciones. Para conservarla vigente es importante usar regulador de voltaje, tierra física y no realizar instalaciones o modificaciones por personal externo no autorizado.",
      action: { label: "Leer Términos y Condiciones", to: "/terminos-y-condiciones" },
    },
    {
      id: "gar-postventa",
      categoryId: FAQ_CATEGORY_IDS.GARANTIAS,
      q: "¿Cómo funciona el acompañamiento y soporte técnico postventa?",
      a: "Al finalizar la instalación y firmar la hoja de conformidad, se te asigna un asesor personalizado para atender refacciones, consumibles y nuevas necesidades conforme crezca tu negocio, además de atención directa vía WhatsApp.",
    },
    {
      id: "gar-asesoria",
      categoryId: FAQ_CATEGORY_IDS.GARANTIAS,
      q: "¿Puedo agendar una asesoría o demostración antes de invertir?",
      a: "Sí. En nuestra página de Contacto puedes reservar sin costo una videollamada Zoom 1:1 (Demo Virtual para ver el equipo en vivo, Sesión Estrategia o Consulta Rápida) en el horario disponible que prefieras, o escribirnos al +52 55 1965 5369.",
      action: { label: "Agendar sesión Zoom", to: "/contacto" },
    },
  ];
};

/**
 * Filtra preguntas por categoría activa y texto de búsqueda.
 */
export const filterFaqItems = (items, activeCategory, searchQuery) => {
  const q = (searchQuery || "").trim().toLowerCase();
  return items.filter((item) => {
    const matchesCat =
      activeCategory === FAQ_CATEGORY_IDS.ALL ||
      item.categoryId === activeCategory;
    const matchesSearch =
      !q ||
      item.q.toLowerCase().includes(q) ||
      item.a.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });
};

/**
 * Calcula el conteo de preguntas por categoría.
 */
export const getFaqCategoryCounts = (items) => {
  const counts = items.reduce((acc, item) => {
    acc[item.categoryId] = (acc[item.categoryId] || 0) + 1;
    return acc;
  }, {});
  return { [FAQ_CATEGORY_IDS.ALL]: items.length, ...counts };
};
