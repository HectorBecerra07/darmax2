// src/pages/GraciasCompra.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import SEO from "../components/SEO";

const ease = [0.22, 1, 0.36, 1];

const formatMXN = (value) =>
  Number(value || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const GraciasCompra = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const orderFromState = location.state?.order;

  const order =
    orderFromState ||
    (() => {
      try {
        const raw = localStorage.getItem("ultimoPedido");
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })();

  if (!order) {
    return (
      <section className="min-h-screen bg-[#fbfbfd] text-[#031638] font-montserrat not-italic flex items-center justify-center pt-28 pb-16 px-5">
        <SEO
          title="Compra | Tienda Darmax"
          description="Consulta el resumen de tu pedido en Darmax."
        />
        <div className="max-w-lg w-full rounded-[2rem] bg-white border border-[#cde5f1] p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] mx-auto flex items-center justify-center text-[#288EB9]">
            <ShoppingBagIcon className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-[#031638]">
              No hay información de compra reciente
            </h2>
            <p className="text-sm text-slate-500">
              Puedes revisar tu historial completo desde tu perfil o explorar los insumos disponibles en tienda.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/productos")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md shadow-[#288EB9]/20 hover:brightness-105 transition-all cursor-pointer"
            >
              <span>Ir a la tienda</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
            <Link
              to="/perfil?tab=pedidos"
              className="px-6 py-3 rounded-full border border-[#cde5f1] text-xs font-bold uppercase tracking-[0.14em] text-[#031638] hover:bg-[#F0FCFF] transition-colors"
            >
              Ver mis pedidos
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#fbfbfd] text-[#031638] font-montserrat not-italic relative overflow-hidden pt-28 sm:pt-32 pb-20 px-5 sm:px-8">
      <SEO
        title="¡Gracias por tu compra! | Tienda Darmax"
        description="Tu pedido ha sido registrado correctamente en Darmax."
      />

      {/* Resplandor superior suave */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-[#F0FCFF] via-[#F0FCFF]/50 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease }}
          className="rounded-[2.25rem] bg-white border border-[#cde5f1] shadow-[0_18px_45px_rgba(3,22,56,0.06)] overflow-hidden"
        >
          {/* Encabezado de confirmación */}
          <div className="px-6 sm:px-10 pt-9 pb-7 bg-gradient-to-b from-[#F0FCFF]/85 to-white border-b border-[#cde5f1]/70 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 mx-auto flex items-center justify-center text-emerald-600 shadow-xs">
              <CheckCircleIcon className="w-9 h-9" />
            </div>

            <span className="inline-block text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] text-[#168387]">
              Pedido Confirmado
            </span>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#031638] tracking-tight">
              ¡Gracias por tu compra, {order.cliente || "cliente"}!
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
              Registramos tu pedido{" "}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F0FCFF] border border-[#cde5f1] font-bold text-[#168387]">
                #{order.orden}
              </span>{" "}
              correctamente y ya estamos preparando tu envío.
            </p>

            {order.correo && (
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-500 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-full">
                <EnvelopeIcon className="w-4 h-4 text-[#288EB9] shrink-0" />
                <span>
                  Enviaremos los detalles a{" "}
                  <strong className="text-[#031638]">{order.correo}</strong>
                </span>
              </p>
            )}
          </div>

          {/* Cuerpo con resumen y productos */}
          <div className="p-6 sm:p-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Tarjeta de Envío e Importe */}
              <div className="rounded-2xl bg-[#fbfbfd] border border-[#cde5f1]/80 p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#168387]">
                  <MapPinIcon className="w-4 h-4" />
                  <span>Dirección de entrega</span>
                </div>

                <div className="text-xs sm:text-sm text-slate-600 space-y-1 leading-relaxed">
                  <p className="font-semibold text-[#031638]">
                    {order.direccion}
                  </p>
                  {order.colonia && <p>{order.colonia}</p>}
                  {(order.ciudad || order.estadoDireccion) && (
                    <p>
                      {[order.ciudad, order.estadoDireccion]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}
                  {order.codigoPostal && <p>CP {order.codigoPostal}</p>}
                </div>

                <div className="pt-3 border-t border-[#cde5f1]/70 space-y-2 text-xs sm:text-sm">
                  {order.telefono && (
                    <p className="flex items-center gap-2 text-slate-600">
                      <PhoneIcon className="w-4 h-4 text-[#288EB9] shrink-0" />
                      <span>{order.telefono}</span>
                    </p>
                  )}
                  {order.envio != null && (
                    <p className="flex items-center justify-between text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <TruckIcon className="w-4 h-4 text-[#288EB9]" />
                        <span>Envío</span>
                      </span>
                      <span className="font-semibold text-[#031638]">
                        ${formatMXN(order.envio)} MXN
                      </span>
                    </p>
                  )}
                  {Number(order.descuento || 0) > 0 && (
                    <p className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span>Cupón ({order.cuponCodigo || "Descuento"})</span>
                      <span>-${formatMXN(order.descuento)} MXN</span>
                    </p>
                  )}
                  {Number(order.descuentoEnvio || 0) > 0 && (
                    <p className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span>
                        Descuento en envío ({order.cuponCodigo || "Envío"})
                      </span>
                      <span>-${formatMXN(order.descuentoEnvio)} MXN</span>
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#cde5f1]">
                    <span className="font-bold text-[#031638]">Total pagado</span>
                    <span className="text-lg font-black bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
                      ${formatMXN(order.total)} MXN
                    </span>
                  </div>
                </div>
              </div>

              {/* Tarjeta de Productos */}
              <div className="rounded-2xl bg-[#fbfbfd] border border-[#cde5f1]/80 p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#168387]">
                  <ShoppingBagIcon className="w-4 h-4" />
                  <span>Productos adquiridos</span>
                </div>

                {Array.isArray(order.productos) && order.productos.length > 0 ? (
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 max-h-52 overflow-y-auto pr-1 custom-scrollbar-thin">
                    {order.productos.map((nombre, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200/70"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[11px] font-bold text-[#168387] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-[#031638] leading-snug">
                          {nombre}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">
                    Consulta el detalle de tus artículos dentro de tu perfil.
                  </p>
                )}
              </div>
            </div>

            {/* Acciones */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/perfil?tab=pedidos")}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md shadow-[#288EB9]/25 hover:brightness-105 transition-all cursor-pointer"
              >
                <span>Ver mis pedidos</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate("/productos")}
                className="px-7 py-3.5 rounded-full border border-[#cde5f1] bg-white text-xs font-bold uppercase tracking-[0.14em] text-[#031638] hover:bg-[#F0FCFF] transition-colors cursor-pointer"
              >
                Seguir comprando
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default GraciasCompra;
