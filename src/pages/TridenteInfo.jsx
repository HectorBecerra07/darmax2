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

/* --- Data: 4 Configuraciones Tridente --- */
const MODELOS = [
  {
    id: "TridenteTouchMax",
    eyebrow: "PAQUETE TRIDENTE",
    title: "Touch Max 5",
    badge: "Estación completa + Ósmosis",
    theme: "sapphire",
    price: "$154,900",
    tagline: "Vending Touch + Ósmosis + Mostrador Ósmosis Inversa + Clean 5",
    images: [
      { label: "Vending Touch", key: "atlantisTouchMax" },
      { label: "Mostrador OI", key: "mostradorOsmosis" },
      { label: "Clean 5", key: "clean5" },
    ],
    features: [
      {
        icon: Monitor,
        title: 'Atlantis 300 Touch + Ósmosis Inversa',
        subtitle: 'Pantalla interactiva de 8", audio guía y control digital',
      },
      {
        icon: Store,
        title: "Mostrador Ósmosis Inversa Inox 304",
        subtitle: "Atención en mostrador con pureza de grado superior",
      },
      {
        icon: Layers,
        title: "Vending Clean 5 Productos",
        subtitle: "5 bombas independientes para limpieza a granel 24/7",
      },
      {
        icon: Droplets,
        title: "Eliminación total de sarro y sales",
        subtitle: "Ideal para zonas de agua dura y máxima demanda",
      },
    ],
  },
  {
    id: "TridenteTouch",
    eyebrow: "PAQUETE TRIDENTE",
    title: "Touch Pro 5",
    badge: "Tecnología interactiva",
    theme: "cyan",
    price: "$127,900",
    tagline: "Vending Touch + Mostrador Tradicional Inox + Clean 5",
    images: [
      { label: "Vending Touch", key: "atlantisTouch" },
      { label: "Mostrador Inox", key: "mostradorTradicional" },
      { label: "Clean 5", key: "clean5" },
    ],
    features: [
      {
        icon: Monitor,
        title: 'Atlantis 300 Touch 8" con audio guía',
        subtitle: "Experiencia visual moderna que eleva tus ventas",
      },
      {
        icon: Store,
        title: "Mostrador Tradicional Inox 304",
        subtitle: "Mesa sanitaria de lavado y llenado doble de garrafón",
      },
      {
        icon: Layers,
        title: "Vending Clean 5 Productos",
        subtitle: "Despacho exacto de 5 productos esenciales de limpieza",
      },
      {
        icon: Coins,
        title: "Control digital de ventas y cambio",
        subtitle: "Registro de litros y monedero electrónico blindado",
      },
    ],
  },
  {
    id: "TridenteTradicionalMax",
    eyebrow: "PAQUETE TRIDENTE",
    title: "Tradicional Max 5",
    badge: "Con Ósmosis Inversa",
    theme: "indigo",
    price: "$144,950",
    tagline: "Vending Tradicional + Ósmosis + Mostrador Ósmosis Inversa + Clean 5",
    images: [
      { label: "Vending Max", key: "atlantisTradicionalMax" },
      { label: "Mostrador OI", key: "mostradorOsmosis" },
      { label: "Clean 5", key: "clean5" },
    ],
    features: [
      {
        icon: Gauge,
        title: "Atlantis 300 Max + Ósmosis Inversa",
        subtitle: "Botones de uso rudo con purificación de alta precisión",
      },
      {
        icon: Store,
        title: "Mostrador Ósmosis Inversa Inox 304",
        subtitle: "Sabor ligero y consistente para venta directa en local",
      },
      {
        icon: Layers,
        title: "Vending Clean 5 Productos",
        subtitle: "Venta continua de químicos de limpieza sin personal extra",
      },
      {
        icon: Filter,
        title: "Diseñado para agua con sarro",
        subtitle: "Reduce sales disueltas y protege toda tu instalación",
      },
    ],
  },
  {
    id: "TridenteTradicional",
    eyebrow: "PAQUETE TRIDENTE",
    title: "Tradicional 5",
    badge: "Entrada 3 en 1",
    theme: "amber",
    price: "$117,900",
    tagline: "Vending Tradicional + Mostrador Tradicional Inox + Clean 5",
    images: [
      { label: "Vending", key: "atlantisTradicional" },
      { label: "Mostrador Inox", key: "mostradorTradicional" },
      { label: "Clean 5", key: "clean5" },
    ],
    features: [
      {
        icon: Gauge,
        title: "Atlantis 300 Tradicional",
        subtitle: "Interfaz de botones en gabinete blindado Inox 304",
      },
      {
        icon: Store,
        title: "Mostrador Tradicional Inox 304",
        subtitle: "Bomba Jet 1.5 HP Inox y tarja sanitaria doble",
      },
      {
        icon: Layers,
        title: "Vending Clean 5 Productos",
        subtitle: "5 canales configurables con precios independientes",
      },
      {
        icon: Sparkles,
        title: "Kit de inicio incluido de regalo",
        subtitle: "Tinaco 2,500 L grado alimenticio + 5 bidones de 20 L",
      },
    ],
  },
];

const INCLUIDO_TODOS = [
  { icon: Filter, title: "Filtración NSF 10×34", subtitle: "Zeolita, carbón y suavizador" },
  { icon: Store, title: "Mostrador Inox 304", subtitle: "Lavado y llenado doble sanitario" },
  { icon: Layers, title: "Vending Clean 5", subtitle: "5 bombas independientes con check" },
  { icon: Sparkles, title: "Kit de regalo", subtitle: "Tinaco 2,500 L + 5 bidones 20 L" },
];

const COMPARATIVA = [
  {
    feature: "Interfaz Vending Agua",
    trad: "Botones de uso rudo",
    tradMax: "Botones de uso rudo",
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
    trad: "Clean 5 productos",
    tradMax: "Clean 5 productos",
    touch: "Clean 5 productos",
    touchMax: "Clean 5 productos",
  },
  {
    feature: "Inversión del paquete",
    trad: "$117,900 MXN",
    tradMax: "$144,950 MXN",
    touch: "$127,900 MXN",
    touchMax: "$154,900 MXN",
  },
];

const INGENIERIA_TRIDENTE = [
  {
    category: "Purificación y Mostrador",
    accent: "from-[#1E4D92] to-[#2B8AC6]",
    items: [
      {
        icon: Filter,
        name: "Planta Atlantis 300",
        desc: "Purificación en etapas con tanques NSF y bombas Jet de 1.5 HP en acero inoxidable.",
      },
      {
        icon: Store,
        name: "Mostrador Sanitario Inox 304",
        desc: "Estación de lavado y llenado doble construida en acero inoxidable grado alimenticio.",
      },
      {
        icon: ShieldCheck,
        name: "Doble Barrera UV y Ozono",
        desc: "Desinfección microbiológica con lámparas de alta potencia y generador de ozono.",
      },
    ],
  },
  {
    category: "Vending y Automatización 24/7",
    accent: "from-[#0E7490] to-[#10B981]",
    items: [
      {
        icon: Beaker,
        name: "Vending Clean 5 Productos",
        desc: "Dosificación de precisión para químicos con bombas independientes y válvulas check.",
      },
      {
        icon: Coins,
        name: "Cobro Centralizado",
        desc: "Monederos electrónicos blindados con alta capacidad de cambio automático.",
      },
      {
        icon: Gauge,
        name: "Gestión Digital de Litros",
        desc: "Registro exacto de ventas y litros despachados en todas las unidades del local.",
      },
    ],
  },
];

const DARMAX_FAMILY = [
  {
    icon: GraduationCap,
    title: "Capacitación en 3 módulos",
    desc: "Te enseñamos a operar tu planta purificadora, tu mostrador y tu vending de limpieza paso a paso.",
  },
  {
    icon: PlayCircle,
    title: "Video tutoriales prácticos",
    desc: "Guías visuales de mantenimiento preventivo, calibración de dosis y control diario.",
  },
  {
    icon: Wrench,
    title: "Soporte técnico continuo",
    desc: "Acompañamiento directo de ingenieros Darmax ante cualquier duda operativa o refacción.",
  },
  {
    icon: UserCheck,
    title: "Asesoría de lanzamiento",
    desc: "Recomendaciones de distribución del local, precios sugeridos y arranque de ventas.",
  },
];

const EXTRAS = [
  {
    icon: Sparkles,
    name: "Upgrade Agua Alcalina",
    price: "$12,000 MXN",
    desc: "Agrega un segundo tipo de agua premium en tu estación para elevar el ticket promedio.",
  },
  {
    icon: ShieldCheck,
    name: "Seguro de Vending Anual",
    price: "$8,500 MXN",
    desc: "Protección integral anual contra siniestros para los tres módulos de tu estación.",
  },
  {
    icon: FileCheck2,
    name: "Aviso de Funcionamiento",
    price: "$3,500 MXN",
    desc: "Gestoría completa de trámites regulatorios ante COFEPRIS / Salubridad.",
  },
  {
    icon: Wrench,
    name: "Mantenimiento Anual",
    price: "$12,500 MXN",
    desc: "Servicio preventivo programado para planta purificadora, mostrador y módulos vending.",
  },
];

const REQUISITOS = [
  { icon: Ruler, label: "Espacio recomendado", value: "Local de 30 a 40 m²" },
  { icon: Store, label: "Muro frontal", value: "96 × 58 cm para empotre" },
  { icon: Droplets, label: "Suministro hidráulico", value: 'Toma de agua y drenaje de 2"' },
  { icon: PlugZap, label: "Instalación eléctrica", value: "Líneas 127 V independientes con tierra" },
];

const FAQS = [
  {
    q: "¿Qué beneficios ofrece el paquete Tridente frente a comprar cada equipo por separado?",
    a: "El paquete Tridente reduce la inversión total y garantiza que los tres módulos —purificadora vending 24/7, mostrador sanitario y vending Clean de 5 productos— operen sincronizados en diseño, tubería y flujo de clientes.",
  },
  {
    q: "¿Qué incluye el kit de regalo?",
    a: "Recibes sin costo adicional un tinaco de 2,500 litros grado alimenticio y 5 bidones de 20 litros listos para cargar tus productos de limpieza a granel.",
  },
  {
    q: "¿Cuándo conviene elegir las versiones Max con Ósmosis Inversa?",
    a: "Cuando el agua de tu localidad tiene exceso de sarro, dureza o sabor salado. La ósmosis inversa entrega agua ligera y cristalina tanto en el vending 24/7 como en el mostrador.",
  },
  {
    q: "¿Incluyen instalación profesional y capacitación?",
    a: "Sí. Todos los paquetes Tridente incluyen instalación técnica profesional en tu local y capacitación completa para operar los tres canales de venta desde el primer día.",
  },
];

const CARD_THEMES = {
  sapphire: {
    pillBg: "bg-[#1E4D92]/10 text-[#1E4D92]",
    priceColor: "text-[#1E4D92]",
    iconBg: "bg-[#1E4D92]/10 text-[#1E4D92]",
    tabActive: "bg-[#1E4D92] text-white shadow-sm",
    btn: "bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6] hover:from-[#173C75] hover:to-[#2274A8] text-white shadow-md shadow-[#1E4D92]/20",
    border: "border-[#1E4D92]/25",
  },
  cyan: {
    pillBg: "bg-[#0E7490]/10 text-[#0E7490]",
    priceColor: "text-[#0E7490]",
    iconBg: "bg-[#0E7490]/10 text-[#0E7490]",
    tabActive: "bg-[#0E7490] text-white shadow-sm",
    btn: "bg-gradient-to-r from-[#0E7490] to-[#06B6D4] hover:from-[#0C5E75] hover:to-[#0891B2] text-white shadow-md shadow-[#0E7490]/20",
    border: "border-[#0E7490]/20",
  },
  indigo: {
    pillBg: "bg-[#314A8F]/10 text-[#314A8F]",
    priceColor: "text-[#314A8F]",
    iconBg: "bg-[#314A8F]/10 text-[#314A8F]",
    tabActive: "bg-[#314A8F] text-white shadow-sm",
    btn: "bg-gradient-to-r from-[#314A8F] to-[#4A76C5] hover:from-[#263A73] hover:to-[#3A62AD] text-white shadow-md shadow-[#314A8F]/20",
    border: "border-[#314A8F]/20",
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

function TridenteCard({ modelo, modelImages }) {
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

      {/* Machine Showcase with 3-module switcher */}
      <div className="px-6 sm:px-7 pt-5">
        <div className="rounded-2xl bg-gradient-to-b from-slate-50 to-sky-50/40 border border-slate-100 p-4">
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
          to="/configurar-paquete/Tridente"
          className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-bold text-sm transition-all ${t.btn}`}
        >
          <span>Configurar {modelo.title}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function TridenteInfo() {
  const { pathname } = useLocation();
  const modelImages = useConfiguradorModelImages();
  const [openFaq, setOpenFaq] = useState(0);
  const [formData, setFormData] = useState({
    nombre: "",
    telefono: "",
    ciudad: "",
    modelo: "Tridente Touch Max 5 ($154,900)",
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
    name: "Estación Multiservicio Tridente Darmax",
    description:
      "Negocio 3 en 1 de Darmax: purificadora vending 24/7, mostrador sanitario en acero inoxidable 304 y vending Clean de 5 productos de limpieza.",
    brand: { "@type": "Brand", name: "Darmax" },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: "117900",
      highPrice: "154900",
      priceCurrency: "MXN",
      availability: "https://schema.org/InStock",
    },
  };

  const titleLetters = "Tridente".split("");

  return (
    <div className="min-h-screen bg-white text-[#041830] font-sans not-italic overflow-x-clip selection:bg-[#1E4D92]/20 selection:text-[#041830]">
      <SEO
        title="Paquete Tridente 3 en 1 | Purificadora, Mostrador y Vending Clean 5 | Darmax"
        description="Conoce las 4 configuraciones del paquete Tridente de Darmax desde $117,900 MXN: Vending de Agua 24/7, Mostrador Inox 304 y Vending Clean de 5 productos de limpieza."
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
      </Helmet>

      {/* ================================================================
          1. HERO FULL-BLEED TRANSPARENT FACADE + ANIMATED SAPPHIRE SPHERE
         ================================================================ */}
      <section className="relative bg-white pt-24 sm:pt-24 lg:pt-20">
        <div className="relative w-full overflow-hidden bg-white">
          {/* Fase 2: Esfera azul zafiro degradada asomándose detrás del árbol izquierdo */}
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
                  "linear-gradient(18deg, rgba(27, 75, 145, 0.76) 0%, rgba(43, 138, 198, 0.50) 48%, rgba(164, 224, 250, 0.22) 100%)",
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
              className="absolute w-[44vw] max-w-[540px] h-24 sm:h-36 rounded-full bg-[radial-gradient(circle,rgba(43,138,198,0.45)_0%,rgba(255,255,255,0)_72%)] blur-2xl"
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
              aria-label="Tridente"
              className="relative inline-flex items-baseline text-[clamp(2rem,8.8vw,7.75rem)] font-extrabold tracking-tight leading-[1.06] pb-1.5 drop-shadow-[0_2px_12px_rgba(255,255,255,0.7)]"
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
                    delay: 0.94 + idx * 0.065,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block pb-1"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #123670 0%, #1E4D92 52%, #2B8AC6 100%)",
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
              src="/img/fachadas/fachada-tridente.webp"
              alt="Fachada de estación multiservicio Darmax Tridente 3 en 1: purificadora vending, mostrador y vending Clean"
              width={1152}
              height={1028}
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
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E4D92]/10 text-[#1E4D92] text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Tres ingresos en un solo local
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
              ¿Por qué invertir en la{" "}
              <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6]">
                estación Tridente?
              </span>
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Combina lo mejor de tres formatos de alta rotación en el mismo espacio: despacho
              automático de agua 24/7, venta personalizada en mostrador sanitario Inox 304 y
              vending Clean con 5 productos de limpieza a granel. Atiende clientes de paso,
              reparto local y familias que surten hogar y garrafón en una sola visita.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/configurar-paquete/Tridente"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6] hover:from-[#173C75] hover:to-[#2274A8] text-white font-bold text-sm shadow-lg shadow-[#1E4D92]/20 transition-all"
              >
                <span>Cotizar mi Tridente</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#modelos-tridente"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#1E4D92]/40 text-slate-700 font-bold text-sm transition-all"
              >
                <span>Ver las 4 configuraciones</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1E4D92] to-[#2B8AC6] text-white flex flex-col items-center justify-center shrink-0 shadow-md shadow-[#1E4D92]/20">
                <span className="text-xl font-black leading-none">3 en 1</span>
              </div>
              <div>
                <p className="text-base font-black text-slate-900">Triple flujo de ingresos</p>
                <p className="text-sm text-slate-500 leading-snug mt-0.5">
                  Agua 24/7, mostrador de alto volumen y 5 productos de limpieza en un solo punto.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 text-white flex flex-col items-center justify-center shrink-0 shadow-md">
                <span className="text-lg font-black leading-none">304</span>
                <span className="text-[10px] font-bold tracking-widest uppercase text-sky-300">
                  INOX
                </span>
              </div>
              <div>
                <p className="text-base font-black text-slate-900">Construcción grado alimenticio</p>
                <p className="text-sm text-slate-500 leading-snug mt-0.5">
                  Mostrador sanitario y gabinetes blindados resistentes a humedad e intemperie.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================================================================
          3. LAS 4 CONFIGURACIONES TRIDENTE
         ================================================================ */}
      <section id="modelos-tridente" className="py-14 sm:py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1E4D92] block mb-2">
              ELIGE TU NIVEL DE EQUIPAMIENTO
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
              4 versiones{" "}
              <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6]">
                Tridente
              </span>{" "}
              listas para operar
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mt-2">
              Elige entre interfaz Tradicional o pantalla Touch de 8&quot;, y decide si tu zona
              requiere purificación estándar o sistema completo con Ósmosis Inversa.
            </p>
          </motion.div>

          {/* 2x2 Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {MODELOS.map((modelo) => (
              <TridenteCard key={modelo.id} modelo={modelo} modelImages={modelImages} />
            ))}
          </div>

          {/* Strip incluido en los 4 */}
          <motion.div
            {...fadeUp}
            className="mt-10 rounded-3xl bg-gradient-to-r from-[#0F2F64] via-[#1E4D92] to-[#2B8AC6] p-6 sm:p-8 text-white"
          >
            <p className="text-xs font-black uppercase tracking-[0.24em] text-sky-200 mb-5 text-center sm:text-left">
              INCLUIDO EN TODAS LAS VERSIONES TRIDENTE
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {INCLUIDO_TODOS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-sky-200" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white leading-snug">{item.title}</p>
                      <p className="text-xs text-sky-100/85 mt-0.5">{item.subtitle}</p>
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
                  <th className="py-4 px-4 font-black text-slate-800">Tradicional 5</th>
                  <th className="py-4 px-4 font-black text-[#314A8F]">Tradicional Max 5</th>
                  <th className="py-4 px-4 font-black text-[#0E7490]">Touch Pro 5</th>
                  <th className="py-4 px-4 font-black text-[#1E4D92]">Touch Max 5</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {COMPARATIVA.map((row) => (
                  <tr key={row.feature} className="bg-white hover:bg-sky-50/40 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">{row.feature}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.trad}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{row.tradMax}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{row.touch}</td>
                    <td className="py-3.5 px-4 text-[#1E4D92] font-bold">{row.touchMax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          4. INGENIERÍA INTEGRADA DE LOS 3 MÓDULOS
         ================================================================ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <motion.div {...fadeUp} className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1E4D92] block mb-2">
            INGENIERÍA DARMAX
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
            Equipamiento diseñado para{" "}
            <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6]">
              operación continua
            </span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {INGENIERIA_TRIDENTE.map((group) => (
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
                      <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#1E4D92] flex items-center justify-center shrink-0">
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
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center bg-gradient-to-br from-[#f2f8fd] to-white rounded-[2.25rem] p-6 sm:p-10 border border-sky-100"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.22em] text-[#1E4D92]">
                <MapPin className="w-4 h-4" />
                Calidad de agua en México
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
                ¿Tu ciudad necesita{" "}
                <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6]">
                  Ósmosis Inversa?
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                En gran parte del país el agua de red presenta niveles altos de minerales, sarro o
                sólidos disueltos. Las versiones <strong>Tridente Max</strong> integran Ósmosis
                Inversa tanto en el vending 24/7 como en el mostrador para garantizar sabor ligero
                en cada garrafón.
              </p>
              <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-white border border-sky-100 text-xs text-slate-600">
                <Info className="w-4 h-4 text-[#1E4D92] shrink-0 mt-0.5" />
                <span>
                  Si no conoces el nivel de dureza de tu zona, nuestros asesores te ayudan a validar
                  si necesitas versión estándar o Max antes de fabricar tu equipo.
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
            <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-[#1E4D92] to-[#2B8AC6] p-6 sm:p-8 text-white shadow-xl shadow-[#1E4D92]/15">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider mb-4">
                <Award className="w-3.5 h-3.5 text-sky-200" />
                Darmax Family
              </span>
              <h3 className="text-2xl sm:text-3xl font-black leading-tight mb-3">
                No solo compras equipos, arrancas acompañado
              </h3>
              <p className="text-sm text-sky-100 leading-relaxed mb-6">
                Desde la adecuación de tu local hasta tus primeras recargas en mostrador y vending,
                cuentas con respaldo directo de nuestro equipo técnico y comercial.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <img
                  src="/img/atlantis/emprendedora.webp"
                  alt="Emprendedora operando negocio Darmax"
                  loading="lazy"
                  className="w-full h-36 object-cover rounded-2xl border border-white/20"
                />
                <img
                  src="/img/atlantis/monedas-mxn.webp"
                  alt="Ingresos constantes en efectivo 24/7"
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
                  <div className="w-11 h-11 rounded-2xl bg-[#1E4D92]/10 text-[#1E4D92] flex items-center justify-center mb-4">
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
            <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1E4D92] block mb-2">
              PERSONALIZA TU ESTACIÓN
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-[1.22] pb-1.5">
              Extras y servicios{" "}
              <span className="inline-block pb-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6]">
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
                  className="rounded-3xl p-6 bg-[#f8fbfe] border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-white border border-sky-100 text-[#1E4D92] flex items-center justify-center mb-4 shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-black text-slate-900 mb-1.5">{extra.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{extra.desc}</p>
                  </div>
                  <p className="mt-5 pt-4 border-t border-slate-200/80 text-lg font-black text-[#1E4D92]">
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
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-400/15 text-sky-300 text-xs font-extrabold uppercase tracking-wider">
              <BadgeCheck className="w-4 h-4" />
              Fabricantes directos en México
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-[1.2] pb-1">
              Instalación llave en mano con técnicos especializados
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Nuestro equipo realiza el montaje hidráulico, calibración de purificación, puesta en
              marcha del mostrador sanitario y programación de tus 5 canales de limpieza para que
              tu negocio quede operando con precisión desde el día uno.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                "Instalación técnica profesional en tu local",
                "Capacitación completa para operar los 3 módulos",
                "Refacciones e insumos disponibles todo el año",
                "Garantía directa de fabricante sin intermediarios",
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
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
            <div className="rounded-3xl p-6 sm:p-8 bg-[#f8fbfe] border border-slate-200/80 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#1E4D92]/10 text-[#1E4D92] flex items-center justify-center shrink-0">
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
                  Inicias la fabricación de tu estación Tridente con el 50% y liquidas el saldo al
                  entregar e instalar tu equipo.
                </p>
              </div>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-[#f8fbfe] border border-slate-200/80 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0E7490]/10 text-[#0E7490] flex items-center justify-center shrink-0">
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
                  Ensamblado, pruebas de presión y despacho coordinado para toda la República
                  Mexicana.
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
                    <Icon className="w-5 h-5 text-[#1E4D92] mb-3" />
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
          <span className="text-xs font-black uppercase tracking-[0.26em] text-[#1E4D92] block mb-2">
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
                    className={`w-5 h-5 text-[#1E4D92] shrink-0 transition-transform duration-200 ${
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
          className="rounded-[2.25rem] bg-gradient-to-br from-[#0F2F64] via-[#1E4D92] to-[#2B8AC6] p-7 sm:p-10 lg:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center shadow-xl shadow-[#1E4D92]/20"
        >
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider text-sky-100">
              <MessageCircle className="w-3.5 h-3.5" />
              Asesoría directa por WhatsApp
            </span>
            <h2 className="text-3xl sm:text-4xl font-black leading-[1.18] pb-1">
              Lanza tu estación Tridente 3 en 1 con respaldo Darmax
            </h2>
            <p className="text-sm sm:text-base text-sky-100 leading-relaxed">
              Déjanos tus datos y un especialista te enviará la ficha técnica, distribución ideal
              para tu local y proyección de retorno según tu ciudad.
            </p>
            <div className="pt-2">
              <Link
                to="/configurar-paquete/Tridente"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#1E4D92] hover:bg-sky-50 font-black text-sm transition-all shadow-md"
              >
                <span>Abrir configurador Tridente</span>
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
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#1E4D92] focus:outline-none text-sm"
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
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#1E4D92] focus:outline-none text-sm"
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
                  placeholder="Ej. Guadalajara, Jal."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#1E4D92] focus:outline-none text-sm"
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
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#1E4D92] focus:outline-none text-sm bg-white"
              >
                <option value="Tridente Touch Max 5 ($154,900)">
                  Tridente Touch Max 5 ($154,900 MXN)
                </option>
                <option value="Tridente Touch Pro 5 ($127,900)">
                  Tridente Touch Pro 5 ($127,900 MXN)
                </option>
                <option value="Tridente Tradicional Max 5 ($144,950)">
                  Tridente Tradicional Max 5 ($144,950 MXN)
                </option>
                <option value="Tridente Tradicional 5 ($117,900)">
                  Tridente Tradicional 5 ($117,900 MXN)
                </option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#1E4D92] to-[#2B8AC6] hover:from-[#173C75] hover:to-[#2274A8] text-white font-black text-sm shadow-md transition-all"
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
