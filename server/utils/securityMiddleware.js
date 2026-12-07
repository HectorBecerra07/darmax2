/**
 * Middleware global de cabeceras HTTP de seguridad para la API.
 */
export function securityHeadersMiddleware(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");

  if (process.env.NODE_ENV === "production" || req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  // Evitar caché de respuestas sensibles de autenticación, pedidos o pagos
  if (
    req.path.startsWith("/api/payments") ||
    req.path.startsWith("/api/orders") ||
    req.path.startsWith("/api/users") ||
    req.path.startsWith("/api/admin")
  ) {
    res.setHeader("Cache-Control", "no-store");
  }

  next();
}

/**
 * Crea un limitador de peticiones por IP en ventana fija con límite de memoria acotado.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = "Demasiadas solicitudes. Intenta nuevamente más tarde.",
  keyPrefix = "rl",
  maxTrackedKeys = 5000,
} = {}) {
  const store = new Map();

  const cleanupExpired = (now) => {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(k);
      }
    }
  };

  return (req, res, next) => {
    // No limitar preflights CORS
    if (req.method === "OPTIONS") return next();

    const now = Date.now();
    if (store.size > maxTrackedKeys) {
      cleanupExpired(now);
    }

    const clientIp =
      req.ip ||
      req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
      req.socket?.remoteAddress ||
      "unknown";
    const key = `${keyPrefix}:${clientIp}`;

    let entry = store.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(resetSeconds));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(resetSeconds));
      return res.status(429).json({ error: message });
    }

    return next();
  };
}
