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
  Beaker,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Droplets,
  FileCheck2,
  Filter,
  Gauge,
  GraduationCap,
  Info,
  Layers,
  MapPin,
  MessageCircle,
  PlayCircle,
  PlugZap,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  Waves,
  Wrench,
} from "lucide-react";

const WHATSAPP_NUMBER = "525519655369";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: "easeOut" },
};

/* --- Data: Modelos Purificadora de Mostrador --- */
const MODELOS = [
  {
    id: "mostrador-osmosis-inversa",
    eyebrow: "PLANTA DE MOSTRADOR",
    title: "Ósmosis Inversa",
    badge: "Pureza embotelladora",
    theme: "teal",
    price: "$80,950",
    imageKey: "mostradorOsmosis",
    features: [
      {
        icon: Gauge,
        title: "Capacidad ~800 garrafones/día",
        subtitle: "Producción de alto rendimiento",
      },
      {
        icon: Droplets,
        title: "Ósmosis inversa industrial",
        subtitle: "Eliminación de 99% de sales y sarro",
      },
      {
        icon: Waves,
        title: "Bomba multietapas de alta presión",
        subtitle: "Flujo continuo y filtración extra fina",
      },
      {
        icon: ShieldCheck,
        title: "Calidad de agua premium",
        subtitle: "Ideal para zonas de agua dura o pesada",
      },
    ],
  },
  {
    id: "mostrador-tradicional",
    eyebrow: "PLANTA DE MOSTRADOR",
    title: "Tradicional",
    badge: "Estándar profesional",
    theme: "amber",
    price: "$52,950",
    imageKey: "mostradorTradicional",
    features: [
      {
        icon: Gauge,
        title: "Capacidad ~600 garrafones/día",
        subtitle: "Ideal para atención directa al público",
      },
      {
        icon: Wrench,
        title: "Bomba Jet 1.5 HP en acero inox",
        subtitle: "Motor industrial de alta eficiencia",
      },
      {
        icon: Filter,
        title: "Tanques 10×54 con certificación NSF",
        subtitle: "Lecho profundo, carbón y suavizador",
      },
      {
        icon: Sparkles,
        title: "Tarja Inox 304 grado alimenticio",
        subtitle: "Lavado y llenado doble simultáneo",
      },
    ],
  },
];

const INCLUIDO_AMBOS = [
  {
    icon: Filter,
    title: "Tanques 10×54 NSF",
    subtitle: "Filtración certificada",
  },
  {
    icon: ShieldCheck,
    title: "Tarja Inox 304",
    subtitle: "Grado alimenticio",
  },
  {
    icon: Sparkles,
    title: "UV 30 LPM + Ozono",
    subtitle: "Desinfección total",
  },
  {
    icon: Waves,
    title: "Lavado y llenado doble",
    subtitle: "Operación simultánea",
  },
  {
    icon: Gauge,
    title: "Presurizador automático",
    subtitle: "Control inteligente de flujo",
  },
];

const INGENIERIA_BLOQUES = [
  {
    eyebrow: "SISTEMA HIDRÁULICO Y FILTRACIÓN",
    title: "Ingeniería de purificación",
    icon: Filter,
    items: [
      {
        title: "Tanques 10×54 NSF",
        desc: "Material con certificación NSF para lecho profundo, carbón activado y suavizador.",
      },
      {
        title: "Bomba 1.5 HP en acero inoxidable",
        desc: "Motor industrial de alta eficiencia diseñado para trabajo continuo.",
      },
      {
        title: "Sistema de desinfección dual",
        desc: "Lámpara UV de 30 LPM y generador de ozono por Venturi.",
      },
      {
        title: "Resina catiónica especializada",
        desc: "Elimina dureza y minerales pesados para lograr un sabor ligero.",
      },
    ],
  },
  {
    eyebrow: "ATENCIÓN Y DESPACHO PROFESIONAL",
    title: "Módulo de servicio",
    icon: Beaker,
    items: [
      {
        title: "Tarja mostrador grado quirúrgico",
        desc: "Acero inoxidable 304 con diseño ergonómico e higiene inmediata.",
      },
      {
        title: "Estación de lavado dedicada",
        desc: "Lavado interior con bomba independiente y lavado exterior doble.",
      },
      {
        title: "Llenado doble simultáneo",
        desc: "Doble boquilla para reducir filas y multiplicar el despacho por hora.",
      },
      {
        title: "Válvulas y presurizador automático",
        desc: "Regulación constante de presión para un llenado rápido y sin salpicaduras.",
      },
    ],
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
    title: "Tu propia marca de agua",
    description: "Una base sólida e identidad profesional que inspira confianza desde el primer garrafón.",
  },
  {
    icon: UserCheck,
    title: "Asesoría personalizada",
    description: "Te acompañamos en cada paso de tu inversión y en el diseño de tu planta.",
  },
  {
    icon: MapPin,
    title: "Acomodo optimizado",
    description: "Te orientamos en la distribución de tu local para lograr un flujo ágil de clientes.",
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
    title: "Upgrade Agua Alcalina",
    price: "$12,000 MXN",
    description:
      "Ofrece doble tipo de agua (Natural y Alcalina) con mayor margen por garrafón.",
    featured: true,
    icon: Droplets,
  },
  {
    title: "Módulo Vending Tradicional",
    price: "$23,000 MXN",
    description:
      "Integra despacho automático 24/7 en fachada para vender incluso con el mostrador cerrado.",
    featured: false,
    icon: Store,
  },
  {
    title: "Aviso de funcionamiento",
    price: "$3,500 MXN",
    description:
      "Acompañamiento para cumplir en tiempo y forma con el registro sanitario de tu planta.",
    featured: false,
    icon: FileCheck2,
  },
  {
    title: "Kit insumos anuales",
    price: "$6,900 MXN",
    description:
      "Filtros, resinas y lámparas UV de repuesto para operar sin interrupciones.",
    featured: false,
    icon: Layers,
  },
  {
    title: "Tinaco 5,000 L (Translúcido)",
    price: "$10,500 MXN",
    description:
      "Mayor capacidad de almacenamiento de agua cruda para jornadas de alta demanda.",
    featured: false,
    icon: Building2,
  },
  {
    title: "Mantenimiento anual",
    price: "$8,500 MXN",
    description:
      "Servicio preventivo integral realizado por técnicos especialistas de Darmax.",
    featured: false,
    icon: Wrench,
  },
];

const RESPALDO_PASOS = [
  {
    number: "01",
    title: "Instalación profesional",
    description:
      "Montaje limpio, pruebas hidráulicas y calibración completa de tu planta en sitio.",
  },
  {
    number: "02",
    title: "Capacitación personalizada",
    description:
      "Prácticas paso a paso en control de calidad, retrolavados y operación diaria.",
  },
  {
    number: "03",
    title: "Entrega con satisfacción",
    description:
      "Recorrido de pruebas contigo y carta de entrega verificando operación libre de fugas.",
  },
];

const REQUISITOS = [
  {
    number: "01",
    label: "ESPACIO",
    value: "30 a 40 m²",
    description: "Área sugerida para planta, área de despacho y tinacos.",
    icon: Store,
  },
  {
    number: "02",
    label: "INSTALACIÓN HIDRÁULICA",
    value: '2"',
    description: "Toma de agua de red y drenaje de 2 pulgadas.",
    icon: Droplets,
  },
  {
    number: "03",
    label: "ELECTRICIDAD",
    value: "127 V",
    description: "Línea independiente con tierra física y regulador.",
    icon: PlugZap,
  },
  {
    number: "04",
    label: "ALMACENAMIENTO",
    value: "2 × 2,500 L",
    description: "Espacio adecuado para dos tinacos de 2,500 litros.",
    icon: Building2,
  },
];

const FAQS = [
  {
    number: "01",
    question: "¿Qué diferencia a la Purificadora de Mostrador Darmax de una convencional?",
    answer:
      "Integra en una sola unidad compacta y profesional el lavado interior, lavado exterior y llenado doble simultáneo en acero inoxidable 304, agilizando cada atención y cuidando la presentación sanitaria de tu local.",
  },
  {
    number: "02",
    question: "¿Cuándo debo elegir Mostrador Ósmosis Inversa?",
    answer:
      "Se recomienda cuando el agua de tu zona presenta niveles elevados de sarro, dureza o sales disueltas. La ósmosis inversa logra un sabor ligero y pureza nivel embotelladora premium.",
  },
  {
    number: "03",
    question: "¿Incluyen instalación y capacitación técnica?",
    answer:
      "Sí, todos nuestros paquetes incluyen instalación profesional por técnicos especialistas y capacitación completa en sitio sobre operación, pruebas de calidad y mantenimientos preventivos.",
  },
  {
    number: "04",
    question: "¿Puedo agregar despacho automático 24/7 más adelante?",
    answer:
      "Sí. Puedes añadir el módulo Vending Tradicional desde el inicio o planear tu acomodo para integrarlo posteriormente y vender agua también en horario nocturno.",
  },
];

const PAQUETES_OPCIONES = [
  "Mostrador Tradicional ($52,950 MXN)",
  "Mostrador Ósmosis Inversa ($80,950 MXN)",
  "Mostrador Tradicional + Agua Alcalina",
  "Mostrador Ósmosis Inversa + Módulo Vending",
  "Asesoría para elegir mi planta purificadora",
];

export default function PurificadoraInfo() {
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
    const text = `Hola, soy ${cleanName}. Me interesa recibir asesoría sobre la Purificadora de Mostrador (${paquete}).`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#041830] font-sans not-italic overflow-x-hidden selection:bg-[#16B2BD]/20 selection:text-[#041830]">
      <Helmet>
        <title>Purificadora de Mostrador | Tradicional y Ósmosis Inversa | Darmax</title>
        <meta
          name="description"
          content="Conoce nuestras plantas purificadoras Mostrador Tradicional y Mostrador Ósmosis Inversa. Estaciones de lavado y llenado doble en acero inoxidable 304."
        />
      </Helmet>

      <SEO
        title="Purificadora de Mostrador - Tradicional y Ósmosis Inversa | Darmax"
        description="Ficha técnica de Mostrador Tradicional y Mostrador Ósmosis Inversa. Purificación industrial, tarja inoxidable y capacitación personalizada."
      />

      {/* =========================================================
          1. HERO — PURIFICADORA DE MOSTRADOR
         ========================================================= */}
      <section className="relative bg-white pt-24 sm:pt-24 lg:pt-20 pb-16 sm:pb-24">
        {/* Hero Banner ancho completo: 1) entra fachada, 2) se asoma esfera azul, 3) la luz revela Mostrador */}
        <div className="relative w-full overflow-hidden bg-white mb-12 sm:mb-16">
          {/* Fase 2: Esfera azul degradada asomándose detrás del árbol izquierdo */}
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
                  "linear-gradient(18deg, rgba(14, 134, 176, 0.78) 0%, rgba(23, 180, 186, 0.52) 48%, rgba(173, 232, 238, 0.22) 100%)",
              }}
            />
          </div>

          {/* Fase 3: Título integrado en el claro superior entre los árboles */}
          <div className="pointer-events-none absolute inset-x-0 top-[2%] sm:top-[3.5%] lg:top-[4.5%] z-20 flex flex-col items-center justify-center text-center px-4">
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
              ESTACIÓN
            </motion.p>

            <h1
              aria-label="Mostrador"
              className="relative inline-flex items-baseline text-[clamp(2rem,8.8vw,7.75rem)] font-extrabold tracking-tight leading-[1.06] pb-1.5 drop-shadow-[0_2px_12px_rgba(255,255,255,0.7)]"
            >
              {Array.from("Mostrador").map((char, idx, arr) => (
                <motion.span
                  key={`${char}-${idx}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, x: -14, y: 6, filter: "blur(10px) brightness(1.65)" }}
                  animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px) brightness(1)" }}
                  transition={{
                    duration: 0.62,
                    delay: 0.94 + idx * 0.06,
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

          {/* Fase 1: Imagen completa de la fachada con cielo transparente */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 1.015 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full"
          >
            <img
              src="/img/fachadas/fachada-mostrador.webp"
              alt="Fachada Purificadora de Agua Darmax de Mostrador"
              width={1152}
              height={948}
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
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF9FB] border border-[#16B2BD]/30 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#0E83A8]" />
                <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#0E83A8] uppercase">
                  Alta producción
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.24] text-[#041830] mb-4">
                ¿Por qué invertir en una{" "}
                <span className="block mt-1 pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                  Purificadora de mostrador?
                </span>
              </h2>

              <p className="text-base sm:text-lg text-slate-600 font-medium mb-8">
                Atención personalizada, mayor volumen diario y control total sobre tu propia marca de agua purificada.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-slate-200 border-y border-slate-200/80 py-5 mb-8">
                <div className="flex items-center gap-3 sm:pr-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Hasta 800 garrafones diarios.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:px-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                    <Waves className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Lavado y llenado doble.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:pl-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Grado industrial y sanitario.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5 mb-7">
                <Link
                  to="/configurar-maquina/Purificadora"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-gradient-to-r from-[#0B6A95] to-[#19B5BE] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] shadow-lg shadow-[#139BB5]/25 hover:brightness-105 transition"
                >
                  Configurar mi planta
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

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:pt-6">
              <div className="rounded-3xl bg-[#F4FAFC] border border-[#16B2BD]/20 p-6 sm:p-7 flex flex-col justify-between">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent pb-1 mb-2">
                  600–800
                </span>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Garrafones diarios
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Capacidad estimada según configuración*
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
                    Tarja y módulo sanitario profesional
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          2. CONFIGURACIONES — DOS MODELOS DE MOSTRADOR
         ========================================================= */}
      <section id="modelos" className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
              Configuraciones de mostrador
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Dos niveles de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                purificación industrial
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Elige la configuración adecuada para la calidad del agua de tu zona y el volumen de tu negocio.
            </p>
          </motion.div>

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
                    <div className="sm:col-span-5 flex items-center justify-center bg-[#F8FBFD] rounded-2xl p-4 border border-slate-100">
                      <img
                        src={modelImages[modelo.imageKey]}
                        alt={`Mostrador ${modelo.title}`}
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
                      to="/configurar-maquina/Purificadora"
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
          3. INGENIERÍA DARMAX — FICHA TÉCNICA DE GRADO ALIMENTICIO
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
              Ingeniería Darmax
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Componentes de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                grado alimenticio
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Cada etapa está diseñada para entregar agua cristalina, segura y con sabor ligero en jornadas de alta demanda.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {INGENIERIA_BLOQUES.map((bloque) => {
              const Icon = bloque.icon;
              return (
                <motion.div
                  key={bloque.title}
                  {...fadeUp}
                  className="rounded-[2rem] bg-[#F6FAFC] border border-slate-200/80 p-6 sm:p-8"
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0B6A95] to-[#1AB7C1] text-white flex items-center justify-center shrink-0 shadow-md">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#0E83A8] uppercase">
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
                        <div className="w-7 h-7 rounded-full bg-[#EEF9FB] text-[#0E83A8] flex items-center justify-center shrink-0 mt-0.5">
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
        </div>
      </section>

      {/* =========================================================
          4. ¿DÓNDE SE RECOMIENDA ÓSMOSIS INVERSA?
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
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
              Con base en la dureza y concentración de sales del agua, en estas regiones recomendamos elegir Mostrador Ósmosis Inversa para obtener un sabor ligero y pureza superior.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
          >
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
                    Un análisis de tu agua de alimentación permitirá confirmar si necesitas ósmosis inversa.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-6 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-slate-500">
            <Info className="w-4 h-4 text-[#0E83A8] shrink-0 mt-0.5 sm:mt-0" />
            <p>
              Mapa orientativo. La recomendación puede variar según el municipio, la fuente de abastecimiento y la calidad del agua.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. EMPRENDIMIENTO + DARMAX FAMILY
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-14"
          >
            <div className="lg:col-span-5 relative flex items-end justify-center">
              <div className="relative w-full max-w-[400px] pt-6">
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
                  alt="Emprendedora Darmax proyectando su planta purificadora"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[86%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.24em] text-[#0E83A8] uppercase mb-3">
                Crea tu propia marca de agua
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#041830] leading-[1.24] mb-5">
                Un negocio esencial con alta demanda diaria y{" "}
                <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                  crecimiento real
                </span>
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-4">
                Con una purificadora de mostrador atiendes venta directa en local, reparto a domicilio, comercios vecinos y restaurantes, escalando tu volumen sin depender de terceros.
              </p>
              <p className="text-base text-slate-600 leading-relaxed mb-6">
                Nuestro equipo te asesora en distribución, equipamiento y operación para que arranques con paso firme desde el primer día.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {PILARES_EMPRENDIMIENTO.map((pilar) => {
                  const Icon = pilar.icon;
                  return (
                    <div
                      key={pilar.title}
                      className="rounded-2xl bg-[#F6FAFC] border border-slate-200/75 p-5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white text-[#0E83A8] shadow-sm flex items-center justify-center mb-3">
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
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-6"
          >
            <div className="lg:col-span-6 rounded-[2rem] bg-gradient-to-br from-[#041C37] via-[#0B5D89] to-[#17B1BC] text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl shadow-[#041C37]/15">
              <div>
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-extrabold tracking-[0.2em] uppercase mb-5">
                  Comunidad exclusiva para clientes
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                  Sé parte de Darmax Family
                </h3>
                <p className="text-base text-white/90 leading-relaxed">
                  Al concluir tu proyecto activamos tu acceso a videos exclusivos para que domines el cuidado, los mantenimientos y el control de calidad de tu planta.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-white/20 flex items-center gap-3 text-sm font-semibold text-[#B9F4F7]">
                <PlayCircle className="w-5 h-5 shrink-0" />
                Respaldo audiovisual disponible 24/7 para clientes Darmax
              </div>
            </div>

            <div className="lg:col-span-6 rounded-[2rem] bg-[#F6FAFC] border border-slate-200/80 p-8 sm:p-10 flex flex-col justify-center">
              <p className="text-sm font-extrabold text-[#041830] mb-6">
                Podrás tener acceso a videos exclusivos sobre:
              </p>
              <ol className="space-y-4">
                {VIDEOS_DARMAX_FAMILY.map((tema, idx) => (
                  <li
                    key={tema}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200/70"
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
        </div>
      </section>

      {/* =========================================================
          6. EXTRAS — PERSONALIZA TU PLANTA PURIFICADORA
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
              Personalización
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-3">
              Completa tu{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0B6A95] to-[#1AB7C1] bg-clip-text text-transparent">
                planta purificadora
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Complementos que te permiten ampliar tu oferta, sumar despacho 24/7 y proteger tu inversión.
            </p>
          </motion.div>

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

          <motion.div
            {...fadeUp}
            className="rounded-2xl bg-amber-50/90 border border-amber-200 px-6 py-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950"
          >
            <Info className="w-5 h-5 text-[#D46221] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-extrabold">Nota importante:</strong> El precio no incluye obra civil, acabados del local, adecuaciones hidráulicas ni eléctricas mayores, ni fletes o viáticos fuera de la zona metropolitana.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          7. RESPALDO DE PRINCIPIO A FIN
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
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

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10"
          >
            <div className="lg:col-span-7 rounded-[2rem] bg-gradient-to-br from-[#041C37] via-[#0B628E] to-[#18B3BD] text-white p-8 sm:p-10 shadow-xl shadow-[#041C37]/15">
              <p className="text-base sm:text-lg text-white/95 leading-relaxed mb-5">
                Tu planta purificadora es instalada por técnicos especialistas de Darmax Agua que revisan cada etapa de filtración, calibran presiones y te guían en la puesta en marcha.
              </p>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-6">
                Al finalizar, firmamos contigo una carta de satisfacción comprobando operación óptima, calidad del agua y cero fugas.
              </p>
              <p className="text-sm text-[#C3F5F8] leading-relaxed pt-5 border-t border-white/20">
                Realizamos ejercicios prácticos en tu local para que domines el lavado, llenado y mantenimiento preventivo con total seguridad.
              </p>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[360px]">
                <div className="absolute inset-x-4 bottom-0 h-[72%] rounded-[2rem] bg-gradient-to-tr from-[#E3F5F8] to-white border border-[#16B2BD]/20" />
                <img
                  src="/img/atlantis/instalador-darmax.webp"
                  alt="Instalador especialista de Darmax Agua"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[88%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="rounded-2xl sm:rounded-full bg-gradient-to-r from-[#041830] via-[#0B5F8B] to-[#17B2BC] text-white px-6 sm:px-10 py-5 text-center shadow-lg mb-10"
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
                className="rounded-3xl bg-[#F6FAFC] border border-slate-200/80 p-7"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white text-[#0E83A8] text-sm font-extrabold mb-4 shadow-sm">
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
          8. TÉRMINOS Y REQUERIMIENTOS
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-14">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
                Prepara tu inversión
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.2] mb-5">
                Términos y requerimientos
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Todo lo que necesitas para poner en marcha tu planta de mostrador. Te acompañamos desde la preparación de tu local hasta la instalación y capacitación técnica.
              </p>
              <div className="flex items-center gap-3 pt-6 border-t border-slate-200 text-xs font-extrabold tracking-[0.22em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#16B2BD]" />
                Planta de Mostrador • Darmax Agua
              </div>
            </motion.div>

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

          <motion.div
            {...fadeUp}
            className="border-t border-slate-200 pt-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:divide-x divide-slate-200"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#0E83A8] shadow-sm flex items-center justify-center shrink-0">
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
              <div className="w-12 h-12 rounded-2xl bg-white text-[#0E83A8] shadow-sm flex items-center justify-center shrink-0">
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
                  Plazo de entrega e instalación del equipo.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          9. PREGUNTAS FRECUENTES + ¡SOMOS FABRICANTES! + CTA FINAL
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#0E83A8] uppercase mb-3">
                Estamos para ayudarte
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-tight mb-4">
                Preguntas frecuentes
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Resolvemos las dudas más comunes antes de iniciar tu planta purificadora de mostrador.
              </p>

              <div className="rounded-2xl bg-[#F6FAFC] border border-slate-200/80 p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white text-[#0E83A8] shadow-sm flex items-center justify-center shrink-0">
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
                  Al concluir la instalación recibirás capacitación práctica completa para operar y cuidar tu planta con total confianza.
                </p>
              </div>
            </motion.div>
          </div>

          {/* ¡Somos fabricantes! */}
          <motion.div
            {...fadeUp}
            className="max-w-3xl mx-auto text-center mb-16 px-2"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6FAFC] border border-[#16B2BD]/30 text-xs font-extrabold tracking-[0.2em] text-[#0E83A8] uppercase mb-4">
              <BadgeCheck className="w-4 h-4" />
              Garantía directa
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#041830] tracking-tight mb-4">
              ¡Somos fabricantes!
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Contamos con garantía directa e inmediata de fabricación en todos nuestros equipos, a excepción de fallas por variaciones eléctricas; por ello es indispensable contar con línea eléctrica independiente, tierra física y regulador de voltaje.
            </p>
          </motion.div>

          {/* CTA Final */}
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
                  Crea tu propia marca de agua.
                </h2>
              </div>

              <form onSubmit={handleAdvisorSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="purificadora-nombre"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="purificadora-nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => {
                        setNombre(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="Ej. Laura Hernández"
                      className="w-full rounded-2xl bg-white/95 text-[#041830] placeholder:text-slate-400 px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#7BE7EE]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="purificadora-paquete"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre del paquete
                    </label>
                    <select
                      id="purificadora-paquete"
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
                    to="/configurar-maquina/Purificadora"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#CCF6F9] hover:text-white transition"
                  >
                    O configura tu planta paso a paso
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
