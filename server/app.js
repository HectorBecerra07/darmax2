import express from "express";
import cors from "cors";
import {
  createRateLimiter,
  securityHeadersMiddleware,
} from "./utils/securityMiddleware.js";
import adminRoutes from "./routes/admin.js";
import productRoutes from "./routes/productos.js";
import categoryRoutes from "./routes/categorias.js";
import cartRoutes from "./routes/carrito.js";
import userRoutes from "./routes/users.js";
import paymentRoutes from "./routes/payments.js";
import orderEmailRoutes from "./routes/orderEmail.js";
import ordersRouter from "./routes/orders.js";
import configuradorRoutes from "./routes/configurador.js";
import shippingRoutes from "./routes/shipping.js";
import chatbotRoutes from "./routes/chatbot.js";
import intentRoutes from "./routes/intents.js";
import configurationRoutes from "./routes/configuration.js";
import zoomRoutes from "./routes/zoom.js";
import postalCodeRoutes from "./routes/postalcode.js";
import blogRoutes from "./routes/blog.js";
import cotizacionesRoutes from "./routes/cotizaciones.js";
import externalRoutes from "./routes/external.js";
import waitlistRoutes from "./routes/waitlist.js";
import cuponesRoutes from "./routes/cupones.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(securityHeadersMiddleware);

const configuredFrontendUrl = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.replace(/\/+$/, "")
  : null;

const allowedOrigins = [
  "https://darmaxagua.com.mx",
  "https://www.darmaxagua.com.mx",
  "https://darmax2.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "https://ventas-darmax-gestion.vercel.app",
  ...(configuredFrontendUrl ? [configuredFrontendUrl] : []),
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Permitir peticiones sin cabecera Origin (same-origin, servidor a servidor, pruebas locales)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }
      const err = new Error("Origen no permitido por política CORS.");
      err.statusCode = 403;
      return callback(err);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Origin",
      "X-Requested-With",
      "Content-Type",
      "Accept",
      "Authorization",
      "x-api-key",
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Rate Limiting por IP en rutas críticas y red de seguridad general en /api
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  keyPrefix: "auth",
  message: "Demasiados intentos de acceso. Espera unos minutos antes de volver a intentar.",
});

const checkoutRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 40,
  keyPrefix: "checkout",
  message: "Demasiadas solicitudes en el proceso de pago o envío. Intenta en unos momentos.",
});

const apiSafetyLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 300,
  keyPrefix: "api",
  message: "Se excedió el límite temporal de solicitudes.",
});

app.use("/api/users/login", authRateLimiter);
app.use("/api/users/register", authRateLimiter);
app.use("/api/users/forgot-password", authRateLimiter);
app.use("/api/users/reset-password", authRateLimiter);
app.use("/api/admin/login", authRateLimiter);

app.use("/api/payments", checkoutRateLimiter);
app.use("/api/shipping/cotizar", checkoutRateLimiter);
app.use("/api/orders/confirm", checkoutRateLimiter);

app.use("/api", apiSafetyLimiter);

// Routes
app.use("/api/admin", adminRoutes);
app.use("/api/productos", productRoutes);
app.use("/api/categorias", categoryRoutes);
app.use("/api/carrito", cartRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api/postalcode", postalCodeRoutes);
app.use("/api/configurador", configuradorRoutes);
app.use("/api/orderEmail", orderEmailRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/intents", intentRoutes);
app.use("/api/configuration", configurationRoutes);
app.use("/api/zoom", zoomRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/orders", ordersRouter);
app.use("/api/cotizaciones", cotizacionesRoutes);
app.use("/api/external", externalRoutes);
app.use("/api/waitlist", waitlistRoutes);
app.use("/api/cupones", cuponesRoutes);

app.get("/", (req, res) => {
  res.send("API funcionando 🚀");
});

// Global error handler (SIEMPRE al final)
app.use((err, req, res, next) => {
  console.error("🚨 Global Error Handler:", err.stack);

  const statusCode = err.statusCode || 500;
  const message = err.message || "An unexpected error occurred";

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== "production" && { detail: err.stack }),
  });
});

export default app;
