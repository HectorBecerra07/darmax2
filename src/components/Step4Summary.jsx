// Archivo: Step4Summary.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { MODEL_SPECS } from "../utils/modelSpecs";
import { useUser } from "../context/UserContext";
import { optimizeCloudinaryUrl } from "../utils/cloudinary";
import CouponApplierCard, { computeLocalCouponDiscount } from "./CouponApplierCard";
import {
  DocumentTextIcon,
  CheckBadgeIcon,
  ArrowTopRightOnSquareIcon,
  ArrowDownTrayIcon,
  SparklesIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  QrCodeIcon,
  CheckIcon,
  XMarkIcon,
  InformationCircleIcon
} from "@heroicons/react/24/outline";

const BRAND_BLUE = "#168387";
const BACKEND_COTIZACIONES_URL = "/api/cotizaciones";
const EXTERNAL_COTIZACIONES_FALLBACK_URL =
  import.meta.env.VITE_COTIZACIONES_API_URL ||
  "https://ventas-darmax-gestion.vercel.app/api/external/cotizaciones";
const WHATSAPP_PHONE = "525519655369";

/* Utilidades */
const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

const loadImageAsDataUrl = (src, maxDim = 1200, quality = 0.8, cropOptions = null) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const natW = img.naturalWidth || img.width || 800;
        const natH = img.naturalHeight || img.height || 600;
        let width = natW;
        let height = natH;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        const radiusRatio = cropOptions?.borderRadiusRatio ?? 0;
        if (radiusRatio > 0) {
          ctx.clearRect(0, 0, width, height);
          drawRoundedRectPath(ctx, 0, 0, width, height, Math.round(width * radiusRatio));
          ctx.clip();
        }

        // Fondo blanco dentro del área visible para manejar transparencias
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        const scale = cropOptions?.scale ?? 1;
        if (scale > 1) {
          const originX = cropOptions.originX ?? 0.5;
          const originY = cropOptions.originY ?? 0.5;
          const srcW = natW / scale;
          const srcH = natH / scale;
          const srcX = natW * originX * ((scale - 1) / scale);
          const srcY = natH * originY * ((scale - 1) / scale);
          ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, width, height);
        } else {
          ctx.drawImage(img, 0, 0, width, height);
        }

        const format = radiusRatio > 0 ? "PNG" : "JPEG";
        const dataUrl =
          format === "PNG"
            ? canvas.toDataURL("image/png")
            : canvas.toDataURL("image/jpeg", quality);
        resolve({ dataUrl, width, height, format });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });

/** Carga la plantilla membretada en su resolución original sin recomprimirla. */
const loadTemplateAsDataUrl = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo cargar la plantilla (${response.status})`);
  }
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export default function Step4Summary({
  summaryData, // Objeto completo con model, selectedExtras, displayImage, secondaryImage
  onBack,
  appliedCoupon: controlledCoupon,
  onCouponChange,
}) {
  const { user, token } = useUser();
  const [internalCoupon, setInternalCoupon] = useState(null);
  const activeCoupon = controlledCoupon !== undefined ? controlledCoupon : internalCoupon;
  const updateCoupon = onCouponChange || setInternalCoupon;

  const [cliente, setCliente] = useState({
    nombre: "",
    telefono: "",
    correo: "",
    cp: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cotizacionResult, setCotizacionResult] = useState(null);
  const [quotaError, setQuotaError] = useState(null);

  // Modal de aviso de requisitos e instalación al hacer scroll
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [hasDismissedNotice, setHasDismissedNotice] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (hasDismissedNotice) return;
      if (window.scrollY > 220) {
        setShowNoticeModal(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasDismissedNotice]);

  useEffect(() => {
    if (showNoticeModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showNoticeModal]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && showNoticeModal) {
        handleCloseNoticeModal();
      }
    };
    if (showNoticeModal) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showNoticeModal]);

  const handleCloseNoticeModal = () => {
    setShowNoticeModal(false);
    setHasDismissedNotice(true);
  };

  // Precargar datos del usuario autenticado si existen
  useEffect(() => {
    if (user) {
      setCliente((prev) => ({
        nombre: prev.nombre || user.nombre || user.name || "",
        telefono: prev.telefono || user.telefono || user.phone || "",
        correo: prev.correo || user.email || user.correo || "",
        cp: prev.cp || user.cp || user.codigoPostal || "",
      }));
    }
  }, [user]);

  if (!summaryData || !summaryData.model) return null;

  const { model, selectedExtras, displayImage, secondaryImage } = summaryData;

  // Caracteristicas reales del modelo
  const modelData = MODEL_SPECS[model.slug] || {};
  const realFeatures = modelData.specs || model.features || [];
  const realRequirements = modelData.requirements || [];
  const importantNote = modelData.note || "";

  // Detección de modelo Vending
  const isVending = Boolean(
    model?.slug?.toLowerCase().includes("vending") ||
    model?.slug?.toLowerCase().includes("atlantis") ||
    model?.name?.toLowerCase().includes("vending") ||
    model?.name?.toLowerCase().includes("atlantis") ||
    (typeof model?.category === "string" && model.category.toLowerCase().includes("vending"))
  );

  // Detección de Vending Touch Atlantis 300 Max o Vending Touch Atlantis 300
  const normalizeText = (str) =>
    (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const modelNameClean = normalizeText(model?.name);
  const modelSlugClean = normalizeText(model?.slug);

  const isCleaning =
    modelSlugClean.includes("clean") ||
    modelSlugClean.includes("limpieza") ||
    modelSlugClean.includes("vending5") ||
    modelSlugClean.includes("vending8") ||
    modelNameClean.includes("clean");

  const isMostrador =
    modelSlugClean.includes("neptuno") ||
    modelSlugClean.includes("poseidon") ||
    modelSlugClean.includes("mostrador") ||
    modelSlugClean.includes("purificadora") ||
    modelNameClean.includes("mostrador");

  const showGiftInsteadOfCardImage = isCleaning || isMostrador;

  const modelImagesList = model?.images || [];
  const fallbackModelImage =
    modelImagesList.find((img) => img.isSecondary && img.url)?.url ||
    modelImagesList.find((img) => img.context === "CAROUSEL" && img.url)?.url ||
    modelImagesList.find((img) => img.context === "MODEL_BASE" && img.url)?.url ||
    modelImagesList.find((img) => img.url)?.url ||
    null;

  const cardPreviewImage = secondaryImage || displayImage || fallbackModelImage;
  const vistaEquipoImage = displayImage || secondaryImage || fallbackModelImage;
  const shouldZoomConfiguredView = Boolean(displayImage && !isCleaning);

  const isTouchAtlantis =
    modelSlugClean === "atlantistouch" ||
    modelSlugClean === "atlantismaxtouch" ||
    modelSlugClean.includes("atlantis-touch") ||
    modelSlugClean.includes("atlantis-max-touch") ||
    modelSlugClean.includes("atlantis-300-touch") ||
    modelSlugClean.includes("atlantis-300-max-touch") ||
    (modelNameClean.includes("atlantis") && modelNameClean.includes("touch")) ||
    modelNameClean.includes("vending touch atlantis 300");

  const specsTitle = isVending
    ? "Características técnicas del gabinete"
    : "Características Técnicas";

  const regalosPaquete = [
    "Materiales de instalación en PVC cedula 40 (Máximo 10 mts).",
    "Instalación con técnico especializado y fijación de vending mediante espárragos y ángulos.",
    "Capacitación completa. Se enseña desde como lavar los tinacos, cambiar cartuchos y hacer retro lavados con ejercicios didácticos, así mismo se proporciona acceso a los videos en un blog privado de la comunidad Darmax Agua para dudas o preguntas frecuentes.",
    "Servicio post venta. Al firmar la hoja de conformidad se le asignara un asesor personalizado para futuros requerimientos una vez finalizada su compra.",
  ];

  const toMoney = (n) =>
    (Number(n) || 0).toLocaleString("es-MX", { minimumFractionDigits: 0 });

  // Calcular precios
  const precioExtras = selectedExtras.reduce(
    (acc, curr) => acc + (curr.priceOverride ?? curr.extra.basePrice),
    0
  );

  const precioBaseModelo = Math.max(0, Number(model.basePrice) || 0);
  const subtotalInversion = precioBaseModelo + precioExtras;
  const { descuento: localDescuento } = activeCoupon?.cupon
    ? computeLocalCouponDiscount(activeCoupon.cupon, subtotalInversion)
    : { descuento: 0 };
  const descuentoCupon =
    cotizacionResult?.descuento != null ? Number(cotizacionResult.descuento) : localDescuento;
  const cuponCodigoAplicado =
    cotizacionResult?.cuponCodigo !== undefined
      ? cotizacionResult.cuponCodigo
      : activeCoupon?.cupon?.codigo || null;
  const subtotalConfirmado =
    cotizacionResult?.subtotal != null ? Number(cotizacionResult.subtotal) : subtotalInversion;
  const precioTotal =
    cotizacionResult?.total != null
      ? Number(cotizacionResult.total)
      : Math.max(0, subtotalInversion - localDescuento);

  const couponPricingPayload = React.useMemo(
    () => ({
      costos: {
        modelId: model?.id || null,
        modelSlug: model?.slug || null,
      },
      extrasSeleccionados: (selectedExtras || []).map((me) => ({
        modelExtraId: String(me.id || ""),
        extraId: String(me.extra?.id || me.extraId || ""),
      })),
    }),
    [model?.id, model?.slug, selectedExtras]
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCliente((prev) => ({ ...prev, [name]: value }));
  };

  /* Registrar cotizacion en el servidor Darmax con limite mensual */
  const handleRegistrarCotizacion = async (e) => {
    e.preventDefault();
    setQuotaError(null);

    if (!cliente.nombre.trim()) {
      toast.error("Por favor ingresa tu nombre completo.");
      return;
    }
    if (!cliente.telefono.trim() || cliente.telefono.replace(/\D/g, "").length < 10) {
      toast.error("Por favor ingresa un número de teléfono válido (al menos 10 dígitos).");
      return;
    }
    if (!cliente.correo.trim() || !cliente.correo.includes("@")) {
      toast.error("Por favor ingresa un correo electrónico válido.");
      return;
    }
    if (!cliente.cp.trim() || cliente.cp.trim().length < 4) {
      toast.error("Por favor ingresa tu código postal (CP).");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        cliente: {
          nombre: cliente.nombre.trim(),
          telefono: cliente.telefono.trim(),
          correo: cliente.correo.trim(),
          cp: cliente.cp.trim(),
        },
        costos: {
          modelId: model.id || null,
          modelSlug: model.slug || null,
          modeloNombre: model.name || "Equipo Darmax",
        },
        extrasSeleccionados: (selectedExtras || []).map((me) => ({
          modelExtraId: String(me.id || ""),
          extraId: String(me.extra?.id || me.extraId || ""),
          id: String(me.id || me.extra?.id || ""),
          name: String(me.extra?.name || me.name || "Extra"),
        })),
        diasValidez: 7,
        nombreAsesor: "Configurador Web",
        cuponCodigo: cuponCodigoAplicado,
        contexto: "CONFIGURADOR",
      };

      const headers = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let response = await fetch(BACKEND_COTIZACIONES_URL, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      // Si se alcanzo el limite de 3 cotizaciones mensuales
      if (response.status === 429) {
        const errorData = await response.json();
        const msg =
          errorData.message ||
          "Has alcanzado el límite de 3 cotizaciones este mes. Contáctanos directamente por WhatsApp para asistencia personalizada.";
        setQuotaError(msg);
        toast.error("Límite mensual de 3 cotizaciones alcanzado.");
        return;
      }

      // Nunca usar fallback externo ante errores de validación o cupón inválido (4xx)
      if (response.status >= 400 && response.status < 500) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || "Verifica los datos o el cupón aplicado.");
      }

      let data;
      if (response.ok) {
        data = await response.json();
      } else {
        // Fallback a API externa en caso de no disponibilidad temporal
        const fallbackRes = await fetch(EXTERNAL_COTIZACIONES_FALLBACK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await fallbackRes.json();
        if (!fallbackRes.ok || !data.success) {
          throw new Error(data.message || "Error al registrar la cotización en el servidor.");
        }
      }

      if (!data.success) {
        throw new Error(data.message || "Error al registrar la cotización en el servidor.");
      }

      setCotizacionResult(data);
      toast.success(`¡Cotización #${data.folio || ""} generada con éxito! Enviamos los detalles a tu correo.`);

      // Desplazar suavemente hacia el ticket de confirmacion
      setTimeout(() => {
        document.getElementById("ticket-cotizacion")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error("Error al registrar cotizacion:", error);
      toast.error(error.message || "Hubo un error al generar tu cotización. Intenta de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* Generar enlace de WhatsApp con formato limpio y compatible */
  const buildWhatsAppUrl = () => {
    const folioText = cotizacionResult?.folio ? `#${cotizacionResult.folio}` : "Web";

    const bloques = [
      "¡Hola DARMAX! Acabo de generar mi cotización en el sitio web.",
      `Número de Cotización: ${folioText}\nCliente: ${cliente.nombre}\nTeléfono: ${cliente.telefono}\nCódigo Postal: ${cliente.cp}`,
      `Modelo: ${model.name} ($${toMoney(precioBaseModelo)} MXN)`,
    ];

    if (selectedExtras.length > 0) {
      const lineasExtras = selectedExtras.map((me) => {
        const nombreExtra = me.extra?.name || me.name || "Componente extra";
        const precioExtra = me.priceOverride ?? me.extra?.basePrice ?? 0;
        return `- ${nombreExtra}: $${toMoney(precioExtra)} MXN`;
      });
      bloques.push(`Extras Seleccionados:\n${lineasExtras.join("\n")}`);
    }

    if (descuentoCupon > 0) {
      bloques.push(
        `Subtotal: $${toMoney(subtotalInversion)} MXN\nCupón aplicado (${cuponCodigoAplicado}): -$${toMoney(descuentoCupon)} MXN`
      );
    }

    bloques.push(`Inversión Total Estimada: $${toMoney(precioTotal)} MXN`);
    bloques.push("¿Me apoyarían con el seguimiento y detalles de entrega de mi equipo?");

    const mensajeCompleto = bloques.join("\n\n");
    return `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(mensajeCompleto)}`;
  };

  const enviarWhatsApp = () => {
    window.open(buildWhatsAppUrl(), "_blank");
  };

  /* ====== PDF local con diseño de recuadros y membretado en alta calidad ====== */
  const generarPDF = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "letter" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const M = 15;
      const contentW = pageW - M * 2;
      const PAGE_TOP_FIRST = 47;
      const PAGE_TOP_NEXT = 43;
      const FOOTER_BOTTOM_MARGIN = 30;
      const MAX_CONTENT_Y = pageH - FOOTER_BOTTOM_MARGIN;
      const CARD_RADIUS = 3.5;

      let templateDataUrl = null;
      try {
        templateDataUrl = await loadTemplateAsDataUrl("/img/Plantillas/coti_dar.jpg");
      } catch (err) {
        console.warn("No se pudo cargar la plantilla de fondo para el PDF:", err);
      }

      const drawPageChrome = () => {
        if (templateDataUrl) {
          doc.addImage(templateDataUrl, "JPEG", 0, 0, pageW, pageH, "bg_template", "NONE");
        }

        // Título y subtítulo junto al logotipo (como en hoja de cotización Darmax Agua)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.setTextColor("#111827");
        doc.text("Cotización de Equipo", 55, 20.5);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10.5);
        doc.setTextColor("#4b5563");
        doc.text("Darmax Agua", 55, 26.5);
      };

      // Dibujar fondo y encabezado en la primera página y en cada página adicional
      drawPageChrome();
      doc.internal.events.subscribe("addPage", () => {
        drawPageChrome();
      });

      const drawCardSurface = (cardY, cardH) => {
        doc.setDrawColor(209, 213, 219);
        doc.setLineWidth(0.35);
        doc.roundedRect(M, cardY, contentW, cardH, CARD_RADIUS, CARD_RADIUS, "S");
      };

      const drawCardHeader = (cardY, title, rightTag = "") => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor("#111827");
        doc.text(title, M + 5, cardY + 7);

        if (rightTag) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8.5);
          doc.setTextColor("#0f766e");
          doc.text(rightTag, pageW - M - 5, cardY + 7, { align: "right" });
        }

        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.25);
        doc.line(M + 5, cardY + 10.5, pageW - M - 5, cardY + 10.5);
      };

      // Fecha de emisión debajo de la barra superior
      const fechaEmision = new Date().toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      doc.setFontSize(9.5);
      doc.setTextColor("#111827");
      const fechaLabel = "Fecha: ";
      doc.setFont("helvetica", "normal");
      const fechaDateW = doc.getTextWidth(fechaEmision);
      doc.text(fechaEmision, pageW - M, 41.5, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.text(fechaLabel, pageW - M - fechaDateW, 41.5, { align: "right" });

      let y = PAGE_TOP_FIRST;

      const ensureSpace = (need = 10) => {
        if (y + need > MAX_CONTENT_Y) {
          doc.addPage();
          y = PAGE_TOP_NEXT;
        }
      };

      const drawListCard = ({ title, items, rightTag = "", bulletColor = BRAND_BLUE }) => {
        if (!items || items.length === 0) return;

        const textWidth = contentW - 16;
        const lineH = 4.2;
        const itemGap = 1.6;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);

        const prepared = items.map((item) => {
          const lines = doc.splitTextToSize(String(item), textWidth);
          return {
            lines,
            height: lines.length * lineH + itemGap,
          };
        });

        let idx = 0;
        let partIndex = 0;
        while (idx < prepared.length) {
          const headerSpace = 13.5;
          const bottomPad = 3.5;
          if (y + headerSpace + prepared[idx].height + bottomPad > MAX_CONTENT_Y) {
            doc.addPage();
            y = PAGE_TOP_NEXT;
          }

          const available = MAX_CONTENT_Y - y - headerSpace - bottomPad;
          const chunk = [];
          let usedH = 0;
          while (idx < prepared.length && (chunk.length === 0 || usedH + prepared[idx].height <= available)) {
            chunk.push(prepared[idx]);
            usedH += prepared[idx].height;
            idx++;
          }

          const cardH = headerSpace + usedH + bottomPad;
          const cardTitle = partIndex === 0 ? title : `${title} (cont.)`;
          drawCardSurface(y, cardH);
          drawCardHeader(y, cardTitle, partIndex === 0 ? rightTag : "");

          let rowY = y + 15.5;
          chunk.forEach((entry) => {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9.5);
            doc.setTextColor(bulletColor);
            doc.text("•", M + 5.5, rowY);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor("#1f2937");
            doc.text(entry.lines, M + 9.5, rowY);
            rowY += entry.height;
          });

          y += cardH + 5;
          partIndex++;
        }
      };

      // 1. Recuadro: Cotización (Modelo + Extras + Totales)
      const conceptoRows = [
        {
          label: `Modelo: ${model.name}`,
          detail: model?.description || "",
          price: `$${toMoney(precioBaseModelo)} MXN`,
        },
        ...selectedExtras.map((e) => ({
          label: e.extra?.name || e.name || "Extra",
          detail: "",
          price: `$${toMoney(e.priceOverride ?? e.extra?.basePrice)} MXN`,
        })),
      ];

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const preparedConceptos = conceptoRows.map((row) => {
        const labelLines = doc.splitTextToSize(row.label, contentW - 46);
        const detailLines = row.detail
          ? doc.splitTextToSize(row.detail, contentW - 46)
          : [];
        const h =
          labelLines.length * 4.2 +
          (detailLines.length > 0 ? detailLines.length * 3.8 + 1 : 0) +
          2.8;
        return { ...row, labelLines, detailLines, height: h };
      });

      const conceptosHeight = preparedConceptos.reduce((acc, r) => acc + r.height, 0);
      const totalsFooterH = descuentoCupon > 0 ? 34 : 22;
      const cotizacionCardH = 18 + conceptosHeight + totalsFooterH;
      ensureSpace(Math.min(cotizacionCardH + 5, MAX_CONTENT_Y - PAGE_TOP_NEXT));

      // Si toda la tarjeta cabe en la página actual la dibujamos en un solo recuadro elegante
      if (y + cotizacionCardH <= MAX_CONTENT_Y) {
        drawCardSurface(y, cotizacionCardH);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor("#111827");
        doc.text("Cotización", M + 5, y + 7);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor("#374151");
        doc.text("Concepto", M + 5, y + 13);
        doc.text("Precio", pageW - M - 5, y + 13, { align: "right" });

        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.25);
        doc.line(M + 5, y + 15.5, pageW - M - 5, y + 15.5);

        let rowY = y + 20.5;
        preparedConceptos.forEach((row, index) => {
          doc.setFont("helvetica", index === 0 ? "bold" : "normal");
          doc.setFontSize(9);
          doc.setTextColor("#111827");
          doc.text(row.labelLines, M + 5, rowY);

          doc.setFont("helvetica", "bold");
          doc.setTextColor("#0b4e5f");
          doc.text(row.price, pageW - M - 5, rowY, { align: "right" });

          let nextY = rowY + row.labelLines.length * 4.2;
          if (row.detailLines.length > 0) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor("#6b7280");
            doc.text(row.detailLines, M + 5, nextY + 0.5);
            nextY += row.detailLines.length * 3.8 + 1;
          }
          rowY = nextY + 2.8;
        });

        doc.setDrawColor(209, 213, 219);
        doc.line(M + 5, rowY - 0.5, pageW - M - 5, rowY - 0.5);

        let totalsOffsetY = rowY;
        if (descuentoCupon > 0) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor("#4b5563");
          doc.text("Subtotal", M + 5, totalsOffsetY + 5.5);
          doc.text(`$${toMoney(subtotalInversion)} MXN`, pageW - M - 5, totalsOffsetY + 5.5, { align: "right" });

          doc.setFont("helvetica", "bold");
          doc.setTextColor("#059669");
          doc.text(`Descuento (${cuponCodigoAplicado || "Cupón"})`, M + 5, totalsOffsetY + 11);
          doc.text(`-$${toMoney(descuentoCupon)} MXN`, pageW - M - 5, totalsOffsetY + 11, { align: "right" });
          totalsOffsetY += 12;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor("#111827");
        doc.text("Inversión Total Estimada", M + 5, totalsOffsetY + 6.5);
        doc.setTextColor("#0f766e");
        doc.text(`$${toMoney(precioTotal)} MXN`, pageW - M - 5, totalsOffsetY + 6.5, { align: "right" });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor("#6b7280");
        doc.text(
          "*Fletes y viáticos a cotizar según tu ubicación. Válido por 7 días a partir de la fecha de emisión.",
          M + 5,
          totalsOffsetY + 12.5
        );

        y += cotizacionCardH + 5;
      } else {
        // Fallback paginado si hubiera muchos extras
        drawListCard({
          title: "Cotización — Conceptos y Precios",
          items: conceptoRows.map((r) => `${r.label} — ${r.price}`),
        });
        const fallbackCardH = descuentoCupon > 0 ? 32 : 20;
        ensureSpace(fallbackCardH + 4);
        drawCardSurface(y, fallbackCardH);
        let fallbackY = y;
        if (descuentoCupon > 0) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor("#4b5563");
          doc.text("Subtotal", M + 5, fallbackY + 7);
          doc.text(`$${toMoney(subtotalInversion)} MXN`, pageW - M - 5, fallbackY + 7, { align: "right" });

          doc.setFont("helvetica", "bold");
          doc.setTextColor("#059669");
          doc.text(`Descuento (${cuponCodigoAplicado || "Cupón"})`, M + 5, fallbackY + 12.5);
          doc.text(`-$${toMoney(descuentoCupon)} MXN`, pageW - M - 5, fallbackY + 12.5, { align: "right" });
          fallbackY += 12;
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor("#111827");
        doc.text("Inversión Total Estimada", M + 5, fallbackY + 8.5);
        doc.setTextColor("#0f766e");
        doc.text(`$${toMoney(precioTotal)} MXN`, pageW - M - 5, fallbackY + 8.5, { align: "right" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor("#6b7280");
        doc.text(
          "*Fletes y viáticos a cotizar según tu ubicación. Válido por 7 días a partir de la fecha de emisión.",
          M + 5,
          fallbackY + 14.5
        );
        y += fallbackCardH + 5;
      }

      // 3. Recuadro en lista: Características técnicas del gabinete
      drawListCard({
        title: specsTitle,
        items: realFeatures,
        bulletColor: BRAND_BLUE,
      });

      // 4. Recuadro en lista: Regalo incluido en el paquete
      drawListCard({
        title: "Regalo incluido en el paquete",
        items: regalosPaquete,
        rightTag: "100% Bonificado",
        bulletColor: "#0f766e",
      });

      // 5. Recuadro en lista: Requerimientos de Instalación
      drawListCard({
        title: "Requerimientos de Instalación",
        items: realRequirements.map((r) => `${r.title}: ${r.desc}`),
        bulletColor: "#334155",
      });

      // 6. Nota Importante (si aplica)
      if (importantNote) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        const noteLines = doc.splitTextToSize(importantNote, contentW - 12);
        const noteCardH = 14 + noteLines.length * 4;
        ensureSpace(noteCardH + 5);

        doc.setDrawColor(245, 158, 11);
        doc.setLineWidth(0.35);
        doc.roundedRect(M, y, contentW, noteCardH, CARD_RADIUS, CARD_RADIUS, "S");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor("#b45309");
        doc.text("Nota Importante", M + 5, y + 6.5);

        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor("#92400e");
        doc.text(noteLines, M + 5, y + 11.5);
        y += noteCardH + 5;
      }

      // 7. Recuadro: Vistas de Equipo
      if (vistaEquipoImage) {
        const previewSrc = vistaEquipoImage;
        const pW = Math.min(155, contentW - 12);
        const imgRadiusMm = 4.5;
        const cropOptions = {
          ...(shouldZoomConfiguredView ? { scale: 1.14, originX: 0.7, originY: 0.9 } : { scale: 1 }),
          borderRadiusRatio: imgRadiusMm / pW,
        };
        try {
          const img = await loadImageAsDataUrl(previewSrc, 1400, 0.9, cropOptions);
          const imgH = (img.height / img.width) * pW;
          const imgCardH = 16 + imgH + 5;
          ensureSpace(imgCardH + 5);

          drawCardSurface(y, imgCardH);
          drawCardHeader(y, "Vista de Equipo Configurado", model.name);

          const pX = (pageW - pW) / 2;
          const imgY = y + 13.5;
          doc.addImage(img.dataUrl, img.format || "PNG", pX, imgY, pW, imgH, undefined, "MEDIUM");
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.35);
          doc.roundedRect(pX, imgY, pW, imgH, imgRadiusMm, imgRadiusMm, "S");
          y += imgCardH + 5;
        } catch (e) {
          console.error("Error cargando imagen para PDF:", e);
        }
      }

      // Numeración de páginas en esquina inferior derecha sin encimarse con el pie membretado
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor("#6b7280");
        doc.text(`Página ${i} de ${totalPages}`, pageW - M, pageH - 11, { align: "right" });
      }

      doc.save(
        cotizacionResult?.folio
          ? `Darmax_Cotizacion_${cotizacionResult.folio}.pdf`
          : `Darmax_Cotizacion_${model.slug}.pdf`
      );
      toast.success("Cotización descargada con éxito");
    } catch (error) {
      console.error("Error al generar PDF:", error);
      toast.error("No se pudo generar el PDF. Revise la consola.");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pt-4 sm:pt-6 lg:pt-8 pb-8 font-montserrat not-italic">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.3em] text-xs sm:text-sm uppercase">
              Paso Final del Configurador
            </span>
            <span className="w-8 sm:w-10 h-0.5 rounded-full shrink-0 bg-[#168387]" />
          </div>
          <h2 className="font-montserrat not-italic text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-[#031638]">
            Resumen de{" "}
            <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block">
              Configuración
            </span>
          </h2>
        </div>
        <button
          onClick={onBack}
          className="self-start sm:self-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition"
        >
          ← Regresar y Modificar
        </button>
      </div>

      {/* Tarjeta de Especificaciones del Modelo */}
      <div className="p-6 sm:p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl shadow-slate-200/50 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div>
            <h3 className="font-black text-2xl sm:text-3xl text-slate-900 tracking-tighter">{model.name}</h3>
            <p className="text-slate-500 font-medium mt-1 uppercase tracking-widest text-xs">Configuración Seleccionada</p>
          </div>
          <div className="text-left md:text-right">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Inversión Base</span>
            <p className="text-3xl font-black text-[#168387] tracking-tighter">${toMoney(precioBaseModelo)}</p>
          </div>
        </div>

        {model?.description && (
          <p className="text-slate-600 leading-relaxed border-l-4 border-slate-100 pl-4 text-sm font-medium">
            {model.description}
          </p>
        )}

        {(() => {
          const regaloCard = (isCompactCol = false) => (
            <div className="p-5 sm:p-6 bg-gradient-to-br from-teal-50/70 via-white to-cyan-50/50 border border-teal-100 rounded-3xl space-y-4 shadow-sm h-full">
              <div className="flex items-center justify-between gap-2 border-b border-teal-100/80 pb-3">
                <p className="font-bold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <span className="w-1.5 h-5 bg-[#24d4da] rounded-full" />
                  Regalo incluido en el paquete:
                </p>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-600/10 text-teal-700 text-[10px] font-black uppercase tracking-wider shrink-0">
                  100% Bonificado
                </span>
              </div>
              <ul className={`grid grid-cols-1 ${isCompactCol ? "" : "md:grid-cols-2"} gap-3`}>
                {regalosPaquete.map((regalo, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                    <div className="w-4 h-4 rounded-full bg-teal-100 text-[#168387] flex items-center justify-center shrink-0 mt-0.5">
                      <CheckIcon className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span>{regalo}</span>
                  </li>
                ))}
              </ul>
            </div>
          );

          return (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Características Técnicas / Gabinete */}
                <div className="space-y-4">
                  <p className="font-bold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <span className="w-1.5 h-5 bg-[#168387] rounded-full" />
                    {specsTitle}
                  </p>
                  <ul className="grid grid-cols-1 gap-2.5">
                    {realFeatures.map((c, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#24d4da] mt-2 shrink-0" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Columna derecha: en limpieza y mostrador muestra Regalo incluido; en vending de agua muestra imagen del equipo */}
                {showGiftInsteadOfCardImage ? (
                  regaloCard(true)
                ) : (
                  <div className="p-6 bg-gradient-to-b from-slate-50/90 to-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-between text-center space-y-4 h-full">
                    <div className="w-full flex-1 flex items-center justify-center p-2 min-h-[260px]">
                      {cardPreviewImage ? (
                        <img
                          src={optimizeCloudinaryUrl(cardPreviewImage, 800)}
                          alt={model.name}
                          loading="lazy"
                          decoding="async"
                          className="max-h-72 sm:max-h-80 w-auto object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="text-slate-300 text-xs italic">Vista no disponible</div>
                      )}
                    </div>

                    {/* Solo se muestra si es Vending Touch Atlantis 300 Max o Vending Touch Atlantis 300 */}
                    {isTouchAtlantis && (
                      <div className="pt-3 border-t border-slate-100 w-full space-y-1.5">
                        <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                          Garantiza agua de calidad Premium en cada gota y marca la diferencia con la innovadora pantalla touch.
                        </p>
                        <p className="text-xs font-black text-blue-600 uppercase tracking-wider">
                          Nuevo modelo
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Regalo incluido en el paquete (debajo a ancho completo en vending de agua) */}
              {!showGiftInsteadOfCardImage && regaloCard(false)}
            </>
          );
        })()}

        {realRequirements.length > 0 && (
          <div className="pt-6 border-t border-slate-100">
            <p className="font-bold text-slate-900 mb-4 uppercase tracking-widest text-[10px]">
              Requerimientos de Instalación
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {realRequirements.map((r, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[9px] font-black text-[#168387] uppercase mb-1">{r.title}</p>
                  <p className="text-xs font-bold text-slate-700">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vistas de Equipo: Marco ajustado y acercamiento consistente con el Paso 3 */}
        {vistaEquipoImage && (
          <div className="pt-8 border-t border-slate-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <p className="font-bold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
                <span className="w-1.5 h-5 bg-slate-900 rounded-full" />
                Vistas de Equipo
              </p>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Detalle y configuración visual
              </span>
            </div>

            <div className="w-full">
              <div className="group border-2 border-slate-200/90 rounded-[36px] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-gradient-to-b from-white via-white to-[#f1f5f9] p-1.5 w-full">
                <div className="relative w-full overflow-hidden rounded-[28px] flex items-center justify-center">
                  <img
                    src={optimizeCloudinaryUrl(vistaEquipoImage, 1200)}
                    alt={model.name}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-auto object-contain block transition-transform duration-500 ${
                      shouldZoomConfiguredView
                        ? "max-h-[460px] sm:max-h-[620px] scale-[1.14] group-hover:scale-[1.17] origin-[70%_90%]"
                        : "max-h-[340px] sm:max-h-[420px] scale-100 group-hover:scale-105 origin-center"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Extras, Cupón y Resumen de Totales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-5">
          <div className="p-6 sm:p-7 bg-white border border-slate-100 rounded-[2.5rem] shadow-lg shadow-slate-200/50 space-y-4">
            <h3 className="font-black text-slate-900 tracking-tight uppercase text-xs">
              Extras Adicionales ({selectedExtras.length})
            </h3>
            {selectedExtras.length > 0 ? (
              <ul className="space-y-2.5">
                {selectedExtras.map((me) => (
                  <li
                    key={me.id}
                    className="flex justify-between items-center p-3.5 bg-slate-50 hover:bg-slate-100/70 rounded-2xl transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#168387]" />
                      <span className="text-sm font-bold text-slate-700">{me.extra?.name || me.name}</span>
                    </div>
                    <span className="text-sm font-black text-slate-900">
                      ${toMoney(me.priceOverride ?? me.extra?.basePrice)} MXN
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400 text-sm italic py-4">No se han añadido componentes adicionales.</p>
            )}
          </div>

          <CouponApplierCard
            subtotal={subtotalInversion}
            contexto="CONFIGURADOR"
            pricingPayload={couponPricingPayload}
            appliedCoupon={activeCoupon}
            onApplyCoupon={updateCoupon}
            onRemoveCoupon={() => updateCoupon(null)}
          />
        </div>

        <div className="p-7 sm:p-8 bg-slate-900 text-white rounded-[2.5rem] shadow-xl shadow-cyan-950/20 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/15 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="relative z-10">
            <h3 className="font-black text-xs uppercase tracking-[0.25em] text-[#24d4da] mb-6">
              Resumen de Inversión
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm text-slate-300">
                <span>Equipo Base</span>
                <span className="font-bold text-white">${toMoney(precioBaseModelo)}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-300">
                <span>Total Extras</span>
                <span className="font-bold text-white">${toMoney(precioExtras)}</span>
              </div>
              {descuentoCupon > 0 && (
                <>
                  <div className="flex justify-between items-center text-sm text-slate-300 pt-2 border-t border-white/10">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-300 line-through">
                      ${toMoney(subtotalInversion)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm text-emerald-400">
                    <span className="font-bold">Cupón ({cuponCodigoAplicado})</span>
                    <span className="font-black">-${toMoney(descuentoCupon)}</span>
                  </div>
                </>
              )}
              <div className="pt-4 border-t border-white/10 mt-4 space-y-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#24d4da] block mb-1">
                  Inversión Total Estimada
                </span>
                <p className="text-4xl font-black tracking-tighter text-white">${toMoney(precioTotal)}</p>
                <span className="text-[10px] text-slate-400 font-medium block">
                  *Fletes y viáticos a cotizar según tu ubicación
                </span>

                {/* Acciones inmediatas sin obligar formulario */}
                <div className="pt-3 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={generarPDF}
                    className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white text-white hover:text-slate-900 border border-white/20 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <ArrowDownTrayIcon className="w-4 h-4" />
                    <span>Descargar Cotización PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={enviarWhatsApp}
                    className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-green-600/30"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                    <span>Enviar a Asesor por WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {importantNote && (
        <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4 items-center">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
            <span className="text-amber-600 font-black">!</span>
          </div>
          <p className="text-sm text-amber-900 font-medium italic leading-relaxed">
            <strong>Nota Importante:</strong> {importantNote}
          </p>
        </div>
      )}

      {/* =========================================================
          SECCIÓN DEL FORMULARIO Y TICKET DE COTIZACIÓN
      ========================================================= */}
      {!cotizacionResult ? (
        <div className="p-8 sm:p-10 bg-gradient-to-br from-cyan-50/70 via-white to-teal-50/50 border-2 border-cyan-100 rounded-[2.5rem] shadow-xl shadow-cyan-900/5 space-y-6">
          <div className="max-w-2xl">
            <span className="text-[#168387] text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] block mb-1">
              Registro Oficial (Opcional)
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Ingresa tus Datos para Generar tu Cotización
            </h3>
            <p className="text-slate-500 text-sm font-medium leading-relaxed mt-2">
              Si deseas registrar tu cotización en nuestro sistema para obtener tu número de folio oficial y que un asesor prepare tu pedido automáticamente, completa los siguientes datos. O si lo prefieres, puedes descargar tu PDF o enviar tu cotización por WhatsApp directamente con los botones de arriba sin necesidad de registrarte.
            </p>
          </div>

          {quotaError && (
            <div className="p-5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-900 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 font-bold text-amber-800">
                  !
                </div>
                <div>
                  <h4 className="font-bold text-sm text-amber-950">
                    Límite mensual de 3 cotizaciones alcanzado
                  </h4>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    {quotaError}
                  </p>
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const msg = encodeURIComponent(
                      `¡Hola DARMAX! Rebasé el límite de cotizaciones mensuales en la web y me interesa cotizar: ${model.name}. ¿Podrían brindarme asesoría personalizada?`
                    );
                    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${msg}`, "_blank");
                  }}
                  className="px-5 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-md shadow-green-600/20 transition-all"
                >
                  <span>Contactar Asesor por WhatsApp</span>
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleRegistrarCotizacion} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-[#168387]" />
                  Nombre Completo *
                </label>
                <input
                  required
                  type="text"
                  name="nombre"
                  value={cliente.nombre}
                  onChange={handleInputChange}
                  placeholder="Ej. Carlos Mendoza"
                  className="w-full bg-white border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#24d4da] focus:border-[#24d4da] transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <PhoneIcon className="w-3.5 h-3.5 text-[#168387]" />
                  Teléfono / WhatsApp *
                </label>
                <input
                  required
                  type="tel"
                  name="telefono"
                  value={cliente.telefono}
                  onChange={handleInputChange}
                  placeholder="Ej. 55 1234 5678"
                  className="w-full bg-white border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#24d4da] focus:border-[#24d4da] transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <EnvelopeIcon className="w-3.5 h-3.5 text-[#168387]" />
                  Correo Electrónico *
                </label>
                <input
                  required
                  type="email"
                  name="correo"
                  value={cliente.correo}
                  onChange={handleInputChange}
                  placeholder="carlos@gmail.com"
                  className="w-full bg-white border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#24d4da] focus:border-[#24d4da] transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <MapPinIcon className="w-3.5 h-3.5 text-[#168387]" />
                  Código Postal (CP) *
                </label>
                <input
                  required
                  type="text"
                  name="cp"
                  maxLength={5}
                  value={cliente.cp}
                  onChange={handleInputChange}
                  placeholder="Ej. 03100"
                  className="w-full bg-white border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#24d4da] focus:border-[#24d4da] transition-all shadow-sm"
                />
              </div>

            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-400 font-medium">
                *Tus datos serán utilizados únicamente para generar tu cotización y dar seguimiento personalizado.
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-[#24d4da] to-[#168387] text-white font-black rounded-2xl shadow-xl shadow-cyan-600/20 hover:shadow-cyan-600/35 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 text-xs uppercase tracking-widest flex items-center justify-center gap-3 shrink-0 disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Registrando...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-4 h-4" />
                    <span>Generar Cotización y Ticket</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* VISTA DEL TICKET DE COTIZACIÓN CONFIRMADA */
        <div
          id="ticket-cotizacion"
          className="relative p-8 sm:p-12 bg-white border-2 border-[#24d4da] rounded-[2.5rem] shadow-2xl shadow-cyan-900/10 space-y-8 overflow-hidden"
        >
          {/* Fondo decorativo con textura sutil */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-50 rounded-full blur-[100px] pointer-events-none -mr-20 -mt-20" />

          {/* Encabezado del Ticket */}
          <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b-2 border-dashed border-slate-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#24d4da] to-[#168387] text-white flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <CheckBadgeIcon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#168387] block">
                  Cotización Registrada con Éxito
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tighter">
                  Ticket de Cotización
                </h3>
              </div>
            </div>

            {/* Badge de Número de Cotización */}
            <div className="text-left sm:text-right bg-cyan-50 border border-cyan-200/80 px-5 py-3 rounded-2xl">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#168387] block">
                Número de Cotización
              </span>
              <span className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tighter">
                #{cotizacionResult.folio}
              </span>
            </div>
          </div>

          {/* Aviso al usuario para guardar su número de cotización */}
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3.5 relative z-10">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm shrink-0">
              !
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-amber-950">
                Guarda tu número de cotización: <span className="font-black text-slate-900">#{cotizacionResult.folio}</span>
              </p>
              <p className="text-[11px] sm:text-xs text-amber-800 font-medium mt-0.5">
                Deberás proporcionar este número a tu asesor para cualquier consulta o para dar seguimiento a tu cotización.
              </p>
            </div>
          </div>

          {/* Detalles del Cliente y del Equipo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                Datos del Cliente
              </h4>
              <div className="space-y-1.5 text-sm">
                <p className="font-bold text-slate-900 flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-[#168387]" /> {cliente.nombre}
                </p>
                <p className="text-slate-600 font-medium flex items-center gap-2">
                  <PhoneIcon className="w-4 h-4 text-[#168387]" /> {cliente.telefono}
                </p>
                <p className="text-slate-600 font-medium flex items-center gap-2">
                  <EnvelopeIcon className="w-4 h-4 text-[#168387]" /> {cliente.correo}
                </p>
                <p className="text-slate-600 font-medium flex items-center gap-2">
                  <MapPinIcon className="w-4 h-4 text-[#168387]" /> C.P. {cliente.cp}
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                Resumen de Equipo
              </h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between items-center font-bold text-slate-900">
                  <span>{model.name}</span>
                  <span>${toMoney(precioBaseModelo)} MXN</span>
                </div>
                {selectedExtras.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                      Extras Incluidos ({selectedExtras.length}):
                    </span>
                    {selectedExtras.map((me) => (
                      <div key={me.id} className="flex justify-between text-xs text-slate-600">
                        <span className="truncate pr-2">• {me.extra?.name || me.name}</span>
                        <span className="font-semibold">${toMoney(me.priceOverride ?? me.extra?.basePrice)}</span>
                      </div>
                    ))}
                  </div>
                )}
                {descuentoCupon > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Subtotal</span>
                      <span>${toMoney(subtotalConfirmado)} MXN</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-emerald-600">
                      <span>Cupón ({cuponCodigoAplicado})</span>
                      <span>-${toMoney(descuentoCupon)} MXN</span>
                    </div>
                  </div>
                )}
                <div className="pt-3 border-t-2 border-slate-200 flex justify-between items-center font-black text-slate-950 text-base">
                  <span>Inversión Total:</span>
                  <span className="text-[#168387]">${toMoney(precioTotal)} MXN</span>
                </div>
              </div>
            </div>

          </div>

          {/* Enlace a Cotización Digital en linea (Comentado temporalmente) */}
          {/*
          {cotizacionResult.publicUrl && (
            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-50/80 border border-cyan-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <DocumentTextIcon className="w-6 h-6 text-[#168387] shrink-0" />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">
                    Tu cotización digital está disponible en línea
                  </p>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Puedes consultar o compartir tu cotización oficial en cualquier momento con este enlace.
                  </span>
                </div>
              </div>

              <a
                href={cotizacionResult.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 rounded-xl bg-white border-2 border-[#168387] text-[#168387] text-xs font-black uppercase tracking-wider hover:bg-[#168387] hover:text-white transition-all duration-300 flex items-center gap-2 shrink-0 shadow-sm"
              >
                <span>Ver PDF en Línea</span>
                <ArrowTopRightOnSquareIcon className="w-4 h-4" />
              </a>
            </div>
          )}
          */}

          {/* Recordatorio de consulta en perfil (Comentado temporalmente) */}
          {/*
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <span className="text-xs text-slate-600 font-medium">
              Tu cotización con folio <strong>#{cotizacionResult.folio}</strong> ha sido guardada. Puedes consultarla en cualquier momento desde tu <strong>Perfil de Cliente</strong>.
            </span>
            <a
              href="/perfil"
              className="text-xs font-black text-[#168387] uppercase tracking-wider hover:underline shrink-0"
            >
              Ver en Mi Perfil →
            </a>
          </div>
          */}

          {/* Acciones del Ticket: WhatsApp y Descargas */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <button
              onClick={() => setCotizacionResult(null)}
              className="text-slate-400 hover:text-slate-700 text-xs font-black uppercase tracking-wider transition-colors"
            >
              ← Modificar Datos o Recotizar
            </button>

            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <button
                onClick={generarPDF}
                className="flex-1 sm:flex-none px-6 py-4 rounded-2xl border-2 border-slate-900 text-slate-900 text-xs font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Descargar PDF</span>
              </button>

              <button
                onClick={enviarWhatsApp}
                className="flex-[2] sm:flex-none px-8 py-4 rounded-2xl bg-[#25D366] text-white text-xs font-black uppercase tracking-widest hover:bg-[#20bd5a] hover:shadow-xl hover:shadow-green-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-green-600/20"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                <span>Enviar Cotización a Asesor</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Aviso de Requisitos e Instalación por Scroll */}
      <AnimatePresence>
        {showNoticeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Fondo backdrop oscuro con desenfoque */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseNoticeModal}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
            />

            {/* Tarjeta del Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl shadow-slate-950/25 overflow-hidden z-10 p-6 sm:p-8 text-left space-y-5"
            >
              {/* Botón de cierre X */}
              <button
                type="button"
                onClick={handleCloseNoticeModal}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Cerrar aviso"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>

              {/* Encabezado */}
              <div className="flex items-center gap-3.5 pr-8">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
                  <InformationCircleIcon className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#168387] block">
                    Información Importante
                  </span>
                  <h4 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                    Avisos de Instalación
                  </h4>
                </div>
              </div>

              {/* Bloques de Recordatorio e Importante */}
              <div className="space-y-3.5 pt-1">
                {/* Recordatorio */}
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0" />
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-medium">
                    <strong className="font-bold text-amber-900 block sm:inline">Recordatorio: </strong>
                    Antes de agendar fecha de instalación mandar evidencias de los requisitos cumplidos a un asesor.
                  </p>
                </div>

                {/* Importante */}
                <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200/80 flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#168387] mt-2 shrink-0" />
                  <p className="text-xs sm:text-sm text-cyan-950 leading-relaxed font-medium">
                    <strong className="font-bold text-[#168387] block sm:inline">Importante: </strong>
                    En caso de instalación foránea cotizar mediante el código postal proporcionándolo a un asesor.
                  </p>
                </div>
              </div>

              {/* Botón de acción */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleCloseNoticeModal}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#24d4da] to-[#168387] text-white text-xs font-black uppercase tracking-wider hover:opacity-95 shadow-md shadow-cyan-600/20 transition-all cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
