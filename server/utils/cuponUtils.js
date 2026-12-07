export const normalizeCouponCode = (codigo = "") =>
  String(codigo || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;

const formatMoneyMXN = (val) =>
  Number(val || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

/**
 * Calcula el descuento aplicable en MXN según el tipo de cupón, subtotal y envío.
 */
export function computeCouponDiscount({
  tipo,
  valor,
  descuentoMaximo,
  subtotal,
  shippingTotal = 0,
}) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const safeShipping = Math.max(0, Number(shippingTotal) || 0);
  const safeValor = Math.max(0, Number(valor) || 0);

  if (safeValor <= 0) {
    return {
      subtotal: roundMoney(safeSubtotal),
      shippingTotal: roundMoney(safeShipping),
      descuento: 0,
      descuentoEnvio: 0,
      totalFinal: roundMoney(safeSubtotal + safeShipping),
    };
  }

  if (tipo === "ENVIO") {
    let rawShipDiscount = (safeShipping * Math.min(safeValor, 100)) / 100;
    const cap = Number(descuentoMaximo);
    if (cap > 0) {
      rawShipDiscount = Math.min(rawShipDiscount, cap);
    }
    const descuentoEnvio = roundMoney(Math.min(rawShipDiscount, safeShipping));
    const totalFinal = roundMoney(safeSubtotal + Math.max(0, safeShipping - descuentoEnvio));

    return {
      subtotal: roundMoney(safeSubtotal),
      shippingTotal: roundMoney(safeShipping),
      descuento: 0,
      descuentoEnvio,
      totalFinal,
    };
  }

  if (safeSubtotal <= 0) {
    return {
      subtotal: 0,
      shippingTotal: roundMoney(safeShipping),
      descuento: 0,
      descuentoEnvio: 0,
      totalFinal: roundMoney(safeShipping),
    };
  }

  let rawDiscount = 0;
  if (tipo === "PORCENTAJE") {
    rawDiscount = (safeSubtotal * Math.min(safeValor, 100)) / 100;
    const cap = Number(descuentoMaximo);
    if (cap > 0) {
      rawDiscount = Math.min(rawDiscount, cap);
    }
  } else {
    rawDiscount = safeValor;
  }

  const descuento = roundMoney(Math.min(rawDiscount, safeSubtotal));
  const totalFinal = roundMoney(Math.max(0, safeSubtotal - descuento) + safeShipping);

  return {
    subtotal: roundMoney(safeSubtotal),
    shippingTotal: roundMoney(safeShipping),
    descuento,
    descuentoEnvio: 0,
    totalFinal,
  };
}

/**
 * Valida reglas de vigencia, uso, contexto y monto mínimo de un cupón en BD.
 */
export async function validateAndCalculateCoupon({
  prismaClient,
  codigo,
  subtotal,
  shippingTotal = 0,
  contexto = "CONFIGURADOR",
}) {
  const normalizedCode = normalizeCouponCode(codigo);
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const safeShipping = Math.max(0, Number(shippingTotal) || 0);

  if (!normalizedCode) {
    return {
      valid: false,
      status: 400,
      message: "Ingresa un código de cupón válido.",
    };
  }

  const cupon = await prismaClient.cupon.findUnique({
    where: { codigo: normalizedCode },
  });

  if (!cupon) {
    return {
      valid: false,
      status: 404,
      message: `El cupón "${normalizedCode}" no existe.`,
    };
  }

  if (!cupon.activo) {
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" no está activo actualmente.`,
    };
  }

  const now = new Date();
  if (cupon.fechaInicio && new Date(cupon.fechaInicio) > now) {
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" aún no inicia su vigencia.`,
    };
  }

  if (cupon.fechaExpiracion && new Date(cupon.fechaExpiracion) < now) {
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" ha expirado.`,
    };
  }

  if (cupon.usosMaximos != null && cupon.usosActuales >= cupon.usosMaximos) {
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" alcanzó su límite máximo de usos.`,
    };
  }

  const scope = (cupon.aplicaEn || "TODOS").toUpperCase();
  const reqContext = String(contexto || "CONFIGURADOR").toUpperCase();

  if (cupon.tipo === "ENVIO" && reqContext !== "TIENDA") {
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" aplica únicamente para envíos de la Tienda.`,
    };
  }

  if (scope !== "TODOS" && scope !== reqContext) {
    const scopeLabels = {
      TIENDA: "la Tienda de Productos",
      PAQUETES: "paquetes y combos",
      CONFIGURADOR: "el configurador de equipos",
    };
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" aplica únicamente para ${scopeLabels[scope] || scope}.`,
    };
  }

  if (cupon.montoMinimo > 0 && safeSubtotal < cupon.montoMinimo) {
    const labelMin = reqContext === "TIENDA" ? "una compra mínima" : "una inversión mínima";
    return {
      valid: false,
      status: 400,
      message: `Este cupón requiere ${labelMin} de $${formatMoneyMXN(cupon.montoMinimo)} MXN.`,
    };
  }

  const {
    subtotal: calcSubtotal,
    shippingTotal: calcShipping,
    descuento,
    descuentoEnvio,
    totalFinal,
  } = computeCouponDiscount({
    tipo: cupon.tipo,
    valor: cupon.valor,
    descuentoMaximo: cupon.descuentoMaximo,
    subtotal: safeSubtotal,
    shippingTotal: safeShipping,
  });

  const pendingShipping = cupon.tipo === "ENVIO" && safeShipping <= 0;

  let message = "";
  if (cupon.tipo === "ENVIO") {
    const pct = Math.min(cupon.valor, 100);
    const capText =
      cupon.descuentoMaximo > 0
        ? ` (tope $${formatMoneyMXN(cupon.descuentoMaximo)} MXN)`
        : "";
    message = pendingShipping
      ? `Cupón ${cupon.codigo} verificado (${pct}% en envío${capText}). Calcula tu envío en el Paso 2 para aplicarlo.`
      : `Cupón ${cupon.codigo} aplicado: -$${formatMoneyMXN(descuentoEnvio)} MXN en tu envío.`;
  } else if (cupon.tipo === "PORCENTAJE") {
    message = `Cupón ${cupon.codigo} aplicado (${cupon.valor}% de descuento).`;
  } else {
    message = `Cupón ${cupon.codigo} aplicado (-$${formatMoneyMXN(descuento)} MXN).`;
  }

  return {
    valid: true,
    status: 200,
    cupon,
    subtotal: calcSubtotal,
    shippingTotal: calcShipping,
    descuento,
    descuentoEnvio,
    pendingShipping,
    totalFinal,
    message,
  };
}
