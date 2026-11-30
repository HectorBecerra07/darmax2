import express from "express";
import prisma from "../prisma.js";
import { sendEmail } from "../utils/mailer.js";
import { getBaseEmailHtml } from "../utils/templates/baseEmailTemplate.js";

const router = express.Router();

const WAITLIST_CONFIG_KEY = "ecommerce_waitlist_emails";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Lee la lista actual de correos registrados en Configuration.
 */
async function readWaitlistEntries() {
  const record = await prisma.configuration.findUnique({
    where: { key: WAITLIST_CONFIG_KEY },
  });

  if (!record?.value) return [];

  try {
    const parsed = JSON.parse(record.value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * POST /api/waitlist/notify
 * Registra un correo interesado en el lanzamiento e-commerce y envía confirmación por correo.
 */
router.post("/notify", async (req, res) => {
  const rawEmail = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const rawSource = typeof req.body?.source === "string" ? req.body.source.trim().slice(0, 60) : "cinta-lanzamiento";

  if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ error: "Ingresa un correo electrónico válido." });
  }

  try {
    const entries = await readWaitlistEntries();
    const alreadyRegistered = entries.some(
      (item) => typeof item?.email === "string" && item.email.toLowerCase() === rawEmail
    );

    if (alreadyRegistered) {
      return res.json({
        ok: true,
        alreadyRegistered: true,
        message: "Tu correo ya estaba registrado. Te avisaremos en cuanto abramos la tienda.",
      });
    }

    const safeEmail = escapeHtml(rawEmail);
    const safeSource = escapeHtml(rawSource || "cinta-lanzamiento");

    const userHtml = getBaseEmailHtml({
      subject: "¡Te avisaremos primero! Próxima Tienda Online Darmax",
      mainTitle: "¡Ya estás en la lista de lanzamiento!",
      mainMessage:
        "Gracias por registrarte. Muy pronto abriremos nuestra <strong>Tienda Online Darmax</strong> con filtros, refacciones e insumos directo para tu negocio, y tú recibirás el aviso antes que nadie.",
      ctaText: "Explorar Darmax",
      ctaUrl: "https://darmaxagua.com.mx",
      footerMessage: "¿Tienes alguna consulta urgente mientras abrimos? ",
    });

    await sendEmail({
      to: rawEmail,
      subject: "¡Te avisaremos primero! Próxima Tienda Online Darmax",
      html: userHtml,
    });

    const updatedEntries = [
      ...entries,
      {
        email: rawEmail,
        source: rawSource || "cinta-lanzamiento",
        createdAt: new Date().toISOString(),
      },
    ];

    await prisma.configuration.upsert({
      where: { key: WAITLIST_CONFIG_KEY },
      update: { value: JSON.stringify(updatedEntries) },
      create: {
        key: WAITLIST_CONFIG_KEY,
        value: JSON.stringify(updatedEntries),
      },
    });

    const adminEmail = process.env.GMAIL_USER;
    if (adminEmail) {
      const adminHtml = getBaseEmailHtml({
        subject: "Nuevo registro para lanzamiento Tienda Online Darmax",
        mainTitle: "Nuevo interesado en la Tienda Online",
        mainMessage: `Se registró el correo <strong>${safeEmail}</strong> desde <strong>${safeSource}</strong> para recibir notificación cuando se lance la tienda en línea.`,
        ctaText: "Ir a Darmax",
        ctaUrl: "https://darmaxagua.com.mx",
        footerMessage: "Registro automático desde la cinta de próximo lanzamiento. ",
      });

      await sendEmail({
        to: adminEmail,
        subject: `Nuevo interesado Tienda Online: ${rawEmail}`,
        html: adminHtml,
      }).catch((adminErr) => {
        console.error("⚠️ Error enviando aviso interno de waitlist:", adminErr);
      });
    }

    return res.json({
      ok: true,
      alreadyRegistered: false,
      message: "¡Listo! Te enviamos un correo de confirmación y te avisaremos en el lanzamiento.",
    });
  } catch (error) {
    console.error("❌ Error en POST /api/waitlist/notify:", error);
    return res.status(500).json({
      error: "No pudimos completar el registro por correo en este momento. Intenta de nuevo.",
    });
  }
});

export default router;
