import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";

export default function FaqContactCta() {
  return (
    <section className="py-14 sm:py-20 bg-white font-montserrat not-italic">
      <div className="max-w-7xl mx-auto px-5 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-14 text-center text-white relative overflow-hidden shadow-[0_18px_45px_rgba(40,142,185,0.28)]"
        >
          <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px]" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <span className="font-montserrat not-italic text-cyan-100 font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block">
              Asesoría Directa
            </span>
            <h2 className="font-montserrat not-italic text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight text-white">
              ¿Aún tienes{" "}
              <span className="text-cyan-100 inline-block">dudas puntuales?</span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-white/95 font-normal leading-relaxed mb-8 max-w-2xl mx-auto">
              Agenda una videollamada gratuita por Zoom con nuestro equipo técnico o escríbenos directo por WhatsApp para cotizar según tu zona.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                to="/contacto"
                className="w-full sm:w-auto px-7 py-3 bg-white text-[#031638] font-bold rounded-full shadow-lg hover:bg-[#F0FCFF] text-xs uppercase tracking-wider transition-all inline-flex items-center justify-center gap-2"
              >
                <CalendarDaysIcon className="w-4 h-4 text-[#288EB9]" />
                <span>Agendar Sesión Zoom</span>
              </Link>

              <a
                href="https://wa.me/525519655369"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-7 py-3 bg-white/15 backdrop-blur-xl border border-white/30 text-white font-bold rounded-full text-xs uppercase tracking-wider transition-all hover:bg-white/25 inline-flex items-center justify-center gap-2"
              >
                <ChatBubbleLeftRightIcon className="w-4 h-4" />
                <span>Hablar por WhatsApp</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
