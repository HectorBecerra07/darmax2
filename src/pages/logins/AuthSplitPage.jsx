import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  PhoneIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { useUser } from "../../context/UserContext";
import WelcomeScreen from "../../components/WelcomeScreen";
import SEO from "../../components/SEO";
import { BRAND_LOGOS } from "../../config/featureFlags";

const REMEMBERED_EMAIL_KEY = "darmax_remembered_email";
const ease = [0.22, 1, 0.36, 1];

export default function AuthSplitPage({ initialMode = "login" }) {
  const { user, login } = useUser();
  const [mode, setMode] = useState(initialMode); // "login" | "register"

  // Estados de Login
  const [loginEmail, setLoginEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoginSubmitting, setIsLoginSubmitting] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  // Estados de Registro
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regTelefono, setRegTelefono] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [isRegSubmitting, setIsRegSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const isRegister = mode === "register";

  const switchMode = (targetMode) => {
    setMode(targetMode);
    if (typeof window !== "undefined") {
      const targetPath = targetMode === "register" ? "/register" : "/login";
      if (window.location.pathname !== targetPath) {
        window.history.replaceState(null, "", targetPath);
      }
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      toast.error("Correo y contraseña son obligatorios.");
      return;
    }

    setIsLoginSubmitting(true);
    const toastId = toast.loading("Iniciando sesión...");

    try {
      const res = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "No se pudo iniciar sesión.");
      }

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, loginEmail.trim());
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignorar errores de almacenamiento
      }

      login(data);
      toast.dismiss(toastId);
      setShowWelcome(true);
    } catch (error) {
      toast.dismiss(toastId);
      Swal.fire({
        icon: "error",
        title: "Error al iniciar sesión",
        text: error.message || "Verifica tus credenciales e intenta de nuevo.",
        confirmButtonColor: "#168387",
        confirmButtonText: "Entendido",
      });
    } finally {
      setIsLoginSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      toast.error("Nombre, correo y contraseña son obligatorios.");
      return;
    }

    setIsRegSubmitting(true);
    const toastId = toast.loading("Creando tu cuenta...");

    try {
      const res = await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          telefono: regTelefono.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "No se pudo completar el registro.");
      }

      toast.success(
        "¡Registro casi completo! Revisa tu correo (también en spam) para verificar tu cuenta.",
        { id: toastId, duration: 6000 }
      );
      setLoginEmail(regEmail.trim());
      setRegName("");
      setRegEmail("");
      setRegTelefono("");
      setRegPassword("");
      setAcceptTerms(false);
      switchMode("login");
    } catch (error) {
      toast.error(error.message || "No se pudo crear la cuenta.", {
        id: toastId,
      });
    } finally {
      setIsRegSubmitting(false);
    }
  };

  const firstName = (user?.name || "").split(" ")[0];

  const renderLoginForm = () => (
    <div className="w-full max-w-sm mx-auto space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[10px] font-bold uppercase tracking-[0.18em] text-[#168387]">
          <ShieldCheckIcon className="w-3.5 h-3.5" />
          Acceso Clientes Darmax
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#031638] tracking-tight">
          Iniciar sesión
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Consulta tus pedidos, cotizaciones guardadas y envíos.
        </p>
      </div>

      <form onSubmit={handleLoginSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Correo electrónico
          </label>
          <div className="relative">
            <EnvelopeIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              placeholder="tucorreo@ejemplo.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
              disabled={isLoginSubmitting}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Contraseña
          </label>
          <div className="relative">
            <LockClosedIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showLoginPassword ? "text" : "password"}
              placeholder="Tu contraseña"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
              disabled={isLoginSubmitting}
              className="w-full pl-10 pr-11 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowLoginPassword((prev) => !prev)}
              aria-label={showLoginPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-[#168387] transition-colors cursor-pointer"
            >
              {showLoginPassword ? (
                <EyeSlashIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <label className="inline-flex items-center gap-2 text-slate-600 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isLoginSubmitting}
              className="w-4 h-4 rounded accent-[#168387]"
            />
            Recordarme
          </label>
          <Link
            to="/forgot-password"
            className="font-bold text-[#168387] hover:text-[#288EB9] transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoginSubmitting}
          className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isLoginSubmitting ? "Ingresando..." : "Iniciar sesión"}</span>
          {!isLoginSubmitting && <ArrowRightIcon className="w-4 h-4" />}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500">
        ¿Aún no tienes cuenta?{" "}
        <button
          type="button"
          onClick={() => switchMode("register")}
          className="font-bold text-[#168387] hover:text-[#288EB9] underline-offset-4 hover:underline cursor-pointer"
        >
          Regístrate aquí
        </button>
      </p>
    </div>
  );

  const renderRegisterForm = () => (
    <div className="w-full max-w-sm mx-auto space-y-4">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[10px] font-bold uppercase tracking-[0.18em] text-[#168387]">
          <SparklesIcon className="w-3.5 h-3.5" />
          Nueva Cuenta
        </span>
        <h1 className="text-2xl font-bold text-[#031638] tracking-tight">
          Crear cuenta
        </h1>
        <p className="text-xs text-slate-500">
          Regístrate para comprar insumos, guardar equipos y recibir promociones.
        </p>
      </div>

      <form onSubmit={handleRegisterSubmit} className="space-y-3">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Nombre completo
          </label>
          <div className="relative">
            <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Tu nombre"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
              disabled={isRegSubmitting}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Correo electrónico
          </label>
          <div className="relative">
            <EnvelopeIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              placeholder="tucorreo@ejemplo.com"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
              disabled={isRegSubmitting}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Teléfono (opcional)
          </label>
          <div className="relative">
            <PhoneIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              placeholder="10 dígitos"
              value={regTelefono}
              onChange={(e) => setRegTelefono(e.target.value)}
              disabled={isRegSubmitting}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Contraseña
          </label>
          <div className="relative">
            <LockClosedIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showRegPassword ? "text" : "password"}
              placeholder="Crea una contraseña segura"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              required
              disabled={isRegSubmitting}
              className="w-full pl-10 pr-11 py-2.5 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowRegPassword((prev) => !prev)}
              aria-label={showRegPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-[#168387] transition-colors cursor-pointer"
            >
              {showRegPassword ? (
                <EyeSlashIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-0.5">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            required
            disabled={isRegSubmitting}
            className="w-4 h-4 mt-0.5 rounded accent-[#168387] shrink-0"
          />
          <span>
            Acepto los{" "}
            <Link
              to="/terminos-y-condiciones"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#168387] hover:underline"
            >
              Términos y condiciones
            </Link>
          </span>
        </label>

        <button
          type="submit"
          disabled={isRegSubmitting}
          className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isRegSubmitting ? "Creando cuenta..." : "Crear cuenta"}</span>
          {!isRegSubmitting && <ArrowRightIcon className="w-4 h-4" />}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500">
        ¿Ya tienes una cuenta?{" "}
        <button
          type="button"
          onClick={() => switchMode("login")}
          className="font-bold text-[#168387] hover:text-[#288EB9] underline-offset-4 hover:underline cursor-pointer"
        >
          Inicia sesión
        </button>
      </p>
    </div>
  );

  return (
    <>
      <SEO
        title={isRegister ? "Crear Cuenta | Darmax Agua" : "Iniciar Sesión | Darmax Agua"}
        description={
          isRegister
            ? "Regístrate en Darmax para comprar productos, guardar cotizaciones y gestionar tus envíos."
            : "Inicia sesión en tu cuenta Darmax para consultar pedidos, cotizaciones guardadas y perfil."
        }
        canonicalUrl={`https://darmaxagua.com.mx${isRegister ? "/register" : "/login"}`}
      />

      {showWelcome && <WelcomeScreen name={firstName} />}

      <section className="relative min-h-screen pt-20 pb-8 sm:pt-24 sm:pb-10 px-4 sm:px-8 flex items-center justify-center bg-[#fbfbfd] text-[#031638] font-montserrat not-italic overflow-hidden">
        {/* Fondo en escritorio (luminoso) y en móvil/tablet (imagen principal full-bleed) */}
        <div className="hidden lg:block absolute inset-0 z-0 pointer-events-none">
          <img
            src="/img/fondo-nosotros-hero.webp"
            alt="Fondo Darmax"
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-white/55 via-[#fbfbfd]/75 to-[#fbfbfd]"
            aria-hidden="true"
          />
        </div>

        <div className="lg:hidden absolute inset-0 z-0 pointer-events-none">
          <img
            src="/img/trabajos/Darmax.webp"
            alt="Darmax fondo iniciar sesión"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              isRegister ? "opacity-0" : "opacity-100"
            }`}
          />
          <img
            src="/img/trabajos/Dentro.webp"
            alt="Darmax fondo crear cuenta"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              isRegister ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#031638]/75 via-[#0d3550]/70 to-[#031638]/88"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto">
          {/* ESCRITORIO: Tarjeta dividida con panel de imagen deslizante */}
          <div className="hidden lg:block relative rounded-[2.25rem] bg-white border border-[#cde5f1] shadow-[0_24px_60px_rgba(3,22,56,0.10)] overflow-hidden min-h-[555px] xl:min-h-[585px]">
            <div className="grid grid-cols-2 min-h-[555px] xl:min-h-[585px]">
              {/* LADO IZQUIERDO: FORMULARIO LOGIN */}
              <div
                aria-hidden={isRegister}
                className={`p-8 xl:p-11 flex items-center justify-center transition-all duration-500 ${
                  isRegister
                    ? "opacity-0 -translate-x-4 pointer-events-none select-none"
                    : "opacity-100 translate-x-0"
                }`}
              >
                {renderLoginForm()}
              </div>

              {/* LADO DERECHO: FORMULARIO REGISTRO */}
              <div
                aria-hidden={!isRegister}
                className={`p-8 xl:p-11 flex items-center justify-center transition-all duration-500 ${
                  isRegister
                    ? "opacity-100 translate-x-0"
                    : "opacity-0 translate-x-4 pointer-events-none select-none"
                }`}
              >
                {renderRegisterForm()}
              </div>
            </div>

            {/* PANEL DESLIZANTE CON IMAGEN QUE CUBRE EL FORMULARIO OCULTO */}
            <motion.div
              initial={false}
              animate={{ x: isRegister ? "0%" : "100%" }}
              transition={{ duration: 0.65, ease }}
              className="absolute top-0 left-0 w-1/2 h-full z-20 overflow-hidden shadow-2xl"
            >
              {/* Imagen para estado Login (cubre lado derecho / Registro) */}
              <img
                src="/img/trabajos/Darmax.webp"
                alt="Equipo y tecnología Darmax"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                  isRegister ? "opacity-0" : "opacity-100"
                }`}
              />
              {/* Imagen para estado Registro (cubre lado izquierdo / Login) */}
              <img
                src="/img/trabajos/Dentro.webp"
                alt="Instalaciones purificadoras Darmax"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                  isRegister ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Scrim cromático Darmax */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#031638]/90 via-[#0d3550]/82 to-[#168387]/88" />
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#24d4da]/20 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#288EB9]/25 blur-3xl pointer-events-none" />

              <div className="relative z-10 h-full p-8 xl:p-11 flex flex-col justify-between text-white">
                <div className="flex items-center">
                  <img
                    src={BRAND_LOGOS.white}
                    alt="Darmax"
                    className="h-9 w-auto object-contain"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {isRegister ? (
                    <motion.div
                      key="overlay-to-login"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3, ease }}
                      className="space-y-5"
                    >
                      <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#5eead4]">
                        ¿Ya formas parte?
                      </span>
                      <h2 className="text-3xl xl:text-4xl font-bold leading-tight">
                        Bienvenido de nuevo a tu espacio Darmax
                      </h2>
                      <p className="text-sm text-slate-200 leading-relaxed max-w-sm">
                        Accede con tu cuenta para revisar cotizaciones personalizadas, pedidos activos y el estado de tus envíos.
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#031638] hover:bg-[#F0FCFF] font-bold text-xs uppercase tracking-[0.16em] shadow-lg transition-all cursor-pointer"
                      >
                        <ArrowLeftIcon className="w-4 h-4" />
                        <span>Iniciar sesión</span>
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="overlay-to-register"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3, ease }}
                      className="space-y-5"
                    >
                      <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#5eead4]">
                        ¿Nuevo por aquí?
                      </span>
                      <h2 className="text-3xl xl:text-4xl font-bold leading-tight">
                        Comienza hoy con tu cuenta Darmax
                      </h2>
                      <p className="text-sm text-slate-200 leading-relaxed max-w-sm">
                        Crea tu perfil en segundos para cotizar equipos, comprar refacciones e insumos y aprovechar cupones exclusivos.
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode("register")}
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#031638] hover:bg-[#F0FCFF] font-bold text-xs uppercase tracking-[0.16em] shadow-lg transition-all cursor-pointer"
                      >
                        <span>Registrarse</span>
                        <ArrowRightIcon className="w-4 h-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className="text-[11px] text-slate-300/80">
                  Purificadoras de agua y máquinas vending en todo México.
                </p>
              </div>
            </motion.div>
          </div>

          {/* MÓVIL Y TABLET: Tarjeta translúcida sobre la imagen de fondo */}
          <div className="lg:hidden max-w-md mx-auto rounded-[2rem] bg-white/95 backdrop-blur-md border border-white/60 shadow-[0_24px_60px_rgba(3,22,56,0.32)] overflow-hidden">
            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-2 p-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1]">
                {[
                  { key: "login", label: "Iniciar sesión" },
                  { key: "register", label: "Registrarse" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => switchMode(tab.key)}
                    className={`py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === tab.key
                        ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                        : "text-slate-600 hover:text-[#031638]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: isRegister ? 18 : -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRegister ? -18 : 18 }}
                  transition={{ duration: 0.25, ease }}
                >
                  {isRegister ? renderRegisterForm() : renderLoginForm()}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
