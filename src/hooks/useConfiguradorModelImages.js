import { useEffect, useMemo, useState } from "react";
import {
  getCachedConfiguradorModels,
  getConfiguradorModels,
} from "../services/configuradorService";
import { optimizeCloudinaryUrl } from "../utils/cloudinary";

const FALLBACK_IMAGES = {
  atlantisTouch: "/img/vendings/vending_touch.webp",
  atlantisTouchMax: "/img/vendings/vending_touch_max.webp",
  atlantisTradicional: "/img/vendings/vending_tradicional.webp",
  atlantisTradicionalMax: "/img/vendings/vending_tradicional max.webp",
  mostradorTradicional: "/img/fachadas/fachada-mostrador.webp",
  mostradorOsmosis: "/img/fachadas/fachada-mostrador.webp",
  clean5: "/img/fachadas/fachada-limpieza.webp",
  clean8: "/img/fachadas/fachada-limpieza.webp",
};

function normalizeImageUrl(url, width = 700) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return optimizeCloudinaryUrl(trimmed, width);
  }
  const normalized = trimmed.replace(/\\/g, "/");
  return normalized.startsWith("/") ? normalized : `/${normalized}`;
}

function normalizeText(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Extrae la imagen de presentación de un modelo con la misma prioridad que WizardGeneral y Step1SelectModel:
 * 1) isSecondary / context === "SECONDARY"  2) context === "CAROUSEL"  3) primera imagen (si no es presentación estricta).
 * Cuando `presentationOnly` es true (vendings de agua), ignora fotos de tinacos (TINACO/MODEL_BASE).
 */
function pickModelImage(model, width = 700, { presentationOnly = false } = {}) {
  if (!model || !Array.isArray(model.images) || model.images.length === 0) {
    return null;
  }

  const secondary = model.images.find(
    (img) => (img?.isSecondary || img?.context === "SECONDARY") && img?.url
  );
  if (secondary) return normalizeImageUrl(secondary.url, width);

  const carousel = model.images.find((img) => img?.context === "CAROUSEL" && img?.url);
  if (carousel) return normalizeImageUrl(carousel.url, width);

  if (presentationOnly) {
    return null;
  }

  const first = model.images.find((img) => img?.url);
  if (first) return normalizeImageUrl(first.url, width);

  return null;
}

function resolveImagesFromModels(allModels) {
  const models = Array.isArray(allModels) ? allModels : [];

  const waterVending = models.filter((m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""}`);
    return (
      (raw.includes("atlantis") || m?.isAtlantis) &&
      !raw.includes("vending5") &&
      !raw.includes("vending8") &&
      !raw.includes("limpieza") &&
      !raw.includes("clean")
    );
  });

  const isMaxModel = (m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""} ${m?.description || ""}`);
    return raw.includes("max") || raw.includes("osmosis");
  };

  const isTouchModel = (m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""}`);
    return m?.vendingType === "TOUCH" || raw.includes("touch");
  };

  const isTradModel = (m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""}`);
    return m?.vendingType === "TRADICIONAL" || (!isTouchModel(m) && raw.includes("tradicional"));
  };

  const hasPresentationImage = (m) =>
    Boolean(pickModelImage(m, 700, { presentationOnly: true }));

  const atlantisTouchMaxModel =
    waterVending.find((m) => isTouchModel(m) && isMaxModel(m) && hasPresentationImage(m)) ||
    waterVending.find((m) => isTouchModel(m) && hasPresentationImage(m));
  const atlantisTouchModel =
    waterVending.find((m) => isTouchModel(m) && !isMaxModel(m) && hasPresentationImage(m)) ||
    atlantisTouchMaxModel;
  const atlantisTradMaxModel =
    waterVending.find((m) => isTradModel(m) && isMaxModel(m) && hasPresentationImage(m)) ||
    waterVending.find((m) => isTradModel(m) && hasPresentationImage(m));
  const atlantisTradModel =
    waterVending.find((m) => isTradModel(m) && !isMaxModel(m) && hasPresentationImage(m)) ||
    atlantisTradMaxModel;

  const mostradorModels = models.filter((m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""}`);
    return (
      raw.includes("mostrador") ||
      raw.includes("neptuno") ||
      raw.includes("poseidon") ||
      raw.includes("purificadora")
    );
  });

  const isOsmosisMostrador = (m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""} ${m?.description || ""}`);
    return raw.includes("osmosis") || raw.includes("aplus") || raw.includes("oi") || raw.includes("max");
  };

  const mostradorOsmosisModel =
    mostradorModels.find((m) => isOsmosisMostrador(m)) || mostradorModels[0];
  const mostradorTradModel =
    mostradorModels.find((m) => !isOsmosisMostrador(m)) || mostradorModels[0];

  const cleanModels = models.filter((m) => {
    const raw = normalizeText(`${m?.slug || ""} ${m?.name || ""}`);
    return (
      raw === "vending5" ||
      raw === "vending8" ||
      raw.includes("vending5") ||
      raw.includes("vending8") ||
      raw.includes("limpieza") ||
      raw.includes("clean")
    );
  });

  const clean8Model =
    cleanModels.find((m) => normalizeText(`${m?.slug || ""} ${m?.name || ""}`).includes("8")) ||
    cleanModels[0];
  const clean5Model =
    cleanModels.find((m) => normalizeText(`${m?.slug || ""} ${m?.name || ""}`).includes("5")) ||
    cleanModels[0];

  const atlantisTouchImg =
    pickModelImage(atlantisTouchModel, 700, { presentationOnly: true }) ||
    FALLBACK_IMAGES.atlantisTouch;
  const atlantisTouchMaxImg =
    pickModelImage(atlantisTouchMaxModel, 700, { presentationOnly: true }) ||
    FALLBACK_IMAGES.atlantisTouchMax;
  const atlantisTradImg =
    pickModelImage(atlantisTradModel, 700, { presentationOnly: true }) ||
    FALLBACK_IMAGES.atlantisTradicional;
  const atlantisTradMaxImg =
    pickModelImage(atlantisTradMaxModel, 700, { presentationOnly: true }) ||
    FALLBACK_IMAGES.atlantisTradicionalMax;

  const mostradorTradImg =
    pickModelImage(mostradorTradModel) ||
    pickModelImage(mostradorOsmosisModel) ||
    FALLBACK_IMAGES.mostradorTradicional;
  const mostradorOsmosisImg =
    pickModelImage(mostradorOsmosisModel) ||
    mostradorTradImg ||
    FALLBACK_IMAGES.mostradorOsmosis;

  const clean8Img =
    pickModelImage(clean8Model) || pickModelImage(clean5Model) || FALLBACK_IMAGES.clean8;
  const clean5Img =
    pickModelImage(clean5Model) || clean8Img || FALLBACK_IMAGES.clean5;

  return {
    atlantisTouch: atlantisTouchImg,
    atlantisTouchMax: atlantisTouchMaxImg,
    atlantisTradicional: atlantisTradImg,
    atlantisTradicionalMax: atlantisTradMaxImg,
    mostradorTradicional: mostradorTradImg,
    mostradorOsmosis: mostradorOsmosisImg,
    clean5: clean5Img,
    clean8: clean8Img,
  };
}

/**
 * Hook compartido que reutiliza los mismos modelos cacheados del configurador (WizardGeneral)
 * para mostrar siempre las imágenes vigentes de cada máquina en las páginas informativas.
 */
export function useConfiguradorModelImages() {
  const [models, setModels] = useState(() => getCachedConfiguradorModels() || []);

  useEffect(() => {
    let active = true;
    getConfiguradorModels()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setModels(data);
        }
      })
      .catch(() => {
        // Mantiene respaldos locales si la API no responde
      });
    return () => {
      active = false;
    };
  }, []);

  return useMemo(() => resolveImagesFromModels(models), [models]);
}
