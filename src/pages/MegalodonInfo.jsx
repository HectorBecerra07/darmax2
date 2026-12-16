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

/* --- Data: 4 Configuraciones Megalodón --- */
const MODELOS = [
  {
    id: "MegalodonTouchMax",
    eyebrow: "PAQUETE MEGALODÓN",
    title: "Touch Max 8",
    badge: "Máxima potencia Darmax",
    theme: "ocean",
    price: "$164,950",
    tagline: "Vending Touch + Ósmosis + Mostrador Ósmosis Inversa + Clean 8",
    images: [
      { label: "Vending Touch", key: "atlantisTouchMax" },
      { label: "Mostrador OI", key: "mostradorOsmosis" },
      { label: "Clean 8", key: "clean8" },
    ],
    features: [
      {
        icon: Monitor,
        title: 'Atlantis 300 Touch + Ósmosis Inversa',
        subtitle: 'Pantalla de 8", audio guía y automatización total 24/7',
      },
      {
        icon: Store,
        title: "Mostrador Ósmosis Inversa Inox 304",
        subtitle: "Flujo continuo para atención en mostrador y reparto",
      },
      {
        icon: Layers,
        title: "Vending Clean 8 Productos",
        subtitle: "8 bombas independientes de 1/2 HP para catálogo completo",
      },
      {
        icon: TrendingUp,
        title: "Estación para zonas de tráfico masivo",
        subtitle: "Pureza premium y el mayor potencial de facturación",
      },
    ],
  },
  {
    id: "MegalodonTouch",
    eyebrow: "PAQUETE MEGALODÓN",
    title: "Touch Pro 8",
    badge: "Interfaz Touch 8\"",
    theme: "teal",
    price: "$137,900",
    tagline: "Vending Touch + Mostrador Tradicional Inox 304 + Clean 8",
    images: [
      { label: "Vending Touch", key: "atlantisTouch" },
      { label: "Mostrador Inox", key: "mostradorTradicional" },
      { label: "Clean 8", key: "clean8" },
    ],
    features: [
      {
        icon: Monitor,
        title: 'Atlantis 300 Touch 8" con audio guía',
        subtitle: "Sensado digital de precisión y alto impacto visual",
      },
      {
        icon: Store,
        title: "Mostrador Tradicional Inox 304",
        subtitle: "Mesa sanitaria de lavado y llenado doble grado alimenticio",
      },
      {
        icon: Layers,
        title: "Vending Clean 8 Productos",
        subtitle: "Despacho simultáneo de 8 productos de limpieza a granel",
      },
      {
        icon: Coins,
        title: "Control digital de litros y efectivo",
        subtitle: "Monederos blindados con cambio automático inteligente",
      },
    ],
  },
  {
    id: "MegalodonTradicionalMax",
    eyebrow: "PAQUETE MEGALODÓN",
    title: "Tradicional Max 8",
    badge: "Con Ósmosis Inversa",
    theme: "navy",
    price: "$154,950",
    tagline: "Vending Tradicional + Ósmosis + Mostrador Ósmosis Inversa + Clean 8",
    images: [
      { label: "Vending Max", key: "atlantisTradicionalMax" },
      { label: "Mostrador OI", key: "mostradorOsmosis" },
      { label: "Clean 8", key: "clean8" },
    ],
    features: [
      {
        icon: Gauge,
        title: "Atlantis 300 Max + Ósmosis Inversa",
        subtitle: "Botones de uso rudo con producción de alta demanda",
      },
      {
        icon: Store,
        title: "Mostrador Ósmosis Inversa Inox 304",
        subtitle: "Eliminación de sarro y sales para zonas de agua dura",
      },
      {
        icon: Layers,
        title: "Vending Clean 8 Productos",
        subtitle: "Portafolio amplio de limpieza 24/7 sin personal extra",
      },
      {
        icon: Filter,
        title: "Lámparas UV 30 LPM y ozono industrial",
        subtitle: "Desinfección de alto flujo lista para alta rotación",
      },
    ],
  },
  {
    id: "MegalodonTradicional",
    eyebrow: "PAQUETE MEGALODÓN",
    title: "Tradicional 8",
    badge: "Inicio ultra capacidad",
    theme: "amber",
    price: "$127,900",
    tagline: "Vending Tradicional + Mostrador Tradicional Inox 304 + Clean 8",
    images: [
      { label: "Vending", key: "atlantisTradicional" },
      { label: "Mostrador Inox", key: "mostradorTradicional" },
      { label: "Clean 8", key: "clean8" },
    ],
    features: [
      {
        icon: Gauge,
        title: "Atlantis 300 Tradicional",
        subtitle: "Interfaz de botones físicos y filtración NSF 10×34",
      },
      {
        icon: Store,
        title: "Mostrador Tradicional Inox 304",
        subtitle: "Bomba Jet 1.5 HP Inox para llenado rápido en mostrador",
      },
      {
        icon: Layers,
        title: "Vending Clean 8 Productos",
        subtitle: "8 canales independientes con precio configurable por litro",
      },
      {
        icon: Sparkles,
        title: "Kit de inicio incluido de regalo",
        subtitle: "Tinaco 2,500 L grado alimenticio + 8 bidones de 20 L",
      },
    ],
  },
];

const INCLUIDO_TODOS = [
  { icon: Filter, title: "Filtración NSF 10×34", subtitle: "Bombas Jet 1.5 HP y UV 30 LPM" },
  { icon: Store, title: "Mostrador Inox 304", subtitle: "Mesa mixta de lavado y llenado doble" },
  { icon: Layers, title: "Vending Clean 8", subtitle: "8 bombas de 1/2 HP con válvulas check" },
  { icon: Sparkles, title: "Kit de regalo", subtitle: "Tinaco 2,500 L + 8 bidones de 20 L" },
];

const COMPARATIVA = [
  {
    feature: "Interfaz Vending Agua",
    trad: "Botones físicos",
    tradMax: "Botones físicos",
    touch: 'Pantalla Touch 8" + audio',
    touchMax: 'Pantalla Touch 8" + audio',
  },
  {
    feature: "Mostrador sanitario",
    trad: "Mostrador Tradicional",
    tradMax: "Mostrador Ósmosis Inversa",
    touch: "Mostrador Tradicional",
    touchMax: "Mostrador Ósmosis Inversa",
  },
  {
    feature: "Sistema Ósmosis Inversa",
    trad: "No (filtración estándar)",
    tradMax: "Sí (agua dura / sarro)",
    touch: "No (filtración estándar)",
    touchMax: "Sí (agua dura / sarro)",
  },
  {
    feature: "Vending de limpieza",
    trad: "Clean 8 productos",
    tradMax: "Clean 8 productos",
    touch: "Clean 8 productos",
    touchMax: "Clean 8 productos",
  },
  {
    feature: "Inversión del paquete",
    trad: "$127,900 MXN",
    tradMax: "$154,950 MXN",
    touch: "$137,900 MXN",
    touchMax: "$164,950 MXN",
  },
];

const INGENIERIA_MEGALODON = [
  {
    category: "Purificación de Ultra Capacidad",
    accent: "from-[#0B3B5B] to-[#1B7A96]",
    items: [
      {
        icon: Filter,
        name: "Planta de Alto Flujo",
        desc: "Equipada con tanques NSF de gran volumen y bombas Jet de 1.5 HP diseñadas para demanda masiva.",
      },
      {
        icon: Store,
        name: "Mostrador Sanitario Inox 304",
        desc: "Mesa mixta de acero inoxidable 304 con tarja integrada para lavado y llenado doble sin esperas.",
      },
      {
        icon: ShieldCheck,
        name: "Desinfección UV 30 LPM y Ozono",
        desc: "Lámparas UV de alto flujo y generadores de ozono industriales para pureza constante.",
      },
    ],
  },
  {
    category: "Vending Clean 8 y Automatización",
    accent: "from-[#1B7A96] to-[#0E9F8B]",
    items: [
      {
        icon: Beaker,
        name: "8 Canales de Despacho",
        desc: "Ocho bombas independientes de 1/2 HP con válvulas check para ofrecer un portafolio completo de limpieza.",
      },
      {
        icon: Coins,
        name: "Cobro Centralizado",
        desc: "Sistemas de monedero electrónico blindados con alta capacidad de cambio automático.",
      },
      {
        icon: Gauge,
        name: "Gestión Digital de Ventas",
        desc: "Registro exacto de litros despachados por cada uno de los 8 productos y el módulo de agua.",
      },
    ],
  },
];

const DARMAX_FAMILY = [
  {
    icon: GraduationCap,
    title: "Capacitación de estación total",
    desc: "Dominarás la planta purificadora, el mostrador de alto flujo y los 8 canales de limpieza desde el arranque.",
  },
  {
    icon: PlayCircle,
    title: "Guías y manuales visuales",
    desc: "Acceso a video tutoriales de mantenimiento preventivo, calibración y control diario de insumos.",
  },
  {
    icon: Wrench,
    title: "Respaldo técnico directo",
    desc: "Soporte de ingenieros Darmax y disponibilidad permanente de refacciones originales.",
  },
  {
    icon: UserCheck,
    title: "Planeación de alto volumen",
    desc: "Asesoría para distribución del local, rutas de reparto y estrategia de precios por zona.",
  },
];

const EXTRAS = [
  {
    icon: Sparkles,
    name: "Upgrade Agua Alcalina",
    price: "$12,000 MXN",
    desc: "Doble tipo de agua en tu estación de ultra flujo para atender también al segmento wellness.",
  },
  {
    icon: ShieldCheck,
    name: "Seguro de Vending Anual",
    price: "$10,500 MXN",
    desc: "Protección integral anual para los tres módulos blindados de tu estación Megalodón.",
  },
  {
    icon: FileCheck2,
    name: "Aviso de Funcionamiento",
    price: "$3,500 MXN",
    desc: "Gestoría completa de trámites ante COFEPRIS / Salubridad.",
  },
  {
    icon: Wrench,
    name: "Mantenimiento Anual",
    price: "$15,000 MXN",
    desc: "Servicio preventivo integral pensado para estaciones de alta demanda continua.",
  },
];

const REQUISITOS = [
  { icon: Ruler, label: "Espacio sugerido", value: "Local de 35 a 45 m²" },
  { icon: Store, label: "Infraestructura frontal", value: "Muro de 96 × 58 cm a 75 cm del suelo" },
  { icon: Droplets, label: "Preparación hidráulica", value: 'Drenaje de 2" y 2 tinacos de 5,000 L' },
  { icon: PlugZap, label: "Instalación eléctrica", value: "Líneas 127 V independientes con tierra" },
];

const FAQS = [
  {
    q: "¿Por qué Megalodón es ideal para zonas de tráfico masivo?",
    a: "Por su capacidad de despacho simultáneo en mostrador y vending de agua, sumada a sus 8 canales de limpieza independientes. Permite atender a múltiples clientes sin filas y maximizar la facturación diaria.",
  },
  {
    q: "¿Qué incluye el kit de regalo del paquete Megalodón?",
    a: "Recibes un tinaco de 2,500 litros grado alimenticio y 8 bidones de 20 litros para iniciar la operación de todos tus canales de productos de limpieza.",
  },
  {
    q: "¿Qué diferencia hay entre Tridente y Megalodón?",
    a: "Ambos integran los 3 negocios en un solo local, pero Megalodón amplía el catálogo de limpieza de 5 a 8 productos e incorpora una configuración pensada para avenidas, fraccionamientos grandes y reparto a domicilio.",
  },
  {
    q: "¿Incluyen instalación profesional y capacitación?",
    a: "Sí. Todos los paquetes Megalodón incluyen instalación técnica profesional en tu local y capacitación completa para operar la estación más potente de Darmax.",
  },
];

const CARD_THEMES = {
  ocean: {
    pillBg: "bg-[#0B3B5B]/10 text-[#0B3B5B]",
    priceColor: "text-[#0B3B5B]",
    iconBg: "bg-[#0B3B5B]/10 text-[#0B3B5B]",
    tabActive: "bg-[#0B3B5B] text-white shadow-sm",
    btn: "bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96] hover:from-[#082C45] hover:to-[#15637A] text-white shadow-md shadow-[#0B3B5B]/20",
    border: "border-[#0B3B5B]/25",
  },
  teal: {
    pillBg: "bg-[#1B7A96]/10 text-[#1B7A96]",
    priceColor: "text-[#1B7A96]",
    iconBg: "bg-[#1B7A96]/10 text-[#1B7A96]",
    tabActive: "bg-[#1B7A96] text-white shadow-sm",
    btn: "bg-gradient-to-r from-[#1B7A96] to-[#289FB8] hover:from-[#15637A] hover:to-[#1E8298] text-white shadow-md shadow-[#1B7A96]/20",
    border: "border-[#1B7A96]/20",
  },
  navy: {
    pillBg: "bg-[#17355B]/10 text-[#17355B]",
    priceColor: "text-[#17355B]",
    iconBg: "bg-[#17355B]/10 text-[#17355B]",
    tabActive: "bg-[#17355B] text-white shadow-sm",
    btn: "bg-gradient-to-r from-[#17355B] to-[#245F73] hover:from-[#102642] hover:to-[#1B4A5B] text-white shadow-md shadow-[#17355B]/20",
    border: "border-[#17355B]/20",
  },
  amber: {
    pillBg: "bg-amber-500/12 text-amber-700",
    priceColor: "text-amber-700",
    iconBg: "bg-amber-500/12 text-amber-700",
    tabActive: "bg-amber-600 text-white shadow-sm",
    btn: "bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/15",
    border: "border-slate-200",
  },
};

function MegalodonCard({ modelo, modelImages }) {
  const [activeImg, setActiveImg] = useState(0);
  const t = CARD_THEMES[modelo.theme];
  const currentImg = modelo.images[activeImg];
  const imgSrc = modelImages[currentImg.key];

  return (
    <motion.div
      {...fadeUp}
      className={`bg-white rounded-[2rem] border ${t.border} shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col`}
    >
      {/* Header */}
      <div className="p-6 sm:p-7 pb-0 flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.26em] text-slate-400 block mb-1">
            {modelo.eyebrow}
          </span>
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            {modelo.title}
          </h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${t.pillBg}`}>
          {modelo.badge}
        </span>
      </div>

      {/* 3-module interactive showcase */}
      <div className="px-6 sm:px-7 pt-5">
        <div className="rounded-2xl bg-gradient-to-b from-slate-50 to-cyan-50/40 border border-slate-100 p-4">
          <div className="h-52 sm:h-56 flex items-center justify-center relative">
            <AnimatePresence mode="wait">
              <motion.img
                key={`${activeImg}-${imgSrc}`}
                src={imgSrc}
                alt={`${modelo.title} - ${currentImg.label}`}
                loading="lazy"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25 }}
                className="max-h-48 sm:max-h-52 w-auto object-contain drop-shadow-lg"
              />
            </AnimatePresence>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
            {modelo.images.map((img, idx) => (
              <button
                key={img.label}
                type="button"
                onClick={() => setActiveImg(idx)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                  activeImg === idx
                    ? t.tabActive
                    : "bg-white text-slate-500 border border-slate-200 hover:text-slate-800"
                }`}
              >
                {img.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price & Tagline */}
      <div className="px-6 sm:px-7 pt-5">
        <p className="text-xs font-semibold text-slate-500 mb-2">{modelo.tagline}</p>
        <div className="flex items-baseline gap-2">
          <span className={`text-3xl sm:text-4xl font-black tracking-tight ${t.priceColor}`}>
            {modelo.price}
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            MXN + IVA
          </span>
        </div>
      </div>

      {/* Features */}
      <div className="p-6 sm:p-7 pt-5 space-y-3.5 flex-1">
        {modelo.features.map((feat) => {
          const Icon = feat.icon;
          return (
            <div key={feat.title} className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${t.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 leading-snug">{feat.title}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{feat.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA */}
      <div className="px-6 sm:px-7 pb-6 sm:pb-7">
        <Link
          to="/configurar-paquete/Megalodon"
          className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-bold text-sm transition-all ${t.btn}`}
        >
          <span>Configurar {modelo.title}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function MegalodonInfo() {
  const { pathname } = useLocation();
  const modelImages = useConfiguradorModelImages();
  const [openFaq, setOpenFaq] = useState(0);
  const [formData, setFormData] = useState({
    nombre: "",
    telefono: "",
    ciudad: "",
    modelo: "Megalodón Touch Max 8 ($164,950)",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = `Hola Darmax, me interesa recibir cotización del paquete *${formData.modelo}*.%0A%0ANombre: ${encodeURIComponent(
      formData.nombre || "Sin especificar"
    )}%0ATeléfono: ${encodeURIComponent(
      formData.telefono || "Sin especificar"
    )}%0ACiudad: ${encodeURIComponent(formData.ciudad || "Sin especificar")}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Estación de Ultra Capacidad Megalodón Darmax",
    description:
      "La estación más completa de Darmax: purificadora vending 24/7, mostrador sanitario en acero inoxidable 304 y vending Clean de 8 productos de limpieza.",
    brand: { "@type": "Brand", name: "Darmax" },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: "127900",
      highPrice: "164950",
      priceCurrency: "MXN",
      availability: "https://schema.org/InStock",
    },
  };

  const titleLetters = "Megalodón".split("");

  return (
    <div className="min-h-screen bg-white text-[#041830] font-sans not-italic overflow-x-clip selection:bg-[#1B7A96]/20 selection:text-[#041830]">
      <SEO
        title="Paquete Megalodón Ultra Capacidad | Purificadora, Mostrador y Clean 8 | Darmax"
        description="Descubre las 4 configuraciones del paquete Megalodón de Darmax desde $127,900 MXN: Vending de Agua 24/7, Mostrador Inox 304 y Vending Clean de 8 productos."
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
      </Helmet>

      {/* ================================================================
          1. HERO FULL-BLEED TRANSPARENT FACADE + ANIMATED OCEAN SPHERE
         ================================================================ */}
      <section className="relative bg-white pt-24 sm:pt-24 lg:pt-20">
        <div className="relative w-full overflow-hidden bg-white">
          {/* Fase 2: Esfera océano petróleo-turquesa asomándose detrás del árbol izquierdo */}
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
                  "linear-gradient(18deg, rgba(11, 59, 91, 0.76) 0%, rgba(27, 122, 150, 0.50) 48%, rgba(164, 228, 238, 0.22) 100%)",
              }}
            />
          </div>

          {/* Fase 3: Título integrado en el claro superior, idéntico al Modelo Atlantis */}
          <div className="pointer-events-none absolute inset-x-0 top-[2%] sm:top-[3.5%] lg:top-[4.5%] z-20 flex flex-col items-center justify-center text-center px-4">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, x: -90, scale: 0.85 }}
              animate={{ opacity: [0, 0.65, 0], x: [-90, 20, 110], scale: [0.85, 1.15, 1.25] }}
              transition={{ duration: 1.2, delay: 0.82, ease: "easeOut" }}
              className="absolute w-[44vw] max-w-[540px] h-24 sm:h-36 rounded-full bg-[radial-gradient(circle,rgba(27,122,150,0.45)_0%,rgba(255,255,255,0)_72%)] blur-2xl"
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
              aria-label="Megalodón"
              className="relative inline-flex items-baseline text-[clamp(2rem,8.8vw,7.75rem)] font-extrabold tracking-tight leading-[1.18] pb-3 drop-shadow-[0_2px_12px_rgba(255,255,255,0.7)]"
            >
              {titleLetters.map((char, idx, arr) => (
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
                    delay: 0.94 + idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block pb-[0.18em]"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #07263D 0%, #0B3B5B 52%, #1B7A96 100%)",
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
              src="/img/fachadas/fachada-megalodon.webp"
              alt="Fachada de estación Darmax Megalodón de ultra capacidad con purificadora, mostrador, vending Clean 8 y reparto"
              width={1152}
              height={1020}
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
      </section>

      {/* ================================================================
          2. PROPUESTA DE VALOR + 2 TARJETAS DE IMPACTO
         ================================================================ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <motion.div {...fadeUp} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B3B5B]/10 text-[#0B3B5B] text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              El formato insignia de mayor volumen
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
              ¿Por qué invertir en la{" "}
              <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96]">
                estación Megalodón?
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Pensada para avenidas, zonas comerciales y fraccionamientos de alto flujo. Reúne
              purificadora automática 24/7, mostrador sanitario Inox 304 para venta directa o
              reparto y el vending Clean de 8 productos para cubrir todo el abasto del hogar en un
              solo establecimiento.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/configurar-paquete/Megalodon"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96] hover:from-[#082C45] hover:to-[#15637A] text-white font-bold text-sm shadow-lg shadow-[#0B3B5B]/20 transition-all"
              >
                <span>Cotizar mi Megalodón</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#modelos-megalodon"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#0B3B5B]/40 text-slate-700 font-bold text-sm transition-all"
              >
                <span>Ver las 4 configuraciones</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0B3B5B] to-[#1B7A96] text-white flex flex-col items-center justify-center shrink-0 shadow-md shadow-[#0B3B5B]/20">
                <span className="text-2xl font-black leading-none">8</span>
                <span className="text-[9px] font-bold tracking-widest uppercase text-cyan-200">
                  CANALES
                </span>
              </div>
              <div>
                <p className="text-base font-black text-slate-900">Catálogo completo de limpieza</p>
                <p className="text-sm text-slate-500 leading-snug mt-0.5">
                  8 productos a granel 24/7 más despacho simultáneo de agua en vending y mostrador.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 text-white flex flex-col items-center justify-center shrink-0 shadow-md">
                <span className="text-lg font-black leading-none">304</span>
                <span className="text-[10px] font-bold tracking-widest uppercase text-cyan-300">
                  INOX
                </span>
              </div>
              <div>
                <p className="text-base font-black text-slate-900">Ingeniería de tráfico masivo</p>
                <p className="text-sm text-slate-500 leading-snug mt-0.5">
                  Lámparas UV 30 LPM, bombas Jet 1.5 HP y mostrador blindado en acero inoxidable.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================================================================
          3. LAS 4 CONFIGURACIONES MEGALODÓN
         ================================================================ */}
      <section id="modelos-megalodon" className="py-14 sm:py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1B7A96] block mb-2">
              ELIGE TU CONFIGURACIÓN DE ALTO VOLUMEN
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
              4 versiones{" "}
              <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96]">
                Megalodón
              </span>{" "}
              listas para crecer
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mt-2">
              Todas incluyen Vending Clean de 8 productos y Mostrador Inox 304; selecciona interfaz
              Tradicional o Touch 8&quot; y agrega Ósmosis Inversa si tu zona tiene agua dura.
            </p>
          </motion.div>

          {/* 2x2 Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {MODELOS.map((modelo) => (
              <MegalodonCard key={modelo.id} modelo={modelo} modelImages={modelImages} />
            ))}
          </div>

          {/* Strip incluido en los 4 */}
          <motion.div
            {...fadeUp}
            className="mt-10 rounded-3xl bg-gradient-to-r from-[#07263D] via-[#0B3B5B] to-[#1B7A96] p-6 sm:p-8 text-white"
          >
            <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-200 mb-5 text-center sm:text-left">
              INCLUIDO EN TODAS LAS VERSIONES MEGALODÓN
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {INCLUIDO_TODOS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-cyan-200" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white leading-snug">{item.title}</p>
                      <p className="text-xs text-cyan-100/85 mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Tabla comparativa rápida */}
          <motion.div
            {...fadeUp}
            className="mt-10 overflow-x-auto rounded-3xl border border-slate-200 bg-slate-50/50"
          >
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-4 px-5 font-black">Característica</th>
                  <th className="py-4 px-4 font-black text-slate-800">Tradicional 8</th>
                  <th className="py-4 px-4 font-black text-[#17355B]">Tradicional Max 8</th>
                  <th className="py-4 px-4 font-black text-[#1B7A96]">Touch Pro 8</th>
                  <th className="py-4 px-4 font-black text-[#0B3B5B]">Touch Max 8</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {COMPARATIVA.map((row) => (
                  <tr key={row.feature} className="bg-white hover:bg-cyan-50/40 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">{row.feature}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.trad}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{row.tradMax}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{row.touch}</td>
                    <td className="py-3.5 px-4 text-[#0B3B5B] font-bold">{row.touchMax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          4. INGENIERÍA DE ULTRA CAPACIDAD
         ================================================================ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1B7A96] block mb-2">
            INGENIERÍA INDUSTRIAL DARMAX
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
            Potencia preparada para{" "}
            <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96]">
              alta demanda diaria
            </span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {INGENIERIA_MEGALODON.map((group) => (
            <motion.div
              key={group.category}
              {...fadeUp}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm"
            >
              <span
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider text-white bg-gradient-to-r ${group.accent} mb-6 shadow-sm`}
              >
                {group.category}
              </span>
              <div className="space-y-5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-cyan-50 text-[#0B3B5B] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-slate-900">{item.name}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================
          5. MAPA DE ÓSMOSIS INVERSA EN MÉXICO
         ================================================================ */}
      <section className="py-14 sm:py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center bg-gradient-to-br from-[#eff8fa] to-white rounded-[2.25rem] p-6 sm:p-10 border border-cyan-100"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.22em] text-[#1B7A96]">
                <MapPin className="w-4 h-4" />
                Calidad de agua en México
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
                ¿Tu localidad requiere{" "}
                <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96]">
                  Ósmosis Inversa?
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Para zonas con exceso de sarro, minerales o agua salobre, las versiones{" "}
                <strong>Megalodón Max</strong> equipan Ósmosis Inversa tanto en la purificadora
                automática como en el mostrador sanitario, asegurando sabor ligero en cada llenado.
              </p>
              <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-white border border-cyan-100 text-xs text-slate-600">
                <Info className="w-4 h-4 text-[#0B3B5B] shrink-0 mt-0.5" />
                <span>
                  Te asesoramos sin costo para revisar la dureza del agua de tu municipio y elegir
                  la configuración ideal antes de fabricar tu estación.
                </span>
              </div>
            </div>
            <div className="lg:col-span-7 flex items-center justify-center">
              <img
                src="/img/atlantis/mapa-mexico-osmosis.svg"
                alt="Mapa de zonas recomendadas para Ósmosis Inversa en México"
                loading="lazy"
                className="w-full max-w-xl h-auto object-contain"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          6. DARMAX FAMILY (ACOMPAÑAMIENTO)
         ================================================================ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <motion.div {...fadeUp} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-[#0B3B5B] to-[#1B7A96] p-6 sm:p-8 text-white shadow-xl shadow-[#0B3B5B]/15">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider mb-4">
                <Award className="w-3.5 h-3.5 text-cyan-200" />
                Darmax Family
              </span>
              <h3 className="text-2xl sm:text-3xl font-black leading-tight mb-3">
                Escala tu negocio con acompañamiento experto
              </h3>
              <p className="text-sm text-cyan-100 leading-relaxed mb-6">
                Desde la preparación hidráulica de tu local hasta la operación diaria de tus tres
                líneas de venta, avanzas respaldado por ingenieros y asesores Darmax.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <img
                  src="/img/atlantis/emprendedora.webp"
                  alt="Emprendedora operando estación Darmax"
                  loading="lazy"
                  className="w-full h-36 object-cover rounded-2xl border border-white/20"
                />
                <img
                  src="/img/atlantis/monedas-mxn.webp"
                  alt="Flujo constante de efectivo en estación Darmax"
                  loading="lazy"
                  className="w-full h-36 object-cover rounded-2xl border border-white/20"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DARMAX_FAMILY.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#0B3B5B]/10 text-[#0B3B5B] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-black text-slate-900 mb-1.5">{item.title}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* ================================================================
          7. EXTRAS Y MEJORAS OPCIONALES
         ================================================================ */}
      <section className="py-14 sm:py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1B7A96] block mb-2">
              PERSONALIZA TU ESTACIÓN
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
              Extras y servicios{" "}
              <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96]">
                opcionales
              </span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXTRAS.map((extra) => {
              const Icon = extra.icon;
              return (
                <motion.div
                  key={extra.name}
                  {...fadeUp}
                  className="rounded-3xl p-6 bg-[#f7fbfc] border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-white border border-cyan-100 text-[#0B3B5B] flex items-center justify-center mb-4 shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-black text-slate-900 mb-1.5">{extra.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{extra.desc}</p>
                  </div>
                  <p className="mt-5 pt-4 border-t border-slate-200/80 text-lg font-black text-[#0B3B5B]">
                    {extra.price}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          8. RESPALDO TÉCNICO E INSTALACIÓN PROFESIONAL
         ================================================================ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <motion.div
          {...fadeUp}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-900 text-white rounded-[2.25rem] p-6 sm:p-10 overflow-hidden"
        >
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-400/15 text-cyan-300 text-xs font-extrabold uppercase tracking-wider">
              <BadgeCheck className="w-4 h-4" />
              Fabricantes directos en México
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-[1.2] pb-1">
              Instalación llave en mano para estaciones de alto rendimiento
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Nuestro equipo técnico ejecuta la integración completa de tu planta de ultra flujo,
              mostrador sanitario en acero inoxidable y los 8 canales de limpieza para que abras
              tus puertas con calibración exacta desde el primer día.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                "Montaje técnico profesional en toda la República",
                "Capacitación completa para operar agua y Clean 8",
                "Abasto garantizado de refacciones e insumos",
                "Garantía directa de fabricante sin intermediarios",
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/img/atlantis/instalador-darmax.webp"
              alt="Técnico especialista Darmax realizando instalación profesional"
              loading="lazy"
              className="w-full h-72 sm:h-80 object-cover rounded-3xl border border-white/10"
            />
          </div>
        </motion.div>
      </section>

      {/* ================================================================
          9. CONDICIONES COMERCIALES Y REQUISITOS DEL LOCAL
         ================================================================ */}
      <section className="py-14 sm:py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <motion.div {...fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl p-6 sm:p-8 bg-[#f7fbfc] border border-slate-200/80 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0B3B5B]/10 text-[#0B3B5B] flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Esquema de pago
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  50% anticipo · 50% contra entrega
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Apartas la fabricación de tu estación Megalodón con el 50% y liquidas el saldo al
                  entregar e instalar tu equipamiento.
                </p>
              </div>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-[#f7fbfc] border border-slate-200/80 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#1B7A96]/10 text-[#1B7A96] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Tiempo estimado de entrega
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  15 a 20 días naturales
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Fabricación a medida, pruebas de flujo continuo y envío nacional asegurado hasta
                  tu local.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div {...fadeUp}>
            <h3 className="text-2xl font-black text-slate-900 mb-5">Requisitos del local</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {REQUISITOS.map((req) => {
                const Icon = req.icon;
                return (
                  <div
                    key={req.label}
                    className="rounded-2xl p-5 bg-white border border-slate-200/90 shadow-sm"
                  >
                    <Icon className="w-5 h-5 text-[#0B3B5B] mb-3" />
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {req.label}
                    </p>
                    <p className="text-sm font-black text-slate-900 mt-1">{req.value}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          10. PREGUNTAS FRECUENTES
         ================================================================ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <motion.div {...fadeUp} className="text-center mb-10">
          <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1B7A96] block mb-2">
            RESOLVEMOS TUS DUDAS
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
            Preguntas frecuentes
          </h2>
        </motion.div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm sm:text-base font-black text-slate-900">{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#0B3B5B] shrink-0 transition-transform duration-200 ${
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
                      <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          11. CTA FINAL + FORMULARIO WHATSAPP
         ================================================================ */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <motion.div
          {...fadeUp}
          className="rounded-[2.25rem] bg-gradient-to-br from-[#07263D] via-[#0B3B5B] to-[#1B7A96] p-7 sm:p-10 lg:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center shadow-xl shadow-[#0B3B5B]/20"
        >
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider text-cyan-100">
              <MessageCircle className="w-3.5 h-3.5" />
              Asesoría directa por WhatsApp
            </span>
            <h2 className="text-3xl sm:text-4xl font-black leading-[1.18] pb-1">
              Abre tu estación Megalodón y domina tu zona
            </h2>
            <p className="text-sm sm:text-base text-cyan-100 leading-relaxed">
              Compártenos tus datos y un especialista Darmax te enviará la ficha técnica, planos de
              instalación y proyección financiera adaptada a tu ciudad.
            </p>
            <div className="pt-2">
              <Link
                to="/configurar-paquete/Megalodon"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0B3B5B] hover:bg-cyan-50 font-black text-sm transition-all shadow-md"
              >
                <span>Abrir configurador Megalodón</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 text-slate-900 space-y-4 shadow-lg"
          >
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Tu nombre"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B3B5B] focus:outline-none text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="10 dígitos"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B3B5B] focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Ciudad y Estado
                </label>
                <input
                  type="text"
                  required
                  value={formData.ciudad}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  placeholder="Ej. Monterrey, N.L."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B3B5B] focus:outline-none text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Versión de interés
              </label>
              <select
                value={formData.modelo}
                onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B3B5B] focus:outline-none text-sm bg-white"
              >
                <option value="Megalodón Touch Max 8 ($164,950)">
                  Megalodón Touch Max 8 ($164,950 MXN)
                </option>
                <option value="Megalodón Touch Pro 8 ($137,900)">
                  Megalodón Touch Pro 8 ($137,900 MXN)
                </option>
                <option value="Megalodón Tradicional Max 8 ($154,950)">
                  Megalodón Tradicional Max 8 ($154,950 MXN)
                </option>
                <option value="Megalodón Tradicional 8 ($127,900)">
                  Megalodón Tradicional 8 ($127,900 MXN)
                </option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0B3B5B] to-[#1B7A96] hover:from-[#082C45] hover:to-[#15637A] text-white font-black text-sm shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Solicitar cotización por WhatsApp</span>
            </button>
          </form>
        </motion.div>
      </section>
    </div>
  );
}
