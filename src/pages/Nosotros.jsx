import React, { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { animate, motion, useInView, useScroll, useTransform } from "framer-motion";
import {
  ArrowRightIcon,
  ArrowTrendingUpIcon,
  BeakerIcon,
  BriefcaseIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  ClipboardDocumentCheckIcon,
  CpuChipIcon,
  GlobeAltIcon,
  RocketLaunchIcon,
  ScaleIcon,
  SparklesIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { Handshake } from "lucide-react";
import { optimizeCloudinaryUrl } from "../utils/cloudinary";

/* =========================================
   Data Constants
========================================= */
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
    year: "2025",
    title: "Innovación continua",
    desc: "Mejoramos modelos y operación para que el negocio sea más rentable.",
  },
];

const VALORES = [
  {
    icon: ClipboardDocumentCheckIcon,
    t: "Disciplina",
    d: "Mantenemos un enfoque riguroso y ordenado en todas nuestras acciones para garantizar resultados consistentes y de calidad, impulsando la mejora continua.",
  },
  {
    icon: ArrowTrendingUpIcon,
    t: "Constancia",
    d: "Nos esforzamos día a día para superar desafíos, alcanzar nuestras metas y mantenernos en la vanguardia tecnológica del sector.",
  },
  {
    icon: BriefcaseIcon,
    t: "Responsabilidad",
    d: "Asumimos con seriedad nuestro compromiso con clientes, colaboradores y el medio ambiente, desarrollando soluciones que promueven un uso consciente y sostenible del agua.",
  },
  {
    icon: ScaleIcon,
    t: "Integridad",
    d: "Actuamos con honestidad y ética, construyendo relaciones basadas en la confianza, la transparencia y el respeto mutuo.",
  },
  {
    icon: UserGroupIcon,
    t: "Liderazgo",
    d: "Inspiramos y guiamos con visión, motivando a nuestro equipo y comunidad hacia la innovación, el éxito sostenible y la excelencia en el servicio.",
  },
  {
    icon: Handshake,
    t: "Compromiso",
    d: "Estamos dedicados a cumplir nuestras promesas, brindando productos y servicios de calidad que aportan valor real y duradero a quienes confían en nosotros.",
  },
];

const HERO_GALLERY = [
  {
    img: "/img/trabajos/Darmax.webp",
    alt: "Purificadora de Agua Darmax y reparto a domicilio",
  },
  {
    img: "/img/Historia2.webp",
    alt: "Sucursal Darmax Agua Mostrador y Vending 24/7",
  },
  {
    img: "/img/trabajos/Dentro.webp",
    alt: "Interior de planta purificadora y filtración Darmax",
  },
  {
    img: "/img/trabajos/trabajos1.webp",
    alt: "Instalación híbrida de vending de agua y productos de limpieza",
  },
  {
    img: "/img/trabajos/dentro2.webp",
    alt: "Área de lavado y llenado en acero inoxidable Darmax",
  },
  {
    img: "/img/trabajos/trabajos2.webp",
    alt: "Planta purificadora y almacenamiento Darmax",
  },
  {
    img: "/img/trabajos/trabajos7.webp",
    alt: "Punto de venta Darmax operando 24/7",
  },
];

const DIFFERENTIALS = [
  {
    t: "Personalización Real",
    d: "Tú eliges cómo construir tu negocio según tu zona y objetivos.",
    icon: SparklesIcon,
    step: "01",
  },
  {
    t: "Enfoque en Rentabilidad",
    d: "Herramientas para entender cuánto ganas, no solo cuánto inviertes.",
    icon: ChartBarIcon,
    step: "02",
  },
  {
    t: "Tecnología 24/7",
    d: "Modelos automatizados adaptados al mercado actual.",
    icon: CpuChipIcon,
    step: "03",
  },
];

const WHY_DARMAX = [
  {
    title: "Modelo Híbrido",
    desc: "Mostrador + vending + limpieza: maximizamos tu alcance comercial y fuentes de ingreso.",
    icon: GlobeAltIcon,
    delay: 0.15,
  },
  {
    title: "Control de Inversión",
    desc: "Negocios inteligentes y escalables donde tú tienes el control real sobre cada peso ganado.",
    icon: CheckBadgeIcon,
    delay: 0.3,
  },
  {
    title: "Visión Escalable",
    desc: "Diseñamos sistemas que crecen conforme tus metas se expanden. El agua es tu oportunidad.",
    icon: RocketLaunchIcon,
    delay: 0.45,
  },
];

/* =========================================
   Motion helpers
========================================= */
const ease = [0.22, 0.61, 0.36, 1];

const fadeUp = (d = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.7, delay: d, ease },
});

/* =========================================
   Componentes UI (Identidad Darmax)
========================================= */
const HoverGradientOverlay = () => (
  <>
    <div className="absolute inset-0 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />
    <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px] transition-opacity duration-500 pointer-events-none z-0" />
  </>
);

const SectionBackground = ({
  src,
  alt,
  topFadeClass = "",
  bottomFadeClass = "",
  imageOpacity = "opacity-90",
}) => (
  <>
    <div className="absolute inset-0 z-0 pointer-events-none">
      <img
        src={optimizeCloudinaryUrl(src, 1920)}
        alt={alt}
        className={`w-full h-full object-cover object-center ${imageOpacity}`}
      />
    </div>
    {topFadeClass && (
      <div
        className={`absolute -top-px inset-x-0 h-16 sm:h-24 pointer-events-none z-10 ${topFadeClass}`}
        aria-hidden="true"
      />
    )}
    {bottomFadeClass && (
      <div
        className={`absolute -bottom-px inset-x-0 h-16 sm:h-24 pointer-events-none z-10 ${bottomFadeClass}`}
        aria-hidden="true"
      />
    )}
  </>
);

const Container = ({ children, className = "" }) => (
  <div className={["max-w-7xl mx-auto px-5 sm:px-10", className].join(" ")}>
    {children}
  </div>
);

const SectionHeader = ({
  eyebrow,
  titleStart,
  titleHighlight,
  subtitle,
  align = "center",
  dark = false,
}) => {
  const alignClasses =
    align === "left"
      ? "text-center lg:text-left"
      : "text-center mx-auto";

  return (
    <motion.div
      {...fadeUp(0)}
      className={`max-w-4xl font-montserrat not-italic ${alignClasses}`}
    >
      <span
        className={`font-montserrat not-italic font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block ${
          dark ? "text-[#24d4da]" : "text-[#168387]"
        }`}
      >
        {eyebrow}
      </span>
      <h2 className="font-montserrat not-italic text-3xl sm:text-5xl font-bold tracking-tight leading-tight mb-3 sm:mb-4">
        <span className={dark ? "text-white" : "text-[#031638]"}>
          {titleStart}{" "}
        </span>
        {titleHighlight && (
          <span
            className={`bg-clip-text text-transparent inline-block pb-1.5 -mb-1.5 ${
              dark
                ? "bg-gradient-to-r from-[#24d4da] to-[#8ff5f8]"
                : "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA]"
            }`}
          >
            {titleHighlight}
          </span>
        )}
      </h2>
      {subtitle && (
        <p
          className={`font-montserrat not-italic text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-2xl ${
            align === "center" ? "mx-auto" : "mx-auto lg:mx-0"
          } ${dark ? "text-cyan-50/85" : "text-slate-600"}`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};

const Counter = ({ value, suffix = "", duration = 1.8 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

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
    <span ref={ref} className="font-montserrat not-italic tabular-nums">
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

const MetricCard = ({ title, value, suffix, icon: Icon, delay = 0 }) => (
  <motion.div
    {...fadeUp(delay)}
    className="relative p-7 sm:p-8 rounded-[2rem] bg-white/90 border border-[#c4eef5] shadow-lg shadow-cyan-900/5 group overflow-hidden backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#288EB9]/50 font-montserrat not-italic"
  >
    <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#F0FCFF] rounded-full group-hover:scale-125 transition-transform duration-700" />
    <div className="relative z-10 flex flex-col items-center text-center font-montserrat not-italic">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white flex items-center justify-center mb-5 shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform">
        <Icon className="w-7 h-7 stroke-[1.8]" />
      </div>
      <div className="text-4xl md:text-5xl font-extrabold text-[#031638] tracking-tight mb-1.5 font-montserrat not-italic">
        <Counter value={value} suffix={suffix} />
      </div>
      <p className="text-[#168387] font-bold uppercase tracking-[0.18em] text-[11px] font-montserrat not-italic">
        {title}
      </p>
    </div>
  </motion.div>
);

const WhyCard = ({ title, desc, icon: Icon, index = 0, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 26 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.7, delay, ease }}
    className="group relative p-5 sm:p-6 max-w-[320px] md:max-w-none w-full mx-auto rounded-2xl sm:rounded-[1.75rem] bg-white border-[0.5px] border-slate-200/80 hover:border-slate-300 transition-all duration-500 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-xl hover:shadow-cyan-950/10 hover:-translate-y-1.5 flex flex-col justify-between font-montserrat not-italic"
  >
    <div className="flex flex-row-reverse items-start justify-between gap-3.5 sm:flex-col sm:gap-0 sm:justify-start w-full">
      <div className="w-16 h-16 rounded-full flex items-center justify-center mb-0 sm:mb-5 bg-[#E0F8F9] text-[#288EB9] group-hover:scale-105 transition-transform duration-300 shadow-xs shrink-0 font-montserrat not-italic mt-0.5 sm:mt-0">
        <Icon className="w-8 h-8 stroke-[1.8]" />
      </div>
      <div className="flex-1 text-left pr-1 sm:pr-0">
        <h3 className="text-[19px] sm:text-xl font-bold text-[#031638] mb-1.5 sm:mb-2 tracking-tight font-montserrat not-italic group-hover:text-[#288EB9] transition-colors duration-300 leading-tight">
          {title}
        </h3>
        <p className="text-slate-600 text-[13px] sm:text-[13.5px] leading-relaxed font-normal font-montserrat not-italic">
          {desc}
        </p>
      </div>
    </div>

    <div className="mt-4 sm:mt-5 flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2 font-montserrat not-italic">
      <div className="h-px w-6 sm:w-8 bg-[#288EB9]/40 group-hover:w-10 transition-all duration-300" />
      <span className="text-[11.5px] sm:text-xs font-bold uppercase tracking-widest text-[#288EB9] font-montserrat not-italic">
        Ventaja 0{index + 1}
      </span>
    </div>
  </motion.div>
);

export default function Nosotros() {
  const { scrollYProgress } = useScroll();
  const scaleImage = useTransform(scrollYProgress, [0, 0.3], [1, 1.04]);

  return (
    <>
      <Helmet>
        <title>Nosotros | Darmax Agua - Más que máquinas, construimos negocios</title>
        <meta
          name="description"
          content="Descubre la historia de Darmax y por qué somos tu mejor opción en tecnología vending de agua y emprendimiento automatizado."
        />
      </Helmet>

      <div className="min-h-screen bg-[#fbfbfd] text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
        {/* SECTION 1: HERO EDITORIAL + CINTA TRANSPORTADORA */}
        <section className="relative pt-24 pb-12 lg:pt-28 lg:pb-16 overflow-hidden bg-white font-montserrat not-italic">
          <SectionBackground
            src="/img/fondo-nosotros-hero.webp"
            alt="Fondo Darmax Agua"
            imageOpacity="opacity-95"
            topFadeClass="bg-gradient-to-b from-white/45 via-transparent to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
          />

          {/* Bloque editorial centrado */}
          <Container className="relative z-10 font-montserrat not-italic">
            <motion.div
              {...fadeUp(0)}
              className="max-w-5xl xl:max-w-6xl mx-auto text-center font-montserrat not-italic"
            >
              <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-3 block">
                Nuestra Filosofía
              </span>

              <h1 className="font-montserrat not-italic text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-bold tracking-tight leading-[1.22] text-[#031638]">
                Darmax Agua comenzó con una idea clara:{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-2 -mb-2">
                  Reinventar la manera de emprender en el negocio del agua.
                </span>
              </h1>

              <p className="mt-4 sm:mt-5 text-slate-600 font-montserrat not-italic text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
                Porque emprender en el negocio del agua merece ser más simple, inteligente y alcanzable para todos.
              </p>

              <div className="mt-7 sm:mt-8 flex justify-center font-montserrat not-italic">
                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  href="#historia"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 sm:px-8 sm:py-4 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-[0_10px_28px_rgba(40,142,185,0.28)] hover:shadow-[0_14px_32px_rgba(40,142,185,0.38)] hover:brightness-105 transition-all group font-montserrat not-italic"
                >
                  <span>CONOCE NUESTRA HISTORIA</span>
                  <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </motion.a>
              </div>
            </motion.div>
          </Container>

          {/* Cinta transportadora continua de instalaciones y trabajos reales */}
          <style>{`
            @keyframes darmaxConveyor {
              0% { transform: translate3d(0, 0, 0); }
              100% { transform: translate3d(-50%, 0, 0); }
            }
          `}</style>
          <div className="relative z-10 mt-10 sm:mt-14 max-w-[96rem] mx-auto px-2 sm:px-6 overflow-hidden group/belt [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
            <div
              className="flex w-max py-2 group-hover/belt:[animation-play-state:paused]"
              style={{ animation: "darmaxConveyor 58s linear infinite" }}
            >
              {[...HERO_GALLERY, ...HERO_GALLERY].map((photo, i) => (
                <div key={`${photo.img}-${i}`} className="pr-3.5 sm:pr-5 shrink-0">
                  <div className="group relative w-[240px] sm:w-[300px] md:w-[330px] h-[175px] sm:h-[215px] md:h-[235px] rounded-[1.5rem] sm:rounded-[1.75rem] overflow-hidden border-2 border-white/95 shadow-[0_12px_30px_rgba(3,22,56,0.10)] bg-[#e9f5fb]">
                    <img
                      src={photo.img}
                      alt={photo.alt}
                      loading="eager"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#031638]/18 via-transparent to-transparent" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: MÉTRICAS */}
        <section className="py-14 sm:py-20 bg-[#fbfbfd] relative font-montserrat not-italic">
          <Container>
            <div className="grid md:grid-cols-3 gap-6 sm:gap-8 font-montserrat not-italic">
              <MetricCard
                title="Equipos Instalados"
                value="350"
                suffix="+"
                icon={CheckBadgeIcon}
                delay={0.1}
              />
              <MetricCard
                title="Negocios Rentables"
                value="280"
                suffix="+"
                icon={ChartBarIcon}
                delay={0.2}
              />
              <MetricCard
                title="Litros Purificados"
                value="10"
                suffix="M+"
                icon={BeakerIcon}
                delay={0.3}
              />
            </div>
          </Container>
        </section>

        {/* SECTION 3: HISTORIA / ORIGEN */}
        <section
          id="historia"
          className="py-20 sm:py-24 bg-[#f8fafc] relative overflow-hidden font-montserrat not-italic"
        >
          <SectionBackground
            src="https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_4_bvpiur.png"
            alt="Fondo Trayectoria Darmax"
            imageOpacity="opacity-90"
            topFadeClass="bg-gradient-to-b from-[#fbfbfd] via-[#fbfbfd]/75 to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
          />

          <Container className="relative z-10 font-montserrat not-italic">
            {/* Fila superior: Historia a la izquierda y logo Darmax a la derecha */}
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-7 font-montserrat not-italic">
                <SectionHeader
                  eyebrow="Nuestra Trayectoria"
                  titleStart="El origen de"
                  titleHighlight="Darmax"
                  align="left"
                />

                <motion.div
                  {...fadeUp(0.15)}
                  className="mt-5 space-y-4 text-sm sm:text-base text-slate-600 font-normal leading-relaxed text-center lg:text-left font-montserrat not-italic"
                >
                  <p>
                    Darmax nació con un sueño: transformar la manera en que las personas acceden al agua y a productos esenciales, creando soluciones que generen bienestar y nuevas oportunidades. Detrás de este sueño está{" "}
                    <strong className="text-[#031638] font-bold">Max</strong>, un joven emprendedor que, con solo 17 años, se inició en la venta de purificadores caseros y suministros para purificadoras. Su curiosidad y determinación lo llevaron a conocer a fondo el negocio, hasta descubrir el potencial de las máquinas vending de agua purificada. Fue entonces cuando comprendió que este modelo no solo resolvía una necesidad básica, sino que abría la puerta al emprendimiento local.
                  </p>
                  <p>
                    Con los ahorros generados por su trabajo y el apoyo de su familia, adquirió su primera purificadora:{" "}
                    <strong className="text-[#168387] font-bold">DARMAX</strong>. Desde entonces, diseñar soluciones a la medida se convirtió en su filosofía, y conectar con las personas, en su mayor fortaleza. Hoy, esa visión sigue viva en cada producto y servicio de Darmax.
                  </p>
                  <p>
                    Más que vender tecnología, creamos oportunidades. Impulsamos a personas a emprender, a cuidar el agua y a mejorar su entorno, con disciplina, integridad, compromiso y pasión. En Darmax creemos que, con las herramientas correctas, una sola idea puede cambiar una vida, y una vida puede transformar una comunidad.
                  </p>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="lg:col-span-5 relative flex items-center justify-center"
              >
                <div className="absolute w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] bg-[#CAEAEF]/75 blur-[90px] rounded-full" />
                <motion.img
                  animate={{ y: [0, -12, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  src="/img/darmaxfoto.png"
                  className="relative z-10 w-full max-w-[260px] sm:max-w-xs lg:max-w-sm drop-shadow-2xl"
                  alt="Darmax Agua"
                />
              </motion.div>
            </div>

            {/* Fila inferior: Misión, Visión y Nuestra promesa */}
            <div className="mt-12 sm:mt-14 grid md:grid-cols-2 gap-6 font-montserrat not-italic">
              {[
                {
                  t: "Misión",
                  d: "Ser líderes en innovación, desarrollo, venta, distribución y mantenimiento de máquinas vending automáticas de alta calidad. En Darmax, empoderamos a emprendedores a través de modelos de negocio rentables y sostenibles. Nos comprometemos a ser un socio confiable y accesible, garantizando la satisfacción de nuestros clientes mediante un servicio excepcional, contribuyendo a mejorar la calidad de vida de las familias mexicanas al facilitar el acceso práctico a productos esenciales.",
                  icon: RocketLaunchIcon,
                },
                {
                  t: "Visión",
                  d: "Ser una empresa referente en tecnología de vanguardia, ofreciendo soluciones automatizadas que mejoren la vida diaria al facilitar el acceso a productos esenciales. En Darmax aspiramos a transformar comunidades mediante modelos de negocio accesibles, fomentando el emprendimiento y generando un impacto positivo basado en la innovación, responsabilidad social y la sostenibilidad, con el firme propósito de construir un México más justo, saludable y próspero.",
                  icon: GlobeAltIcon,
                },
              ].map((card, i) => (
                <motion.div
                  key={card.t}
                  {...fadeUp(0.15 * (i + 1))}
                  className="group relative overflow-hidden p-7 sm:p-8 rounded-[2rem] bg-white border border-[#c4eef5] hover:border-transparent transition-all duration-500 shadow-lg shadow-cyan-900/5 hover:shadow-[0_10px_30px_rgba(40,142,185,0.18)] hover:-translate-y-1 flex flex-col justify-start cursor-default font-montserrat not-italic"
                >
                  <HoverGradientOverlay />
                  <div className="relative z-10 w-12 h-12 rounded-2xl bg-[#e9f5fb] border border-[#cde5f1] text-[#288EB9] flex items-center justify-center mb-5 group-hover:bg-white/15 group-hover:border-white/25 group-hover:text-white transition-all duration-500 shrink-0 font-montserrat not-italic">
                    <card.icon className="w-6 h-6 stroke-[1.8]" />
                  </div>
                  <h3 className="relative z-10 text-xl font-bold text-[#031638] group-hover:text-white mb-2.5 transition-colors duration-500 font-montserrat not-italic">
                    {card.t}
                  </h3>
                  <p className="relative z-10 text-slate-600 group-hover:text-white/95 font-normal text-sm leading-relaxed transition-colors duration-500 font-montserrat not-italic">
                    {card.d}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Cierre tipo título: Nuestra promesa */}
            <motion.div
              {...fadeUp(0.25)}
              className="mt-12 sm:mt-16 text-center flex flex-col items-center max-w-5xl xl:max-w-6xl mx-auto px-2 font-montserrat not-italic"
            >
              <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mb-2.5 sm:mb-3 select-none">
                <div className="h-[1.5px] w-6 sm:w-10 bg-[#288EB9]/40 rounded-full shrink-0" aria-hidden="true" />
                <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase">
                  Nuestra promesa
                </span>
                <div className="h-[1.5px] w-6 sm:w-10 bg-[#288EB9]/40 rounded-full shrink-0" aria-hidden="true" />
              </div>

              <h3 className="text-xl sm:text-2xl md:text-[26px] lg:text-[32px] xl:text-[36px] font-bold tracking-tight text-[#031638] leading-tight whitespace-normal md:whitespace-nowrap font-montserrat not-italic">
                <span>Convertimos tu inversión en </span>
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1.5 -mb-1.5">
                  un negocio listo para crecer.
                </span>
              </h3>
            </motion.div>
          </Container>
        </section>

        {/* SECTION 4: LO QUE HACEMOS DIFERENTE */}
        <section className="py-20 sm:py-28 bg-[#f8fafc] relative overflow-hidden font-montserrat not-italic">
          <SectionBackground
            src="https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_2_rugkl2.png"
            alt="Fondo Valor Diferencial Darmax"
            topFadeClass="bg-gradient-to-b from-[#fbfbfd] via-[#fbfbfd]/75 to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-white/75 to-white"
          />

          <Container className="relative z-10">
            <div className="mb-12 sm:mb-16">
              <SectionHeader
                eyebrow="Nuestro valor diferencial"
                titleStart="Lo que hacemos"
                titleHighlight="diferente"
                subtitle="Creamos oportunidades reales para que más personas construyan un negocio propio y rentable."
              />
            </div>

            <div className="max-w-4xl mx-auto space-y-4 sm:space-y-5 font-montserrat not-italic">
                {DIFFERENTIALS.map((item, i) => (
                  <motion.div
                    key={item.step}
                    {...fadeUp(0.1 * i)}
                    whileHover={{ x: 8 }}
                    className="group relative overflow-hidden flex items-start gap-4 sm:gap-5 p-6 sm:p-7 rounded-[2rem] bg-white border border-slate-200/80 transition-all duration-500 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_30px_rgba(40,142,185,0.18)] hover:border-transparent cursor-default font-montserrat not-italic"
                  >
                    <HoverGradientOverlay />

                    <div className="relative z-10 w-12 h-12 rounded-2xl bg-[#E0F8F9] border border-[#c4eef5] flex items-center justify-center text-[#288EB9] group-hover:bg-white/15 group-hover:border-white/25 group-hover:text-white transition-all duration-500 shrink-0">
                      <item.icon className="w-6 h-6 stroke-[1.8]" />
                    </div>

                    <div className="relative z-10 pr-8 font-montserrat not-italic">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-[#187596] group-hover:text-cyan-100 uppercase tracking-widest transition-colors duration-500 font-montserrat not-italic">
                          {item.step}
                        </span>
                        <h3 className="font-bold text-[#031638] group-hover:text-white text-base sm:text-lg transition-colors duration-500 font-montserrat not-italic">
                          {item.t}
                        </h3>
                      </div>
                      <p className="text-slate-600 group-hover:text-white/95 text-xs sm:text-sm leading-relaxed font-normal transition-colors duration-500 font-montserrat not-italic">
                        {item.d}
                      </p>
                    </div>

                    <div className="pointer-events-none absolute top-5 right-6 text-slate-100 group-hover:text-white/15 font-extrabold text-4xl transition-colors duration-500 select-none z-10 font-montserrat not-italic">
                      {item.step}
                    </div>
                  </motion.div>
                ))}
            </div>
          </Container>
        </section>

        {/* SECTION 5: EVOLUCIÓN & VISIÓN */}
        <section className="py-20 sm:py-24 bg-white overflow-hidden relative font-montserrat not-italic">
          <Container>
            {/* Cabecera + frase e imagen destacada */}
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-14 sm:mb-18">
              <div className="lg:col-span-6 font-montserrat not-italic">
                <SectionHeader
                  eyebrow="Trayectoria"
                  titleStart="Nuestra"
                  titleHighlight="evolución"
                  subtitle="Un camino de innovación constante para tu éxito."
                  align="left"
                />

                <motion.div
                  {...fadeUp(0.2)}
                  className="mt-7 p-6 sm:p-7 rounded-[2rem] bg-[#F0FCFF] border border-[#c4eef5] shadow-sm max-w-xl mx-auto lg:mx-0 font-montserrat not-italic"
                >
                  <p className="text-base sm:text-lg font-bold leading-snug text-[#031638] text-center lg:text-left font-montserrat not-italic">
                    “Mientras otros venden equipos, nosotros construimos negocios.”
                  </p>
                  <div className="mt-3 w-12 h-1 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-full mx-auto lg:mx-0" />
                </motion.div>
              </div>

              <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                <motion.div
                  style={{ scale: scaleImage }}
                  className="relative group w-full max-w-md lg:max-w-lg"
                >
                  <div className="relative aspect-[16/10] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl shadow-[#031638]/10 border-4 border-[#F0FCFF] bg-[#031638]">
                    <img
                      src="https://res.cloudinary.com/defkuaytw/image/upload/v1776662291/ChatGPT_Image_19_abr_2026_07_16_41_p.m._wx55yy.png"
                      alt="Darmax Noche"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#031638]/35 via-transparent pointer-events-none" />
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Línea de tiempo horizontal */}
            <div className="relative font-montserrat not-italic">
              <div
                className="hidden lg:block absolute top-7 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#288EB9]/25 via-[#1DB3BA]/75 to-[#288EB9]/25 rounded-full pointer-events-none z-0"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-6 relative z-10">
                {TIMELINE.map((item, i) => (
                  <motion.div
                    key={item.year}
                    {...fadeUp(0.1 * i)}
                    className="group flex flex-col items-center text-center font-montserrat not-italic"
                  >
                    <div className="w-14 h-14 rounded-full bg-white border-2 border-[#288EB9] flex items-center justify-center shadow-md shadow-cyan-900/10 group-hover:bg-gradient-to-r group-hover:from-[#288EB9] group-hover:to-[#1DB3BA] group-hover:border-transparent group-hover:scale-110 transition-all duration-300 z-10 font-montserrat not-italic">
                      <span className="font-bold text-[#168387] group-hover:text-white text-sm transition-colors font-montserrat not-italic">
                        {item.year}
                      </span>
                    </div>

                    <div className="mt-4 w-full flex-1 p-6 rounded-[1.75rem] bg-[#fbfbfd] border border-slate-200/80 shadow-sm group-hover:bg-white group-hover:border-[#288EB9]/45 group-hover:shadow-[0_10px_28px_rgba(40,142,185,0.12)] group-hover:-translate-y-1 transition-all duration-300 flex flex-col justify-start font-montserrat not-italic">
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

        {/* SECTION 6: POR QUÉ DARMAX */}
        <section className="relative py-20 sm:py-24 bg-[#f8fafc] overflow-hidden font-montserrat not-italic">
          <SectionBackground
            src="https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_3_l5khnn.png"
            alt="Fondo Propuesta de Valor Darmax"
            topFadeClass="bg-gradient-to-b from-white via-white/75 to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
          />

          <Container className="relative z-10 font-montserrat not-italic">
            <div className="mb-10 sm:mb-14">
              <SectionHeader
                eyebrow="Propuesta de Valor"
                titleStart="¿Por qué Darmax es tu"
                titleHighlight="mejor opción?"
                subtitle="Impulsamos emprendedores con tecnología inteligente y acompañamiento real."
              />
            </div>

            <div className="max-w-4xl lg:max-w-[960px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 font-montserrat not-italic">
              {WHY_DARMAX.map((card, i) => (
                <WhyCard key={card.title} index={i} {...card} />
              ))}
            </div>
          </Container>
        </section>

        {/* SECTION 7: VALORES */}
        <section className="py-20 sm:py-28 bg-[#fbfbfd] relative overflow-hidden font-montserrat not-italic">
          <Container>
            <div className="mb-14 sm:mb-20">
              <SectionHeader
                eyebrow="Nuestra esencia"
                titleStart="Lo que nos"
                titleHighlight="mueve"
                subtitle="Nuestros valores se reflejan en cada proyecto, cada instalación y cada negocio que ayudamos a crecer."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 font-montserrat not-italic">
              {VALORES.map((v, i) => (
                <motion.div
                  key={v.t}
                  {...fadeUp(0.08 * i)}
                  whileHover={{ y: -6 }}
                  className="group relative overflow-hidden p-7 sm:p-8 rounded-[2rem] bg-white border border-slate-200/80 flex flex-col justify-between transition-all duration-500 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_30px_rgba(40,142,185,0.18)] hover:border-transparent cursor-default font-montserrat not-italic"
                >
                  <HoverGradientOverlay />

                  <div className="relative z-10 font-montserrat not-italic">
                    <div className="w-12 h-12 rounded-2xl bg-[#E0F8F9] border border-[#c4eef5] group-hover:bg-white/15 group-hover:border-white/25 text-[#288EB9] group-hover:text-white flex items-center justify-center mb-5 transition-all duration-500">
                      <v.icon className="w-6 h-6 stroke-[1.8]" />
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-[#031638] group-hover:text-white mb-2 tracking-tight transition-colors duration-500 font-montserrat not-italic">
                      {v.t}
                    </h3>

                    <p className="text-slate-600 group-hover:text-white/95 font-normal text-xs sm:text-sm leading-relaxed transition-colors duration-500 font-montserrat not-italic">
                      {v.d}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 pt-3.5 border-t border-slate-200 group-hover:border-white/30 flex items-center gap-2.5 transition-colors duration-500">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#e9f5fb] border border-[#cde5f1] text-[10px] font-bold uppercase tracking-widest text-[#187596] group-hover:bg-white/15 group-hover:border-white/25 group-hover:text-cyan-100 transition-colors duration-500 font-montserrat not-italic">
                      Valor 0{i + 1}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </Container>
        </section>

        {/* SECTION 8: CTA FINAL */}
        <section className="py-16 sm:py-24 bg-white font-montserrat not-italic">
          <Container>
            <motion.div
              {...fadeUp(0)}
              className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-14 md:p-16 text-center text-white relative overflow-hidden shadow-[0_18px_45px_rgba(40,142,185,0.28)] font-montserrat not-italic"
            >
              <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px]" />

              <div className="relative z-10 max-w-3xl mx-auto font-montserrat not-italic">
                <span className="font-montserrat not-italic text-cyan-100 font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block text-center">
                  Alianzas que Crecen
                </span>
                <h2 className="font-montserrat not-italic text-3xl sm:text-5xl font-bold tracking-tight mb-4 text-white">
                  Más que clientes,{" "}
                  <span className="text-cyan-100 inline-block">
                    aliados
                  </span>
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-white/95 font-normal leading-relaxed mb-8 max-w-2xl mx-auto font-montserrat not-italic">
                  Acompañamos a cada emprendedor en la construcción de un negocio pensado para crecer.
                  <span className="font-bold text-slate-900 mt-4 inline-block uppercase tracking-wider text-[11px] sm:text-xs bg-[#bce024] py-2 px-5 rounded-full shadow-sm">
                    Porque cuando tu negocio crece, nosotros también.
                  </span>
                </p>
                <div className="flex flex-wrap justify-center gap-4 sm:gap-5 font-montserrat not-italic">
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href="/contacto"
                    className="inline-flex items-center gap-2 px-8 py-3.5 sm:px-9 sm:py-4 bg-white text-[#031638] font-bold rounded-full shadow-xl text-xs sm:text-sm uppercase tracking-wider hover:bg-[#F0FCFF] transition-all font-montserrat not-italic"
                  >
                    <span>INICIA TU PROYECTO</span>
                    <ArrowRightIcon className="w-4 h-4 text-[#288EB9]" />
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href="https://wa.me/525519655369"
                    className="px-8 py-3.5 sm:px-9 sm:py-4 bg-white/15 backdrop-blur-xl border border-white/30 hover:bg-white/25 text-white font-bold rounded-full text-xs sm:text-sm uppercase tracking-wider transition-all font-montserrat not-italic"
                  >
                    HABLAR CON UN ASESOR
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
