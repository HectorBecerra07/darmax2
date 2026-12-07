import fs from "fs";
import crypto from "crypto";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import Stripe from "stripe";

dotenv.config({ path: "./.env" });
if (fs.existsSync("./server/.env")) {
  dotenv.config({ path: "./server/.env", override: true });
}

let cachedStripe = null;

/**
 * Devuelve una instancia única de Stripe configurada con STRIPE_SECRET_KEY.
 */
export function getStripeClient() {
  if (cachedStripe) return cachedStripe;
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Falta STRIPE_SECRET_KEY en las variables de entorno.");
  }
  cachedStripe = new Stripe(secretKey, { apiVersion: "2024-06-20" });
  return cachedStripe;
}

function getSigningSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Falta JWT_SECRET para firmar cotizaciones de envío.");
  }
  return secret;
}

/**
 * Normaliza y agrupa artículos recibidos del carrito validando IDs y cantidades enteras > 0.
 */
export function normalizeCartItems(rawCartItems = []) {
  if (!Array.isArray(rawCartItems) || rawCartItems.length === 0) {
    const err = new Error("El carrito está vacío o tiene un formato inválido.");
    err.statusCode = 400;
    throw err;
  }

  const qtyById = new Map();
  for (const item of rawCartItems) {
    const prodId = Number(item?.id);
    const qty = Math.floor(Number(item?.cantidad || 0));
    if (!Number.isInteger(prodId) || prodId <= 0 || !Number.isInteger(qty) || qty <= 0) {
      const err = new Error("El carrito contiene productos o cantidades inválidas.");
      err.statusCode = 400;
      throw err;
    }
    qtyById.set(prodId, (qtyById.get(prodId) || 0) + qty);
  }

  return Array.from(qtyById.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([id, cantidad]) => ({ id, cantidad }));
}

/**
 * Genera una firma determinista del contenido exacto del carrito (id:cantidad).
 */
export function buildCartSignature(normalizedItems = []) {
  const canonical = [...normalizedItems]
    .sort((a, b) => Number(a.id) - Number(b.id))
    .map((i) => `${Number(i.id)}:${Number(i.cantidad)}`)
    .join(",");
  return crypto.createHash("sha256").update(canonical).digest("hex").slice(0, 24);
}

/**
 * Consulta precios reales y existencias desde la BD para los artículos del carrito.
 */
export async function resolveCartFromDb(dbClient, normalizedItems = [], { checkStock = true } = {}) {
  const productIds = normalizedItems.map((i) => i.id);
  const dbProductos = await dbClient.producto.findMany({
    where: { id: { in: productIds } },
    select: {
      id: true,
      nombre: true,
      precio: true,
      stock: true,
      pesoKg: true,
      largoCm: true,
      anchoCm: true,
      altoCm: true,
      consignmentNote: true,
      packageType: true,
    },
  });

  const productById = new Map(dbProductos.map((p) => [p.id, p]));
  const resolvedItems = [];
  let subtotalCents = 0;

  for (const item of normalizedItems) {
    const producto = productById.get(item.id);
    if (!producto) {
      const err = new Error(`El producto #${item.id} ya no existe en el catálogo.`);
      err.statusCode = 404;
      throw err;
    }

    if (checkStock && Number(producto.stock ?? 0) < item.cantidad) {
      const err = new Error(
        `Stock insuficiente para "${producto.nombre}" (disponible: ${producto.stock}, solicitado: ${item.cantidad}).`
      );
      err.statusCode = 409;
      throw err;
    }

    const unitPrice = Number(producto.precio || 0);
    const unitCents = Math.round(unitPrice * 100);
    subtotalCents += unitCents * item.cantidad;

    resolvedItems.push({
      producto,
      productoId: producto.id,
      cantidad: item.cantidad,
      unitPrice,
      unitCents,
    });
  }

  return {
    resolvedItems,
    subtotalCents,
    subtotal: Math.round(subtotalCents) / 100,
    cartSignature: buildCartSignature(normalizedItems),
  };
}

/**
 * Firma una tarifa de envío cotizada en servidor para evitar alteración de costos en el cliente.
 */
export function signShippingRateToken({
  quotationId,
  rateId,
  provider,
  service,
  days,
  total,
  postalCode,
  cartSignature,
}) {
  const totalNum = Number(total || 0);
  if (!Number.isFinite(totalNum) || totalNum < 0) {
    throw new Error("Tarifa de envío inválida para firmar.");
  }

  return jwt.sign(
    {
      typ: "shipping_rate",
      quotationId: quotationId ? String(quotationId) : "",
      rateId: rateId ? String(rateId) : "",
      provider: provider ? String(provider) : null,
      service: service ? String(service) : null,
      days: days != null ? Number(days) : null,
      shippingCents: Math.round(totalNum * 100),
      postalCode: postalCode ? String(postalCode).trim() : "",
      cartSignature: String(cartSignature || ""),
    },
    getSigningSecret(),
    { expiresIn: "45m" }
  );
}

/**
 * Verifica el token firmado de tarifa de envío y valida su correspondencia con carrito y CP.
 */
export function verifyShippingRateToken(
  token,
  { expectedCartSignature, expectedPostalCode } = {}
) {
  if (!token || typeof token !== "string") {
    const err = new Error("Falta la cotización verificada de envío. Vuelve a calcular el envío.");
    err.statusCode = 400;
    throw err;
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getSigningSecret());
  } catch {
    const err = new Error("Tu cotización de envío expiró o es inválida. Calcúlala nuevamente.");
    err.statusCode = 400;
    throw err;
  }

  if (decoded?.typ !== "shipping_rate" || !Number.isInteger(decoded.shippingCents) || decoded.shippingCents < 0) {
    const err = new Error("Token de tarifa de envío inválido.");
    err.statusCode = 400;
    throw err;
  }

  if (expectedCartSignature && decoded.cartSignature !== expectedCartSignature) {
    const err = new Error("Tu carrito cambió después de cotizar el envío. Recalcula el envío antes de pagar.");
    err.statusCode = 409;
    throw err;
  }

  if (
    expectedPostalCode &&
    decoded.postalCode &&
    String(expectedPostalCode).trim() !== decoded.postalCode
  ) {
    const err = new Error("El código postal cambió después de cotizar el envío. Recalcula el envío.");
    err.statusCode = 409;
    throw err;
  }

  return {
    quotationId: decoded.quotationId || "",
    rateId: decoded.rateId || "",
    provider: decoded.provider || null,
    service: decoded.service || null,
    days: decoded.days ?? null,
    shippingCents: decoded.shippingCents,
    shippingTotal: decoded.shippingCents / 100,
    postalCode: decoded.postalCode || "",
    cartSignature: decoded.cartSignature || "",
  };
}
