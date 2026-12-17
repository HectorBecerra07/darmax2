import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * Efecto navideño de nieve con contraste glacial inteligente y física real de pendiente:
 * - Solo deposita nieve en superficies donde la nieve puede sostenerse físicamente
 *   (techos planos, curvas superiores y puntas/crestas), evitando el efecto "gusanito"
 *   en las patas diagonales empinadas de letras como "A", "V", "W", "M", "X".
 * - Cada carácter se escanea de forma aislada y se detiene en el primer trazo desde el cielo,
 *   manteniendo los huecos internos ("a", "A", "e", "o", "g") completamente limpios.
 * - Opción 1 (contraste sobre fondos blancos): cresta blanco puro (#FFFFFF), base sombreada
 *   en celeste hielo (#CDEAF7), sombra de contacto nítida y copos con destellos glaciales sutiles.
 */

function createSnowParticleSprite(radius, blurSoftness, icyTint) {
  const pad = Math.ceil(blurSoftness + 4);
  const size = Math.ceil((radius + pad) * 2);
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const cx = size / 2;
  const cy = size / 2;

  ctx.save();
  ctx.shadowColor = icyTint
    ? "rgba(11, 90, 130, 0.28)"
    : "rgba(4, 24, 48, 0.30)";
  ctx.shadowBlur = 2.6;
  ctx.shadowOffsetY = 0.8;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius + blurSoftness);
  if (icyTint) {
    // Destello invernal azul hielo translúcido que destaca sobre fondos blancos
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.45, "rgba(162, 226, 248, 0.94)");
    grad.addColorStop(0.78, "rgba(82, 192, 228, 0.62)");
    grad.addColorStop(1, "rgba(82, 192, 228, 0)");
  } else {
    // Copo blanco con ligero sombreado frío para contraste real sobre #FFFFFF
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.58, "rgba(234, 247, 254, 0.96)");
    grad.addColorStop(0.85, "rgba(168, 218, 240, 0.54)");
    grad.addColorStop(1, "rgba(168, 218, 240, 0)");
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + blurSoftness, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return off;
}

/**
 * Pequeño cristal hielo de 6 puntas (muy delicado) para alternar entre los copos y dar
 * brillo invernal visible incluso sobre fondos blancos puros.
 */
function createIceGlintSprite(radius) {
  const pad = 5;
  const size = Math.ceil((radius + pad) * 2);
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const cx = size / 2;
  const cy = size / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "rgba(92, 192, 226, 0.92)";
  ctx.fillStyle = "#FFFFFF";
  ctx.lineWidth = Math.max(1.1, radius * 0.2);
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(8, 72, 112, 0.28)";
  ctx.shadowBlur = 2.4;

  const branchPos = -radius * 0.56;
  const branchLen = radius * 0.3;

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.moveTo(0, branchPos);
    ctx.lineTo(-branchLen * 0.72, branchPos - branchLen * 0.72);
    ctx.moveTo(0, branchPos);
    ctx.lineTo(branchLen * 0.72, branchPos - branchLen * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = Math.max(0.7, radius * 0.11);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius * 0.82);
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, radius * 0.3), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return off;
}

function applyTextTransform(text, transform) {
  if (transform === "uppercase") return text.toUpperCase();
  if (transform === "lowercase") return text.toLowerCase();
  return text;
}

function hasPendingTransform(transform) {
  if (!transform || transform === "none") return false;
  const match = transform.match(/matrix\(([^)]+)\)/);
  if (!match) return true;
  const parts = match[1].split(",").map(Number);
  const tx = Math.abs(parts[4] || 0);
  const ty = Math.abs(parts[5] || 0);
  return tx > 2 || ty > 2;
}

function hasPendingBlur(filter) {
  if (!filter || filter === "none") return false;
  const match = filter.match(/blur\(([\d.]+)px\)/);
  return Boolean(match && parseFloat(match[1]) > 0.5);
}

function isElementHidden(el) {
  if (!el || !document.body.contains(el)) return true;
  if (el.closest("[aria-hidden='true'], [inert], [data-no-snow]")) return true;
  let cur = el;
  let depth = 0;
  while (cur && cur !== document.body && depth < 24) {
    const st = window.getComputedStyle(cur);
    if (st.display === "none" || st.visibility === "hidden") return true;
    cur = cur.parentElement;
    depth += 1;
  }
  return false;
}

function isElementSettled(el) {
  if (isElementHidden(el)) return false;
  let cur = el;
  let depth = 0;
  while (cur && cur !== document.body && depth < 24) {
    const st = window.getComputedStyle(cur);
    if (st.display === "none" || st.visibility === "hidden") return false;
    if (parseFloat(st.opacity) < 0.94) return false;
    if (hasPendingTransform(st.transform) || hasPendingBlur(st.filter)) return false;
    cur = cur.parentElement;
    depth += 1;
  }

  // Verificar también hijos animados letra por letra (ej. motion.span en héroes)
  const animatedChildren = el.querySelectorAll("span, em, strong, b");
  const limit = Math.min(animatedChildren.length, 48);
  for (let i = 0; i < limit; i++) {
    const child = animatedChildren[i];
    if (!(child.textContent || "").trim()) continue;
    const cst = window.getComputedStyle(child);
    if (cst.display === "none" || cst.visibility === "hidden") continue;
    if (parseFloat(cst.opacity) < 0.94) return false;
    if (hasPendingTransform(cst.transform) || hasPendingBlur(cst.filter)) return false;
  }

  return true;
}

function findParallaxAncestor(el) {
  let cur = el.parentElement;
  let depth = 0;
  while (cur && cur !== document.body && depth < 6) {
    const inlineStyle = cur.getAttribute("style") || "";
    if (inlineStyle.includes("transform") || inlineStyle.includes("opacity")) {
      return cur;
    }
    cur = cur.parentElement;
    depth += 1;
  }
  return null;
}

function getEffectiveOpacity(el) {
  let opacity = 1;
  let cur = el;
  let depth = 0;
  while (cur && cur !== document.body && depth < 24) {
    const o = parseFloat(window.getComputedStyle(cur).opacity);
    if (!Number.isNaN(o)) opacity *= o;
    cur = cur.parentElement;
    depth += 1;
  }
  return opacity;
}

let sharedGlyphCanvas = null;
let sharedGlyphCtx = null;

function getGlyphScratch(w, h) {
  if (!sharedGlyphCanvas) {
    sharedGlyphCanvas = document.createElement("canvas");
    sharedGlyphCtx = sharedGlyphCanvas.getContext("2d", { willReadFrequently: true });
  }
  if (sharedGlyphCanvas.width < w) sharedGlyphCanvas.width = w;
  if (sharedGlyphCanvas.height < h) sharedGlyphCanvas.height = h;
  sharedGlyphCtx.clearRect(0, 0, w, h);
  return { canvas: sharedGlyphCanvas, ctx: sharedGlyphCtx };
}

/**
 * Escanea cada carácter individualmente y aplica física de pendiente real:
 * - Solo retiene superficies planas, curvas superiores suaves y la punta/cresta superior
 *   de letras triangulares (como la "A"), descartando las patas diagonales empinadas
 *   donde la nieve resbalaría (elimina el efecto "gusanito").
 * - Agrupa puntos contiguos en pequeños colchones orgánicos con extremos redondeados.
 */
function buildHeadingLetterContour(el, scrollX, scrollY) {
  const elRect = el.getBoundingClientRect();
  const baseStyle = window.getComputedStyle(el);
  const fontSize = parseFloat(baseStyle.fontSize) || 0;
  const pad = Math.ceil(Math.max(16, fontSize * 0.34));

  const boxLeft = Math.floor(elRect.left - pad);
  const boxTop = Math.floor(elRect.top - pad);
  const boxWidth = Math.ceil(elRect.width + pad * 2);
  const boxHeight = Math.ceil(elRect.height + pad * 2);

  if (boxWidth < 30 || boxHeight < 20 || boxWidth > 2800 || boxHeight > 900) {
    return null;
  }

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  const range = document.createRange();
  const surfacePoints = [];

  let textNode = walker.nextNode();
  while (textNode) {
    const raw = textNode.nodeValue || "";
    const parentEl = textNode.parentElement || el;
    const pStyle = window.getComputedStyle(parentEl);

    if (
      pStyle.display !== "none" &&
      pStyle.visibility !== "hidden" &&
      parseFloat(pStyle.opacity) >= 0.85
    ) {
      const pFontSize = parseFloat(pStyle.fontSize) || fontSize;
      const fontStr = `${pStyle.fontStyle} ${pStyle.fontWeight} ${pFontSize}px ${pStyle.fontFamily}`;

      const { ctx: gctx } = getGlyphScratch(
        Math.ceil(pFontSize * 2.2),
        Math.ceil(pFontSize * 2.2)
      );
      gctx.font = fontStr;
      gctx.textBaseline = "alphabetic";
      gctx.fillStyle = "#000000";

      const sampleMetrics = gctx.measureText("Hg");
      const fontAscent = sampleMetrics.fontBoundingBoxAscent || pFontSize * 0.78;
      const fontDescent = sampleMetrics.fontBoundingBoxDescent || pFontSize * 0.22;
      const ascentRatio = fontAscent / (fontAscent + fontDescent);

      for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        if (!ch || /\s/.test(ch)) continue;

        range.setStart(textNode, i);
        range.setEnd(textNode, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width < 2 || r.height < 6) continue;

        const transformed = applyTextTransform(ch, pStyle.textTransform);
        const gPad = 4;
        const gw = Math.ceil(r.width + gPad * 2);
        const gh = Math.ceil(r.height + gPad * 2);
        if (gw > 450 || gh > 450) continue;

        const { ctx } = getGlyphScratch(gw, gh);
        ctx.font = fontStr;
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#000000";

        const cm = ctx.measureText(transformed);
        const drawX = gPad + (r.width - cm.width) * 0.5;
        const drawBaselineY = gPad + r.height * ascentRatio;
        ctx.fillText(transformed, drawX, drawBaselineY);

        const img = ctx.getImageData(0, 0, gw, gh).data;
        const alphaAt = (x, y) => img[(y * gw + x) * 4 + 3];

        // 1) Obtener el primer píxel sólido desde arriba por cada columna de este carácter
        const topY = new Int16Array(gw).fill(-1);
        let charMinY = gh;

        for (let gx = 1; gx < gw - 1; gx++) {
          for (let gy = 1; gy < gh - 2; gy++) {
            if (alphaAt(gx, gy) >= 95) {
              if (alphaAt(gx, gy + 1) >= 80 && alphaAt(gx, gy + 2) >= 55) {
                topY[gx] = gy;
                if (gy < charMinY) charMinY = gy;
              }
              break;
            }
          }
        }

        if (charMinY >= gh) continue;

        // 2) Filtrar por pendiente real (ángulo de reposo de la nieve):
        //    - Techos horizontales y curvas suaves (pendiente <= 0.95): SÍ retienen nieve.
        //    - Punta/corona superior de la letra (dentro del 18% superior): SÍ retiene un pequeño copete.
        //    - Patas inclinadas empinadas (como los lados de A, V, W, X, K): la nieve resbala (NO gusanito).
        const crownBand = charMinY + Math.max(4, pFontSize * 0.16);
        const validCols = new Uint8Array(gw);

        for (let gx = 1; gx < gw - 1; gx++) {
          const y = topY[gx];
          if (y < 0) continue;

          // Calcular pendiente local comparando vecinos a ±2px
          const yL = gx >= 3 && topY[gx - 2] >= 0 ? topY[gx - 2] : y;
          const yR = gx + 2 < gw && topY[gx + 2] >= 0 ? topY[gx + 2] : y;
          const slopeL = Math.abs(y - yL) * 0.5;
          const slopeR = Math.abs(yR - y) * 0.5;
          const localSlope = Math.max(slopeL, slopeR);

          const isNearTopCrown = y <= crownBand;
          const isGentleLedge = localSlope <= 0.9;

          if (isGentleLedge || (isNearTopCrown && localSlope <= 1.55)) {
            validCols[gx] = 1;
          }
        }

        // 3) Agrupar tramos contiguos válidos para darles forma de colchón orgánico
        //    con extremos suavemente ahusados (más grueso al centro, delgado en las orillas)
        const charOriginX = r.left - gPad - boxLeft;
        const charOriginY = r.top - gPad - boxTop;

        let gx = 1;
        while (gx < gw - 1) {
          while (gx < gw - 1 && !validCols[gx]) gx++;
          if (gx >= gw - 1) break;
          const runStart = gx;
          while (
            gx < gw - 1 &&
            validCols[gx] &&
            (gx === runStart || Math.abs(topY[gx] - topY[gx - 1]) <= 4)
          ) {
            gx++;
          }
          const runEnd = gx - 1;
          const runLen = runEnd - runStart + 1;
          if (runLen < 2) continue;

          // Paso adaptativo para evitar puntos repetitivos en fila
          const step = runLen <= 5 ? 1 : 2;
          for (let px = runStart; px <= runEnd; px += step) {
            const hx = charOriginX + px;
            const hy = charOriginY + topY[px];
            if (hx < 2 || hx >= boxWidth - 2 || hy < 2 || hy >= boxHeight - 2) continue;

            // Factor de colchón orgánico: ahusado suave en ambos bordes del tramo
            const tNorm = runLen > 1 ? (px - runStart) / (runLen - 1) : 0.5;
            const arch = Math.sin(tNorm * Math.PI); // 0 en bordes, 1 al centro
            const pillowFactor = 0.52 + 0.56 * Math.pow(arch, 0.55);

            const seed = (hx * 0.21 + hy * 0.13) % (Math.PI * 2);
            const wave = 0.5 + 0.5 * Math.sin(hx * 0.075 + hy * 0.04);
            const initialDust = wave > 0.25 ? 0.22 + wave * 0.3 : 0.12;

            surfacePoints.push({
              x: hx,
              y: hy,
              seed,
              pillowFactor,
              level: initialDust,
            });
          }
        }
      }
    }

    textNode = walker.nextNode();
  }

  if (surfacePoints.length < 4) return null;

  const snowRadius = Math.min(8.5, Math.max(2.6, fontSize * 0.095));

  const bucketStep = 6;
  const bucketCount = Math.ceil(boxWidth / bucketStep) + 1;
  const xBuckets = Array.from({ length: bucketCount }, () => []);
  for (let i = 0; i < surfacePoints.length; i++) {
    const bIdx = Math.floor(surfacePoints[i].x / bucketStep);
    if (bIdx >= 0 && bIdx < bucketCount) {
      xBuckets[bIdx].push(i);
    }
  }

  return {
    el,
    parallaxEl: findParallaxAncestor(el),
    textSignature: (el.textContent || "").trim(),
    docLeft: boxLeft + scrollX,
    docTop: boxTop + scrollY,
    boxWidth,
    boxHeight,
    fontSize,
    pad,
    snowRadius,
    surfacePoints,
    xBuckets,
    bucketStep,
    canvasEl: null,
    ctx: null,
    dirty: true,
    settledCount: 0,
    visibleOpacity: 1,
  };
}

function createHeadingSnowCanvas(target, dpr) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(target.boxWidth * dpr);
  c.height = Math.ceil(target.boxHeight * dpr);
  c.style.position = "absolute";
  c.style.left = `${target.docLeft}px`;
  c.style.top = `${target.docTop}px`;
  c.style.width = `${target.boxWidth}px`;
  c.style.height = `${target.boxHeight}px`;
  c.style.pointerEvents = "none";
  c.style.opacity = "0";
  c.style.transition = "opacity 320ms ease-out";
  c.setAttribute("aria-hidden", "true");

  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  target.canvasEl = c;
  target.ctx = ctx;

  window.requestAnimationFrame(() => {
    c.style.opacity = String(target.visibleOpacity);
  });

  return c;
}

/**
 * Dibuja los colchones de nieve orgánica con Opción 1 (contraste glacial inteligente):
 * - Sombra de contacto nítida sobre la letra (resalta incluso en fondo #FFFFFF)
 * - Base inferior en celeste hielo suave (#CDEAF7) para volumen 3D
 * - Cuerpo y crestas esponjosas en blanco puro (#FFFFFF)
 */
function renderHeadingSnow(target) {
  const ctx = target.ctx;
  if (!ctx) return;

  ctx.clearRect(0, 0, target.boxWidth, target.boxHeight);

  const pts = target.surfacePoints;
  const baseR = target.snowRadius;

  // Pasada 1: Sombra de contacto nítida justo donde apoya la nieve sobre la letra
  ctx.save();
  ctx.fillStyle = "rgba(4, 24, 48, 0.34)";
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.level <= 0.08) continue;
    const r =
      baseR *
      p.pillowFactor *
      (0.36 + 0.64 * p.level) *
      (0.88 + 0.2 * Math.sin(p.seed));
    const rx = r * 1.15;
    const ry = r * 0.72;
    ctx.moveTo(p.x + rx, p.y + 1.5);
    ctx.ellipse(p.x, p.y + 1.5, rx, ry, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  // Pasada 2: Base sombreada en celeste hielo suave (#CDEAF7) para relieve sobre fondos blancos
  ctx.save();
  ctx.fillStyle = "#CDEAF7";
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.level <= 0.08) continue;
    const puff = 0.88 + 0.22 * Math.sin(p.seed * 1.3);
    const r = baseR * p.pillowFactor * (0.38 + 0.62 * p.level) * puff;
    const rx = r * 1.16;
    const ry = r * 0.78;
    const cy = p.y - ry * 0.14;
    ctx.moveTo(p.x + rx, cy);
    ctx.ellipse(p.x, cy, rx, ry, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  // Pasada 3: Cuerpo principal blanco puro esponjoso (#FFFFFF) con contorno suave para resaltar sobre fondos claros
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(10, 42, 74, 0.34)";
  ctx.shadowBlur = 2.4;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0.6;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.level <= 0.08) continue;
    const puff = 0.86 + 0.26 * Math.sin(p.seed * 1.5);
    const r = baseR * p.pillowFactor * (0.35 + 0.65 * p.level) * puff;
    const rx = r * 1.08;
    const ry = r * 0.74;
    const cy = p.y - ry * 0.48;
    ctx.moveTo(p.x + rx, cy);
    ctx.ellipse(p.x, cy, rx, ry, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  // Pasada 4: Crestas mullidas orgánicas en zonas con mayor acumulación
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(10, 42, 74, 0.22)";
  ctx.shadowBlur = 1.6;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0.4;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i];
    if (p.level < 0.45) continue;
    const r =
      baseR * 0.56 * p.pillowFactor * p.level * (0.84 + 0.3 * Math.cos(p.seed));
    const cy = p.y - baseR * p.pillowFactor * (0.48 + 0.2 * p.level);
    ctx.moveTo(p.x + r, cy);
    ctx.arc(p.x, cy, r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  target.dirty = false;
}

export default function ChristmasSnow() {
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const engineRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let isMobile = vw < 768;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resizeCanvas = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      isMobile = vw < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    // 5 sprites de nieve con distintos tamaños y profundidad (pequeños, medianos, grandes y cristales)
    const sprites = [
      createSnowParticleSprite(1.7, 0.8, false), // 0: copo pequeño lejano
      createSnowParticleSprite(2.8, 1.2, false), // 1: copo mediano blanco
      createSnowParticleSprite(3.4, 1.4, true),  // 2: copo mediano-grande glacial celeste
      createSnowParticleSprite(4.6, 1.8, false), // 3: copo grande suave en primer plano
      createIceGlintSprite(5.6),                 // 4: cristal hielo de 6 puntas (gira suave)
    ];

    const flakeCount = isMobile ? 64 : 132;
    const flakes = Array.from({ length: flakeCount }, (_, idx) => {
      const slot = idx % 20;
      const kind =
        slot === 0 || slot === 10
          ? 4 // ~10% cristales de 6 puntas
          : slot === 5 || slot === 15
            ? 3 // ~10% copos grandes de primer plano
            : slot === 2 || slot === 8 || slot === 14
              ? 2 // ~15% copos medianos-grandes glaciales
              : slot % 2 === 1
                ? 1 // ~30% copos medianos blancos
                : 0; // ~35% copos pequeños de fondo
      const baseVy =
        kind === 0 ? 28 : kind === 1 ? 42 : kind === 2 ? 48 : kind === 3 ? 58 : 52;
      const baseDrift =
        kind === 0 ? 7 : kind === 1 ? 12 : kind === 2 ? 15 : kind === 3 ? 20 : 16;
      const baseOpacity =
        kind === 0 ? 0.78 : kind === 1 ? 0.92 : kind === 2 ? 0.92 : kind === 3 ? 0.95 : 0.88;
      const scaleRange =
        kind === 0
          ? 0.76 + Math.random() * 0.4
          : kind === 3
            ? 0.88 + Math.random() * 0.36
            : 0.84 + Math.random() * 0.42;
      return {
        x: Math.random() * vw,
        y: Math.random() * vh,
        kind,
        vy: baseVy + Math.random() * 18,
        driftAmp: baseDrift + Math.random() * 6,
        driftFreq: 0.42 + Math.random() * 0.62,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: kind === 4 ? (Math.random() - 0.5) * 1.15 : 0,
        opacity: baseOpacity,
        scale: scaleRange,
      };
    });

    let savedByEl = new WeakMap();
    let targets = [];
    let pendingQueue = [];
    const followUpTimers = new Set();

    const scheduleFollowUp = (delayMs) => {
      const id = window.setTimeout(() => {
        followUpTimers.delete(id);
        enqueueVisibleHeadings();
      }, delayMs);
      followUpTimers.add(id);
    };

    const enqueueVisibleHeadings = () => {
      const scrollX = window.scrollX || window.pageXOffset || 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const minFont = vw < 768 ? 22 : 28;

      const nodes = document.querySelectorAll("h1, h2");
      const activeTargets = [];
      const activeCanvases = new Set();
      const newPending = [];
      let foundUnsettledInView = false;

      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (
          isElementHidden(el) ||
          el.closest(
            "nav, header, footer, [data-no-snow], .slick-slider, .swiper, [role='dialog']"
          ) ||
          el.dataset.noSnow !== undefined
        ) {
          continue;
        }

        const rect = el.getBoundingClientRect();
        if (rect.width < 50 || rect.height < 20) continue;

        const prev = savedByEl.get(el);
        const currentText = (el.textContent || "").trim();

        if (
          prev &&
          prev.canvasEl &&
          overlay.contains(prev.canvasEl) &&
          prev.textSignature === currentText
        ) {
          const op = getEffectiveOpacity(el);
          const hiddenByOpacity = !prev.parallaxEl && op < 0.7;
          const exitingParallax = prev.parallaxEl && op < 0.7 && scrollY < 40;
          if (!hiddenByOpacity && !exitingParallax) {
            const st = window.getComputedStyle(el);
            const fz = parseFloat(st.fontSize) || prev.fontSize;
            const pad = Math.ceil(Math.max(16, fz * 0.34));
            if (
              Math.abs(prev.fontSize - fz) < 1.5 &&
              Math.abs(prev.boxWidth - Math.ceil(rect.width + pad * 2)) < 6
            ) {
              prev.docLeft = Math.floor(rect.left - pad) + scrollX;
              prev.docTop = Math.floor(rect.top - pad) + scrollY;
              prev.canvasEl.style.left = `${prev.docLeft}px`;
              prev.canvasEl.style.top = `${prev.docTop}px`;
              if (prev.parallaxEl) {
                prev.visibleOpacity = op;
                prev.canvasEl.style.opacity = String(op);
              }
              activeCanvases.add(prev.canvasEl);
              activeTargets.push(prev);
              continue;
            }
          }
        }

        if (rect.bottom < -220 || rect.top > vh + 260) continue;

        if (!isElementSettled(el)) {
          foundUnsettledInView = true;
          continue;
        }

        const st = window.getComputedStyle(el);
        const fz = parseFloat(st.fontSize) || 0;
        if (fz < minFont) continue;

        newPending.push(el);
      }

      const children = Array.from(overlay.children);
      for (let i = 0; i < children.length; i++) {
        if (!activeCanvases.has(children[i])) {
          overlay.removeChild(children[i]);
        }
      }

      targets = activeTargets;
      pendingQueue = newPending;

      if (foundUnsettledInView) {
        scheduleFollowUp(480);
      }
    };

    const resetRouteTargets = () => {
      followUpTimers.forEach((id) => window.clearTimeout(id));
      followUpTimers.clear();
      overlay.innerHTML = "";
      savedByEl = new WeakMap();
      targets = [];
      pendingQueue = [];
    };

    engineRef.current = {
      resetRouteTargets,
      enqueueVisibleHeadings,
    };

    const depositOnLetter = (target, localX, localY, strength) => {
      const pts = target.surfacePoints;
      const spreadX = Math.max(9, target.snowRadius * 2.2);
      const spreadY = Math.max(7, target.snowRadius * 1.8);
      let changed = false;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const dx = Math.abs(p.x - localX);
        if (dx > spreadX) continue;
        const dy = Math.abs(p.y - localY);
        if (dy > spreadY) continue;

        if (p.level < 1) {
          const falloff = (1 - dx / spreadX) * (1 - dy / spreadY);
          const prev = p.level;
          p.level = Math.min(1, p.level + strength * (0.45 + 0.55 * falloff));
          if (prev < 0.9 && p.level >= 0.9) {
            target.settledCount += 1;
          }
          changed = true;
        }
      }

      if (changed) target.dirty = true;
    };

    let layoutRaf = 0;
    const scheduleSync = () => {
      if (layoutRaf) return;
      layoutRaf = window.requestAnimationFrame(() => {
        layoutRaf = 0;
        enqueueVisibleHeadings();
      });
    };

    let resizeTimer = null;
    const handleResize = () => {
      resizeCanvas();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(enqueueVisibleHeadings, 160);
    };

    let scrollTimer = null;
    const handleScroll = () => {
      const scrollX = window.scrollX || window.pageXOffset || 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        if (t.parallaxEl && t.canvasEl && document.body.contains(t.el)) {
          const r = t.el.getBoundingClientRect();
          t.docLeft = Math.floor(r.left - t.pad) + scrollX;
          t.docTop = Math.floor(r.top - t.pad) + scrollY;
          t.canvasEl.style.left = `${t.docLeft}px`;
          t.canvasEl.style.top = `${t.docTop}px`;
          const op = getEffectiveOpacity(t.el);
          t.visibleOpacity = op;
          t.canvasEl.style.transition = "none";
          t.canvasEl.style.opacity = String(op);
        }
      }

      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(enqueueVisibleHeadings, 260);
    };

    let resizeObs = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObs = new ResizeObserver(scheduleSync);
      resizeObs.observe(document.body);
    }

    const pruneTargets = () => {
      if (targets.length === 0) return false;
      const scrollX = window.scrollX || window.pageXOffset || 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      let removedAny = false;

      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        const gone = isElementHidden(t.el);
        let shouldRemove = gone;

        if (!shouldRemove) {
          const op = getEffectiveOpacity(t.el);
          if (!t.parallaxEl && op < 0.7) {
            shouldRemove = true;
          } else if (t.parallaxEl && op < 0.7 && scrollY < 40) {
            shouldRemove = true;
          } else {
            const r = t.el.getBoundingClientRect();
            const curDocLeft = Math.floor(r.left - t.pad) + scrollX;
            if (
              r.width < 20 ||
              r.height < 10 ||
              Math.abs(curDocLeft - t.docLeft) > 8
            ) {
              shouldRemove = true;
            }
          }
        }

        if (shouldRemove) {
          if (t.canvasEl && overlay.contains(t.canvasEl)) {
            overlay.removeChild(t.canvasEl);
          }
          targets.splice(i, 1);
          removedAny = true;
        }
      }

      if (removedAny) {
        scheduleFollowUp(120);
        scheduleFollowUp(620);
        scheduleFollowUp(1100);
      }

      return removedAny;
    };

    let mutationTimer = null;
    let mutationObs = null;
    const rootNode = document.getElementById("root") || document.body;
    if (typeof MutationObserver !== "undefined" && rootNode) {
      mutationObs = new MutationObserver((mutations) => {
        let shouldEnqueue = false;
        let attrChanged = false;
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.target === overlay || overlay.contains(m.target)) continue;
          if (m.type === "attributes") {
            attrChanged = true;
            shouldEnqueue = true;
          } else if (m.addedNodes.length > 0 || m.removedNodes.length > 0) {
            shouldEnqueue = true;
          }
        }
        if (attrChanged) {
          pruneTargets();
        }
        if (shouldEnqueue) {
          window.clearTimeout(mutationTimer);
          mutationTimer = window.setTimeout(enqueueVisibleHeadings, 280);
        }
      });
      mutationObs.observe(rootNode, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-hidden", "inert"],
      });
    }

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(enqueueVisibleHeadings);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastPruneTime = 0;
    let isPaused = document.hidden;

    const tick = (now) => {
      if (isPaused) return;
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      if (now - lastPruneTime > 80 && targets.length > 0) {
        lastPruneTime = now;
        pruneTargets();
      }

      const scrollX = window.scrollX || window.pageXOffset || 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      if (pendingQueue.length > 0) {
        const el = pendingQueue.shift();
        if (el && document.body.contains(el) && isElementSettled(el)) {
          const prev = savedByEl.get(el);
          const built = buildHeadingLetterContour(el, scrollX, scrollY);
          if (built) {
            if (prev && prev.settledCount > 0 && prev.textSignature === built.textSignature) {
              const ratio = Math.min(
                1,
                Math.max(0.38, prev.settledCount / Math.max(1, prev.surfacePoints.length))
              );
              for (let p = 0; p < built.surfacePoints.length; p++) {
                built.surfacePoints[p].level = Math.max(built.surfacePoints[p].level, ratio);
              }
            }
            const c = createHeadingSnowCanvas(built, dpr);
            overlay.appendChild(c);
            renderHeadingSnow(built);
            savedByEl.set(el, built);
            targets.push(built);
          }
        }
      }

      ctx.clearRect(0, 0, vw, vh);

      const visible = [];
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        if (t.visibleOpacity < 0.15) continue;
        const sx = t.docLeft - scrollX;
        const sy = t.docTop - scrollY;
        if (
          sy + t.boxHeight >= 0 &&
          sy <= vh &&
          sx + t.boxWidth >= 0 &&
          sx <= vw
        ) {
          visible.push({ t, sx, sy });
        }
      }

      const globalWind = 10 + Math.sin(elapsed * 0.25) * 9;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const prevY = f.y;
        f.y += f.vy * dt;
        f.x +=
          (globalWind * (0.32 + f.kind * 0.14) +
            Math.sin(elapsed * f.driftFreq + f.phase) * f.driftAmp) *
          dt;
        if (f.spin) f.angle += f.spin * dt;

        let landed = false;
        if (visible.length > 0 && f.y > 30) {
          for (let j = 0; j < visible.length; j++) {
            const { t, sx, sy } = visible[j];
            if (
              f.x >= sx &&
              f.x <= sx + t.boxWidth &&
              f.y >= sy &&
              prevY <= sy + t.boxHeight
            ) {
              const localX = f.x - sx;
              const localY = f.y - sy;
              const prevLocalY = prevY - sy;

              const bIdx = Math.floor(localX / t.bucketStep);
              const bucket = t.xBuckets[bIdx];
              if (bucket && bucket.length > 0) {
                const pts = t.surfacePoints;
                for (let k = 0; k < bucket.length; k++) {
                  const p = pts[bucket[k]];
                  if (
                    Math.abs(p.x - localX) <= 4.5 &&
                    prevLocalY <= p.y + 3 &&
                    localY >= p.y - 3
                  ) {
                    if (p.level < 1) {
                      const strength = f.kind >= 2 ? 0.42 : f.kind === 1 ? 0.32 : 0.24;
                      depositOnLetter(t, p.x, p.y, strength);
                      landed = true;
                    }
                    break;
                  }
                }
              }
              if (landed) break;
            }
          }
        }

        if (landed || f.y > vh + 18) {
          f.y = -16 - Math.random() * 24;
          f.x = Math.random() * vw;
        } else if (f.x < -18) {
          f.x = vw + 16;
        } else if (f.x > vw + 18) {
          f.x = -16;
        }

        const sprite = sprites[f.kind];
        const drawSize = sprite.width * f.scale;
        ctx.globalAlpha = f.opacity;
        if (f.spin !== 0) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
        } else {
          ctx.drawImage(
            sprite,
            f.x - drawSize * 0.5,
            f.y - drawSize * 0.5,
            drawSize,
            drawSize
          );
        }
      }
      ctx.globalAlpha = 1;

      for (let i = 0; i < visible.length; i++) {
        if (visible[i].t.dirty) {
          renderHeadingSnow(visible[i].t);
        }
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

    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (layoutRaf) window.cancelAnimationFrame(layoutRaf);
      followUpTimers.forEach((id) => window.clearTimeout(id));
      followUpTimers.clear();
      window.clearTimeout(resizeTimer);
      window.clearTimeout(scrollTimer);
      if (resizeObs) resizeObs.disconnect();
      if (mutationObs) mutationObs.disconnect();
      window.clearTimeout(mutationTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      overlay.innerHTML = "";
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    engine.resetRouteTargets();
    const t1 = window.setTimeout(() => engine.enqueueVisibleHeadings(), 550);
    const t2 = window.setTimeout(() => engine.enqueueVisibleHeadings(), 1450);
    const t3 = window.setTimeout(() => engine.enqueueVisibleHeadings(), 2350);
    const t4 = window.setTimeout(() => engine.enqueueVisibleHeadings(), 3300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [pathname]);

  return (
    <>
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full z-40 overflow-hidden"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-40 pointer-events-none select-none"
      />
    </>
  );
}
