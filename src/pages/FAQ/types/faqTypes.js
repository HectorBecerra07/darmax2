/**
 * Identificadores estables de categorías para Preguntas Frecuentes (FAQ).
 */
export const FAQ_CATEGORY_IDS = {
  ALL: "todas",
  EQUIPOS: "equipos",
  NEGOCIO: "negocio",
  INSTALACION: "instalacion",
  MANTENIMIENTO: "mantenimiento",
  GARANTIAS: "garantias",
};

/**
 * Definición ordenada de categorías FAQ con metadatos visuales y descriptivos.
 * @typedef {Object} FaqCategory
 * @property {string} id
 * @property {string} label
 * @property {string} shortLabel
 * @property {string} description
 *
 * @type {FaqCategory[]}
 */
export const FAQ_CATEGORIES = [
  {
    id: FAQ_CATEGORY_IDS.EQUIPOS,
    label: "Equipos de purificación",
    shortLabel: "Equipos",
    description: "Características, capacidades y funcionamiento.",
  },
  {
    id: FAQ_CATEGORY_IDS.NEGOCIO,
    label: "Iniciar un negocio",
    shortLabel: "Negocio",
    description: "Inversión, rentabilidad y requisitos.",
  },
  {
    id: FAQ_CATEGORY_IDS.INSTALACION,
    label: "Instalación",
    shortLabel: "Instalación",
    description: "Tiempos, cobertura y adecuaciones.",
  },
  {
    id: FAQ_CATEGORY_IDS.MANTENIMIENTO,
    label: "Mantenimiento",
    shortLabel: "Mantenimiento",
    description: "Limpieza, filtros y servicio técnico.",
  },
  {
    id: FAQ_CATEGORY_IDS.GARANTIAS,
    label: "Garantías y soporte",
    shortLabel: "Garantías",
    description: "Atención y asistencia.",
  },
];

/**
 * @typedef {Object} FaqItem
 * @property {string} id
 * @property {string} categoryId
 * @property {string} q
 * @property {string} a
 * @property {string[]} [highlights]
 * @property {boolean} [isLiveDb]
 * @property {{ label: string, to: string }} [action]
 */

/**
 * @typedef {Object} FaqDbSummary
 * @property {number} modelCount
 * @property {number|null} minBasePrice
 * @property {string[]} modelNames
 * @property {number[]} tinacoCapacities
 * @property {boolean} hasAlcalinaOption
 */
