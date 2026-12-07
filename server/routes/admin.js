import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prisma.js";
import adminAuthMiddleware from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "Correo y contraseña son obligatorios" });
  }

  try {
    const user = await prisma.adminUser.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    });

    if (!user) {
      return res.status(401).json({ message: "Credenciales incorrectas" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      return res.status(401).json({ message: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
      {
        adminId: user.id,
        email: user.email,
        name: user.name,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.json({
      token,
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error("Error login admin:", error);
    return res.status(500).json({ message: "Error del servidor" });
  }
});

router.get("/me", adminAuthMiddleware, async (req, res) => {
  return res.json({
    id: req.adminId,
    name: req.adminName,
    email: req.adminEmail,
    role: "admin",
  });
});

export default router;
