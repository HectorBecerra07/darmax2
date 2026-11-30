import React, { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { animate, motion, useInView } from "framer-motion";
import {
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BeakerIcon,
  BuildingOffice2Icon,
  ChatBubbleLeftRightIcon,
  ChevronDownIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { optimizeCloudinaryUrl } from "../utils/cloudinary";

/* =========================================
   Configuración de destino y URLs
========================================= */
const GMAIL_TO = "darmaxagua@gmail.com";
const WHATSAPP_PHONE = "525519655369";

const buildGmailUrl = ({ to, subject, body, cc, bcc }) => {
  const base = "https://mail.google.com/mail/?view=cm&fs=1";
  const params = [
    `to=${encodeURIComponent(to)}`,
    subject ? `su=${encodeURIComponent(subject)}` : "",
    body ? `body=${encodeURIComponent(body)}` : "",
    cc ? `cc=${encodeURIComponent(cc)}` : "",
    bcc ? `bcc=${encodeURIComponent(bcc)}` : "",
  ]
    .filter(Boolean)
    .join("&");
  return `${base}&${params}`;
};

const buildMailto = ({ to, subject, body, cc, bcc }) => {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  if (cc) params.set("cc", cc);
  if (bcc) params.set("bcc", bcc);
  const qs = params.toString();
  return `mailto:${encodeURIComponent(to)}${qs ? `?${qs}` : ""}`;
};

const buildWhatsAppUrl = (tituloProyecto = "") => {
  const text = `Hola equipo Darmax, me interesa cotizar una solucion empresarial${
    tituloProyecto ? ` para: ${tituloProyecto}` : ""
  }. ¿Podrian brindarme asesoria personalizada?`;
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
};

/* =========================================
   Data Constants
========================================= */
const METRICS = [
  {
    title: "Instalaciones Industriales",
    value: 120,
    suffix: "+",
    icon: BuildingOffice2Icon,
    delay: 0.05,
  },
  {
    title: "Capacidad Procesada / Día",
    value: 500,
    suffix: "k+ L",
    icon: BeakerIcon,
    delay: 0.15,
  },
  {
    title: "Garantía y Soporte Técnico",
    value: 100,
    suffix: "%",
    icon: ShieldCheckIcon,
    delay: 0.25,
  },
];

const proyectos = [
  {
    id: 1,
    titulo: "Franquicias DarmaxAgua",
    descripcion:
      "Conoce nuestras propuestas de franquicias DarmaxAgua. Asesoría y acompañamiento integral en toda tu adquisición e implementación.",
    imagen: "/img/proyectosEmpresariales/franquisias.webp",
    industria: "Franquicias",
    specs: { alcance: "Llave en mano", tiempo: "15 a 30 días", operacion: "24/7 Autónoma" },
  },
  {
    id: 2,
    titulo: "Vending personalizado para hoteles",
    descripcion:
      "Vending machines de agua purificada con la identidad visual de tu hotel, operando 24/7 de forma 100% automatizada sin necesidad de personal.",
    imagen: "/img/proyectosEmpresariales/Hoteles.webp",
    industria: "Hoteles",
    specs: { alcance: "Personalizado", tiempo: "7 a 14 días", operacion: "Zero Personal" },
  },
  {
    id: 3,
    titulo: "Planta purificadora para centros comerciales",
    descripcion:
      "Ingeniería de alto volumen (+10,000 L/día) para centros comerciales y plazas. Incluye análisis hidráulico, instalación y certificación.",
    imagen: "/img/proyectosEmpresariales/centros.webp",
    industria: "Centros comerciales",
    specs: { alcance: "+10,000 L/día", tiempo: "Proyecto Llave", operacion: "Flujo Continuo" },
  },
  {
    id: 4,
    titulo: "Equipos de calentamiento de agua",
    descripcion:
      "Soluciones de calentamiento de alta eficiencia térmica para aplicaciones residenciales, comerciales e industriales de gran escala.",
    imagen: "/img/proyectosEmpresariales/equipos.webp",
    industria: "Calentamiento de agua",
    specs: { alcance: "Industrial", tiempo: "Alta Eficiencia", operacion: "Ahorro Energía" },
  },
  {
    id: 5,
    titulo: "Equipos y accesorios para piscina y spa",
    descripcion:
      "Sistemas de filtración cuarzo/cristal, recirculación y dosificación automatizada para mantener albercas y spas en óptimas condiciones sanitarias.",
    imagen: "/img/proyectosEmpresariales/piscinas.webp",
    industria: "Piscinas y Spa",
    specs: { alcance: "Climatizado", tiempo: "Automatizado", operacion: "Norma Sanitaria" },
  },
  {
    id: 6,
    titulo: "Presurizadoras individuales y múltiples",
    descripcion:
      "Sistemas hidroneumáticos de velocidad variable y presión constante para un suministro continuo sin caídas de caudal.",
    imagen: "/img/proyectosEmpresariales/Presurizadoras.webp",
    industria: "Presurizacion",
    specs: { alcance: "Inverter", tiempo: "Presión Const.", operacion: "Bajo Consumo" },
  },
  {
    id: 7,
    titulo: "Bombas de superficie",
    descripcion:
      "Bombas centrífugas y multietapas en acero inoxidable para aplicaciones industriales con alta demanda y funcionamiento continuo.",
    imagen: "/img/proyectosEmpresariales/bombaagua.webp",
    industria: "Bombas de superficie",
    specs: { alcance: "Inox 304/316", tiempo: "Alto Caudal", operacion: "Uso Rudo" },
  },
  {
    id: 8,
    titulo: "Equipos para aguas residuales",
    descripcion:
      "Tratamiento de efluentes, filtración biológica y reutilización de aguas grises con tecnología orientada al cumplimiento normativo ambiental.",
    imagen: "/img/proyectosEmpresariales/residuales.webp",
    industria: "Aguas residuales",
    specs: { alcance: "Efluentes", tiempo: "Ecológico", operacion: "Reutilización" },
  },
  {
    id: 9,
    titulo: "Equipos y accesorios sumergibles",
    descripcion:
      "Bombas sumergibles de pozo profundo, desagüe y aplicaciones exigentes con motores de alto torque y protección térmica integrada.",
    imagen: "/img/proyectosEmpresariales/sumergible.webp",
    industria: "Sumergibles",
    specs: { alcance: "Pozo Profundo", tiempo: "Hermético", operacion: "Alto Rendimiento" },
  },
];

/* =========================================
   Motion Helpers
========================================= */
const ease = [0.22, 0.61, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.65, delay, ease },
});

/* =========================================
   Componentes UI (Identidad Darmax)
========================================= */
const Container = ({ children, className = "" }) => (
  <div className={["max-w-7xl mx-auto px-5 sm:px-10", className].join(" ")}>
    {children}
  </div>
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

const SectionHeader = ({ eyebrow, titleStart, titleHighlight, subtitle }) => (
  <motion.div
    {...fadeUp(0)}
    className="max-w-4xl mx-auto text-center font-montserrat not-italic"
  >
    <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block">
      {eyebrow}
    </span>
    <h2 className="font-montserrat not-italic text-3xl sm:text-5xl font-bold tracking-tight leading-[1.18] mb-3 sm:mb-4">
      <span className="text-[#031638]">{titleStart} </span>
      {titleHighlight && (
        <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1.5 -mb-1.5">
          {titleHighlight}
        </span>
      )}
    </h2>
    {subtitle && (
      <p className="text-slate-600 font-montserrat not-italic text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-2xl mx-auto">
        {subtitle}
      </p>
    )}
  </motion.div>
);

const Counter = ({ value, suffix = "", duration = 1.6 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, value, {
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

const fieldInputClass =
  "w-full bg-[#F0FCFF]/60 border border-[#cde5f1] rounded-xl sm:rounded-2xl py-3 px-4 text-[#031638] placeholder-slate-400 font-medium text-sm focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 outline-none transition-all font-montserrat not-italic";

const fieldLabelClass =
  "block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#168387] mb-1.5 font-montserrat not-italic";

export default function ProyectosEmpresariales() {
  const [filtro, setFiltro] = useState("Todos");
  const [sortBy, setSortBy] = useState("relevancia");
  const [busqueda, setBusqueda] = useState("");

  const industrias = useMemo(
    () => Array.from(new Set(proyectos.map((p) => p.industria))),
    []
  );

  const conteo = useMemo(() => {
    const counts = proyectos.reduce((acc, p) => {
      acc[p.industria] = (acc[p.industria] || 0) + 1;
      return acc;
    }, {});
    return { Todos: proyectos.length, ...counts };
  }, []);

  const proyectosFiltrados = useMemo(() => {
    let base =
      filtro === "Todos"
        ? proyectos
        : proyectos.filter((p) => p.industria === filtro);

    if (busqueda.trim() !== "") {
      const q = busqueda.toLowerCase().trim();
      base = base.filter(
        (p) =>
          p.titulo.toLowerCase().includes(q) ||
          p.descripcion.toLowerCase().includes(q) ||
          p.industria.toLowerCase().includes(q)
      );
    }

    if (sortBy === "az") {
      return [...base].sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
    }
    if (sortBy === "industria") {
      return [...base].sort(
        (a, b) =>
          a.industria.localeCompare(b.industria, "es") ||
          a.titulo.localeCompare(b.titulo, "es")
      );
    }
    return base;
  }, [filtro, sortBy, busqueda]);

  /* Formulario de Cotización */
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    industria: "",
    proyecto: "",
    detalles: "",
  });

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const seleccionarProyecto = (p) => {
    setForm((prev) => ({
      ...prev,
      proyecto: p.titulo,
      industria: p.industria,
    }));
    document
      .getElementById("formulario-proyectos")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleGmailSubmit = (e) => {
    e.preventDefault();
    const subject = `Cotizacion Empresarial - ${form.proyecto || "Darmax Agua"}`;
    const body = [
      `SOLICITUD DE PROYECTO EMPRESARIAL`,
      `=================================`,
      `Nombre: ${form.nombre}`,
      `Email: ${form.email}`,
      `Telefono: ${form.telefono || "No especificado"}`,
      `Industria: ${form.industria || filtro || "General"}`,
      `Proyecto / Solucion: ${form.proyecto || "Asesoria a la medida"}`,
      ``,
      `Detalles y Especificaciones del Proyecto:`,
      `${form.detalles || "Sin detalles adicionales"}`,
      ``,
      `Enviado desde darmaxagua.com.mx/proyectos-empresariales`,
    ].join("\n");

    const gmailUrl = buildGmailUrl({ to: GMAIL_TO, subject, body });
    const win = window.open(gmailUrl, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = buildMailto({ to: GMAIL_TO, subject, body });
  };

  return (
    <>
      <Helmet>
        <title>Proyectos Empresariales | Ingeniería y Soluciones Darmax Agua</title>
        <meta
          name="description"
          content="Soluciones de ingeniería hidráulica y purificación a gran escala. Proyectos llave en mano para hoteles, franquicias, centros comerciales e industrias."
        />
        <meta
          name="keywords"
          content="proyectos empresariales, plantas purificadoras, vending corporativo, bombas sumergibles, presurizadoras, darmax agua"
        />
      </Helmet>

      <div className="min-h-screen bg-[#fbfbfd] selection:bg-[#1DB3BA] selection:text-white text-[#031638] font-montserrat not-italic">
        {/* SECTION 1: HERO LUMINOSO DARMAX */}
        <section className="relative pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 overflow-hidden bg-white font-montserrat not-italic">
          <SectionBackground
            src="/img/fondo-nosotros-hero.webp"
            alt="Fondo Ingeniería Darmax Agua"
            imageOpacity="opacity-95"
            topFadeClass="bg-gradient-to-b from-white/45 via-transparent to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
          />

          <Container className="relative z-10 font-montserrat not-italic">
            <motion.div
              {...fadeUp(0)}
              className="text-center max-w-5xl mx-auto font-montserrat not-italic"
            >
              <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-3 block text-center">
                Ingeniería Hidráulica • Proyectos Llave en Mano • Soporte 24/7
              </span>

              <h1 className="font-montserrat not-italic text-3xl sm:text-5xl md:text-6xl font-bold text-[#031638] tracking-tight leading-[1.16] mb-5 text-center">
                Soluciones Empresariales{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-2 -mb-2">
                  Diseñadas para Trascender
                </span>
              </h1>

              <p className="text-slate-600 font-montserrat not-italic text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto text-center">
                Desarrollamos infraestructura hidráulica, tratamiento de agua y automatización comercial con los más altos estándares de eficiencia, sustentabilidad y rentabilidad.
              </p>

              <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 font-montserrat not-italic">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("catalogo-proyectos")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="px-7 sm:px-9 py-3.5 sm:py-4 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold rounded-full shadow-[0_10px_28px_rgba(40,142,185,0.28)] hover:shadow-[0_14px_32px_rgba(40,142,185,0.38)] hover:brightness-105 transition-all text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2.5 cursor-pointer font-montserrat not-italic"
                >
                  <span>Explorar Soluciones</span>
                  <ArrowRightIcon className="w-4 h-4 stroke-[2.5]" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("formulario-proyectos")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="px-7 sm:px-9 py-3.5 sm:py-4 bg-white border border-[#c4eef5] text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9] font-bold rounded-full shadow-sm transition-all text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2.5 cursor-pointer font-montserrat not-italic"
                >
                  <EnvelopeIcon className="w-4 h-4 stroke-[2.2] text-[#288EB9]" />
                  <span>Cotizar Proyecto</span>
                </motion.button>

                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 sm:py-4 text-[#168387] hover:text-[#288EB9] font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-colors font-montserrat not-italic"
                >
                  <ChatBubbleLeftRightIcon className="w-4 h-4 stroke-[2]" />
                  <span>Asesor vía WhatsApp</span>
                </motion.a>
              </div>
            </motion.div>
          </Container>
        </section>

        {/* SECTION 2: MÉTRICAS DE AUTORIDAD */}
        <section className="py-12 sm:py-16 bg-[#fbfbfd] relative font-montserrat not-italic">
          <Container>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 font-montserrat not-italic">
              {METRICS.map((m) => (
                <MetricCard key={m.title} {...m} />
              ))}
            </div>
          </Container>
        </section>

        {/* SECTION 3: CATÁLOGO DE SOLUCIONES Y FILTRADO */}
        <section
          id="catalogo-proyectos"
          className="relative py-20 sm:py-24 bg-[#f8fafc] overflow-hidden scroll-mt-10 font-montserrat not-italic"
        >
          <SectionBackground
            src="https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_3_l5khnn.png"
            alt="Fondo Catálogo Empresarial Darmax"
            topFadeClass="bg-gradient-to-b from-[#fbfbfd] via-[#fbfbfd]/75 to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
          />

          <Container className="relative z-10 font-montserrat not-italic">
            <div className="mb-12 sm:mb-14">
              <SectionHeader
                eyebrow="Soluciones Integrales"
                titleStart="Catálogo de Especialidades"
                titleHighlight="Industriales y Comerciales"
                subtitle="Selecciona la categoría o proyecto de tu interés para solicitar una cotización técnica detallada."
              />
            </div>

            {/* Barra de Filtros y Control */}
            <motion.div
              {...fadeUp(0.08)}
              className="mb-10 sm:mb-12 p-5 sm:p-7 rounded-[2rem] bg-white/95 border border-[#c4eef5] backdrop-blur-md shadow-[0_8px_30px_rgba(40,142,185,0.08)] font-montserrat not-italic"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#E0F8F9] text-[#288EB9] flex items-center justify-center shrink-0">
                    <AdjustmentsHorizontalIcon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#031638]">
                    Filtrar por Industria ({proyectos.length} disponibles)
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                  <div className="relative w-full sm:w-64">
                    <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder="Buscar solución o equipo..."
                      className="w-full pl-10 pr-4 py-2.5 bg-[#F0FCFF]/50 border border-[#cde5f1] rounded-full text-xs font-semibold text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                    />
                  </div>

                  <div className="relative w-full sm:w-auto">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full sm:w-44 px-4 py-2.5 pr-9 bg-[#F0FCFF]/50 border border-[#cde5f1] rounded-full text-xs font-semibold text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 cursor-pointer transition-all appearance-none"
                    >
                      <option value="relevancia">Relevancia</option>
                      <option value="az">A - Z</option>
                      <option value="industria">Por Industria</option>
                    </select>
                    <ChevronDownIcon className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Pills de categorías */}
              <div className="mt-5 flex flex-wrap gap-2">
                {["Todos", ...industrias].map((cat) => {
                  const activo = filtro === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFiltro(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                        activo
                          ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-md shadow-cyan-500/20 scale-[1.03]"
                          : "bg-[#F0FCFF]/80 text-[#031638] border border-[#cde5f1] hover:border-[#288EB9] hover:text-[#288EB9]"
                      }`}
                    >
                      {cat}{" "}
                      <span
                        className={`ml-1 text-[10px] ${
                          activo ? "text-cyan-100" : "text-slate-400"
                        }`}
                      >
                        ({conteo[cat] ?? 0})
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Grid de Tarjetas de Proyectos */}
            {proyectosFiltrados.length === 0 ? (
              <div className="text-center py-16 px-6 rounded-[2rem] bg-white/95 border border-[#c4eef5] shadow-sm font-montserrat not-italic">
                <p className="text-slate-600 font-semibold text-base sm:text-lg font-montserrat not-italic">
                  No encontramos soluciones que coincidan con tu búsqueda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFiltro("Todos");
                    setBusqueda("");
                  }}
                  className="mt-5 px-7 py-3 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white rounded-full font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer font-montserrat not-italic"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 font-montserrat not-italic">
                {proyectosFiltrados.map((p, idx) => (
                  <motion.article
                    key={p.id}
                    {...fadeUp(idx * 0.04)}
                    className="group relative flex flex-col h-full rounded-[1.75rem] bg-white border-[0.5px] border-slate-200/80 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_14px_34px_rgba(40,142,185,0.16)] hover:border-[#288EB9]/45 hover:-translate-y-1.5 transition-all duration-300 overflow-hidden font-montserrat not-italic"
                  >
                    {/* Badge superior de categoría */}
                    <div className="absolute top-7 left-7 z-20 px-3 py-1 bg-white/95 backdrop-blur-md text-[#288EB9] text-[10px] font-bold uppercase tracking-widest rounded-full border border-[#c4eef5] shadow-sm font-montserrat not-italic">
                      {p.industria}
                    </div>

                    {/* Contenedor de Imagen */}
                    <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#F0FCFF] mb-4">
                      <img
                        src={p.imagen}
                        alt={p.titulo}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.target.src =
                            "https://placehold.co/600x450/e2e8f0/475569?text=Darmax+Ingenieria";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#031638]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    </div>

                    {/* Contenido descriptivo */}
                    <div className="flex flex-col flex-grow font-montserrat not-italic">
                      <h3 className="text-lg sm:text-xl font-bold text-[#031638] tracking-tight leading-tight group-hover:text-[#288EB9] transition-colors mb-2 font-montserrat not-italic">
                        {p.titulo}
                      </h3>

                      <p className="text-slate-600 text-xs sm:text-[13.5px] font-normal leading-relaxed line-clamp-3 mb-4 font-montserrat not-italic">
                        {p.descripcion}
                      </p>

                      {/* Mini-specs de 3 columnas */}
                      <div className="grid grid-cols-3 gap-2 py-2.5 px-2 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] mb-4 font-montserrat not-italic">
                        <div className="flex flex-col items-center text-center font-montserrat not-italic">
                          <span className="text-[8.5px] font-bold text-[#168387] uppercase tracking-wider font-montserrat not-italic">
                            Alcance
                          </span>
                          <span className="text-[11px] font-bold text-[#031638] truncate w-full font-montserrat not-italic">
                            {p.specs?.alcance || "Llave en mano"}
                          </span>
                        </div>
                        <div className="flex flex-col items-center text-center border-x border-[#cde5f1] font-montserrat not-italic">
                          <span className="text-[8.5px] font-bold text-[#168387] uppercase tracking-wider font-montserrat not-italic">
                            Despliegue
                          </span>
                          <span className="text-[11px] font-bold text-[#031638] truncate w-full font-montserrat not-italic">
                            {p.specs?.tiempo || "Óptimo"}
                          </span>
                        </div>
                        <div className="flex flex-col items-center text-center font-montserrat not-italic">
                          <span className="text-[8.5px] font-bold text-[#168387] uppercase tracking-wider font-montserrat not-italic">
                            Operación
                          </span>
                          <span className="text-[11px] font-bold text-[#031638] truncate w-full font-montserrat not-italic">
                            {p.specs?.operacion || "24/7"}
                          </span>
                        </div>
                      </div>

                      {/* Botones de acción */}
                      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center gap-2.5 font-montserrat not-italic">
                        <motion.button
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => seleccionarProyecto(p)}
                          className="flex-1 h-10 px-4 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer font-montserrat not-italic"
                        >
                          <span>Cotizar Ahora</span>
                          <ArrowRightIcon className="w-3.5 h-3.5 stroke-[2.5]" />
                        </motion.button>

                        <motion.a
                          whileTap={{ scale: 0.98 }}
                          href={buildWhatsAppUrl(p.titulo)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Consultar por WhatsApp"
                          aria-label={`Consultar ${p.titulo} por WhatsApp`}
                          className="w-10 h-10 rounded-full bg-[#E0F8F9] border border-[#c4eef5] text-[#288EB9] hover:bg-[#288EB9] hover:border-[#288EB9] hover:text-white transition-all duration-300 flex items-center justify-center shrink-0 font-montserrat not-italic"
                        >
                          <ChatBubbleLeftRightIcon className="w-4 h-4 stroke-[2]" />
                        </motion.a>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </Container>
        </section>

        {/* SECTION 4: FORMULARIO DE COTIZACIÓN */}
        <section
          id="formulario-proyectos"
          className="relative py-20 sm:py-24 bg-[#f8fafc] overflow-hidden scroll-mt-10 font-montserrat not-italic"
        >
          <SectionBackground
            src="https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_2_rugkl2.png"
            alt="Fondo Cotización Empresarial Darmax"
            topFadeClass="bg-gradient-to-b from-[#fbfbfd] via-[#fbfbfd]/75 to-transparent"
            bottomFadeClass="bg-gradient-to-b from-transparent via-white/75 to-white"
          />

          <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-10 font-montserrat not-italic">
            <motion.div
              {...fadeUp(0)}
              className="rounded-[2rem] sm:rounded-[2.5rem] bg-white/95 border border-[#c4eef5] backdrop-blur-xl p-6 sm:p-12 md:p-14 shadow-[0_18px_45px_rgba(40,142,185,0.12)] font-montserrat not-italic"
            >
              <div className="mb-9 sm:mb-10">
                <SectionHeader
                  eyebrow="Atención Directa de Ingeniería"
                  titleStart="¿Listo para Iniciar"
                  titleHighlight="tu Proyecto?"
                  subtitle="Completa los datos de tu requerimiento. Generaremos un resumen técnico para iniciar la revisión inmediata con nuestro equipo."
                />
              </div>

              <form onSubmit={handleGmailSubmit} className="space-y-5 sm:space-y-6 font-montserrat not-italic">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-montserrat not-italic">
                  <div>
                    <label className={fieldLabelClass}>
                      Nombre Completo <span className="text-[#288EB9]">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      name="nombre"
                      value={form.nombre}
                      onChange={onChange}
                      placeholder="Ej. Ing. Carlos Mendoza"
                      className={fieldInputClass}
                    />
                  </div>

                  <div>
                    <label className={fieldLabelClass}>
                      Correo Electrónico <span className="text-[#288EB9]">*</span>
                    </label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={onChange}
                      placeholder="correo@empresa.com"
                      className={fieldInputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 font-montserrat not-italic">
                  <div>
                    <label className={fieldLabelClass}>Teléfono / WhatsApp</label>
                    <input
                      type="tel"
                      name="telefono"
                      value={form.telefono}
                      onChange={onChange}
                      placeholder="Ej. 55 1234 5678"
                      className={fieldInputClass}
                    />
                  </div>

                  <div>
                    <label className={fieldLabelClass}>Industria de Interés</label>
                    <div className="relative">
                      <select
                        name="industria"
                        value={form.industria}
                        onChange={onChange}
                        className={`${fieldInputClass} pr-9 cursor-pointer appearance-none`}
                      >
                        <option value="">Seleccionar industria...</option>
                        {industrias.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                        <option value="Otra">Otra / Solución Mixta</option>
                      </select>
                      <ChevronDownIcon className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className={fieldLabelClass}>Proyecto Específico</label>
                    <input
                      type="text"
                      name="proyecto"
                      value={form.proyecto}
                      onChange={onChange}
                      placeholder="Ej. Vending personalizado"
                      className={fieldInputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={fieldLabelClass}>
                    Detalles Técnicos o Especificaciones <span className="text-[#288EB9]">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    name="detalles"
                    value={form.detalles}
                    onChange={onChange}
                    placeholder="Describe los requerimientos: ubicación del proyecto, caudal deseado, características del agua cruda o fecha estimada de instalación..."
                    className={`${fieldInputClass} resize-none`}
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 font-montserrat not-italic">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold rounded-full shadow-[0_10px_28px_rgba(40,142,185,0.28)] hover:brightness-105 transition-all text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer font-montserrat not-italic"
                  >
                    <span>Abrir Gmail y Enviar</span>
                    <ArrowRightIcon className="w-4 h-4 stroke-[2.5]" />
                  </motion.button>

                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href={buildMailto({
                      to: GMAIL_TO,
                      subject: `Consulta Proyecto: ${form.proyecto || "Empresarial"}`,
                      body: form.detalles || "Solicitud de cotización",
                    })}
                    className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 bg-white border border-[#c4eef5] text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9] font-bold rounded-full shadow-sm transition-all text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 font-montserrat not-italic"
                  >
                    <span>Otro Cliente de Correo</span>
                    <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                  </motion.a>
                </div>

                <p className="text-center text-xs text-slate-500 font-normal font-montserrat not-italic">
                  Atención corporativa directa:{" "}
                  <a href={`mailto:${GMAIL_TO}`} className="text-[#168387] underline font-bold hover:text-[#288EB9]">
                    {GMAIL_TO}
                  </a>{" "}
                  • Nezahualcóyotl, Edo. de México.
                </p>
              </form>
            </motion.div>
          </div>
        </section>

        {/* SECTION 5: CTA FINAL */}
        <section className="py-16 sm:py-24 bg-white font-montserrat not-italic">
          <Container>
            <motion.div
              {...fadeUp(0)}
              className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-14 md:p-16 text-center text-white relative overflow-hidden shadow-[0_18px_45px_rgba(40,142,185,0.28)] font-montserrat not-italic"
            >
              <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px]" />

              <div className="relative z-10 max-w-3xl mx-auto font-montserrat not-italic">
                <span className="font-montserrat not-italic text-cyan-100 font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block text-center">
                  Ingeniería que Fluye
                </span>
                <h2 className="font-montserrat not-italic text-3xl sm:text-5xl font-bold tracking-tight mb-4 leading-[1.18] text-white text-center">
                  Construyamos Juntos tu Próxima{" "}
                  <span className="text-cyan-100 inline-block">
                    Infraestructura Hídrica
                  </span>
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-white/95 font-normal leading-relaxed mb-8 max-w-2xl mx-auto text-center font-montserrat not-italic">
                  Respaldamos tu inversión con tecnología confiable, componentes certificados y el acompañamiento técnico especializado de Darmax.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 font-montserrat not-italic">
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-6 sm:px-7 py-3 bg-white text-[#031638] font-bold rounded-full shadow-lg hover:bg-[#F0FCFF] text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 font-montserrat not-italic"
                  >
                    <ChatBubbleLeftRightIcon className="w-4 h-4 text-[#288EB9] shrink-0" />
                    <span>Hablar con un Ingeniero</span>
                  </motion.a>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("formulario-proyectos")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="w-full sm:w-auto px-6 sm:px-7 py-3 bg-white/15 backdrop-blur-xl border border-white/30 text-white font-bold rounded-full text-xs uppercase tracking-wider transition-all hover:bg-white/25 cursor-pointer flex items-center justify-center font-montserrat not-italic"
                  >
                    Solicitar Propuesta Técnica
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </Container>
        </section>
      </div>
    </>
  );
}
