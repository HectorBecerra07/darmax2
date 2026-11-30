export const DEFAULT_BUNDLE_PRICES = {
  "Duo-Emprendedor": {
    AtlantisMaxTouch: { Vending8: 141900, Vending5: 131900 },
    AtlantisTouch: { Vending8: 113900, Vending5: 103900 },
    AtlantisMax: { Vending8: 137900, Vending5: 127900 },
    Atlantis: { Vending8: 109900, Vending5: 99900 },
  },
  Tridente: {
    AtlantisMaxTouch: { Vending5: 152900 },
    AtlantisTouch: { Vending5: 124900 },
    AtlantisMax: { Vending5: 148900 },
    Atlantis: { Vending5: 120900 },
  },
  Megalodon: {
    AtlantisMaxTouch: { Vending8: 162900 },
    AtlantisTouch: { Vending8: 134900 },
    AtlantisMax: { Vending8: 158900 },
    Atlantis: { Vending8: 130900 },
  },
};

const BUNDLE_NAMES = {
  "Duo-Emprendedor": "Paquete Dúo Emprendedor",
  Tridente: "Paquete Tridente",
  Megalodon: "Paquete Megalodón",
};

const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;

export const normalizeBundleKey = (rawId = "") => {
  const clean = String(rawId || "").toLowerCase();
  if (clean.includes("duo")) return "Duo-Emprendedor";
  if (clean.includes("tridente")) return "Tridente";
  if (clean.includes("megalodon")) return "Megalodon";
  return "";
};

export const normalizeModelKey = (slugOrName = "") => {
  const clean = String(slugOrName || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (clean.includes("atlantis") && clean.includes("max") && clean.includes("touch")) {
    return "AtlantisMaxTouch";
  }
  if (clean.includes("atlantis") && clean.includes("touch")) return "AtlantisTouch";
  if (clean.includes("atlantis") && clean.includes("max")) return "AtlantisMax";
  if (clean.includes("atlantis")) return "Atlantis";
  if (clean.includes("vending8") || clean.includes("8")) return "Vending8";
  if (clean.includes("vending5") || clean.includes("5")) return "Vending5";
  return slugOrName;
};

async function getMergedBundlePrices(prismaClient) {
  try {
    const config = await prismaClient.configuration.findUnique({
      where: { key: "bundle_prices" },
    });
    if (config?.value) {
      const parsed = JSON.parse(config.value);
      return {
        ...DEFAULT_BUNDLE_PRICES,
        ...parsed,
        "Duo-Emprendedor": {
          ...DEFAULT_BUNDLE_PRICES["Duo-Emprendedor"],
          ...(parsed["Duo-Emprendedor"] || {}),
        },
        Tridente: {
          ...DEFAULT_BUNDLE_PRICES.Tridente,
          ...(parsed.Tridente || {}),
        },
        Megalodon: {
          ...DEFAULT_BUNDLE_PRICES.Megalodon,
          ...(parsed.Megalodon || {}),
        },
      };
    }
  } catch {
    // Usar tabla por defecto si no existe configuración personalizada
  }
  return DEFAULT_BUNDLE_PRICES;
}

function findMatchingModelExtra(modelExtras = [], item = {}) {
  const meId = item.modelExtraId || item.id || "";
  const extraId = item.extraId || item.extra?.id || "";

  return modelExtras.find(
    (me) =>
      (meId && me.id === String(meId)) ||
      (extraId && (me.extraId === String(extraId) || me.extra?.id === String(extraId)))
  );
}

/**
 * Resuelve y recalcula todos los precios desde la base de datos del servidor
 * ignorando cualquier monto enviado por el cliente.
 */
export async function resolveServerCotizacionPricing({
  prismaClient,
  contexto = "CONFIGURADOR",
  costos = {},
  extrasSeleccionados = [],
  bundleMeta = null,
}) {
  const reqContext = String(contexto || "CONFIGURADOR").toUpperCase();
  const requestedExtras = Array.isArray(extrasSeleccionados) ? extrasSeleccionados : [];

  if (reqContext === "PAQUETES") {
    const bundleKey = normalizeBundleKey(bundleMeta?.bundleId || costos?.modeloNombre);
    if (!bundleKey || !BUNDLE_NAMES[bundleKey]) {
      const err = new Error("El paquete seleccionado no es válido.");
      err.statusCode = 400;
      throw err;
    }

    const aguaSlug = bundleMeta?.aguaSlug ? String(bundleMeta.aguaSlug) : null;
    const limpiezaSlug = bundleMeta?.limpiezaSlug ? String(bundleMeta.limpiezaSlug) : null;
    const mostradorSlug = bundleMeta?.mostradorSlug ? String(bundleMeta.mostradorSlug) : null;

    if (!aguaSlug) {
      const err = new Error("Falta especificar el equipo principal del paquete.");
      err.statusCode = 400;
      throw err;
    }

    const slugs = [aguaSlug, limpiezaSlug, mostradorSlug].filter(Boolean);
    const dbModels = await prismaClient.machineModel.findMany({
      where: { slug: { in: slugs } },
      include: {
        extras: {
          include: { extra: true },
        },
      },
    });

    const modelBySlug = new Map(dbModels.map((m) => [m.slug, m]));
    const aguaModel = modelBySlug.get(aguaSlug);
    if (!aguaModel) {
      const err = new Error("El modelo de vending de agua del paquete no existe.");
      err.statusCode = 400;
      throw err;
    }

    const limpiezaModel = limpiezaSlug ? modelBySlug.get(limpiezaSlug) : null;
    if (limpiezaSlug && !limpiezaModel) {
      const err = new Error("El modelo de vending de limpieza del paquete no existe.");
      err.statusCode = 400;
      throw err;
    }

    const mergedPrices = await getMergedBundlePrices(prismaClient);
    const bundleConfig = mergedPrices[bundleKey] || DEFAULT_BUNDLE_PRICES[bundleKey];
    const aguaKey = normalizeModelKey(aguaModel.slug || aguaModel.name);
    const aguaGroup =
      bundleConfig[aguaKey] ||
      bundleConfig.AtlantisTouch ||
      Object.values(bundleConfig)[0];
    const defaultLimpiezaKey = bundleKey === "Megalodon" ? "Vending8" : "Vending5";
    const limpiezaKey = normalizeModelKey(
      limpiezaModel?.slug || limpiezaModel?.name || defaultLimpiezaKey
    );

    const rawBasePrice =
      typeof aguaGroup?.[limpiezaKey] === "number"
        ? aguaGroup[limpiezaKey]
        : Object.values(aguaGroup || {})[0];

    const precioModelo = roundMoney(Math.max(0, Number(rawBasePrice) || 0));

    const seenKeys = new Set();
    const resolvedExtras = [];

    for (const item of requestedExtras) {
      const ownerSlug = item?.modelSlug ? String(item.modelSlug) : null;
      const targetModel = ownerSlug ? modelBySlug.get(ownerSlug) : null;

      let matched = targetModel
        ? findMatchingModelExtra(targetModel.extras, item)
        : null;

      if (!matched) {
        for (const candidateModel of dbModels) {
          matched = findMatchingModelExtra(candidateModel.extras, item);
          if (matched) break;
        }
      }

      if (!matched) {
        const err = new Error("Uno de los extras seleccionados no pertenece al paquete.");
        err.statusCode = 400;
        throw err;
      }

      const dedupKey = `${matched.modelId}:${matched.id}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      const unitPrice = roundMoney(
        Math.max(0, Number(matched.priceOverride ?? matched.extra?.basePrice ?? 0))
      );
      const labelSuffix = item?.modelType ? ` (${item.modelType})` : "";

      resolvedExtras.push({
        id: matched.id,
        extraId: matched.extraId,
        name: `${matched.extra?.name || "Componente extra"}${labelSuffix}`,
        basePrice: unitPrice,
      });
    }

    const precioExtras = roundMoney(
      resolvedExtras.reduce((acc, e) => acc + e.basePrice, 0)
    );
    const subtotal = roundMoney(precioModelo + precioExtras);

    return {
      modeloNombre: BUNDLE_NAMES[bundleKey],
      precioModelo,
      precioExtras,
      subtotal,
      resolvedExtras,
    };
  }

  // Contexto: CONFIGURADOR individual
  const modelId = costos?.modelId ? String(costos.modelId) : null;
  const modelSlug = costos?.modelSlug ? String(costos.modelSlug) : null;

  if (!modelId && !modelSlug) {
    const err = new Error("Se requiere identificar el modelo del catálogo para cotizar.");
    err.statusCode = 400;
    throw err;
  }

  const orConditions = [];
  if (modelId) orConditions.push({ id: modelId });
  if (modelSlug) orConditions.push({ slug: modelSlug });

  const dbModel = await prismaClient.machineModel.findFirst({
    where: { OR: orConditions },
    include: {
      extras: {
        include: { extra: true },
      },
    },
  });

  if (!dbModel) {
    const err = new Error("El modelo seleccionado no existe en el catálogo.");
    err.statusCode = 400;
    throw err;
  }

  const precioModelo = roundMoney(Math.max(0, Number(dbModel.basePrice) || 0));
  const seenExtraIds = new Set();
  const resolvedExtras = [];

  for (const item of requestedExtras) {
    const matched = findMatchingModelExtra(dbModel.extras, item);
    if (!matched) {
      const err = new Error("Uno de los extras seleccionados no es válido para este equipo.");
      err.statusCode = 400;
      throw err;
    }

    if (seenExtraIds.has(matched.id)) continue;
    seenExtraIds.add(matched.id);

    const unitPrice = roundMoney(
      Math.max(0, Number(matched.priceOverride ?? matched.extra?.basePrice ?? 0))
    );

    resolvedExtras.push({
      id: matched.id,
      extraId: matched.extraId,
      name: matched.extra?.name || "Componente extra",
      basePrice: unitPrice,
    });
  }

  const precioExtras = roundMoney(
    resolvedExtras.reduce((acc, e) => acc + e.basePrice, 0)
  );
  const subtotal = roundMoney(precioModelo + precioExtras);

  return {
    modeloNombre: dbModel.name,
    precioModelo,
    precioExtras,
    subtotal,
    resolvedExtras,
  };
}
