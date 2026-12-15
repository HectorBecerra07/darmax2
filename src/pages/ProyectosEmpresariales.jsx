import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Factory,
  GraduationCap,
  HeartPulse,
  Hotel,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Sliders,
  Store,
  TrendingDown,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";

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

const buildWhatsAppUrl = (contexto = "") => {
  const text = `Hola equipo Darmax, me interesa cotizar una solución empresarial${
    contexto ? ` para: ${contexto}` : ""
  }. ¿Podrían brindarme asesoría personalizada?`;
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
};

/* =========================================
   Catálogo de Especialidades (9 soluciones)
========================================= */
const proyectos = [
  {
    id: 1,
    titulo: "Franquicias DarmaxAgua",
    descripcion:
      "Conoce nuestras propuestas de franquicias DarmaxAgua. Asesoría y acompañamiento integral en toda tu adquisición e implementación.",
    imagen: "/img/proyectosEmpresariales/franquisias.webp",
    industria: "Franquicias",
    grupo: "comercial",
    specs: {
      alcance: "Llave en mano",
      tiempo: "15 a 30 días",
      operacion: "24/7 Autónoma",
    },
  },
  {
    id: 2,
    titulo: "Vending personalizado para hoteles",
    descripcion:
      "Vending machines de agua purificada con la identidad visual de tu hotel, operando 24/7 de forma 100% automatizada sin necesidad de personal.",
    imagen: "/img/proyectosEmpresariales/Hoteles.webp",
    industria: "Hoteles",
    grupo: "comercial",
    specs: {
      alcance: "Personalizado",
      tiempo: "7 a 14 días",
      operacion: "Cero Personal",
    },
  },
  {
    id: 3,
    titulo: "Planta purificadora para centros comerciales",
    descripcion:
      "Ingeniería de alto volumen (+10,000 L/día) para centros comerciales y plazas. Incluye análisis hidráulico, instalación y certificación.",
    imagen: "/img/proyectosEmpresariales/centros.webp",
    industria: "Centros comerciales",
    grupo: "comercial",
    specs: {
      alcance: "+10,000 L/día",
      tiempo: "Llave en mano",
      operacion: "Flujo Continuo",
    },
  },
  {
    id: 4,
    titulo: "Equipos de calentamiento de agua",
    descripcion:
      "Soluciones de calentamiento de alta eficiencia térmica para aplicaciones residenciales, comerciales e industriales de gran escala.",
    imagen: "/img/proyectosEmpresariales/equipos.webp",
    industria: "Calentamiento de agua",
    grupo: "industrial",
    specs: {
      alcance: "Industrial",
      tiempo: "Alta Eficiencia",
      operacion: "Ahorro Energía",
    },
  },
  {
    id: 5,
    titulo: "Equipos y accesorios para piscina y spa",
    descripcion:
      "Sistemas de filtración cuarzo/cristal, recirculación y dosificación automatizada para mantener albercas y spas en óptimas condiciones sanitarias.",
    imagen: "/img/proyectosEmpresariales/piscinas.webp",
    industria: "Piscinas y Spa",
    grupo: "industrial",
    specs: {
      alcance: "Climatizado",
      tiempo: "Automatizado",
      operacion: "Norma Sanitaria",
    },
  },
  {
    id: 6,
    titulo: "Presurizadoras individuales y múltiples",
    descripcion:
      "Sistemas hidroneumáticos de velocidad variable y presión constante para un suministro continuo sin caídas de caudal.",
    imagen: "/img/proyectosEmpresariales/Presurizadoras.webp",
    industria: "Presurización",
    grupo: "industrial",
    isProductPhoto: true,
    specs: {
      alcance: "Inverter",
      tiempo: "Presión Const.",
      operacion: "Bajo Consumo",
    },
  },
  {
    id: 7,
    titulo: "Bombas de superficie",
    descripcion:
      "Bombas centrífugas y multietapas en acero inoxidable para aplicaciones industriales con alta demanda y funcionamiento continuo.",
    imagen: "/img/proyectosEmpresariales/bombaagua.webp",
    industria: "Bombas de superficie",
    grupo: "industrial",
    isProductPhoto: true,
    specs: {
      alcance: "Inox 304/316",
      tiempo: "Alto Caudal",
      operacion: "Uso Rudo",
    },
  },
  {
    id: 8,
    titulo: "Equipos para aguas residuales",
    descripcion:
      "Tratamiento de efluentes, filtración biológica y reutilización de aguas grises con tecnología orientada al cumplimiento normativo ambiental.",
    imagen: "/img/proyectosEmpresariales/residuales.webp",
    industria: "Aguas residuales",
    grupo: "industrial",
    specs: {
      alcance: "Efluentes",
      tiempo: "Ecológico",
      operacion: "Reutilización",
    },
  },
  {
    id: 9,
    titulo: "Equipos y accesorios sumergibles",
    descripcion:
      "Bombas sumergibles de pozo profundo, desagüe y aplicaciones exigentes con motores de alto torque y protección térmica integrada.",
    imagen: "/img/proyectosEmpresariales/sumergible.webp",
    industria: "Sumergibles",
    grupo: "industrial",
    isProductPhoto: true,
    specs: {
      alcance: "Pozo Profundo",
      tiempo: "Hermético",
      operacion: "Alto Rendimiento",
    },
  },
];

/* =========================================
   Sectores B2B (Enfoque Empresas, Escuelas, Hoteles...)
========================================= */
const SECTORES = [
  {
    id: "empresas-oficinas",
    labelCorto: "Empresas y Oficinas",
    titulo: "Empresas y Oficinas",
    icon: Building2,
    titular: "Hidratación continua sin garrafones ni logística extra",
    descripcion:
      "Equipamos corporativos, oficinas y centros de trabajo con purificación directa y presión constante para áreas comunes, comedores y salas de juntas.",
    imagen: "/img/proyectosEmpresariales/centros.webp",
    puntos: [
      "Reducción significativa del gasto mensual frente a garrafones y botellas.",
      "Abastecimiento ilimitado sin almacenamiento ni carga pesada para tu equipo.",
      "Instalación limpia, mantenimiento programado y facturación corporativa.",
    ],
    especialidadesIds: [3, 6, 4],
  },
  {
    id: "escuelas-universidades",
    labelCorto: "Escuelas",
    titulo: "Escuelas y Universidades",
    icon: GraduationCap,
    titular: "Agua purificada segura para toda tu comunidad estudiantil",
    descripcion:
      "Diseñamos sistemas de filtración de alto flujo, estaciones de rellenado y redes presurizadas que resisten jornadas escolares de alta demanda.",
    imagen: "/img/proyectosEmpresariales/escuelas.webp",
    puntos: [
      "Purificación por etapas y ósmosis inversa conforme a normativas de salud.",
      "Fomenta el uso de termos reutilizables reduciendo residuos plásticos en el plantel.",
      "Sistemas hidráulicos y calentamiento confiable para laboratorios y regaderas.",
    ],
    especialidadesIds: [3, 6, 4],
  },
  {
    id: "hoteles-hospitalidad",
    labelCorto: "Hoteles",
    titulo: "Hoteles y Hospitalidad",
    icon: Hotel,
    titular: "Experiencia 24/7 para huéspedes y eficiencia en áreas de servicio",
    descripcion:
      "Desde máquinas vending personalizadas con la imagen de tu hotel hasta sistemas térmicos y filtración automatizada para albercas y spas.",
    imagen: "/img/proyectosEmpresariales/Hoteles.webp",
    puntos: [
      "Vending machines personalizadas que operan 24/7 sin requerir personal.",
      "Calentamiento de alta eficiencia térmica para habitaciones y zonas húmedas.",
      "Filtración y dosificación automatizada para albercas, jacuzzis y spas.",
    ],
    especialidadesIds: [2, 5, 4],
  },
  {
    id: "restaurantes-cafeterias",
    labelCorto: "Restaurantes",
    titulo: "Restaurantes y Cafeterías",
    icon: UtensilsCrossed,
    titular: "Calidad constante en cada bebida, cocina y producción de hielo",
    descripcion:
      "Garantizamos agua libre de impurezas, cloro y exceso de sales para proteger tus máquinas de café, hornos de vapor y elevar el sabor en mesa.",
    imagen: "/img/proyectosEmpresariales/equipos.webp",
    puntos: [
      "Flujo continuo de agua purificada para cocina, barras y máquinas de hielo.",
      "Protección contra sarro en cafeteras profesionales y equipos térmicos.",
      "Presión constante en horas pico mediante sistemas hidroneumáticos.",
    ],
    especialidadesIds: [3, 6, 4],
  },
  {
    id: "centros-comerciales",
    labelCorto: "Plazas y Centros",
    titulo: "Centros Comerciales y Plazas",
    icon: Store,
    titular: "Infraestructura de alto volumen para operaciones de tráfico intenso",
    descripcion:
      "Desarrollamos plantas purificadoras de +10,000 L/día, bombeo de presión constante y soluciones de tratamiento de aguas para complejos comerciales.",
    imagen: "/img/proyectosEmpresariales/centros.webp",
    puntos: [
      "Ingeniería hidráulica calculada para operación continua sin caídas de caudal.",
      "Plantas purificadoras llave en mano listas para abastecer locatarios o público.",
      "Tratamiento y reutilización de aguas grises orientado a metas sustentables.",
    ],
    especialidadesIds: [3, 6, 8],
  },
  {
    id: "franquicias-retail",
    labelCorto: "Franquicias",
    titulo: "Franquicias y Retail",
    icon: Briefcase,
    titular: "Modelos llave en mano listos para escalar en múltiples sucursales",
    descripcion:
      "Acompañamos a grupos inversionistas y marcas comerciales en la estandarización, equipamiento y despliegue rápido de puntos de venta DarmaxAgua.",
    imagen: "/img/proyectosEmpresariales/franquisias.webp",
    puntos: [
      "Estandarización de equipos, imagen y operación autónoma 24/7.",
      "Implementación ágil entre 15 y 30 días con asesoría técnica integral.",
      "Respaldo en refacciones, consumibles y soporte en toda la República.",
    ],
    especialidadesIds: [1, 2, 3],
  },
  {
    id: "clinicas-spas",
    labelCorto: "Clínicas y Spas",
    titulo: "Clínicas, Gimnasios y Spas",
    icon: HeartPulse,
    titular: "Control sanitario, climatización y agua de alta pureza",
    descripcion:
      "Soluciones confiables para espacios de salud y bienestar que exigen estándares sanitarios estrictos, agua purificada y equipos silenciosos.",
    imagen: "/img/proyectosEmpresariales/piscinas.webp",
    puntos: [
      "Sistemas de filtración y dosificación automatizada para albercas terapéuticas y spas.",
      "Agua purificada y alcalina para pacientes, usuarios y áreas deportivas.",
      "Climatización térmica eficiente con operación estable todo el año.",
    ],
    especialidadesIds: [5, 4, 6],
  },
  {
    id: "industria-parques",
    labelCorto: "Industria",
    titulo: "Industria y Parques Industriales",
    icon: Factory,
    titular: "Bombeo de uso rudo, presión constante y tratamiento de efluentes",
    descripcion:
      "Integramos equipos hidráulicos en acero inoxidable, bombas sumergibles de pozo profundo y sistemas de aguas residuales para naves y plantas.",
    imagen: "/img/proyectosEmpresariales/residuales.webp",
    puntos: [
      "Bombas de superficie Inox 304/316 y sumergibles de alto rendimiento.",
      "Sistemas presurizadores múltiples de velocidad variable y bajo consumo.",
      "Tratamiento de efluentes y reutilización hídrica orientada a norma ambiental.",
    ],
    especialidadesIds: [7, 8, 9],
  },
];

const BENEFICIOS_B2B = [
  {
    title: "Ahorro operativo real",
    desc: "Reduce el gasto recurrente frente a la compra continua de garrafones y agua embotellada.",
    icon: TrendingDown,
  },
  {
    title: "Ingeniería a la medida",
    desc: "Dimensionamos cada sistema según tu demanda diaria, calidad de agua y espacio disponible.",
    icon: Sliders,
  },
  {
    title: "Operación sustentable",
    desc: "Disminuye plásticos de un solo uso con abastecimiento continuo 24/7 y menor huella ambiental.",
    icon: Leaf,
  },
  {
    title: "Llave en mano y respaldo",
    desc: "Suministro, instalación, puesta en marcha, capacitación y soporte técnico especializado.",
    icon: Wrench,
  },
];

const PROCESO_B2B = [
  {
    step: "01",
    title: "Diagnóstico",
    desc: "Analizamos tu sector, consumo diario, ubicación y condiciones hidráulicas del sitio.",
  },
  {
    step: "02",
    title: "Propuesta técnica",
    desc: "Diseñamos la solución exacta combinando equipos, capacidad y tiempos de entrega.",
  },
  {
    step: "03",
    title: "Instalación",
    desc: "Ejecutamos montaje, pruebas y calibración cuidando la continuidad de tu operación.",
  },
  {
    step: "04",
    title: "Soporte continuo",
    desc: "Capacitamos a tu equipo y respaldamos tu operación con mantenimiento y garantía directa.",
  },
];

const GRUPOS_CATALOGO = [
  { id: "todos", label: "Todas", count: proyectos.length },
  {
    id: "comercial",
    label: "Comercial y Negocio",
    count: proyectos.filter((p) => p.grupo === "comercial").length,
  },
  {
    id: "industrial",
    label: "Ingeniería Hidráulica e Industrial",
    count: proyectos.filter((p) => p.grupo === "industrial").length,
  },
];

/* =========================================
   Motion Helpers
========================================= */
const ease = [0.22, 0.61, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.55, delay, ease },
});

/* =========================================
   UI Primitives
========================================= */
const Container = ({ children, className = "" }) => (
  <div className={`max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 ${className}`}>
    {children}
  </div>
);

const Eyebrow = ({ children, dark = false, centered = false, className = "" }) => (
  <div
    className={`inline-flex items-center gap-3 font-montserrat not-italic ${
      centered ? "justify-center" : ""
    } ${className}`}
  >
    {centered && (
      <span
        className={`h-[1.5px] w-8 sm:w-10 rounded-full shrink-0 ${
          dark ? "bg-[#22c7c9]/60" : "bg-[#168387]/55"
        }`}
        aria-hidden="true"
      />
    )}
    <span
      className={`font-montserrat not-italic font-bold tracking-[0.2em] sm:tracking-[0.24em] text-xs sm:text-[13px] uppercase ${
        dark ? "text-[#22c7c9]" : "text-[#168387]"
      }`}
    >
      {children}
    </span>
    <span
      className={`h-[1.5px] w-8 sm:w-11 rounded-full shrink-0 ${
        dark ? "bg-[#22c7c9]/60" : "bg-[#168387]/55"
      }`}
      aria-hidden="true"
    />
  </div>
);

const fieldInputClass =
  "w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-[#031638] placeholder-slate-400 font-medium text-sm focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 outline-none transition-all font-montserrat not-italic";

const fieldLabelClass =
  "block text-[11px] font-bold uppercase tracking-widest text-[#168387] mb-1.5 font-montserrat not-italic";

export default function ProyectosEmpresariales() {
  const [selectedSectorId, setSelectedSectorId] = useState(SECTORES[0].id);
  const [grupoCatalogo, setGrupoCatalogo] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [selectedProyectoId, setSelectedProyectoId] = useState(proyectos[0].id);

  const sectorActual = useMemo(
    () => SECTORES.find((s) => s.id === selectedSectorId) || SECTORES[0],
    [selectedSectorId]
  );

  const especialidadesSector = useMemo(
    () =>
      (sectorActual.especialidadesIds || [])
        .map((id) => proyectos.find((p) => p.id === id))
        .filter(Boolean),
    [sectorActual]
  );

  const proyectosFiltrados = useMemo(() => {
    let base =
      grupoCatalogo === "todos"
        ? proyectos
        : proyectos.filter((p) => p.grupo === grupoCatalogo);

    if (busqueda.trim() !== "") {
      const q = busqueda.toLowerCase().trim();
      base = base.filter(
        (p) =>
          p.titulo.toLowerCase().includes(q) ||
          p.descripcion.toLowerCase().includes(q) ||
          p.industria.toLowerCase().includes(q)
      );
    }
    return base;
  }, [grupoCatalogo, busqueda]);

  // Mantener una especialidad válida seleccionada al filtrar
  useEffect(() => {
    if (
      proyectosFiltrados.length > 0 &&
      !proyectosFiltrados.some((p) => p.id === selectedProyectoId)
    ) {
      setSelectedProyectoId(proyectosFiltrados[0].id);
    }
  }, [proyectosFiltrados, selectedProyectoId]);

  const proyectoActivo = useMemo(
    () =>
      proyectosFiltrados.find((p) => p.id === selectedProyectoId) ||
      proyectosFiltrados[0] ||
      proyectos[0],
    [proyectosFiltrados, selectedProyectoId]
  );

  /* Formulario de Cotización */
  const [form, setForm] = useState({
    nombre: "",
    empresa: "",
    email: "",
    telefono: "",
    sector: "",
    proyecto: "",
    detalles: "",
  });

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const irASector = (sectorId) => {
    setSelectedSectorId(sectorId);
    document.getElementById("sectores")?.scrollIntoView({ behavior: "smooth" });
  };

  const irAEspecialidad = (proyecto) => {
    setGrupoCatalogo("todos");
    setBusqueda("");
    setSelectedProyectoId(proyecto.id);
    document
      .getElementById("catalogo-proyectos")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const cotizarSector = (sector) => {
    setForm((prev) => ({
      ...prev,
      sector: sector.titulo,
    }));
    document
      .getElementById("formulario-proyectos")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const cotizarProyecto = (p) => {
    setForm((prev) => ({
      ...prev,
      proyecto: p.titulo,
      sector: prev.sector || p.industria,
    }));
    document
      .getElementById("formulario-proyectos")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleGmailSubmit = (e) => {
    e.preventDefault();
    const subject = `Cotización Empresarial - ${
      form.proyecto || form.sector || "Darmax Agua"
    }`;
    const body = [
      `SOLICITUD DE PROYECTO EMPRESARIAL`,
      `=================================`,
      `Nombre: ${form.nombre}`,
      `Empresa / Organización: ${form.empresa || "No especificada"}`,
      `Email: ${form.email}`,
      `Teléfono: ${form.telefono || "No especificado"}`,
      `Sector: ${form.sector || "General"}`,
      `Especialidad / Solución: ${form.proyecto || "Asesoría a la medida"}`,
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
        <title>
          Proyectos Empresariales | Soluciones para Empresas, Escuelas y Hoteles - Darmax Agua
        </title>
        <meta
          name="description"
          content="Soluciones de purificación de agua e ingeniería hidráulica para empresas, oficinas, escuelas, hoteles, restaurantes, centros comerciales e industrias."
        />
        <meta
          name="keywords"
          content="agua para empresas, purificadores para escuelas, vending para hoteles, plantas purificadoras comerciales, bombas industriales, darmax empresas"
        />
      </Helmet>

      <div className="min-h-screen bg-white text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
        {/* =========================================
            SECTION 1: HERO EDITORIAL LIMPIO (Sin tarjetas)
        ========================================= */}
        <section className="relative bg-white pt-24 sm:pt-28 lg:pt-32 pb-12 lg:pb-16 font-montserrat not-italic">
          <Container>
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Izquierda: Titular B2B y CTAs */}
              <div className="lg:col-span-6">
                <motion.div {...fadeUp(0)}>
                  <Eyebrow>Darmax Empresas</Eyebrow>
                </motion.div>

                <motion.h1
                  {...fadeUp(0.08)}
                  className="mt-4 text-3xl sm:text-5xl lg:text-[48px] xl:text-[56px] font-bold text-[#031638] leading-[1.08] tracking-tight font-montserrat not-italic"
                >
                  Soluciones de agua a la medida de tu{" "}
                  <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                    organización
                  </span>
                </motion.h1>

                <motion.p
                  {...fadeUp(0.14)}
                  className="mt-5 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-xl font-montserrat not-italic"
                >
                  Diseñamos, instalamos y respaldamos sistemas de purificación,
                  dispensado e infraestructura hídrica para{" "}
                  <strong className="text-[#031638] font-semibold">
                    empresas, escuelas, hoteles, restaurantes, plazas e industrias
                  </strong>{" "}
                  en todo México.
                </motion.p>

                <motion.div
                  {...fadeUp(0.2)}
                  className="mt-8 flex flex-wrap items-center gap-4 sm:gap-5"
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("formulario-proyectos")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 sm:px-8 sm:py-4 rounded-full bg-gradient-to-r from-[#072f5f] via-[#056d8f] to-[#00b8b8] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-[0_12px_28px_rgba(5,109,143,0.28)] hover:brightness-105 transition-all cursor-pointer group"
                  >
                    <span>Solicitar propuesta</span>
                    <ChevronRight className="w-4 h-4 stroke-[2.3] group-hover:translate-x-0.5 transition-transform" />
                  </motion.button>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 py-2 text-[#168387] hover:text-[#288EB9] font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 stroke-[2.2]" />
                    <span>Hablar con un asesor</span>
                  </a>
                </motion.div>
              </div>

              {/* Derecha: Una sola imagen editorial amplia */}
              <motion.div {...fadeUp(0.12)} className="lg:col-span-6">
                <div className="relative rounded-[2rem] overflow-hidden aspect-[16/11] bg-[#041830] shadow-[0_22px_55px_rgba(3,22,56,0.14)]">
                  <img
                    src="/img/proyectosEmpresariales/residuales.webp"
                    alt="Infraestructura hídrica empresarial e industrial Darmax Agua"
                    loading="eager"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041830]/60 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between gap-4 text-white">
                    <p className="text-xs sm:text-sm font-semibold tracking-wide text-white/95">
                      Ingeniería hídrica e instalaciones llave en mano
                    </p>
                    <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-widest text-[#22c7c9] shrink-0">
                      Cobertura Nacional
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Franja discreta inferior de acceso rápido por sector */}
            <motion.div
              {...fadeUp(0.24)}
              className="mt-12 lg:mt-16 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs sm:text-[13px]"
            >
              <span className="text-slate-400 font-semibold uppercase tracking-widest text-[10.5px] mr-2">
                Sectores:
              </span>
              {SECTORES.map((s, idx) => (
                <React.Fragment key={s.id}>
                  <button
                    type="button"
                    onClick={() => irASector(s.id)}
                    className="text-slate-600 hover:text-[#168387] font-semibold transition-colors cursor-pointer"
                  >
                    {s.labelCorto}
                  </button>
                  {idx < SECTORES.length - 1 && (
                    <span className="text-slate-300 select-none" aria-hidden="true">
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
            </motion.div>
          </Container>
        </section>

        {/* =========================================
            SECTION 2: SECTORES QUE ATENDEMOS (Pestañas + Vista Editorial 2 Columnas)
        ========================================= */}
        <section
          id="sectores"
          className="py-20 sm:py-24 bg-[#fbfdff] border-t border-slate-100 scroll-mt-16 font-montserrat not-italic"
        >
          <Container>
            <motion.div {...fadeUp(0)} className="max-w-3xl">
              <Eyebrow>Sectores que atendemos</Eyebrow>
              <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-bold tracking-tight leading-[1.15] text-[#031638] font-montserrat not-italic">
                Soluciones diseñadas para{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                  cada espacio
                </span>
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base md:text-lg font-normal leading-relaxed">
                Selecciona tu sector para ver cómo adaptamos nuestros equipos a
                tu consumo diario, flujo de usuarios y requerimientos técnicos.
              </p>
            </motion.div>

            {/* Barra de pestañas limpia (sin tarjetas) */}
            <div className="mt-10 border-b border-slate-200 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1 sm:gap-2 min-w-max">
                {SECTORES.map((sector) => {
                  const Icon = sector.icon;
                  const activo = sector.id === selectedSectorId;
                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => setSelectedSectorId(sector.id)}
                      className={`relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-3.5 text-xs sm:text-[13px] font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                        activo
                          ? "text-[#031638]"
                          : "text-slate-500 hover:text-[#168387]"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          activo ? "text-[#1DB3BA]" : "text-slate-400"
                        }`}
                      />
                      <span>{sector.labelCorto}</span>
                      {activo && (
                        <motion.div
                          layoutId="sectorActiveTabLine"
                          className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-full"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panel editorial único en 2 columnas */}
            <AnimatePresence mode="wait">
              <motion.div
                key={sectorActual.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease }}
                className="mt-10 lg:mt-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Foto editorial del sector */}
                <div className="lg:col-span-6">
                  <div className="relative rounded-[1.75rem] overflow-hidden aspect-[16/11] bg-slate-100 shadow-[0_18px_45px_rgba(3,22,56,0.10)]">
                    <img
                      src={sectorActual.imagen}
                      alt={sectorActual.titulo}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                {/* Detalle abierto sin cajas */}
                <div className="lg:col-span-6">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#168387]">
                    Solución para {sectorActual.titulo}
                  </span>

                  <h3 className="mt-2.5 text-2xl sm:text-3xl font-bold text-[#031638] tracking-tight leading-snug">
                    {sectorActual.titular}
                  </h3>

                  <p className="mt-3.5 text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
                    {sectorActual.descripcion}
                  </p>

                  {/* 3 puntos concretos */}
                  <ul className="mt-6 space-y-3">
                    {sectorActual.puntos.map((punto) => (
                      <li
                        key={punto}
                        className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed"
                      >
                        <CheckCircle2 className="w-5 h-5 text-[#1DB3BA] shrink-0 mt-0.5" />
                        <span>{punto}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Especialidades relacionadas clicables */}
                  {especialidadesSector.length > 0 && (
                    <div className="mt-7 pt-5 border-t border-slate-200/80">
                      <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">
                        Especialidades aplicadas en este sector
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {especialidadesSector.map((esp) => (
                          <button
                            key={esp.id}
                            type="button"
                            onClick={() => irAEspecialidad(esp)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f5ffff] border border-[#ccf7fd] text-[#0b5563] hover:border-[#288EB9] hover:text-[#288EB9] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <span>{esp.titulo}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CTA del sector */}
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => cotizarSector(sectorActual)}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-[0_10px_24px_rgba(40,142,185,0.24)] hover:brightness-105 transition-all cursor-pointer group"
                    >
                      <span>Cotizar para {sectorActual.labelCorto}</span>
                      <ChevronRight className="w-4 h-4 stroke-[2.3] group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <a
                      href={buildWhatsAppUrl(sectorActual.titulo)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#168387] hover:text-[#288EB9] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp directo</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </Container>
        </section>

        {/* =========================================
            SECTION 3: BENEFICIOS B2B (Banda de Contraste Oscuro Sin Tarjetas)
        ========================================= */}
        <section className="py-16 sm:py-24 bg-gradient-to-br from-[#041830] via-[#052d46] to-[#064158] text-white font-montserrat not-italic">
          <Container>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/15">
              <div>
                <Eyebrow dark>Por qué Darmax Empresas</Eyebrow>
                <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15] text-white">
                  Respaldo técnico pensado para tu operación
                </h2>
              </div>
              <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed max-w-md">
                Unimos experiencia en purificación, automatización e hidráulica
                para entregar proyectos rentables y confiables desde el día uno.
              </p>
            </div>

            <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/15">
              {BENEFICIOS_B2B.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    {...fadeUp(0.06 * idx)}
                    className={`py-6 sm:py-4 ${
                      idx === 0
                        ? "lg:pr-8"
                        : idx === BENEFICIOS_B2B.length - 1
                        ? "lg:pl-8"
                        : "lg:px-8"
                    }`}
                  >
                    <Icon className="w-7 h-7 text-[#22c7c9] stroke-[1.8] mb-4" />
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-slate-300 text-sm font-normal leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 4: CATÁLOGO DE ESPECIALIDADES (Opción 1: Índice Interactivo + Ficha Sticky)
        ========================================= */}
        <section
          id="catalogo-proyectos"
          className="py-20 sm:py-28 bg-white scroll-mt-16 font-montserrat not-italic"
        >
          <Container>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <motion.div {...fadeUp(0)} className="max-w-3xl">
                <Eyebrow>Soluciones integrales</Eyebrow>
                <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-bold tracking-tight leading-[1.15] text-[#031638] font-montserrat not-italic">
                  Catálogo de Especialidades{" "}
                  <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                    Industriales y Comerciales
                  </span>
                </h2>
              </motion.div>

              {/* Buscador discreto */}
              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar especialidad..."
                  className="w-full pl-10 pr-4 py-2.5 bg-[#fbfdff] border border-slate-200 rounded-full text-xs sm:text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
              </div>
            </div>

            {/* Pestañas de agrupación limpia */}
            <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
              {GRUPOS_CATALOGO.map((g) => {
                const activo = grupoCatalogo === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGrupoCatalogo(g.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      activo
                        ? "bg-[#031638] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#031638]"
                    }`}
                  >
                    {g.label}{" "}
                    <span
                      className={`ml-1 text-[10px] ${
                        activo ? "text-cyan-300" : "text-slate-400"
                      }`}
                    >
                      ({g.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Índice Interactivo (Izquierda) + Ficha Técnica Grande Sticky (Derecha) */}
            {proyectosFiltrados.length === 0 ? (
              <div className="py-16 text-center border-b border-slate-200">
                <p className="text-slate-600 font-semibold text-base">
                  No encontramos especialidades que coincidan con tu búsqueda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setGrupoCatalogo("todos");
                    setBusqueda("");
                  }}
                  className="mt-4 text-xs font-bold uppercase tracking-wider text-[#168387] hover:text-[#288EB9] underline cursor-pointer"
                >
                  Mostrar todas las especialidades
                </button>
              </div>
            ) : (
              <div className="mt-10 grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Columna Izquierda: Lista con separadores hairline (y acordeón en móvil) */}
                <div className="lg:col-span-5 border-t border-slate-200 divide-y divide-slate-200">
                  {proyectosFiltrados.map((p, idx) => {
                    const isSelected = proyectoActivo?.id === p.id;
                    const numero = String(idx + 1).padStart(2, "0");

                    return (
                      <div key={p.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedProyectoId(p.id)}
                          className={`w-full text-left py-4 sm:py-5 pr-3 flex items-center justify-between gap-4 transition-colors cursor-pointer border-l-[3px] ${
                            isSelected
                              ? "border-[#1DB3BA] bg-[#f5ffff] pl-4"
                              : "border-transparent hover:bg-slate-50/70 pl-2"
                          }`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span
                              className={`text-xs font-bold tabular-nums mt-1 shrink-0 ${
                                isSelected ? "text-[#168387]" : "text-slate-400"
                              }`}
                            >
                              {numero}
                            </span>
                            <div className="min-w-0">
                              <h3
                                className={`text-[15px] sm:text-base font-bold tracking-tight leading-snug transition-colors ${
                                  isSelected
                                    ? "text-[#031638]"
                                    : "text-slate-700"
                                }`}
                              >
                                {p.titulo}
                              </h3>
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5 block">
                                {p.industria}
                              </span>
                            </div>
                          </div>

                          <ChevronRight
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isSelected
                                ? "text-[#1DB3BA] rotate-90 lg:rotate-0"
                                : "text-slate-300"
                            }`}
                          />
                        </button>

                        {/* Vista acordeón en móvil/tablet (< lg) */}
                        <AnimatePresence initial={false}>
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="lg:hidden overflow-hidden bg-[#fbfdff] border-l-[3px] border-[#1DB3BA] px-4 pb-5 pt-2"
                            >
                              <div
                                className={`rounded-2xl overflow-hidden aspect-[16/10] mb-4 ${
                                  p.isProductPhoto
                                    ? "bg-white border border-slate-100 p-4"
                                    : "bg-slate-100"
                                }`}
                              >
                                <img
                                  src={p.imagen}
                                  alt={p.titulo}
                                  className={`w-full h-full ${
                                    p.isProductPhoto
                                      ? "object-contain"
                                      : "object-cover"
                                  }`}
                                />
                              </div>

                              <p className="text-slate-600 text-sm leading-relaxed">
                                {p.descripcion}
                              </p>

                              <div className="grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 py-3 my-4 text-center">
                                <div className="px-1">
                                  <span className="block text-[9.5px] font-bold uppercase tracking-wider text-[#168387]">
                                    Alcance
                                  </span>
                                  <span className="block text-xs font-bold text-[#031638] mt-0.5">
                                    {p.specs.alcance}
                                  </span>
                                </div>
                                <div className="px-1">
                                  <span className="block text-[9.5px] font-bold uppercase tracking-wider text-[#168387]">
                                    Despliegue
                                  </span>
                                  <span className="block text-xs font-bold text-[#031638] mt-0.5">
                                    {p.specs.tiempo}
                                  </span>
                                </div>
                                <div className="px-1">
                                  <span className="block text-[9.5px] font-bold uppercase tracking-wider text-[#168387]">
                                    Operación
                                  </span>
                                  <span className="block text-xs font-bold text-[#031638] mt-0.5">
                                    {p.specs.operacion}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => cotizarProyecto(p)}
                                  className="flex-1 py-3 px-5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                                >
                                  Cotizar especialidad
                                </button>
                                <a
                                  href={buildWhatsAppUrl(p.titulo)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="py-3 px-4 rounded-full border border-[#c4eef5] text-[#168387] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                {/* Columna Derecha: Ficha editorial grande sticky en escritorio */}
                <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-28">
                  <AnimatePresence mode="wait">
                    {proyectoActivo && (
                      <motion.div
                        key={proyectoActivo.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease }}
                        className="rounded-[2rem] overflow-hidden border border-slate-200/85 bg-[#fbfdff]"
                      >
                        <div
                          className={`relative aspect-[16/10] overflow-hidden ${
                            proyectoActivo.isProductPhoto
                              ? "bg-white p-8 border-b border-slate-100"
                              : "bg-slate-100"
                          }`}
                        >
                          <img
                            src={proyectoActivo.imagen}
                            alt={proyectoActivo.titulo}
                            className={`w-full h-full ${
                              proyectoActivo.isProductPhoto
                                ? "object-contain"
                                : "object-cover object-center"
                            }`}
                          />
                        </div>

                        <div className="p-8 xl:p-9">
                          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#168387]">
                            {proyectoActivo.industria}
                          </span>

                          <h3 className="mt-2 text-2xl xl:text-[28px] font-bold text-[#031638] tracking-tight leading-snug">
                            {proyectoActivo.titulo}
                          </h3>

                          <p className="mt-3 text-slate-600 text-base font-normal leading-relaxed">
                            {proyectoActivo.descripcion}
                          </p>

                          {/* Ficha técnica horizontal con separadores sutiles */}
                          <div className="grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 py-4 my-6">
                            <div className="pr-4">
                              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#168387]">
                                Alcance
                              </span>
                              <span className="block text-sm sm:text-[15px] font-bold text-[#031638] mt-1">
                                {proyectoActivo.specs.alcance}
                              </span>
                            </div>
                            <div className="px-5">
                              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#168387]">
                                Despliegue
                              </span>
                              <span className="block text-sm sm:text-[15px] font-bold text-[#031638] mt-1">
                                {proyectoActivo.specs.tiempo}
                              </span>
                            </div>
                            <div className="pl-5">
                              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#168387]">
                                Operación
                              </span>
                              <span className="block text-sm sm:text-[15px] font-bold text-[#031638] mt-1">
                                {proyectoActivo.specs.operacion}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4">
                            <button
                              type="button"
                              onClick={() => cotizarProyecto(proyectoActivo)}
                              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-[0_10px_24px_rgba(40,142,185,0.25)] hover:brightness-105 transition-all cursor-pointer group"
                            >
                              <span>Cotizar esta especialidad</span>
                              <ChevronRight className="w-4 h-4 stroke-[2.3] group-hover:translate-x-0.5 transition-transform" />
                            </button>

                            <a
                              href={buildWhatsAppUrl(proyectoActivo.titulo)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-5 py-3.5 text-[#168387] hover:text-[#288EB9] font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors"
                            >
                              <MessageCircle className="w-4 h-4 stroke-[2.2]" />
                              <span>Consultar por WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </Container>
        </section>

        {/* =========================================
            SECTION 5: CÓMO TRABAJAMOS (Tipográfico abierto, sin tarjetas)
        ========================================= */}
        <section className="py-20 sm:py-24 bg-[#fbfdff] border-y border-slate-100 font-montserrat not-italic">
          <Container>
            <motion.div {...fadeUp(0)} className="max-w-2xl">
              <Eyebrow>Proceso empresarial</Eyebrow>
              <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl lg:text-[44px] xl:text-[50px] font-bold tracking-tight leading-[1.15] text-[#031638] font-montserrat not-italic">
                Así implementamos{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                  tu proyecto
                </span>
              </h2>
            </motion.div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {PROCESO_B2B.map((item, idx) => (
                <motion.div key={item.step} {...fadeUp(0.08 * idx)}>
                  <div className="h-[2px] w-full bg-slate-200 mb-6 overflow-hidden">
                    <div className="h-full w-14 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA]" />
                  </div>
                  <span className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#031638] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-slate-600 text-sm font-normal leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </Container>
        </section>

        {/* =========================================
            SECTION 6: CIERRE SPLIT 50/50 — CONTACTO DIRECTO + FORMULARIO
        ========================================= */}
        <section
          id="formulario-proyectos"
          className="py-20 sm:py-28 bg-white scroll-mt-16 font-montserrat not-italic"
        >
          <Container>
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Izquierda: Información abierta sin tarjeta */}
              <motion.div {...fadeUp(0)} className="lg:col-span-5">
                <Eyebrow>Atención corporativa</Eyebrow>
                <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] text-[#031638]">
                  Hablemos de tu{" "}
                  <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1">
                    próximo proyecto
                  </span>
                </h2>
                <p className="mt-4 text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
                  Cuéntanos sobre tu empresa, escuela, hotel o instalación.
                  Nuestro equipo técnico preparará una propuesta clara con
                  equipos, capacidad y tiempos de implementación.
                </p>

                <ul className="mt-7 space-y-3">
                  {[
                    "Evaluación técnica y dimensionamiento a la medida",
                    "Propuesta comercial con opciones llave en mano",
                    "Instalación, puesta en marcha y soporte en todo México",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#1DB3BA] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Canales directos */}
                <div className="mt-9 pt-7 border-t border-slate-200 space-y-4">
                  <a
                    href={buildWhatsAppUrl(form.proyecto || form.sector)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#E0F8F9] text-[#007c89] group-hover:bg-[#288EB9] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        WhatsApp empresarial
                      </span>
                      <span className="text-sm sm:text-base font-bold text-[#031638] group-hover:text-[#288EB9] transition-colors">
                        +52 55 1965 5369
                      </span>
                    </div>
                  </a>

                  <a
                    href={`mailto:${GMAIL_TO}`}
                    className="flex items-center gap-3.5 group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#E0F8F9] text-[#007c89] group-hover:bg-[#288EB9] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        Correo corporativo
                      </span>
                      <span className="text-sm sm:text-base font-bold text-[#031638] group-hover:text-[#288EB9] transition-colors">
                        {GMAIL_TO}
                      </span>
                    </div>
                  </a>

                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#E0F8F9] text-[#007c89] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        Cobertura
                      </span>
                      <span className="text-sm font-semibold text-slate-700">
                        Atención e instalación en toda la República Mexicana
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Derecha: Única superficie elevada dedicada al formulario */}
              <motion.div
                {...fadeUp(0.1)}
                className="lg:col-span-7 rounded-[2rem] bg-[#fbfdff] border border-slate-200/85 p-6 sm:p-10 shadow-[0_18px_50px_rgba(3,22,56,0.065)]"
              >
                <h3 className="text-xl sm:text-2xl font-bold text-[#031638] tracking-tight">
                  Solicita tu propuesta técnica
                </h3>
                <p className="mt-1.5 text-slate-500 text-sm">
                  Completa los datos y generaremos el correo listo para enviar a
                  nuestro equipo de ingeniería.
                </p>

                <form
                  onSubmit={handleGmailSubmit}
                  className="mt-7 space-y-5 font-montserrat not-italic"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={fieldLabelClass}>
                        Nombre completo <span className="text-[#288EB9]">*</span>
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
                        Empresa, escuela u organización
                      </label>
                      <input
                        type="text"
                        name="empresa"
                        value={form.empresa}
                        onChange={onChange}
                        placeholder="Ej. Hotel Vista Real"
                        className={fieldInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={fieldLabelClass}>
                        Correo electrónico{" "}
                        <span className="text-[#288EB9]">*</span>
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

                    <div>
                      <label className={fieldLabelClass}>
                        Teléfono / WhatsApp
                      </label>
                      <input
                        type="tel"
                        name="telefono"
                        value={form.telefono}
                        onChange={onChange}
                        placeholder="Ej. 55 1234 5678"
                        className={fieldInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={fieldLabelClass}>Sector</label>
                      <div className="relative">
                        <select
                          name="sector"
                          value={form.sector}
                          onChange={onChange}
                          className={`${fieldInputClass} pr-9 cursor-pointer appearance-none`}
                        >
                          <option value="">Seleccionar sector...</option>
                          {SECTORES.map((s) => (
                            <option key={s.id} value={s.titulo}>
                              {s.titulo}
                            </option>
                          ))}
                          <option value="Otro">Otro / Solución Mixta</option>
                        </select>
                        <ChevronDown className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className={fieldLabelClass}>
                        Especialidad o equipo
                      </label>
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
                      Detalles del proyecto{" "}
                      <span className="text-[#288EB9]">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      name="detalles"
                      value={form.detalles}
                      onChange={onChange}
                      placeholder="Indica ubicación, usuarios aproximados o litros diarios requeridos y fecha estimada..."
                      className={`${fieldInputClass} resize-none`}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="w-full sm:flex-1 px-7 py-3.5 bg-gradient-to-r from-[#072f5f] via-[#056d8f] to-[#00b8b8] text-white font-bold rounded-full shadow-[0_12px_26px_rgba(5,109,143,0.26)] hover:brightness-105 transition-all text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Mail className="w-4 h-4 stroke-[2.2]" />
                      <span>Abrir Gmail y enviar</span>
                    </motion.button>

                    <a
                      href={buildMailto({
                        to: GMAIL_TO,
                        subject: `Consulta Proyecto: ${
                          form.proyecto || form.sector || "Empresarial"
                        }`,
                        body: form.detalles || "Solicitud de cotización empresarial",
                      })}
                      className="w-full sm:w-auto px-6 py-3.5 bg-white border border-slate-200 text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9] font-bold rounded-full transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <span>Otro correo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </form>
              </motion.div>
            </div>
          </Container>
        </section>
      </div>
    </>
  );
}
