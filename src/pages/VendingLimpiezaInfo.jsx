import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import SEO from "../components/SEO";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Beaker,
  Check,
  ChevronDown,
  Clock,
  Coins,
  CreditCard,
  Droplets,
  FileCheck2,
  Gauge,
  GraduationCap,
  Info,
  Layers,
  Leaf,
  Lock,
  MapPin,
  MessageCircle,
  PlayCircle,
  PlugZap,
  Ruler,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";

const WHATSAPP_NUMBER = "525519655369";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: "easeOut" },
};

/* --- Data: Modelos Darmax Clean --- */
const MODELOS = [
  {
    id: "Vending8",
    eyebrow: "DARMAX CLEAN",
    title: "8 Productos",
    badge: "Máximo portafolio",
    theme: "green",
    price: "$44,950",
    image:
      "https://res.cloudinary.com/defkuaytw/image/upload/v1776400516/8_productos_vfaf1e.png",
    features: [
      {
        icon: Layers,
        title: "Despacho de 8 productos distintos",
        subtitle: "Ideal para colonias de alta rotación",
      },
      {
        icon: Gauge,
        title: "8 bombas 1/2 HP con válvula check",
        subtitle: "Dosificación independiente sin goteos",
      },
      {
        icon: Droplets,
        title: "Sensado de precisión por litros",
        subtitle: "Despacho exacto de 1 litro por ciclo",
      },
      {
        icon: Sparkles,
        title: "Panel de precios y luz interna LED",
        subtitle: "Gabinete reforzado en acero inox 304",
      },
    ],
  },
  {
    id: "Vending5",
    eyebrow: "DARMAX CLEAN",
    title: "5 Productos",
    badge: "Inicio inteligente",
    theme: "amber",
    price: "$34,950",
    image:
      "https://res.cloudinary.com/defkuaytw/image/upload/v1776400525/5_productos_dwwzgl.png",
    features: [
      {
        icon: Layers,
        title: "Despacho de 5 productos distintos",
        subtitle: "Los básicos de limpieza de mayor demanda",
      },
      {
        icon: Gauge,
        title: "5 bombas 1/2 HP con válvula check",
        subtitle: "Operación confiable y fácil recarga",
      },
      {
        icon: Coins,
        title: "Monedero con cambio automático",
        subtitle: "Acepta monedas de $1, $2, $5 y $10",
      },
      {
        icon: ShieldCheck,
        title: "Registro electrónico de ventas",
        subtitle: "Gabinete Inox 304 con chapa de seguridad",
      },
    ],
  },
];

const INCLUIDO_AMBOS = [
  {
    icon: ShieldCheck,
    title: "Gabinete Inox 304",
    subtitle: "Acero calibre 18",
  },
  {
    icon: Coins,
    title: "Monedero con cambio",
    subtitle: "Cobro automático 24/7",
  },
  {
    icon: Droplets,
    title: "Sensado exacto 1 L",
    subtitle: "Despacho confiable",
  },
  {
    icon: Beaker,
    title: "Mangueras grado químico",
    subtitle: "Resistentes a detergentes",
  },
  {
    icon: Layers,
    title: "Bidones iniciales 20 L",
    subtitle: "5 u 8 según tu modelo",
  },
];

const PRODUCTOS_SUGERIDOS = [
  "Detergente líquido",
  "Suavizante de telas",
  "Cloro",
  "Limpiador multiusos",
  "Desengrasante",
  "Jabón para trastes",
  "Pino aromático",
  "Jabón para manos",
];

const INGENIERIA_BLOQUES = [
  {
    eyebrow: "PRECISIÓN Y DURABILIDAD",
    title: "Ingeniería de dosificación",
    icon: Beaker,
    items: [
      {
        title: "Bombas 1/2 HP en acero inoxidable",
        desc: "Motor de alta eficiencia con válvula check integrada para evitar goteos entre ciclos.",
      },
      {
        title: "Sensado de litros exacto",
        desc: "Entrega precisa de 1 litro por operación, generando confianza y recompra.",
      },
      {
        title: "Mangueras grado industrial",
        desc: "Materiales resistentes a químicos como cloro, desengrasante y detergentes.",
      },
      {
        title: "Gabinete blindado Inox 304",
        desc: "Estructura en acero calibre 18 pensada para intemperie y uso rudo.",
      },
    ],
  },
  {
    eyebrow: "ADMINISTRACIÓN Y SEGURIDAD",
    title: "Control y protección",
    icon: Lock,
    items: [
      {
        title: "Monedero de alta gama",
        desc: "Acepta monedas de $1, $2, $5 y $10 con entrega de cambio automático.",
      },
      {
        title: "Contador digital de ventas",
        desc: "Registro electrónico de litros vendidos y recaudación por línea de producto.",
      },
      {
        title: "Laminado UV exterior",
        desc: "Protege el diseño frontal contra sol, lluvia y desgaste diario.",
      },
      {
        title: "Chapa de alta seguridad",
        desc: "Resguarda tu recaudación diaria y el acceso al panel de configuración.",
      },
    ],
  },
];

const PILARES_EMPRENDIMIENTO = [
  {
    icon: Leaf,
    title: "Tendencia ecológica",
    description: "Tus clientes reutilizan envases y ahorran, impulsando compras recurrentes.",
  },
  {
    icon: UserCheck,
    title: "Asesoría personalizada",
    description: "Te orientamos en la selección de productos más vendidos y calibración.",
  },
  {
    icon: MapPin,
    title: "Espacio mínimo",
    description: "Requiere solo 2 m²: ideal como negocio principal o complemento en tu local.",
  },
];

const VIDEOS_DARMAX_FAMILY = [
  "¿Cómo calibrar el despacho de cada línea?",
  "¿Cómo configurar precios por producto?",
  "¿Cómo realizar limpieza y purgado de mangueras?",
  "¿Cómo llevar tu control de ventas e insumos?",
];

const EXTRAS = [
  {
    title: "Paquete inauguración",
    price: "$7,500 MXN",
    description:
      "Lona, volantes y material promocional diseñado para atraer clientes desde el primer día.",
    featured: true,
    icon: Sparkles,
  },
  {
    title: "Seguro de vending (Anual)",
    price: "$4,950 MXN",
    description:
      "Protección anual para resguardar tu equipo y tu inversión ante imprevistos.",
    featured: false,
    icon: ShieldCheck,
  },
  {
    title: "Aviso de funcionamiento",
    price: "$3,500 MXN",
    description:
      "Acompañamiento para gestionar el registro de operación de tu establecimiento.",
    featured: false,
    icon: FileCheck2,
  },
  {
    title: "Mantenimiento anual",
    price: "$4,500 MXN",
    description:
      "Servicio preventivo realizado por técnicos especialistas para conservar la precisión del equipo.",
    featured: false,
    icon: Wrench,
  },
];

const RESPALDO_PASOS = [
  {
    number: "01",
    title: "Instalación profesional",
    description:
      "Montaje limpio en muro, conexión de líneas de succión y calibración exacta por litro.",
  },
  {
    number: "02",
    title: "Capacitación personalizada",
    description:
      "Aprende en sitio a cambiar precios, purgar bombas y rellenar bidones en minutos.",
  },
  {
    number: "03",
    title: "Entrega con satisfacción",
    description:
      "Pruebas completas contigo línea por línea y carta de entrega verificando operación óptima.",
  },
];

const REQUISITOS = [
  {
    number: "01",
    label: "ESPACIO",
    value: "2 m²",
    description: "Diseño compacto: requiere solo 2 m² de área libre.",
    icon: Store,
  },
  {
    number: "02",
    label: "MURO DE EMPOTRE",
    value: "96 × 58 cm",
    description: "Nicho en muro a 75 cm de altura desde el suelo.",
    icon: Ruler,
  },
  {
    number: "03",
    label: "ELECTRICIDAD",
    value: "127 V",
    description: "Contacto independiente con tierra física y regulador.",
    icon: PlugZap,
  },
  {
    number: "04",
    label: "SUCCIÓN DE INSUMOS",
    value: "Bidones 20 L",
    description: "Área interior despejada para colocar los bidones de producto.",
    icon: Droplets,
  },
];

const FAQS = [
  {
    number: "01",
    question: "¿Qué productos puedo vender en la máquina?",
    answer:
      "Puedes despachar productos de limpieza líquidos a granel como detergente líquido, suavizante de telas, cloro, desengrasante, limpiador multiusos, pino aromático o jabón para trastes.",
  },
  {
    number: "02",
    question: "¿Cómo se configuran los precios?",
    answer:
      "Cada una de las líneas (5 u 8) es completamente independiente. Puedes ajustar el precio de cada producto en cualquier momento directamente desde el panel de control interno.",
  },
  {
    number: "03",
    question: "¿La máquina incluye los bidones?",
    answer:
      "Sí, incluimos un paquete inicial de bidones de 20 litros (5 u 8 según tu modelo) listos para conectar. Los racks metálicos y envases para el cliente final se adquieren por separado.",
  },
  {
    number: "04",
    question: "¿Puedo instalarla junto a una purificadora de agua?",
    answer:
      "Sí, es una de las combinaciones más rentables: aprovechas el mismo local y flujo de clientes que acuden por agua para ofrecerles también productos de limpieza 24/7.",
  },
];

const PAQUETES_OPCIONES = [
  "Darmax Clean - 8 Productos ($44,950 MXN)",
  "Darmax Clean - 5 Productos ($34,950 MXN)",
  "Darmax Clean + Paquete Inauguración",
  "Asesoría para combinar Agua + Clean",
];

export default function VendingLimpiezaInfo() {
  const { pathname } = useLocation();
  const [openFaq, setOpenFaq] = useState(0);
  const [nombre, setNombre] = useState("");
  const [paquete, setPaquete] = useState(PAQUETES_OPCIONES[0]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleAdvisorSubmit = (e) => {
    e.preventDefault();
    const cleanName = nombre.trim();
    if (!cleanName) {
      setFormError("Por favor ingresa tu nombre completo para atenderte mejor.");
      return;
    }
    setFormError("");
    const text = `Hola, soy ${cleanName}. Me interesa recibir asesoría sobre Darmax Clean (${paquete}).`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#041830] font-sans not-italic overflow-x-hidden selection:bg-[#53c406]/20 selection:text-[#041830]">
      <Helmet>
        <title>Vending de Productos de Limpieza | Darmax Clean | Darmax</title>
        <meta
          name="description"
          content="Automatiza la venta de productos de limpieza a granel 24/7. Vending Darmax Clean de 5 y 8 productos en acero inoxidable 304 con cobro automático."
        />
      </Helmet>

      <SEO
        title="Darmax Clean - Vending de Productos de Limpieza 24/7 | Darmax"
        description="Inicia un negocio ecológico y rentable con las máquinas vending de limpieza Darmax Clean de 5 y 8 productos."
      />

      {/* =========================================================
          1. HERO — MODELO DARMAX CLEAN
         ========================================================= */}
      <section className="relative bg-white pt-24 sm:pt-24 lg:pt-20 pb-16 sm:pb-24">
        {/* Hero Banner ancho completo: 1) entra fachada, 2) se asoma esfera verde, 3) la luz revela Darmax Clean */}
        <div className="relative w-full overflow-hidden bg-white mb-12 sm:mb-16">
          {/* Fase 2: Esfera verde-lima degradada asomándose detrás del árbol izquierdo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.74, x: -38, y: 44 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={{ duration: 1.05, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-[6%] top-[2%] sm:top-[3%] w-[52vw] max-w-[760px] aspect-square rounded-full"
              style={{
                background:
                  "linear-gradient(18deg, rgba(44, 166, 20, 0.65) 0%, rgba(114, 212, 24, 0.42) 50%, rgba(217, 249, 157, 0.18) 100%)",
              }}
            />
          </div>

          {/* Fase 3: Título integrado en el claro superior entre los árboles */}
          <div className="pointer-events-none absolute inset-x-0 top-[2.5%] sm:top-[4%] lg:top-[5%] z-20 flex flex-col items-center justify-center text-center px-4">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, x: -90, scale: 0.85 }}
              animate={{ opacity: [0, 0.6, 0], x: [-90, 20, 110], scale: [0.85, 1.15, 1.25] }}
              transition={{ duration: 1.2, delay: 0.82, ease: "easeOut" }}
              className="absolute w-[44vw] max-w-[540px] h-24 sm:h-36 rounded-full bg-[radial-gradient(circle,rgba(124,217,23,0.42)_0%,rgba(255,255,255,0)_72%)] blur-2xl"
            />

            <motion.p
              initial={{ opacity: 0, x: -18, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.65, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative text-[clamp(0.54rem,1.3vw,1.05rem)] font-bold tracking-[0.38em] text-[#041830]/80 uppercase mb-0.5 sm:mb-1"
            >
              MODELO
            </motion.p>

            <h1
              aria-label="Darmax Clean"
              className="relative inline-flex items-baseline text-[clamp(1.65rem,7.1vw,6.2rem)] font-extrabold tracking-tight leading-[1.06] pb-1.5 drop-shadow-[0_2px_12px_rgba(255,255,255,0.75)]"
            >
              {Array.from("Darmax Clean").map((char, idx, arr) =>
                char === " " ? (
                  <span key={`space-${idx}`} className="w-[0.26em]" aria-hidden="true" />
                ) : (
                  <motion.span
                    key={`${char}-${idx}`}
                    aria-hidden="true"
                    initial={{ opacity: 0, x: -14, y: 6, filter: "blur(10px) brightness(1.5)" }}
                    animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px) brightness(1)" }}
                    transition={{
                      duration: 0.6,
                      delay: 0.94 + idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block pb-1"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, #16792C 0%, #3BB60D 52%, #7CD917 100%)",
                      backgroundSize: `${arr.length * 100}% 100%`,
                      backgroundPosition: `${(idx / (arr.length - 1)) * 100}% 0%`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }}
                  >
                    {char}
                  </motion.span>
                )
              )}
            </h1>
          </div>

          {/* Fase 1: Imagen completa de la fachada con cielo transparente */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 1.015 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full"
          >
            <img
              src="/img/fachadas/fachada-limpieza.webp"
              alt="Fachada Darmax Clean Vending de Productos de Limpieza 24/7"
              width={1152}
              height={864}
              fetchPriority="high"
              decoding="async"
              className="w-full h-auto block select-none"
            />
          </motion.div>

          {/* Transición suave en el borde inferior hacia el fondo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-20 z-20 bg-gradient-to-t from-white via-white/55 to-transparent"
          />
        </div>

        {/* Bloque inferior Hero: Propuesta de valor + 2 métricas */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
          >
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFFBE8] border border-[#53c406]/30 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#3BB60D]" />
                <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#1E7E24] uppercase">
                  Ecológico y rentable
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.24] text-[#041830] mb-4">
                ¿Por qué invertir en una{" "}
                <span className="block mt-1 pb-1.5 bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent">
                  Vending de productos de limpieza?
                </span>
              </h2>

              <p className="text-base sm:text-lg text-slate-600 font-medium mb-8">
                Automatiza la venta de detergente, cloro y suavizante a granel 24/7 los 365 días del año.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-slate-200 border-y border-slate-200/80 py-5 mb-8">
                <div className="flex items-center gap-3 sm:pr-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Sin necesidad de empleados.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:px-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Despacho exacto por litro.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:pl-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Requiere solo 2 m² de espacio.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5 mb-7">
                <Link
                  to="/configurar-maquina/Vending-Limpieza"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-gradient-to-r from-[#1E7E24] to-[#53C406] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] shadow-lg shadow-[#3BB60D]/25 hover:brightness-105 transition"
                >
                  Configurar mi vending
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#modelos"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border-2 border-[#1E7E24]/30 text-[#041830] text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] hover:border-[#1E7E24] hover:bg-[#F4FBF1] transition"
                >
                  Comparar modelos
                </a>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#53C406]" />
                Negocio ecológico de alta rotación
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:pt-6">
              <div className="rounded-3xl bg-[#F4FBF1] border border-[#53c406]/25 p-6 sm:p-7 flex flex-col justify-between">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent pb-1 mb-2">
                  5 u 8
                </span>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Productos a granel
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Líneas independientes con precio configurable
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-[#F4FBF1] border border-[#53c406]/25 p-6 sm:p-7 flex flex-col justify-between">
                <div className="mb-3">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#041830]">
                    304
                  </span>
                  <span className="ml-1.5 text-lg font-extrabold text-[#1E7E24] uppercase">
                    INOX
                  </span>
                </div>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Gabinete blindado
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Acero inoxidable calibre 18
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          2. CONFIGURACIONES — 5 Y 8 PRODUCTOS
         ========================================================= */}
      <section id="modelos" className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#1E7E24] uppercase mb-3">
              Configuraciones Clean
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Dos niveles de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent">
                capacidad operativa
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Elige cuántos productos deseas ofrecer desde el primer día y comienza a facturar las 24 horas.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {MODELOS.map((modelo) => {
              const isGreen = modelo.theme === "green";
              const headerGrad = isGreen
                ? "from-[#16792C] via-[#2EA314] to-[#53C406]"
                : "from-[#D46221] via-[#DF7D1D] to-[#E89D1A]";
              const accentText = isGreen ? "text-[#1E7E24]" : "text-[#D46221]";
              const iconBg = isGreen
                ? "bg-[#EFFBE8] text-[#1E7E24]"
                : "bg-amber-50 text-[#D46221]";
              const btnGrad = isGreen
                ? "from-[#1E7E24] to-[#53C406] shadow-[#3BB60D]/25"
                : "from-[#D46221] to-[#E89D1A] shadow-amber-600/25";

              return (
                <motion.article
                  key={modelo.id}
                  {...fadeUp}
                  className="rounded-[2rem] bg-white border border-slate-200/80 shadow-[0_20px_50px_-22px_rgba(4,24,48,0.14)] overflow-hidden flex flex-col"
                >
                  <div
                    className={`bg-gradient-to-r ${headerGrad} px-5 sm:px-8 py-5 sm:py-6 flex flex-wrap items-center justify-between gap-3 text-white`}
                  >
                    <div>
                      <p className="text-[11px] font-bold tracking-[0.24em] text-white/85 uppercase">
                        {modelo.eyebrow}
                      </p>
                      <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-none mt-1">
                        {modelo.title}
                      </h3>
                    </div>
                    <span className="px-3.5 sm:px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-xs font-bold tracking-wide text-white shrink-0">
                      {modelo.badge}
                    </span>
                  </div>

                  <div className="p-5 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-7 items-center flex-1">
                    <div className="sm:col-span-5 flex items-center justify-center bg-[#F7FCF5] rounded-2xl p-4 border border-slate-100">
                      <img
                        src={modelo.image}
                        alt={`${modelo.eyebrow} ${modelo.title}`}
                        loading="lazy"
                        decoding="async"
                        className="w-full max-w-[230px] h-auto object-contain drop-shadow-md"
                      />
                    </div>

                    <div className="sm:col-span-7">
                      <p
                        className={`text-[11px] font-extrabold tracking-[0.2em] uppercase mb-5 ${accentText}`}
                      >
                        Características distintivas
                      </p>
                      <ul className="space-y-4">
                        {modelo.features.map((feat) => {
                          const Icon = feat.icon;
                          return (
                            <li key={feat.title} className="flex items-start gap-3.5">
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#041830] leading-snug">
                                  {feat.title}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {feat.subtitle}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  <div className="px-5 sm:px-8 py-5 sm:py-6 bg-[#FAFDFE] border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-extrabold tracking-[0.2em] text-slate-400 uppercase">
                        Inversión desde
                      </p>
                      <p className="text-2xl sm:text-3xl font-extrabold text-[#041830] tracking-tight">
                        {modelo.price}{" "}
                        <span className="text-sm font-bold text-slate-500">MXN</span>
                      </p>
                    </div>
                    <Link
                      to="/configurar-maquina/Vending-Limpieza"
                      className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r ${btnGrad} text-white text-xs font-extrabold uppercase tracking-[0.14em] shadow-md hover:brightness-105 transition`}
                    >
                      Seleccionar modelo
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Barra inferior: Incluido en ambos modelos */}
          <motion.div
            {...fadeUp}
            className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm"
          >
            <p className="text-center text-xs font-extrabold tracking-[0.24em] text-[#1E7E24] uppercase mb-6">
              Incluido en ambos modelos
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
              {INCLUIDO_AMBOS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex flex-col items-center text-center gap-2.5 last:col-span-2 sm:last:col-span-1"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#041830] leading-tight">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          3. TECNOLOGÍA DARMAX CLEAN + PRODUCTOS SUGERIDOS
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#1E7E24] uppercase mb-3">
              Tecnología Darmax Clean
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Componentes de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent">
                grado industrial
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Materiales resistentes a químicos de limpieza y electrónica precisa para despachar litro exacto día y noche.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {INGENIERIA_BLOQUES.map((bloque) => {
              const Icon = bloque.icon;
              return (
                <motion.div
                  key={bloque.title}
                  {...fadeUp}
                  className="rounded-[2rem] bg-[#F6FAFC] border border-slate-200/80 p-6 sm:p-8"
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#16792C] to-[#53C406] text-white flex items-center justify-center shrink-0 shadow-md">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#1E7E24] uppercase">
                        {bloque.eyebrow}
                      </p>
                      <h3 className="text-2xl font-extrabold text-[#041830] tracking-tight">
                        {bloque.title}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {bloque.items.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-2xl bg-white border border-slate-200/75 p-4 sm:p-5 flex items-start gap-3.5"
                      >
                        <div className="w-7 h-7 rounded-full bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm sm:text-base font-bold text-[#041830]">
                            {item.title}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Tira de productos sugeridos */}
          <motion.div
            {...fadeUp}
            className="rounded-3xl bg-[#F4FBF1] border border-[#53c406]/25 p-6 sm:p-8 text-center"
          >
            <p className="text-xs font-extrabold tracking-[0.24em] text-[#1E7E24] uppercase mb-2">
              Portafolio configurable
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#041830] mb-5">
              Productos a granel que puedes vender
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {PRODUCTOS_SUGERIDOS.map((prod) => (
                <span
                  key={prod}
                  className="px-4 py-2 rounded-full bg-white border border-[#53c406]/25 text-xs sm:text-sm font-bold text-[#041830] shadow-sm"
                >
                  {prod}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          4. EMPRENDIMIENTO + DARMAX FAMILY
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-14"
          >
            <div className="lg:col-span-5 relative flex items-end justify-center">
              <div className="relative w-full max-w-[400px] pt-6">
                <div className="absolute inset-x-4 bottom-0 h-[78%] rounded-[2.5rem] bg-gradient-to-br from-[#135F26] via-[#2C9F16] to-[#63D20E] shadow-xl shadow-[#1E7E24]/20" />
                <img
                  src="/img/atlantis/monedas-mxn.webp"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="absolute right-0 sm:-right-6 bottom-3 w-24 sm:w-36 h-auto object-contain z-20 drop-shadow-lg pointer-events-none"
                />
                <img
                  src="/img/atlantis/emprendedora.webp"
                  alt="Emprendedora Darmax Clean"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[86%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.24em] text-[#1E7E24] uppercase mb-3">
                Sostenible y rentable
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#041830] leading-[1.24] mb-5">
                Lidera la venta de limpieza a granel con un{" "}
                <span className="inline-block pb-1.5 bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent">
                  negocio automático
                </span>
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-4">
                Los productos de limpieza del hogar son de primera necesidad y recompra constante. Con Darmax Clean ofreces precios accesibles, sin envases desechables y con disponibilidad 24/7.
              </p>
              <p className="text-base text-slate-600 leading-relaxed mb-6">
                Puedes instalarla como emprendimiento independiente en un espacio compacto o sumarla a tu purificadora de agua para duplicar el valor de tu local.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {PILARES_EMPRENDIMIENTO.map((pilar) => {
                  const Icon = pilar.icon;
                  return (
                    <div
                      key={pilar.title}
                      className="rounded-2xl bg-white border border-slate-200/75 p-5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-extrabold text-[#041830] mb-1">
                        {pilar.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {pilar.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Darmax Family */}
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
          >
            <div className="lg:col-span-6 rounded-[2rem] bg-gradient-to-br from-[#0B2D16] via-[#17682A] to-[#47B80B] text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl shadow-[#0B2D16]/15">
              <div>
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-extrabold tracking-[0.2em] uppercase mb-5">
                  Comunidad exclusiva para clientes
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                  Sé parte de Darmax Family
                </h3>
                <p className="text-base text-white/90 leading-relaxed">
                  Al entregar tu máquina activamos tu acceso a videos prácticos para que calibres precios, recargues insumos y mantengas tu vending siempre al 100%.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-white/20 flex items-center gap-3 text-sm font-semibold text-[#D9F99D]">
                <PlayCircle className="w-5 h-5 shrink-0" />
                Biblioteca de capacitación disponible 24/7 para clientes Darmax
              </div>
            </div>

            <div className="lg:col-span-6 rounded-[2rem] bg-white border border-slate-200/80 p-8 sm:p-10 flex flex-col justify-center">
              <p className="text-sm font-extrabold text-[#041830] mb-6">
                Podrás tener acceso a videos exclusivos sobre:
              </p>
              <ol className="space-y-4">
                {VIDEOS_DARMAX_FAMILY.map((tema, idx) => (
                  <li
                    key={tema}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#F6FAFC] border border-slate-200/70"
                  >
                    <span className="w-9 h-9 rounded-full bg-gradient-to-r from-[#16792C] to-[#53C406] text-white text-sm font-extrabold flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#041830]">
                      {tema}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          5. EXTRAS — COMPLETA TU ESTACIÓN CLEAN
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#1E7E24] uppercase mb-3">
              Personalización
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-3">
              Completa tu{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent">
                estación Clean
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Complementos que impulsan tu apertura y protegen tu equipo durante todo el año.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {EXTRAS.map((extra) => {
              const Icon = extra.icon;
              if (extra.featured) {
                return (
                  <motion.div
                    key={extra.title}
                    {...fadeUp}
                    className="rounded-[1.75rem] bg-gradient-to-br from-[#0B2D16] via-[#17682A] to-[#47B80B] text-white p-7 shadow-xl shadow-[#16792C]/20 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold tracking-[0.16em] uppercase">
                          Recomendado
                        </span>
                      </div>
                      <h3 className="text-xl font-extrabold mb-2">{extra.title}</h3>
                      <p className="text-sm text-white/85 leading-relaxed mb-6">
                        {extra.description}
                      </p>
                    </div>
                    <p className="text-2xl font-extrabold tracking-tight pt-4 border-t border-white/20">
                      {extra.price}
                    </p>
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={extra.title}
                  {...fadeUp}
                  className="rounded-[1.75rem] bg-white border border-slate-200/85 p-7 shadow-sm hover:border-[#53c406]/50 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#041830] mb-2">
                      {extra.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {extra.description}
                    </p>
                  </div>
                  <p className="text-2xl font-extrabold text-[#1E7E24] tracking-tight pt-4 border-t border-slate-100">
                    {extra.price}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            {...fadeUp}
            className="rounded-2xl bg-amber-50/90 border border-amber-200 px-6 py-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950"
          >
            <Info className="w-5 h-5 text-[#D46221] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-extrabold">Nota importante:</strong> El paquete incluye bidones iniciales para producto, pero no incluye racks metálicos, obra civil (muro), envases para el cliente final ni fletes o viáticos fuera de la zona metropolitana.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          6. RESPALDO DE PRINCIPIO A FIN
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#1E7E24] uppercase mb-3">
              Tu inversión en buenas manos
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22]">
              Respaldo de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#16792C] to-[#53C406] bg-clip-text text-transparent">
                principio a fin
              </span>
            </h2>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10"
          >
            <div className="lg:col-span-7 rounded-[2rem] bg-gradient-to-br from-[#0B2D16] via-[#17682A] to-[#47B80B] text-white p-8 sm:p-10 shadow-xl shadow-[#0B2D16]/15">
              <p className="text-base sm:text-lg text-white/95 leading-relaxed mb-5">
                Tu vending Darmax Clean es instalada y calibrada por técnicos especialistas que revisan cada línea de despacho, monedero y sensores para garantizar exactitud por litro.
              </p>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-6">
                Al finalizar, firmamos contigo una carta de satisfacción comprobando operación limpia, sin goteos y lista para vender las 24 horas.
              </p>
              <p className="text-sm text-[#D9F99D] leading-relaxed pt-5 border-t border-white/20">
                Te capacitamos en sitio para ajustar precios, rellenar bidones y llevar el control diario de ingresos con total facilidad.
              </p>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[360px]">
                <div className="absolute inset-x-4 bottom-0 h-[72%] rounded-[2rem] bg-gradient-to-tr from-[#E9F8E3] to-white border border-[#53c406]/25" />
                <img
                  src="/img/atlantis/instalador-darmax.webp"
                  alt="Instalador especialista Darmax"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[88%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="rounded-2xl sm:rounded-full bg-gradient-to-r from-[#0B2D16] via-[#17682A] to-[#47B80B] text-white px-6 sm:px-10 py-5 text-center shadow-lg mb-10"
          >
            <p className="text-sm sm:text-lg font-extrabold tracking-tight">
              Nuestro respaldo = Garantías reales que aseguran tu emprendimiento
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RESPALDO_PASOS.map((paso) => (
              <motion.div
                key={paso.number}
                {...fadeUp}
                className="rounded-3xl bg-white border border-slate-200/80 p-7 shadow-sm"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EFFBE8] text-[#1E7E24] text-sm font-extrabold mb-4">
                  {paso.number}
                </span>
                <h3 className="text-lg font-extrabold text-[#041830] mb-2">
                  {paso.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {paso.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          7. TÉRMINOS Y REQUERIMIENTOS
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-14">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#1E7E24] uppercase mb-3">
                Prepara tu inversión
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.2] mb-5">
                Términos y requerimientos
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Todo lo que necesitas para instalar tu vending de limpieza. Te acompañamos desde la preparación del nicho hasta la calibración final.
              </p>
              <div className="flex items-center gap-3 pt-6 border-t border-slate-200 text-xs font-extrabold tracking-[0.22em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#53C406]" />
                Darmax Clean • 5 y 8 Productos
              </div>
            </motion.div>

            <motion.div {...fadeUp} className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.22em] text-[#1E7E24] uppercase mb-4">
                Requisitos de instalación
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {REQUISITOS.map((req) => {
                  const Icon = req.icon;
                  return (
                    <div
                      key={req.number}
                      className="rounded-3xl bg-gradient-to-br from-[#0B2D16] via-[#17682A] to-[#47B80B] text-white p-6 sm:p-7 shadow-lg shadow-[#16792C]/15"
                    >
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#D9F99D] uppercase">
                          {req.number} · {req.label}
                        </span>
                        <Icon className="w-5 h-5 text-white/80 shrink-0" />
                      </div>
                      <p className="text-3xl font-extrabold tracking-tight mb-2">
                        {req.value}
                      </p>
                      <p className="text-sm text-white/85 leading-relaxed">
                        {req.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          <motion.div
            {...fadeUp}
            className="border-t border-slate-200 pt-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:divide-x divide-slate-200"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-[#1E7E24] uppercase mb-1">
                  Forma de pago
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#041830] mb-1">
                  50% anticipo · 50% contra entrega
                </p>
                <p className="text-sm text-slate-500">
                  Esquema de pago de tu inversión.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 md:pl-8">
              <div className="w-12 h-12 rounded-2xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-[#1E7E24] uppercase mb-1">
                  Tiempo de entrega
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#041830] mb-1">
                  15 a 20 días naturales
                </p>
                <p className="text-sm text-slate-500">
                  Plazo de entrega del equipo.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          8. PREGUNTAS FRECUENTES + ¡SOMOS FABRICANTES! + CTA FINAL
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#1E7E24] uppercase mb-3">
                Estamos para ayudarte
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-tight mb-4">
                Preguntas frecuentes
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Resolvemos las dudas más comunes sobre nuestras máquinas vending de productos de limpieza.
              </p>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-start gap-3.5 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#EFFBE8] text-[#1E7E24] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#041830]">
                    ¿Tienes alguna otra duda?
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Estamos para asesorarte personalmente.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div {...fadeUp} className="lg:col-span-7">
              <div className="space-y-3 mb-6">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={faq.number}
                      className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden transition hover:border-[#53c406]/50"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-xs sm:text-sm font-extrabold text-[#1E7E24] tracking-wider shrink-0">
                            {faq.number}
                          </span>
                          <span className="text-sm sm:text-base font-bold text-[#041830]">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-[#1E7E24] shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 sm:px-6 pb-5 pt-1 pl-11 sm:pl-14 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                              {faq.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#EFFBE8] border border-[#53c406]/25 px-5 py-4 text-xs sm:text-sm text-[#041830]">
                <GraduationCap className="w-5 h-5 text-[#1E7E24] shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">
                  Al concluir la instalación recibirás capacitación completa para operar, calibrar y administrar tu máquina Clean desde el primer día.
                </p>
              </div>
            </motion.div>
          </div>

          {/* ¡Somos fabricantes! */}
          <motion.div
            {...fadeUp}
            className="max-w-3xl mx-auto text-center mb-16 px-2"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#53c406]/30 text-xs font-extrabold tracking-[0.2em] text-[#1E7E24] uppercase mb-4">
              <BadgeCheck className="w-4 h-4" />
              Garantía directa
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#041830] tracking-tight mb-4">
              ¡Somos fabricantes!
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Contamos con garantía directa e inmediata de fabricación en todos nuestros equipos, a excepción de fallas por variaciones eléctricas; por ello es fundamental contar con línea eléctrica independiente, tierra física y regulador de voltaje.
            </p>
          </motion.div>

          {/* CTA Final */}
          <motion.div
            {...fadeUp}
            className="rounded-[2.25rem] bg-gradient-to-br from-[#0B2D16] via-[#17682A] to-[#47B80B] p-6 sm:p-10 lg:p-14 shadow-[0_28px_70px_-20px_rgba(11,45,22,0.35)]"
          >
            <div className="max-w-3xl mx-auto rounded-[1.75rem] bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-10 text-white">
              <div className="text-center mb-8">
                <p className="text-xs font-extrabold tracking-[0.24em] text-[#D9F99D] uppercase mb-2">
                  Da el primer paso hoy
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                  Inicia tu negocio ecológico 24/7.
                </h2>
              </div>

              <form onSubmit={handleAdvisorSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="clean-nombre"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="clean-nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => {
                        setNombre(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="Ej. Roberto Silva"
                      className="w-full rounded-2xl bg-white/95 text-[#041830] placeholder:text-slate-400 px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D9F99D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="clean-paquete"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre del paquete
                    </label>
                    <select
                      id="clean-paquete"
                      value={paquete}
                      onChange={(e) => setPaquete(e.target.value)}
                      className="w-full rounded-2xl bg-white/95 text-[#041830] px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D9F99D]"
                    >
                      {PAQUETES_OPCIONES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-amber-200">{formError}</p>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full bg-[#041830] hover:bg-[#07264B] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] shadow-xl transition"
                  >
                    Habla con un asesor
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <Link
                    to="/configurar-maquina/Vending-Limpieza"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#E9FCC5] hover:text-white transition"
                  >
                    O configura tu vending paso a paso
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
