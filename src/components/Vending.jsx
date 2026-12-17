import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { DoorClosed, DoorOpen, Droplets, Lightbulb, Sliders, Info, Eye, ArrowLeft, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, PanelBottom, AudioLines } from "lucide-react";
import { FEATURE_FLAGS } from "../config/featureFlags";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const VENDING_VOICE_CLIPS = Object.freeze([
  FEATURE_FLAGS.NEW_YEAR_ENABLED
    ? "/audio/vending-bienvenida-anio-nuevo.mp3"
    : "/audio/vending-bienvenida.mp3",
  "/audio/vending-inserta-monedas.mp3",
]);

class VendingSoundSystem {
  constructor() {
    this.ctx = null;
    this.noiseNode = null;
    this.filterNode = null;
    this.gainNode = null;
    this.isWaterActive = false;
    this.cachedNoiseBuffer = null;
    this.stopTimeout = null;
    this.voiceArrayBuffers = new Map();
    this.voiceAudioBuffers = new Map();
    this.voiceFetchPromises = new Map();
    this.activeVoiceNodes = [];
    this.activeVoiceGain = null;
    this.fallbackAudio = null;
    this.fallbackTimeout = null;
    this.voiceSequenceId = 0;
    this.isVoicePlaying = false;
    this.voiceListeners = new Set();
  }

  onVoiceStateChange(listener) {
    this.voiceListeners.add(listener);
    listener(this.isVoicePlaying);
    return () => {
      this.voiceListeners.delete(listener);
    };
  }

  setVoicePlaying(playing) {
    if (this.isVoicePlaying === playing) return;
    this.isVoicePlaying = playing;
    this.voiceListeners.forEach((listener) => {
      try {
        listener(playing);
      } catch (_) {}
    });
  }

  ensureContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playDoorLatch(opening = true) {
    this.ensureContext();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";

      const freqStart = opening ? 160 : 210;
      const freqEnd = opening ? 90 : 70;

      osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (_) {}
  }

  playLightSwitch(turningOn = true) {
    this.ensureContext();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      const freq = turningOn ? 1100 : 700;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, this.ctx.currentTime + 0.03);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (_) {}
  }

  playShelfToggle(lowering = true) {
    this.ensureContext();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const freqStart = lowering ? 320 : 240;
      const freqEnd = lowering ? 140 : 380;
      osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.085);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.09);
    } catch (_) {}
  }

  startWaterStream() {
    this.ensureContext();
    if (!this.ctx) return;

    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }

    if (this.isWaterActive) return;

    try {
      if (!this.cachedNoiseBuffer || this.cachedNoiseBuffer.sampleRate !== this.ctx.sampleRate) {
        const bufferSize = Math.round(this.ctx.sampleRate * 0.75);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Algoritmo pink noise para simulacion de fluido
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
        this.cachedNoiseBuffer = buffer;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.cachedNoiseBuffer;
      noise.loop = true;

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(750, this.ctx.currentTime);
      bandpass.Q.setValueAtTime(2.8, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.28, this.ctx.currentTime + 0.3);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(0);

      this.noiseNode = noise;
      this.filterNode = bandpass;
      this.gainNode = gain;
      this.isWaterActive = true;
    } catch (_) {}
  }

  stopWaterStream() {
    if (!this.isWaterActive || !this.gainNode || !this.ctx) return;
    try {
      this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, this.ctx.currentTime);
      this.gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      if (this.stopTimeout) clearTimeout(this.stopTimeout);
      this.stopTimeout = setTimeout(() => {
        if (this.noiseNode) {
          try { this.noiseNode.stop(); } catch (_) {}
          this.noiseNode.disconnect();
        }
        this.isWaterActive = false;
        this.stopTimeout = null;
      }, 280);
    } catch (_) {
      this.isWaterActive = false;
      this.stopTimeout = null;
    }
  }

  preloadVoices(urls = VENDING_VOICE_CLIPS) {
    if (typeof window === "undefined" || typeof fetch === "undefined") return;
    urls.forEach((url) => {
      if (this.voiceArrayBuffers.has(url) || this.voiceFetchPromises.has(url)) return;
      const promise = fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (buf) this.voiceArrayBuffers.set(url, buf);
          return buf;
        })
        .catch(() => null);
      this.voiceFetchPromises.set(url, promise);
    });
  }

  async getDecodedVoiceBuffer(url) {
    if (!this.ctx) return null;
    if (this.voiceAudioBuffers.has(url)) {
      return this.voiceAudioBuffers.get(url);
    }
    let rawBuffer = this.voiceArrayBuffers.get(url);
    if (!rawBuffer) {
      if (!this.voiceFetchPromises.has(url)) {
        this.preloadVoices([url]);
      }
      rawBuffer = await this.voiceFetchPromises.get(url);
    }
    if (!rawBuffer) return null;
    try {
      const decoded = await this.ctx.decodeAudioData(rawBuffer.slice(0));
      this.voiceAudioBuffers.set(url, decoded);
      return decoded;
    } catch (_) {
      return null;
    }
  }

  stopVoice() {
    this.voiceSequenceId += 1;
    if (this.activeVoiceNodes.length > 0) {
      this.activeVoiceNodes.forEach((node) => {
        try {
          node.onended = null;
          node.stop();
        } catch (_) {}
        try {
          node.disconnect();
        } catch (_) {}
      });
      this.activeVoiceNodes = [];
    }
    if (this.activeVoiceGain) {
      try {
        this.activeVoiceGain.disconnect();
      } catch (_) {}
      this.activeVoiceGain = null;
    }
    if (this.fallbackTimeout) {
      clearTimeout(this.fallbackTimeout);
      this.fallbackTimeout = null;
    }
    if (this.fallbackAudio) {
      try {
        this.fallbackAudio.onended = null;
        this.fallbackAudio.pause();
        this.fallbackAudio.currentTime = 0;
      } catch (_) {}
      this.fallbackAudio = null;
    }
    this.setVoicePlaying(false);
  }

  playVoiceFallback(urls, pauseSeconds, volume, seqId, index = 0) {
    if (seqId !== this.voiceSequenceId || index >= urls.length) return;
    try {
      this.setVoicePlaying(true);
      const audio = new Audio(urls[index]);
      audio.volume = volume;
      this.fallbackAudio = audio;
      audio.onended = () => {
        if (seqId !== this.voiceSequenceId) return;
        if (index + 1 < urls.length) {
          this.fallbackTimeout = setTimeout(() => {
            this.playVoiceFallback(urls, pauseSeconds, volume, seqId, index + 1);
          }, Math.round(pauseSeconds * 1000));
        } else {
          this.fallbackAudio = null;
          this.setVoicePlaying(false);
        }
      };
      audio.play().catch(() => {
        if (seqId === this.voiceSequenceId) {
          this.fallbackAudio = null;
          this.setVoicePlaying(false);
        }
      });
    } catch (_) {
      if (seqId === this.voiceSequenceId) {
        this.setVoicePlaying(false);
      }
    }
  }

  async playVoiceSequence(urls = VENDING_VOICE_CLIPS, pauseSeconds = 0.35, volume = 0.85) {
    this.stopVoice();
    const seqId = this.voiceSequenceId;
    this.ensureContext();
    this.setVoicePlaying(true);

    if (!this.ctx) {
      this.playVoiceFallback(urls, pauseSeconds, volume, seqId);
      return;
    }

    try {
      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
      const buffers = await Promise.all(urls.map((url) => this.getDecodedVoiceBuffer(url)));
      if (seqId !== this.voiceSequenceId) return;

      const validBuffers = buffers.filter(Boolean);
      if (validBuffers.length === 0) {
        this.playVoiceFallback(urls, pauseSeconds, volume, seqId);
        return;
      }

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.connect(this.ctx.destination);
      this.activeVoiceGain = gain;

      let startTime = this.ctx.currentTime + 0.04;
      validBuffers.forEach((buffer, idx) => {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(gain);
        if (idx === validBuffers.length - 1) {
          src.onended = () => {
            if (seqId === this.voiceSequenceId) {
              this.activeVoiceNodes = [];
              this.setVoicePlaying(false);
            }
          };
        }
        src.start(startTime);
        this.activeVoiceNodes.push(src);
        startTime += buffer.duration + pauseSeconds;
      });
    } catch (_) {
      if (seqId === this.voiceSequenceId) {
        this.playVoiceFallback(urls, pauseSeconds, volume, seqId);
      }
    }
  }
}

const audioService = new VendingSoundSystem();

// Paleta y micro-textura de aluminio mate anodizado (enfoque inspirado en superficie metalica mate micro-granulada sin rayado lineal)
const STEEL_FINISH = {
  back: "radial-gradient(ellipse 72% 58% at 50% 10%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 45%, transparent 78%), radial-gradient(ellipse 95% 65% at 50% 100%, rgba(45, 44, 48, 0.10) 0%, transparent 72%), linear-gradient(180deg, #B2B3B5 0%, #A9A9AB 52%, #A09FA1 100%)",
  top: "radial-gradient(ellipse 75% 75% at 50% 35%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.08) 48%, transparent 80%), linear-gradient(180deg, #C2C3C5 0%, #B4B4B6 100%)",
  bottom: "radial-gradient(ellipse 65% 65% at 50% 35%, rgba(255, 255, 255, 0.07) 0%, transparent 75%), linear-gradient(180deg, #818083 0%, #6C6B6E 100%)",
  left: "radial-gradient(ellipse 80% 55% at 40% 18%, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.05) 48%, transparent 78%), linear-gradient(180deg, #B1B1B3 0%, #A4A4A6 60%, #9B9A9C 100%)",
  right: "radial-gradient(ellipse 80% 55% at 60% 22%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 48%, transparent 78%), linear-gradient(180deg, #A3A3A5 0%, #98989A 60%, #908F92 100%)",
  border: "rgba(92, 91, 95, 0.48)",
};

const METAL_TEX_URL = "/img/textures/aluminum_matte.webp";

const TEX_OVERLAY_STYLE = Object.freeze({
  position: "absolute",
  inset: 0,
  backgroundImage: `url('${METAL_TEX_URL}')`,
  backgroundRepeat: "repeat",
  backgroundSize: "220px 220px",
  backgroundPosition: "center",
  opacity: 0.3,
  pointerEvents: "none",
});

const makeTexOverlay = () => TEX_OVERLAY_STYLE;

// Callouts estaticos a nivel de modulo para evitar reasignacion continua en memoria
const CALLOUTS = Object.freeze([
  {
    id: "monedas",
    title: "Monedero",
    fullTitle: "Monedero Anti Robo",
    body: "Validación multimoneda de alta seguridad.",
    bodyMobile: "Blindaje anti robo",
    side: "left",
    sideMobile: "left",
    bubble: { x: 2, y: 15 },
    mobileY: 14,
    color: "#f59e0b",
    colorBg: "rgba(245, 158, 11, 0.25)",
    colorBorder: "#f59e0b",
    colorPing: "#fbbf24",
  },
  {
    id: "agua",
    title: "Módulo Agua",
    body: "Acero inoxidable grado alimenticio 304, con luz LED en el interior.",
    bodyMobile: "Acero inox 304 con luz LED interior",
    side: "left",
    sideMobile: "left",
    bubble: { x: 2, y: 51 },
    mobileY: 50,
    color: "#0ea5e9",
    colorBg: "rgba(14, 165, 233, 0.25)",
    colorBorder: "#0ea5e9",
    colorPing: "#38bdf8",
  },
  {
    id: "base",
    title: "Base Abatible",
    body: "Acero inoxidable grado alimenticio 304, soporte para garrafones de 10 o 4 litros.",
    bodyMobile: "Acero inox 304 (10 o 4 L)",
    side: "left",
    sideMobile: "left",
    bubble: { x: 2, y: 88 },
    mobileY: 86,
    color: "#168387",
    colorBg: "rgba(22, 131, 135, 0.25)",
    colorBorder: "#168387",
    colorPing: "#2dd4bf",
  },
  {
    id: "bocina",
    title: "Bocina Voz",
    fullTitle: "Bocina con Guía de Voz",
    body: "Audio integrado de bienvenida e instrucciones paso a paso.",
    bodyMobile: "Guía de voz integrada",
    side: "right",
    sideMobile: "right",
    bubble: { x: 97, y: 15 },
    mobileY: 14,
    color: "#8b5cf6",
    colorBg: "rgba(139, 92, 246, 0.25)",
    colorBorder: "#8b5cf6",
    colorPing: "#a78bfa",
  },
  {
    id: "pantalla",
    title: "Pantalla Touch",
    body: "Interfaz táctil guiada.",
    bodyMobile: "Interfaz táctil",
    side: "right",
    sideMobile: "right",
    bubble: { x: 97, y: 51 },
    mobileY: 50,
    color: "#3b82f6",
    colorBg: "rgba(59, 130, 246, 0.25)",
    colorBorder: "#3b82f6",
    colorPing: "#60a5fa",
  },
  {
    id: "tapas",
    title: "Dispensador Tapas",
    body: "Entrega automática de tapas.",
    bodyMobile: "Entrega limpia",
    side: "right",
    sideMobile: "right",
    bubble: { x: 97, y: 88 },
    mobileY: 86,
    color: "#10b981",
    colorBg: "rgba(16, 185, 129, 0.25)",
    colorBorder: "#10b981",
    colorPing: "#34d399",
  },
]);

// Configuracion de zoom focal milimetrico para cada componente con escala equilibrada
const ZOOM_CONFIG = Object.freeze({
  agua: {
    pinX: 27,
    pinY: 45.5,
    scale: 2.15,
    rotX: 0,
    rotY: 0,
    badge: "Cabina Sanitaria",
    subtitle: "Acero inoxidable grado alimenticio 304, con luz LED en el interior.",
  },
  base: {
    pinX: 27,
    pinY: 68.5,
    scale: 2.25,
    rotX: -16,
    rotY: 0,
    badge: "Soporte Abatible",
    subtitle: "Acero inoxidable grado alimenticio 304, abatible y con soporte para garrafones de 10 o 4 litros.",
  },
  monedas: {
    pinX: 57.5,
    pinY: 22,
    scale: 2.3,
    rotX: 0,
    rotY: 0,
    badge: "Blindaje Antirrobo",
    subtitle: "Validador multimoneda de alta precisión y placa frontal blindada.",
  },
  bocina: {
    pinX: 83.2,
    pinY: 19.2,
    scale: 2.35,
    rotX: 0,
    rotY: 0,
    badge: "Audio Guiado",
    subtitle: "Bocina integrada con mensajes de bienvenida e instrucciones claras para el usuario.",
  },
  pantalla: {
    pinX: 81.5,
    pinY: 40,
    scale: 2.3,
    rotX: 0,
    rotY: 0,
    badge: "Control Táctil",
    subtitle: "Pantalla intuitiva con guía paso a paso y diagnósticos en tiempo real.",
  },
  tapas: {
    pinX: 80.5,
    pinY: 88,
    scale: 2.2,
    rotX: 0,
    rotY: 0,
    badge: "Despacho Hermético",
    subtitle: "Mecanismo automático para entrega limpia de tapas sin contacto manual.",
  },
});

const VendingPrecise3D = ({
  mode: propMode,
  onModeChange: propOnModeChange,
  showCallouts: propShowCallouts,
  onToggleCallouts: propOnToggleCallouts,
  soundEnabled: propSoundEnabled,
  onSoundEnabledChange: propOnSoundEnabledChange,
  onZoomChange,
  onActiveCalloutChange,
}) => {
  const [rotation, setRotation] = useState({ x: -10, y: -12 });
  const [isDragging, setIsDragging] = useState(false);
  const [internalMode, setInternalMode] = useState(null);
  const [activeCalloutId, setActiveCalloutId] = useState(null);
  const [zoomedCalloutId, setZoomedCalloutId] = useState(null);
  const mode = propMode !== undefined ? propMode : internalMode;
  const handleModeChange = (newMode) => {
    setInternalMode(newMode);
    setActiveCalloutId(null);
    setZoomedCalloutId(null);
    if (newMode === "controles") {
      if (soundEnabled) {
        audioService.playVoiceSequence(VENDING_VOICE_CLIPS, 0.35);
      }
    } else {
      audioService.stopVoice();
    }
    if (propOnModeChange) propOnModeChange(newMode);
  };
  const handleBack = () => {
    if (zoomedCalloutId) {
      handleZoomOut();
      return;
    }
    audioService.stopVoice();
    setActiveCalloutId(null);
    if (mode === "detalles") {
      setDoorAngle((prev) => {
        if (prev > 15) {
          if (soundEnabled) audioService.playDoorLatch(false);
          return 0;
        }
        return 0;
      });
    }
    setInternalMode(null);
    if (propOnModeChange) propOnModeChange(null);
  };

  const [internalShowCallouts, setInternalShowCallouts] = useState(true);
  const showCallouts = propShowCallouts !== undefined ? propShowCallouts : internalShowCallouts;
  const toggleCallouts = () => {
    if (propOnToggleCallouts) {
      propOnToggleCallouts();
    } else {
      setInternalShowCallouts((v) => !v);
    }
  };
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);

  // Estados interactivos
  const [doorAngle, setDoorAngle] = useState(0);
  const [isPouring, setIsPouring] = useState(false);
  const [pourCountdown, setPourCountdown] = useState(0);
  const [uvLight, setUvLight] = useState(false);
  const [shelfDown, setShelfDown] = useState(true);
  const [hasJug, setHasJug] = useState(true);
  const [internalSoundEnabled, setInternalSoundEnabled] = useState(true);
  const soundEnabled = propSoundEnabled !== undefined ? propSoundEnabled : internalSoundEnabled;
  const setSoundEnabled = useCallback((nextVal) => {
    const resolved = typeof nextVal === "function" ? nextVal(soundEnabled) : nextVal;
    setInternalSoundEnabled(resolved);
    if (propOnSoundEnabledChange) propOnSoundEnabledChange(resolved);
  }, [soundEnabled, propOnSoundEnabledChange]);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  const pourTimerRef = useRef(null);

  useEffect(() => audioService.onVoiceStateChange(setIsVoicePlaying), []);

  useEffect(() => {
    if (!soundEnabled) {
      audioService.stopVoice();
      audioService.stopWaterStream();
    } else if (isPouring) {
      audioService.startWaterStream();
    }
  }, [soundEnabled, isPouring]);

  const replayVoice = useCallback(() => {
    setSoundEnabled(true);
    audioService.playVoiceSequence(VENDING_VOICE_CLIPS, 0.35);
  }, [setSoundEnabled]);

  // Abrir la puerta en automatico al mostrar los detalles
  useEffect(() => {
    if (mode === "detalles" && showCallouts) {
      setDoorAngle((prev) => {
        if (prev < 15) {
          if (soundEnabled) audioService.playDoorLatch(true);
          return 88;
        }
        return prev;
      });
    }
  }, [mode, showCallouts, soundEnabled]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Precarga y decodificacion en memoria de imagenes criticas de alta resolucion
  useEffect(() => {
    if (typeof window !== "undefined") {
      const criticalImages = [
        "/img/vending/frontalV-1.webp",
        "/img/vending/doorV-1.webp",
        "/img/vending/doorV-1-l.webp",
        "/img/vending/doorback-1.webp",
        METAL_TEX_URL,
      ];
      criticalImages.forEach((src) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().catch(() => {});
        }
      });
      audioService.preloadVoices(VENDING_VOICE_CLIPS);
    }
  }, []);

  const modelRef = useRef(null);
  const calloutsRef = useRef(null);
  const rotationRef = useRef({ x: -10, y: -12 });
  const lastRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const isDraggingRef = useRef(false);
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const resetTimeoutRef = useRef(null);
  const inertiaRafRef = useRef(null);
  const frameRafRef = useRef(null);

  // Escala dinamica
  const isMobile = windowWidth < 640;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;
  const sc = isMobile ? (windowWidth < 380 ? 2.15 : 2.35) : isTablet ? 3.15 : windowWidth >= 1280 ? 3.85 : 3.55;

  const totalW = 80.5 * sc;
  const totalH = 80.5 * sc * (1174 / 1123); // Relacion nativa exacta 1123 x 1174

  // Factor de super-muestreo interno (dimensiones pares exactas para evitar desfase de medio pixel)
  const RES_FACTOR = 2.5;
  const renderW = Math.round((totalW * RES_FACTOR) / 2) * 2;
  const renderH = Math.round((totalH * RES_FACTOR) / 2) * 2;

  // Profundidad del chasis y modulos en el espacio interno de alta resolucion
  const chassisDepth = Math.round(5.5 * sc * RES_FACTOR);
  const doorThickness = Math.round(1.5 * sc * RES_FACTOR);
  const coinDepth = Math.round(28 * sc * RES_FACTOR);
  const tapasDepth = Math.round(15 * sc * RES_FACTOR);
  const waterDepth = chassisDepth + coinDepth;

  // Coordenadas milimetricas exactas del hueco en frontalV.png
  const hole = {
    left: 6.86,
    top: 13.54,
    width: 40.34,
    height: 64.40,
  };
  const holeHeightPx = Math.round(renderH * (hole.height / 100));

  // Coordenadas milimetricas exactas de la puerta en doorV.png
  const door = {
    left: 4.01,
    top: 13.29,
    width: 43.37,
    height: 64.82,
  };

  // Coordenadas de los modulos traseros en porcentaje
  const coinBox = {
    left: 49.5,
    top: 9.5,
    width: 44.0,
    height: 60.5,
    depth: coinDepth,
  };

  const tapasBox = {
    left: 63.0,
    top: 73.0,
    width: 30.5,
    height: 24.0,
    depth: tapasDepth,
  };

  const updateCalloutsVisibility = useCallback(() => {
    if (calloutsRef.current) {
      // Normalizar rotacion en Y al rango [0, 360) para obtener la distancia angular al frente (0 deg)
      const rawY = rotationRef.current.y;
      const normY = ((rawY % 360) + 360) % 360;
      const diffFromFront = normY > 180 ? 360 - normY : normY;
      const absX = Math.abs(rotationRef.current.x);

      // Desvanecer suavemente si el giro en Y se aleja de la cara frontal (entre 32deg y 60deg)
      let opacity = 1;
      if (diffFromFront > 32) {
        opacity = Math.max(0, 1 - (diffFromFront - 32) / 28);
      }
      if (absX > 45) {
        opacity = Math.min(opacity, Math.max(0, 1 - (absX - 45) / 25));
      }

      calloutsRef.current.style.opacity = opacity.toFixed(3);
      calloutsRef.current.style.pointerEvents = opacity > 0.25 ? "auto" : "none";

      // Sutil efecto de paralaje 2D contenido dentro de limites seguros (-12px a 12px)
      const angleOffset = normY > 180 ? normY - 360 : normY;
      const parallaxX = clamp((angleOffset / 45) * 8, -12, 12);
      const parallaxY = clamp((rotationRef.current.x / 45) * 5, -8, 8);
      calloutsRef.current.style.transform = `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0)`;
    }
  }, []);

  const updateModelTransform = useCallback(() => {
    if (modelRef.current) {
      modelRef.current.style.transform = `rotateX(${rotationRef.current.x}deg) rotateY(${rotationRef.current.y}deg)`;
    }
    updateCalloutsVisibility();
  }, [updateCalloutsVisibility]);

  const setModelRef = useCallback((node) => {
    modelRef.current = node;
    if (node) {
      node.style.transform = `rotateX(${rotationRef.current.x}deg) rotateY(${rotationRef.current.y}deg)`;
    }
  }, []);

  const stopInertia = () => {
    if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    inertiaRafRef.current = null;
  };

  const startInertia = () => {
    stopInertia();
    if (modelRef.current) {
      modelRef.current.style.transition = "none";
    }
    const friction = 0.95;
    const minSpeed = 0.01;

    const tick = () => {
      // Si el usuario volvio a interactuar, abortar inercia
      if (isDraggingRef.current) {
        inertiaRafRef.current = null;
        return;
      }

      if (!Number.isFinite(velRef.current.vx) || !Number.isFinite(velRef.current.vy)) {
        inertiaRafRef.current = null;
        return;
      }

      rotationRef.current.y += velRef.current.vx;
      rotationRef.current.x = clamp(rotationRef.current.x - velRef.current.vy, -85, 85);

      updateModelTransform();

      velRef.current.vx *= friction;
      velRef.current.vy *= friction;

      if (Math.abs(velRef.current.vx) < minSpeed && Math.abs(velRef.current.vy) < minSpeed) {
        setRotation({ ...rotationRef.current });
        inertiaRafRef.current = null;
        return;
      }
      inertiaRafRef.current = requestAnimationFrame(tick);
    };
    inertiaRafRef.current = requestAnimationFrame(tick);
  };

  const onPointerDown = (e) => {
    if (zoomedCalloutId) return; // En modo zoom el modelo permanece estatico y centrado
    if (Boolean(e.target.closest('[data-ui="true"]'))) return;

    stopInertia();
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    if (modelRef.current) {
      modelRef.current.style.transition = "none";
    }
    if (calloutsRef.current) {
      calloutsRef.current.style.transition = "none";
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    isDraggingRef.current = true;
    setIsDragging(true);
    lastRef.current = { x: e.clientX, y: e.clientY };
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
    velRef.current = { vx: 0, vy: 0 };
  };

  const onPointerMove = (e) => {
    if (!isDraggingRef.current) return;

    const dx = e.clientX - lastRef.current.x;
    const dy = e.clientY - lastRef.current.y;
    lastRef.current = { x: e.clientX, y: e.clientY };

    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;

    const s = 0.28;
    rotationRef.current.y += dx * s;
    rotationRef.current.x = clamp(rotationRef.current.x - dy * s, -85, 85);

    velRef.current.vx = clamp(velRef.current.vx * 0.7 + dx * s * 0.3, -15, 15);
    velRef.current.vy = clamp(velRef.current.vy * 0.7 + dy * s * 0.3, -15, 15);

    if (!frameRafRef.current) {
      frameRafRef.current = requestAnimationFrame(() => {
        updateModelTransform();
        frameRafRef.current = null;
      });
    }
  };

  const endDrag = (e) => {
    try {
      if (e?.currentTarget && e.pointerId !== undefined) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    setRotation({ ...rotationRef.current });

    // Si fue un clic simple en modo controles sobre la puerta (sin arrastre apreciable), alternar puerta
    if (mode === "controles" && e && dragStartPosRef.current) {
      const dist = Math.hypot(e.clientX - dragStartPosRef.current.x, e.clientY - dragStartPosRef.current.y);
      if (dist < 6 && e.target?.closest?.('[data-door="true"]')) {
        toggleDoor();
      }
    }

    if (Math.abs(velRef.current.vx) > 0.1 || Math.abs(velRef.current.vy) > 0.1) {
      startInertia();
    }
  };

  const toggleDoor = useCallback(() => {
    if (!mode) return;
    setDoorAngle((prev) => {
      const willOpen = prev < 15;
      if (soundEnabled) {
        audioService.playDoorLatch(willOpen);
      }
      return willOpen ? 88 : 0;
    });
  }, [mode, soundEnabled]);

  const stopPouring = useCallback(() => {
    if (pourTimerRef.current) {
      clearInterval(pourTimerRef.current);
      pourTimerRef.current = null;
    }
    setIsPouring(false);
    setPourCountdown(0);
    audioService.stopWaterStream();
  }, []);

  const startPouring = useCallback(() => {
    audioService.stopVoice();
    if (soundEnabled) audioService.startWaterStream();
    setIsPouring(true);
    setPourCountdown(5);

    if (pourTimerRef.current) clearInterval(pourTimerRef.current);

    pourTimerRef.current = setInterval(() => {
      setPourCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(pourTimerRef.current);
          pourTimerRef.current = null;
          setIsPouring(false);
          audioService.stopWaterStream();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [soundEnabled]);

  const togglePouring = useCallback(() => {
    if (isPouring) {
      stopPouring();
    } else {
      startPouring();
    }
  }, [isPouring, startPouring, stopPouring]);

  useEffect(() => {
    return () => {
      if (pourTimerRef.current) clearInterval(pourTimerRef.current);
    };
  }, []);

  const toggleLight = useCallback(() => {
    setUvLight((prev) => {
      const next = !prev;
      if (soundEnabled) audioService.playLightSwitch(next);
      return next;
    });
  }, [soundEnabled]);

  const toggleShelf = useCallback(() => {
    setShelfDown((prev) => {
      const next = !prev;
      if (soundEnabled) audioService.playShelfToggle(next);
      return next;
    });
  }, [soundEnabled]);

  const resetView = (target = { x: -10, y: -12 }, duration = 400, easing = "cubic-bezier(0.25, 1, 0.5, 1)") => {
    stopInertia();
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    rotationRef.current = { ...target };
    setRotation({ ...target });
    if (modelRef.current) {
      modelRef.current.style.transition = `transform ${duration}ms ${easing}`;
      if (calloutsRef.current) {
        calloutsRef.current.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
      }
      updateModelTransform();
      resetTimeoutRef.current = setTimeout(() => {
        if (modelRef.current) {
          modelRef.current.style.transition = "none";
        }
        if (calloutsRef.current) {
          calloutsRef.current.style.transition = "none";
        }
        resetTimeoutRef.current = null;
      }, duration + 30);
    }
  };

  const handleZoomOut = useCallback(() => {
    audioService.stopVoice();
    setZoomedCalloutId(null);
    setActiveCalloutId(null);
    resetView({ x: -10, y: -12 }, 650, "cubic-bezier(0.25, 1, 0.5, 1)");
  }, []);

  const handleCalloutClick = useCallback((id) => {
    if (zoomedCalloutId === id) {
      handleZoomOut();
      return;
    }
    if (id !== "bocina") {
      audioService.stopVoice();
    }
    stopInertia();
    setZoomedCalloutId(id);
    setActiveCalloutId(id);
    if (id === "base") {
      setShelfDown(true);
    }
    const cfg = ZOOM_CONFIG[id];
    if (cfg) {
      resetView({ x: cfg.rotX, y: cfg.rotY }, 750, "cubic-bezier(0.25, 1, 0.5, 1)");
    }
  }, [zoomedCalloutId, handleZoomOut]);

  const handleNavigateCallout = useCallback((direction) => {
    if (!zoomedCalloutId) return;
    const currentIdx = CALLOUTS.findIndex((c) => c.id === zoomedCalloutId);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + direction + CALLOUTS.length) % CALLOUTS.length;
    const nextId = CALLOUTS[nextIdx].id;
    if (nextId !== "bocina") {
      audioService.stopVoice();
    }
    stopInertia();
    setZoomedCalloutId(nextId);
    setActiveCalloutId(nextId);
    if (nextId === "base") {
      setShelfDown(true);
    }
    const cfg = ZOOM_CONFIG[nextId];
    if (cfg) {
      resetView({ x: cfg.rotX, y: cfg.rotY }, 750, "cubic-bezier(0.25, 1, 0.5, 1)");
    }
  }, [zoomedCalloutId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!zoomedCalloutId) return;
      if (e.key === "Escape") {
        handleZoomOut();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNavigateCallout(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleNavigateCallout(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoomedCalloutId, handleZoomOut, handleNavigateCallout]);

  useEffect(() => {
    if (onZoomChange) {
      onZoomChange(Boolean(zoomedCalloutId));
    }
  }, [zoomedCalloutId, onZoomChange]);

  useEffect(() => {
    if (onActiveCalloutChange) {
      onActiveCalloutChange(activeCalloutId || zoomedCalloutId);
    }
  }, [activeCalloutId, zoomedCalloutId, onActiveCalloutChange]);

  const zoomTarget = useMemo(() => {
    if (!zoomedCalloutId || !ZOOM_CONFIG[zoomedCalloutId]) return null;
    const cfg = ZOOM_CONFIG[zoomedCalloutId];
    const tx = ((50 - cfg.pinX) / 100) * totalW;
    const ty = ((50 - cfg.pinY) / 100) * totalH;
    const calloutInfo = CALLOUTS.find((c) => c.id === zoomedCalloutId);
    return {
      id: zoomedCalloutId,
      ...cfg,
      tx,
      ty,
      title: calloutInfo?.title || "Detalle Técnico",
      color: calloutInfo?.color || "#168387",
      colorBg: calloutInfo?.colorBg || "rgba(22, 131, 135, 0.25)",
      colorBorder: calloutInfo?.colorBorder || "#168387",
      colorPing: calloutInfo?.colorPing || "#38bdf8",
      body: calloutInfo?.body || "",
    };
  }, [zoomedCalloutId, totalW, totalH]);

  useEffect(() => {
    updateCalloutsVisibility();
    return () => {
      stopInertia();
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
      if (frameRafRef.current) cancelAnimationFrame(frameRafRef.current);
      audioService.stopVoice();
      audioService.stopWaterStream();
    };
  }, [updateCalloutsVisibility]);

  return (
    <div className="relative flex flex-col items-center justify-start font-montserrat not-italic w-full h-full select-none pt-0 sm:pt-1">
      
      {/* BARRA SUPERIOR: SELECTOR MUTANTE UNIFICADO CON ALTURA CONSTANTE */}
      <div
        data-ui="true"
        className="h-9 mb-5 sm:mb-5 md:mb-6 z-30 w-full flex items-center justify-center shrink-0"
      >
        {mode === "controles" ? (
          /* MODO CONTROLES: La barra se convierte en los controles con boton de regreso */
          <div className="flex items-center justify-center flex-nowrap gap-1 px-2 py-1 sm:px-2.5 sm:py-1 rounded-full bg-white/95 border border-slate-200 shadow-md shadow-slate-900/5 backdrop-blur text-[10px] sm:text-[10.5px] font-semibold text-slate-700 max-w-full">
            {/* Boton de regreso */}
            <button
              type="button"
              onClick={handleBack}
              className="p-1 sm:px-1.5 sm:py-1 flex items-center gap-1 rounded-full text-slate-500 hover:text-[#168387] hover:bg-slate-100 transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="Regresar al selector"
            >
              <ArrowLeft size={13} />
              <span className="hidden sm:inline text-[10.5px]">Volver</span>
            </button>

            <div className="h-3.5 w-px bg-slate-200 shrink-0" />

            {/* Puerta */}
            <button
              type="button"
              onClick={toggleDoor}
              className={`p-1.5 sm:px-2 sm:py-1 flex items-center gap-1 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                doorAngle > 10
                  ? "bg-slate-900 text-white shadow-sm"
                  : "hover:bg-slate-100 text-slate-700"
              }`}
              title={doorAngle > 10 ? "Cerrar puerta" : "Abrir puerta"}
            >
              {doorAngle > 10 ? <DoorOpen size={12} /> : <DoorClosed size={12} />}
              <span className="hidden sm:inline">{doorAngle > 10 ? `Puerta (${Math.round(doorAngle)}°)` : "Puerta"}</span>
            </button>

            {/* Agua */}
            <button
              type="button"
              onClick={togglePouring}
              className={`p-1.5 sm:px-2 sm:py-1 flex items-center gap-1 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isPouring
                  ? "bg-cyan-500 text-slate-950 font-bold shadow-sm animate-pulse"
                  : "hover:bg-slate-100 text-slate-700"
              }`}
              title={isPouring ? `Despachando agua (${pourCountdown}s)` : "Simular despacho de agua (5 segundos)"}
            >
              {pourCountdown > 0 ? (
                <>
                  {/* En movil: se reemplaza el icono por el numero del contador */}
                  <span className="sm:hidden w-3 h-3 flex items-center justify-center text-[10.5px] font-black leading-none font-montserrat not-italic">
                    {pourCountdown}
                  </span>
                  {/* En escritorio: icono animado y texto descriptivo con segundos */}
                  <Droplets size={12} className="hidden sm:inline animate-bounce" />
                  <span className="hidden sm:inline">{`Agua (${pourCountdown}s)`}</span>
                </>
              ) : (
                <>
                  <Droplets size={12} />
                  <span className="hidden sm:inline">Agua</span>
                </>
              )}
            </button>

            {/* Luz */}
            <button
              type="button"
              onClick={toggleLight}
              className={`p-1.5 sm:px-2 sm:py-1 flex items-center gap-1 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                uvLight
                  ? "bg-white text-slate-900 font-bold shadow-[0_0_12px_rgba(255,255,255,0.7)] border border-slate-200"
                  : "hover:bg-slate-100 text-slate-700"
              }`}
              title={uvLight ? "Luz encendida (Clic para apagar)" : "Luz apagada (Clic para encender)"}
            >
              <Lightbulb size={12} className={uvLight ? "text-amber-400 drop-shadow animate-pulse" : "text-slate-500"} />
              <span className="hidden sm:inline">{uvLight ? "Luz ON" : "Luz"}</span>
            </button>

            {/* Base abatible interior */}
            <button
              type="button"
              onClick={toggleShelf}
              className={`p-1.5 sm:px-2 sm:py-1 flex items-center gap-1 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                shelfDown
                  ? "bg-[#168387] text-white shadow-sm"
                  : "hover:bg-slate-100 text-slate-700"
              }`}
              title={shelfDown ? "Base abajo para garrafón chico (Clic para subir)" : "Base subida para garrafón grande (Clic para bajar)"}
            >
              <PanelBottom size={12} className={`transition-transform duration-300 ${shelfDown ? "rotate-0" : "rotate-180"}`} />
              <span className="hidden sm:inline">{shelfDown ? "Base" : "Base ↑"}</span>
            </button>

            {/* Reproducir audio de bienvenida nuevamente */}
            <button
              type="button"
              onClick={replayVoice}
              className={`p-1.5 sm:px-2 sm:py-1 flex items-center gap-1 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isVoicePlaying
                  ? "bg-violet-600 text-white shadow-sm"
                  : "hover:bg-violet-50 text-slate-700"
              }`}
              aria-label="Repetir audio de bienvenida"
              title={isVoicePlaying ? "Reproduciendo mensaje (Clic para repetir)" : "Repetir audio de bienvenida"}
            >
              <AudioLines size={12} className={isVoicePlaying ? "animate-pulse" : "text-violet-600"} />
              <span className="hidden sm:inline">{isVoicePlaying ? "Hablando" : "Voz"}</span>
            </button>
          </div>
        ) : mode === "detalles" ? (
          /* MODO DETALLES: La barra se convierte en la barra de detalles con boton de regreso */
          <div className="flex items-center justify-center flex-nowrap gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1 rounded-full bg-white/95 border border-slate-200 shadow-md shadow-slate-900/5 backdrop-blur text-[10px] sm:text-[11px] font-semibold text-slate-700 max-w-full">
            {/* Boton de regreso */}
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-1 px-2 py-1 rounded-full text-slate-500 hover:text-[#168387] hover:bg-slate-100 transition-all cursor-pointer whitespace-nowrap"
              title={zoomedCalloutId ? "Alejar vista de detalle" : "Regresar al selector"}
            >
              <ArrowLeft size={13} />
              <span className="text-[10px] sm:text-[11px]">{zoomedCalloutId ? "Alejar" : "Volver"}</span>
            </button>

            <div className="h-3.5 w-px bg-slate-200" />

            {/* Alternar visibilidad de especificaciones o alejar vista */}
            {zoomedCalloutId ? (
              <button
                type="button"
                onClick={handleZoomOut}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[#168387] hover:bg-cyan-50 transition-all cursor-pointer whitespace-nowrap"
                title="Alejar vista y volver al modo 360°"
              >
                <ZoomOut size={12} />
                <span>Vista 360°</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={toggleCallouts}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-slate-700 hover:text-[#168387] hover:bg-slate-100 transition-all cursor-pointer whitespace-nowrap"
                title={showCallouts ? "Ocultar especificaciones" : "Ver especificaciones"}
              >
                <Eye size={12} className={showCallouts ? "text-[#168387]" : "text-slate-400"} />
                <span>{showCallouts ? "Ocultar detalles" : "Ver detalles"}</span>
              </button>
            )}
          </div>
        ) : (
          /* MODO NEUTRAL: Switch selector con ninguna opcion preseleccionada */
          <div className="inline-flex items-center p-0.5 rounded-full bg-slate-100/90 border border-slate-200/90 shadow-xs backdrop-blur text-[10.5px] sm:text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => handleModeChange("controles")}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-slate-700 hover:text-[#168387] hover:bg-white/90 transition-all cursor-pointer whitespace-nowrap"
            >
              <Sliders size={12} className="text-[#168387]" />
              <span>Controles</span>
            </button>
            <div className="h-3.5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={() => handleModeChange("detalles")}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-slate-700 hover:text-[#168387] hover:bg-white/90 transition-all cursor-pointer whitespace-nowrap"
            >
              <Info size={12} className="text-[#168387]" />
              <span>Detalles</span>
            </button>
          </div>
        )}
      </div>

      <div className="relative mx-auto w-full flex items-center justify-center shrink-0">
        {/* Botones de carrusel < > para cambiar directamente entre puntos en Zoom Focal */}
        {mode === "detalles" && zoomedCalloutId && (() => {
          const currentIdx = CALLOUTS.findIndex((c) => c.id === zoomedCalloutId);
          const prevItem = CALLOUTS[(currentIdx - 1 + CALLOUTS.length) % CALLOUTS.length];
          const nextItem = CALLOUTS[(currentIdx + 1) % CALLOUTS.length];
          return (
            <>
              <button
                type="button"
                data-ui="true"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigateCallout(-1);
                }}
                aria-label={`Anterior: ${prevItem.fullTitle || prevItem.title}`}
                title={`Anterior: ${prevItem.fullTitle || prevItem.title}`}
                className="absolute left-0.5 sm:left-2 top-1/2 -translate-y-1/2 z-[65] w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white border border-slate-200/90 shadow-lg shadow-slate-900/10 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-[#168387] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft size={16} className="sm:w-[18px] sm:h-[18px]" />
              </button>
              <button
                type="button"
                data-ui="true"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigateCallout(1);
                }}
                aria-label={`Siguiente: ${nextItem.fullTitle || nextItem.title}`}
                title={`Siguiente: ${nextItem.fullTitle || nextItem.title}`}
                className="absolute right-0.5 sm:right-2 top-1/2 -translate-y-1/2 z-[65] w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white border border-slate-200/90 shadow-lg shadow-slate-900/10 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-[#168387] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight size={16} className="sm:w-[18px] sm:h-[18px]" />
              </button>
            </>
          );
        })()}

        <div
          className="relative mx-auto select-none touch-none before:absolute before:-inset-6 sm:before:-inset-10 before:content-[''] before:z-0"
          style={{
            width: totalW,
            height: totalH,
            perspective: `${Math.round(2500 * RES_FACTOR)}px`,
            touchAction: "none",
            cursor: zoomedCalloutId ? "default" : isDragging ? "grabbing" : "grab",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        >
          {/* Sombra suave y realista en el suelo */}
          <div
            className={`absolute left-1/2 -bottom-2.5 sm:-bottom-3.5 w-[150px] sm:w-[210px] h-[14px] sm:h-[18px] -translate-x-1/2 rounded-full bg-slate-900/30 blur-md sm:blur-lg pointer-events-none transition-opacity duration-300 ${
              zoomedCalloutId ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* CONTENEDOR DE ZOOM FOCAL CON SUPER-MUESTREO DE ALTA DEFINICION */}
          <div
            className="absolute"
            style={{
              width: renderW,
              height: renderH,
              left: "50%",
              top: "50%",
              marginLeft: -renderW / 2,
              marginTop: -renderH / 2,
              transformStyle: "preserve-3d",
              transformOrigin: "center center",
              transform: zoomTarget
                ? `scale(${((1 / RES_FACTOR) * zoomTarget.scale).toFixed(4)}) translate3d(${Math.round(zoomTarget.tx * RES_FACTOR)}px, ${Math.round(zoomTarget.ty * RES_FACTOR)}px, 0px)`
                : `scale(${(1 / RES_FACTOR).toFixed(4)}) translate3d(0px, 0px, 0px)`,
              transition: zoomTarget
                ? "transform 750ms cubic-bezier(0.25, 1, 0.5, 1)"
                : "transform 650ms cubic-bezier(0.25, 1, 0.5, 1)",
            }}
          >
            <div
              className="relative w-full h-full"
              style={{
                transformStyle: "preserve-3d",
              }}
              ref={setModelRef}
            >
              {/* 1. GABINETE Y PANEL FRONTAL UNIFICADO (Frente en Z=0 soldado con los 4 costados) */}
              <div className="absolute w-full h-full" style={{ transformStyle: "preserve-3d" }}>
                
                {/* Caratula frontal continua en Z = 0 (Renderizado nativo de maxima fidelidad) */}
                <div
                  className="absolute w-full h-full z-20 pointer-events-none select-none"
                  style={{
                    transform: "translateZ(0.2px)",
                  }}
                >
                  <img
                    src="/img/vending/frontalV-1.webp"
                    alt="Carátula Frontal Vending Darmax"
                    loading="eager"
                    fetchpriority="high"
                    decoding="sync"
                    width="1123"
                    height="1174"
                    className="w-full h-full object-fill pointer-events-none select-none"
                    style={{
                      backfaceVisibility: "visible",
                      WebkitBackfaceVisibility: "visible",
                    }}
                  />
                </div>

                {/* Balizas 3D en caratula frontal durante modo detalles */}
                {mode === "detalles" && showCallouts && (
                  <div
                    className="absolute inset-0 z-20 pointer-events-none"
                    style={{ transform: "translateZ(2.5px)", backfaceVisibility: "hidden" }}
                  >
                    {[
                      { id: "agua", left: "27%", top: "45%" },
                      { id: "base", left: "27%", top: "68.5%" },
                      { id: "monedas", left: "57.5%", top: "22%" },
                      { id: "bocina", left: "83.2%", top: "19.2%" },
                      { id: "pantalla", left: "81.5%", top: "40%" },
                      { id: "tapas", left: "80.5%", top: "91%" },
                    ].map((pin) => {
                      const c = CALLOUTS.find((item) => item.id === pin.id);
                      const isSelected = activeCalloutId === pin.id || zoomedCalloutId === pin.id;
                      const isAnySelected = Boolean(activeCalloutId) || Boolean(zoomedCalloutId);
                      const shouldHidePin = isAnySelected && !isSelected;
                      const pinColor = isSelected ? c.color : "#168387";
                      const pingColor = isSelected ? c.colorPing : "#168387";

                      return (
                        <div
                          key={pin.id}
                          data-ui="true"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCalloutClick(pin.id);
                          }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto cursor-pointer transition-[opacity,transform] duration-300 ease-out hover:scale-125 z-30 ${
                            shouldHidePin ? "opacity-0 scale-75 pointer-events-none" : "opacity-100 scale-100"
                          }`}
                          style={{ left: pin.left, top: pin.top }}
                          title={c ? c.title : pin.id}
                        >
                          <span className={`relative flex transition-all duration-300 ${isSelected ? "h-3.5 w-3.5 sm:h-4 sm:w-4" : "h-2.5 w-2.5 sm:h-3 sm:w-3"}`}>
                            <span
                              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                              style={{ backgroundColor: pingColor }}
                            />
                            <span
                              className="relative inline-flex rounded-full h-full w-full border-2 border-white shadow-md transition-colors duration-300"
                              style={{ backgroundColor: pinColor }}
                            />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

              {/* CABINA DE AGUA UNIFICADA 3D (Caja única continua sin cajas dobles ni divisiones) */}
              <WaterCabinBox
                x={hole.left}
                y={hole.top}
                w={hole.width}
                h={hole.height}
                depth={waterDepth}
                sc={sc * RES_FACTOR}
                holeHeightPx={holeHeightPx}
                isPouring={isPouring}
                uvLight={uvLight}
                shelfDown={shelfDown}
                onToggleLight={toggleLight}
                onToggleShelf={toggleShelf}
                makeTexOverlay={makeTexOverlay}
              />

              {/* 4 COSTADOS DEL CHASIS (Parten exactamente de Z=0 hacia Z=-chassisDepth sin lineas oscuras exteriores) */}
              {/* Costado Izquierdo */}
              <div
                className="absolute h-full left-0 top-0 origin-left overflow-hidden"
                style={{
                  width: `${chassisDepth}px`,
                  transform: "rotateY(90deg)",
                  background: STEEL_FINISH.left,
                  boxShadow: "inset 0 0 8px rgba(0,0,0,0.18)",
                  backfaceVisibility: "visible",
                  WebkitBackfaceVisibility: "visible",
                }}
              >
                <div style={makeTexOverlay()} />
              </div>

              {/* Costado Derecho */}
              <div
                className="absolute h-full right-0 top-0 origin-right overflow-hidden"
                style={{
                  width: `${chassisDepth}px`,
                  transform: "rotateY(-90deg)",
                  background: STEEL_FINISH.right,
                  boxShadow: "inset 0 0 8px rgba(0,0,0,0.18)",
                  backfaceVisibility: "visible",
                  WebkitBackfaceVisibility: "visible",
                }}
              >
                <div style={makeTexOverlay()} />
              </div>

              {/* Costado Superior (Techo) */}
              <div
                className="absolute w-full left-0 top-0 origin-top overflow-hidden"
                style={{
                  height: `${chassisDepth}px`,
                  transform: "rotateX(-90deg)",
                  background: STEEL_FINISH.top,
                  boxShadow: "inset 0 1px 2px rgba(255,255,255,0.16), inset 0 0 6px rgba(0,0,0,0.1)",
                  backfaceVisibility: "visible",
                  WebkitBackfaceVisibility: "visible",
                }}
              >
                <div style={makeTexOverlay()} />
              </div>

              {/* Costado Inferior (Piso) */}
              <div
                className="absolute w-full left-0 bottom-0 origin-bottom overflow-hidden"
                style={{
                  height: `${chassisDepth}px`,
                  transform: "rotateX(90deg)",
                  background: STEEL_FINISH.bottom,
                  boxShadow: "inset 0 -2px 5px rgba(0,0,0,0.35)",
                  backfaceVisibility: "visible",
                  WebkitBackfaceVisibility: "visible",
                }}
              >
                <div style={makeTexOverlay()} />
              </div>
            </div>

            {/* 3. PUERTA ABATIBLE SÓLIDA (Volumen 3D dentro del modelo) */}
            <div
              className="absolute z-30 transition-transform duration-500 ease-out"
              data-door="true"
              style={{
                left: `${door.left}%`,
                top: `${door.top}%`,
                width: `${door.width}%`,
                height: `${door.height}%`,
                transformStyle: "preserve-3d",
                transformOrigin: "left center", // Las bisagras coinciden exactamente con door.left (4.01%)
                transform: `translateZ(1px) rotateY(-${doorAngle}deg)`,
                cursor: zoomedCalloutId ? "default" : isDragging ? "grabbing" : "grab",
              }}
              title={
                mode === "controles"
                  ? doorAngle > 10
                    ? "Haz clic para cerrar la puerta (o arrastra para rotar)"
                    : "Haz clic para abrir la puerta (o arrastra para rotar)"
                  : undefined
              }
            >
              {/* Cara Frontal de la Puerta (Exterior a ras del marco frontal) */}
              <div
                className="absolute inset-0"
                style={{
                  transformStyle: "preserve-3d",
                  transform: "translateZ(0px)",
                }}
              >
                <img
                  src={uvLight ? "/img/vending/doorV-1-l.webp" : "/img/vending/doorV-1.webp"}
                  alt="Puerta Dispensador Darmax"
                  loading="eager"
                  fetchpriority="high"
                  decoding="sync"
                  width="736"
                  height="1129"
                  className="w-full h-full object-fill pointer-events-none select-none drop-shadow-md"
                  style={{
                    backfaceVisibility: "visible",
                    WebkitBackfaceVisibility: "visible",
                  }}
                />
              </div>

              {/* Cara Posterior de la Puerta (Interior hacia la cabina) */}
              <div
                className="absolute inset-0 rounded overflow-hidden pointer-events-none"
                style={{
                  transform: `rotateY(180deg) translateZ(${doorThickness}px)`,
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              >
                <img
                  src="/img/vending/doorback-1.webp"
                  alt="Puerta Dispensador Darmax Posterior"
                  loading="lazy"
                  decoding="async"
                  width="640"
                  height="990"
                  className="h-full object-fill pointer-events-none select-none drop-shadow-md"
                  style={{
                    width: "107.5%",
                    maxWidth: "none",
                    marginLeft: "-7.0%",
                  }}
                />
              </div>

              {/* Canto Derecho (perfil de apertura cerrado hacia el interior) */}
              <div
                className="absolute top-0 right-0 h-full pointer-events-none"
                style={{
                  width: `${doorThickness}px`,
                  transformOrigin: "right center",
                  transform: "rotateY(-90deg)",
                  background: "linear-gradient(to right, #8f8e91, #a6a6a8 50%, #969598)",
                  boxShadow: "inset 0 0 3px rgba(0,0,0,0.28)",
                }}
              >
                {/* Pestillo metalico de la cerradura */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-slate-200 to-slate-400 rounded-[1px] border border-slate-700 shadow-xs"
                  style={{
                    width: `${Math.max(2, Math.round(doorThickness * 0.45))}px`,
                    height: "22px",
                  }}
                />
              </div>

              {/* Canto Izquierdo (perfil de bisagras cerrado hacia el interior) */}
              <div
                className="absolute top-0 left-0 h-full pointer-events-none"
                style={{
                  width: `${doorThickness}px`,
                  transformOrigin: "left center",
                  transform: "rotateY(90deg)",
                  background: "linear-gradient(to right, #334155, #64748b, #94a3b8)",
                  boxShadow: "inset 0 0 3px rgba(0,0,0,0.4)",
                }}
              />

              {/* Canto Superior (al ras hacia el interior) */}
              <div
                className="absolute top-0 left-0 w-full pointer-events-none"
                style={{
                  height: `${doorThickness}px`,
                  transformOrigin: "top center",
                  transform: "rotateX(-90deg)",
                  background: "linear-gradient(to bottom, #94a3b8, #cbd5e1, #64748b)",
                  boxShadow: "inset 0 0 2px rgba(0,0,0,0.3)",
                }}
              />

              {/* Canto Inferior (al ras hacia el interior) */}
              <div
                className="absolute bottom-0 left-0 w-full pointer-events-none"
                style={{
                  height: `${doorThickness}px`,
                  transformOrigin: "bottom center",
                  transform: "rotateX(90deg)",
                  background: "linear-gradient(to top, #334155, #475569, #64748b)",
                  boxShadow: "inset 0 0 3px rgba(0,0,0,0.4)",
                }}
              />
            </div>

            {/* 4. ESTRUCTURA TRASERA SÓLIDA */}
            <div
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{
                transformStyle: "preserve-3d",
                transform: `translateZ(-${chassisDepth}px)`,
              }}
            >
              {/* Placa base del gabinete principal con hueco para la cabina de agua */}
              <div
                className="w-full h-full"
                style={{
                  background: STEEL_FINISH.back,
                  transform: "translateZ(-0.5px)",
                  backfaceVisibility: "visible",
                  WebkitBackfaceVisibility: "visible",
                  clipPath: `polygon(
                    0% 0%, 
                    100% 0%, 
                    100% 100%, 
                    0% 100%, 
                    0% 0%, 
                    ${hole.left}% ${hole.top}%, 
                    ${hole.left}% ${hole.top + hole.height}%, 
                    ${hole.left + hole.width}% ${hole.top + hole.height}%, 
                    ${hole.left + hole.width}% ${hole.top}%, 
                    ${hole.left}% ${hole.top}%
                  )`,
                }}
              >
                <div style={makeTexOverlay()} />
              </div>


              {/* BLOQUE TRASERO 2: CAJA ELECTRÓNICA / CPU MONEDERO */}
              <RearSolidBox
                title="CAJA ELECTRÓNICA / CPU"
                x={coinBox.left}
                y={coinBox.top}
                w={coinBox.width}
                h={coinBox.height}
                depth={coinBox.depth}
                theme="amber"
                makeTexOverlay={makeTexOverlay}
              />

              {/* BLOQUE TRASERO 3: DISPENSADOR DE TAPAS */}
              <RearSolidBox
                title="DISPENSADOR TAPAS"
                x={tapasBox.left}
                y={tapasBox.top}
                w={tapasBox.width}
                h={tapasBox.height}
                depth={tapasBox.depth}
                theme="emerald"
                makeTexOverlay={makeTexOverlay}
              />
            </div>
          </div>
          </div>

          {/* CALLOUTS (Tarjetas informativas que flotan a traves del modelo reactivas al giro 3D) */}
          {mode === "detalles" && showCallouts && (
            <div
              ref={calloutsRef}
              className="absolute inset-0 pointer-events-none z-40 transition-opacity duration-300"
              style={{ willChange: "opacity, transform" }}
            >
              {CALLOUTS.map((c) => {
                const isSelected = activeCalloutId === c.id || zoomedCalloutId === c.id;
                const isZoomed = zoomedCalloutId === c.id;
                const isAnySelected = Boolean(activeCalloutId) || Boolean(zoomedCalloutId);
                const shouldHide = isAnySelected && !isSelected;
                const sideMob = c.sideMobile || c.side;
                const mobY = c.mobileY || c.bubble.y;

                return (
                  <div
                    key={c.id}
                    data-ui="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCalloutClick(c.id);
                    }}
                    className={`absolute cursor-pointer transition-[opacity,transform,left,top,bottom] duration-500 ease-out ${
                      isZoomed ? "z-[60]" : "z-[45]"
                    } ${
                      shouldHide
                        ? "opacity-0 scale-75 pointer-events-none"
                        : "opacity-100 scale-100 pointer-events-auto"
                    }`}
                    style={
                      isZoomed
                        ? {
                            left: "50%",
                            top: "auto",
                            bottom: isMobile ? "-45px" : "-55px",
                            transform: "translate(-50%, 0)",
                          }
                        : {
                            left: isMobile
                              ? (sideMob === "left" ? "0%" : "100%")
                              : `${c.bubble.x}%`,
                            top: isMobile ? `${mobY}%` : `${c.bubble.y}%`,
                            bottom: "auto",
                            transform: isMobile
                              ? (sideMob === "left" ? "translate(-65%, -50%)" : "translate(-35%, -50%)")
                              : (c.side === "left" ? "translate(-98%, -50%)" : "translate(-2%, -50%)"),
                          }
                    }
                  >
                    <div
                      className={`rounded-2xl border transition-all duration-300 font-montserrat not-italic ${
                        isZoomed
                          ? "w-[265px] min-[380px]:w-[290px] sm:w-[340px] px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-2xl"
                          : "w-[86px] min-[380px]:w-[94px] sm:w-[148px] px-2 py-1.5 sm:px-3 sm:py-2.5 shadow-lg hover:scale-105"
                      }`}
                      style={{
                        background: isZoomed
                          ? "linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(248, 250, 252, 0.92) 100%)"
                          : "linear-gradient(145deg, rgba(255, 255, 255, 0.93) 0%, rgba(241, 245, 249, 0.88) 100%)",
                        backdropFilter: "blur(16px) saturate(190%)",
                        WebkitBackdropFilter: "blur(16px) saturate(190%)",
                        borderColor: isSelected ? c.colorBorder : "rgba(255, 255, 255, 0.85)",
                        boxShadow: isSelected
                          ? `0 12px 30px -4px ${c.colorBg}, 0 0 0 1.5px ${c.colorBorder}, inset 0 1px 1.5px rgba(255, 255, 255, 1)`
                          : "0 8px 24px -4px rgba(15, 23, 42, 0.12), 0 2px 6px -1px rgba(15, 23, 42, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 0.95)",
                      }}
                    >
                      <div
                        className={`font-bold leading-tight font-montserrat not-italic transition-colors duration-300 ${
                          isZoomed
                            ? "text-[10.5px] min-[380px]:text-[11.5px] sm:text-[13px]"
                            : "text-[8px] min-[380px]:text-[8.5px] sm:text-[10.5px] sm:whitespace-nowrap"
                        }`}
                        style={{ color: isSelected ? c.color : "#0f172a" }}
                      >
                        {isMobile && !isZoomed && (c.id === "monedas" || c.id === "bocina") ? c.title : (c.fullTitle || c.title)}
                      </div>
                      <div
                        className={`text-slate-700 font-medium font-montserrat not-italic mt-0.5 sm:mt-1 ${
                          isZoomed
                            ? "text-[8.5px] min-[380px]:text-[9.5px] sm:text-[10.5px] leading-snug"
                            : "text-[7px] min-[380px]:text-[7.5px] sm:text-[9.5px] leading-tight sm:leading-snug"
                        }`}
                      >
                        {isZoomed ? (ZOOM_CONFIG[c.id]?.subtitle || c.body) : (isMobile ? c.bodyMobile : c.body)}
                      </div>
                      {isZoomed && c.id === "bocina" && (
                        <div className="mt-2">
                          <button
                            type="button"
                            data-ui="true"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isVoicePlaying) {
                                audioService.stopVoice();
                              } else {
                                replayVoice();
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-semibold transition-all cursor-pointer ${
                              isVoicePlaying
                                ? "bg-violet-600 text-white shadow-sm"
                                : "bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100"
                            }`}
                          >
                            <AudioLines size={11} className={isVoicePlaying ? "animate-pulse" : ""} />
                            <span>{isVoicePlaying ? "Detener audio" : "Escuchar audio"}</span>
                          </button>
                        </div>
                      )}
                      {isZoomed ? (
                        <div className="flex mt-2 pt-1.5 border-t border-slate-200/70 items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            {CALLOUTS.map((item) => {
                              const activeDot = item.id === zoomedCalloutId;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  data-ui="true"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!activeDot) handleCalloutClick(item.id);
                                  }}
                                  aria-label={item.fullTitle || item.title}
                                  title={item.fullTitle || item.title}
                                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                    activeDot ? "w-5" : "w-1.5 bg-slate-300 hover:bg-slate-400"
                                  }`}
                                  style={activeDot ? { backgroundColor: item.color } : undefined}
                                />
                              );
                            })}
                          </div>
                          <span className="text-[8.5px] sm:text-[9.5px] font-semibold text-slate-400 tabular-nums">
                            {CALLOUTS.findIndex((item) => item.id === c.id) + 1} / {CALLOUTS.length}
                          </span>
                        </div>
                      ) : (
                        <div className="hidden sm:flex mt-1.5 pt-1 border-t border-slate-200/60 items-center justify-between text-[7.5px] sm:text-[8.5px] font-semibold text-slate-700">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                            <span>Toca para zoom</span>
                          </span>
                          <ZoomIn size={10} className="shrink-0 text-[#168387]" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Componente para Cubos y Cajas Sólidas con Iluminación Direccional (Volumétrico)
function RearSolidBox({ title, x, y, w, h, depth, theme, makeTexOverlay }) {
  const faceBase = "absolute overflow-hidden";

  return (
    <div
      className="absolute"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        height: `${h}%`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* 1. CARA TRASERA */}
      <div
        className={`${faceBase} inset-0 border flex flex-col items-center justify-center p-2 text-center`}
        style={{
          transform: `translateZ(-${depth}px) rotateY(180deg)`,
          background: STEEL_FINISH.back,
          borderColor: STEEL_FINISH.border,
          boxShadow: "inset 1px 1px 4px rgba(255, 255, 255, 0.12), inset 0 0 12px rgba(0, 0, 0, 0.12)",
          backfaceVisibility: "visible",
          WebkitBackfaceVisibility: "visible",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 2. CARA LATERAL IZQUIERDA */}
      <div
        className={`${faceBase} h-full left-0 top-0 origin-left`}
        style={{
          width: `${depth}px`,
          transform: "rotateY(90deg)",
          background: STEEL_FINISH.left,
          boxShadow: "inset 1px 0 3px rgba(255, 255, 255, 0.12), inset 0 0 8px rgba(0, 0, 0, 0.16)",
          borderLeft: `1px solid ${STEEL_FINISH.border}`,
          backfaceVisibility: "visible",
          WebkitBackfaceVisibility: "visible",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 3. CARA LATERAL DERECHA */}
      <div
        className={`${faceBase} h-full right-0 top-0 origin-right`}
        style={{
          width: `${depth}px`,
          transform: "rotateY(-90deg)",
          background: STEEL_FINISH.right,
          boxShadow: "inset -1px 0 3px rgba(255, 255, 255, 0.1), inset 0 0 8px rgba(0, 0, 0, 0.18)",
          borderRight: `1px solid ${STEEL_FINISH.border}`,
          backfaceVisibility: "visible",
          WebkitBackfaceVisibility: "visible",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 4. CARA SUPERIOR (TECHO) */}
      <div
        className={`${faceBase} w-full left-0 top-0 origin-top`}
        style={{
          height: `${depth}px`,
          transform: "rotateX(-90deg)",
          background: STEEL_FINISH.top,
          boxShadow: "inset 0 1px 3px rgba(255, 255, 255, 0.16), inset 0 0 6px rgba(0, 0, 0, 0.1)",
          borderTop: `1px solid ${STEEL_FINISH.border}`,
          backfaceVisibility: "visible",
          WebkitBackfaceVisibility: "visible",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 5. CARA INFERIOR (PISO) */}
      <div
        className={`${faceBase} w-full left-0 bottom-0 origin-bottom`}
        style={{
          height: `${depth}px`,
          transform: "rotateX(90deg)",
          background: STEEL_FINISH.bottom,
          boxShadow: "inset 0 0 10px rgba(0, 0, 0, 0.3)",
          borderBottom: "1px solid rgba(70, 70, 74, 0.55)",
          backfaceVisibility: "visible",
          WebkitBackfaceVisibility: "visible",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>
    </div>
  );
}

// Componente para la Cabina de Agua 3D Unificada (Caja solida continua con interior iluminado, desague, boquilla, base abatible y chorro de agua)
function WaterCabinBox({ x, y, w, h, depth, sc = 3.5, holeHeightPx, isPouring, uvLight, shelfDown = true, onToggleLight, onToggleShelf, makeTexOverlay }) {
  const faceBase = "absolute overflow-hidden";

  // Radio proporcional para el orificio de entrada de agua y desague central
  const holeRadius = Math.round(1.7 * sc);
  const ringSize = Math.max(20, Math.round(holeRadius * 2 + 10));

  // Parametros de la base / semi-caja abatible interior (para garrafon chico, con hueco central para boquilla)
  const shelfBackGap = Math.round(depth * 0.06);
  const shelfDepth = Math.round(depth * 0.88);
  const shelfLipDepth = Math.max(8, Math.round(2.4 * sc));
  const shelfHoleRadius = Math.round(4.6 * sc);
  const shelfHoleRingSize = Math.round(shelfHoleRadius * 2 + Math.max(8, sc * 0.9));

  // Parametros de la boquilla cilindrica de tuberia PVC blanca
  const pvcRadius = Math.max(4, Math.round(holeRadius * 0.85));
  const innerLength = Math.round(5.5 * sc);
  const outerLength = Math.round(2.5 * sc);
  const totalLength = innerLength + outerLength;
  const facetWidth = Math.ceil(pvcRadius * 0.88);

  // Parametros del cilindro 3D de agua cristalina azul con tonos transparentes degradados
  const waterRadius = Math.max(3, Math.round(pvcRadius * 0.72));
  const waterFacetWidth = Math.ceil(waterRadius * 0.9);
  const waterStreamLength = (holeHeightPx || Math.round(54 * sc)) - innerLength;

  const PVC_FACETS = [
    { angle: 0, bg: uvLight ? "linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)" : "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)" },
    { angle: 45, bg: uvLight ? "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)" : "linear-gradient(180deg, #f1f5f9 0%, #cbd5e1 50%, #94a3b8 100%)" },
    { angle: 90, bg: uvLight ? "linear-gradient(180deg, #e2e8f0 0%, #cbd5e1 50%, #94a3b8 100%)" : "linear-gradient(180deg, #cbd5e1 0%, #94a3b8 50%, #64748b 100%)" },
    { angle: 135, bg: uvLight ? "linear-gradient(180deg, #cbd5e1 0%, #94a3b8 50%, #64748b 100%)" : "linear-gradient(180deg, #94a3b8 0%, #64748b 50%, #475569 100%)" },
    { angle: 180, bg: uvLight ? "linear-gradient(180deg, #94a3b8 0%, #64748b 50%, #475569 100%)" : "linear-gradient(180deg, #64748b 0%, #475569 50%, #334155 100%)" },
    { angle: 225, bg: uvLight ? "linear-gradient(180deg, #cbd5e1 0%, #94a3b8 50%, #64748b 100%)" : "linear-gradient(180deg, #94a3b8 0%, #64748b 50%, #475569 100%)" },
    { angle: 270, bg: uvLight ? "linear-gradient(180deg, #e2e8f0 0%, #cbd5e1 50%, #94a3b8 100%)" : "linear-gradient(180deg, #cbd5e1 0%, #94a3b8 50%, #64748b 100%)" },
    { angle: 315, bg: uvLight ? "linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)" : "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)" },
  ];

  const WATER_FACETS = [
    { angle: 0, bg: "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(186, 230, 253, 0.7) 15%, rgba(56, 189, 248, 0.5) 45%, rgba(14, 165, 233, 0.4) 75%, rgba(56, 189, 248, 0.6) 100%)" },
    { angle: 45, bg: "linear-gradient(180deg, rgba(224, 242, 254, 0.7) 0%, rgba(56, 189, 248, 0.55) 25%, rgba(14, 165, 233, 0.45) 60%, rgba(2, 132, 199, 0.35) 100%)" },
    { angle: 90, bg: "linear-gradient(180deg, rgba(56, 189, 248, 0.65) 0%, rgba(14, 165, 233, 0.55) 30%, rgba(2, 132, 199, 0.45) 70%, rgba(14, 165, 233, 0.5) 100%)" },
    { angle: 135, bg: "linear-gradient(180deg, rgba(14, 165, 233, 0.45) 0%, rgba(3, 105, 161, 0.35) 40%, rgba(7, 89, 133, 0.25) 80%, rgba(14, 165, 233, 0.35) 100%)" },
    { angle: 180, bg: "linear-gradient(180deg, rgba(14, 165, 233, 0.4) 0%, rgba(3, 105, 161, 0.3) 50%, rgba(7, 89, 133, 0.2) 100%)" },
    { angle: 225, bg: "linear-gradient(180deg, rgba(14, 165, 233, 0.45) 0%, rgba(3, 105, 161, 0.35) 40%, rgba(7, 89, 133, 0.25) 80%, rgba(14, 165, 233, 0.35) 100%)" },
    { angle: 270, bg: "linear-gradient(180deg, rgba(56, 189, 248, 0.65) 0%, rgba(14, 165, 233, 0.55) 30%, rgba(2, 132, 199, 0.45) 70%, rgba(14, 165, 233, 0.5) 100%)" },
    { angle: 315, bg: "linear-gradient(180deg, rgba(224, 242, 254, 0.7) 0%, rgba(56, 189, 248, 0.55) 25%, rgba(14, 165, 233, 0.45) 60%, rgba(2, 132, 199, 0.35) 100%)" },
  ];

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        height: `${h}%`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* 1. CARA TRASERA EXTERIOR (Acero satinado mate industrial) */}
      <div
        className={`${faceBase} inset-0 border flex flex-col items-center justify-center p-2 text-center`}
        style={{
          transform: `translateZ(-${depth}px) rotateY(180deg)`,
          background: STEEL_FINISH.back,
          borderColor: STEEL_FINISH.border,
          boxShadow: "inset 1px 1px 4px rgba(255, 255, 255, 0.12), inset 0 0 12px rgba(0, 0, 0, 0.12)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 2. CARA LATERAL IZQUIERDA EXTERIOR */}
      <div
        className={`${faceBase} h-full left-0 top-0 origin-left pointer-events-none`}
        style={{
          width: `${depth}px`,
          transform: "rotateY(90deg) rotateX(180deg)",
          background: STEEL_FINISH.left,
          boxShadow: "inset 1px 0 3px rgba(255, 255, 255, 0.12), inset 0 0 8px rgba(0, 0, 0, 0.16)",
          borderLeft: `1px solid ${STEEL_FINISH.border}`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 3. PARED INTERIOR IZQUIERDA (Iluminacion reactiva) */}
      <div
        className="absolute h-full left-0 top-0 origin-left transition-all duration-500 pointer-events-none overflow-hidden"
        style={{
          width: `${depth}px`,
          transform: "rotateY(90deg)",
          background: uvLight
            ? "radial-gradient(ellipse 80% 70% at 95% 15%, rgba(255, 255, 255, 0.22) 0%, transparent 75%), linear-gradient(90deg, #333d4b 0%, #475569 40%, #5c6b7e 85%, #3d4a59 100%)"
            : "linear-gradient(90deg, #1e242c 0%, #28313c 40%, #333d4b 85%, #222932 100%)",
          boxShadow: uvLight ? "inset 0 0 15px rgba(255,255,255,0.12), inset 0 0 12px rgba(0,0,0,0.3)" : "inset 0 0 15px rgba(0,0,0,0.6)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 4. CARA LATERAL DERECHA EXTERIOR */}
      <div
        className={`${faceBase} h-full right-0 top-0 origin-right pointer-events-none`}
        style={{
          width: `${depth}px`,
          transform: "rotateY(-90deg) rotateX(180deg)",
          background: STEEL_FINISH.right,
          boxShadow: "inset -1px 0 3px rgba(255, 255, 255, 0.1), inset 0 0 8px rgba(0, 0, 0, 0.18)",
          borderRight: `1px solid ${STEEL_FINISH.border}`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 5. PARED INTERIOR DERECHA (Iluminacion reactiva) */}
      <div
        className="absolute h-full right-0 top-0 origin-right transition-all duration-500 pointer-events-none overflow-hidden"
        style={{
          width: `${depth}px`,
          transform: "rotateY(-90deg)",
          background: uvLight
            ? "radial-gradient(ellipse 80% 70% at 5% 15%, rgba(255, 255, 255, 0.22) 0%, transparent 75%), linear-gradient(90deg, #3d4a59 0%, #5c6b7e 15%, #475569 60%, #333d4b 100%)"
            : "linear-gradient(90deg, #222932 0%, #333d4b 15%, #28313c 60%, #1e242c 100%)",
          boxShadow: uvLight ? "inset 0 0 15px rgba(255,255,255,0.12), inset 0 0 12px rgba(0,0,0,0.3)" : "inset 0 0 15px rgba(0,0,0,0.6)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />
      </div>

      {/* 6. CARA SUPERIOR EXTERIOR (TECHO) */}
      <div
        className={`${faceBase} w-full left-0 top-0 origin-top`}
        style={{
          height: `${depth}px`,
          transform: "rotateX(-90deg) rotateY(180deg)",
          background: STEEL_FINISH.top,
          boxShadow: "inset 0 1px 3px rgba(255, 255, 255, 0.16), inset 0 0 6px rgba(0, 0, 0, 0.1)",
          borderTop: `1px solid ${STEEL_FINISH.border}`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />

        {/* Brida exterior de entrada de agua con remaches metalicos */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
          style={{ width: `${holeRadius * 4.4}px`, height: `${holeRadius * 4.4}px` }}
        >
          <div className="absolute inset-0 rounded-full border border-[#898889] bg-gradient-to-b from-[#E2E1E4] via-[#CDCCCF] to-[#ACAAAD] shadow-sm flex items-center justify-center">
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#F0EFF1] border border-[#777678] shadow-xs" />
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#F0EFF1] border border-[#777678] shadow-xs" />
            <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#F0EFF1] border border-[#777678] shadow-xs" />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#F0EFF1] border border-[#777678] shadow-xs" />

            <div
              className="rounded-full border-2 border-[#BDBBBE] shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]"
              style={{ width: `${holeRadius * 2.8}px`, height: `${holeRadius * 2.8}px` }}
            />
          </div>
        </div>
      </div>

      {/* 7. TECHO INTERIOR (Con boquilla de entrada y textura reactiva) */}
      <div
        className="absolute w-full left-0 top-0 origin-top transition-all duration-500 pointer-events-none overflow-hidden"
        style={{
          height: `${depth}px`,
          transform: "rotateX(-90deg)",
          background: uvLight
            ? "radial-gradient(ellipse 70% 85% at 50% 50%, rgba(255, 255, 255, 0.32) 0%, transparent 80%), linear-gradient(180deg, #64748b 0%, #4f5d6f 60%, #374351 100%)"
            : "linear-gradient(180deg, #374151 0%, #28313c 60%, #1a2027 100%)",
          boxShadow: uvLight ? "inset 0 -8px 20px rgba(255,255,255,0.22), inset 0 0 10px rgba(0,0,0,0.3)" : "inset 0 -6px 12px rgba(0,0,0,0.6)",
          WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}px, black ${holeRadius + 0.5}px, black 100%)`,
          maskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}px, black ${holeRadius + 0.5}px, black 100%)`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />

        {/* Aro embellecedor de entrada de agua */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center transition-all duration-500 relative ${
              uvLight
                ? "border-slate-200 bg-slate-400/20 shadow-[0_0_12px_rgba(255,255,255,0.5),inset_0_1px_2px_rgba(255,255,255,0.6)]"
                : "border-slate-500 bg-slate-700/20 shadow-inner"
            }`}
            title="Orificio para la entrada de agua"
          >
            <div
              className={`rounded-full border transition-all duration-500 ${
                uvLight ? "border-slate-300 shadow-[inset_0_1px_2px_rgba(255,255,255,0.5)]" : "border-slate-600 shadow-inner"
              }`}
              style={{ width: `${holeRadius * 2 + 2}px`, height: `${holeRadius * 2 + 2}px` }}
            />
          </div>
        </div>
      </div>

      {/* 8. CARA INFERIOR EXTERIOR (PISO) */}
      <div
        className={`${faceBase} w-full left-0 bottom-0 origin-bottom`}
        style={{
          height: `${depth}px`,
          transform: "rotateX(90deg) rotateY(180deg)",
          background: STEEL_FINISH.bottom,
          boxShadow: "inset 0 0 10px rgba(0, 0, 0, 0.3)",
          borderBottom: "1px solid rgba(70, 70, 74, 0.55)",
          WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}px, black ${holeRadius + 0.5}px, black 100%)`,
          maskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}px, black ${holeRadius + 0.5}px, black 100%)`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />

        {/* Orificio / Boquilla de salida exterior de desague */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
          style={{ width: `${holeRadius * 4.4}px`, height: `${holeRadius * 4.4}px` }}
        >
          {/* Brida exterior de fijacion (Tonos acero cepillado con remaches de montaje) */}
          <div className="absolute inset-0 rounded-full border border-[#5D5C5C] bg-gradient-to-b from-[#ACAAAD] via-[#898889] to-[#5D5C5C] shadow-md flex items-center justify-center">
            {/* 4 Remaches de montaje exterior */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#E2E1E4] border border-[#5D5C5C] shadow-xs" />
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#E2E1E4] border border-[#5D5C5C] shadow-xs" />
            <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#E2E1E4] border border-[#5D5C5C] shadow-xs" />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#E2E1E4] border border-[#5D5C5C] shadow-xs" />

            {/* Collarin / Boquilla cilindrica de salida hueca */}
            <div
              className="rounded-full border-2 border-[#898889] shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]"
              style={{ width: `${holeRadius * 2.8}px`, height: `${holeRadius * 2.8}px` }}
            />
          </div>
        </div>
      </div>

      {/* 9. PISO INTERIOR (Con charola de desague y orificio pasante) */}
      <div
        className="absolute w-full left-0 bottom-0 origin-bottom transition-all duration-500 pointer-events-none overflow-hidden"
        style={{
          height: `${depth}px`,
          transform: "rotateX(90deg)",
          background: uvLight
            ? "radial-gradient(ellipse 90% 85% at 50% 20%, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 50%, transparent 85%), linear-gradient(180deg, #4b5869 0%, #3a4755 50%, #29333e 100%)"
            : "linear-gradient(180deg, #242c36 0%, #1a2028 50%, #13171e 100%)",
          boxShadow: uvLight
            ? "inset 0 0 25px rgba(255,255,255,0.18), inset 0 0 10px rgba(0,0,0,0.4)"
            : "inset 0 0 15px rgba(0,0,0,0.75)",
          WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}px, black ${holeRadius + 0.5}px, black 100%)`,
          maskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${holeRadius}px, black ${holeRadius + 0.5}px, black 100%)`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />

        {/* Charola de Desague embutida con parrilla simetrica */}
        <div className="absolute inset-0 flex items-center justify-center p-1 sm:p-2 pointer-events-none">
          <div
            className={`relative w-[92%] h-[84%] rounded-md flex flex-col items-center justify-between p-1.5 sm:p-2.5 transition-all duration-500 border ${
              uvLight
                ? "border-slate-400/80 bg-gradient-to-b from-[#3b4756] via-[#2f3945] to-[#252e38] shadow-[inset_0_2px_5px_rgba(0,0,0,0.6),0_1px_3px_rgba(255,255,255,0.15)]"
                : "border-slate-700/80 bg-gradient-to-b from-[#1c232b] via-[#151b22] to-[#10141a] shadow-[inset_0_3px_8px_rgba(0,0,0,0.85)]"
            }`}
          >
            {/* Fila Superior de Ranuras */}
            <div className="w-full flex items-center justify-center gap-1.5 sm:gap-2">
              <div
                className={`w-5 sm:w-9 h-1 rounded-full border border-black/50 transition-all duration-500 ${
                  uvLight
                    ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                    : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                }`}
              />
              <div
                className={`w-5 sm:w-9 h-1 rounded-full border border-black/50 transition-all duration-500 ${
                  uvLight
                    ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                    : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                }`}
              />
            </div>

            {/* Fila Central: Ranuras Izquierda + Separador Simetrico + Ranuras Derecha */}
            <div className="w-full flex items-center justify-between px-0.5 sm:px-1">
              {/* Ranuras Izquierdas */}
              <div className="flex flex-col gap-1 items-center flex-1 max-w-[34%]">
                <div
                  className={`w-full max-w-[20px] sm:max-w-[28px] h-1 rounded-full border border-black/50 transition-all duration-500 ${
                    uvLight
                      ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                      : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                  }`}
                />
                <div
                  className={`w-full max-w-[24px] sm:max-w-[32px] h-1 rounded-full border border-black/50 transition-all duration-500 ${
                    uvLight
                      ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                      : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                  }`}
                />
                <div
                  className={`w-full max-w-[20px] sm:max-w-[28px] h-1 rounded-full border border-black/50 transition-all duration-500 ${
                    uvLight
                      ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                      : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                  }`}
                />
              </div>

              {/* Hueco central simetrico */}
              <div
                className="shrink-0 pointer-events-none"
                style={{ width: `${ringSize}px` }}
              />

              {/* Ranuras Derechas */}
              <div className="flex flex-col gap-1 items-center flex-1 max-w-[34%]">
                <div
                  className={`w-full max-w-[20px] sm:max-w-[28px] h-1 rounded-full border border-black/50 transition-all duration-500 ${
                    uvLight
                      ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                      : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                  }`}
                />
                <div
                  className={`w-full max-w-[24px] sm:max-w-[32px] h-1 rounded-full border border-black/50 transition-all duration-500 ${
                    uvLight
                      ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                      : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                  }`}
                />
                <div
                  className={`w-full max-w-[20px] sm:max-w-[28px] h-1 rounded-full border border-black/50 transition-all duration-500 ${
                    uvLight
                      ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                      : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                  }`}
                />
              </div>
            </div>

            {/* Fila Inferior de Ranuras */}
            <div className="w-full flex items-center justify-center gap-1.5 sm:gap-2">
              <div
                className={`w-5 sm:w-9 h-1 rounded-full border border-black/50 transition-all duration-500 ${
                  uvLight
                    ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                    : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                }`}
              />
              <div
                className={`w-5 sm:w-9 h-1 rounded-full border border-black/50 transition-all duration-500 ${
                  uvLight
                    ? "bg-[#1e2630] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.2)]"
                    : "bg-[#0b0e12] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
                }`}
              />
            </div>

            {/* Aro Central de Desague: Orificio pasante que permite ver a traves del piso */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center z-10"
              style={{ width: `${ringSize}px`, height: `${ringSize}px` }}
            >
              <div
                className={`w-full h-full rounded-full border-2 flex items-center justify-center transition-all duration-500 relative ${
                  uvLight
                    ? "border-slate-300 bg-slate-500/10 shadow-[0_0_10px_rgba(255,255,255,0.35)]"
                    : "border-slate-600 bg-slate-800/10 shadow-inner"
                }`}
                title="Orificio pasante de salida / Desague"
              >
                {/* Aro biselado interior que enmarca el orificio */}
                <div
                  className={`rounded-full border transition-all duration-500 ${
                    uvLight ? "border-slate-400 shadow-[inset_0_1px_2px_rgba(255,255,255,0.4)]" : "border-slate-700 shadow-inner"
                  }`}
                  style={{ width: `${holeRadius * 2 + 2}px`, height: `${holeRadius * 2 + 2}px` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 10. BOQUILLA CILINDRICA 3D DE PVC Y CHORRO DE AGUA */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: "50%",
          top: 0,
          transformStyle: "preserve-3d",
          transform: `translate3d(0px, 0px, -${depth * 0.5}px)`,
        }}
      >
        {/* Pasamuros / Cople blanco de fijacion en la union del techo interior */}
        <div
          className="absolute rounded-full border pointer-events-none transition-all duration-500"
          style={{
            width: `${pvcRadius * 2.6}px`,
            height: `${pvcRadius * 2.6}px`,
            left: `-${pvcRadius * 1.3}px`,
            top: `-${pvcRadius * 1.3}px`,
            transform: "rotateX(90deg)",
            background: uvLight ? "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)" : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
            borderColor: uvLight ? "#cbd5e1" : "#94a3b8",
            boxShadow: uvLight ? "0 0 6px rgba(255,255,255,0.5)" : "0 1px 3px rgba(0,0,0,0.3)",
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        />

        {/* 8 Facetas del cuerpo cilindrico de PVC blanco */}
        {PVC_FACETS.map((f, i) => (
          <div
            key={i}
            className="absolute transition-all duration-500"
            style={{
              width: `${facetWidth}px`,
              height: `${totalLength}px`,
              left: `-${facetWidth / 2}px`,
              top: `-${outerLength}px`,
              background: f.bg,
              transform: `rotateY(${f.angle}deg) translateZ(${pvcRadius}px)`,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              boxShadow: uvLight ? "inset 0 0 3px rgba(255,255,255,0.8)" : "inset 0 0 2px rgba(0,0,0,0.15)",
            }}
          />
        ))}

        {/* Boca inferior de la boquilla dentro de la cabina */}
        <div
          className="absolute rounded-full border flex items-center justify-center pointer-events-none transition-all duration-500"
          style={{
            width: `${pvcRadius * 2}px`,
            height: `${pvcRadius * 2}px`,
            left: `-${pvcRadius}px`,
            top: `-${pvcRadius}px`,
            transform: `translateY(${innerLength}px) rotateX(90deg)`,
            background: uvLight ? "#ffffff" : "#f1f5f9",
            borderColor: uvLight ? "#e2e8f0" : "#cbd5e1",
            boxShadow: uvLight ? "0 0 5px rgba(255,255,255,0.7)" : "0 1px 2px rgba(0,0,0,0.25)",
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        >
          <div
            className="rounded-full bg-[#05090e] shadow-[inset_0_1px_3px_rgba(0,0,0,0.95)]"
            style={{ width: `${pvcRadius * 1.2}px`, height: `${pvcRadius * 1.2}px` }}
          />
        </div>

        {/* Extremo superior del tubo de PVC saliendo en el techo exterior */}
        <div
          className="absolute rounded-full border flex items-center justify-center pointer-events-none"
          style={{
            width: `${pvcRadius * 2}px`,
            height: `${pvcRadius * 2}px`,
            left: `-${pvcRadius}px`,
            top: `-${pvcRadius}px`,
            transform: `translateY(-${outerLength}px) rotateX(-90deg)`,
            background: "#f8fafc",
            borderColor: "#cbd5e1",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        >
          <div
            className="rounded-full bg-slate-600 shadow-inner"
            style={{ width: `${pvcRadius * 1.2}px`, height: `${pvcRadius * 1.2}px` }}
          />
        </div>

        {/* Cilindro 3D de agua azul cristalina */}
        {isPouring && (
          <div
            className="absolute left-0 top-0 pointer-events-none"
            style={{
              transform: `translateY(${innerLength}px)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Nucleo interior de brillo liquido */}
            <div
              className="absolute left-0 top-0 pointer-events-none w-[2.5px] -translate-x-1/2 bg-gradient-to-b from-white/95 via-cyan-200/80 to-sky-300/50 blur-[0.4px] animate-pulse z-10"
              style={{ height: `${waterStreamLength}px` }}
            />

            {/* 8 Facetas del cilindro 3D de agua con degradados azules translucidos */}
            {WATER_FACETS.map((f, i) => (
              <div
                key={i}
                className="absolute top-0 animate-pulse"
                style={{
                  width: `${waterFacetWidth}px`,
                  height: `${waterStreamLength}px`,
                  left: `-${waterFacetWidth / 2}px`,
                  background: f.bg,
                  transform: `rotateY(${f.angle}deg) translateZ(${waterRadius}px)`,
                  backfaceVisibility: "visible",
                  WebkitBackfaceVisibility: "visible",
                  boxShadow: uvLight
                    ? "0 0 6px rgba(56,189,248,0.55), inset 0 0 3px rgba(255,255,255,0.7)"
                    : "0 0 4px rgba(56,189,248,0.35), inset 0 0 2px rgba(255,255,255,0.4)",
                  opacity: uvLight ? 0.95 : 0.85,
                  animationDuration: `${0.75 + (i % 3) * 0.25}s`,
                }}
              />
            ))}

            {/* Anillo de impacto / Ondas de agua en la charola de desague inferior */}
            <div
              className="absolute rounded-full border border-cyan-300/80 bg-gradient-to-b from-cyan-400/35 to-blue-500/25 shadow-[0_0_12px_rgba(56,189,248,0.7)] animate-pulse pointer-events-none"
              style={{
                width: `${waterRadius * 5.2}px`,
                height: `${waterRadius * 5.2}px`,
                left: `-${waterRadius * 2.6}px`,
                top: `${waterStreamLength - waterRadius * 2.6}px`,
                transform: "rotateX(90deg)",
              }}
            />
          </div>
        )}
      </div>

      {/* 10B. BASE / SEMI-CAJA ABATIBLE INTERIOR (Se pliega desde la pared trasera interior hacia horizontal) */}
      {/* Bisagra fija en la pared trasera interior */}
      <div
        className="absolute pointer-events-none flex items-center justify-between px-4 transition-all duration-500"
        style={{
          left: "6%",
          width: "88%",
          top: "85%",
          height: `${Math.max(6, Math.round(1.3 * sc))}px`,
          transform: `translateY(-50%) translateZ(-${depth - 1}px)`,
          background: uvLight
            ? "linear-gradient(180deg, #94a3b8 0%, #64748b 50%, #475569 100%)"
            : "linear-gradient(180deg, #4b5563 0%, #374151 50%, #1f2937 100%)",
          borderRadius: "2px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.45)",
        }}
      >
        <div className="w-5 h-full rounded-xs bg-white/15 border-x border-black/30" />
        <div className="w-5 h-full rounded-xs bg-white/15 border-x border-black/30" />
      </div>

      {/* Semi-caja metalica abatible con hueco central para paso de agua / boquilla de garrafon */}
      <div
        data-ui="true"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          if (onToggleShelf) onToggleShelf();
        }}
        title={shelfDown ? "Base para garrafón chico (Clic para subir)" : "Base plegada (Clic para bajar)"}
        className="absolute pointer-events-auto cursor-pointer"
        style={{
          left: "4%",
          width: "92%",
          top: `calc(85% - ${shelfDepth}px)`,
          height: `${shelfDepth}px`,
          transformStyle: "preserve-3d",
          transformOrigin: "bottom center",
          transform: `translateZ(-${depth - shelfBackGap}px) rotateX(${shelfDown ? -90 : -2}deg)`,
          transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Placa principal de la base con recorte circular pasante en el centro */}
        <div
          className="absolute inset-0 rounded-[3px] overflow-hidden transition-all duration-500"
          style={{
            background: uvLight
              ? "radial-gradient(ellipse 85% 80% at 50% 45%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.07) 55%, transparent 88%), linear-gradient(180deg, #64748b 0%, #4e5d6f 55%, #3d4a5a 100%)"
              : "linear-gradient(180deg, #3c4755 0%, #2d3642 55%, #222a34 100%)",
            border: uvLight ? "1px solid rgba(203, 213, 225, 0.55)" : "1px solid rgba(100, 116, 139, 0.45)",
            boxShadow: uvLight
              ? "inset 0 0 18px rgba(255, 255, 255, 0.16), inset 0 0 10px rgba(0, 0, 0, 0.35)"
              : "inset 0 0 14px rgba(0, 0, 0, 0.6)",
            WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${shelfHoleRadius}px, black ${shelfHoleRadius + 0.6}px, black 100%)`,
            maskImage: `radial-gradient(circle at 50% 50%, transparent 0, transparent ${shelfHoleRadius}px, black ${shelfHoleRadius + 0.6}px, black 100%)`,
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        >
          <div style={makeTexOverlay()} />

          {/* Aro biselado metalico alrededor del hueco central para boquilla de garrafon */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
            style={{ width: `${shelfHoleRingSize}px`, height: `${shelfHoleRingSize}px` }}
          >
            <div
              className={`w-full h-full rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                uvLight
                  ? "border-slate-200/80 bg-slate-400/15 shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                  : "border-slate-500/80 bg-slate-800/15 shadow-inner"
              }`}
            >
              <div
                className={`rounded-full border transition-all duration-500 ${
                  uvLight ? "border-slate-300/90" : "border-slate-600/90"
                }`}
                style={{ width: `${shelfHoleRadius * 2 + 2}px`, height: `${shelfHoleRadius * 2 + 2}px` }}
              />
            </div>
          </div>
        </div>

        {/* Ceja frontal doblada hacia abajo (da el volumen de semi-caja visto de frente) */}
        <div
          className="absolute top-0 left-0 w-full origin-top overflow-hidden pointer-events-none transition-all duration-500"
          style={{
            height: `${shelfLipDepth}px`,
            transform: "rotateX(90deg)",
            background: uvLight
              ? "linear-gradient(180deg, #94a3b8 0%, #64748b 40%, #475569 100%)"
              : "linear-gradient(180deg, #525f70 0%, #374151 45%, #232b35 100%)",
            borderTop: uvLight ? "1px solid rgba(255, 255, 255, 0.45)" : "1px solid rgba(148, 163, 184, 0.35)",
            borderBottom: "1px solid rgba(15, 23, 42, 0.55)",
            boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.18), inset 0 -2px 4px rgba(0, 0, 0, 0.35)",
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        >
          <div style={makeTexOverlay()} />
        </div>

        {/* Ceja lateral izquierda doblada hacia abajo */}
        <div
          className="absolute top-0 left-0 h-full origin-left overflow-hidden pointer-events-none transition-all duration-500"
          style={{
            width: `${shelfLipDepth}px`,
            transform: "rotateY(-90deg)",
            background: uvLight
              ? "linear-gradient(90deg, #64748b 0%, #475569 100%)"
              : "linear-gradient(90deg, #374151 0%, #1f2937 100%)",
            borderLeft: uvLight ? "1px solid rgba(226, 232, 240, 0.35)" : "1px solid rgba(100, 116, 139, 0.3)",
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        >
          <div style={makeTexOverlay()} />
        </div>

        {/* Ceja lateral derecha doblada hacia abajo */}
        <div
          className="absolute top-0 right-0 h-full origin-right overflow-hidden pointer-events-none transition-all duration-500"
          style={{
            width: `${shelfLipDepth}px`,
            transform: "rotateY(90deg)",
            background: uvLight
              ? "linear-gradient(90deg, #475569 0%, #64748b 100%)"
              : "linear-gradient(90deg, #1f2937 0%, #374151 100%)",
            borderRight: uvLight ? "1px solid rgba(226, 232, 240, 0.35)" : "1px solid rgba(100, 116, 139, 0.3)",
            backfaceVisibility: "visible",
            WebkitBackfaceVisibility: "visible",
          }}
        >
          <div style={makeTexOverlay()} />
        </div>
      </div>

      {/* 11. PARED TRASERA INTERIOR (Acero gris oscuro satinado con luz blanca difuminada) */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-between p-2 overflow-hidden transition-all duration-500 ease-out"
        style={{
          transform: `translateZ(-${depth}px)`,
          background: uvLight
            ? "radial-gradient(ellipse 90% 85% at 50% 2%, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.12) 45%, rgba(255, 255, 255, 0.02) 80%, transparent 100%), linear-gradient(180deg, #64748b 0%, #526072 45%, #384452 100%)"
            : "linear-gradient(180deg, #374151 0%, #28313e 50%, #1a2028 100%)",
          boxShadow: isPouring
            ? "inset 0 0 35px rgba(255,255,255,0.35), inset 0 0 15px rgba(0,0,0,0.3)"
            : uvLight
            ? "inset 0 0 30px rgba(255,255,255,0.22), inset 0 0 15px rgba(0,0,0,0.35)"
            : "inset 0 0 25px rgba(0,0,0,0.65)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div style={makeTexOverlay()} />

        {/* Foquito LED Superior Delgado */}
        <div className="relative z-10 flex flex-col items-center pt-0.5 pointer-events-none">
          <div
            data-ui="true"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLight();
            }}
            className={`w-7 h-2 rounded-full border flex items-center justify-center transition-all duration-300 pointer-events-auto cursor-pointer ${
              uvLight
                ? "bg-white border-slate-100 shadow-[0_0_14px_rgba(255,255,255,0.95),0_0_26px_rgba(255,255,255,0.6)] scale-105"
                : "bg-slate-600 border-slate-500 hover:border-slate-400"
            }`}
            title="Clic para encender/apagar luz blanca"
          >
            <div
              className={`w-3.5 h-0.5 rounded-full transition-all duration-300 pointer-events-none ${
                uvLight ? "bg-white shadow-[0_0_6px_#ffffff]" : "bg-slate-400"
              }`}
            />
          </div>
        </div>
      </div>

      {/* 12. HAZ DIFUMINADO DE LUZ BLANCA */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out"
        style={{
          transform: `translateZ(-${depth * 0.45}px)`,
          opacity: uvLight ? 0.42 : 0,
          background:
            "radial-gradient(ellipse 85% 90% at 50% 0%, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.22) 25%, rgba(255, 255, 255, 0.08) 55%, transparent 85%)",
        }}
      />

      {/* 13. RESPLANDOR AMBIENTAL TENUE Y ENVOLVENTE */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out"
        style={{
          transform: `translateZ(-${depth * 0.65}px)`,
          opacity: uvLight ? 0.30 : 0,
          background: "radial-gradient(ellipse 80% 80% at 50% 20%, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0.12) 40%, rgba(255, 255, 255, 0.03) 70%, transparent 95%)",
        }}
      />
    </div>
  );
}

export default VendingPrecise3D;
