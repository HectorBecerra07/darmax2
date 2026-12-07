import express from "express";
import prisma from "../prisma.js";
import adminAuthMiddleware from "../middleware/adminAuth.js";
import {
  normalizeCouponCode,
  validateAndCalculateCoupon,
} from "../utils/cuponUtils.js";
import { resolveServerCotizacionPricing } from "../utils/cotizacionPricing.js";
import { normalizeCartItems, resolveCartFromDb } from "../utils/checkoutSecurity.js";

const router = express.Router();

const ALLOWED_SCOPES = new Set(["TODOS", "TIENDA", "CONFIGURADOR", "PAQUETES"]);
const ALLOWED_TYPES = new Set(["PORCENTAJE", "MONTO_FIJO", "ENVIO"]);

function parseOptionalDate(val, endOfDay = false) {
  if (!val) return null;
  const date = new Date(val);
  if (Number.isNaN(date.getTime())) return null;
  if (endOfDay && typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
}

function parseCouponPayload(body = {}) {
  const codigo = normalizeCouponCode(body.codigo);
  const tipo = ALLOWED_TYPES.has(body.tipo) ? body.tipo : "PORCENTAJE";
  const valor = Number(body.valor);
  const montoMinimo = Math.max(0, Number(body.montoMinimo) || 0);
  const descuentoMaximoRaw =
    body.descuentoMaximo === "" || body.descuentoMaximo == null
      ? null
      : Number(body.descuentoMaximo);
  const usosMaximosRaw =
    body.usosMaximos === "" || body.usosMaximos == null
      ? null
      : parseInt(body.usosMaximos, 10);
  const aplicaEn = ALLOWED_SCOPES.has(String(body.aplicaEn || "").toUpperCase())
    ? String(body.aplicaEn).toUpperCase()
    : "TODOS";

  if (!codigo || codigo.length < 3) {
    return { error: "El código debe tener al menos 3 caracteres." };
  }

  if (!Number.isFinite(valor) || valor <= 0) {
    return { error: "El valor del descuento debe ser mayor a 0." };
  }

  if ((tipo === "PORCENTAJE" || tipo === "ENVIO") && valor > 100) {
    return { error: "El porcentaje de descuento no puede ser mayor a 100%." };
  }

  const finalScope = tipo === "ENVIO" ? "TIENDA" : aplicaEn;

  if (descuentoMaximoRaw !== null && (!Number.isFinite(descuentoMaximoRaw) || descuentoMaximoRaw <= 0)) {
    return { error: "El tope máximo de descuento debe ser mayor a 0." };
  }

  if (usosMaximosRaw !== null && (!Number.isInteger(usosMaximosRaw) || usosMaximosRaw <= 0)) {
    return { error: "El límite de usos debe ser un número entero positivo." };
  }

  const fechaInicio = parseOptionalDate(body.fechaInicio, false);
  const fechaExpiracion = parseOptionalDate(body.fechaExpiracion, true);

  if (fechaInicio && fechaExpiracion && fechaExpiracion < fechaInicio) {
    return { error: "La fecha de expiración no puede ser anterior a la fecha de inicio." };
  }

  return {
    data: {
      codigo,
      descripcion: typeof body.descripcion === "string" ? body.descripcion.trim() || null : null,
      tipo,
      valor,
      montoMinimo,
      descuentoMaximo:
        tipo === "PORCENTAJE" || tipo === "ENVIO" ? descuentoMaximoRaw : null,
      aplicaEn: finalScope,
      usosMaximos: usosMaximosRaw,
      fechaInicio,
      fechaExpiracion,
      activo: body.activo !== undefined ? Boolean(body.activo) : true,
    },
  };
}

// GET /api/cupones/disponibles - Listar cupones activos y vigentes visibles para clientes
router.get("/disponibles", async (req, res) => {
  try {
    const now = new Date();
    const candidates = await prisma.cupon.findMany({
      where: {
        activo: true,
        AND: [
          { OR: [{ fechaInicio: null }, { fechaInicio: { lte: now } }] },
          { OR: [{ fechaExpiracion: null }, { fechaExpiracion: { gte: now } }] },
        ],
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        codigo: true,
        descripcion: true,
        tipo: true,
        valor: true,
        montoMinimo: true,
        descuentoMaximo: true,
        aplicaEn: true,
        usosMaximos: true,
        usosActuales: true,
        fechaInicio: true,
        fechaExpiracion: true,
      },
    });

    const disponibles = candidates.filter(
      (c) => c.usosMaximos == null || c.usosActuales < c.usosMaximos
    );

    res.json({ success: true, cupones: disponibles });
  } catch (error) {
    console.error("Error listando cupones disponibles:", error);
    res.status(500).json({ message: "No se pudieron cargar los cupones disponibles." });
  }
});

// GET /api/cupones - Listar todos los cupones (Admin)
router.get("/", adminAuthMiddleware, async (req, res) => {
  try {
    const cupones = await prisma.cupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(cupones);
  } catch (error) {
    console.error("Error listando cupones:", error);
    res.status(500).json({ message: "No se pudieron cargar los cupones." });
  }
});

// POST /api/cupones/validar - Validar un cupón y calcular descuento usando precios reales del servidor
router.post("/validar", async (req, res) => {
  try {
    const {
      codigo,
      subtotal: rawSubtotal,
      shippingTotal: rawShippingTotal = 0,
      cartItems = null,
      contexto = "CONFIGURADOR",
      costos = null,
      extrasSeleccionados = [],
      bundleMeta = null,
    } = req.body || {};

    let authoritativeSubtotal = null;
    const reqContext = String(contexto || "CONFIGURADOR").toUpperCase();

    if (reqContext === "TIENDA" && Array.isArray(cartItems) && cartItems.length > 0) {
      const normalized = normalizeCartItems(cartItems);
      const cartData = await resolveCartFromDb(prisma, normalized, { checkStock: true });
      authoritativeSubtotal = cartData.subtotal;
    } else if (bundleMeta || costos?.modelId || costos?.modelSlug) {
      const pricing = await resolveServerCotizacionPricing({
        prismaClient: prisma,
        contexto,
        costos,
        extrasSeleccionados,
        bundleMeta,
      });
      authoritativeSubtotal = pricing.subtotal;
    } else {
      const numericSubtotal = Number(rawSubtotal);
      if (!Number.isFinite(numericSubtotal) || numericSubtotal <= 0) {
        return res.status(400).json({
          valid: false,
          message: "No se pudo verificar el monto de la operación.",
        });
      }
      authoritativeSubtotal = numericSubtotal;
    }

    const result = await validateAndCalculateCoupon({
      prismaClient: prisma,
      codigo,
      subtotal: authoritativeSubtotal,
      shippingTotal: Number(rawShippingTotal) || 0,
      contexto: reqContext,
    });

    if (!result.valid) {
      return res.status(result.status).json({
        valid: false,
        message: result.message,
      });
    }

    if (!result.pendingShipping && result.descuento <= 0 && result.descuentoEnvio <= 0) {
      return res.status(400).json({
        valid: false,
        message: "Este cupón no genera descuento aplicable para esta compra.",
      });
    }

    return res.json({
      valid: true,
      message: result.message,
      subtotal: result.subtotal,
      shippingTotal: result.shippingTotal,
      descuento: result.descuento,
      descuentoEnvio: result.descuentoEnvio,
      pendingShipping: Boolean(result.pendingShipping),
      totalFinal: result.totalFinal,
      cupon: {
        id: result.cupon.id,
        codigo: result.cupon.codigo,
        descripcion: result.cupon.descripcion,
        tipo: result.cupon.tipo,
        valor: result.cupon.valor,
        montoMinimo: result.cupon.montoMinimo,
        descuentoMaximo: result.cupon.descuentoMaximo,
        aplicaEn: result.cupon.aplicaEn,
      },
    });
  } catch (error) {
    console.error("Error validando cupón:", error);
    res.status(error.statusCode || 500).json({
      valid: false,
      message: error.statusCode ? error.message : "Error interno al validar el cupón.",
    });
  }
});

// POST /api/cupones - Crear cupón
router.post("/", adminAuthMiddleware, async (req, res) => {
  try {
    const parsed = parseCouponPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    const existing = await prisma.cupon.findUnique({
      where: { codigo: parsed.data.codigo },
    });
    if (existing) {
      return res.status(409).json({
        message: `Ya existe un cupón con el código "${parsed.data.codigo}".`,
      });
    }

    const created = await prisma.cupon.create({ data: parsed.data });
    res.status(201).json(created);
  } catch (error) {
    console.error("Error creando cupón:", error);
    res.status(500).json({ message: "Error al crear el cupón." });
  }
});

// PUT /api/cupones/:id - Actualizar cupón (o activar/desactivar)
router.put("/:id", adminAuthMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const current = await prisma.cupon.findUnique({ where: { id } });
    if (!current) {
      return res.status(404).json({ message: "Cupón no encontrado." });
    }

    // Si solo viene { activo: boolean }, hacer toggle rápido
    const keys = Object.keys(req.body || {});
    if (keys.length === 1 && keys[0] === "activo") {
      const updated = await prisma.cupon.update({
        where: { id },
        data: { activo: Boolean(req.body.activo) },
      });
      return res.json(updated);
    }

    const parsed = parseCouponPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    if (parsed.data.codigo !== current.codigo) {
      const duplicate = await prisma.cupon.findUnique({
        where: { codigo: parsed.data.codigo },
      });
      if (duplicate) {
        return res.status(409).json({
          message: `Ya existe otro cupón con el código "${parsed.data.codigo}".`,
        });
      }
    }

    const updated = await prisma.cupon.update({
      where: { id },
      data: parsed.data,
    });
    res.json(updated);
  } catch (error) {
    console.error("Error actualizando cupón:", error);
    res.status(500).json({ message: "Error al actualizar el cupón." });
  }
});

// DELETE /api/cupones/:id - Eliminar cupón
router.delete("/:id", adminAuthMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.cupon.delete({ where: { id } });
    res.json({ success: true, message: "Cupón eliminado." });
  } catch (error) {
    console.error("Error eliminando cupón:", error);
    res.status(500).json({ message: "No se pudo eliminar el cupón." });
  }
});

export default router;
