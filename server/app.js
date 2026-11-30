import express from "express";
import cors from "cors";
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
app.disable("x-powered-by");

const allowedOrigins = [
  "https://darmaxagua.com.mx",
  "https://darmax2.vercel.app",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "https://ventas-darmax-gestion.vercel.app"
];

app.use(
  cors({
    origin: function (origin, callback) {
      // permitir peticiones sin origen (como apps móviles o curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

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
