import React, { useState, useEffect, useRef, useId } from "react";
import {
  ShoppingBagIcon,
  Bars3Icon,
  UserIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useCarrito } from "../context/CarritoContext";
import { useUser } from "../context/UserContext";
import { useSettings } from "../context/SettingsContext";
import CarritoLateral from "./CarritoLateral";
import ShatterLogo from "./ShatterLogo";
import NavbarChristmasLights from "./NavbarChristmasLights";
import { BRAND_LOGOS, FEATURE_FLAGS } from "../config/featureFlags";

/* --- Temas Dinámicos por Ruta --- */
const PATH_THEMES = {
  "/vending-info": { accent: "#5188C9", bg: "bg-[#5188C9]/10", hover: "bg-[#5188C9]/5" },
  "/purificadora-info": { accent: "#7DD3FC", bg: "bg-[#7DD3FC]/10", hover: "bg-[#7DD3FC]/5" },
  "/vending-limpieza-info": { accent: "#53c406", bg: "bg-[#53c406]/10", hover: "bg-[#53c406]/5" },
  "/duo-emprendedor-info": { accent: "#73cdbd", bg: "bg-[#73cdbd]/10", hover: "bg-[#73cdbd]/5" },
  "/tridente-info": { accent: "#4d79bf", bg: "bg-[#4d79bf]/10", hover: "bg-[#4d79bf]/5" },
  "/megalodon-info": { accent: "#2f7384", bg: "bg-[#2f7384]/10", hover: "bg-[#2f7384]/5" },
};

/* --- Enlace con efecto serpiente: línea inferior que se extiende y forma la píldora --- */
function SnakePillLink({
  link,
  isActive,
  activeBgClass,
  activeTextClass,
  hoverFillClass,
  strokeStart,
  strokeEnd,
  accentStyle,
  currentTheme,
  onClick,
}) {
  const linkRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const gradId = useId();

  const measure = () => {
    const el = linkRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
  };

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [link.text]);

  useEffect(() => {
    setIsHovered(false);
  }, [isActive]);

  const pad = 1;
  const x0 = pad;
  const x1 = Math.max(size.w - pad, x0 + 2);
  const y0 = pad;
  const y1 = Math.max(size.h - pad, y0 + 2);
  const r = Math.min((y1 - y0) / 2, (x1 - x0) / 2);
  const xLeft = x0 + r;
  const xRight = x1 - r;
  const cx = (x0 + x1) / 2;

  // Dos mitades simétricas: nacen en el centro inferior (como la línea anterior),
  // se extienden hacia ambos extremos, rodean las puntas y cierran la cápsula arriba.
  const rightSnakePath = `M ${cx} ${y1} L ${xRight} ${y1} A ${r} ${r} 0 0 0 ${xRight} ${y0} L ${cx} ${y0}`;
  const leftSnakePath = `M ${cx} ${y1} L ${xLeft} ${y1} A ${r} ${r} 0 0 1 ${xLeft} ${y0} L ${cx} ${y0}`;
  const showSnake = !isActive && size.w > 0 && size.h > 0;

  return (
    <Link
      ref={linkRef}
      to={link.href}
      onClick={onClick}
      onMouseEnter={() => {
        measure();
        setIsHovered(true);
      }}
      onMouseLeave={() => setIsHovered(false)}
      className={`px-3.5 lg:px-4 py-2 rounded-full font-bold transition-all duration-300 text-[10.5px] lg:text-[11px] tracking-[0.15em] uppercase whitespace-nowrap relative ${
        isActive ? `${activeBgClass} opacity-100` : "opacity-70 hover:opacity-100"
      }`}
      style={isActive && currentTheme ? accentStyle : {}}
    >
      {showSnake && (
        <>
          {/* Relleno suave que aparece conforme la línea cierra la píldora */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25, delay: isHovered ? 0.16 : 0, ease: "easeOut" }}
            className={`pointer-events-none absolute inset-0 rounded-full ${hoverFillClass}`}
          />
          {/* Trazo serpiente que nace en la línea inferior y envuelve la cápsula */}
          <svg
            aria-hidden="true"
            width={size.w}
            height={size.h}
            viewBox={`0 0 ${size.w} ${size.h}`}
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            <defs>
              <linearGradient
                id={gradId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2={size.w}
                y2="0"
              >
                <stop offset="0%" stopColor={strokeStart} />
                <stop offset="100%" stopColor={strokeEnd} />
              </linearGradient>
            </defs>
            {[leftSnakePath, rightSnakePath].map((d, idx) => (
              <motion.path
                key={idx}
                d={d}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth={1.65}
                strokeLinecap="round"
                initial={false}
                animate={{
                  pathLength: isHovered ? 1 : 0,
                  opacity: isHovered ? 0.8 : 0,
                }}
                transition={{
                  pathLength: {
                    duration: isHovered ? 0.44 : 0.26,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  opacity: {
                    duration: isHovered ? 0.12 : 0.2,
                    delay: isHovered ? 0 : 0.08,
                  },
                }}
              />
            ))}
          </svg>
        </>
      )}

      <span className={`relative z-10 ${isActive && !currentTheme ? activeTextClass : ""}`}>
        {link.text}
      </span>
    </Link>
  );
}

export default function NavBar({ topOffsetClass = "top-0" }) {
  const [navOpen, setNavOpen] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  
  const { brandingMode: globalMode } = useSettings();
  const [localMode, setLocalMode] = useState(globalMode);
  
  const { carrito } = useCarrito();
  const { user } = useUser();
  const location = useLocation();
  const navRef = useRef(null);

  // Determinar tema actual basado en la ruta
  const currentTheme = PATH_THEMES[location.pathname] || null;

  const isHome = location.pathname === "/";

  useEffect(() => {
    setLocalMode(globalMode);
  }, [globalMode]);

  const totalItems = carrito.reduce((acc, p) => acc + p.cantidad, 0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          setIsScrolled((prev) => ((scrollY > 20) !== prev ? scrollY > 20 : prev));

          const darkSections = ["/purificadores-caseros"];
          if (location.pathname === "/") {
            setIsDarkTheme((prev) => ((scrollY > 600) !== prev ? scrollY > 600 : prev));
          } else if (darkSections.includes(location.pathname)) {
            setIsDarkTheme(true);
          } else {
            setIsDarkTheme(false); 
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavClick = (href) => {
    setNavOpen(false);
    if (href === "/" && location.pathname === "/") {
      scrollToTop();
      return;
    }
    if (href.startsWith("/#") && location.pathname === "/") {
      const targetId = href.slice(2);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const y = targetEl.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    }
  };

  const isNavLinkActive = (href) => {
    if (href === "/") return location.pathname === "/" && location.hash !== "#calculadora-negocio";
    if (href === "/#calculadora-negocio") {
      return location.pathname === "/" && location.hash === "#calculadora-negocio";
    }
    if (href === "/productos") {
      return (
        location.pathname.startsWith("/productos") ||
        location.pathname.startsWith("/producto/")
      );
    }
    return location.pathname.startsWith(href);
  };

  const navLinks = [
    { href: "/", text: "INICIA TU NEGOCIO" },
    { href: "/nosotros", text: "NOSOTROS" },
    { href: "/proyectos-empresariales", text: "PROYECTOS" },
    { href: "/#calculadora-negocio", text: "CALCULA TU ROI" },
    ...(FEATURE_FLAGS.STORE_ENABLED ? [{ href: "/productos", text: "TIENDA" }] : []),
    { href: "/blog", text: "BLOG" },
    { href: "/faq", text: "FAQ" },
    { href: "/contacto", text: "CONTACTO" },
  ];

  const isClean = localMode === 'clean';

  // Estilos dinámicos premium
  const bgClass = isDarkTheme 
    ? "bg-slate-950/80 backdrop-blur-xl border-white/5" 
    : "bg-white/80 backdrop-blur-xl border-slate-200/50";
  
  const textClass = isDarkTheme ? "text-white" : "text-slate-900";
  
  // Logica de color de acento y gradiente activo (Negocio de Agua vs Darmax Clean)
  let accentStyle = { color: isDarkTheme ? "#24d4da" : "#168387" };
  let activeBgClass = "bg-gradient-to-r from-[#288EB9]/15 to-[#1DB3BA]/15 border border-[#288EB9]/25 shadow-sm";
  let activeTextClass = "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent";
  let hoverFillClass = "bg-gradient-to-r from-[#288EB9]/12 to-[#1DB3BA]/12";
  let strokeStart = "#288EB9";
  let strokeEnd = "#1DB3BA";
  let hoverLineColor = "#288EB9";

  if (currentTheme) {
    accentStyle = { color: currentTheme.accent };
    activeBgClass = currentTheme.bg;
    activeTextClass = "";
    hoverFillClass = currentTheme.bg;
    strokeStart = currentTheme.accent;
    strokeEnd = currentTheme.accent;
    hoverLineColor = currentTheme.accent;
  } else if (isClean) {
    accentStyle = { color: "#53c406" };
    activeBgClass = "bg-gradient-to-r from-[#53c406]/15 via-[#5bc809]/15 to-[#90e119]/15 border border-[#53c406]/25 shadow-sm";
    activeTextClass = "bg-gradient-to-r from-[#53c406] via-[#5bc809] to-[#90e119] bg-clip-text text-transparent";
    hoverFillClass = "bg-gradient-to-r from-[#53c406]/12 via-[#5bc809]/12 to-[#90e119]/12";
    strokeStart = "#53c406";
    strokeEnd = "#90e119";
    hoverLineColor = "#53c406";
  }

  const normalLogoSrc = isDarkTheme 
    ? BRAND_LOGOS.white 
    : BRAND_LOGOS.black;

  const isCleanActive = isHome && !isScrolled && globalMode === "clean";
  const currentLogoSrc = isCleanActive ? BRAND_LOGOS.clean : normalLogoSrc;
  const seasonalLightsVariant = FEATURE_FLAGS.NEW_YEAR_ENABLED
    ? "newyear"
    : FEATURE_FLAGS.CHRISTMAS_SNOW_ENABLED
      ? "christmas"
      : null;
  const christmasLogoShadowClass =
    FEATURE_FLAGS.CHRISTMAS_SNOW_ENABLED && !isDarkTheme
      ? "[filter:drop-shadow(0_1px_2px_rgba(10,35,65,0.42))_drop-shadow(0_0_1px_rgba(10,35,65,0.28))]"
      : "";

  return (
    <>
      <nav
        ref={navRef}
        className={`
          fixed ${topOffsetClass} left-0 right-0 z-50 w-full flex items-center h-[72px]
          transition-all duration-500 border-b font-montserrat not-italic
          ${bgClass}
          ${isScrolled ? 'shadow-[0_8px_32px_rgba(0,0,0,0.08)]' : ''}
        `}
      >
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between h-full px-6 lg:px-10">
          
          <div className="shrink-0 flex items-center min-w-[125px] sm:min-w-[135px]">
            <Link 
              to="/" 
              onClick={scrollToTop} 
              className="inline-flex items-center transition-transform duration-300 hover:scale-105 active:scale-95"
              aria-label="Darmax Home"
            >
              <ShatterLogo
                currentSrc={currentLogoSrc}
                alt="Logo Darmax"
                className={`h-10 md:h-11 ${christmasLogoShadowClass}`}
              />
            </Link>
          </div>

          <div className={`hidden nav:flex items-center justify-center gap-1.5 xl:gap-2 flex-1 px-4 xl:px-6 ${textClass}`}>
            {navLinks.map((link) => {
              const isActive = isNavLinkActive(link.href);
              return (
                <SnakePillLink
                  key={link.href}
                  link={link}
                  isActive={isActive}
                  activeBgClass={activeBgClass}
                  activeTextClass={activeTextClass}
                  hoverFillClass={hoverFillClass}
                  strokeStart={strokeStart}
                  strokeEnd={strokeEnd}
                  accentStyle={accentStyle}
                  currentTheme={currentTheme}
                  onClick={() => handleNavClick(link.href)}
                />
              );
            })}
          </div>

          {/* Seccion de usuario y carrito */}
          {(FEATURE_FLAGS.CUSTOMER_AUTH_ENABLED || FEATURE_FLAGS.CART_ENABLED) && (
            <div className={`hidden nav:flex items-center gap-5 shrink-0 ${textClass}`}>
              {FEATURE_FLAGS.CUSTOMER_AUTH_ENABLED && (
                <Link
                  to={user ? "/perfil" : "/login"}
                  className="group p-1"
                  aria-label={user ? "Mi perfil" : "Iniciar sesión"}
                  title={user ? "Mi perfil" : "Iniciar sesión"}
                >
                  <UserIcon
                    className="w-5 h-5 transition-all group-hover:scale-110 cursor-pointer"
                    style={location.pathname === "/perfil" ? accentStyle : {}}
                  />
                </Link>
              )}
              {FEATURE_FLAGS.CART_ENABLED && (
                <button
                  type="button"
                  onClick={() => setShowCart(true)}
                  className="relative group p-1 cursor-pointer"
                  aria-label="Abrir carrito de compras"
                  title="Carrito de compras"
                >
                  <ShoppingBagIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
                  {totalItems > 0 && (
                    <span
                      className="absolute -top-1 -right-1 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full shadow-lg"
                      style={{ backgroundColor: hoverLineColor }}
                    >
                      {totalItems}
                    </span>
                  )}
                </button>
              )}
            </div>
          )}

          <div className={`flex items-center justify-end nav:hidden gap-x-4 ${textClass}`}>
            {FEATURE_FLAGS.CUSTOMER_AUTH_ENABLED && (
              <Link
                to={user ? "/perfil" : "/login"}
                aria-label={user ? "Mi perfil" : "Iniciar sesión"}
              >
                <UserIcon className="w-6 h-6 active:scale-90" />
              </Link>
            )}
            {FEATURE_FLAGS.CART_ENABLED && (
              <button
                type="button"
                onClick={() => setShowCart(true)}
                className="relative p-1"
                aria-label="Abrir carrito de compras"
              >
                <ShoppingBagIcon className="w-6 h-6 active:scale-90" />
                {totalItems > 0 && (
                  <span
                    className="absolute -top-0.5 -right-0.5 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full shadow-md"
                    style={{ backgroundColor: hoverLineColor }}
                  >
                    {totalItems}
                  </span>
                )}
              </button>
            )}
            <button 
              onClick={() => setNavOpen(!navOpen)} 
              className="p-1 transition-colors"
              aria-label={navOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            >
              {navOpen ? <XMarkIcon className="w-7 h-7" /> : <Bars3Icon className="w-7 h-7" />}
            </button>
          </div>
        </div>
        {seasonalLightsVariant && (
          <NavbarChristmasLights isDark={isDarkTheme} variant={seasonalLightsVariant} />
        )}
      </nav>

      {/* Menú Lateral Móvil */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-xs bg-slate-950/95 backdrop-blur-2xl z-[60] transform transition-transform duration-700 ease-in-out shadow-2xl border-l border-white/5 font-montserrat not-italic ${navOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="relative flex justify-between items-center px-8 h-20 border-b border-white/5">
          <img 
            src={BRAND_LOGOS.white} 
            alt="Logo Darmax" 
            width="120"
            height="36"
            className="h-9 w-auto object-contain" 
          />
          <button 
            onClick={() => setNavOpen(false)} 
            className="text-white/50 hover:text-white hover:rotate-90 transition-all duration-500"
            aria-label="Cerrar menú"
          >
            <XMarkIcon className="w-8 h-8" />
          </button>
          {seasonalLightsVariant && navOpen && (
            <NavbarChristmasLights isDark compact interactive={false} variant={seasonalLightsVariant} />
          )}
        </div>
        <nav className="flex flex-col p-8 space-y-2">
          {navLinks.map((link) => {
            const isActive = isNavLinkActive(link.href);
            return (
              <Link 
                key={link.href} 
                to={link.href} 
                className={`px-6 py-4 rounded-2xl font-bold text-xs tracking-[0.18em] transition-all duration-300 uppercase ${isActive ? `${activeBgClass}` : "text-slate-400 hover:text-white hover:bg-white/5"}`} 
                style={isActive && currentTheme ? accentStyle : {}}
                onClick={() => handleNavClick(link.href)}
              >
                <span className={isActive && !currentTheme ? activeTextClass : ""}>
                  {link.text}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {FEATURE_FLAGS.CART_ENABLED && (
        <CarritoLateral isOpen={showCart} onClose={() => setShowCart(false)} />
      )}
    </>
  );
}
