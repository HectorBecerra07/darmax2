// server/routes/payments.js
import express from "express";
import prisma from "../prisma.js";
import {
  getStripeClient,
  normalizeCartItems,
  resolveCartFromDb,
  verifyShippingRateToken,
} from "../utils/checkoutSecurity.js";
import { validateAndCalculateCoupon } from "../utils/cuponUtils.js";

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRIPE_MIN_AMOUNT_CENTS = 1000; // $10.00 MXN mínimo operativo en Stripe México

// Crear PaymentIntent calculando precios, envío y cupones estrictamente en servidor
router.post("/create-payment-intent", async (req, res) => {
  try {
    const { cartItems, rateToken, postalCode, email, cuponCodigo } = req.body || {};

    const normalizedItems = normalizeCartItems(cartItems);
    const { subtotal, subtotalCents, cartSignature } = await resolveCartFromDb(
      prisma,
      normalizedItems,
      { checkStock: true }
    );

    const verifiedRate = verifyShippingRateToken(rateToken, {
      expectedCartSignature: cartSignature,
      expectedPostalCode: postalCode,
    });

    let descuentoProductoCents = 0;
    let descuentoEnvioCents = 0;
    let cuponMeta = null;

    if (cuponCodigo && String(cuponCodigo).trim()) {
      const couponRes = await validateAndCalculateCoupon({
        prismaClient: prisma,
        codigo: cuponCodigo,
        subtotal,
        shippingTotal: verifiedRate.shippingTotal,
        contexto: "TIENDA",
      });

      if (!couponRes.valid) {
        return res.status(couponRes.status || 400).json({ error: couponRes.message });
      }

      descuentoProductoCents = Math.min(
        subtotalCents,
        Math.round((couponRes.descuento || 0) * 100)
      );
      descuentoEnvioCents = Math.min(
        verifiedRate.shippingCents,
        Math.round((couponRes.descuentoEnvio || 0) * 100)
      );
      cuponMeta = couponRes.cupon;
    }

    const netProductsCents = Math.max(0, subtotalCents - descuentoProductoCents);
    const netShippingCents = Math.max(0, verifiedRate.shippingCents - descuentoEnvioCents);
    const totalCents = netProductsCents + netShippingCents;

    if (!Number.isInteger(totalCents) || totalCents < STRIPE_MIN_AMOUNT_CENTS) {
      return res.status(400).json({
        error: "El monto total después del descuento debe ser de al menos $10.00 MXN para procesar el pago con tarjeta.",
      });
    }

    const safeEmail =
      typeof email === "string" && EMAIL_REGEX.test(email.trim())
        ? email.trim()
        : undefined;

    const stripe = getStripeClient();
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalCents,
      currency: "mxn",
      receipt_email: safeEmail,
      automatic_payment_methods: { enabled: true },
      metadata: {
        quotationId: verifiedRate.quotationId,
        rateId: verifiedRate.rateId,
        rateProvider: verifiedRate.provider || "",
        rateService: verifiedRate.service || "",
        rateDays: verifiedRate.days != null ? String(verifiedRate.days) : "",
        postalCode: verifiedRate.postalCode,
        shippingCents: String(verifiedRate.shippingCents),
        subtotalCents: String(subtotalCents),
        descuentoProductoCents: String(descuentoProductoCents),
        descuentoEnvioCents: String(descuentoEnvioCents),
        cuponId: cuponMeta?.id || "",
        cuponCodigo: cuponMeta?.codigo || "",
        totalCents: String(totalCents),
        cartSignature,
      },
    });

    return res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amountCents: totalCents,
      subtotal: subtotalCents / 100,
      shippingTotal: verifiedRate.shippingTotal,
      descuento: descuentoProductoCents / 100,
      descuentoEnvio: descuentoEnvioCents / 100,
      cuponCodigo: cuponMeta?.codigo || null,
      total: totalCents / 100,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    console.error("❌ Error creando PaymentIntent:", error.message || error);
    return res.status(status).json({
      error: error.statusCode ? error.message : "No se pudo inicializar el pago.",
    });
  }
});

// Actualizar PaymentIntent con email antes de completar el pago
router.post("/update-payment-intent-email", async (req, res) => {
  try {
    const { paymentIntentId, email } = req.body || {};
    const cleanEmail = typeof email === "string" ? email.trim() : "";

    if (!paymentIntentId || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: "Faltan paymentIntentId o email válido." });
    }

    const stripe = getStripeClient();
    const current = await stripe.paymentIntents.retrieve(String(paymentIntentId));
    if (!current || ["succeeded", "canceled"].includes(current.status)) {
      return res.status(409).json({
        error: "No es posible modificar el correo de un pago ya procesado o cancelado.",
      });
    }

    const updated = await stripe.paymentIntents.update(String(paymentIntentId), {
      receipt_email: cleanEmail,
    });

    return res.json({ success: true, status: updated.status });
  } catch (error) {
    console.error("Error actualizando email del PaymentIntent:", error.message || error);
    return res.status(500).json({ error: "No se pudo actualizar el correo del pago." });
  }
});

export default router;
