import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { animate, motion, useInView } from "framer-motion";
import {
  Award,
  BadgeCheck,
  BarChart2,
  ChevronRight,
  ClipboardCheck,
  Droplet,
  Eye,
  Handshake,
  Lightbulb,
  Puzzle,
  Rocket,
  Target,
  ThumbsUp,
  TrendingUp,
  Users,
} from "lucide-react";

/* =========================================
   Custom Brand Icons (PDF Fidelity)
========================================= */
const CoinSproutIcon = ({ className = "w-7 h-7" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="8.5" r="5" />
    <path d="M12 6v5" />
    <path d="M13.5 7.2c-.3-.5-.9-.7-1.5-.7-.9 0-1.5.45-1.5 1.05 0 .65.6.9 1.5 1.1.9.2 1.5.5 1.5 1.15 0 .65-.65 1.1-1.5 1.1-.65 0-1.25-.25-1.6-.75" />
    <path d="M12 13.5V21" />
    <path d="M12 19.5c0-2.6-2-4.2-4.6-4.2 0 2.5 1.8 4.2 4.6 4.2Z" />
    <path d="M12 19.5c0-2.6 2-4.2 4.6-4.2 0 2.5-1.8 4.2-4.6 4.2Z" />
  </svg>
);

const WaterHandIcon = ({ className = "w-6 h-6" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M13.5 3.5C13.5 3.5 10 7.4 10 9.8a3.5 3.5 0 0 0 7 0c0-2.4-3.5-6.3-3.5-6.3Z" />
    <path d="M3 16.5h4.2l2.3 1.4h4.2a1.4 1.4 0 0 1 0 2.8H9.5" />
    <path d="M14.2 18.2 18.6 16a1.5 1.5 0 0 1 1.4 2.6l-5.2 2.8a3 3 0 0 1-1.4.35H6.5L3 20.4" />
  </svg>
);

const BrushUnderline = ({ className = "w-36 h-3" }) => (
  <svg
    viewBox="0 0 180 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3 10.5C46 3.5 122 2.2 177 6.8"
      stroke="url(#darmaxBrushGrad)"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <defs>
      <linearGradient id="darmaxBrushGrad" x1="3" y1="8" x2="177" y2="8" gradientUnits="userSpaceOnUse">
        <stop stopColor="#288EB9" />
        <stop offset="1" stopColor="#1DB3BA" />
      </linearGradient>
    </defs>
  </svg>
);

/* =========================================
   Data Constants (Aligned with PDF)
========================================= */
const HERO_METRICS = [
  {
    title: "Equipos instalados",
    value: "350",
    suffix: "+",
    icon: BadgeCheck,
  },
  {
    title: "Negocios rentables",
    value: "280",
    suffix: "+",
    icon: BarChart2,
  },
  {
    title: "Litros purificados",
    value: "10",
    suffix: "M+",
    icon: Droplet,
  },
];

const VISION_MISION = [
  {
    title: "Visión",
    description:
      "Ser líderes en innovación, desarrollo y venta de tecnología en purificación de vending, empoderando a emprendedores con negocios rentables y sostenibles.",
    icon: Target,
  },
  {
    title: "Misión",
    description:
      "Ser una empresa referente en soluciones automáticas de agua y productos esenciales, generando un impacto positivo en el emprendimiento y en la calidad de vida de más personas.",
    icon: Eye,
  },
];

const DIFFERENTIALS = [
  {
    title: "Personalización Real",
    description: "Diseñamos tu negocio según tu zona, objetivos y necesidades.",
    icon: Target,
  },
  {
    title: "Enfoque en Rentabilidad",
    description: "Herramientas y asesoría para que tu inversión genere resultados reales.",
    icon: ThumbsUp,
  },
  {
    title: "Tecnología 24/7",
    description: "Equipos automáticos, confiables y adaptados al mercado actual.",
    icon: Lightbulb,
  },
];

const TIMELINE = [
  {
    year: "2019",
    title: "Nace Darmax",
    desc: "Iniciamos con una purificadora y la convicción de que el agua puede ser un negocio accesible.",
  },
  {
    year: "2021",
    title: "Primera vending",
    desc: "Integramos automatización para operar 24/7 y facilitar el emprendimiento.",
  },
  {
    year: "2023",
    title: "Crecimiento nacional",
    desc: "Fortalecimos logística y soporte técnico para llegar a más estados.",
  },
  {
    year: "2026",
    title: "Innovación continua",
    desc: "Mejoramos modelos y operación para que el negocio sea más rentable.",
  },
];

const WHY_DARMAX = [
  {
    title: "Modelo Híbrido",
    desc: "Mostrador + vending + limpieza: maximizamos tu alcance comercial y fuentes de ingreso.",
    icon: Droplet,
  },
  {
    title: "Control de inversión",
    desc: "Negocios inteligentes y escalables donde tú tienes el control real sobre cada peso ganado.",
    icon: CoinSproutIcon,
  },
  {
    title: "Visión escalable",
    desc: "Diseñamos sistemas que crecen conforme tus metas se expanden. El agua es tu oportunidad.",
    icon: Rocket,
  },
];

const VALORES = [
  {
    icon: ClipboardCheck,
    title: "Disciplina",
    desc: "Trabajamos con orden, enfoque y dedicación para alcanzar la excelencia en cada proceso.",
  },
  {
    icon: TrendingUp,
    title: "Constancia",
    desc: "Nos esforzamos día a día por mejorar, innovar y ofrecer soluciones de calidad.",
  },
  {
    icon: WaterHandIcon,
    title: "Responsabilidad",
    desc: "Cumplimos nuestros compromisos con profesionalismo, calidad y respeto hacia nuestros clientes.",
  },
  {
    icon: Puzzle,
    title: "Integridad",
    desc: "Actuamos con honestidad, transparencia y ética en cada decisión y relación comercial.",
  },
  {
    icon: Users,
    title: "Liderazgo",
    desc: "Inspiramos confianza e impulsamos la innovación, el crecimiento y la mejora continua.",
  },
  {
    icon: Handshake,
    title: "Compromiso",
    desc: "Nos dedicamos a brindar soluciones confiables, acompañando a nuestros clientes en cada etapa de su emprendimiento.",
  },
];

/* =========================================
   Motion Helpers
========================================= */
const ease = [0.22, 0.61, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.65, delay, ease },
});

/* =========================================
   Shared UI Primitives
========================================= */
const Container = ({ children, className = "" }) => (
  <div className={`max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 ${className}`}>
    {children}
  </div>
);

const Eyebrow = ({ children, centered = false, className = "" }) => (
  <div
    className={`inline-flex items-center gap-3.5 font-montserrat not-italic ${
      centered ? "justify-center" : ""
    } ${className}`}
  >
    {centered && (
      <span className="h-[1.5px] w-8 sm:w-10 bg-[#168387]/55 rounded-full shrink-0" aria-hidden="true" />
    )}
    <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase">
      {children}
    </span>
    <span className="h-[1.5px] w-8 sm:w-11 bg-[#168387]/55 rounded-full shrink-0" aria-hidden="true" />
  </div>
);

const Counter = ({ value, suffix = "", duration = 1.6 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });

  useEffect(() => {
    if (!isInView) return;
    const target = parseInt(value, 10);
    const controls = animate(0, target, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setCount(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

/* =========================================
   Main Page Component
========================================= */
export default function Nosotros() {
  const [activeDiff, setActiveDiff] = useState(0);
  const [activeValor, setActiveValor] = useState(2);

  return (
    <>
      <Helmet>
        <title>Nosotros | Darmax Agua - Conoce nuestra historia</title>
        <meta
          name="description"
          content="Conoce la historia de Darmax Agua y por qué somos tu mejor opción en tecnología vending de agua y emprendimiento automatizado."
        />
      </Helmet>

      <div className="min-h-screen bg-white text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
        {/* Degradado SVG compartido (mismo que "Negocio de Agua" en HeroBannerSlide) */}
        <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
          <defs>
            <linearGradient
              id="darmax-hero-gradient"
              gradientUnits="userSpaceOnUse"
              x1="2"
              y1="12"
              x2="22"
              y2="12"
            >
              <stop offset="0%" stopColor="#288EB9" />
              <stop offset="100%" stopColor="#1DB3BA" />
            </linearGradient>
          </defs>
        </svg>

        {/* =========================================
            SECTION 1: HERO + MÉTRICAS (PDF Page 1)
        ========================================= */}
        <section className="relative overflow-hidden bg-white pt-24 sm:pt-28 lg:pt-32 pb-16 lg:pb-24 font-montserrat not-italic">
          {/* Imagen derecha con recorte curvo amplio en escritorio */}
          <div
            className="hidden lg:block absolute top-0 right-0 bottom-0 w-[55%] xl:w-[53%] pointer-events-none select-none overflow-hidden"
            style={{ clipPath: "ellipse(95% 106% at 100% 96%)" }}
            aria-hidden="true"
          >
            <img
              src="/img/nosotros-hero-fachada.jpg"
              alt="Purificadora de Agua Darmax"
              loading="eager"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white via-white/45 to-transparent" />
          </div>

          <Container className="relative z-10">
            <div className="lg:max-w-[54%] xl:max-w-[52%] pt-2 sm:pt-4">
              <motion.div {...fadeUp(0)}>
                <Eyebrow>Nosotros</Eyebrow>
              </motion.div>

              <motion.h1
                {...fadeUp(0.08)}
                className="mt-4 text-3xl sm:text-5xl lg:text-[52px] xl:text-[58px] font-bold text-[#031638] leading-[1.1] tracking-tight font-montserrat not-italic"
              >
                Conoce nuestra
                <br />
                historia
              </motion.h1>

              <motion.p
                {...fadeUp(0.14)}
                className="mt-5 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-[440px] font-montserrat not-italic"
              >
                Porque emprender en el negocio del agua merece ser más simple,
                inteligente y alcanzable para todos.
              </motion.p>

              <motion.div {...fadeUp(0.2)} className="mt-8">
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="#historia"
                  className="inline-flex items-center gap-3 px-7 py-3.5 sm:px-8 sm:py-4 rounded-full bg-gradient-to-r from-[#072f5f] via-[#056d8f] to-[#00b8b8] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-[0_12px_28px_rgba(5,109,143,0.28)] hover:shadow-[0_16px_34px_rgba(5,109,143,0.36)] hover:brightness-105 transition-all group font-montserrat not-italic"
                >
                  <span>Conoce nuestra historia</span>
                  <ChevronRight className="w-4 h-4 stroke-[2.2] group-hover:translate-x-1 transition-transform" />
                </motion.a>
              </motion.div>
            </div>

            {/* Imagen responsiva en móvil/tablet */}
            <motion.div
              {...fadeUp(0.22)}
              className="lg:hidden mt-9 rounded-[2rem] overflow-hidden shadow-[0_16px_40px_rgba(3,22,56,0.12)] border border-slate-100 aspect-[4/3] sm:aspect-[16/10]"
            >
              <img
                src="/img/nosotros-hero-fachada.jpg"
                alt="Purificadora de Agua Darmax"
                loading="eager"
                className="w-full h-full object-cover object-center"
              />
            </motion.div>

            {/* Tarjetas de métricas sobrepuestas al borde izquierdo de la foto */}
            <div className="relative z-20 mt-8 lg:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 max-w-[700px]">
              {HERO_METRICS.map((metric, index) => {
                const Icon = metric.icon;
                return (
                  <motion.div
                    key={metric.title}
                    {...fadeUp(0.22 + index * 0.08)}
                    className="bg-white rounded-[1.5rem] px-5 py-6 text-center shadow-[0_14px_38px_rgba(3,22,56,0.09)] border border-slate-100/90 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(40,142,185,0.15)] transition-all duration-300 font-montserrat not-italic"
                  >
                    <div className="w-11 h-11 mx-auto rounded-xl bg-gradient-to-br from-[#064d75] via-[#057d9a] to-[#00b8b8] text-white flex items-center justify-center shadow-md shadow-cyan-900/15 mb-3.5">
                      <Icon className="w-5 h-5 stroke-[1.9]" />
                    </div>
                    <div className="text-3xl sm:text-[32px] font-bold text-[#031638] tracking-tight leading-none font-montserrat not-italic">
                      <Counter value={metric.value} suffix={metric.suffix} />
                    </div>
                    <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#168387] font-montserrat not-italic">
                      {metric.title}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 2: EL ORIGEN + VISIÓN/MISIÓN + PROMESA (PDF Page 2)
        ========================================= */}
        <section
          id="historia"
          className="py-16 sm:py-24 bg-[#fbfdff] scroll-mt-20 font-montserrat not-italic"
        >
          <Container>
            <motion.div {...fadeUp(0)}>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-bold tracking-tight leading-[1.15] text-[#031638] font-montserrat not-italic">
                El origen de{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                  Darmax Agua
                </span>
              </h2>
              <Eyebrow className="mt-2.5">Nuestra trayectoria</Eyebrow>
            </motion.div>

            <div className="mt-10 lg:mt-12 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Historia en 4 párrafos */}
              <motion.div
                {...fadeUp(0.1)}
                className="lg:col-span-6 space-y-5 text-sm sm:text-base font-normal text-slate-600 leading-relaxed font-montserrat not-italic"
              >
                <p>
                  Darmax nació con un sueño: transformar la manera en que las
                  personas acceden al agua y a productos esenciales, creando
                  soluciones que generen bienestar y nuevas oportunidades.
                  Detrás de este sueño está{" "}
                  <strong className="text-[#031638] font-bold">
                    Maximiliano
                  </strong>
                  , un joven emprendedor que, con solo 17 años, se inició en la
                  venta de purificadores caseros y suministros para
                  purificadoras.
                </p>
                <p>
                  Su curiosidad y determinación lo llevaron a conocer a fondo el
                  negocio, hasta descubrir el potencial de las máquinas vending
                  de agua purificada. Fue entonces cuando comprendió que este
                  modelo no solo resolvía una necesidad básica, sino que abría
                  la puerta al emprendimiento local.
                </p>
                <p>
                  Con los ahorros generados por su trabajo y el apoyo de su
                  familia, adquirió su primera purificadora:{" "}
                  <strong className="text-[#031638] font-bold">DARMAX</strong>.
                  Desde entonces, diseñar soluciones a la medida se convirtió en
                  su filosofía, y conectar con las personas, en su mayor
                  fortaleza. Hoy, esa visión sigue viva en cada producto y
                  servicio de Darmax.
                </p>
                <p>
                  Más que vender tecnología, creamos oportunidades. Impulsamos a
                  personas a emprender, a cuidar el agua y a mejorar su entorno,
                  con disciplina, integridad, compromiso y pasión. En Darmax
                  creemos que, con las herramientas correctas, una sola idea
                  puede cambiar una vida, y una vida puede transformar una
                  comunidad.
                </p>
              </motion.div>

              {/* Derecha: Visión, Misión y Nuestra Promesa */}
              <div className="lg:col-span-6 flex flex-col gap-6">
                <div className="grid sm:grid-cols-2 gap-5">
                  {VISION_MISION.map((card, i) => {
                    const Icon = card.icon;
                    return (
                      <motion.div
                        key={card.title}
                        {...fadeUp(0.12 + i * 0.08)}
                        className="bg-white rounded-[1.5rem] p-6 sm:p-7 shadow-[0_14px_40px_rgba(3,22,56,0.075)] border border-slate-100/90 hover:-translate-y-1 hover:shadow-[0_18px_46px_rgba(40,142,185,0.13)] transition-all duration-300 flex flex-col font-montserrat not-italic"
                      >
                        <div className="flex items-center gap-4 mb-5">
                          <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-[#E0F8F9] flex items-center justify-center shrink-0">
                            <Icon
                              className="w-9 h-9 sm:w-10 sm:h-10 stroke-[1.75]"
                              stroke="url(#darmax-hero-gradient)"
                            />
                          </div>
                          <h3 className="text-xl sm:text-2xl font-bold text-[#031638] tracking-tight font-montserrat not-italic">
                            {card.title}
                          </h3>
                        </div>
                        <p className="text-slate-600 text-sm sm:text-[15px] font-normal leading-relaxed font-montserrat not-italic">
                          {card.description}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Banner oscuro Nuestra Promesa */}
                <motion.div
                  {...fadeUp(0.28)}
                  className="bg-gradient-to-r from-[#04374a] via-[#054559] to-[#064e62] rounded-[1.5rem] px-6 py-6 sm:px-8 sm:py-7 text-white shadow-[0_16px_38px_rgba(4,55,74,0.22)] flex items-center gap-5 sm:gap-6 font-montserrat not-italic"
                >
                  <div className="shrink-0 text-white">
                    <Award className="w-12 h-12 sm:w-14 sm:h-14 stroke-[1.4]" />
                  </div>
                  <div className="w-px h-14 bg-white/25 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block text-[#22c7c9] text-xs font-bold uppercase tracking-[0.2em] font-montserrat not-italic">
                      Nuestra promesa
                    </span>
                    <p className="mt-1.5 text-lg sm:text-xl font-bold leading-snug text-white font-montserrat not-italic">
                      Impulsamos sueños, construimos{" "}
                      <span className="relative inline-block">
                        negocios.
                        <BrushUnderline className="w-full h-2.5 -mt-0.5" />
                      </span>
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 3: LO HACEMOS DIFERENTE (PDF Page 3)
        ========================================= */}
        <section className="py-20 sm:py-28 bg-white font-montserrat not-italic">
          <Container>
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Izquierda: Titular grande + subrayado curvo */}
              <motion.div {...fadeUp(0)} className="lg:col-span-5">
                <h2 className="tracking-tight leading-[1.1] font-montserrat not-italic">
                  <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-[46px] xl:text-[52px] font-bold text-[#031638]">
                    Lo hacemos
                  </span>
                  <span className="inline-block text-4xl sm:text-5xl md:text-6xl lg:text-[54px] xl:text-[60px] font-bold bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent pb-1">
                    diferente
                  </span>
                </h2>
                <div className="pl-20 sm:pl-32 -mt-1">
                  <BrushUnderline className="w-36 sm:w-44 h-3.5" />
                </div>

                <p className="mt-6 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-md font-montserrat not-italic">
                  Creamos oportunidades reales para que más personas construyan
                  un negocio propio y rentable, con tecnología, respaldo y
                  acompañamiento experto.
                </p>
              </motion.div>

              {/* Derecha: 3 tarjetas horizontales (primera destacada por defecto) */}
              <div className="lg:col-span-7 space-y-5">
                {DIFFERENTIALS.map((item, idx) => {
                  const Icon = item.icon;
                  const isFeatured = activeDiff === idx;
                  return (
                    <motion.div
                      key={item.title}
                      {...fadeUp(0.08 * idx)}
                      onMouseEnter={() => setActiveDiff(idx)}
                      onClick={() => setActiveDiff(idx)}
                      className={`relative overflow-hidden rounded-[1.5rem] px-6 py-6 sm:px-8 sm:py-7 flex items-center gap-5 sm:gap-6 cursor-pointer bg-white border transition-[border-color,box-shadow] duration-300 font-montserrat not-italic ${
                        isFeatured
                          ? "border-transparent shadow-[0_18px_42px_rgba(4,104,143,0.24)]"
                          : "border-slate-100 shadow-[0_12px_34px_rgba(3,22,56,0.07)] hover:shadow-[0_16px_38px_rgba(40,142,185,0.12)]"
                      }`}
                    >
                      {/* Fondo degradado con transición de opacidad sin mover ni agrandar la tarjeta */}
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00b5b8] via-[#037899] to-[#063f6d] transition-opacity duration-300 ${
                          isFeatured ? "opacity-100" : "opacity-0"
                        }`}
                        aria-hidden="true"
                      />

                      {/* Acentos geométricos diagonales pegados al borde derecho e inferior */}
                      <svg
                        viewBox="0 0 600 140"
                        preserveAspectRatio="none"
                        className={`pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-300 ${
                          isFeatured ? "opacity-100" : "opacity-0"
                        }`}
                        aria-hidden="true"
                      >
                        <polygon
                          points="290,140 600,56 600,140"
                          fill="#1dd1d1"
                          fillOpacity="0.24"
                        />
                        <polygon
                          points="405,140 600,88 600,140"
                          fill="#36e2df"
                          fillOpacity="0.30"
                        />
                      </svg>

                      <div
                        className={`relative z-10 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shrink-0 transition-colors duration-300 ${
                          isFeatured ? "text-white" : "text-[#007c89]"
                        }`}
                      >
                        <Icon className="w-10 h-10 sm:w-11 sm:h-11 stroke-[1.6]" />
                      </div>

                      <div
                        className={`relative z-10 w-px h-14 shrink-0 transition-colors duration-300 ${
                          isFeatured ? "bg-white/25" : "bg-slate-200"
                        }`}
                        aria-hidden="true"
                      />

                      <div className="relative z-10 min-w-0">
                        <h3
                          className={`text-lg sm:text-xl font-bold tracking-tight transition-colors duration-300 font-montserrat not-italic ${
                            isFeatured ? "text-white" : "text-[#031638]"
                          }`}
                        >
                          {item.title}
                        </h3>
                        <p
                          className={`mt-1 text-sm sm:text-[15px] font-normal leading-relaxed transition-colors duration-300 font-montserrat not-italic ${
                            isFeatured ? "text-white/90" : "text-slate-600"
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 4: TRAYECTORIA / NUESTRA EVOLUCIÓN (Opción A)
        ========================================= */}
        <section className="py-20 sm:py-24 bg-[#fbfdff] overflow-hidden relative font-montserrat not-italic">
          <Container>
            {/* Cabecera + frase e imagen destacada */}
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-14 sm:mb-16">
              <div className="lg:col-span-6 font-montserrat not-italic">
                <motion.div {...fadeUp(0)} className="text-center lg:text-left">
                  <Eyebrow>Trayectoria</Eyebrow>
                  <h2 className="mt-2.5 text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-bold text-[#031638] tracking-tight leading-[1.15] font-montserrat not-italic">
                    Nuestra{" "}
                    <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                      evolución
                    </span>
                  </h2>
                  <p className="mt-2.5 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed font-montserrat not-italic">
                    Un camino de innovación constante para tu éxito.
                  </p>
                </motion.div>

                <motion.div
                  {...fadeUp(0.16)}
                  className="mt-7 p-6 sm:p-7 rounded-[2rem] bg-[#F0FCFF] border border-[#c4eef5] shadow-sm max-w-xl mx-auto lg:mx-0 font-montserrat not-italic"
                >
                  <p className="text-base sm:text-lg font-bold leading-snug text-[#031638] text-center lg:text-left font-montserrat not-italic">
                    “Mientras otros venden equipos, nosotros construimos negocios.”
                  </p>
                  <div className="mt-3 w-12 h-1 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-full mx-auto lg:mx-0" />
                </motion.div>
              </div>

              <motion.div
                {...fadeUp(0.12)}
                className="lg:col-span-6 relative flex justify-center lg:justify-end"
              >
                <div className="relative group w-full max-w-md lg:max-w-lg">
                  <div className="relative aspect-[16/10] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl shadow-[#031638]/10 border-4 border-[#F0FCFF] bg-[#031638]">
                    <img
                      src="/img/nosotros-evolucion-noche.jpg"
                      alt="Purificadora Darmax iluminada de noche"
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#031638]/35 via-transparent pointer-events-none" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Línea de tiempo horizontal */}
            <div className="relative font-montserrat not-italic">
              <div
                className="hidden lg:block absolute top-7 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#288EB9]/25 via-[#1DB3BA]/75 to-[#288EB9]/25 rounded-full pointer-events-none z-0"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                {TIMELINE.map((item, idx) => (
                  <motion.div
                    key={item.year}
                    {...fadeUp(0.08 * idx)}
                    className="group flex flex-col items-center text-center font-montserrat not-italic"
                  >
                    <div className="w-14 h-14 rounded-full bg-white border-2 border-[#288EB9] flex items-center justify-center shadow-md shadow-cyan-900/10 group-hover:bg-gradient-to-r group-hover:from-[#288EB9] group-hover:to-[#1DB3BA] group-hover:border-transparent group-hover:scale-110 transition-all duration-300 z-10 font-montserrat not-italic">
                      <span className="font-bold text-[#168387] group-hover:text-white text-sm transition-colors font-montserrat not-italic">
                        {item.year}
                      </span>
                    </div>

                    <div className="mt-4 w-full flex-1 p-6 rounded-[1.75rem] bg-white border border-slate-200/80 shadow-[0_8px_24px_rgba(3,22,56,0.055)] group-hover:border-[#288EB9]/45 group-hover:shadow-[0_12px_30px_rgba(40,142,185,0.12)] group-hover:-translate-y-1 transition-all duration-300 flex flex-col justify-start font-montserrat not-italic">
                      <h3 className="text-base sm:text-lg font-bold text-[#031638] group-hover:text-[#288EB9] mb-1.5 transition-colors font-montserrat not-italic">
                        {item.title}
                      </h3>
                      <p className="text-slate-600 font-normal text-xs sm:text-sm leading-relaxed font-montserrat not-italic">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 5: PROPUESTA DE VALOR (PDF Page 5)
        ========================================= */}
        <section className="py-20 sm:py-28 bg-white font-montserrat not-italic">
          <Container>
            <motion.div {...fadeUp(0)} className="text-center max-w-5xl xl:max-w-6xl mx-auto">
              <Eyebrow centered>Propuesta de valor</Eyebrow>
              <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl lg:text-[46px] xl:text-[52px] font-bold tracking-tight leading-[1.15] text-[#031638] font-montserrat not-italic">
                ¿Por qué{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                  Darmax
                </span>{" "}
                es tu mejor opción?
              </h2>
              <p className="mt-4 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-2xl mx-auto font-montserrat not-italic">
                Impulsamos emprendedores con tecnología inteligente y
                acompañamiento real.
              </p>
            </motion.div>

            <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
              {WHY_DARMAX.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    {...fadeUp(0.08 * idx)}
                    className="bg-white rounded-[1.75rem] px-7 py-9 sm:px-8 sm:py-10 text-center shadow-[0_14px_40px_rgba(3,22,56,0.08)] border border-slate-100/90 hover:-translate-y-1.5 hover:shadow-[0_20px_46px_rgba(40,142,185,0.14)] transition-all duration-300 flex flex-col items-center font-montserrat not-italic"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#063a68] via-[#047194] to-[#00b5b8] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(4,113,148,0.24)] mb-6">
                      <Icon className="w-8 h-8 stroke-[1.75]" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#031638] tracking-tight font-montserrat not-italic">
                      {card.title}
                    </h3>
                    <div
                      className="w-10 h-[2.5px] rounded-full bg-[#1DB3BA] my-4"
                      aria-hidden="true"
                    />
                    <p className="text-slate-600 text-sm sm:text-[15px] font-normal leading-relaxed font-montserrat not-italic">
                      {card.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 6: NUESTRA ESENCIA / VALORES (PDF Page 6)
        ========================================= */}
        <section className="py-20 sm:py-28 bg-[#fbfdff] font-montserrat not-italic">
          <Container>
            <motion.div {...fadeUp(0)} className="max-w-2xl">
              <Eyebrow>Nuestra esencia</Eyebrow>
              <h2 className="mt-2.5 text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-bold tracking-tight leading-[1.15] text-[#031638] font-montserrat not-italic">
                Lo que nos{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                  mueve
                </span>
              </h2>
              <p className="mt-3.5 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed font-montserrat not-italic">
                Nuestros valores se reflejan en cada proyecto, cada instalación
                y cada negocio que ayudamos a crecer.
              </p>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {VALORES.map((valor, idx) => {
                const Icon = valor.icon;
                const isFeatured = activeValor === idx;
                return (
                  <motion.div
                    key={valor.title}
                    {...fadeUp(0.06 * idx)}
                    onMouseEnter={() => setActiveValor(idx)}
                    onClick={() => setActiveValor(idx)}
                    className={`relative overflow-hidden rounded-[1.5rem] p-6 sm:p-7 flex flex-col justify-between cursor-pointer bg-white border transition-[border-color,box-shadow] duration-300 font-montserrat not-italic ${
                      isFeatured
                        ? "border-transparent shadow-[0_18px_42px_rgba(4,104,143,0.24)]"
                        : "border-slate-100/90 shadow-[0_12px_36px_rgba(3,22,56,0.07)] hover:shadow-[0_16px_40px_rgba(40,142,185,0.13)]"
                    }`}
                  >
                    {/* Fondo degradado suave por opacidad sin provocar saltos ni crecimiento en hover */}
                    <div
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-[#063968] via-[#047696] to-[#00b8b8] transition-opacity duration-300 ${
                        isFeatured ? "opacity-100" : "opacity-0"
                      }`}
                      aria-hidden="true"
                    />

                    <div className="relative z-10">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 transition-colors duration-300 ${
                            isFeatured
                              ? "bg-white/15 text-white border-white/20"
                              : "bg-[#E0F8F9] text-[#007c89] border-transparent"
                          }`}
                        >
                          <Icon className="w-8 h-8 sm:w-9 sm:h-9 stroke-[1.75]" />
                        </div>
                        <h3
                          className={`text-lg sm:text-xl font-bold tracking-tight transition-colors duration-300 font-montserrat not-italic ${
                            isFeatured ? "text-white" : "text-[#031638]"
                          }`}
                        >
                          {valor.title}
                        </h3>
                      </div>

                      <p
                        className={`mt-4 sm:pl-[80px] text-sm font-normal leading-relaxed transition-colors duration-300 font-montserrat not-italic ${
                          isFeatured ? "text-white/90" : "text-slate-600"
                        }`}
                      >
                        {valor.desc}
                      </p>
                    </div>

                    <div className="relative z-10 mt-6 sm:pl-[80px]">
                      <div
                        className={`w-7 h-[2.5px] rounded-full transition-colors duration-300 ${
                          isFeatured ? "bg-white/80" : "bg-[#1DB3BA]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 7: CTA FINAL (PDF Page 7)
        ========================================= */}
        <section className="py-16 sm:py-24 bg-white font-montserrat not-italic">
          <Container>
            <motion.div
              {...fadeUp(0)}
              className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3.5rem] bg-gradient-to-br from-[#00b8b8] via-[#047b9c] to-[#0a3e73] px-6 py-12 sm:px-14 sm:py-16 text-center text-white shadow-[0_22px_55px_rgba(5,69,108,0.22)] font-montserrat not-italic"
            >
              <div className="relative z-10 max-w-3xl mx-auto">
                <span className="block text-white/90 text-xs sm:text-sm font-bold uppercase tracking-[0.22em] font-montserrat not-italic">
                  Alianzas que crecen
                </span>

                <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white font-montserrat not-italic">
                  Más que clientes, aliados
                </h2>

                <p className="mt-4 text-white/90 text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-xl mx-auto font-montserrat not-italic">
                  Acompañamos a cada emprendedor en la construcción de un
                  negocio pensado para crecer.
                </p>

                <div className="mt-7 mb-8">
                  <span className="inline-block px-6 py-2.5 sm:px-8 sm:py-3 rounded-full bg-white/15 backdrop-blur-sm text-white font-bold uppercase tracking-[0.14em] text-[11px] sm:text-xs font-montserrat not-italic">
                    Porque cuando tu negocio crece, nosotros también
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Link
                      to="/contacto"
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 sm:px-8 sm:py-4 rounded-xl bg-[#041226] hover:bg-[#071d3a] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-lg transition-all group font-montserrat not-italic"
                    >
                      <span>Inicia tu proyecto</span>
                      <ChevronRight className="w-4 h-4 stroke-[2.2] group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </motion.div>

                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href="https://wa.me/525519655369"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-7 py-3.5 sm:px-8 sm:py-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-sm text-white font-bold text-xs uppercase tracking-[0.14em] transition-all font-montserrat not-italic"
                  >
                    Hablar con un asesor
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </Container>
        </section>
      </div>
    </>
  );
}
