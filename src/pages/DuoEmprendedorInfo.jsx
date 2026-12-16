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
  Filter,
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
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  UserCheck,
  Wrench,
} from "lucide-react";

const WHATSAPP_NUMBER = "525519655369";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: "easeOut" },
};

/* --- Data: Paquetes Dúo Emprendedor --- */
const MODELOS = [
  {
    id: "DuoTouchMax",
    eyebrow: "PAQUETE DÚO",
    title: "Touch Max",
    badge: "Tecnología de punta",
    theme: "teal",
    price: "$127,900",
    images: [
      "/img/atlantis/atlantis-touch.webp",
      "https://res.cloudinary.com/defkuaytw/image/upload/v1776400525/5_productos_dwwzgl.png",
    ],
    features: [
      {
        icon: Monitor,
        title: 'Atlantis 300 Touch + Ósmosis Inversa',
        subtitle: 'Pantalla interactiva 8" y audio guía',
      },
      {
        icon: Layers,
        title: "Vending Clean 5 Productos",
        subtitle: "Despacho exacto de limpieza a granel",
      },
      {
        icon: Droplets,
        title: "Purificación grado premium",
        subtitle: "Ideal para zonas de agua pesada o con sarro",
      },
      {
        icon: TrendingUp,
        title: "Máxima rentabilidad 24/7",
        subtitle: "Dos negocios esenciales en un mismo local",
      },
    ],
  },
  {
    id: "DuoTradicional",
    eyebrow: "PAQUETE DÚO",
    title: "Tradicional",
    badge: "Combo de inicio",
    theme: "amber",
    price: "$89,900",
    images: [
      "/img/atlantis/atlantis-tradicional.webp",
      "https://res.cloudinary.com/defkuaytw/image/upload/v1776400525/5_productos_dwwzgl.png",
    ],
    features: [
      {
        icon: Gauge,
        title: "Atlantis 300 Tradicional",
        subtitle: "Control por botones en acero inoxidable",
      },
      {
        icon: Layers,
        title: "Vending Clean 5 Productos",
        subtitle: "5 canales independientes con precio configurable",
      },
      {
        icon: Filter,
        title: "Purificación industrial NSF",
        subtitle: "Gabinetes blindados en acero Inox 304",
      },
      {
        icon: Coins,
        title: "Monederos con cambio automático",
        subtitle: "Tinaco 2,500 L + 5 bidones iniciales incluidos",
      },
    ],
  },
];

const INCLUIDO_AMBOS = [
  { icon: Filter, title: "Filtración NSF", subtitle: "Zeolita, carbón y resina" },
  { icon: ShieldCheck, title: "Gabinetes Inox 304", subtitle: "Blindados para intemperie" },
  { icon: Sparkles, title: "UV + Ozono", subtitle: "Doble barrera sanitaria" },
  { icon: Coins, title: "Monederos con cambio", subtitle: "Cobro automático 24/7" },
  { icon: Layers, title: "Tinaco + 5 bidones", subtitle: "Kit inicial incluido" },
];

const INGENIERIA_BLOQUES = [
  {
    eyebrow: "MÓDULO DE AGUA PURIFICADA",
    title: "Ingeniería de purificación",
    icon: Filter,
    items: [
      {
        title: "Filtración especializada NSF",
        desc: "Zeolita, carbón activado y resina catiónica en tanques certificados.",
      },
      {
        title: "Bomba Jet en acero inoxidable",
        desc: "Motor de alta eficiencia para flujo constante de agua purificada.",
      },
      {
        title: "Barrera bactericida UV y ozono",
        desc: "Lámpara de luz ultravioleta y generador de ozono por Venturi.",
      },
      {
        title: "Gabinete Inox 304 blindado",
        desc: "Estructura robusta diseñada para operación continua en fachada.",
      },
    ],
  },
  {
    eyebrow: "MÓDULO DE LIMPIEZA A GRANEL",
    title: "Módulo Darmax Clean",
    icon: Beaker,
    items: [
      {
        title: "Dosificación exacta por litro",
        desc: "Sensores de alta precisión que entregan 1 litro exacto por ciclo.",
      },
      {
        title: "5 bombas 1/2 HP independientes",
        desc: "Una bomba con válvula check por cada línea de producto de limpieza.",
      },
      {
        title: "Panel de precios configurable",
        desc: "Ajuste independiente por producto según tu margen y zona.",
      },
      {
        title: "Laminado exterior Pro-UV",
        desc: "Protege los gráficos frontales contra sol, lluvia y uso continuo.",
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
    title: "Doble fuente de ingresos",
    description: "Atiendes agua purificada y limpieza del hogar pagando una sola renta.",
  },
  {
    icon: UserCheck,
    title: "Asesoría personalizada",
    description: "Te acompañamos en la planeación, distribución y arranque de ambos módulos.",
  },
  {
    icon: MapPin,
    title: "Ubicación estratégica",
    description: "Te ayudamos a aprovechar al máximo el frente de tu local con render previo.",
  },
];

const VIDEOS_DARMAX_FAMILY = [
  "¿Cómo hacer tus primeros mantenimientos?",
  "¿Cómo calibrar tus líneas de agua y limpieza?",
  "¿Cómo realizar mantenimientos preventivos?",
  "¿Cómo llevar el control de ventas e insumos?",
];

const EXTRAS = [
  {
    title: "Upgrade Agua Alcalina",
    price: "$12,000 MXN",
    description:
      "Agrega doble tipo de agua (Natural y Alcalina) en tu máquina Atlantis.",
    featured: true,
    icon: Droplets,
  },
  {
    title: "Seguro de vending (Anual)",
    price: "$8,500 MXN",
    description:
      "Protección anual integral para resguardar ambos equipos ante imprevistos.",
    featured: false,
    icon: ShieldCheck,
  },
  {
    title: "Aviso de funcionamiento",
    price: "$3,500 MXN",
    description:
      "Acompañamiento para tramitar el registro sanitario de tu establecimiento.",
    featured: false,
    icon: FileCheck2,
  },
  {
    title: "Kit insumos anuales",
    price: "$7,800 MXN",
    description:
      "Repuestos y consumibles esenciales para tu sistema de agua y módulo Clean.",
    featured: false,
    icon: Layers,
  },
  {
    title: "Mantenimiento anual",
    price: "$12,500 MXN",
    description:
      "Servicio preventivo completo para ambos módulos por técnicos especialistas.",
    featured: false,
    icon: Wrench,
  },
];

const RESPALDO_PASOS = [
  {
    number: "01",
    title: "Instalación profesional",
    description:
      "Montaje limpio de ambos equipos en fachada, pruebas hidráulicas y calibración exacta.",
  },
  {
    number: "02",
    title: "Capacitación personalizada",
    description:
      "Prácticas paso a paso para operar tu purificadora y tu vending de limpieza sin complicaciones.",
  },
  {
    number: "03",
    title: "Entrega con satisfacción",
    description:
      "Verificación conjunta de ambos sistemas libres de fugas y listos para generar ingresos.",
  },
];

const REQUISITOS = [
  {
    number: "01",
    label: "ESPACIO",
    value: "15 a 20 m²",
    description: "Área sugerida para operar ambos equipos y almacenamiento.",
    icon: Store,
  },
  {
    number: "02",
    label: "MURO FRONTAL",
    value: "Doble empotre",
    description: "Nichos frontales para instalar Atlantis y Darmax Clean.",
    icon: Ruler,
  },
  {
    number: "03",
    label: "ELECTRICIDAD",
    value: "127 V",
    description: "Líneas independientes con tierra física y regulador.",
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
    question: "¿Por qué elegir el Paquete Dúo Emprendedor?",
    answer:
      "Es la manera más eficiente de diversificar tu inversión: atiendes dos productos de primera necesidad (agua purificada y limpieza a granel) con una sola renta, un mismo local y operación 24/7.",
  },
  {
    number: "02",
    question: "¿Las dos máquinas operan de forma independiente?",
    answer:
      "Sí. Cada equipo cuenta con su propio gabinete en acero inoxidable, monedero electrónico y sistema de control, brindando máxima flexibilidad de instalación y mantenimiento.",
  },
  {
    number: "03",
    question: "¿Qué productos de limpieza puedo vender en el módulo Clean?",
    answer:
      "Detergente líquido, cloro, suavizante de telas, desengrasante y limpiador multiusos son los cinco de mayor rotación, aunque puedes configurar cualquier líquido de limpieza a granel.",
  },
  {
    number: "04",
    question: "¿Incluye instalación y capacitación técnica?",
    answer:
      "Sí, el paquete incluye instalación por técnicos especialistas de Darmax y capacitación práctica completa para ambos módulos.",
  },
];

const PAQUETES_OPCIONES = [
  "Dúo Emprendedor Tradicional ($89,900 MXN)",
  "Dúo Emprendedor Touch Max ($127,900 MXN)",
  "Dúo Emprendedor + Agua Alcalina",
  "Asesoría para elegir mi Paquete Dúo",
];

export default function DuoEmprendedorInfo() {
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
    const text = `Hola, soy ${cleanName}. Me interesa recibir asesoría sobre el Paquete Dúo Emprendedor (${paquete}).`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#041830] font-sans not-italic overflow-x-hidden selection:bg-[#19B5A8]/20 selection:text-[#041830]">
      <Helmet>
        <title>Paquete Dúo Emprendedor | Agua + Limpieza 24/7 | Darmax</title>
        <meta
          name="description"
          content="Emprende con el Paquete Dúo Emprendedor de Darmax. Combina vending de agua Atlantis y vending de limpieza Darmax Clean en un mismo local."
        />
      </Helmet>

      <SEO
        title="Dúo Emprendedor - Agua + Limpieza 24/7 | Darmax"
        description="Ficha técnica del Paquete Dúo Emprendedor: Vending Atlantis + Darmax Clean 5 Productos. Doble rentabilidad en un solo local."
      />

      {/* =========================================================
          1. HERO — DÚO EMPRENDEDOR
         ========================================================= */}
      <section className="relative bg-white pt-24 sm:pt-24 lg:pt-20 pb-16 sm:pb-24">
        <div className="relative w-full overflow-hidden bg-white mb-12 sm:mb-16">
          {/* Esfera menta-turquesa asomándose detrás del árbol izquierdo */}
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
                  "linear-gradient(18deg, rgba(13, 138, 128, 0.72) 0%, rgba(28, 186, 166, 0.46) 48%, rgba(180, 240, 232, 0.2) 100%)",
              }}
            />
          </div>

          {/* Título integrado en el claro superior entre los árboles */}
          <div className="pointer-events-none absolute inset-x-0 top-[2.5%] sm:top-[4%] lg:top-[5%] z-20 flex flex-col items-center justify-center text-center px-4">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, x: -90, scale: 0.85 }}
              animate={{ opacity: [0, 0.6, 0], x: [-90, 20, 110], scale: [0.85, 1.15, 1.25] }}
              transition={{ duration: 1.2, delay: 0.82, ease: "easeOut" }}
              className="absolute w-[44vw] max-w-[540px] h-24 sm:h-36 rounded-full bg-[radial-gradient(circle,rgba(28,186,166,0.42)_0%,rgba(255,255,255,0)_72%)] blur-2xl"
            />

            <motion.p
              initial={{ opacity: 0, x: -18, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.65, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative text-[clamp(0.52rem,1.25vw,1rem)] font-bold tracking-[0.38em] text-[#041830]/80 uppercase mb-0.5 sm:mb-1"
            >
              PAQUETE
            </motion.p>

            <h1
              aria-label="Dúo Emprendedor"
              className="relative inline-flex items-baseline text-[clamp(1.45rem,6.1vw,5.4rem)] font-extrabold tracking-tight leading-[1.06] pb-1.5 drop-shadow-[0_2px_12px_rgba(255,255,255,0.75)]"
            >
              {Array.from("Dúo Emprendedor").map((char, idx, arr) =>
                char === " " ? (
                  <span key={`space-${idx}`} className="w-[0.24em]" aria-hidden="true" />
                ) : (
                  <motion.span
                    key={`${char}-${idx}`}
                    aria-hidden="true"
                    initial={{ opacity: 0, x: -12, y: 6, filter: "blur(10px) brightness(1.5)" }}
                    animate={{ opacity: 1, x: 0, y: 0, filter: "blur(0px) brightness(1)" }}
                    transition={{
                      duration: 0.58,
                      delay: 0.92 + idx * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block pb-1"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, #0A6C6E 0%, #149E95 52%, #28C4A0 100%)",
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

          {/* Fachada Dúo Emprendedor ancho completo */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 1.015 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full"
          >
            <img
              src="/img/fachadas/fachada-duo.webp"
              alt="Fachada Paquete Dúo Emprendedor Darmax Agua y Darmax Clean"
              width={1152}
              height={864}
              fetchPriority="high"
              decoding="async"
              className="w-full h-auto block select-none"
            />
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-20 z-20 bg-gradient-to-t from-white via-white/55 to-transparent"
          />
        </div>

        {/* Bloque inferior Hero */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
          >
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBFAF7] border border-[#19B5A8]/30 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#0F8E86]" />
                <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#0A6C6E] uppercase">
                  Doble rentabilidad
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.24] text-[#041830] mb-4">
                ¿Por qué invertir en el{" "}
                <span className="block mt-1 pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                  Paquete Dúo Emprendedor?
                </span>
              </h2>

              <p className="text-base sm:text-lg text-slate-600 font-medium mb-8">
                Combina agua purificada y productos de limpieza operando en automático 24/7 en el mismo local.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-slate-200 border-y border-slate-200/80 py-5 mb-8">
                <div className="flex items-center gap-3 sm:pr-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EBFAF7] text-[#0A6C6E] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Dos líneas de ingreso 24/7.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:px-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EBFAF7] text-[#0A6C6E] flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Una sola renta y gestión.
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:pl-5">
                  <div className="w-10 h-10 rounded-xl bg-[#EBFAF7] text-[#0A6C6E] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#041830] leading-snug">
                    Ahorro frente a compra individual.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5 mb-7">
                <Link
                  to="/configurar-paquete/Duo-Emprendedor"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] shadow-lg shadow-[#149E95]/25 hover:brightness-105 transition"
                >
                  Configurar mi Dúo
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#modelos"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border-2 border-[#0A6C6E]/30 text-[#041830] text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] hover:border-[#0A6C6E] hover:bg-[#EBFAF7] transition"
                >
                  Comparar combinaciones
                </a>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#1EB89B]" />
                El doble de oportunidades
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:pt-6">
              <div className="rounded-3xl bg-[#F2FCF9] border border-[#19B5A8]/25 p-6 sm:p-7 flex flex-col justify-between">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent pb-1 mb-2">
                  2 en 1
                </span>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Agua + Limpieza
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Atlantis 300 y Darmax Clean 5 productos
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-[#F2FCF9] border border-[#19B5A8]/25 p-6 sm:p-7 flex flex-col justify-between">
                <div className="mb-3">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#041830]">
                    304
                  </span>
                  <span className="ml-1.5 text-lg font-extrabold text-[#0F8E86] uppercase">
                    INOX
                  </span>
                </div>
                <div>
                  <p className="text-base font-bold text-[#041830] mb-1">
                    Gabinetes blindados
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Acero inoxidable grado alimenticio
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          2. CONFIGURACIONES DÚO
         ========================================================= */}
      <section id="modelos" className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0A6C6E] uppercase mb-3">
              Configuraciones Dúo
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Dos niveles de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                alcance operativo
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Selecciona la combinación ideal para el perfil de tu colonia y comienza con dos negocios automatizados.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            {MODELOS.map((modelo) => {
              const isTeal = modelo.theme === "teal";
              const headerGrad = isTeal
                ? "from-[#07565A] via-[#0F8E86] to-[#24BF9D]"
                : "from-[#D46221] via-[#DF7D1D] to-[#E89D1A]";
              const accentText = isTeal ? "text-[#0A6C6E]" : "text-[#D46221]";
              const iconBg = isTeal
                ? "bg-[#EBFAF7] text-[#0A6C6E]"
                : "bg-amber-50 text-[#D46221]";
              const btnGrad = isTeal
                ? "from-[#0A6C6E] to-[#1EB89B] shadow-[#149E95]/25"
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
                    <div className="sm:col-span-5 grid grid-cols-2 gap-3 items-center justify-items-center bg-[#F6FCF9] rounded-2xl p-4 border border-slate-100">
                      {modelo.images.map((imgSrc, i) => (
                        <img
                          key={imgSrc}
                          src={imgSrc}
                          alt={`${modelo.title} equipo ${i + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full max-w-[120px] h-auto object-contain drop-shadow-md"
                        />
                      ))}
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
                      to="/configurar-paquete/Duo-Emprendedor"
                      className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r ${btnGrad} text-white text-xs font-extrabold uppercase tracking-[0.14em] shadow-md hover:brightness-105 transition`}
                    >
                      Seleccionar paquete
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <motion.div
            {...fadeUp}
            className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm"
          >
            <p className="text-center text-xs font-extrabold tracking-[0.24em] text-[#0A6C6E] uppercase mb-6">
              Incluido en ambos paquetes
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
              {INCLUIDO_AMBOS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex flex-col items-center text-center gap-2.5 last:col-span-2 sm:last:col-span-1"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#EBFAF7] text-[#0A6C6E] flex items-center justify-center">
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
          3. SINERGIA TECNOLÓGICA
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0A6C6E] uppercase mb-3">
              Sinergia tecnológica
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-4">
              Ingeniería integrada{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                en un solo lugar
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Dos equipos independientes diseñados por Darmax para maximizar la rentabilidad de tu espacio comercial.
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
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0A6C6E] to-[#1EB89B] text-white flex items-center justify-center shrink-0 shadow-md">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#0A6C6E] uppercase">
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
                        <div className="w-7 h-7 rounded-full bg-[#EBFAF7] text-[#0A6C6E] flex items-center justify-center shrink-0 mt-0.5">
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
              <div className="w-1.5 rounded-full bg-gradient-to-b from-[#0A6C6E] to-[#1EB89B] shrink-0" />
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#041830] leading-[1.24]">
                ¿Dónde se recomienda{" "}
                <span className="block mt-1 pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                  Ósmosis Inversa?
                </span>
              </h2>
            </div>
            <p className="lg:col-span-6 text-base text-slate-600 leading-relaxed">
              Si tu local está en alguna de estas regiones con mayor concentración de sales, recomendamos la versión Dúo Touch Max con ósmosis inversa integrada.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
          >
            <div className="lg:col-span-7 rounded-[2rem] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-extrabold tracking-[0.22em] text-[#0A6C6E] uppercase">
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
                      <span className="w-2 h-2 rounded-full bg-[#1EB89B] shrink-0" />
                      {estado}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-[#EBFAF7] border border-[#19B5A8]/25 p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-[#0A6C6E] flex items-center justify-center shrink-0 shadow-sm">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#041830] mb-1">
                    Elige la configuración ideal para tu local.
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Un análisis de tu agua de alimentación permite confirmar si requieres ósmosis inversa.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          5. EMPRENDIMIENTO + DARMAX FAMILY + EXTRAS
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16"
          >
            <div className="lg:col-span-5 relative flex items-end justify-center">
              <div className="relative w-full max-w-[400px] pt-6">
                <div className="absolute inset-x-4 bottom-0 h-[78%] rounded-[2.5rem] bg-gradient-to-br from-[#07565A] via-[#0F8E86] to-[#24BF9D] shadow-xl shadow-[#0F8E86]/20" />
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
                  alt="Emprendedora Darmax Paquete Dúo"
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[86%] mx-auto h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.24em] text-[#0A6C6E] uppercase mb-3">
                Negocio dual 24/7
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-[#041830] leading-[1.24] mb-5">
                Duplica tus oportunidades en{" "}
                <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                  un solo paquete
                </span>
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-6">
                Cada cliente que acude a rellenar su garrafón descubre tu dispensador de limpieza a granel, multiplicando el ticket promedio de tu local sin aumentar gastos fijos.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {PILARES_EMPRENDIMIENTO.map((pilar) => {
                  const Icon = pilar.icon;
                  return (
                    <div
                      key={pilar.title}
                      className="rounded-2xl bg-[#F6FAFC] border border-slate-200/75 p-5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white text-[#0A6C6E] shadow-sm flex items-center justify-center mb-3">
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
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-20"
          >
            <div className="lg:col-span-6 rounded-[2rem] bg-gradient-to-br from-[#062B2F] via-[#0B6668] to-[#1EB89B] text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl shadow-[#062B2F]/15">
              <div>
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-extrabold tracking-[0.2em] uppercase mb-5">
                  Comunidad exclusiva para clientes
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                  Sé parte de Darmax Family
                </h3>
                <p className="text-base text-white/90 leading-relaxed">
                  Al terminar tu instalación activamos tu usuario para acceder a videos exclusivos sobre operación, calibración y mantenimiento de tus dos equipos.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-white/20 flex items-center gap-3 text-sm font-semibold text-[#B5F5E8]">
                <PlayCircle className="w-5 h-5 shrink-0" />
                Biblioteca audiovisual disponible 24/7 para clientes Darmax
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
                    <span className="w-9 h-9 rounded-full bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] text-white text-sm font-extrabold flex items-center justify-center shrink-0">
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

          {/* Extras */}
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0A6C6E] uppercase mb-3">
              Personalización
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22] mb-3">
              Completa tu{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                Paquete Dúo
              </span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {EXTRAS.map((extra) => {
              const Icon = extra.icon;
              if (extra.featured) {
                return (
                  <motion.div
                    key={extra.title}
                    {...fadeUp}
                    className="rounded-[1.75rem] bg-gradient-to-br from-[#062B2F] via-[#0B6668] to-[#1EB89B] text-white p-7 sm:p-8 shadow-xl shadow-[#0B6668]/20 flex flex-col justify-between"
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
                  className="rounded-[1.75rem] bg-white border border-slate-200/85 p-7 sm:p-8 shadow-sm hover:border-[#1EB89B]/50 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#EBFAF7] text-[#0A6C6E] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#041830] mb-2">
                      {extra.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {extra.description}
                    </p>
                  </div>
                  <p className="text-2xl font-extrabold text-[#0A6C6E] tracking-tight pt-4 border-t border-slate-100">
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
              <strong className="font-extrabold">Nota importante:</strong> El precio no incluye obra civil (muros), racks metálicos para bidones, adecuaciones hidráulicas ni eléctricas del local, ni fletes o viáticos fuera de la zona metropolitana.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          6. RESPALDO + TÉRMINOS Y REQUERIMIENTOS
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-[#F6FAFC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-14">
            <p className="text-xs font-extrabold tracking-[0.26em] text-[#0A6C6E] uppercase mb-3">
              Tu inversión en buenas manos
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.22]">
              Respaldo de{" "}
              <span className="inline-block pb-1.5 bg-gradient-to-r from-[#0A6C6E] to-[#1EB89B] bg-clip-text text-transparent">
                principio a fin
              </span>
            </h2>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10"
          >
            <div className="lg:col-span-7 rounded-[2rem] bg-gradient-to-br from-[#062B2F] via-[#0B6668] to-[#1EB89B] text-white p-8 sm:p-10 shadow-xl shadow-[#062B2F]/15">
              <p className="text-base sm:text-lg text-white/95 leading-relaxed mb-5">
                Nuestros especialistas instalan y calibran tanto tu purificadora Atlantis como tu vending de limpieza Darmax Clean, asegurando un flujo perfecto en tu local.
              </p>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-6">
                Al finalizar firmamos contigo la carta de satisfacción comprobando ambos sistemas libres de fugas y listos para vender 24/7.
              </p>
              <p className="text-sm text-[#B5F5E8] leading-relaxed pt-5 border-t border-white/20">
                Incluye ejercicios prácticos en sitio para que domines ambos equipos desde el primer día.
              </p>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[360px]">
                <div className="absolute inset-x-4 bottom-0 h-[72%] rounded-[2rem] bg-gradient-to-tr from-[#E3F7F4] to-white border border-[#19B5A8]/25" />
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
            {RESPALDO_PASOS.map((paso) => (
              <motion.div
                key={paso.number}
                {...fadeUp}
                className="rounded-3xl bg-white border border-slate-200/80 p-7 shadow-sm"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#EBFAF7] text-[#0A6C6E] text-sm font-extrabold mb-4">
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

          {/* Términos y requerimientos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-14">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#0A6C6E] uppercase mb-3">
                Prepara tu inversión
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-[1.2] mb-5">
                Términos y requerimientos
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Un negocio de dos frentes requiere planeación precisa. Te acompañamos en la distribución estratégica de tus equipos antes de instalar.
              </p>
              <div className="flex items-center gap-3 pt-6 border-t border-slate-200 text-xs font-extrabold tracking-[0.22em] text-slate-400 uppercase">
                <span className="w-8 h-[2px] bg-[#1EB89B]" />
                Paquete Dúo • Darmax
              </div>
            </motion.div>

            <motion.div {...fadeUp} className="lg:col-span-7">
              <p className="text-xs font-extrabold tracking-[0.22em] text-[#0A6C6E] uppercase mb-4">
                Requisitos de instalación
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {REQUISITOS.map((req) => {
                  const Icon = req.icon;
                  return (
                    <div
                      key={req.number}
                      className="rounded-3xl bg-gradient-to-br from-[#062B2F] via-[#0B6668] to-[#1EB89B] text-white p-6 sm:p-7 shadow-lg shadow-[#0B6668]/15"
                    >
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#B5F5E8] uppercase">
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
              <div className="w-12 h-12 rounded-2xl bg-white text-[#0A6C6E] shadow-sm flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-[#0A6C6E] uppercase mb-1">
                  Forma de pago
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#041830] mb-1">
                  50% anticipo · 50% contra entrega
                </p>
                <p className="text-sm text-slate-500">Esquema de pago de tu inversión.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 md:pl-8">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#0A6C6E] shadow-sm flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-[#0A6C6E] uppercase mb-1">
                  Tiempo de entrega
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#041830] mb-1">
                  15 a 20 días naturales
                </p>
                <p className="text-sm text-slate-500">Plazo de entrega e instalación.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          7. FAQ + ¡SOMOS FABRICANTES! + CTA FINAL
         ========================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
            <motion.div {...fadeUp} className="lg:col-span-5">
              <p className="text-xs font-extrabold tracking-[0.26em] text-[#0A6C6E] uppercase mb-3">
                Estamos para ayudarte
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#041830] leading-tight mb-4">
                Preguntas frecuentes
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Resolvemos las principales dudas sobre el Paquete Dúo Emprendedor.
              </p>
              <div className="rounded-2xl bg-[#F6FAFC] border border-slate-200/80 p-5 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white text-[#0A6C6E] shadow-sm flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#041830]">¿Tienes alguna otra duda?</p>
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
                      className="rounded-2xl bg-white border border-slate-200/85 overflow-hidden transition hover:border-[#1EB89B]/50"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-xs sm:text-sm font-extrabold text-[#0A6C6E] tracking-wider shrink-0">
                            {faq.number}
                          </span>
                          <span className="text-sm sm:text-base font-bold text-[#041830]">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-[#0A6C6E] shrink-0 transition-transform duration-200 ${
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

              <div className="flex items-start gap-3 rounded-2xl bg-[#EBFAF7] border border-[#19B5A8]/25 px-5 py-4 text-xs sm:text-sm text-[#041830]">
                <GraduationCap className="w-5 h-5 text-[#0A6C6E] shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">
                  Recibirás capacitación personalizada en sitio para operar ambos módulos con seguridad desde el primer día.
                </p>
              </div>
            </motion.div>
          </div>

          <motion.div {...fadeUp} className="max-w-3xl mx-auto text-center mb-16 px-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6FAFC] border border-[#19B5A8]/30 text-xs font-extrabold tracking-[0.2em] text-[#0A6C6E] uppercase mb-4">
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

          <motion.div
            {...fadeUp}
            className="rounded-[2.25rem] bg-gradient-to-br from-[#062B2F] via-[#0B6668] to-[#1EB89B] p-6 sm:p-10 lg:p-14 shadow-[0_28px_70px_-20px_rgba(6,43,47,0.35)]"
          >
            <div className="max-w-3xl mx-auto rounded-[1.75rem] bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-10 text-white">
              <div className="text-center mb-8">
                <p className="text-xs font-extrabold tracking-[0.24em] text-[#B5F5E8] uppercase mb-2">
                  Da el primer paso hoy
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                  Duplica tus ingresos con un solo paquete.
                </h2>
              </div>

              <form onSubmit={handleAdvisorSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="duo-nombre"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="duo-nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => {
                        setNombre(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="Ej. Miguel Torres"
                      className="w-full rounded-2xl bg-white/95 text-[#041830] placeholder:text-slate-400 px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#9EF3E3]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="duo-paquete"
                      className="block text-[11px] font-extrabold tracking-[0.18em] text-white/85 uppercase mb-2"
                    >
                      Nombre del paquete
                    </label>
                    <select
                      id="duo-paquete"
                      value={paquete}
                      onChange={(e) => setPaquete(e.target.value)}
                      className="w-full rounded-2xl bg-white/95 text-[#041830] px-4 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#9EF3E3]"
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
                    to="/configurar-paquete/Duo-Emprendedor"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#CCFBF1] hover:text-white transition"
                  >
                    O configura tu Dúo paso a paso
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
