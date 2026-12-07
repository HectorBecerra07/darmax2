import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  XMarkIcon,
  ShoppingBagIcon,
  EyeIcon,
  HeartIcon as HeartOutlineIcon,
  TruckIcon,
  CheckBadgeIcon,
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SparklesIcon,
  ArrowsUpDownIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { useCarrito } from "../context/CarritoContext";
import { useFavorites } from "../context/FavoritesContext";
import { getProductos, getCachedProductos } from "../services/productosService";
import SEO from "../components/SEO";

const CATEGORIA_PURIFICADORES = "PurificadoresCaseros";
const ease = [0.22, 1, 0.36, 1];

const agruparPorCategoria = (productos) =>
  productos.reduce((acc, p) => {
    const cat = p.categoria?.nombre || "Sin categoría";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

const money = (n) =>
  `$${Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function buildPagination(current, total) {
  const pages = [];
  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
    return pages;
  }
  pages.push(1);
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  if (left > 2) pages.push("…");
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < total - 1) pages.push("…");
  pages.push(total);
  return pages;
}

function SkeletonCard() {
  return (
    <div className="rounded-[1.75rem] overflow-hidden border border-slate-200/80 bg-white shadow-sm animate-pulse flex flex-col h-full">
      <div className="aspect-[4/3] bg-slate-100" />
      <div className="p-5 space-y-3 flex-1 flex flex-col">
        <div className="h-4 w-24 rounded-full bg-slate-100" />
        <div className="h-5 bg-slate-100 rounded-lg w-4/5" />
        <div className="h-4 bg-slate-100 rounded-lg w-2/3" />
        <div className="mt-auto pt-3 space-y-3">
          <div className="h-7 bg-slate-100 rounded-lg w-1/2" />
          <div className="h-11 bg-slate-100 rounded-full w-full" />
        </div>
      </div>
    </div>
  );
}

function QuickViewModal({ producto, stockEfectivo, onClose, onAdd, onGoDetail }) {
  if (!producto) return null;

  const hasDims =
    Number(producto.pesoKg) > 0 &&
    Number(producto.largoCm) > 0 &&
    Number(producto.anchoCm) > 0 &&
    Number(producto.altoCm) > 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm font-montserrat not-italic"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.22, ease }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[2rem] bg-white border border-slate-100 shadow-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista rápida"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>

        <div className="bg-[#F0FCFF]/70 p-6 flex items-center justify-center min-h-[260px]">
          <img
            src={producto.imagen || "https://via.placeholder.com/400x300"}
            alt={producto.nombre}
            className="max-h-64 w-full object-contain"
          />
        </div>

        <div className="p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            {producto.categoria?.nombre && (
              <span className="inline-block px-3 py-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[10px] font-bold uppercase tracking-wider text-[#168387]">
                {producto.categoria.nombre}
              </span>
            )}
            <h3 className="text-xl font-bold text-[#031638] leading-snug">
              {producto.nombre}
            </h3>
            <p className="text-2xl font-black bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
              {money(producto.precio)}{" "}
              <span className="text-xs font-bold text-slate-400">MXN</span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
              {producto.descripcion || "Producto disponible en la tienda Darmax."}
            </p>
            {hasDims && (
              <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5 pt-1">
                <TruckIcon className="w-4 h-4 text-[#288EB9] shrink-0" />
                <span>
                  Paquete de envío: {producto.pesoKg} kg ({producto.largoCm}×{producto.anchoCm}×{producto.altoCm} cm)
                </span>
              </p>
            )}
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              disabled={stockEfectivo <= 0}
              onClick={() => {
                onAdd(producto);
                onClose();
              }}
              className={`w-full py-3 rounded-full font-bold text-xs uppercase tracking-[0.14em] transition-all flex items-center justify-center gap-2 ${
                stockEfectivo <= 0
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-md hover:brightness-105 cursor-pointer"
              }`}
            >
              <ShoppingBagIcon className="w-4 h-4" />
              <span>{stockEfectivo <= 0 ? "Agotado" : "Agregar al carrito"}</span>
            </button>
            <button
              type="button"
              onClick={() => onGoDetail(producto)}
              className="w-full py-2.5 rounded-full border border-slate-200 text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9] font-bold text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              Ver ficha completa
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ProductCard({ p, stockEfectivo, onVerMas, onAgregar, onQuickView }) {
  const { toggleFavorite, isFavorite, canUseFavorites } = useFavorites();
  const price = Number(p.precio || 0);
  const oldPriceRaw =
    p.precioAnterior != null && Number(p.precioAnterior) > price
      ? Number(p.precioAnterior)
      : p.precio_anterior != null && Number(p.precio_anterior) > price
      ? Number(p.precio_anterior)
      : null;

  const discountPct =
    oldPriceRaw && price > 0
      ? Math.max(1, Math.round(((oldPriceRaw - price) / oldPriceRaw) * 100))
      : p.descuento != null && Number(p.descuento) > 0
      ? Number(p.descuento)
      : null;

  const oldPrice =
    oldPriceRaw ||
    (discountPct && price > 0 ? price / (1 - discountPct / 100) : null);

  const isFav = isFavorite(p.id);
  const hasShippingDims =
    Number(p.pesoKg) > 0 &&
    Number(p.largoCm) > 0 &&
    Number(p.anchoCm) > 0 &&
    Number(p.altoCm) > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease }}
      onClick={() => onVerMas(p)}
      className={`group cursor-pointer rounded-[1.75rem] bg-white border shadow-sm hover:shadow-[0_18px_40px_rgba(40,142,185,0.12)] transition-all duration-300 overflow-hidden flex flex-col h-full ${
        p.destacado
          ? "border-[#288EB9]/45 ring-1 ring-[#288EB9]/15"
          : "border-slate-200/80 hover:border-[#288EB9]/45"
      }`}
    >
      {/* Zona visual superior */}
      <div className="relative bg-gradient-to-b from-[#F0FCFF]/85 to-slate-50/70 p-4 sm:p-5 border-b border-slate-100">
        {/* Badges superiores izquierda estilo e-commerce */}
        <div className="absolute top-3.5 left-3.5 z-10 flex flex-col items-start gap-1.5 max-w-[70%]">
          {(p.destacado || p.etiquetaEspecial) && (
            <div className="flex flex-wrap gap-1">
              {p.destacado && (
                <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                  ★ Destacado
                </span>
              )}
              {p.etiquetaEspecial && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#031638] text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                  {p.etiquetaEspecial}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-1">
            {p.categoria?.nombre && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/95 border border-[#cde5f1] text-[10px] font-bold uppercase tracking-wider text-[#168387] shadow-xs truncate max-w-full">
                {p.categoria.nombre}
              </span>
            )}
            {stockEfectivo <= 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                Agotado
              </span>
            )}
          </div>
        </div>

        {/* Acciones rápidas derecha */}
        <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(p.id);
            }}
            className="h-9 w-9 rounded-full bg-white/95 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-rose-500 hover:border-rose-200 shadow-sm transition-colors cursor-pointer"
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
          >
            {isFav ? (
              <HeartSolidIcon className="w-4 h-4 text-rose-500" />
            ) : (
              <HeartOutlineIcon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(p);
            }}
            className="h-9 w-9 rounded-full bg-white/95 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#288EB9] hover:border-[#288EB9]/40 shadow-sm transition-colors cursor-pointer"
            aria-label="Vista rápida"
            title="Vista rápida"
          >
            <EyeIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="aspect-[4/3] w-full flex items-center justify-center pt-4">
          <img
            src={p.imagen || "https://via.placeholder.com/400x300"}
            alt={p.nombre}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.src = "https://via.placeholder.com/400x300";
            }}
          />
        </div>
      </div>

      {/* Información y CTA */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#031638] leading-snug line-clamp-2 group-hover:text-[#168387] transition-colors">
            {p.nombre}
          </h3>
          {p.descripcion && (
            <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {p.descripcion}
            </p>
          )}
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div>
            {oldPrice && (
              <span className="text-xs font-semibold text-slate-400 line-through block leading-tight">
                {money(oldPrice)} MXN
              </span>
            )}
            <div className="flex items-center justify-between gap-2 mt-0.5">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-xl sm:text-[22px] font-black text-[#031638] leading-none">
                  {money(price)}
                </span>
                <span className="text-[11px] font-bold text-slate-400">MXN</span>
                {discountPct && stockEfectivo > 0 && (
                  <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    {discountPct}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {stockEfectivo === 1 ? (
              <span className="text-[10.5px] font-extrabold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                ¡Última unidad!
              </span>
            ) : stockEfectivo > 1 && stockEfectivo <= 5 ? (
              <span className="text-[10.5px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                ¡Últimas {stockEfectivo} unidades!
              </span>
            ) : stockEfectivo > 5 ? (
              <span className="text-[11px] font-bold text-emerald-700">
                Stock disponible
              </span>
            ) : null}

            {hasShippingDims && (
              <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                <TruckIcon className="w-3.5 h-3.5 text-[#288EB9] shrink-0" />
                <span>{p.pesoKg} kg</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAgregar(p);
            }}
            disabled={stockEfectivo <= 0}
            className={`w-full py-2.5 px-4 rounded-full font-bold text-xs uppercase tracking-[0.12em] flex items-center justify-center gap-2 transition-all duration-300 ${
              stockEfectivo <= 0
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm hover:shadow-md hover:brightness-105 cursor-pointer"
            }`}
          >
            <ShoppingBagIcon className="w-4 h-4" />
            <span>{stockEfectivo <= 0 ? "Agotado" : "Agregar al carrito"}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default function Productos() {
  const [productos, setProductos] = useState(() => getCachedProductos() || []);
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const navigate = useNavigate();
  const [paginaActual, setPaginaActual] = useState(1);
  const [loading, setLoading] = useState(() => !getCachedProductos());
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("relevancia");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [mostrarTodasCategorias, setMostrarTodasCategorias] = useState(false);
  const [mostrarFiltrosMobile, setMostrarFiltrosMobile] = useState(false);
  const CATS_PREVIEW = 8;

  const productosPorPagina = 12;
  const { agregarProducto, carrito } = useCarrito();

  useEffect(() => {
    let isMounted = true;
    const fetchProductos = async () => {
      try {
        const data = await getProductos();
        if (isMounted) {
          setProductos(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        toast.error(error.message || "Error al cargar los productos.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchProductos();
    return () => {
      isMounted = false;
    };
  }, []);

  const productosVisibles = useMemo(
    () =>
      (productos || []).filter(
        (p) =>
          (p.categoria?.nombre || "").toLowerCase() !==
          CATEGORIA_PURIFICADORES.toLowerCase()
      ),
    [productos]
  );

  const categorias = useMemo(() => {
    const set = new Set(
      (productosVisibles || []).map((p) => p.categoria?.nombre).filter(Boolean)
    );
    const arr = Array.from(set).sort((a, b) => a.localeCompare(b));
    return ["Todas", ...arr];
  }, [productosVisibles]);

  useEffect(() => {
    if (!categorias.includes(categoriaActiva)) setCategoriaActiva("Todas");
  }, [categorias, categoriaActiva]);

  const productosPorCategoria = useMemo(
    () => agruparPorCategoria(productosVisibles),
    [productosVisibles]
  );

  const productosFiltrados = useMemo(() => {
    let lista =
      categoriaActiva && categoriaActiva !== "Todas"
        ? productosPorCategoria[categoriaActiva] || []
        : productosVisibles;

    if (onlyFeatured) {
      lista = lista.filter((p) => Boolean(p.destacado));
    }

    if (searchTerm.trim()) {
      const t = searchTerm.toLowerCase();
      lista = lista.filter(
        (p) =>
          (p.nombre || "").toLowerCase().includes(t) ||
          (p.descripcion || "").toLowerCase().includes(t) ||
          (p.categoria?.nombre || "").toLowerCase().includes(t)
      );
    }

    const sorted = [...lista];
    if (sortBy === "relevancia")
      sorted.sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0));
    if (sortBy === "precio_asc")
      sorted.sort((a, b) => (a.precio || 0) - (b.precio || 0));
    if (sortBy === "precio_desc")
      sorted.sort((a, b) => (b.precio || 0) - (a.precio || 0));
    if (sortBy === "nombre")
      sorted.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""));
    if (sortBy === "stock")
      sorted.sort((a, b) => (b.stock ?? 0) - (a.stock ?? 0));

    return sorted;
  }, [
    categoriaActiva,
    onlyFeatured,
    productosPorCategoria,
    productosVisibles,
    searchTerm,
    sortBy,
  ]);

  const totalPaginas =
    Math.ceil(productosFiltrados.length / productosPorPagina) || 1;
  const inicio = (paginaActual - 1) * productosPorPagina;
  const fin = inicio + productosPorPagina;
  const productosPaginados = productosFiltrados.slice(inicio, fin);

  useEffect(() => {
    setPaginaActual(1);
  }, [categoriaActiva, onlyFeatured, searchTerm, sortBy]);

  const getStockEfectivo = (producto) => {
    const itemEnCarrito = carrito.find((item) => item.id === producto.id);
    return (producto.stock ?? 0) - (itemEnCarrito ? itemEnCarrito.cantidad : 0);
  };

  const handleAgregarCarrito = (producto) => {
    if (getStockEfectivo(producto) <= 0) {
      toast.error("No hay más stock disponible para este producto.");
      return;
    }

    agregarProducto(producto, 1);
    toast.success(
      <div className="flex items-center gap-3">
        <img
          src={producto.imagen || "https://via.placeholder.com/40"}
          alt={producto.nombre}
          className="h-8 w-8 rounded-full object-cover ring-2 ring-white"
        />
        <span className="font-semibold text-sm">{producto.nombre} añadido</span>
      </div>
    );
  };

  const handleVerMas = (producto) => navigate(`/producto/${producto.id}`);

  const cambiarPagina = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const categoriasMostradas = useMemo(() => {
    if (mostrarTodasCategorias) return categorias;
    return categorias.slice(0, Math.min(CATS_PREVIEW + 1, categorias.length));
  }, [categorias, mostrarTodasCategorias]);

  const pages = useMemo(
    () => buildPagination(paginaActual, totalPaginas),
    [paginaActual, totalPaginas]
  );

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
      <SEO
        title="Tienda de Productos, Filtros e Insumos | Darmax Agua"
        description="Adquiere insumos, filtros, membranas, tapas y refacciones originales Darmax con envío nacional asegurado a todo México."
        keywords="tienda darmax, insumos purificadora de agua, filtros osmosis inversa, refacciones vending agua, envío nacional darmax"
        canonicalUrl="https://darmaxagua.com.mx/productos"
      />

      <AnimatePresence>
        {quickViewProduct && (
          <QuickViewModal
            producto={quickViewProduct}
            stockEfectivo={getStockEfectivo(quickViewProduct)}
            onClose={() => setQuickViewProduct(null)}
            onAdd={handleAgregarCarrito}
            onGoDetail={(prod) => {
              setQuickViewProduct(null);
              handleVerMas(prod);
            }}
          />
        )}
      </AnimatePresence>

      {/* SECTION 1: HERO LUMINOSO DARMAX */}
      <section className="relative pt-24 pb-8 sm:pt-28 sm:pb-12 overflow-hidden bg-white">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="/img/fondo-nosotros-hero.webp"
            alt="Fondo Tienda Darmax Agua"
            className="w-full h-full object-cover object-center opacity-95"
          />
          <div
            className="absolute -bottom-px inset-x-0 h-16 sm:h-24 bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease }}
            className="text-center max-w-4xl mx-auto"
          >
            <span className="text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-3 block">
              Tienda Darmax
            </span>

            <h1 className="text-3xl sm:text-5xl md:text-[52px] font-bold tracking-tight leading-[1.16] mb-4 text-[#031638]">
              Insumos y Refacciones{" "}
              <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-2 -mb-2">
                Listos para Enviar
              </span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
              Equipa y mantén tu negocio con consumibles originales, cartuchos y refacciones con envío nacional asegurado a todo México.
            </p>
          </motion.div>

          {/* Barra glass de búsqueda, orden y categorías */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease }}
            className="mt-8 sm:mt-10 rounded-[1.75rem] bg-white/90 border border-[#c4eef5] backdrop-blur-md p-3 sm:p-4 shadow-[0_8px_28px_rgba(40,142,185,0.08)] space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-7 relative">
                <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar filtro, cartucho, refacción o insumo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 rounded-full bg-[#F0FCFF]/70 border border-[#cde5f1] text-xs sm:text-sm font-semibold text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                    aria-label="Limpiar búsqueda"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
                <div className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#F0FCFF]/70 border border-[#cde5f1] text-[#031638]">
                  <ArrowsUpDownIcon className="w-4 h-4 text-[#168387] shrink-0" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-xs sm:text-sm font-bold outline-none w-full cursor-pointer"
                  >
                    <option value="relevancia">Orden: Relevancia</option>
                    <option value="precio_asc">Precio: menor a mayor</option>
                    <option value="precio_desc">Precio: mayor a menor</option>
                    <option value="nombre">Nombre: A - Z</option>
                    <option value="stock">Mayor disponibilidad</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
                <span className="px-3.5 py-2.5 rounded-full bg-slate-100/90 text-xs font-bold text-[#031638] whitespace-nowrap">
                  {productosFiltrados.length}{" "}
                  {productosFiltrados.length === 1 ? "producto" : "productos"}
                </span>

                <button
                  type="button"
                  onClick={() => setMostrarFiltrosMobile(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer"
                >
                  <AdjustmentsHorizontalIcon className="w-4 h-4" />
                  <span>Categorías</span>
                </button>
              </div>
            </div>

            {/* Pills rápidas de categoría en escritorio */}
            <div className="hidden md:flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOnlyFeatured((prev) => !prev)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                  onlyFeatured
                    ? "bg-[#031638] text-white shadow-sm"
                    : "bg-amber-50 text-amber-800 border border-amber-200 hover:border-amber-400"
                }`}
              >
                ★ Destacados
              </button>

              {categoriasMostradas.map((cat) => {
                const active = cat === categoriaActiva;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoriaActiva(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                      active
                        ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                        : "bg-[#F0FCFF]/80 text-[#031638] border border-[#cde5f1] hover:border-[#288EB9] hover:text-[#288EB9]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

              {categorias.length > CATS_PREVIEW + 1 && (
                <button
                  type="button"
                  onClick={() => setMostrarTodasCategorias((prev) => !prev)}
                  className="px-3 py-1.5 text-[11px] font-bold text-[#168387] hover:text-[#031638] transition-colors cursor-pointer"
                >
                  {mostrarTodasCategorias ? "Ver menos" : "Ver todas"}
                </button>
              )}
            </div>
          </motion.div>

          {/* Franja de confianza de envíos */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <TruckIcon className="w-4 h-4 text-[#168387]" />
              Envío asegurado a todo México
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckBadgeIcon className="w-4 h-4 text-[#168387]" />
              Insumos y refacciones garantizadas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ChatBubbleLeftRightIcon className="w-4 h-4 text-[#168387]" />
              Soporte técnico directo
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: SIDEBAR DE CATEGORÍAS + CATÁLOGO */}
      <section className="pb-20 pt-4 sm:pt-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Sidebar Desktop */}
            <aside className="hidden lg:block lg:col-span-3">
              <div className="sticky top-28 space-y-5">
                <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-[#168387]">
                    Categorías
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Explora por tipo de insumo o refacción.
                  </p>

                  <div className="space-y-1.5">
                    {categorias.map((cat) => {
                      const active = cat === categoriaActiva;
                      const count =
                        cat === "Todas"
                          ? productosVisibles.length
                          : (productosPorCategoria[cat] || []).length;

                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoriaActiva(cat)}
                          className={`w-full text-left px-4 py-2.5 rounded-2xl border transition-all text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? "bg-[#F0FCFF] border-[#288EB9]/45 text-[#168387] shadow-2xs"
                              : "bg-white border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200"
                          }`}
                        >
                          <span className="truncate">{cat}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              active
                                ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tarjeta puente hacia Configurador de Equipos */}
                <div className="rounded-[2rem] bg-gradient-to-br from-[#031638] via-[#0d3550] to-[#168387] text-white p-6 shadow-lg relative overflow-hidden">
                  <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5eead4] mb-2">
                    <SparklesIcon className="w-3.5 h-3.5" />
                    ¿Buscas planta completa?
                  </span>
                  <h3 className="text-base font-bold leading-snug mb-2">
                    Configura tu vending o purificadora
                  </h3>
                  <p className="text-xs text-slate-200/90 leading-relaxed mb-4">
                    Cotiza tu equipo a medida y aplica cupones promocionales directamente.
                  </p>
                  <Link
                    to="/#catalogo"
                    className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-full bg-white text-[#031638] hover:bg-[#F0FCFF] text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Ir al configurador
                  </Link>
                </div>
              </div>
            </aside>

            {/* Catálogo principal */}
            <div className="lg:col-span-9">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : (
                <>
                  {/* Filtros activos + página */}
                  {(searchTerm || categoriaActiva !== "Todas" || totalPaginas > 1) && (
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {searchTerm && (
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#cde5f1] text-xs font-bold text-[#031638] shadow-xs">
                            Búsqueda: <span className="text-[#168387]">{searchTerm}</span>
                            <button
                              type="button"
                              onClick={() => setSearchTerm("")}
                              className="p-0.5 rounded-full hover:bg-slate-100"
                              aria-label="Quitar búsqueda"
                            >
                              <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        )}
                        {categoriaActiva !== "Todas" && (
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#cde5f1] text-xs font-bold text-[#031638] shadow-xs">
                            Categoría: <span className="text-[#168387]">{categoriaActiva}</span>
                            <button
                              type="button"
                              onClick={() => setCategoriaActiva("Todas")}
                              className="p-0.5 rounded-full hover:bg-slate-100"
                              aria-label="Quitar categoría"
                            >
                              <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 font-semibold">
                        Página <strong className="text-[#031638]">{paginaActual}</strong> de{" "}
                        <strong className="text-[#031638]">{totalPaginas}</strong>
                      </div>
                    </div>
                  )}

                  {productosFiltrados.length === 0 ? (
                    <div className="rounded-[2rem] border border-slate-200/80 bg-white p-10 sm:p-14 text-center shadow-sm">
                      <div className="mx-auto h-14 w-14 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] flex items-center justify-center">
                        <MagnifyingGlassIcon className="w-6 h-6 text-[#168387]" />
                      </div>
                      <h3 className="mt-4 text-xl sm:text-2xl font-bold text-[#031638]">
                        No se encontraron productos
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                        Prueba limpiando los filtros o escribiendo otro término. Si necesitas una pieza especial, también puedes escribirnos en Contacto.
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3 justify-center">
                        {searchTerm && (
                          <button
                            type="button"
                            onClick={() => setSearchTerm("")}
                            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer"
                          >
                            Limpiar búsqueda
                          </button>
                        )}
                        {categoriaActiva !== "Todas" && (
                          <button
                            type="button"
                            onClick={() => setCategoriaActiva("Todas")}
                            className="px-6 py-2.5 rounded-full bg-white border border-slate-200 text-[#031638] text-xs font-bold uppercase tracking-wider hover:bg-slate-50 cursor-pointer"
                          >
                            Ver todas las categorías
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {productosPaginados.map((p) => (
                          <ProductCard
                            key={p.id}
                            p={p}
                            stockEfectivo={getStockEfectivo(p)}
                            onVerMas={handleVerMas}
                            onAgregar={handleAgregarCarrito}
                            onQuickView={setQuickViewProduct}
                          />
                        ))}
                      </div>

                      {totalPaginas > 1 && (
                        <div className="mt-12 flex flex-col items-center gap-3">
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cde5f1] bg-white shadow-sm px-2.5 py-2">
                            <button
                              type="button"
                              onClick={() => cambiarPagina(paginaActual - 1)}
                              disabled={paginaActual === 1}
                              className="h-9 w-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
                              aria-label="Página anterior"
                            >
                              <ChevronLeftIcon className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1">
                              {pages.map((v, idx) =>
                                v === "…" ? (
                                  <span
                                    key={`dots-${idx}`}
                                    className="px-2 text-slate-400 font-bold text-xs"
                                  >
                                    …
                                  </span>
                                ) : (
                                  <button
                                    key={v}
                                    type="button"
                                    onClick={() => cambiarPagina(v)}
                                    className={`h-9 min-w-[36px] px-3 rounded-full text-xs font-bold transition cursor-pointer ${
                                      paginaActual === v
                                        ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                                        : "bg-white text-[#031638] hover:bg-[#F0FCFF]"
                                    }`}
                                    aria-current={paginaActual === v ? "page" : undefined}
                                  >
                                    {v}
                                  </button>
                                )
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => cambiarPagina(paginaActual + 1)}
                              disabled={paginaActual === totalPaginas}
                              className="h-9 w-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
                              aria-label="Página siguiente"
                            >
                              <ChevronRightIcon className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="text-xs text-slate-500 font-medium">
                            Mostrando{" "}
                            <strong className="text-[#031638]">
                              {inicio + 1}–{Math.min(fin, productosFiltrados.length)}
                            </strong>{" "}
                            de <strong className="text-[#031638]">{productosFiltrados.length}</strong>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Modal de categorías en móvil */}
      <AnimatePresence>
        {mostrarFiltrosMobile && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setMostrarFiltrosMobile(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease }}
              className="absolute inset-x-0 bottom-0 rounded-t-[2rem] bg-white border-t border-slate-200 shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <p className="text-base font-bold text-[#031638]">Filtrar por categoría</p>
                <button
                  type="button"
                  onClick={() => setMostrarFiltrosMobile(false)}
                  className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600"
                  aria-label="Cerrar filtros"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-64 overflow-auto space-y-2 pr-1">
                {categorias.map((cat) => {
                  const active = cat === categoriaActiva;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategoriaActiva(cat);
                        setMostrarFiltrosMobile(false);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-2xl border transition text-xs font-bold uppercase tracking-wider ${
                        active
                          ? "bg-[#F0FCFF] border-[#288EB9]/45 text-[#168387]"
                          : "bg-white border-slate-200 text-slate-700"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCategoriaActiva("Todas");
                    setSearchTerm("");
                    setMostrarFiltrosMobile(false);
                  }}
                  className="py-3 rounded-full border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Limpiar
                </button>
                <button
                  type="button"
                  onClick={() => setMostrarFiltrosMobile(false)}
                  className="py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider"
                >
                  Aplicar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
