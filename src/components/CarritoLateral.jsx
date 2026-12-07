import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
  TruckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";
import { useCarrito } from "../context/CarritoContext";

const ease = [0.22, 1, 0.36, 1];

const formatMXN = (value) =>
  Number(value || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const CarritoLateral = ({ isOpen, onClose }) => {
  const {
    carrito,
    eliminarProducto,
    vaciarCarrito,
    incrementarCantidad,
    disminuirCantidad,
    validateCart,
  } = useCarrito();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);

  const validateCartRef = useRef(validateCart);
  validateCartRef.current = validateCart;

  const carritoRef = useRef(carrito);
  carritoRef.current = carrito;

  const eliminarRef = useRef(eliminarProducto);
  eliminarRef.current = eliminarProducto;

  // Validar productos solo al abrir el panel (evita ciclos de re-validación y bloqueos de scroll)
  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }

    validateCartRef.current?.();
    const outOfStock = (carritoRef.current || []).filter(
      (item) => (item.stock ?? 0) <= 0
    );
    if (outOfStock.length > 0) {
      outOfStock.forEach((item) =>
        eliminarRef.current?.(item.id, { showToast: false })
      );
      toast("Algunos productos se quitaron por falta de stock.", {
        icon: "ℹ️",
      });
    }
  }, [isOpen]);

  // Cerrar con tecla Escape sin alterar el scrollbar de <html> (evita saltos de página)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const total = carrito.reduce(
    (acc, p) => acc + Number(p.precio || 0) * (p.cantidad || 0),
    0
  );
  const totalUnidades = carrito.reduce(
    (acc, p) => acc + Number(p.cantidad || 0),
    0
  );

  const handleCheckout = () => {
    onClose?.();
    navigate("/carrito");
  };

  const handleExploreStore = () => {
    onClose?.();
    navigate("/productos");
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end font-montserrat not-italic"
          role="dialog"
          aria-modal="true"
          aria-labelledby="carrito-lateral-title"
        >
          {/* Backdrop con desenfoque */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-[#031638]/45 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Panel lateral */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#fbfbfd] text-[#031638] shadow-2xl border-l border-[#cde5f1]/80"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 bg-white border-b border-[#cde5f1]/70 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-[0.24em] text-[#168387] block">
                  Tu selección
                </span>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <h2
                    id="carrito-lateral-title"
                    className="text-lg sm:text-xl font-bold text-[#031638] truncate"
                  >
                    Carrito de compras
                  </h2>
                  {totalUnidades > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[11px] font-bold text-[#168387] shrink-0">
                      {totalUnidades}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar carrito"
                className="w-9 h-9 rounded-full bg-slate-100/90 hover:bg-[#F0FCFF] border border-slate-200 hover:border-[#cde5f1] flex items-center justify-center text-slate-500 hover:text-[#168387] transition-colors cursor-pointer shrink-0"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Cuerpo / Lista */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5 custom-scrollbar-thin">
              {carrito.length === 0 ? (
                <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center px-4 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] flex items-center justify-center text-[#288EB9] shadow-sm">
                    <ShoppingBagIcon className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5 max-w-xs">
                    <h3 className="text-lg font-bold text-[#031638]">
                      Tu carrito está vacío
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      Explora nuestros insumos, filtros e implementos disponibles en tienda para añadirlos aquí.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExploreStore}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md shadow-[#288EB9]/20 hover:brightness-105 transition-all cursor-pointer"
                  >
                    <span>Explorar tienda</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <ul role="list" className="space-y-3.5">
                  {carrito.map((product) => {
                    const qty = Number(product.cantidad || 0);
                    const stock = Number(product.stock ?? 0);
                    const unitPrice = Number(product.precio || 0);
                    const lineTotal = unitPrice * qty;

                    return (
                      <li
                        key={product.id}
                        className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex gap-3.5 items-start transition-colors hover:border-[#cde5f1]"
                      >
                        <Link
                          to={`/producto/${product.id}`}
                          onClick={onClose}
                          className="w-20 h-20 rounded-xl bg-[#F0FCFF]/70 border border-[#cde5f1]/70 overflow-hidden shrink-0 flex items-center justify-center p-1.5"
                        >
                          <img
                            src={product.imagen || "https://via.placeholder.com/150"}
                            alt={product.nombre}
                            className="w-full h-full object-contain"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/producto/${product.id}`}
                                onClick={onClose}
                                className="text-sm font-bold text-[#031638] hover:text-[#168387] transition-colors line-clamp-2 leading-snug"
                              >
                                {product.nombre}
                              </Link>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                ${formatMXN(unitPrice)} c/u
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => eliminarProducto(product.id)}
                              aria-label={`Quitar ${product.nombre}`}
                              title="Quitar producto"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            {/* Selector de cantidad */}
                            <div className="inline-flex items-center rounded-full border border-[#cde5f1] bg-[#fbfbfd] p-0.5">
                              <button
                                type="button"
                                onClick={() => disminuirCantidad(product.id)}
                                aria-label={`Disminuir cantidad de ${product.nombre}`}
                                className="w-7 h-7 rounded-full flex items-center justify-center text-[#031638] hover:bg-[#F0FCFF] hover:text-[#168387] transition-colors cursor-pointer"
                              >
                                <MinusIcon className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[26px] text-center text-xs font-bold text-[#031638]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => incrementarCantidad(product.id)}
                                disabled={stock > 0 ? qty >= stock : false}
                                aria-label={`Aumentar cantidad de ${product.nombre}`}
                                className="w-7 h-7 rounded-full flex items-center justify-center text-[#031638] hover:bg-[#F0FCFF] hover:text-[#168387] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              >
                                <PlusIcon className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Subtotal de línea */}
                            <div className="text-right">
                              <p className="text-sm font-black bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
                                ${formatMXN(lineTotal)}
                              </p>
                              {stock > 0 && qty >= stock && (
                                <span className="text-[10px] font-semibold text-amber-600 block">
                                  Máx. {stock} disp.
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer / Acciones */}
            {carrito.length > 0 && (
              <div className="px-5 sm:px-6 py-4 sm:py-5 bg-white border-t border-[#cde5f1]/80 space-y-3.5 shrink-0 shadow-[0_-8px_24px_rgba(3,22,56,0.04)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Subtotal ({totalUnidades}{" "}
                    {totalUnidades === 1 ? "producto" : "productos"})
                  </span>
                  <span className="text-xl font-black text-[#031638]">
                    ${formatMXN(total)}{" "}
                    <span className="text-xs font-bold text-slate-400">MXN</span>
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-[#F0FCFF]/80 border border-[#cde5f1]/70 rounded-xl px-3 py-2">
                  <TruckIcon className="w-4 h-4 text-[#288EB9] shrink-0" />
                  <span>
                    Envío nacional asegurado calculado en el siguiente paso.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={total <= 0}
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-md shadow-[#288EB9]/25 hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Finalizar compra</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-between pt-0.5 text-xs">
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-bold text-[#168387] hover:text-[#288EB9] transition-colors cursor-pointer"
                  >
                    Seguir comprando →
                  </button>

                  {!confirmClear ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      Vaciar carrito
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          vaciarCarrito();
                          setConfirmClear(false);
                        }}
                        className="font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Confirmar vaciado
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CarritoLateral;
