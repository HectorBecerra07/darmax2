import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { adminFetch } from "../utils/adminAuth";

const API_URL = "";

const GATEWAY_PRESETS = [
  { id: "stripe", label: "Stripe México (3.6% + $3.00 + IVA)", pct: "3.6", fixed: "3", ivaComision: true },
  { id: "mercadopago", label: "Mercado Pago (3.49% + $4.00 + IVA)", pct: "3.49", fixed: "4", ivaComision: true },
  { id: "conekta", label: "Conekta / Openpay (2.9% + $2.50 + IVA)", pct: "2.9", fixed: "2.5", ivaComision: true },
  { id: "transferencia", label: "Transferencia / Efectivo (0%)", pct: "0", fixed: "0", ivaComision: false },
  { id: "custom", label: "Personalizada", pct: "", fixed: "", ivaComision: true },
];

const BADGE_PRESETS = ["", "MÁS VENDIDO", "RECOMENDADO", "NUEVO", "OFERTA ESPECIAL", "ENVÍO PREFERENCIAL"];

const fmtMXN = (n) =>
  Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const ModalProductoForm = ({
  show,
  onClose,
  onSaveSuccess,
  producto,
  categoriasExistentes,
}) => {
  // Campos principales del producto
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [precioAnterior, setPrecioAnterior] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [stock, setStock] = useState(0);
  const [destacado, setDestacado] = useState(false);
  const [etiquetaEspecial, setEtiquetaEspecial] = useState("");

  // Calculadora de precio rentable (costos, IVA, envío y pasarela intercambiable)
  const [costoProveedor, setCostoProveedor] = useState("");
  const [ivaIncluidoCosto, setIvaIncluidoCosto] = useState(true);
  const [margenObjetivo, setMargenObjetivo] = useState("35");
  const [reservaEnvio, setReservaEnvio] = useState("0");
  const [gatewayPreset, setGatewayPreset] = useState("stripe");
  const [comisionPasarelaPct, setComisionPasarelaPct] = useState("3.6");
  const [comisionPasarelaFija, setComisionPasarelaFija] = useState("3");
  const [ivaSobreComision, setIvaSobreComision] = useState(true);
  const [showPricingGuide, setShowPricingGuide] = useState(false);

  // Imágenes
  const [imagen, setImagen] = useState("");
  const [additionalImages, setAdditionalImages] = useState([]);
  const [newAdditionalImageUrl, setNewAdditionalImageUrl] = useState("");
  const [newAddImgMode, setNewAddImgMode] = useState("url");
  const [newAddFileObj, setNewAddFileObj] = useState(null);
  const [imgMode, setImgMode] = useState("file");
  const [fileObj, setFileObj] = useState(null);

  // Dimensiones de paquetería
  const [pesoKg, setPesoKg] = useState("");
  const [largoCm, setLargoCm] = useState("");
  const [anchoCm, setAnchoCm] = useState("");
  const [altoCm, setAltoCm] = useState("");
  const [consignmentNote, setConsignmentNote] = useState("");
  const [packageType, setPackageType] = useState("");

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (producto) {
      setNombre(producto.nombre || "");
      setPrecio(producto.precio ?? "");
      setPrecioAnterior(producto.precioAnterior ?? "");
      setCategoriaId(producto.categoriaId ?? "");
      setDescripcion(producto.descripcion || "");
      setStock(producto.stock ?? 0);
      setDestacado(Boolean(producto.destacado));
      setEtiquetaEspecial(producto.etiquetaEspecial || "");

      setCostoProveedor(producto.costoProveedor ?? "");
      setIvaIncluidoCosto(
        producto.ivaIncluidoCosto !== undefined ? Boolean(producto.ivaIncluidoCosto) : true
      );
      setMargenObjetivo(producto.margenObjetivo ?? "35");
      setReservaEnvio(producto.reservaEnvio ?? "0");
      const savedPct = producto.comisionPasarelaPct ?? 3.6;
      const savedFixed = producto.comisionPasarelaFija ?? 3;
      setComisionPasarelaPct(String(savedPct));
      setComisionPasarelaFija(String(savedFixed));
      const matchedPreset = GATEWAY_PRESETS.find(
        (g) => Number(g.pct) === Number(savedPct) && Number(g.fixed) === Number(savedFixed)
      );
      setGatewayPreset(matchedPreset ? matchedPreset.id : "custom");
      setIvaSobreComision(Number(savedPct) > 0 || Number(savedFixed) > 0);

      setImagen(producto.imagen || "");
      setAdditionalImages(
        producto.imagenes?.map((img) => ({ id: img.id, url: img.url })) || []
      );
      setPesoKg(producto.pesoKg ?? "");
      setLargoCm(producto.largoCm ?? "");
      setAnchoCm(producto.anchoCm ?? "");
      setAltoCm(producto.altoCm ?? "");
      setConsignmentNote(producto.consignmentNote || "");
      setPackageType(producto.packageType || "");
    } else {
      setNombre("");
      setPrecio("");
      setPrecioAnterior("");
      setCategoriaId("");
      setDescripcion("");
      setStock(0);
      setDestacado(false);
      setEtiquetaEspecial("");

      setCostoProveedor("");
      setIvaIncluidoCosto(true);
      setMargenObjetivo("35");
      setReservaEnvio("0");
      setGatewayPreset("stripe");
      setComisionPasarelaPct("3.6");
      setComisionPasarelaFija("3");
      setIvaSobreComision(true);

      setImagen("");
      setAdditionalImages([]);
      setPesoKg("");
      setLargoCm("");
      setAnchoCm("");
      setAltoCm("");
      setConsignmentNote("");
      setPackageType("");
    }
    setImgMode("file");
    setFileObj(null);
    setNewAdditionalImageUrl("");
    setNewAddFileObj(null);
    setShowPricingGuide(false);
    setErrors({});
    setIsSubmitting(false);
  }, [producto, show]);

  const toNumberOrNull = (v) => {
    if (v === "" || v == null) return null;
    const n = parseFloat(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : null;
  };

  // Cálculo financiero en tiempo real
  const pricingSummary = useMemo(() => {
    const costRaw = Math.max(0, toNumberOrNull(costoProveedor) || 0);
    const marginPct = Math.max(0, toNumberOrNull(margenObjetivo) || 0);
    const shipReserve = Math.max(0, toNumberOrNull(reservaEnvio) || 0);
    const pct = Math.max(0, toNumberOrNull(comisionPasarelaPct) || 0);
    const fixed = Math.max(0, toNumberOrNull(comisionPasarelaFija) || 0);

    const costoConIva = ivaIncluidoCosto ? costRaw : costRaw * 1.16;
    const factorIvaCom = ivaSobreComision ? 1.16 : 1;
    const tasaEfectiva = (pct / 100) * factorIvaCom;
    const fijaEfectiva = fixed * factorIvaCom;

    const baseObjetivo = costoConIva * (1 + marginPct / 100) + shipReserve;
    const precioSugerido =
      costRaw > 0 && tasaEfectiva < 0.9
        ? Math.ceil((baseObjetivo + fijaEfectiva) / (1 - tasaEfectiva))
        : 0;

    const currentSalePrice = Math.max(0, toNumberOrNull(precio) || 0);
    const precioParaAnalisis = currentSalePrice > 0 ? currentSalePrice : precioSugerido;
    const comisionEnPrecio =
      precioParaAnalisis > 0 ? precioParaAnalisis * tasaEfectiva + fijaEfectiva : 0;
    const ivaDesglosado =
      precioParaAnalisis > 0 ? precioParaAnalisis - precioParaAnalisis / 1.16 : 0;
    const utilidadNeta =
      precioParaAnalisis > 0 && costRaw > 0
        ? precioParaAnalisis - costoConIva - shipReserve - comisionEnPrecio
        : 0;
    const margenRealPct =
      costoConIva > 0 && precioParaAnalisis > 0 ? (utilidadNeta / costoConIva) * 100 : 0;

    return {
      hasCost: costRaw > 0,
      costoConIva,
      shipReserve,
      precioSugerido,
      comisionEnPrecio,
      ivaDesglosado,
      utilidadNeta,
      margenRealPct,
      currentSalePrice,
    };
  }, [
    costoProveedor,
    ivaIncluidoCosto,
    margenObjetivo,
    reservaEnvio,
    comisionPasarelaPct,
    comisionPasarelaFija,
    ivaSobreComision,
    precio,
  ]);

  if (!show) return null;

  const handleGatewayPresetChange = (presetId) => {
    setGatewayPreset(presetId);
    const found = GATEWAY_PRESETS.find((g) => g.id === presetId);
    if (found && found.id !== "custom") {
      setComisionPasarelaPct(found.pct);
      setComisionPasarelaFija(found.fixed);
      setIvaSobreComision(found.ivaComision);
    }
  };

  const readFileAsDataURL = (file) =>
    new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });

  const handleImagenFile = (e) => {
    const file = e.target.files?.[0];
    setFileObj(file || null);
  };

  const handleAddAdditionalImage = async () => {
    let imageUrlToAdd = "";

    if (newAddImgMode === "url") {
      imageUrlToAdd = newAdditionalImageUrl.trim();
    } else if (newAddImgMode === "file" && newAddFileObj) {
      try {
        imageUrlToAdd = await readFileAsDataURL(newAddFileObj);
      } catch {
        toast.error("Error al leer el archivo de imagen.");
        return;
      }
    }

    if (imageUrlToAdd && !additionalImages.some((img) => img.url === imageUrlToAdd)) {
      setAdditionalImages((prev) => [...prev, { url: imageUrlToAdd }]);
      setNewAdditionalImageUrl("");
      setNewAddFileObj(null);
      setNewAddImgMode("url");
    } else if (imageUrlToAdd) {
      toast.error("Esta imagen ya está en la galería o el campo está vacío.");
    }
  };

  const handleRemoveAdditionalImage = (indexToRemove) => {
    setAdditionalImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const validate = () => {
    const errs = {};
    const precioNum = toNumberOrNull(precio);
    const precioAntNum = toNumberOrNull(precioAnterior);

    if (!nombre?.trim()) errs.nombre = "Requerido";
    if (precioNum == null || precioNum <= 0) errs.precio = "Precio inválido";
    if (precioAntNum != null && precioNum != null && precioAntNum <= precioNum) {
      errs.precioAnterior = "Debe ser mayor al precio de venta actual";
    }
    if (!categoriaId) errs.categoriaId = "Selecciona una categoría";
    if (stock < 0) errs.stock = "No puede ser negativo";
    if (toNumberOrNull(pesoKg) == null || toNumberOrNull(pesoKg) <= 0)
      errs.pesoKg = "Requerido para envío (> 0)";
    if (toNumberOrNull(largoCm) == null || toNumberOrNull(largoCm) <= 0)
      errs.largoCm = "Requerido (> 0)";
    if (toNumberOrNull(anchoCm) == null || toNumberOrNull(anchoCm) <= 0)
      errs.anchoCm = "Requerido (> 0)";
    if (toNumberOrNull(altoCm) == null || toNumberOrNull(altoCm) <= 0)
      errs.altoCm = "Requerido (> 0)";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    let toastId;
    try {
      toastId = toast.loading(producto ? "Actualizando..." : "Creando...");

      let imagenFinal = imagen;
      if (imgMode === "file" && fileObj) {
        imagenFinal = await readFileAsDataURL(fileObj);
      }

      const productData = {
        nombre: nombre.trim(),
        precio: toNumberOrNull(precio),
        precioAnterior: toNumberOrNull(precioAnterior),
        categoriaId: parseInt(categoriaId, 10),
        descripcion: descripcion.trim(),
        stock: Number.isFinite(Number(stock)) ? parseInt(stock, 10) : 0,
        destacado,
        etiquetaEspecial: etiquetaEspecial.trim() || null,
        costoProveedor: toNumberOrNull(costoProveedor),
        ivaIncluidoCosto,
        margenObjetivo: toNumberOrNull(margenObjetivo),
        reservaEnvio: toNumberOrNull(reservaEnvio),
        comisionPasarelaPct: toNumberOrNull(comisionPasarelaPct),
        comisionPasarelaFija: toNumberOrNull(comisionPasarelaFija),
        imagen: imagenFinal || null,
        pesoKg: toNumberOrNull(pesoKg),
        largoCm: toNumberOrNull(largoCm),
        anchoCm: toNumberOrNull(anchoCm),
        altoCm: toNumberOrNull(altoCm),
        consignmentNote: consignmentNote.trim() || null,
        packageType: packageType.trim() || null,
        imagenes: additionalImages.map((img) => ({ url: img.url })),
      };

      const url = producto
        ? `${API_URL}/api/productos/${producto.id}`
        : `${API_URL}/api/productos`;
      const method = producto ? "PUT" : "POST";

      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error en el servidor");
      }

      toast.dismiss(toastId);
      onSaveSuccess();
    } catch (error) {
      console.error(error);
      if (toastId) toast.dismiss(toastId);
      toast.error(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewSrc = () => {
    if (imgMode === "file" && fileObj) return URL.createObjectURL(fileObj);
    if (imgMode === "url" && imagen) return imagen;
    if (producto?.imagen && !fileObj) return producto.imagen;
    return null;
  };

  const pVal = toNumberOrNull(pesoKg) || 0;
  const lVal = toNumberOrNull(largoCm) || 0;
  const aVal = toNumberOrNull(anchoCm) || 0;
  const hVal = toNumberOrNull(altoCm) || 0;
  const volKg = lVal > 0 && aVal > 0 && hVal > 0 ? (lVal * aVal * hVal) / 5000 : 0;
  const billableKg = Math.max(pVal, volKg);

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 sm:p-7 w-[44rem] max-w-full space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto text-slate-800">
        <div className="flex items-start justify-between gap-3 border-b pb-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {producto ? "Editar Producto" : "Nuevo Producto"}
            </h3>
            <p className="text-xs text-slate-500">
              Configura costo, precio con IVA y pasarela, badges comerciales y medidas de envío.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 font-bold text-lg px-2"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Información básica */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Nombre del Producto *
              </label>
              <input
                type="text"
                placeholder="Ej. Membrana Ósmosis Inversa 4040"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 mt-1 text-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                required
              />
              {errors.nombre && <p className="text-xs text-red-600 mt-1">{errors.nombre}</p>}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Categoría *
              </label>
              <select
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 mt-1 text-sm bg-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                required
              >
                <option value="">Selecciona una categoría</option>
                {(categoriasExistentes || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              {errors.categoriaId && (
                <p className="text-xs text-red-600 mt-1">{errors.categoriaId}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Stock disponible *
              </label>
              <input
                type="number"
                placeholder="0"
                value={stock}
                min="0"
                onChange={(e) => setStock(parseInt(e.target.value, 10) || 0)}
                className="w-full border border-slate-300 rounded-lg p-2.5 mt-1 text-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                required
              />
              {errors.stock && <p className="text-xs text-red-600 mt-1">{errors.stock}</p>}
            </div>
          </div>

          {/* CALCULADORA DE PRECIO RENTABLE (IVA, PASARELA Y ENVÍO) */}
          <div className="rounded-xl border border-cyan-200 bg-cyan-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Calculadora de Precio Sugerido (IVA + Pasarela + Envío)
                </h4>
                <p className="text-[11px] text-slate-600">
                  Solo visible para administradores; el público únicamente ve el precio final de venta.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPricingGuide((v) => !v)}
                className="text-[11px] font-bold text-cyan-700 hover:underline cursor-pointer"
              >
                {showPricingGuide ? "Ocultar guía de carga" : "¿Cómo cargar precios?"}
              </button>
            </div>

            {showPricingGuide && (
              <div className="rounded-lg bg-white border border-cyan-100 p-3 text-xs text-slate-600 space-y-1.5 leading-relaxed">
                <p>
                  <strong>1. Precio con IVA incluido:</strong> En tienda pública el cliente espera ver el precio final con 16% de IVA incluido. Si tu proveedor te cotiza neto (+IVA), desmarca <em>&quot;Costo ya incluye IVA&quot;</em> para sumarlo automáticamente.
                </p>
                <p>
                  <strong>2. Comisión de pasarela editable:</strong> Usa el preset de Stripe (3.6% + $3.00 + IVA) o cambia a Mercado Pago / personalizada si migran de pasarela en el futuro. La calculadora compensa la comisión para proteger tu margen real.
                </p>
                <p>
                  <strong>3. Reserva de envío:</strong> Si cobrarás envío aparte al cliente, déjala en <strong>$0</strong>. Si deseas absorber envío o subsidiar cupones en este producto, agrega aquí tu colchón (ej. $180–$220 MXN).
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700">
                  Costo del producto ($ MXN)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Ej. 600"
                  value={costoProveedor}
                  onChange={(e) => setCostoProveedor(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm bg-white"
                />
                <label className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ivaIncluidoCosto}
                    onChange={(e) => setIvaIncluidoCosto(e.target.checked)}
                    className="rounded text-cyan-600"
                  />
                  <span>Costo ya incluye IVA (16%)</span>
                </label>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700">
                  Margen deseado (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="35"
                  value={margenObjetivo}
                  onChange={(e) => setMargenObjetivo(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm bg-white"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Sobre costo c/IVA
                </span>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700">
                  Reserva envío absorbido ($)
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  placeholder="0"
                  value={reservaEnvio}
                  onChange={(e) => setReservaEnvio(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm bg-white"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  $0 si el envío se cobra aparte
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-slate-700">
                  Pasarela de pago considerada
                </label>
                <select
                  value={gatewayPreset}
                  onChange={(e) => handleGatewayPresetChange(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-xs bg-white"
                >
                  {GATEWAY_PRESETS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700">
                  Comisión (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={comisionPasarelaPct}
                  onChange={(e) => {
                    setGatewayPreset("custom");
                    setComisionPasarelaPct(e.target.value);
                  }}
                  className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm bg-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700">
                  Fija ($ MXN)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={comisionPasarelaFija}
                  onChange={(e) => {
                    setGatewayPreset("custom");
                    setComisionPasarelaFija(e.target.value);
                  }}
                  className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-sm bg-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ivaSobreComision}
                  onChange={(e) => setIvaSobreComision(e.target.checked)}
                  className="rounded text-cyan-600"
                />
                <span>Aplicar 16% IVA sobre comisión de la pasarela</span>
              </label>

              {pricingSummary.precioSugerido > 0 && (
                <button
                  type="button"
                  onClick={() => setPrecio(String(pricingSummary.precioSugerido))}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Aplicar precio sugerido: ${fmtMXN(pricingSummary.precioSugerido)} MXN
                </button>
              )}
            </div>

            {(pricingSummary.hasCost || pricingSummary.currentSalePrice > 0) && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg bg-white border border-cyan-100 p-2.5 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Costo c/IVA</span>
                  <strong className="text-slate-800">
                    ${fmtMXN(pricingSummary.costoConIva)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Comisión pasarela</span>
                  <strong className="text-slate-800">
                    ${fmtMXN(pricingSummary.comisionEnPrecio)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">IVA incl. (16%)</span>
                  <strong className="text-slate-800">
                    ${fmtMXN(pricingSummary.ivaDesglosado)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Utilidad neta est.</span>
                  <strong
                    className={
                      pricingSummary.utilidadNeta > 0
                        ? "text-emerald-700"
                        : pricingSummary.hasCost
                        ? "text-rose-600"
                        : "text-slate-700"
                    }
                  >
                    {pricingSummary.hasCost
                      ? `$${fmtMXN(pricingSummary.utilidadNeta)} (${pricingSummary.margenRealPct.toFixed(1)}%)`
                      : "Ingresa costo"}
                  </strong>
                </div>
              </div>
            )}
          </div>

          {/* Precio Final Público y Precio Tachado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Precio Final al Público (MXN, IVA incl.) *
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="Ej. 1190"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 mt-1 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                required
              />
              {errors.precio && <p className="text-xs text-red-600 mt-1">{errors.precio}</p>}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Precio Anterior / Tachado (Opcional)
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="Para mostrar % OFF en tarjeta"
                value={precioAnterior}
                onChange={(e) => setPrecioAnterior(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 mt-1 text-sm focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              />
              {errors.precioAnterior && (
                <p className="text-xs text-red-600 mt-1">{errors.precioAnterior}</p>
              )}
            </div>
          </div>

          {/* Destacado y Badges de Tienda */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Visibilidad y Etiquetas de Tienda
              </span>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={destacado}
                  onChange={(e) => setDestacado(e.target.checked)}
                  className="rounded text-cyan-600 w-4 h-4"
                />
                <span>Producto Destacado (aparece primero y con badge)</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 block">
                Etiqueta promocional (Badge en tarjeta, opcional)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BADGE_PRESETS.map((preset) => (
                  <button
                    key={preset || "none"}
                    type="button"
                    onClick={() => setEtiquetaEspecial(preset)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                      etiquetaEspecial === preset
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    {preset || "Sin etiqueta"}
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={32}
                placeholder="O escribe una etiqueta corta personalizada..."
                value={etiquetaEspecial}
                onChange={(e) => setEtiquetaEspecial(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 mt-1.5 text-xs bg-white"
              />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Descripción
            </label>
            <textarea
              placeholder="Descripción técnica y beneficios del producto"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 mt-1 text-sm"
              rows="3"
            />
          </div>

          {/* Imagen Principal */}
          <div className="pt-3 border-t space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              Imagen Principal del Producto
            </label>
            <div className="flex items-center gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="imgMode"
                  value="file"
                  checked={imgMode === "file"}
                  onChange={() => setImgMode("file")}
                />{" "}
                Archivo
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="imgMode"
                  value="url"
                  checked={imgMode === "url"}
                  onChange={() => setImgMode("url")}
                />{" "}
                URL
              </label>
            </div>
            {imgMode === "file" ? (
              <input
                type="file"
                accept="image/*"
                onChange={handleImagenFile}
                className="w-full border rounded-lg p-2 text-sm"
              />
            ) : (
              <input
                type="url"
                placeholder="https://tu-imagen-principal..."
                value={imagen}
                onChange={(e) => setImagen(e.target.value)}
                className="w-full border rounded-lg p-2 text-sm"
              />
            )}
            {previewSrc() && (
              <div className="mt-2">
                <p className="text-xs text-slate-500 mb-1">Vista previa:</p>
                <img src={previewSrc()} alt="preview" className="h-20 w-20 object-contain rounded border p-1" />
              </div>
            )}
          </div>

          {/* Galería Adicional */}
          <div className="pt-3 border-t space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              Galería de Imágenes Adicionales
            </label>
            {additionalImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {additionalImages.map((img, index) => (
                  <div key={img.id || img.url} className="relative group">
                    <img
                      src={img.url}
                      alt={`Adicional ${index + 1}`}
                      className="h-16 w-16 object-contain rounded border p-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveAdditionalImage(index)}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Eliminar imagen"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="newAddImgMode"
                  value="url"
                  checked={newAddImgMode === "url"}
                  onChange={() => setNewAddImgMode("url")}
                />{" "}
                URL
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="newAddImgMode"
                  value="file"
                  checked={newAddImgMode === "file"}
                  onChange={() => setNewAddImgMode("file")}
                />{" "}
                Archivo
              </label>
            </div>
            <div className="flex gap-2">
              {newAddImgMode === "url" ? (
                <input
                  type="url"
                  placeholder="URL de imagen adicional"
                  className="w-full border rounded-lg p-2 text-sm"
                  value={newAdditionalImageUrl}
                  onChange={(e) => setNewAdditionalImageUrl(e.target.value)}
                />
              ) : (
                <input
                  type="file"
                  accept="image/*"
                  className="w-full border rounded-lg p-2 text-sm"
                  onChange={(e) => setNewAddFileObj(e.target.files?.[0] || null)}
                />
              )}
              <button
                type="button"
                onClick={handleAddAdditionalImage}
                className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-3.5 py-2 text-xs font-bold shrink-0"
              >
                + Añadir
              </button>
            </div>
          </div>

          {/* Datos de Paquetería */}
          <div className="pt-3 border-t space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Datos de Paquetería (Cotización y Guía) *
              </label>
              <span className="text-[11px] font-semibold text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full">
                Peso y dimensiones reales
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Peso real (kg) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Ej. 2.5"
                  value={pesoKg}
                  onChange={(e) => setPesoKg(e.target.value)}
                  className="w-full border rounded-lg p-2 mt-1 text-sm"
                />
                {errors.pesoKg && <p className="text-[11px] text-red-600 mt-1">{errors.pesoKg}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Largo (cm) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  placeholder="Ej. 30"
                  value={largoCm}
                  onChange={(e) => setLargoCm(e.target.value)}
                  className="w-full border rounded-lg p-2 mt-1 text-sm"
                />
                {errors.largoCm && <p className="text-[11px] text-red-600 mt-1">{errors.largoCm}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Ancho (cm) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  placeholder="Ej. 25"
                  value={anchoCm}
                  onChange={(e) => setAnchoCm(e.target.value)}
                  className="w-full border rounded-lg p-2 mt-1 text-sm"
                />
                {errors.anchoCm && <p className="text-[11px] text-red-600 mt-1">{errors.anchoCm}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Alto (cm) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  placeholder="Ej. 20"
                  value={altoCm}
                  onChange={(e) => setAltoCm(e.target.value)}
                  className="w-full border rounded-lg p-2 mt-1 text-sm"
                />
                {errors.altoCm && <p className="text-[11px] text-red-600 mt-1">{errors.altoCm}</p>}
              </div>
            </div>

            {billableKg > 0 && (
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Peso volumétrico: <strong>{volKg.toFixed(2)} kg</strong>
                </span>
                <span>
                  Peso facturable aprox.: <strong className="text-cyan-700">{billableKg.toFixed(2)} kg</strong>
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-xs font-medium text-gray-600">
                  Clave SAT Carta Porte (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej. 40161500 (usa default si vacío)"
                  value={consignmentNote}
                  onChange={(e) => setConsignmentNote(e.target.value)}
                  className="w-full border rounded-lg p-2 mt-1 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">
                  Tipo de empaque (opcional)
                </label>
                <select
                  value={packageType}
                  onChange={(e) => setPackageType(e.target.value)}
                  className="w-full border rounded-lg p-2 mt-1 text-xs bg-white"
                >
                  <option value="">Usar predeterminado (.env)</option>
                  <option value="4G">4G — Caja de cartón</option>
                  <option value="XBX">XBX — Caja estándar</option>
                  <option value="NMP">NMP — Paquete / Bolsa</option>
                </select>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-100 text-sm font-medium"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg px-5 py-2 text-sm font-bold disabled:bg-gray-400"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Guardando..." : "Guardar producto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalProductoForm;
