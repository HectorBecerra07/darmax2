import express from "express";
import prisma from "../prisma.js";
import {
  normalizeCouponCode,
  validateAndCalculateCoupon,
} from "../utils/cuponUtils.js";
import { resolveServerCotizacionPricing } from "../utils/cotizacionPricing.js";

const router = express.Router();

const ALLOWED_SCOPES = new Set(["TODOS", "CONFIGURADOR", "PAQUETES"]);
const ALLOWED_TYPES = new Set(["PORCENTAJE", "MONTO_FIJO"]);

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

  if (tipo === "PORCENTAJE" && valor > 100) {
    return { error: "El porcentaje de descuento no puede ser mayor a 100%." };
  }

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
      descuentoMaximo: tipo === "PORCENTAJE" ? descuentoMaximoRaw : null,
      aplicaEn,
      usosMaximos: usosMaximosRaw,
      fechaInicio,
      fechaExpiracion,
      activo: body.activo !== undefined ? Boolean(body.activo) : true,
    },
  };
}

// GET /api/cupones - Listar todos los cupones (Admin)
router.get("/", async (req, res) => {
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
      contexto = "CONFIGURADOR",
      costos = null,
      extrasSeleccionados = [],
      bundleMeta = null,
    } = req.body || {};

    let authoritativeSubtotal = null;

    if (bundleMeta || costos?.modelId || costos?.modelSlug) {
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
          message: "No se pudo verificar el monto de la cotización.",
        });
      }
      authoritativeSubtotal = numericSubtotal;
    }

    const result = await validateAndCalculateCoupon({
      prismaClient: prisma,
      codigo,
      subtotal: authoritativeSubtotal,
      contexto,
    });

    if (!result.valid) {
      return res.status(result.status).json({
        valid: false,
        message: result.message,
      });
    }

    if (result.descuento <= 0) {
      return res.status(400).json({
        valid: false,
        message: "Este cupón no genera descuento aplicable para esta cotización.",
      });
    }

    return res.json({
      valid: true,
      message: result.message,
      subtotal: result.subtotal,
      descuento: result.descuento,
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
router.post("/", async (req, res) => {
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
router.put("/:id", async (req, res) => {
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
router.delete("/:id", async (req, res) => {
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
