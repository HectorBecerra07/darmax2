import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  TruckIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { useCarrito } from "../../context/CarritoContext";

const ORDER_STATUS_META = {
  PENDIENTE: {
    label: "Por enviarse · Pago pendiente",
    pillClass: "bg-amber-50 text-amber-700 border-amber-200",
    stepIndex: 0,
  },
  PAGADO: {
    label: "Por enviarse · En preparación",
    pillClass: "bg-cyan-50 text-[#168387] border-cyan-200",
    stepIndex: 1,
  },
  ENVIADO: {
    label: "Enviado · En camino",
    pillClass: "bg-blue-50 text-blue-700 border-blue-200",
    stepIndex: 2,
  },
  ENTREGADO: {
    label: "Entregado",
    pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    stepIndex: 3,
  },
  CANCELADO: {
    label: "Cancelado",
    pillClass: "bg-red-50 text-red-700 border-red-200",
    stepIndex: -1,
  },
};

const PROGRESS_STEPS = ["Recibido", "Por enviarse", "Enviado", "Entregado"];

const currency = (n) =>
  Number(n || 0).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  });

const formatDate = (dateStr) => {
  if (!dateStr) return "Fecha no disponible";
  return new Date(dateStr).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Pestaña de pedidos: muestra el carrito actual, pedidos por enviarse y pedidos enviados/entregados.
 */
export default function PerfilPedidosTab({ pedidos, loading }) {
  const { carrito } = useCarrito();
  const [statusFilter, setStatusFilter] = useState("TODOS");

  const cartUnits = useMemo(
    () => carrito.reduce((acc, item) => acc + (Number(item.cantidad) || 1), 0),
    [carrito]
  );

  const cartSubtotal = useMemo(
    () =>
      carrito.reduce(
        (acc, item) => acc + Number(item.precio || 0) * (Number(item.cantidad) || 1),
        0
      ),
    [carrito]
  );

  const counts = useMemo(() => {
    const porEnviar = pedidos.filter(
      (p) => p.estado === "PENDIENTE" || p.estado === "PAGADO"
    ).length;
    const enviados = pedidos.filter((p) => p.estado === "ENVIADO").length;
    const entregados = pedidos.filter((p) => p.estado === "ENTREGADO").length;
    const cancelados = pedidos.filter((p) => p.estado === "CANCELADO").length;
    return { porEnviar, enviados, entregados, cancelados };
  }, [pedidos]);

  const filteredPedidos = useMemo(() => {
    if (statusFilter === "TODOS") return pedidos;
    if (statusFilter === "POR_ENVIAR") {
      return pedidos.filter(
        (p) => p.estado === "PENDIENTE" || p.estado === "PAGADO"
      );
    }
    return pedidos.filter((p) => p.estado === statusFilter);
  }, [pedidos, statusFilter]);

  return (
    <div className="space-y-8">
      {/* 1. ARTÍCULOS ACTUALES EN EL CARRITO */}
      <div className="bg-white border border-[#cde5f1] rounded-[2rem] p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] flex items-center justify-center shrink-0">
              <ShoppingCartIcon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#168387] block">
                Listo para comprar
              </span>
              <h3 className="text-lg font-bold text-[#031638]">
                En tu carrito de compras ({cartUnits}{" "}
                {cartUnits === 1 ? "producto" : "productos"})
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/productos"
              className="px-4 py-2 rounded-full border border-[#cde5f1] text-xs font-bold text-[#031638] hover:bg-[#F0FCFF] transition-colors"
            >
              Seguir comprando
            </Link>
            {carrito.length > 0 && (
              <Link
                to="/carrito"
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-sm hover:brightness-105 inline-flex items-center gap-1.5 transition-all"
              >
                <span>Finalizar compra</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {carrito.length === 0 ? (
          <div className="py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">
            <span>Tu carrito de compras está vacío por el momento.</span>
            <Link
              to="/productos"
              className="font-bold text-[#168387] hover:text-[#288EB9] transition-colors"
            >
              Explorar tienda →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {carrito.map((item) => (
                <Link
                  key={item.id}
                  to={`/producto/${item.id}`}
                  className="p-3.5 rounded-2xl bg-[#F0FCFF]/55 border border-[#cde5f1]/80 hover:border-[#288EB9] transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.imagen || "https://via.placeholder.com/60"}
                      alt={item.nombre}
                      className="w-12 h-12 rounded-xl object-contain bg-white border border-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#031638] truncate">
                        {item.nombre}
                      </p>
                      <p className="text-xs text-slate-500">
                        Cantidad: <strong>{item.cantidad}</strong> ·{" "}
                        {currency(item.precio)} c/u
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-[#031638] shrink-0">
                    {currency(Number(item.precio || 0) * (Number(item.cantidad) || 1))}
                  </span>
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-500">
                Subtotal estimado en carrito (sin envío)
              </span>
              <span className="text-lg font-black text-[#031638]">
                {currency(cartSubtotal)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 2. PEDIDOS REALIZADOS (POR ENVIARSE Y ENVIADOS) */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#168387] block">
              Seguimiento de compras
            </span>
            <h3 className="text-xl font-bold text-[#031638]">
              Pedidos por enviarse y enviados
            </h3>
          </div>

          {pedidos.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {[
                { key: "TODOS", label: `Todos (${pedidos.length})` },
                { key: "POR_ENVIAR", label: `Por enviarse (${counts.porEnviar})` },
                { key: "ENVIADO", label: `Enviados (${counts.enviados})` },
                { key: "ENTREGADO", label: `Entregados (${counts.entregados})` },
                ...(counts.cancelados > 0
                  ? [{ key: "CANCELADO", label: `Cancelados (${counts.cancelados})` }]
                  : []),
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === tab.key
                      ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                      : "bg-white border border-[#cde5f1] text-[#031638] hover:border-[#288EB9]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200/80 space-y-3 shadow-sm">
            <div className="w-10 h-10 border-4 border-[#cde5f1] border-t-[#1DB3BA] rounded-full animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-600">
              Cargando tus pedidos enviados y por enviarse...
            </p>
          </div>
        ) : pedidos.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200/80 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] flex items-center justify-center mx-auto">
              <ShoppingBagIcon className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h4 className="text-xl font-bold text-[#031638]">
                Aún no tienes pedidos confirmados
              </h4>
              <p className="text-xs sm:text-sm text-slate-500">
                Cuando completes tu compra, aquí verás tus pedidos por enviarse, los que ya van en camino y su guía de rastreo.
              </p>
            </div>
            <Link
              to="/productos"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition-all"
            >
              <ShoppingBagIcon className="w-4 h-4" />
              <span>Ir a la tienda</span>
            </Link>
          </div>
        ) : filteredPedidos.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-[2rem] border border-slate-200/80 shadow-sm space-y-3">
            <p className="text-sm font-bold text-[#031638]">
              No tienes pedidos en esa categoría de estatus.
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter("TODOS")}
              className="px-5 py-2 rounded-full border border-[#cde5f1] text-xs font-bold text-[#168387] hover:bg-[#F0FCFF] cursor-pointer"
            >
              Ver todos los pedidos
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredPedidos.map((pedido) => {
              const meta =
                ORDER_STATUS_META[pedido.estado] || ORDER_STATUS_META.PENDIENTE;
              const items = Array.isArray(pedido.productos) ? pedido.productos : [];
              const envio = pedido.envio || null;

              return (
                <article
                  key={pedido.id}
                  className="bg-white border border-slate-200/85 rounded-[2rem] p-6 sm:p-7 shadow-sm hover:shadow-md transition-all space-y-6"
                >
                  {/* Encabezado de orden */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-3.5 py-1.5 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-xs font-black tracking-wide text-[#031638]">
                        Orden #{pedido.orden || pedido.id}
                      </span>
                      <span className="text-xs text-slate-500 font-medium inline-flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5" />
                        {formatDate(pedido.createdAt)}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-bold w-fit ${meta.pillClass}`}
                    >
                      {pedido.estado === "CANCELADO" ? (
                        <XCircleIcon className="w-4 h-4" />
                      ) : (
                        <CheckCircleIcon className="w-4 h-4" />
                      )}
                      {meta.label}
                    </span>
                  </div>

                  {/* Barra visual de progreso */}
                  {meta.stepIndex >= 0 && (
                    <div className="px-1">
                      <div className="grid grid-cols-4 gap-2">
                        {PROGRESS_STEPS.map((stepLabel, idx) => {
                          const completed = idx <= meta.stepIndex;
                          return (
                            <div key={stepLabel} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full transition-all ${
                                  completed
                                    ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA]"
                                    : "bg-slate-200"
                                }`}
                              />
                              <p
                                className={`text-[10px] sm:text-xs font-bold text-center ${
                                  completed ? "text-[#031638]" : "text-slate-400"
                                }`}
                              >
                                {stepLabel}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Productos y Envío */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block">
                        Productos ({items.length})
                      </span>
                      <div className="space-y-2.5">
                        {items.map((line, idx) => {
                          const prod = line.producto || {};
                          return (
                            <Link
                              key={`${pedido.id}-${line.productoId || idx}`}
                              to={line.productoId ? `/producto/${line.productoId}` : "/productos"}
                              className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 hover:border-[#cde5f1] transition-colors flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={prod.imagen || "https://via.placeholder.com/60"}
                                  alt={prod.nombre || "Producto"}
                                  className="w-12 h-12 rounded-xl object-contain bg-white border border-slate-100 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-[#031638] truncate">
                                    {prod.nombre || `Producto #${line.productoId}`}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    Cantidad: <strong>{line.cantidad}</strong> ·{" "}
                                    {currency(line.precioAlComprar)} c/u
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm font-black text-[#031638] shrink-0">
                                {currency(
                                  Number(line.precioAlComprar || 0) *
                                    Number(line.cantidad || 1)
                                )}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Envío y Totales */}
                    <div className="lg:col-span-5 space-y-3">
                      <div className="p-4 rounded-2xl bg-[#F0FCFF]/70 border border-[#cde5f1] space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#168387]">
                            <TruckIcon className="w-4 h-4" />
                            Datos de entrega
                          </span>
                          {envio?.provider && (
                            <span className="text-[11px] font-bold text-[#031638]">
                              {envio.provider}
                              {envio.service ? ` · ${envio.service}` : ""}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                          <MapPinIcon className="w-4 h-4 text-[#288EB9] shrink-0 mt-0.5" />
                          <span>
                            {[
                              pedido.direccion,
                              pedido.colonia,
                              pedido.ciudad,
                              pedido.estadoEnvio,
                              pedido.codigoPostal
                                ? `CP ${pedido.codigoPostal}`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </p>

                        {envio?.trackingNumber ? (
                          <div className="pt-2 border-t border-[#cde5f1] flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs">
                              <span className="text-slate-500 block text-[10px] font-bold uppercase">
                                Número de guía
                              </span>
                              <span className="font-black text-[#031638]">
                                {envio.trackingNumber}
                              </span>
                            </div>
                            {envio.trackingUrl && (
                              <a
                                href={envio.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#288EB9]/40 text-[#168387] hover:bg-[#288EB9] hover:text-white text-xs font-bold transition-colors"
                              >
                                <span>Rastrear paquete</span>
                                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <p className="text-[11px] font-medium text-slate-500 pt-1">
                            La guía de rastreo aparecerá aquí en cuanto sea generada.
                          </p>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#5eead4] block">
                            Total del pedido
                          </span>
                          {envio?.costoEnvio != null && (
                            <span className="text-[11px] text-slate-300 block">
                              Incluye envío ({currency(envio.costoEnvio)})
                            </span>
                          )}
                          {(Number(pedido.descuento || 0) > 0 ||
                            Number(pedido.descuentoEnvio || 0) > 0) && (
                            <span className="text-[11px] text-emerald-300 font-semibold block">
                              Cupón {pedido.cuponCodigo || "aplicado"}:{" "}
                              {Number(pedido.descuento || 0) > 0
                                ? `-${currency(pedido.descuento)} en productos`
                                : ""}
                              {Number(pedido.descuento || 0) > 0 &&
                              Number(pedido.descuentoEnvio || 0) > 0
                                ? " · "
                                : ""}
                              {Number(pedido.descuentoEnvio || 0) > 0
                                ? `-${currency(pedido.descuentoEnvio)} en envío`
                                : ""}
                            </span>
                          )}
                        </div>
                        <span className="text-xl font-black tracking-tight shrink-0">
                          {currency(pedido.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
