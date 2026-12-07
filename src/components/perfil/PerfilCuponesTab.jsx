import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRightIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  SparklesIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

const SCOPE_LABELS = {
  TODOS: "Todo Darmax · Tienda y Cotizador",
  TIENDA: "Tienda en línea",
  CONFIGURADOR: "Configurador de Equipos",
  PAQUETES: "Paquetes / Combos",
};

const toMoney = (n) =>
  Number(n || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const formatExpiry = (iso) => {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return null;
  }
};

/**
 * Apartado de cupones disponibles (generales, por tiempo ilimitado o campañas activas).
 */
export default function PerfilCuponesTab({ cupones, loading }) {
  const [filterType, setFilterType] = useState("TODOS"); // TODOS | GENERALES | ILIMITADOS
  const [copiedId, setCopiedId] = useState(null);

  const filteredCupones = useMemo(() => {
    if (filterType === "GENERALES") {
      return cupones.filter((c) => (c.aplicaEn || "TODOS") === "TODOS");
    }
    if (filterType === "ILIMITADOS") {
      return cupones.filter((c) => !c.fechaExpiracion);
    }
    return cupones;
  }, [cupones, filterType]);

  const handleCopy = async (cupon) => {
    try {
      await navigator.clipboard.writeText(cupon.codigo);
      setCopiedId(cupon.id);
      toast.success(`Código ${cupon.codigo} copiado. Úsalo al cotizar en el catálogo.`);
      setTimeout(() => {
        setCopiedId((curr) => (curr === cupon.id ? null : curr));
      }, 2200);
    } catch {
      toast.error("No se pudo copiar automáticamente; cópialo manualmente.");
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200/80 space-y-3 shadow-sm">
        <div className="w-10 h-10 border-4 border-[#cde5f1] border-t-[#1DB3BA] rounded-full animate-spin mx-auto" />
        <p className="text-sm font-bold text-slate-600">
          Buscando cupones y descuentos disponibles...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado del apartado */}
      <div className="p-6 sm:p-7 bg-gradient-to-r from-[#F0FCFF] via-white to-[#F0FCFF]/70 border border-[#cde5f1] rounded-[2rem] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#168387] block">
            Beneficios y Descuentos
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-[#031638]">
            Cupones disponibles para ti
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Copia el código que aplique a tu inversión e ingrésalo en el resumen final de tu cotización.
          </p>
        </div>

        {cupones.length > 0 && (
          <div className="flex flex-wrap gap-2 shrink-0">
            {[
              { key: "TODOS", label: `Todos (${cupones.length})` },
              { key: "GENERALES", label: "Generales" },
              { key: "ILIMITADOS", label: "Tiempo ilimitado" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterType(tab.key)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  filterType === tab.key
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

      {cupones.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-[2rem] border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] flex items-center justify-center mx-auto">
            <TagIcon className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h4 className="text-xl font-bold text-[#031638]">
              No hay cupones activos en este momento
            </h4>
            <p className="text-xs sm:text-sm text-slate-500">
              Cuando publiquemos nuevos descuentos generales o promociones especiales, aparecerán aquí para que puedas aprovecharlos.
            </p>
          </div>
          <Link
            to="/#catalogo"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition-all"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>Ver equipos y paquetes</span>
          </Link>
        </div>
      ) : filteredCupones.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-[2rem] border border-slate-200/80 shadow-sm space-y-3">
          <p className="text-sm font-bold text-[#031638]">
            No hay cupones disponibles en ese filtro.
          </p>
          <button
            type="button"
            onClick={() => setFilterType("TODOS")}
            className="px-5 py-2 rounded-full border border-[#cde5f1] text-xs font-bold text-[#168387] hover:bg-[#F0FCFF] cursor-pointer"
          >
            Mostrar todos los cupones
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCupones.map((cupon) => {
            const isCopied = copiedId === cupon.id;
            const expiryText = formatExpiry(cupon.fechaExpiracion);
            const isUnlimitedTime = !cupon.fechaExpiracion;
            const isGeneral = (cupon.aplicaEn || "TODOS") === "TODOS";
            const remainingUses =
              cupon.usosMaximos != null
                ? Math.max(0, cupon.usosMaximos - (cupon.usosActuales || 0))
                : null;

            return (
              <article
                key={cupon.id}
                className="bg-white border-2 border-dashed border-[#cde5f1] hover:border-[#288EB9]/70 rounded-[2rem] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  {/* Badges superiores */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                      {cupon.tipo === "ENVIO"
                        ? `${cupon.valor}% EN ENVÍO`
                        : cupon.tipo === "PORCENTAJE"
                        ? `${cupon.valor}% DE DESCUENTO`
                        : `-$${toMoney(cupon.valor)} MXN`}
                    </span>

                    {isGeneral && (
                      <span className="px-2.5 py-1 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] text-[10px] font-bold uppercase tracking-wider">
                        General
                      </span>
                    )}

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        isUnlimitedTime
                          ? "bg-slate-900 text-[#5eead4] border-slate-900"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      <ClockIcon className="w-3 h-3" />
                      {isUnlimitedTime ? "Tiempo ilimitado" : `Hasta ${expiryText}`}
                    </span>
                  </div>

                  {/* Código + botón copiar */}
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F0FCFF]/70 border border-[#cde5f1]">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Código de cupón
                      </span>
                      <span className="text-lg sm:text-xl font-black tracking-widest text-[#031638] uppercase break-all">
                        {cupon.codigo}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(cupon)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                        isCopied
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-[#288EB9]/40 text-[#168387] hover:bg-[#288EB9] hover:text-white"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <CheckIcon className="w-4 h-4" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <ClipboardDocumentIcon className="w-4 h-4" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>

                  {cupon.descripcion && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {cupon.descripcion}
                    </p>
                  )}

                  {/* Condiciones */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                    <span>
                      Aplica en:{" "}
                      <strong className="text-[#031638]">
                        {SCOPE_LABELS[cupon.aplicaEn] || cupon.aplicaEn}
                      </strong>
                    </span>
                    <span>
                      Inversión mínima:{" "}
                      <strong className="text-[#031638]">
                        {cupon.montoMinimo > 0
                          ? `$${toMoney(cupon.montoMinimo)} MXN`
                          : "Sin mínimo"}
                      </strong>
                    </span>
                    {cupon.descuentoMaximo != null &&
                      (cupon.tipo === "PORCENTAJE" || cupon.tipo === "ENVIO") && (
                      <span>
                        Tope:{" "}
                        <strong className="text-[#031638]">
                          ${toMoney(cupon.descuentoMaximo)} MXN
                        </strong>
                      </span>
                    )}
                    {remainingUses != null && (
                      <span>
                        Disponibles:{" "}
                        <strong className="text-[#031638]">{remainingUses} usos</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <Link
                    to={
                      cupon.aplicaEn === "TIENDA" || cupon.tipo === "ENVIO"
                        ? "/productos"
                        : "/#catalogo"
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#168387] hover:text-[#288EB9] transition-colors"
                  >
                    <span>
                      {cupon.aplicaEn === "TIENDA" || cupon.tipo === "ENVIO"
                        ? "Ir a la Tienda"
                        : "Usar en el catálogo"}
                    </span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
