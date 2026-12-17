import React, { useEffect, useId, useMemo, useRef, useState } from "react";

// Paletas de temporada para la serie de luces del Navbar
const LIGHT_PALETTES = Object.freeze({
  // Clásica navideña Darmax: rojo, dorado cálido, verde esmeralda y azul hielo
  christmas: Object.freeze([
    { core: "#fef2f2", mid: "#f87171", bulb: "#dc2626", glow: "#ef4444" },
    { core: "#fffbeb", mid: "#fcd34d", bulb: "#f59e0b", glow: "#fbbf24" },
    { core: "#ecfdf5", mid: "#34d399", bulb: "#059669", glow: "#10b981" },
    { core: "#f0f9ff", mid: "#38bdf8", bulb: "#0284c7", glow: "#38bdf8" },
  ]),
  // Gala de Año Nuevo: dorado champán, blanco cálido y azul hielo Darmax
  newyear: Object.freeze([
    { core: "#fffdf0", mid: "#fde68a", bulb: "#d97706", glow: "#fbbf24" },
    { core: "#ffffff", mid: "#fef3c7", bulb: "#f59e0b", glow: "#fde68a" },
    { core: "#f0f9ff", mid: "#7dd3fc", bulb: "#0284c7", glow: "#38bdf8" },
    { core: "#fffbeb", mid: "#fcd34d", bulb: "#b45309", glow: "#f59e0b" },
  ]),
});

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export default function NavbarChristmasLights({
  isDark = false,
  interactive = true,
  compact = false,
  variant = "christmas",
}) {
  const palette = LIGHT_PALETTES[variant] || LIGHT_PALETTES.christmas;
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const containerRef = useRef(null);
  const bulbNodeRefs = useRef([]);
  const physicsRef = useRef([]);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);

  const [width, setWidth] = useState(() => {
    if (compact) return 320;
    return typeof window !== "undefined" ? window.innerWidth : 1280;
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) {
        setWidth((prev) => (Math.abs(prev - next) >= 4 ? next : prev));
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateWidth, { passive: true });
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const spacing = compact ? 42 : width < 640 ? 48 : 58;
  const sag = compact ? 5.2 : 6.8;
  const svgHeight = compact ? 22 : 28;

  const { cordPath, bulbs } = useMemo(() => {
    const safeW = Math.max(width, 160);
    const count = Math.max(4, Math.round(safeW / spacing));
    const step = safeW / count;

    let path = "M 0 0.5";
    const items = [];

    for (let i = 0; i < count; i++) {
      const x0 = i * step;
      const x1 = (i + 1) * step;
      const midX = (x0 + x1) / 2;
      // En una curva Bézier cuadrática con extremos en y=0.5 y control en 0.5 + 2*sag,
      // el punto más bajo (t=0.5) cae exactamente en y = 0.5 + sag.
      const ctrlY = 0.5 + sag * 2;
      path += ` Q ${midX.toFixed(1)} ${ctrlY.toFixed(1)} ${x1.toFixed(1)} 0.5`;

      const duration = 2.2 + ((i * 37) % 14) * 0.12;
      const delay = -(((i * 0.63) % 3.2)).toFixed(2);

      items.push({
        x: midX,
        y: 0.5 + sag,
        colorIdx: i % palette.length,
        duration: `${duration.toFixed(2)}s`,
        delay: `${delay}s`,
      });
    }

    return { cordPath: path, bulbs: items };
  }, [width, spacing, sag, palette.length]);

  // Sincronizar estado físico del péndulo cuando cambia la cantidad de focos
  useEffect(() => {
    physicsRef.current = bulbs.map((_, idx) => {
      const prev = physicsRef.current[idx];
      return prev ? { ...prev } : { angle: 0, vel: 0, boost: 0 };
    });
    bulbNodeRefs.current.length = bulbs.length;
  }, [bulbs]);

  // Interacción suave de péndulo al pasar el cursor cerca de los focos
  useEffect(() => {
    if (!interactive || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    let lastX = null;

    const tick = (now) => {
      const prevTime = lastFrameRef.current || now;
      const dt = Math.min(now - prevTime, 32) / 16.67;
      lastFrameRef.current = now;

      let moving = false;
      const states = physicsRef.current;
      const nodes = bulbNodeRefs.current;

      for (let i = 0; i < states.length; i++) {
        const st = states[i];
        const node = nodes[i];
        if (!st || !node) continue;

        const acc = -0.095 * st.angle;
        st.vel = (st.vel + acc * dt) * Math.pow(0.915, dt);
        st.angle = clamp(st.angle + st.vel * dt, -34, 34);
        st.boost = Math.max(0, st.boost - 0.045 * dt);

        if (Math.abs(st.angle) > 0.08 || Math.abs(st.vel) > 0.08 || st.boost > 0.015) {
          moving = true;
          node.style.transform = `rotate(${st.angle.toFixed(2)}deg)`;
          node.style.filter = st.boost > 0.02 ? `brightness(${(1 + st.boost * 0.38).toFixed(2)})` : "";
        } else if (st.angle !== 0 || st.vel !== 0 || st.boost !== 0) {
          st.angle = 0;
          st.vel = 0;
          st.boost = 0;
          node.style.transform = "";
          node.style.filter = "";
        }
      }

      if (moving) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastFrameRef.current = 0;
      }
    };

    const startLoop = () => {
      if (!rafRef.current) {
        lastFrameRef.current = performance.now();
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (e) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();

      if (e.clientY < rect.top - 34 || e.clientY > rect.bottom + 52) {
        lastX = null;
        return;
      }

      if (lastX === null) {
        lastX = e.clientX;
        return;
      }

      const dx = clamp(e.clientX - lastX, -42, 42);
      lastX = e.clientX;
      if (Math.abs(dx) < 0.6) return;

      const localX = e.clientX - rect.left;
      const radius = 86;
      const states = physicsRef.current;
      let triggered = false;

      for (let i = 0; i < bulbs.length; i++) {
        const dist = Math.abs(localX - bulbs[i].x);
        if (dist < radius && states[i]) {
          const falloff = Math.pow(1 - dist / radius, 1.45);
          states[i].vel = clamp(states[i].vel - dx * 0.24 * falloff, -10, 10);
          states[i].boost = Math.min(1, states[i].boost + 0.6 * falloff);
          triggered = true;
        }
      }

      if (triggered) {
        startLoop();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [interactive, bulbs]);

  const cordColor = isDark ? "rgba(148, 163, 184, 0.52)" : "rgba(51, 65, 85, 0.45)";
  const socketColor = isDark ? "#334155" : "#475569";
  const socketCapColor = isDark ? "#64748b" : "#334155";
  const glowOpacity = isDark ? 0.68 : 0.42;
  const bulbScale = compact ? 0.84 : 1;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute top-full left-0 right-0 z-10 overflow-visible"
      style={{ height: `${svgHeight}px` }}
    >
      <svg
        width="100%"
        height={svgHeight}
        viewBox={`0 0 ${Math.max(width, 160)} ${svgHeight}`}
        preserveAspectRatio="none"
        className="block w-full h-full overflow-visible"
      >
        <defs>
          {palette.map((c, idx) => (
            <React.Fragment key={idx}>
              <radialGradient id={`darmax-bulb-${uid}-${idx}`} cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor={c.core} />
                <stop offset="38%" stopColor={c.mid} />
                <stop offset="100%" stopColor={c.bulb} />
              </radialGradient>
              <radialGradient id={`darmax-glow-${uid}-${idx}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={c.glow} stopOpacity={glowOpacity} />
                <stop offset="48%" stopColor={c.glow} stopOpacity={glowOpacity * 0.42} />
                <stop offset="100%" stopColor={c.glow} stopOpacity="0" />
              </radialGradient>
            </React.Fragment>
          ))}
        </defs>

        {/* Cable principal con caída en arcos suaves */}
        <path
          d={cordPath}
          fill="none"
          stroke={cordColor}
          strokeWidth={compact ? 1.1 : 1.25}
          strokeLinecap="round"
        />

        {/* Focos navideños */}
        {bulbs.map((b, idx) => (
          <g key={idx} transform={`translate(${b.x.toFixed(1)}, ${b.y.toFixed(1)})`}>
            <g
              ref={(el) => {
                bulbNodeRefs.current[idx] = el;
              }}
              style={{ transformOrigin: "0px 0px" }}
            >
              <g transform={bulbScale !== 1 ? `scale(${bulbScale})` : undefined}>
                {/* Halo cálido con respiración suave */}
                <circle
                  cx="0"
                  cy="7.6"
                  r="10.5"
                  fill={`url(#darmax-glow-${uid}-${b.colorIdx})`}
                  className="darmax-bulb-glow"
                  style={{
                    animationDuration: b.duration,
                    animationDelay: b.delay,
                  }}
                />
                {/* Casquillo */}
                <rect x="-1.6" y="-1.1" width="3.2" height="1.5" rx="0.5" fill={socketCapColor} />
                <rect x="-2.1" y="0.1" width="4.2" height="2.7" rx="0.8" fill={socketColor} />
                {/* Bombilla de vidrio */}
                <path
                  d="M -2.2 2.5 C -3.8 5.0 -3.5 9.6 0 11.4 C 3.5 9.6 3.8 5.0 2.2 2.5 Z"
                  fill={`url(#darmax-bulb-${uid}-${b.colorIdx})`}
                  className="darmax-bulb-body"
                  style={{
                    animationDuration: b.duration,
                    animationDelay: b.delay,
                  }}
                />
                {/* Destello especular tipo cristal */}
                <ellipse
                  cx="-1.05"
                  cy="5.4"
                  rx="0.82"
                  ry="1.75"
                  transform="rotate(-14 -1.05 5.4)"
                  fill="#ffffff"
                  opacity="0.78"
                />
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
