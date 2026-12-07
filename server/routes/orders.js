import express from "express";
import { createSkydropxLabel } from "./shipping.js";
import { sendOrderConfirmationEmail } from "./orderEmail.js";
import prisma from "../prisma.js";
import authMiddleware from "../middleware/auth.js";
import adminAuthMiddleware from "../middleware/adminAuth.js";
import {
  buildCartSignature,
  getStripeClient,
  normalizeCartItems,
  verifyShippingRateToken,
} from "../utils/checkoutSecurity.js";

const router = express.Router();


/**
 * POST /api/orders/confirm
 * Se llama DESPUÉS de que Stripe confirma el pago.
 */
router.post("/confirm", async (req, res) => {
  try {
    const {
      paymentIntentId,
      shippingAddress,
      cartItems,
      rateToken,
      userId,
    } = req.body || {};

    if (!paymentIntentId) {
      return res.status(400).json({ error: "Falta paymentIntentId." });
    }
    if (!shippingAddress) {
      return res.status(400).json({ error: "Faltan datos de envío." });
    }

    const cleanPaymentIntentId = String(paymentIntentId).trim();

    // Idempotencia: evitar pedidos duplicados o doble descuento de stock ante reintentos
    const existingPedido = await prisma.pedido.findUnique({
      where: { paymentIntentId: cleanPaymentIntentId },
      select: { id: true, orden: true },
    });
    if (existingPedido) {
      return res.status(200).json({
        ok: true,
        alreadyConfirmed: true,
        message: "Este pago ya había sido confirmado previamente.",
        pedido: existingPedido,
      });
    }

    // 1. Verificar pago directamente en Stripe (estado, moneda y metadata firmada por nuestro backend)
    const stripe = getStripeClient();
    let paymentIntent;
    try {
      paymentIntent = await stripe.paymentIntents.retrieve(cleanPaymentIntentId);
    } catch {
      return res.status(400).json({
        error: "La referencia de pago no es válida o no existe en Stripe.",
      });
    }

    if (!paymentIntent || paymentIntent.status !== "succeeded") {
      return res.status(402).json({
        error: "El pago aún no ha sido confirmado por Stripe.",
      });
    }

    if (String(paymentIntent.currency || "").toLowerCase() !== "mxn") {
      return res.status(400).json({ error: "Moneda de pago inválida." });
    }

    const normalizedItems = normalizeCartItems(cartItems);
    const currentCartSignature = buildCartSignature(normalizedItems);
    const piMeta = paymentIntent.metadata || {};

    if (!piMeta.cartSignature || piMeta.cartSignature !== currentCartSignature) {
      return res.status(409).json({
        error: "Los productos confirmados no coinciden con los productos cobrados en Stripe.",
      });
    }

    // Validar tarifa de envío desde rateToken firmado o metadata inmutable de Stripe
    let verifiedRate = null;
    if (rateToken) {
      verifiedRate = verifyShippingRateToken(rateToken, {
        expectedCartSignature: currentCartSignature,
      });
    }

    const piShippingCents = Number(piMeta.shippingCents);
    if (!Number.isInteger(piShippingCents) || piShippingCents < 0) {
      return res.status(400).json({
        error: "Falta información verificada de envío en la transacción.",
      });
    }

    if (verifiedRate && verifiedRate.shippingCents !== piShippingCents) {
      return res.status(409).json({
        error: "El costo de envío no coincide con el monto autorizado en Stripe.",
      });
    }

    const shippingCost = piShippingCents / 100;
    const quotationId = verifiedRate?.quotationId || piMeta.quotationId || "";
    const rateId = verifiedRate?.rateId || piMeta.rateId || "";
    const rateProvider = verifiedRate?.provider || piMeta.rateProvider || null;
    const rateService = verifiedRate?.service || piMeta.rateService || null;
    const rateDays =
      verifiedRate?.days ?? (piMeta.rateDays !== "" && piMeta.rateDays != null ? Number(piMeta.rateDays) : null);

    const userIdInt = userId ? Number(userId) : null;
    const direccionCompleta = String(shippingAddress.calle || "").trim();

    // 2. Validar stock en BD, verificar monto real cobrado en Stripe, descontar atómicamente y crear Pedido
    const pedido = await prisma.$transaction(async (tx) => {
      const productIds = normalizedItems.map((i) => i.id);
      const dbProductos = await tx.producto.findMany({
        where: { id: { in: productIds } },
        select: { id: true, nombre: true, precio: true, stock: true },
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

        const unitPrice = Number(producto.precio || 0);
        subtotalCents += Math.round(unitPrice * 100) * item.cantidad;
        resolvedItems.push({ productoId: item.id, cantidad: item.cantidad, precioAlComprar: unitPrice });
      }

      const piDescuentoProdCents = Math.max(0, Number(piMeta.descuentoProductoCents || 0));
      const piDescuentoEnvioCents = Math.max(0, Number(piMeta.descuentoEnvioCents || 0));
      const piCuponId = piMeta.cuponId ? String(piMeta.cuponId).trim() : null;
      const piCuponCodigo = piMeta.cuponCodigo ? String(piMeta.cuponCodigo).trim() : null;

      const netProductsCents = Math.max(0, subtotalCents - piDescuentoProdCents);
      const netShippingCents = Math.max(0, piShippingCents - piDescuentoEnvioCents);
      const expectedTotalCents = netProductsCents + netShippingCents;
      const paidCents = Number(paymentIntent.amount_received || paymentIntent.amount || 0);

      if (Math.abs(Number(paymentIntent.amount) - expectedTotalCents) > 1 || paidCents < expectedTotalCents - 1) {
        const err = new Error(
          "El monto pagado en Stripe no coincide con el precio actual de los productos, cupón y envío."
        );
        err.statusCode = 409;
        throw err;
      }

      // Incrementar uso del cupón atómicamente si se aplicó uno
      let verifiedCuponId = null;
      if (piCuponId) {
        const cuponDb = await tx.cupon.findUnique({ where: { id: piCuponId } });
        if (cuponDb) {
          if (cuponDb.usosMaximos != null) {
            const cupUpdate = await tx.cupon.updateMany({
              where: {
                id: piCuponId,
                activo: true,
                usosActuales: { lt: cuponDb.usosMaximos },
              },
              data: { usosActuales: { increment: 1 } },
            });
            if (cupUpdate.count === 0) {
              const err = new Error(
                `El cupón "${piCuponCodigo || cuponDb.codigo}" alcanzó su límite máximo de usos.`
              );
              err.statusCode = 409;
              throw err;
            }
          } else {
            await tx.cupon.update({
              where: { id: piCuponId },
              data: { usosActuales: { increment: 1 } },
            });
          }
          verifiedCuponId = piCuponId;
        }
      }

      // Descuento atómico con guarda stock >= cantidad para prevenir sobreventa
      for (const item of normalizedItems) {
        const producto = productById.get(item.id);
        const stockUpdate = await tx.producto.updateMany({
          where: { id: item.id, stock: { gte: item.cantidad } },
          data: { stock: { decrement: item.cantidad } },
        });

        if (stockUpdate.count === 0) {
          const err = new Error(
            `Stock insuficiente para "${producto.nombre}" (disponible: ${producto.stock}, solicitado: ${item.cantidad}).`
          );
          err.statusCode = 409;
          throw err;
        }
      }

      const subtotalProductos = subtotalCents / 100;
      const totalFinal = Number(paymentIntent.amount) / 100;

      const nuevoPedido = await tx.pedido.create({
        data: {
          subtotal: subtotalProductos,
          descuento: piDescuentoProdCents / 100,
          descuentoEnvio: piDescuentoEnvioCents / 100,
          cuponCodigo: piCuponCodigo,
          cupon: verifiedCuponId ? { connect: { id: verifiedCuponId } } : undefined,
          total: totalFinal,
          estado: "PAGADO",
          clienteNombre: shippingAddress.nombre,
          clienteEmail: shippingAddress.email,
          clienteTelefono: shippingAddress.telefono || null,
          direccion: direccionCompleta,
          colonia: shippingAddress.colonia || null,
          ciudad: shippingAddress.ciudad,
          estadoEnvio: shippingAddress.estado,
          codigoPostal: shippingAddress.codigoPostal,
          paymentIntentId: cleanPaymentIntentId,
          user: userIdInt ? { connect: { id: userIdInt } } : undefined,
          productos: {
            create: resolvedItems,
          },
          envio: {
            create: {
              quotationId,
              rateId,
              provider: rateProvider,
              service: rateService,
              days: rateDays,
              costoEnvio: shippingCost,
              moneda: "MXN",
            },
          },
        },
        include: { envio: true },
      });

      if (userIdInt) {
        await tx.carritoItem.deleteMany({
          where: { userId: userIdInt },
        });
      }

      return nuevoPedido;
    });

    // 3. Enviar correo de confirmación inmediatamente (cliente + admin) sin depender de paquetería
    try {
      await sendOrderConfirmationEmail(pedido.orden);
    } catch (emailErr) {
      console.error(`❌ Error enviando correo inicial de pedido #${pedido.orden}:`, emailErr);
    }

    // 4. Responder al frontend
    res.status(201).json({
      ok: true,
      message: "Pedido recibido y confirmado.",
      pedido: {
        id: pedido.id,
        orden: pedido.orden,
      },
    });

    // 5. Generar guía en segundo plano (cuando quede lista, enviará correo con número de rastreo)
    if (pedido.envio?.rateId) {
      setTimeout(async () => {
        try {
          console.log(`[BG-TASK] Generando guía para pedido #${pedido.orden}...`);
          await createSkydropxLabel(pedido.id);
          console.log(`[BG-TASK] Guía para pedido #${pedido.orden} procesada.`);
        } catch (backgroundError) {
          console.error(
            `[BG-TASK] ❌ Error generando guía para pedido #${pedido.orden}:`,
            backgroundError
          );
        }
      }, 0);
    }
  } catch (error) {
    const status = error.statusCode || 500;
    console.error("❌ Error al confirmar pedido:", error);
    return res.status(status).json({
      error: error.statusCode ? error.message : "Error al confirmar el pedido",
      ...(process.env.NODE_ENV !== "production" && {
        detail: String(error.message || error),
      }),
    });
  }
});


/**
 * GET /api/orders/mis-pedidos
 * Listar los pedidos del usuario autenticado (por userId o correo vinculado)
 */
router.get("/mis-pedidos", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, email: true },
    });

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    const orConditions = [{ userId: req.userId }];
    if (user.email) {
      orConditions.push({
        clienteEmail: { equals: user.email.toLowerCase(), mode: "insensitive" },
      });
    }

    const pedidos = await prisma.pedido.findMany({
      where: { OR: orConditions },
      orderBy: { createdAt: "desc" },
      include: {
        productos: {
          include: {
            producto: {
              select: { id: true, nombre: true, imagen: true, precio: true },
            },
          },
        },
        envio: {
          select: {
            id: true,
            provider: true,
            service: true,
            days: true,
            costoEnvio: true,
            moneda: true,
            trackingNumber: true,
            trackingUrl: true,
            etiquetaUrl: true,
            status: true,
          },
        },
      },
    });

    return res.json({ success: true, pedidos });
  } catch (error) {
    console.error("❌ Error obteniendo pedidos del cliente:", error);
    return res.status(500).json({ error: "Error al obtener tus pedidos." });
  }
});

/**
 * GET /api/orders
 * Listar todos los pedidos (para panel admin)
 */
router.get("/", adminAuthMiddleware, async (req, res) => {
  try {
    const pedidos = await prisma.pedido.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        productos: { include: { producto: true } },
        envio: true,
        user: { select: { id: true, name: true, email: true, telefono: true } },
      },
    });

    return res.json(pedidos);
  } catch (error) {
    console.error("❌ Error listando pedidos:", error);
    return res.status(500).json({ error: "Error al listar pedidos" });
  }
});

/**
 * GET /api/orders/:id
 * Obtener un pedido por ID
 */
router.get("/:id", adminAuthMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const pedido = await prisma.pedido.findUnique({
      where: { id },
      include: {
        productos: { include: { producto: true } },
        envio: true,
        user: { select: { id: true, name: true, email: true, telefono: true } },
      },
    });

    if (!pedido) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    return res.json(pedido);
  } catch (error) {
    console.error("❌ Error obteniendo pedido:", error);
    return res.status(500).json({ error: "Error al obtener pedido" });
  }
});

/**
 * PATCH /api/orders/:id/status
 * Actualizar estado de un pedido (PENDIENTE, PAGADO, ENVIADO, ENTREGADO, CANCELADO)
 */
router.patch("/:id/status", adminAuthMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body;

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }
    if (!estado) {
      return res.status(400).json({ error: "Falta estado" });
    }

    const pedido = await prisma.pedido.update({
      where: { id },
      data: { estado },
    });

    return res.json(pedido);
  } catch (error) {
    console.error("❌ Error actualizando estado de pedido:", error);
    return res.status(500).json({ error: "Error al actualizar estado" });
  }
});

export default router;
