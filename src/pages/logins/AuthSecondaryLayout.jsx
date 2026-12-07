import React from "react";
import { motion } from "framer-motion";
import SEO from "../../components/SEO";

const ease = [0.22, 1, 0.36, 1];

/**
 * Contenedor compartido para pantallas secundarias de cuenta
 * (recuperar contraseña, restablecer contraseña y verificar correo).
 */
export default function AuthSecondaryLayout({
  title,
  description,
  canonicalUrl,
  badge,
  heading,
  subtitle,
  children,
}) {
  return (
    <>
      <SEO title={title} description={description} canonicalUrl={canonicalUrl} />

      <section className="relative min-h-screen pt-20 pb-10 sm:pt-24 sm:pb-12 px-4 sm:px-8 flex items-center justify-center bg-[#fbfbfd] text-[#031638] font-montserrat not-italic overflow-hidden">
        {/* Fondo escritorio luminoso */}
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

        {/* Fondo móvil/tablet full-bleed */}
        <div className="lg:hidden absolute inset-0 z-0 pointer-events-none">
          <img
            src="/img/trabajos/Darmax.webp"
            alt="Fondo cuenta Darmax"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#031638]/75 via-[#0d3550]/70 to-[#031638]/88"
            aria-hidden="true"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease }}
          className="relative z-10 w-full max-w-md rounded-[2rem] bg-white/95 lg:bg-white backdrop-blur-md border border-white/60 lg:border-[#cde5f1] shadow-[0_24px_60px_rgba(3,22,56,0.16)] p-7 sm:p-9 space-y-6"
        >
          <div className="space-y-2 text-center">
            {badge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[10px] font-bold uppercase tracking-[0.18em] text-[#168387]">
                {badge}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#031638] tracking-tight">
              {heading}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </motion.div>
      </section>
    </>
  );
}
