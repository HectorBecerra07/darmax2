import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Calendar from "../components/Calendar";
import SEO from "../components/SEO";
import {
  ArrowRightIcon,
  ChatBubbleLeftRightIcon,
  EnvelopeIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import { optimizeCloudinaryUrl } from "../utils/cloudinary";

const ease = [0.22, 0.61, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.65, delay, ease },
});

const CONTACT_CHANNELS = [
  {
    label: "WhatsApp",
    value: "+52 55 1965 5369",
    cta: "Enviar mensaje",
    link: "https://wa.me/525519655369",
    external: true,
    icon: ChatBubbleLeftRightIcon,
  },
  {
    label: "Correo Electrónico",
    value: "contacto@darmaxagua.mx",
    cta: "Escribir correo",
    link: "mailto:contacto@darmaxagua.mx",
    external: false,
    icon: EnvelopeIcon,
  },
  {
    label: "Ubicación Principal",
    value: "Bosques de Aragón, Nezahualcóyotl",
    cta: "Ver en Google Maps",
    link: "https://maps.google.com/?q=Blvd.+de+los+Continentes+85,+Bosques+de+Aragón,+57170+Cdad.+Nezahualcóyotl,+Méx.",
    external: true,
    icon: MapPinIcon,
  },
];

const HoverGradientOverlay = () => (
  <>
    <div className="absolute inset-0 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" />
    <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px] transition-opacity duration-500 pointer-events-none z-0" />
  </>
);

export default function Contacto() {
  return (
    <>
      <SEO
        title="Contacto | Agenda tu Asesoría"
        description="Ponte en contacto con los expertos de Darmax. Agenda una reunión personalizada para iniciar tu negocio de agua purificada."
      />

      <main className="min-h-screen bg-[#fbfbfd] text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
        {/* SECTION 1: HERO LUMINOSO + AGENDA */}
        <section className="relative pt-24 pb-16 sm:pt-28 sm:pb-20 overflow-hidden bg-white font-montserrat not-italic">
          <div className="absolute inset-0 z-0 pointer-events-none">
            <img
              src="/img/fondo-nosotros-hero.webp"
              alt="Fondo Atención Personalizada Darmax"
              className="w-full h-full object-cover object-center opacity-95"
            />
            <div
              className="absolute -bottom-px inset-x-0 h-20 sm:h-28 bg-gradient-to-b from-transparent via-[#fbfbfd]/80 to-[#fbfbfd]"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease }}
              className="text-center max-w-4xl mx-auto mb-10 sm:mb-14"
            >
              <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-3 block">
                Atención Personalizada
              </span>

              <h1 className="font-montserrat not-italic text-3xl sm:text-5xl md:text-[52px] font-bold tracking-tight leading-[1.16] mb-4 text-[#031638]">
                Agenda una reunión con un{" "}
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-2 -mb-2">
                  asesor experto
                </span>
              </h1>

              <p className="text-slate-600 font-montserrat not-italic text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
                ¿Tienes dudas sobre cómo iniciar? Selecciona el horario que mejor te convenga y recibe una asesoría gratuita.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#canales-directos"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 border border-[#c4eef5] text-[#168387] hover:border-[#288EB9] hover:text-[#288EB9] text-xs font-bold uppercase tracking-wider shadow-xs transition-all"
                >
                  <span>Ver canales directos</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>

            {/* Calendario */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease }}
              className="w-full min-h-[580px] relative z-10 flex justify-center"
            >
              <Calendar />
            </motion.div>
          </div>
        </section>

        {/* SECTION 2: CANALES DIRECTOS */}
        <section
          id="canales-directos"
          className="relative py-20 sm:py-24 bg-[#f8fafc] overflow-hidden scroll-mt-10 font-montserrat not-italic"
        >
          <div className="absolute inset-0 z-0 pointer-events-none">
            <img
              src={optimizeCloudinaryUrl(
                "https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_3_l5khnn.png",
                1920
              )}
              alt="Fondo Canales Directos Darmax"
              className="w-full h-full object-cover object-center opacity-90"
            />
            <div
              className="absolute -top-px inset-x-0 h-16 sm:h-24 bg-gradient-to-b from-[#fbfbfd] via-[#fbfbfd]/75 to-transparent"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-px inset-x-0 h-16 sm:h-24 bg-gradient-to-b from-transparent via-white/75 to-white"
              aria-hidden="true"
            />
          </div>

          <div className="max-w-7xl mx-auto px-5 sm:px-10 relative z-10">
            <motion.div
              {...fadeUp(0)}
              className="text-center max-w-3xl mx-auto mb-12 sm:mb-14"
            >
              <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block">
                Canales Directos
              </span>
              <h2 className="font-montserrat not-italic text-3xl sm:text-5xl font-bold tracking-tight leading-[1.18] mb-3">
                <span className="text-[#031638]">Otras formas de </span>
                <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-1.5 -mb-1.5">
                  contactarnos
                </span>
              </h2>
              <p className="text-slate-600 font-montserrat not-italic text-sm sm:text-base md:text-lg font-normal leading-relaxed max-w-xl mx-auto">
                Atención inmediata y personalizada en cada etapa de tu proyecto.
              </p>
            </motion.div>

            <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {CONTACT_CHANNELS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.a
                    key={item.label}
                    href={item.link}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    {...fadeUp(0.08 * (idx + 1))}
                    className="group relative overflow-hidden p-6 sm:p-7 rounded-[1.75rem] bg-white border border-[#c4eef5] shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_14px_34px_rgba(40,142,185,0.18)] hover:border-transparent hover:-translate-y-1.5 transition-all duration-500 flex flex-col justify-between text-left"
                  >
                    <HoverGradientOverlay />

                    <div className="relative z-10">
                      <div className="w-14 h-14 rounded-full bg-[#E0F8F9] border border-[#c4eef5] text-[#288EB9] flex items-center justify-center mb-5 group-hover:bg-white/15 group-hover:border-white/25 group-hover:text-white group-hover:scale-105 transition-all duration-500">
                        <Icon className="w-7 h-7 stroke-[1.8]" />
                      </div>

                      <p className="font-montserrat not-italic text-[11px] font-bold uppercase text-[#187596] group-hover:text-cyan-100 tracking-[0.2em] mb-1.5 transition-colors duration-500">
                        {item.label}
                      </p>

                      <p className="font-montserrat not-italic text-base sm:text-lg font-bold text-[#031638] group-hover:text-white tracking-tight leading-snug break-words transition-colors duration-500">
                        {item.value}
                      </p>
                    </div>

                    <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-100 group-hover:border-white/25 flex items-center justify-between transition-colors duration-500">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#288EB9] group-hover:text-cyan-100 transition-colors duration-500">
                        {item.cta}
                      </span>
                      <ArrowRightIcon className="w-4 h-4 text-[#288EB9] group-hover:text-white group-hover:translate-x-1 transition-all duration-500" />
                    </div>
                  </motion.a>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: CTA FINAL */}
        <section className="py-16 sm:py-20 bg-white font-montserrat not-italic">
          <div className="max-w-7xl mx-auto px-5 sm:px-10">
            <motion.div
              {...fadeUp(0)}
              className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-14 text-center text-white relative overflow-hidden shadow-[0_18px_45px_rgba(40,142,185,0.28)]"
            >
              <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px]" />

              <div className="relative z-10 max-w-3xl mx-auto">
                <span className="font-montserrat not-italic text-cyan-100 font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block">
                  Configura tu Negocio
                </span>
                <h2 className="font-montserrat not-italic text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight text-white">
                  ¿Ya sabes qué equipo{" "}
                  <span className="text-cyan-100 inline-block">
                    necesitas?
                  </span>
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-white/95 font-normal leading-relaxed mb-8 max-w-2xl mx-auto">
                  Explora nuestros modelos y arma tu cotización personalizada al instante en nuestro configurador.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                  <Link
                    to="/#catalogo"
                    className="w-full sm:w-auto px-7 py-3 bg-white text-[#031638] font-bold rounded-full shadow-lg hover:bg-[#F0FCFF] text-xs uppercase tracking-wider transition-all inline-flex items-center justify-center gap-2"
                  >
                    <span>Explorar Modelos</span>
                    <ArrowRightIcon className="w-4 h-4 text-[#288EB9]" />
                  </Link>

                  <a
                    href="https://wa.me/525519655369"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-7 py-3 bg-white/15 backdrop-blur-xl border border-white/30 text-white font-bold rounded-full text-xs uppercase tracking-wider transition-all hover:bg-white/25 inline-flex items-center justify-center gap-2"
                  >
                    <ChatBubbleLeftRightIcon className="w-4 h-4" />
                    <span>Asesoría por WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}
