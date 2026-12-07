import React from "react";
import { Link } from "react-router-dom";
import {
  CheckBadgeIcon,
  ClockIcon,
  DocumentTextIcon,
  ExclamationCircleIcon,
  PhoneIcon,
  SparklesIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

const WHATSAPP_PHONE = "525519655369";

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

const isExpired = (createdAt, diasValidez = 7) => {
  if (!createdAt) return false;
  const created = new Date(createdAt);
  const expiration = new Date(created.getTime() + diasValidez * 24 * 60 * 60 * 1000);
  return new Date() > expiration;
};

/**
 * Apartado propio de cotizaciones de equipos y paquetes del cliente.
 */
export default function PerfilCotizacionesTab({
  cotizaciones,
  loading,
  cuotaCotizaciones,
}) {
  const handleWhatsAppFollowUp = (cotizacion) => {
    const folioText = cotizacion.folio ? `#${cotizacion.folio}` : "";
    const mensaje = [
      "¡Hola DARMAX!",
      `Quisiera dar seguimiento a mi cotización ${folioText} (${cotizacion.modeloNombre}) por un total de $${Number(
        cotizacion.total || 0
      ).toLocaleString("es-MX")} MXN que generé en el sitio web.`,
      "¿Me podrían brindar información sobre los siguientes pasos?",
    ].join("\n\n");

    window.open(
      `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(mensaje)}`,
      "_blank"
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner de cuota mensual */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-[#F0FCFF] via-white to-[#F0FCFF]/60 border border-[#cde5f1] rounded-[2rem] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#168387] block">
              Apartado de Cotizaciones
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#031638] tracking-tight">
              Cuota Mensual: {cuotaCotizaciones.usadasEsteMes} de{" "}
              {cuotaCotizaciones.limiteMensual} realizadas
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3].map((num) => {
              const usada = num <= cuotaCotizaciones.usadasEsteMes;
              return (
                <div
                  key={num}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                    usada
                      ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-400"
                  }`}
                >
                  <span>Cotización {num}</span>
                  {usada && <span>✓</span>}
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
          Puedes generar hasta <strong>3 cotizaciones por mes</strong> desde el configurador web para asegurar la vigencia de precios y el acompañamiento técnico directo de nuestros asesores.
        </p>

        <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-[#cde5f1]">
          <span className="text-xs font-bold">
            {cuotaCotizaciones.restantesEsteMes > 0 ? (
              <span className="text-[#168387]">
                Te quedan {cuotaCotizaciones.restantesEsteMes} cotización(es) disponible(s) este mes.
              </span>
            ) : (
              <span className="text-amber-700">
                Alcanzaste tus 3 cotizaciones de este mes. Contáctanos por WhatsApp si requieres otra configuración.
              </span>
            )}
          </span>

          <Link
            to="/#catalogo"
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
              cuotaCotizaciones.restantesEsteMes > 0
                ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-md hover:brightness-105"
                : "bg-slate-200 text-slate-500 pointer-events-none"
            }`}
          >
            <SparklesIcon className="w-4 h-4" />
            <span>Ver equipos y paquetes</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200/80 space-y-3 shadow-sm">
          <div className="w-10 h-10 border-4 border-[#cde5f1] border-t-[#1DB3BA] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-600">Cargando tus cotizaciones...</p>
        </div>
      ) : cotizaciones.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] flex items-center justify-center mx-auto">
            <DocumentTextIcon className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h4 className="text-xl font-bold text-[#031638]">
              Aún no tienes cotizaciones registradas
            </h4>
            <p className="text-xs sm:text-sm text-slate-500">
              Al cotizar una planta purificadora, máquina vending o paquete en el configurador, tu folio aparecerá guardado aquí.
            </p>
          </div>
          <Link
            to="/#catalogo"
            className="inline-flex px-6 py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition-all"
          >
            Ir al catálogo y paquetes
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {cotizaciones.map((cot) => {
            const vencida = isExpired(cot.createdAt, cot.diasValidez || 7);
            const extras = Array.isArray(cot.extras) ? cot.extras : [];
            const hasDiscount = Number(cot.descuento) > 0;

            return (
              <article
                key={cot.id || cot.folio}
                className="p-6 sm:p-7 bg-white border border-slate-200/85 rounded-[2rem] shadow-sm hover:shadow-md transition-all space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="px-4 py-1.5 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] font-black text-sm tracking-tight flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest text-slate-400">
                        FOLIO
                      </span>
                      <span className="text-base text-[#031638]">#{cot.folio}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium inline-flex items-center gap-1">
                      <ClockIcon className="w-3.5 h-3.5" />
                      {formatDate(cot.createdAt)}
                    </span>
                  </div>

                  {vencida ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 inline-flex items-center gap-1 w-fit">
                      <ExclamationCircleIcon className="w-3.5 h-3.5" />
                      Vigencia concluida
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1 w-fit">
                      <CheckBadgeIcon className="w-3.5 h-3.5" />
                      Activa ({cot.diasValidez || 7} días)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                  <div className="md:col-span-2 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                      Equipo / Paquete Configurado
                    </span>
                    <h4 className="text-xl font-bold text-[#031638] tracking-tight">
                      {cot.modeloNombre}
                    </h4>

                    {extras.length > 0 && (
                      <div className="pt-1">
                        <span className="text-[11px] font-bold text-slate-500 block mb-1.5">
                          Extras incluidos ({extras.length}):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {extras.map((extra, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                            >
                              {extra.name || extra.extra?.name || "Componente extra"}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 text-xs text-slate-500 space-y-0.5">
                      <p>
                        <strong>Cliente:</strong> {cot.nombreCliente} (CP {cot.cp})
                      </p>
                      <p>
                        <strong>Contacto:</strong> {cot.telefono} • {cot.correo}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-left md:text-right">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                      Inversión Estimada
                    </span>
                    {hasDiscount && (
                      <div className="space-y-0.5 text-xs">
                        {cot.subtotal != null && (
                          <span className="text-slate-400 line-through block">
                            {currency(cot.subtotal)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                          <TagIcon className="w-3.5 h-3.5" />
                          {cot.cuponCodigo || "Cupón"} (-{currency(cot.descuento)})
                        </span>
                      </div>
                    )}
                    <p className="text-2xl sm:text-3xl font-black text-[#031638] tracking-tight">
                      {currency(cot.total)}
                    </p>
                    <span className="text-[10px] text-slate-400 block">
                      *No incluye flete ni viáticos de instalación
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleWhatsAppFollowUp(cot)}
                    className="px-6 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold uppercase tracking-wider transition-all inline-flex items-center gap-2 shadow-sm shadow-green-600/20 cursor-pointer"
                  >
                    <PhoneIcon className="w-4 h-4" />
                    <span>Seguimiento por WhatsApp (#{cot.folio})</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
