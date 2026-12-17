import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import SEO from "../components/SEO";
import { useConfiguradorModelImages } from "../hooks/useConfiguradorModelImages";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Crown,
  Droplets,
  FileCheck2,
  Gauge,
  GraduationCap,
  Info,
  Layers,
  MapPin,
  MessageCircle,
  Monitor,
  PlayCircle,
  PlugZap,
  Ruler,
  Shield,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  UserCheck,
  Users,
  Volume2,
  Wrench,
  Clock,
  CreditCard,
  Coins,
  SquareStack,
} from "lucide-react";

const WHATSAPP_NUMBER = "525519655369";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: "easeOut" },
};

/* --- Data: Modelos Atlantis 300 --- */
const MODELOS = [
  {
    id: "touch",
    eyebrow: "ATLANTIS 300",
    title: "Touch",
    badge: "Interfaz digital",
    theme: "teal",
    price: "$64,950",
    imageKey: "atlantisTouchMax",
    features: [
      {
        icon: Monitor,
        title: 'Pantalla touch de 8"',
        subtitle: "Con animaciones",
      },
      {
        icon: Cpu,
        title: "Autodiagnóstico de fallas",
        subtitle: "Registro de ventas sin Wi-Fi",
      },
      {
        icon: Sparkles,
        title: "Puerta en forma de garrafón",
        subtitle: "Acero inoxidable con luz LED",
      },
      {
        icon: Layers,
        title: "Dispensador de tapas",
        subtitle: "Con luz LED",
      },
    ],
  },
  {
    id: "tradicional",
    eyebrow: "ATLANTIS 300",
    title: "Tradicional",
    badge: "Control por botones",
    theme: "amber",
    price: "$54,950",
    imageKey: "atlantisTradicionalMax",
    features: [
      {
        icon: Gauge,
        title: "Botones",
        subtitle: "En acero inoxidable",
      },
      {
        icon: Monitor,
        title: 'Pantalla LED de 5"',
        subtitle: "A color",
      },
      {
        icon: Shield,
        title: "Marco de puerta",
        subtitle: "En acero inoxidable",
      },
      {
        icon: Layers,
        title: "Dispensador de tapas",
        subtitle: "En acero inoxidable",
      },
    ],
  },
];

const INCLUIDO_AMBOS = [
  {
    icon: Volume2,
    title: "Bocina",
    subtitle: "Indicaciones de llenado",
  },
  {
    icon: Coins,
    title: "Monedero",
    subtitle: "Antirrobo",
  },
  {
    icon: Sparkles,
    title: "Logotipo 3D",
    subtitle: "Acrílico con luz LED",
  },
  {
    icon: SquareStack,
    title: "Base para garrafones de 10 L",
    subtitle: "En acero inoxidable",
  },
  {
    icon: ShieldCheck,
    title: "Pantalla antirrobo",
    subtitle: "Diferentes pulgadas",
  },
];

const TARJETA_BENEFICIOS = [
  "Contador de ingresos",
  "Contador de garrafones",
  "Diagnóstico de fallas sin necesidad de Wi-Fi",
];

const BENEFICIOS_GAMAS = [
  {
    icon: Sparkles,
    title: "Visibilidad de marca",
    subtitle: "Rápida y efectiva.",
  },
  {
    icon: Gauge,
    title: "Rendimiento",
    subtitle: "Máxima eficiencia.",
  },
  {
    icon: TrendingUp,
    title: "Recuperación rápida",
    subtitle: "Tu inversión, más cerca.",
  },
];

const ESTADOS_OSMOSIS = [
  "Aguascalientes",
  "Baja California",
  "Baja California Sur",
  "Chihuahua",
  "Coahuila",
  "Durango",
  "Guanajuato",
  "Nuevo León",
  "Querétaro",
  "Quintana Roo",
  "San Luis Potosí",
  "Sonora",
  "Tamaulipas",
  "Yucatán",
  "Zacatecas",
];

const PILARES_EMPRENDIMIENTO = [
  {
    icon: Award,
    title: "Respaldo de marca",
    description: "Una base sólida e identidad que te impulsa.",
  },
  {
    icon: UserCheck,
    title: "Asesoría personalizada",
    description: "Te acompañamos en cada paso de tu inversión.",
  },
  {
    icon: MapPin,
    title: "Ubicación estratégica",
    description: "Te ayudamos a elegir tu local ideal para asegurar tu éxito.",
  },
];

const VIDEOS_DARMAX_FAMILY = [
  "¿Cómo hacer tus primeros mantenimientos?",
  "¿Cómo funcionan los equipos correctamente?",
  "¿Cómo realizar mantenimientos preventivos?",
  "¿Cómo identificar la calidad de tu agua?",
];

const EXTRAS = [
  {
    title: "Agua Alcalina",
    price: "$12,000 MXN",
    description:
      "Amplía tu oferta con una opción de mayor margen orientada a clientes que buscan salud y bienestar.",
    featured: true,
    icon: Droplets,
  },
  {
    title: "Seguro de vending (Anual)",
    price: "$4,950 MXN",
    description:
      "Protección anual para resguardar tu equipo y tu inversión ante imprevistos en el local.",
    featured: false,
    icon: ShieldCheck,
  },
  {
    title: "Aviso de funcionamiento",
    price: "$3,500 MXN",
    description:
      "Acompañamiento para cumplir en tiempo y forma con el registro sanitario de tu establecimiento.",
    featured: false,
    icon: FileCheck2,
  },
  {
    title: "Kit insumos anuales",
    price: "$3,900 MXN",
    description:
      "Paquete de consumibles esenciales para mantener la operación continua de tu purificadora.",
    featured: false,
    icon: Layers,
  },
  {
    title: "Tinaco 5,000 L (Translúcido)",
    price: "$10,500 MXN",
    description:
      "Mayor capacidad de almacenamiento para atender jornadas de alta demanda sin interrupciones.",
    featured: false,
    icon: Building2,
  },
  {
    title: "Mantenimiento anual",
    price: "$8,500 MXN",
    description:
      "Servicio preventivo especializado para conservar la pureza del agua y alargar la vida útil del equipo.",
    featured: false,
    icon: Wrench,
  },
];

const RESPALDO_PASOS = [
  {
    number: "01",
    title: "Instalación profesional",
    description:
      "Montaje limpio, calibración precisa y verificación completa del equipo en tu local.",
  },
  {
    number: "02",
    title: "Capacitación personalizada",
    description:
      "Prácticas paso a paso en sitio para operar, calibrar y dar mantenimiento con total seguridad.",
  },
  {
    number: "03",
    title: "Entrega con satisfacción",
    description:
      "Recorrido de pruebas contigo y carta de entrega confirmando operación óptima y libre de fugas.",
  },
];

const REQUISITOS = [
  {
    number: "01",
    label: "ESPACIO",
    value: "12 m²",
    description: "Área mínima sugerida para tu local.",
    icon: Store,
  },
  {
    number: "02",
    label: "MURO DE EMPOTRE",
    value: "80.5 × 80.5 cm",
    description: "Medidas para el nicho de instalación.",
    icon: Ruler,
  },
  {
    number: "03",
    label: "ELECTRICIDAD",
    value: "127 V",
    description: "Línea con tierra física y regulador.",
    icon: PlugZap,
  },
  {
    number: "04",
    label: "INSTALACIÓN HIDRÁULICA",
    value: '2"',
    description: "Toma de agua de red y drenaje de 2 pulgadas.",
    icon: Droplets,
  },
];

const FAQS = [
  {
    number: "01",
    question: "¿Cómo lavar el tinaco?",
    answer:
      "Durante la capacitación técnica te enseñamos el protocolo sanitario de vaciado, cepillado interno con solución desinfectante grado alimenticio y enjuague seguro para mantener siempre la inocuidad del agua.",
  },
  {
    number: "02",
    question: "¿Cómo cambiar los cartuchos?",
    answer:
      "Nuestro técnico te muestra cómo cerrar válvulas, liberar presión de los portafiltros, reemplazar los cartuchos pulidores y purgar el aire sin herramientas complejas.",
  },
  {
    number: "03",
    question: "¿Cómo realizar prueba de dureza?",
    answer:
      "Aprenderás a medir la dureza del agua con gotero reactivo para verificar la eficacia del suavizador y programar la regeneración con sal pellet en el momento exacto.",
  },
  {
    number: "04",
    question: "¿Cómo realizar prueba de pH y cloro?",
    answer:
      "Te entregamos y enseñamos a usar el kit colorimétrico para comprobar diariamente que el carbón activado elimine el cloro residual y que el pH se mantenga dentro del rango óptimo.",
  },
  {
    number: "05",
    question: "¿Cada cuándo tengo que realizar mantenimiento preventivo?",
    answer:
      "Te damos una bitácora clara: retrolavados periódicos según tu volumen de venta, cambio de cartuchos cada 2 a 3 meses y revisión general anual respaldada por Darmax Family.",
  },
];

const PAQUETES_OPCIONES = [
  "Atlantis 300 Touch ($64,950 MXN)",
  "Atlantis 300 Tradicional ($54,950 MXN)",
  "Atlantis 300 Touch + Ósmosis Inversa",
  "Atlantis 300 Tradicional + Ósmosis Inversa",
  "Asesoría para elegir mi configuración",
];

export default function VendingInfo() {
  const { pathname } = useLocation();
  const modelImages = useConfiguradorModelImages();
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
    const text = `Hola, soy ${cleanName}. Me interesa recibir asesoría sobre el modelo Atlantis (${paquete}).`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#041830] font-sans not-italic overflow-x-hidden selection:bg-[#16B2BD]/20 selection:text-[#041830]">
      <Helmet>
        <title>Modelo Atlantis 300 | Purificadora Automática Vending | Darmax</title>
        <meta
          name="description"
          content="Conoce el modelo Atlantis 300 de Darmax Agua en versión Touch y Tradicional. Genera ingresos 24/7 con tecnología propia, respaldo posventa e instalación profesional."
        />
      </Helmet>

      <SEO
        title="Modelo Atlantis 300 - Purificadora Automática de Agua | Darmax"
        description="Invierte en tu purificadora automática Atlantis 300 Touch o Tradicional. Tecnología propia Darmax Agua, capacitación personalizada y cobertura nacional."
      />

      {/* =========================================================
          1. HERO — MODELO ATLANTIS
         ========================================================= */}
      <section className="relative bg-white pt-24 sm:pt-24 lg:pt-20 pb-16 sm:pb-24">
        {/* Hero Banner ancho completo: 1) entra fachada, 2) se asoma esfera azul, 3) la luz revela MODELO Atlantis */}
        <div className="relative w-full overflow-hidden bg-white mb-12 sm:mb-16">
          {/* Fase 2: Única esfera azul degradada asomándose detrás del árbol izquierdo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.74, x: -38, y: 44 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={{
                duration: 1.05,
                delay: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute -left-[6%] top-[2%] sm:top-[3%] w-[52vw] max-w-[760px] aspect-square rounded-full"
              style={{
                background:
                  "linear-gradient(18deg, rgba(14, 134, 176, 0.78) 0%, rgba(23, 180, 186, 0.52) 48%, rgba(173, 232, 238, 0.22) 100%)",
              }}
            />
          </div>

          {/* Fase 3: Título más grande integrado en el claro superior, revelado letra a letra desde la luz de la esfera */}
          <div className="pointer-events-none absolute inset-x-0 top-[2%] sm:top-[3.5%] lg:top-[4.5%] z-20 flex flex-col items-center justify-center text-center px-4">
            {/* Destello transitorio de luz que cruza desde la esfera izquierda al revelar las letras */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, x: -90, scale: 0.85 }}
              animate={{ opacity: [0, 0.65, 0], x: [-90, 20, 110], scale: [0.85, 1.15, 1.25] }}
              transition={{ duration: 1.2, delay: 0.82, ease: "easeOut" }}
              className="absolute w-[44vw] max-w-[540px] h-24 sm:h-36 rounded-full bg-[radial-gradient(circle,rgba(30,192,197,0.45)_0%,rgba(255,255,255,0)_72%)] blur-2xl"
            />

            <motion.p
              initial={{ opacity: 0, x: -18, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.65, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative text-[clamp(0.58rem,1.45vw,1.15rem)] font-bold tracking-[0.4em] text-[#041830]/80 uppercase mb-0.5 sm:mb-1"
            >
              MODELO
            </motion.p>

            <h1
              aria-label="Atlantis"
              className="relative inline-flex items-baseline text-[clamp(2rem,8.8vw,7.75rem)] font-extrabold tracking-tight leading-[1.06] pb-1.5 drop-shadow-[0_2px_12px_rgba(255,255,255,0.7)]"
            >
              {Array.from("Atlantis").map((char, idx, arr) => (
                <motion.span
                  key={`${char}-${idx}`}
                  aria-hidden="true"
                  initial={{
                    opacity: 0,
                    x: -14,
                    y: 6,
                    filter: "blur(10px) brightness(1.65)",
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    filter: "blur(0px) brightness(1)",
                  }}
                  transition={{
                    duration: 0.62,
                    delay: 0.94 + idx * 0.065,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block pb-1"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #0B6A95 0%, #139BB5 52%, #1EC0C5 100%)",
                    backgroundSize: `${arr.length * 100}% 100%`,
                    backgroundPosition: `${(idx / (arr.length - 1)) * 100}% 0%`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {char}
                </motion.span>
              ))}
            </h1>
          </div>

          {/* Fase 1: Imagen completa de la fachada entra primero */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 1.015 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full"
          >
            <img
              src="/img/atlantis/fachada-atlantis.webp"
              alt="Fachada Purificadora de Agua Darmax con vending Atlantis 24/7"
              width={1447}
              height={1037}
              fetchPriority="high"
              decoding="async"
              className="w-full h-auto block select-none"
            />
          </motion.div>

          {/* Transición suave en el borde inferior hacia el fondo blanco */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-20 z-20 bg-gradient-to-t from-white via-white/55 to-transparent"
          />
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Bloque inferior Hero: Propuesta de valor + 2 métricas */}
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
          >
            {/* Columna izquierda */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#E07A22]" />
                <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#C86416] uppercase">
                  Esencial
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.24] text-[#041830] mb-4">
                ¿Por qué invertir en una{" "}
                <span className="block mt-1 pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                  Purificadora automática de agua?
                </span>
              </h2>

              <p className="text-base sm:text-lg text-slate-600 font-medium mb-8">
                Genera ingresos 24/7 los 365 días del año.
              </p>

              {/* 3 beneficios horizontales con divisores */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-slate-200 border-y border-slate-200/80 py-5 mb-8">
                <div className="flex items-center gap-3 sm:pr-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Sin necesidad de empleados.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:px-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Fácil operación.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:pl-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Local pequeño = Renta pequeña.
                  </p>
                </div>
              </div>

              {/* Botones CTA */}
              <div className="flex flex-col sm:flex-row gap-3.5 mb-7">
                <Link
                  to="/configurar-maquina/Vending"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-gradient-to-r from-[#0B6A95] to-[#19B5BE] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] shadow-lg shadow-[#139BB5]/25 hover:brightness-105 transition"
                >
                  Configurar mi Atlantis
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#modelos"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border-2 border-[#0B6A95]/30 text-[#041830] text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] hover:border-[#0B6A95] hover:bg-[#F4FAFC] transition"
                >
                  Comparar modelos
                </a>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#16B2BD]" />
                Más que agua, oportunidades
              </div>
            </div>

            {/* Columna derecha: 2 tarjetas de especificaciones clave */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:pt-6">
              <div className="rounded-3xl bg-[#F4FAFC] border border-[#16B2BD]/20 p-6 sm:p-7 flex flex-col justify-between">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent mb-3">
                  300
                </span>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Garrafones diarios
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Capacidad de producción del paquete base*
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-[#F4FAFC] border border-[#16B2BD]/20 p-6 sm:p-7 flex flex-col justify-between">
                <div className="mb-3">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#041830]">
                    304
                  </span>
                  <span className="ml-1.5 text-lg font-extrabold text-[#139BB5] uppercase">
                    INOX
                  </span>
                </div>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Acero grado alimenticio
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Fabricación con corte a láser
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          2. CONFIGURACIONES — DOS MODELOS, INFINITAS OPORTUNIDADES
         ========================================================= */}
      <section id="modelos" className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
              Configuraciones
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Dos modelos,{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                infinitas oportunidades
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Elige la tecnología que mejor se adapte a tu proyecto y comienza tu negocio.
            </p>
          </motion.div>

          {/* 2 Tarjetas de comparación */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {MODELOS.map((modelo) => {
              const isTeal = modelo.theme === "teal";
              const headerGrad = isTeal
                ? "from-[#0A6490] via-[#1290B0] to-[#1CB8C0]"
                : "from-[#D46221] via-[#DF7D1D] to-[#E89D1A]";
              const accentText = isTeal ? "text-[#0E83A8]" : "text-[#D46221]";
              const iconBg = isTeal
                ? "bg-[#EBF8FA] text-[#0E83A8]"
                : "bg-amber-50 text-[#D46221]";
              const btnGrad = isTeal
                ? "from-[#0B6A95] to-[#19B5BE] shadow-[#139BB5]/25"
                : "from-[#D46221] to-[#E89D1A] shadow-amber-600/25";

              return (
                <motion.article
                  key={modelo.id}
                  {...fadeUp}
                  className="rounded-[2rem] bg-white border border-slate-200/80 shadow-[0_20px_50px_-22px_rgba(4,24,48,0.14)] overflow-hidden flex flex-col"
                >
                  {/* Cabecera con gradiente */}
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

                  {/* Cuerpo: Imagen + Características distintivas */}
                  <div className="p-5 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-7 items-center flex-1">
                    <div className="sm:col-span-5 flex items-center justify-center bg-[#F8FBFD] rounded-2xl p-4 border border-slate-100">
                      <img
                        src={modelImages[modelo.imageKey]}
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

                  {/* Pie de tarjeta: Inversión + CTA */}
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
                      to="/configurar-maquina/Vending"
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
            <p className="text-center text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-6">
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
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center">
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
          3. TECNOLOGÍA DARMAX + DOS GAMAS, UN MISMO OBJETIVO
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Bloque superior: Tarjeta Darmax Agua */}
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
              Tecnología Darmax
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Garantizamos la mejor calidad{" "}
              <span className="inline-block pb-1 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                de fabricación desde
              </span>{" "}
              <span className="font-semibold text-[#041830]/85">el modelo inicial</span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Desde nuestro modelo inicial, integramos tecnología propia y fabricación de precisión para tu negocio.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-24"
          >
            {/* Izquierda: Tarjeta PCB */}
            <div className="lg:col-span-6">
              <div className="rounded-[2rem] bg-[#F4FAFC] border border-[#16B2BD]/20 p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <span className="text-[11px] font-extrabold tracking-[0.22em] text-[#041830]/75 uppercase">
                    Ingeniería Darmax
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#16B2BD]/25 text-[11px] font-bold tracking-[0.14em] text-[#0E83A8] uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16B2BD]" />
                    Tecnología propia
                  </span>
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 flex items-center justify-center mb-5">
                  <img
                    src="/img/atlantis/tarjeta-darmax.webp"
                    alt="Tarjeta electrónica propia Darmax Agua"
                    loading="lazy"
                    decoding="async"
                    className="w-full max-w-[420px] h-auto object-contain"
                  />
                </div>

                <p className="text-xs sm:text-sm font-medium text-slate-500 text-center">
                  Desarrollada y fabricada por Darmax Agua.
                </p>
              </div>
            </div>

            {/* Derecha: Descripción editorial */}
            <div className="lg:col-span-6">
              <p className="text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-2">
                Tecnología propia
              </p>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-[#041830] tracking-tight mb-4">
                Tarjeta Darmax Agua
              </h3>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                Te presentamos el cerebro de la máquina, desarrollado y fabricado por nosotros. Ofrece beneficios exclusivos como:
              </p>

              <ul className="space-y-4">
                {TARJETA_BENEFICIOS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#F6FAFC] border border-slate-200/70"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                    <span className="text-base font-bold text-[#041830]">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Bloque inferior: Dos gamas, un mismo objetivo */}
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-3 text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-3">
              <span className="w-6 h-[2px] bg-[#16B2BD]" />
              Dos gamas, un mismo objetivo
              <span className="w-6 h-[2px] bg-[#16B2BD]" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Elige tu gama,{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                impulsa tu negocio.
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Dos formas de emprender con Darmax. Encuentra la vending que mejor se adapta a tu ubicación y a tus objetivos.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {/* 01 / PREMIUM */}
            <motion.div
              {...fadeUp}
              className="rounded-[2rem] overflow-hidden border border-[#16B2BD]/25 shadow-[0_20px_50px_-20px_rgba(11,106,149,0.22)] grid grid-cols-1 sm:grid-cols-12 bg-white"
            >
              <div className="sm:col-span-5 bg-[#F4FAFC] p-6 flex flex-col items-center justify-center">
                <span className="self-start text-[11px] font-extrabold tracking-[0.22em] text-[#0E83A8] uppercase mb-3">
                  01 / Premium
                </span>
                <img
                  src={modelImages.atlantisTouchMax}
                  alt="Gama Premium Atlantis Touch"
                  loading="lazy"
                  decoding="async"
                  className="w-full max-w-[200px] h-auto object-contain"
                />
              </div>
              <div className="sm:col-span-7 bg-gradient-to-br from-[#084C75] via-[#0F83A8] to-[#1BB9C1] text-white p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] uppercase text-white/90 mb-3">
                    <Crown className="w-4 h-4" />
                    Visibilidad
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1">
                    Gama Premium
                  </h3>
                  <p className="text-sm font-semibold text-[#B9F4F7] mb-4">
                    Ideal para iniciar en grande
                  </p>
                  <p className="text-sm text-white/90 leading-relaxed mb-6">
                    Impulsa la visibilidad de tu marca y acelera la recuperación de tu inversión.
                  </p>
                </div>
                <div className="pt-4 border-t border-white/20 flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                  <CheckCircle2 className="w-4 h-4 text-[#A7F3F7] shrink-0" />
                  Mayor impacto visual = Más ventas
                </div>
              </div>
            </motion.div>

            {/* 02 / BASE */}
            <motion.div
              {...fadeUp}
              className="rounded-[2rem] overflow-hidden border border-slate-200 shadow-[0_20px_50px_-24px_rgba(4,24,48,0.12)] grid grid-cols-1 sm:grid-cols-12 bg-white"
            >
              <div className="sm:col-span-5 bg-[#F8FAFC] p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-slate-100">
                <span className="self-start text-[11px] font-extrabold tracking-[0.22em] text-slate-500 uppercase mb-3">
                  02 / Base
                </span>
                <img
                  src={modelImages.atlantisTradicionalMax}
                  alt="Gama Base Atlantis Tradicional"
                  loading="lazy"
                  decoding="async"
                  className="w-full max-w-[200px] h-auto object-contain"
                />
              </div>
              <div className="sm:col-span-7 bg-white text-[#041830] p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] uppercase text-[#0E83A8] mb-3">
                    <Shield className="w-4 h-4" />
                    Seguridad
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1">
                    Gama Base
                  </h3>
                  <p className="text-sm font-semibold text-[#0E83A8] mb-4">
                    Inicia con pasos seguros
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Ideal para llevar tu negocio a colonias de alta demanda y zonas con mayor riesgo de vandalismo e inseguridad.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#041830]">
                  <CheckCircle2 className="w-4 h-4 text-[#0E83A8] shrink-0" />
                  Enfoque en protección = Seguridad en ventas
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tira inferior: Beneficios de ambas gamas */}
          <motion.div
            {...fadeUp}
            className="rounded-3xl bg-[#F4FAFC] border border-[#16B2BD]/20 p-6 sm:p-8"
          >
            <p className="text-center text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-6">
              Beneficios de ambas gamas
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:divide-x divide-[#16B2BD]/20">
              {BENEFICIOS_GAMAS.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="flex items-center justify-start gap-4 sm:px-6 first:sm:pl-2"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white text-[#0E83A8] shadow-sm flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-[#041830]">{b.title}</p>
                      <p className="text-sm text-slate-600">{b.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          4. ¿DÓNDE SE RECOMIENDA ÓSMOSIS INVERSA?
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Encabezado 2 columnas */}
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-12"
          >
            <div className="lg:col-span-6 flex items-stretch gap-5">
              <div className="w-1.5 rounded-full bg-gradient-to-b from-[#0B6A95] to-[#1AB7C1] shrink-0" />
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#041830] leading-[1.24]">
                ¿Dónde se recomienda{" "}
                <span className="block mt-1 pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                  Ósmosis Inversa?
                </span>
              </h2>
            </div>
            <p className="lg:col-span-6 text-base text-slate-600 leading-relaxed">
              Con base en la calidad del agua, en estas zonas se recomienda integrar un sistema de purificación con ósmosis inversa para optimizar el proceso y la calidad final del agua.
            </p>
          </motion.div>

          {/* Mapa + 15 Estados destacados */}
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
          >
            {/* Mapa de México */}
            <div className="lg:col-span-7 rounded-[2rem] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-extrabold tracking-[0.22em] text-[#0E83A8] uppercase">
                  Cobertura nacional
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Mapa de referencia • México
                </span>
              </div>

              <div className="my-4 flex items-center justify-center">
                <img
                  src="/img/atlantis/mapa-mexico-osmosis.svg"
                  alt="Mapa de México indicando los 15 estados donde se recomienda ósmosis inversa"
                  loading="lazy"
                  decoding="async"
                  className="w-full max-w-[540px] h-auto"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs sm:text-sm font-medium text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-r from-[#0E7AA8] to-[#1AB7C1]" />
                  Recomendado sistema con ósmosis inversa
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#93A7C5]" />
                  Otras zonas
                </span>
              </div>
            </div>

            {/* Tarjeta de 15 estados */}
            <div className="lg:col-span-5 rounded-[2rem] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#041830] mb-1">
                  15 Estados destacados
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mb-6">
                  Recomendación orientativa por región.
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 mb-7">
                  {ESTADOS_OSMOSIS.map((estado) => (
                    <li
                      key={estado}
                      className="flex items-center gap-2.5 text-sm font-semibold text-[#041830]"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#16B2BD] shrink-0" />
                      {estado}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#EEF9FB] border border-[#16B2BD]/25 p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-[#0E83A8] flex items-center justify-center shrink-0 shadow-sm">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#041830] mb-1">
                    Elige el sistema adecuado para tu local.
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Un análisis de tu agua de alimentación permitirá determinar si necesitas ósmosis inversa.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Nota al pie */}
          <div className="mt-6 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-slate-500">
            <Info className="w-4 h-4 text-[#0E83A8] shrink-0 mt-0.5 sm:mt-0" />
            <p>
              Mapa orientativo. La recomendación puede variar según el municipio, la fuente de abastecimiento y la calidad del agua.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. EMPRENDIMIENTO — ¡ENCONTRAMOS LA FÓRMULA!
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-14"
          >
            {/* Izquierda: Composición visual Emprendedora + Monedas */}
            <div className="lg:col-span-5 relative flex items-end justify-center">
              <div className="relative w-full max-w-[400px] pt-6">
                {/* Fondo curvo cian inspirado en el PDF */}
                <div className="absolute inset-x-4 bottom-0 h-[78%] rounded-[2.5rem] bg-gradient-to-br from-[#0B6A95] via-[#139BB5] to-[#1FC0C5] shadow-xl shadow-[#139BB5]/20" />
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
                  alt="Emprendedora Darmax proyectando ingresos"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[86%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>

            {/* Derecha: Copy y fórmula */}
            <div className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-3">
                Tu próximo éxito se ve así
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#041830] leading-[1.24] mb-5">
                Ideal para iniciar tu dinastía y familiarizarte con tu{" "}
                <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                  emprendimiento
                </span>
              </h2>

              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] text-white text-sm font-extrabold shadow-md shadow-[#139BB5]/20 mb-5">
                <Sparkles className="w-4 h-4" />
                ¡Encontramos la fórmula!
              </div>

              <p className="text-base text-slate-600 leading-relaxed mb-4">
                Al adquirir tu purificadora automática tendrás un flujo constante de ingresos operando las 24 horas del día, respaldado por un asesor personalizado que te acompaña desde el inicio.
              </p>
              <p className="text-base text-slate-600 leading-relaxed mb-6">
                Antes de realizar tu compra, te apoyamos con un estudio de mercado para validar el potencial de tu zona y ayudarte a tomar una decisión segura.
              </p>

              <p className="text-xs sm:text-sm font-extrabold tracking-[0.18em] text-[#0E83A8] uppercase">
                Negocio de primera necesidad con alta demanda
              </p>
            </div>
          </motion.div>

          {/* 3 Pilares */}
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {PILARES_EMPRENDIMIENTO.map((pilar) => {
              const Icon = pilar.icon;
              return (
                <div
                  key={pilar.title}
                  className="rounded-3xl bg-[#F6FAFC] border border-slate-200/75 p-7"
                >
                  <div className="w-11 h-11 rounded-2xl bg-white text-[#0E83A8] shadow-sm flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#041830] mb-1.5">
                    {pilar.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pilar.description}
                  </p>
                </div>
              );
            })}
          </motion.div>

          {/* Nota de ubicación y render 3D */}
          <motion.div
            {...fadeUp}
            className="border-t border-slate-200 pt-8 text-center max-w-4xl mx-auto"
          >
            <p className="text-base text-slate-600 leading-relaxed mb-3">
              Recuerda que el factor de éxito más determinante en estos negocios es la ubicación. Por lo que una vez iniciado el proceso de compra, te proporcionaremos un render con el acomodo adecuado y máxima optimización para tu local ideal.
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#041830]">
              Una vez aprobado...{" "}
              <span className="bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                ¡Manos a la obra!
              </span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          6. ¿POR QUÉ COMPRAR CON NOSOTROS? — DARMAX FAMILY
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              ¿Por qué comprar{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                con nosotros?
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Sabemos lo importante que es emprender con certeza; es por ello que creamos nuestro sistema de acompañamiento uno a uno, donde un especialista te acompañará desde el primer contacto hasta la instalación y capacitación final de tu equipo.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10"
          >
            {/* Tarjeta oscura-cian Darmax Family */}
            <div className="lg:col-span-6 rounded-[2rem] bg-gradient-to-br from-[#041C37] via-[#0B5D89] to-[#17B1BC] text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl shadow-[#041C37]/15">
              <div>
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-extrabold tracking-[0.2em] uppercase mb-5">
                  Comunidad exclusiva para clientes
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                  Sé parte de Darmax Family
                </h3>
                <p className="text-base text-white/90 leading-relaxed">
                  Al concluir tu proyecto, activamos tu usuario para que tengas acceso a videos exclusivos y aprendas a operar y cuidar tu equipo con mayor confianza.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-white/20 flex items-center gap-3 text-sm font-semibold text-[#B9F4F7]">
                <PlayCircle className="w-5 h-5 shrink-0" />
                Biblioteca audiovisual disponible 24/7 para clientes Darmax
              </div>
            </div>

            {/* Lista numerada de videos exclusivos */}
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
                    <span className="w-9 h-9 rounded-full bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] text-white text-sm font-extrabold flex items-center justify-center shrink-0">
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

          {/* Darmax Tips */}
          <motion.div
            {...fadeUp}
            className="border-t border-slate-200 pt-7 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left"
          >
            <span className="px-4 py-1.5 rounded-full bg-[#EEF9FB] border border-[#16B2BD]/30 text-xs font-extrabold tracking-[0.16em] text-[#0E83A8] uppercase shrink-0">
              Darmax Tips
            </span>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              Acceso directo al respaldo posventa de la marca para resolver tus dudas sobre operación y mantenimiento.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          7. EXTRAS — PERSONALIZA Y SÉ DIFERENTE AL RESTO
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Bloque introductorio */}
          <motion.div
            {...fadeUp}
            className="max-w-3xl mx-auto text-center mb-16 pb-12 border-b border-slate-200/80"
          >
            <p className="text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-3">
              Configuración inteligente
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#041830] tracking-tight mb-5">
              Configura tu vending adecuadamente
            </h2>
            <div className="space-y-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              <p>
                Cada colonia y cada local tienen necesidades distintas. Agregar los complementos adecuados te permite diferenciarte de la competencia desde el primer día.
              </p>
              <p>
                Antes de definir tu paquete, te recomendamos verificar las dimensiones de acceso de tu local y el espacio disponible para tinacos de almacenamiento.
              </p>
              <p>
                Nuestro equipo revisa contigo cada extra para que inviertas únicamente en lo que aporta mayor valor a tu proyecto.
              </p>
            </div>
          </motion.div>

          {/* Título de grid */}
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-3">
              Personaliza y sé{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                diferente al resto
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Complementos que te permiten ampliar tu oferta, proteger tu inversión y adaptar tu producción a tu negocio.
            </p>
          </motion.div>

          {/* Grid 3x2 de Extras */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {EXTRAS.map((extra) => {
              const Icon = extra.icon;
              if (extra.featured) {
                return (
                  <motion.div
                    key={extra.title}
                    {...fadeUp}
                    className="rounded-[1.75rem] bg-gradient-to-br from-[#052341] via-[#0B6592] to-[#18B4BE] text-white p-7 sm:p-8 shadow-xl shadow-[#0B6592]/20 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold tracking-[0.18em] uppercase">
                          Más elegido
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
                  className="rounded-[1.75rem] bg-white border border-slate-200/85 p-7 sm:p-8 shadow-sm hover:border-[#16B2BD]/50 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#041830] mb-2">
                      {extra.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {extra.description}
                    </p>
                  </div>
                  <p className="text-2xl font-extrabold text-[#0E83A8] tracking-tight pt-4 border-t border-slate-100">
                    {extra.price}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Nota importante en ámbar */}
          <motion.div
            {...fadeUp}
            className="rounded-2xl bg-amber-50/90 border border-amber-200 px-6 py-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950"
          >
            <Info className="w-5 h-5 text-[#D46221] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-extrabold">Nota importante:</strong> El precio no incluye obra civil (muro), adecuaciones hidráulicas ni eléctricas del local, ni fletes o viáticos fuera de la zona metropolitana.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          8. RESPALDO DE PRINCIPIO A FIN
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
              Tu inversión en buenas manos
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22]">
              Respaldo de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                principio a fin
              </span>
            </h2>
          </motion.div>

          {/* Bloque principal: tarjeta gradiente + instalador */}
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10"
          >
            <div className="lg:col-span-7 rounded-[2rem] bg-gradient-to-br from-[#041C37] via-[#0B628E] to-[#18B3BD] text-white p-8 sm:p-10 shadow-xl shadow-[#041C37]/15">
              <p className="text-base sm:text-lg text-white/95 leading-relaxed mb-5">
                Tu proyecto es instalado por un técnico especialista de Darmax Agua que revisa cada conexión, calibra tu sistema y te guía personalmente durante la puesta en marcha.
              </p>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-6">
                Al finalizar, firmamos contigo una carta de satisfacción donde verificamos que tu purificadora opere correctamente, libre de fugas y lista para generar ingresos desde el primer día.
              </p>
              <p className="text-sm text-[#C3F5F8] leading-relaxed pt-5 border-t border-white/20">
                Además, podrás registrar tus comentarios de evaluación y realizar ejercicios prácticos en sitio para que domines cada función con total confianza.
              </p>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[360px]">
                <div className="absolute inset-x-4 bottom-0 h-[72%] rounded-[2rem] bg-gradient-to-tr from-[#E3F5F8] to-white border border-[#16B2BD]/20" />
                <img
                  src="/img/atlantis/instalador-darmax.webp"
                  alt="Instalador especialista de Darmax Agua con bitácora de entrega"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[88%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>
          </motion.div>

          {/* Banner horizontal de garantías */}
          <motion.div
            {...fadeUp}
            className="rounded-2xl sm:rounded-full bg-gradient-to-r from-[#041830] via-[#0B5F8B] to-[#17B2BC] text-white px-6 sm:px-10 py-5 text-center shadow-lg mb-10"
          >
            <p className="text-sm sm:text-lg font-extrabold tracking-tight">
              Nuestro respaldo = Garantías reales que aseguran tu emprendimiento
            </p>
          </motion.div>

          {/* 3 tarjetas numeradas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {RESPALDO_PASOS.map((paso) => (
              <motion.div
                key={paso.number}
                {...fadeUp}
                className="rounded-3xl bg-white border border-slate-200/80 p-7 shadow-sm"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] text-sm font-extrabold mb-4">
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

          <div className="text-center">
            <p className="text-base font-bold text-[#041830]">
              Tu tranquilidad también es parte de nuestra entrega.
            </p>
            <p className="text-sm font-semibold text-[#0E83A8] mt-1">
              El respaldo de ser parte de Darmax.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          9. TÉRMINOS Y REQUERIMIENTOS
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-14">
            {/* Izquierda: Editorial */}
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
                Prepara tu inversión
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-tight mb-5">
                Términos y requerimientos
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Todo lo que necesitas para poner en marcha tu negocio. Te acompañamos desde la preparación de tu local hasta la instalación y capacitación técnica.
              </p>
              <div className="flex items-center gap-3 pt-6 border-t border-slate-200 text-xs font-extrabold tracking-[0.22em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#16B2BD]" />
                Atlantis 300 • Darmax Agua
              </div>
            </motion.div>

            {/* Derecha: 4 tarjetas 2x2 gradiente */}
            <motion.div {...fadeUp} className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.22em] text-[#0E83A8] uppercase mb-4">
                Requisitos de instalación
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {REQUISITOS.map((req) => {
                  const Icon = req.icon;
                  return (
                    <div
                      key={req.number}
                      className="rounded-3xl bg-gradient-to-br from-[#052341] via-[#0B628F] to-[#17B2BC] text-white p-6 sm:p-7 shadow-lg shadow-[#0B628F]/15"
                    >
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#B9F4F7] uppercase">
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

          {/* Condiciones comerciales: Forma de pago + Tiempo de entrega */}
          <motion.div
            {...fadeUp}
            className="border-t border-slate-200 pt-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:divide-x divide-slate-200"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-[#0E83A8] uppercase mb-1">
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
              <div className="w-12 h-12 rounded-2xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-[#0E83A8] uppercase mb-1">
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
          10. PREGUNTAS FRECUENTES + ¡SOMOS FABRICANTES! + CTA FINAL
         ========================================================= */}
      <section className="py-20 sm:py-24 bg-[#F6FAFC] border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Preguntas frecuentes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
                Estamos para ayudarte
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-tight mb-4">
                Preguntas frecuentes
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Te compartimos algunas dudas y puntos impartidos en capacitación.
              </p>

              <div className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-start gap-3.5 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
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
                      className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden transition hover:border-[#16B2BD]/50"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-xs sm:text-sm font-extrabold text-[#0E83A8] tracking-wider shrink-0">
                            {faq.number}
                          </span>
                          <span className="text-sm sm:text-base font-bold text-[#041830]">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-[#0E83A8] shrink-0 transition-transform duration-200 ${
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

              <div className="flex items-start gap-3 rounded-2xl bg-[#EEF9FB] border border-[#16B2BD]/25 px-5 py-4 text-xs sm:text-sm text-[#041830]">
                <GraduationCap className="w-5 h-5 text-[#0E83A8] shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">
                  No te preocupes, estas dudas se despejarán al final de la instalación con una capacitación completa y personalizada.
                </p>
              </div>
            </motion.div>
          </div>

          {/* ¡Somos fabricantes! */}
          <motion.div
            {...fadeUp}
            className="max-w-3xl mx-auto text-center mb-16 px-2"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#16B2BD]/30 text-xs font-extrabold tracking-[0.2em] text-[#0E83A8] uppercase mb-4">
              <BadgeCheck className="w-4 h-4" />
              Garantía directa
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#041830] tracking-tight mb-4">
              ¡Somos fabricantes!
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Contamos con garantía directa e inmediata de fabricación en todos nuestros equipos, a excepción de fallas por variaciones eléctricas; por ello es fundamental preparar tu línea eléctrica independiente con tierra física y regulador de voltaje.
            </p>
          </motion.div>

          {/* CTA Final: Inicia tu libertad financiera. */}
          <motion.div
            {...fadeUp}
            className="rounded-[2.25rem] bg-gradient-to-br from-[#041830] via-[#0B5A87] to-[#18B4BE] p-6 sm:p-10 lg:p-14 shadow-[0_28px_70px_-20px_rgba(4,24,48,0.35)]"
          >
            <div className="max-w-3xl mx-auto rounded-[1.75rem] bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-10 text-white">
              <div className="text-center mb-8">
                <p className="text-xs font-extrabold tracking-[0.24em] text-[#B9F4F7] uppercase mb-2">
                  Da el primer paso hoy
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                  Inicia tu libertad financiera.
                </h2>
              </div>

              <form onSubmit={handleAdvisorSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="atlantis-nombre"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="atlantis-nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => {
                        setNombre(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="Ej. Carlos Mendoza"
                      className="w-full rounded-2xl bg-white/95 text-[#041830] placeholder:text-slate-400 px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#7BE7EE]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="atlantis-paquete"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre del paquete
                    </label>
                    <select
                      id="atlantis-paquete"
                      value={paquete}
                      onChange={(e) => setPaquete(e.target.value)}
                      className="w-full rounded-2xl bg-white/95 text-[#041830] px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#7BE7EE]"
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
                    to="/configurar-maquina/Vending"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#CCF6F9] hover:text-white transition"
                  >
                    O configura tu Atlantis paso a paso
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
