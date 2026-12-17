import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRightIcon, SparklesIcon, XMarkIcon } from "@heroicons/react/24/outline";

const GREETING_DISMISSED_KEY = "darmax_new_year_greeting_dismissed";
const FIREWORKS_PLAYED_KEY = "darmax_new_year_fireworks_played";

const PARTICLE_COLORS = [
  { fill: "#f59e0b", glow: "rgba(245, 158, 11, 0.45)" },
  { fill: "#fbbf24", glow: "rgba(251, 191, 36, 0.50)" },
  { fill: "#fde68a", glow: "rgba(253, 230, 138, 0.45)" },
  { fill: "#38bdf8", glow: "rgba(56, 189, 248, 0.42)" },
];

const FIREWORK_COLORS = ["#fbbf24", "#fde68a", "#f59e0b", "#38bdf8", "#5eead4", "#ffffff"];

function getCelebrationYear() {
  const now = new Date();
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}

export default function NewYearCelebration({ hideGreeting = false }) {
  const canvasRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const celebrationYear = getCelebrationYear();

  const [showGreeting, setShowGreeting] = useState(false);

  // Mostrar tarjeta comercial de felicitación 1 vez por sesión en rutas públicas
  useEffect(() => {
    if (hideGreeting || pathname.startsWith("/configurar")) {
      setShowGreeting(false);
      return;
    }

    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(GREETING_DISMISSED_KEY) === "1";
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    const timer = window.setTimeout(() => {
      setShowGreeting(true);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [hideGreeting, pathname]);

  const dismissGreeting = () => {
    setShowGreeting(false);
    try {
      sessionStorage.setItem(GREETING_DISMISSED_KEY, "1");
    } catch {
      // Ignorar en navegación privada
    }
  };

  const handleNavigateHash = (hashTarget) => {
    dismissGreeting();
    const id = hashTarget.replace(/^\/?#/, "");
    if (pathname === "/") {
      const el = document.getElementById(id);
      if (el) {
        const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        return;
      }
    }
    navigate(`/#${id}`);
  };

  // Canvas de ambientación: destellos dorados suaves + fuegos artificiales discretos al entrar al Home
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(vw * dpr);
      canvas.height = Math.ceil(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = vw < 640 ? 18 : 34;
    const motes = Array.from({ length: count }, (_, idx) => {
      const palette = PARTICLE_COLORS[idx % PARTICLE_COLORS.length];
      return {
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: 1.3 + Math.random() * 2.1,
        vy: -(8 + Math.random() * 14), // Ascienden suave como burbujas de brindis
        driftAmp: 6 + Math.random() * 10,
        driftFreq: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        twinkleFreq: 1.2 + Math.random() * 1.8,
        isStar: idx % 3 === 0,
        color: palette.fill,
        glow: palette.glow,
      };
    });

    const sparks = [];
    const burstTimers = [];

    const spawnBurst = (cx, cy, sparkCount) => {
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25;
        const speed = 55 + Math.random() * 95;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.55,
          r: 1.4 + Math.random() * 1.4,
          color: FIREWORK_COLORS[i % FIREWORK_COLORS.length],
        });
      }
    };

    // Un único saludo de 3 fuegos artificiales discretos por sesión al entrar
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem(FIREWORKS_PLAYED_KEY) === "1";
    } catch {
      alreadyPlayed = false;
    }

    if (!alreadyPlayed) {
      try {
        sessionStorage.setItem(FIREWORKS_PLAYED_KEY, "1");
      } catch {}

      const burstCount = vw < 640 ? 22 : 30;
      const bursts = [
        { delay: 300, x: 0.24, y: 0.22 },
        { delay: 900, x: 0.76, y: 0.20 },
        { delay: 1550, x: 0.52, y: 0.16 },
      ];
      bursts.forEach((b) => {
        const id = window.setTimeout(() => {
          spawnBurst(vw * b.x, vh * b.y, burstCount);
        }, b.delay);
        burstTimers.push(id);
      });
    }

    const drawFourPointStar = (x, y, r, color, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = r * 0.34;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r * 1.45 : inner;
        const a = (i * Math.PI) / 4;
        const px = x + Math.cos(a) * rad;
        const py = y + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let isPaused = document.hidden;

    const tick = (now) => {
      if (isPaused) return;
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, vw, vh);

      // Partículas doradas y celestes flotando suavemente
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.vy * dt;
        const swayX = m.x + Math.sin(elapsed * m.driftFreq + m.phase) * m.driftAmp;

        if (m.y < -12) {
          m.y = vh + 12;
          m.x = Math.random() * vw;
        }

        const twinkle = 0.32 + 0.45 * (0.5 + 0.5 * Math.sin(elapsed * m.twinkleFreq + m.phase));

        ctx.save();
        ctx.shadowColor = m.glow;
        ctx.shadowBlur = 5;
        if (m.isStar) {
          drawFourPointStar(swayX, m.y, m.r, m.color, twinkle);
        } else {
          ctx.globalAlpha = twinkle * 0.85;
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(swayX, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Chispas de fuegos artificiales discretos
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const progress = s.life / s.maxLife;
        const alpha = Math.max(0, 1 - progress * progress);

        const prevX = s.x;
        const prevY = s.y;
        s.vx *= Math.pow(0.955, dt * 60);
        s.vy = s.vy * Math.pow(0.955, dt * 60) + 110 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        ctx.save();
        ctx.globalAlpha = alpha * 0.72;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(0.8, s.r * (1 - progress * 0.5));
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.7, s.r * (1 - progress * 0.4)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        isPaused = true;
        window.cancelAnimationFrame(rafId);
      } else {
        isPaused = false;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      burstTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-40 pointer-events-none select-none"
      />

      <AnimatePresence>
        {showGreeting && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label={`Felicitación de Año Nuevo ${celebrationYear}`}
            className="fixed bottom-5 left-4 sm:left-6 z-[45] w-[calc(100vw-2rem)] max-w-[330px] rounded-2xl bg-gradient-to-br from-[#07182e]/95 via-[#0c2747]/95 to-[#071c36]/95 text-white border border-amber-300/30 shadow-2xl shadow-slate-950/35 backdrop-blur-xl p-4 font-montserrat not-italic"
          >
            <button
              type="button"
              onClick={dismissGreeting}
              aria-label="Cerrar felicitación de Año Nuevo"
              className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <XMarkIcon className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200 text-[9.5px] font-bold uppercase tracking-[0.16em] mb-2">
              <SparklesIcon className="w-3 h-3 text-amber-300" />
              <span>¡Feliz Año Nuevo {celebrationYear}!</span>
            </div>

            <h3 className="text-sm font-extrabold leading-snug text-white pr-5">
              Arranca el año con tu propia purificadora
            </h3>
            <p className="text-[11.5px] text-slate-200/90 leading-relaxed mt-1 mb-3.5">
              Convierte tu propósito en ingresos reales con equipos 24/7 y acompañamiento desde el primer día.
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavigateHash("/#catalogo")}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-105 text-slate-950 font-bold text-[10.5px] uppercase tracking-wider shadow-md shadow-amber-500/20 transition-all cursor-pointer"
              >
                <span>Ver paquetes</span>
                <ArrowRightIcon className="w-3 h-3 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigateHash("/#calculadora-negocio")}
                className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-sky-100 font-semibold text-[10.5px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
              >
                Calcular ROI
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
