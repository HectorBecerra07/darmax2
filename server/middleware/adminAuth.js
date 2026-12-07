import jwt from "jsonwebtoken";

/**
 * Middleware que exige un JWT válido emitido para un usuario administrador.
 */
const adminAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Acceso denegado. Se requiere sesión de administrador.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded || decoded.role !== "admin" || !decoded.adminId) {
      return res.status(403).json({
        message: "No tienes permisos de administrador para esta acción.",
      });
    }

    req.adminId = decoded.adminId;
    req.adminEmail = decoded.email;
    req.adminName = decoded.name;

    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "La sesión de administrador ha expirado." });
    }
    return res.status(401).json({ message: "Token de administrador inválido." });
  }
};

export default adminAuthMiddleware;
