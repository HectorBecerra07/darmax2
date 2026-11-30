import React from "react";
import { motion } from "framer-motion";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";

const ease = [0.22, 0.61, 0.36, 1];

export default function FaqHero({
  searchQuery,
  onSearchChange,
  totalMatches,
  isSyncingDb,
}) {
  return (
    <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-14 overflow-hidden bg-white font-montserrat not-italic">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/img/fondo-nosotros-hero.webp"
          alt="Fondo Centro de Ayuda Darmax"
          className="w-full h-full object-cover object-center opacity-95"
        />
        <div
          className="absolute -bottom-px inset-x-0 h-16 sm:h-24 bg-gradient-to-b from-transparent via-[#fbfbfd]/80 to-[#fbfbfd]"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease }}
          className="text-center max-w-4xl mx-auto"
        >
          <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-3 block">
            Centro de Ayuda Darmax
          </span>

          <h1 className="font-montserrat not-italic text-3xl sm:text-5xl md:text-[52px] font-bold tracking-tight leading-[1.16] mb-4 text-[#031638]">
            Preguntas{" "}
            <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-2 -mb-2">
              Frecuentes
            </span>
          </h1>

          <p className="text-slate-600 font-montserrat not-italic text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
            Resuelve tus dudas sobre equipos de purificación, rentabilidad, tiempos de instalación, mantenimiento y soporte técnico.
          </p>

          {/* Buscador pill */}
          <div className="mt-8 max-w-xl mx-auto">
            <div className="relative flex items-center rounded-full bg-white/95 border border-[#c4eef5] shadow-[0_12px_34px_rgba(40,142,185,0.12)] focus-within:border-[#288EB9] focus-within:ring-2 focus-within:ring-[#288EB9]/20 transition-all backdrop-blur-md">
              <MagnifyingGlassIcon className="w-5 h-5 text-[#288EB9] ml-5 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar por tema (ej. ósmosis, garantía, tinaco, 127V...)"
                aria-label="Buscar preguntas frecuentes"
                className="w-full px-3.5 py-3.5 sm:py-4 bg-transparent text-xs sm:text-sm font-semibold text-[#031638] placeholder:text-slate-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Limpiar búsqueda"
                  className="mr-3 w-7 h-7 rounded-full bg-[#F0FCFF] text-[#168387] hover:bg-[#E0F8F9] hover:text-[#288EB9] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-3 flex items-center justify-center gap-3 text-[11px] font-semibold text-slate-500">
              <span>
                {totalMatches}{" "}
                {totalMatches === 1
                  ? "pregunta disponible"
                  : "preguntas disponibles"}
              </span>
              {isSyncingDb && (
                <span className="inline-flex items-center gap-1.5 text-[#168387]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1DB3BA] animate-pulse" />
                  Sincronizando catálogo...
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
