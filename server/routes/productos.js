import express from "express";
import prisma from "../prisma.js";
import adminAuthMiddleware from "../middleware/adminAuth.js";

const router = express.Router();

const PUBLIC_PRODUCT_SELECT = {
  id: true,
  createdAt: true,
  updatedAt: true,
  nombre: true,
  precio: true,
  precioAnterior: true,
  descripcion: true,
  stock: true,
  imagen: true,
  destacado: true,
  etiquetaEspecial: true,
  pesoKg: true,
  largoCm: true,
  anchoCm: true,
  altoCm: true,
  categoriaId: true,
  categoria: true,
  imagenes: true,
};

const toNullableFloat = (val) => {
  if (val === "" || val == null) return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
};

function buildProductoPayload(body = {}) {
  const {
    nombre,
    precio,
    precioAnterior,
    descripcion,
    stock,
    imagen,
    destacado,
    etiquetaEspecial,
    costoProveedor,
    ivaIncluidoCosto,
    margenObjetivo,
    reservaEnvio,
    comisionPasarelaPct,
    comisionPasarelaFija,
    categoriaId,
    pesoKg,
    largoCm,
    anchoCm,
    altoCm,
    consignmentNote,
    packageType,
  } = body;

  const precioNum = Number(precio);
  const precioAntNum = toNullableFloat(precioAnterior);

  return {
    nombre: String(nombre).trim(),
    precio: precioNum,
    precioAnterior:
      precioAntNum != null && precioAntNum > precioNum ? precioAntNum : null,
    descripcion: descripcion != null ? String(descripcion) : null,
    stock: Math.max(0, parseInt(stock, 10) || 0),
    imagen: imagen || null,
    destacado: Boolean(destacado),
    etiquetaEspecial:
      typeof etiquetaEspecial === "string" && etiquetaEspecial.trim()
        ? etiquetaEspecial.trim().slice(0, 32)
        : null,
    costoProveedor: toNullableFloat(costoProveedor),
    ivaIncluidoCosto:
      ivaIncluidoCosto !== undefined ? Boolean(ivaIncluidoCosto) : true,
    margenObjetivo: toNullableFloat(margenObjetivo),
    reservaEnvio: toNullableFloat(reservaEnvio),
    comisionPasarelaPct: toNullableFloat(comisionPasarelaPct),
    comisionPasarelaFija: toNullableFloat(comisionPasarelaFija),
    pesoKg: toNullableFloat(pesoKg),
    largoCm: toNullableFloat(largoCm),
    anchoCm: toNullableFloat(anchoCm),
    altoCm: toNullableFloat(altoCm),
    consignmentNote: consignmentNote ? String(consignmentNote).trim() : null,
    packageType: packageType ? String(packageType).trim() : null,
    categoria: {
      connect: { id: parseInt(categoriaId, 10) },
    },
  };
}

// GET /api/productos (público: omite costos y márgenes internos)
router.get("/", async (req, res) => {
  try {
    res.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    const productos = await prisma.producto.findMany({
      select: PUBLIC_PRODUCT_SELECT,
      orderBy: [{ destacado: "desc" }, { createdAt: "desc" }],
    });
    res.json(productos);
  } catch (error) {
    console.error("Error fetching productos:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// GET /api/productos/admin (solo administrador: incluye costos, márgenes y claves logísticas)
router.get("/admin", adminAuthMiddleware, async (req, res) => {
  try {
    const productos = await prisma.producto.findMany({
      include: {
        categoria: true,
        imagenes: true,
      },
      orderBy: [{ destacado: "desc" }, { createdAt: "desc" }],
    });
    res.json(productos);
  } catch (error) {
    console.error("Error fetching admin productos:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// GET /api/productos/:id (público)
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID de producto inválido" });
  }

  try {
    const producto = await prisma.producto.findUnique({
      where: { id },
      select: PUBLIC_PRODUCT_SELECT,
    });

    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    res.json(producto);
  } catch (error) {
    console.error(`Error fetching producto ${id}:`, error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// POST /api/productos
router.post("/", adminAuthMiddleware, async (req, res) => {
  const { nombre, precio, categoriaId, imagenes } = req.body || {};

  if (!nombre || !precio || !categoriaId) {
    return res
      .status(400)
      .json({ message: "Nombre, precio e ID de categoría son obligatorios" });
  }

  try {
    const payload = buildProductoPayload(req.body);
    const nuevoProducto = await prisma.producto.create({
      data: {
        ...payload,
        imagenes: {
          create: Array.isArray(imagenes) ? imagenes.map((img) => ({ url: img.url })) : [],
        },
      },
      include: {
        imagenes: true,
        categoria: true,
      },
    });
    res.status(201).json(nuevoProducto);
  } catch (error) {
    console.error("Error creating producto:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// PUT /api/productos/:id
router.put("/:id", adminAuthMiddleware, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { nombre, precio, categoriaId, imagenes } = req.body || {};

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID de producto inválido" });
  }
  if (!nombre || !precio || !categoriaId) {
    return res
      .status(400)
      .json({ message: "Nombre, precio e ID de categoría son obligatorios" });
  }

  try {
    const payload = buildProductoPayload(req.body);
    const productoActualizado = await prisma.producto.update({
      where: { id },
      data: {
        ...payload,
        imagenes: {
          deleteMany: {},
          create: Array.isArray(imagenes) ? imagenes.map((img) => ({ url: img.url })) : [],
        },
      },
      include: {
        imagenes: true,
        categoria: true,
      },
    });

    res.status(200).json(productoActualizado);
  } catch (error) {
    console.error("Error updating producto:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// DELETE /api/productos/:id
router.delete("/:id", adminAuthMiddleware, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID de producto inválido" });
  }

  try {
    await prisma.producto.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting producto:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// POST /api/productos/validate
router.post("/validate", async (req, res) => {
  const { productIds } = req.body || {};

  if (!Array.isArray(productIds)) {
    return res
      .status(400)
      .json({ message: "Se esperaba un array de productIds." });
  }

  if (productIds.length === 0) {
    return res.json({ validProducts: [] });
  }

  try {
    const availableProducts = await prisma.producto.findMany({
      where: {
        id: { in: productIds.map((x) => Number(x)).filter(Number.isInteger) },
        stock: { gt: 0 },
      },
      select: {
        id: true,
        nombre: true,
        stock: true,
      },
    });

    res.json({ validProducts: availableProducts });
  } catch (error) {
    console.error("Error validating products:", error);
    res
      .status(500)
      .json({ message: "Error del servidor al validar productos." });
  }
});

export default router;
