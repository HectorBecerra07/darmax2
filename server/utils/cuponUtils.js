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
 * Calcula el descuento aplicable en MXN según el tipo de cupón y el subtotal.
 */
export function computeCouponDiscount({ tipo, valor, descuentoMaximo, subtotal }) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const safeValor = Math.max(0, Number(valor) || 0);

  if (safeSubtotal <= 0 || safeValor <= 0) {
    return {
      subtotal: roundMoney(safeSubtotal),
      descuento: 0,
      totalFinal: roundMoney(safeSubtotal),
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
  const totalFinal = roundMoney(Math.max(0, safeSubtotal - descuento));

  return {
    subtotal: roundMoney(safeSubtotal),
    descuento,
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
  contexto = "CONFIGURADOR",
}) {
  const normalizedCode = normalizeCouponCode(codigo);
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);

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
  if (scope !== "TODOS" && scope !== reqContext) {
    const scopeLabel =
      scope === "PAQUETES" ? "paquetes y combos" : "el configurador de equipos";
    return {
      valid: false,
      status: 400,
      message: `El cupón "${normalizedCode}" aplica únicamente para ${scopeLabel}.`,
    };
  }

  if (cupon.montoMinimo > 0 && safeSubtotal < cupon.montoMinimo) {
    return {
      valid: false,
      status: 400,
      message: `Este cupón requiere una inversión mínima de $${formatMoneyMXN(cupon.montoMinimo)} MXN.`,
    };
  }

  const { subtotal: calcSubtotal, descuento, totalFinal } = computeCouponDiscount({
    tipo: cupon.tipo,
    valor: cupon.valor,
    descuentoMaximo: cupon.descuentoMaximo,
    subtotal: safeSubtotal,
  });

  return {
    valid: true,
    status: 200,
    cupon,
    subtotal: calcSubtotal,
    descuento,
    totalFinal,
    message:
      cupon.tipo === "PORCENTAJE"
        ? `Cupón ${cupon.codigo} aplicado (${cupon.valor}% de descuento).`
        : `Cupón ${cupon.codigo} aplicado (-$${formatMoneyMXN(descuento)} MXN).`,
  };
}
