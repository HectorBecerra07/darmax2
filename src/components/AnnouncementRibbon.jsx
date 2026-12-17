import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRightIcon,
  BellAlertIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  SparklesIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useSettings } from "../context/SettingsContext";
import { FEATURE_FLAGS } from "../config/featureFlags";

function getNewYearCountdownState() {
  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const targetYear = isDecember ? now.getFullYear() + 1 : now.getFullYear();

  if (!isDecember) {
    return { isCountdown: false, targetYear, label: "" };
  }

  const targetDate = new Date(targetYear, 0, 1, 0, 0, 0);
  const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
  if (diffMs <= 0) {
    return { isCountdown: false, targetYear, label: "" };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const label =
    days > 0
      ? `${days}d ${hours}h ${minutes}m`
      : `${hours}h ${minutes}m`;

  return { isCountdown: true, targetYear, label };
}

/**
 * Cinta superior de anuncio tipo noticia para el próximo lanzamiento e-commerce de Darmax
 * con modal de registro para notificar por correo electrónico.
 */
export default function AnnouncementRibbon({ isVisible, onClose }) {
  const { brandingMode } = useSettings();
  const isClean = brandingMode === "clean";
  const isNewYear = FEATURE_FLAGS.NEW_YEAR_ENABLED;
  const location = useLocation();
  const navigate = useNavigate();

  const [newYearTime, setNewYearTime] = useState(() =>
    isNewYear ? getNewYearCountdownState() : { isCountdown: false, targetYear: new Date().getFullYear(), label: "" }
  );

  useEffect(() => {
    if (!isNewYear) return undefined;
    setNewYearTime(getNewYearCountdownState());
    const interval = window.setInterval(() => {
      setNewYearTime(getNewYearCountdownState());
    }, 30000);
    return () => window.clearInterval(interval);
  }, [isNewYear]);

  const handleGoToCatalog = () => {
    if (location.pathname === "/") {
      const targetEl = document.getElementById("catalogo");
      if (targetEl) {
        const y = targetEl.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        return;
      }
    }
    navigate("/#catalogo");
  };

  const [modalMode, setModalMode] = useState(null); // "register" | "confirmClose" | null
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const isModalOpen = modalMode !== null;

  const bgGradient = isNewYear
    ? "from-[#07182e] via-[#13294b] to-[#07182e]"
    : isClean
      ? "from-slate-950 via-[#1c3810] to-slate-950"
      : "from-slate-950 via-[#0f3d56] to-slate-950";

  const badgeClasses = isNewYear
    ? "bg-amber-400/15 border-amber-300/40 text-amber-200"
    : isClean
      ? "bg-[#53c406]/20 border-[#90e119]/40 text-[#90e119]"
      : "bg-[#24d4da]/15 border-[#24d4da]/40 text-[#5eead4]";

  const dotColor = isNewYear
    ? "bg-amber-300"
    : isClean
      ? "bg-[#90e119]"
      : "bg-[#24d4da]";

  const ctaClasses = isNewYear
    ? "bg-amber-400/20 hover:bg-amber-400/35 border-amber-300/45 text-amber-100"
    : isClean
      ? "bg-[#53c406]/20 hover:bg-[#53c406]/35 border-[#90e119]/40 text-[#d9f99d]"
      : "bg-[#1DB3BA]/20 hover:bg-[#1DB3BA]/35 border-[#24d4da]/40 text-[#a5f3fc]";

  const modalButtonGradient = isClean
    ? "bg-gradient-to-r from-[#53c406] to-[#84cc16] hover:brightness-105 shadow-[#53c406]/25"
    : "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] hover:brightness-105 shadow-[#288EB9]/25";

  const modalBadgeClasses = isClean
    ? "bg-[#53c406]/10 text-[#4d9f06] border-[#53c406]/25"
    : "bg-[#288EB9]/10 text-[#168387] border-[#288EB9]/25";

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setModalMode(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  const openModal = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setModalMode("register");
  };

  const handleRequestCloseRibbon = () => {
    if (isNewYear || registeredEmail) {
      onClose?.();
      return;
    }
    setModalMode("confirmClose");
  };

  const handleConfirmDismiss = () => {
    setModalMode(null);
    onClose?.();
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setModalMode(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setErrorMsg("Por favor escribe tu correo electrónico.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/waitlist/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "cinta-lanzamiento",
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "No pudimos registrar tu correo. Intenta de nuevo.");
      }

      setRegisteredEmail(trimmed);
      setSuccessMsg(
        data.message || "¡Listo! Te enviamos confirmación y te avisaremos en el lanzamiento."
      );
      setEmail("");
    } catch (err) {
      setErrorMsg(err.message || "Ocurrió un error al enviar tu registro.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalPortal =
    typeof document !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {isModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm font-montserrat not-italic"
                onClick={closeModal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="waitlist-modal-title"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 text-slate-900"
                >
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={isSubmitting}
                    aria-label="Cerrar ventana"
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <XMarkIcon className="w-4 h-4 stroke-[2.2]" />
                  </button>

                  {modalMode === "confirmClose" ? (
                    <div className="text-center py-1">
                      <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border ${modalBadgeClasses}`}>
                        <BellAlertIcon className="w-7 h-7" />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-[0.16em] mb-3 ${modalBadgeClasses}`}
                      >
                        ¡No te lo pierdas!
                      </span>
                      <h3
                        id="waitlist-modal-title"
                        className="text-xl font-extrabold text-slate-900 leading-snug mb-2"
                      >
                        ¿Seguro que quieres perderte descuentos y cupones?
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        Muy pronto abriremos nuestra <strong className="font-semibold text-slate-800">Tienda Online Darmax</strong> de filtros, refacciones e insumos. Si cierras este aviso podrías perderte <strong className="font-semibold text-slate-800">descuentos exclusivos y cupones de lanzamiento</strong>.
                      </p>
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          onClick={openModal}
                          className={`w-full py-3.5 rounded-full text-white font-bold text-xs uppercase tracking-[0.16em] shadow-lg transition-all flex items-center justify-center gap-2 ${modalButtonGradient}`}
                        >
                          <span>Sí, avísame por correo</span>
                          <ArrowRightIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmDismiss}
                          className="w-full py-3 rounded-full border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 font-semibold text-xs uppercase tracking-[0.14em] transition-colors"
                        >
                          Cerrar aviso de todas formas
                        </button>
                      </div>
                    </div>
                  ) : successMsg ? (
                    <div className="text-center py-2">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                        <CheckCircleIcon className="w-8 h-8" />
                      </div>
                      <h3
                        id="waitlist-modal-title"
                        className="text-xl font-extrabold text-slate-900 mb-2"
                      >
                        ¡Correo registrado!
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-3">
                        {successMsg}
                      </p>
                      {registeredEmail && (
                        <p className="inline-block px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-700 mb-6">
                          {registeredEmail}
                        </p>
                      )}
                      <div>
                        <button
                          type="button"
                          onClick={closeModal}
                          className={`w-full py-3 rounded-full text-white font-bold text-xs uppercase tracking-[0.16em] shadow-lg transition-all ${modalButtonGradient}`}
                        >
                          Entendido
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-[0.16em] mb-4 ${modalBadgeClasses}`}
                      >
                        <SparklesIcon className="w-3.5 h-3.5" />
                        Próximamente · Tienda Online
                      </span>

                      <h3
                        id="waitlist-modal-title"
                        className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight mb-2"
                      >
                        Entérate antes que nadie
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        Déjanos tu correo y recibe aviso anticipado junto con descuentos y cupones de lanzamiento cuando abramos nuestra tienda en línea de filtros, refacciones e insumos Darmax.
                      </p>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <label
                            htmlFor="waitlist-email-input"
                            className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                          >
                            Correo electrónico
                          </label>
                          <div className="relative">
                            <EnvelopeIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="waitlist-email-input"
                              type="email"
                              required
                              autoFocus
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="tucorreo@ejemplo.com"
                              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#288EB9]/30 focus:border-[#288EB9] transition-all"
                            />
                          </div>
                        </div>

                        {errorMsg && (
                          <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                            {errorMsg}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className={`w-full py-3.5 rounded-full text-white font-bold text-xs uppercase tracking-[0.16em] shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${modalButtonGradient}`}
                        >
                          {isSubmitting ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              Enviando registro...
                            </>
                          ) : (
                            <>
                              Quiero que me avisen
                              <ArrowRightIcon className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  const ribbonBadgeLabel = isNewYear
    ? newYearTime.isCountdown
      ? `Rumbo a ${newYearTime.targetYear}`
      : `Año Nuevo ${newYearTime.targetYear}`
    : "Próximamente";

  const ribbonDesktopLongText = isNewYear
    ? newYearTime.isCountdown
      ? `Faltan ${newYearTime.label} para ${newYearTime.targetYear} — Aparta tu purificadora e inicia el año con negocio propio`
      : `Propósito ${newYearTime.targetYear}: arranca tu purificadora o vending de agua 24/7 con Darmax`
    : "Nueva Tienda Online Darmax — Muy pronto filtros, refacciones e insumos directo a tu negocio";

  const ribbonDesktopShortText = isNewYear
    ? newYearTime.isCountdown
      ? `Faltan ${newYearTime.label} para ${newYearTime.targetYear} — Inicia el año con tu purificadora`
      : `Propósito ${newYearTime.targetYear}: inicia tu purificadora 24/7 con Darmax`
    : "Nueva Tienda Online Darmax — Insumos y refacciones muy pronto";

  const ribbonCtaLabel = isNewYear ? "Ver paquetes" : "Avísame";
  const handleRibbonCtaClick = isNewYear ? handleGoToCatalog : openModal;

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.aside
            initial={{ y: -36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -36, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label={isNewYear ? `Campaña de Año Nuevo ${newYearTime.targetYear}` : "Aviso de próximo lanzamiento"}
            className={`fixed top-0 left-0 right-0 z-50 h-9 bg-gradient-to-r ${bgGradient} text-white border-b border-white/10 font-montserrat not-italic overflow-hidden`}
          >
            {/* Destello sutil continuo */}
            <motion.div
              aria-hidden="true"
              initial={{ x: "-100%" }}
              animate={{ x: "200%" }}
              transition={{ repeat: Infinity, duration: 5.5, repeatDelay: 3, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg]"
            />

            <div className="relative z-10 w-full max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-10 flex items-center justify-between gap-2">
              {/* Espaciador para centrar visualmente en escritorio */}
              <div className="hidden sm:block w-6 shrink-0" aria-hidden="true" />

              {/* Vista móvil: marquesina fluida continua + botón fijo */}
              <div className="flex sm:hidden items-center gap-2 flex-1 min-w-0">
                <div
                  className="flex-1 min-w-0 overflow-hidden"
                  style={{
                    maskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
                    WebkitMaskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
                  }}
                >
                  <motion.div
                    className="flex w-max items-center whitespace-nowrap will-change-transform"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
                  >
                    {[0, 1].map((copyIdx) => (
                      <div
                        key={copyIdx}
                        aria-hidden={copyIdx === 1 ? "true" : undefined}
                        className="flex items-center gap-2 pr-8"
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-bold tracking-[0.14em] uppercase shrink-0 ${badgeClasses}`}
                        >
                          <span className="relative flex h-1.5 w-1.5">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
                            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColor}`} />
                          </span>
                          {ribbonBadgeLabel}
                        </span>
                        <span className="text-[11px] font-medium text-slate-100">
                          {ribbonDesktopLongText}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                </div>

                <button
                  type="button"
                  onClick={handleRibbonCtaClick}
                  className={`group inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold tracking-wide transition-colors shrink-0 cursor-pointer ${ctaClasses}`}
                >
                  <span>{ribbonCtaLabel}</span>
                  <ArrowRightIcon className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                </button>
              </div>

              {/* Vista tablet / escritorio: texto centrado estático */}
              <div className="hidden sm:flex items-center justify-center gap-3 min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-bold tracking-[0.14em] uppercase shrink-0 ${badgeClasses}`}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColor}`} />
                  </span>
                  {ribbonBadgeLabel}
                </span>

                <p className="text-xs font-medium text-slate-100 truncate">
                  <span className="hidden md:inline">
                    {ribbonDesktopLongText}
                  </span>
                  <span className="inline md:hidden">
                    {ribbonDesktopShortText}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={handleRibbonCtaClick}
                  className={`group inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold tracking-wide transition-colors shrink-0 cursor-pointer ${ctaClasses}`}
                >
                  <span>{ribbonCtaLabel}</span>
                  <ArrowRightIcon className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleRequestCloseRibbon}
                aria-label={isNewYear ? "Cerrar aviso de Año Nuevo" : "Cerrar aviso de próximo lanzamiento"}
                title="Cerrar aviso"
                className="w-6 h-6 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 border border-white/35 hover:border-white/60 text-white transition-all shadow-sm shrink-0 cursor-pointer"
              >
                <XMarkIcon className="w-3.5 h-3.5 stroke-[2.4]" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {!isNewYear && modalPortal}
    </>
  );
}
