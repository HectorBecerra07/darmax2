import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CheckCircleIcon,
  CubeIcon,
  HeartIcon as HeartOutlineIcon,
  MinusIcon,
  PlusIcon,
  ScaleIcon,
  ShoppingBagIcon,
  TruckIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { useCarrito } from "../context/CarritoContext";
import { useFavorites } from "../context/FavoritesContext";
import SEO from "../components/SEO";

export default function ProductView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { carrito, agregarProducto } = useCarrito();
  const { toggleFavorite, isFavorite, canUseFavorites } = useFavorites();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [selectedImage, setSelectedImage] = useState(null);
  const imageContainerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsLoading(true);

    const fetchProductDetails = async () => {
      try {
        const res = await fetch(`/api/productos/${id}`);
        if (!res.ok) {
          throw new Error("No se pudo cargar la información del producto.");
        }
        const fullProductData = await res.json();
        setProduct(fullProductData);
        setSelectedImage(
          fullProductData.imagen || fullProductData.imagenes?.[0]?.url || null
        );
      } catch (e) {
        console.error("Error al cargar detalles del producto:", e);
        toast.error("Producto no encontrado.");
        navigate("/productos");
      } finally {
        setIsLoading(false);
        setQuantity(1);
        setActiveTab("description");
      }
    };

    fetchProductDetails();
  }, [id, navigate]);

  const handleMouseMove = (e) => {
    if (!imageContainerRef.current) return;
    const { left, top, width, height } =
      imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    const img = imageContainerRef.current.querySelector("img");
    if (img) img.style.transformOrigin = `${x}% ${y}%`;
  };

  const handleMouseLeave = () => {
    if (!imageContainerRef.current) return;
    const img = imageContainerRef.current.querySelector("img");
    if (img) img.style.transformOrigin = "center center";
  };

  if (isLoading || !product) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#fbfbfd]">
        <div className="w-12 h-12 border-4 border-[#cde5f1] border-t-[#1DB3BA] rounded-full animate-spin" />
      </div>
    );
  }

  const itemEnCarrito = carrito.find((item) => item.id === product.id);
  const cantidadEnCarrito = itemEnCarrito ? itemEnCarrito.cantidad : 0;
  const stockEfectivo = (product.stock ?? 0) - cantidadEnCarrito;
  const isFav = isFavorite(product.id);

  const hasDims =
    Number(product.largoCm) > 0 &&
    Number(product.anchoCm) > 0 &&
    Number(product.altoCm) > 0;

  const imageList = [];
  if (product.imagen) imageList.push({ url: product.imagen, id: "main" });
  if (Array.isArray(product.imagenes)) {
    product.imagenes.forEach((img) => {
      if (img.url) imageList.push({ url: img.url, id: img.id });
    });
  }
  const allProductImages = imageList.filter(
    (img, index, self) => index === self.findIndex((t) => t.url === img.url)
  );

  const handleIncrease = () => {
    if (quantity < stockEfectivo) setQuantity((q) => q + 1);
    else toast.error("No hay más stock disponible.");
  };

  const handleDecrease = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const handleAddToCart = () => {
    if (stockEfectivo <= 0) {
      toast.error("Este producto está agotado.");
      return;
    }
    if (quantity > stockEfectivo) {
      toast.error(`Solo puedes agregar ${stockEfectivo} unidades de este producto.`);
      return;
    }

    agregarProducto(product, quantity);
    toast.success(`${quantity} × ${product.nombre} añadido al carrito`);
  };

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#031638] font-montserrat not-italic pt-24 sm:pt-28 pb-20">
      <SEO
        title={`${product.nombre} | Tienda Darmax`}
        description={
          product.descripcion ||
          `Compra ${product.nombre} en la tienda Darmax con envío nacional asegurado.`
        }
        canonicalUrl={`https://darmaxagua.com.mx/producto/${product.id}`}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-10">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-[#168387] transition-colors">
            Inicio
          </Link>
          <span>/</span>
          <Link to="/productos" className="hover:text-[#168387] transition-colors">
            Tienda
          </Link>
          {product.categoria && (
            <>
              <span>/</span>
              <span className="text-[#168387]">{product.categoria.nombre}</span>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Galería */}
          <div className="lg:col-span-6 flex flex-col-reverse md:flex-row gap-4">
            {allProductImages.length > 1 && (
              <div className="flex md:flex-col gap-3 justify-center md:justify-start overflow-x-auto">
                {allProductImages.map((img, index) => (
                  <button
                    key={img.id || index}
                    type="button"
                    onClick={() => setSelectedImage(img.url)}
                    className={`rounded-2xl border-2 p-1 bg-white transition-all shrink-0 cursor-pointer ${
                      selectedImage === img.url
                        ? "border-[#288EB9] shadow-sm"
                        : "border-slate-200 hover:border-[#cde5f1]"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`${product.nombre} vista ${index + 1}`}
                      className="h-16 w-16 sm:h-20 sm:w-20 object-contain rounded-xl"
                    />
                  </button>
                ))}
              </div>
            )}

            <div
              ref={imageContainerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative aspect-square w-full bg-white border border-slate-200/80 rounded-[2rem] overflow-hidden group shadow-sm p-6 flex items-center justify-center"
            >
              <img
                src={selectedImage || "https://via.placeholder.com/600x600"}
                alt={product.nombre}
                className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-125"
              />
            </div>
          </div>

          {/* Información de producto */}
          <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-3 py-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[11px] font-bold uppercase tracking-wider text-[#168387]">
                    {product.categoria?.nombre || "Catálogo Darmax"}
                  </span>
                  {product.destacado && (
                    <span className="px-2.5 py-1 rounded-md bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-[10px] font-black uppercase tracking-wider">
                      ★ Destacado
                    </span>
                  )}
                  {product.etiquetaEspecial && (
                    <span className="px-2.5 py-1 rounded-md bg-[#031638] text-white text-[10px] font-black uppercase tracking-wider">
                      {product.etiquetaEspecial}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-400">
                  SKU #{product.id}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#031638] leading-tight">
                {product.nombre}
              </h1>

              {Number(product.precioAnterior) > Number(product.precio) && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-400 line-through">
                    ${Number(product.precioAnterior).toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    MXN
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                    {Math.max(
                      1,
                      Math.round(
                        ((Number(product.precioAnterior) - Number(product.precio)) /
                          Number(product.precioAnterior)) *
                          100
                      )
                    )}
                    % OFF
                  </span>
                </div>
              )}

              <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
                  ${Number(product.precio).toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-sm font-bold text-slate-400">MXN</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {stockEfectivo === 1 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 border border-orange-200 text-orange-700 rounded-full text-xs font-extrabold">
                    <CheckCircleIcon className="w-4 h-4" />
                    ¡Última unidad disponible!
                  </span>
                ) : stockEfectivo > 1 && stockEfectivo <= 5 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 rounded-full text-xs font-bold">
                    <CheckCircleIcon className="w-4 h-4" />
                    ¡Últimas {stockEfectivo} unidades!
                  </span>
                ) : stockEfectivo > 5 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full text-xs font-bold">
                    <CheckCircleIcon className="w-4 h-4" />
                    Disponible ({stockEfectivo} en stock)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 text-red-700 rounded-full text-xs font-bold">
                    <XCircleIcon className="w-4 h-4" />
                    Agotado temporalmente
                  </span>
                )}
              </div>
            </div>

            {/* Cantidad + Acciones */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Cantidad
                </span>
                <div className="inline-flex items-center border border-[#cde5f1] rounded-full bg-[#F0FCFF]/60 p-1">
                  <button
                    type="button"
                    onClick={handleDecrease}
                    disabled={quantity <= 1}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#031638] hover:bg-white disabled:opacity-40 transition cursor-pointer"
                    aria-label="Disminuir cantidad"
                  >
                    <MinusIcon className="w-4 h-4" />
                  </button>
                  <span className="px-5 font-extrabold text-base text-[#031638] select-none">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrease}
                    disabled={quantity >= stockEfectivo}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#031638] hover:bg-white disabled:opacity-40 transition cursor-pointer"
                    aria-label="Aumentar cantidad"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={stockEfectivo <= 0}
                  className={`flex-1 py-3.5 px-6 rounded-full font-bold text-xs sm:text-sm uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 transition-all ${
                    stockEfectivo <= 0
                      ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-md hover:shadow-lg hover:brightness-105 cursor-pointer"
                  }`}
                >
                  <ShoppingBagIcon className="w-5 h-5" />
                  <span>
                    {stockEfectivo <= 0 ? "Producto agotado" : "Añadir al carrito"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  aria-label={
                    !canUseFavorites
                      ? "Inicia sesión para añadir a favoritos"
                      : isFav
                      ? "Quitar de favoritos"
                      : "Guardar en favoritos"
                  }
                  title={
                    !canUseFavorites
                      ? "Inicia sesión para añadir a favoritos"
                      : isFav
                      ? "Quitar de favoritos"
                      : "Guardar en favoritos"
                  }
                  className="w-12 h-12 rounded-full border border-slate-200 bg-white hover:border-rose-200 flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors shrink-0 cursor-pointer"
                >
                  {isFav ? (
                    <HeartSolidIcon className="w-5 h-5 text-rose-500" />
                  ) : (
                    <HeartOutlineIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Nota de paquetería */}
            <div className="p-4 rounded-2xl bg-[#F0FCFF]/80 border border-[#cde5f1] flex items-start gap-3">
              <TruckIcon className="w-5 h-5 text-[#168387] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-[#031638] block mb-0.5">
                  Envío cotizado en tiempo real por paquetería
                </strong>
                Calcula el costo exacto de envío al ingresar tu código postal en el carrito.
              </div>
            </div>

            {/* Pestañas */}
            <div>
              <div className="flex gap-2 p-1 rounded-full bg-slate-100 w-fit">
                {[
                  { id: "description", label: "Descripción" },
                  { id: "details", label: "Ficha y envío" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-white text-[#031638] shadow-xs"
                        : "text-slate-500 hover:text-[#031638]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 text-sm text-slate-600 leading-relaxed min-h-[90px]">
                {activeTab === "description" ? (
                  <p>
                    {product.descripcion ||
                      "No hay descripción disponible para este producto."}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                      <CubeIcon className="w-5 h-5 text-[#288EB9] shrink-0" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-400">
                          Dimensiones de paquete
                        </span>
                        <span className="text-xs font-bold text-[#031638]">
                          {hasDims
                            ? `${product.largoCm} × ${product.anchoCm} × ${product.altoCm} cm`
                            : "Por confirmar"}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                      <ScaleIcon className="w-5 h-5 text-[#288EB9] shrink-0" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-400">
                          Peso real
                        </span>
                        <span className="text-xs font-bold text-[#031638]">
                          {product.pesoKg ? `${product.pesoKg} kg` : "Por confirmar"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
