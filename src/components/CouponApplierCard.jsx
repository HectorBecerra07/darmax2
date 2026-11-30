import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckBadgeIcon,
  TagIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;

const toMoney = (n) =>
  (Number(n) || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

/**
 * Calcula localmente el descuento de un cupón ya validado cuando cambia el subtotal.
 */
export function computeLocalCouponDiscount(cupon, subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (!cupon || safeSubtotal <= 0) {
    return {
      subtotal: roundMoney(safeSubtotal),
      descuento: 0,
      totalFinal: roundMoney(safeSubtotal),
    };
  }

  let raw = 0;
  if (cupon.tipo === "PORCENTAJE") {
    raw = (safeSubtotal * Math.min(Number(cupon.valor) || 0, 100)) / 100;
    const cap = Number(cupon.descuentoMaximo);
    if (cap > 0) raw = Math.min(raw, cap);
  } else {
    raw = Number(cupon.valor) || 0;
  }

  const descuento = roundMoney(Math.min(raw, safeSubtotal));
  const totalFinal = roundMoney(Math.max(0, safeSubtotal - descuento));
  return { subtotal: roundMoney(safeSubtotal), descuento, totalFinal };
}

/**
 * Tarjeta reutilizable para capturar, validar y mostrar un cupón de descuento
 * dentro de Step4Summary y BundleSummaryStep.
 */
export default function CouponApplierCard({
  subtotal,
  contexto = "CONFIGURADOR",
  pricingPayload = null,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
}) {
  const [codeInput, setCodeInput] = useState("");
  const [validating, setValidating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const sanitizeCouponInput = (val = "") =>
    String(val)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "")
      .slice(0, 32);

  // Revalidar automáticamente si cambia el subtotal o configuración mientras hay un cupón aplicado
  useEffect(() => {
    const code = appliedCoupon?.cupon?.codigo;
    if (!code) return undefined;

    let cancelled = false;
    const revalidate = async () => {
      try {
        const res = await fetch("/api/cupones/validar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            codigo: code,
            subtotal,
            contexto,
            ...(pricingPayload || {}),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (!res.ok || !data.valid || !(data.descuento > 0)) {
          onRemoveCoupon?.();
          toast.error(
            data.message || `El cupón ${code} ya no aplica para esta cotización.`
          );
          return;
        }

        if (
          data.descuento !== appliedCoupon.descuento ||
          data.subtotal !== appliedCoupon.subtotal
        ) {
          onApplyCoupon?.(data);
        }
      } catch {
        // Ignorar errores de red transitorios durante revalidación en segundo plano
      }
    };

    revalidate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, contexto, pricingPayload]);

  const handleApply = async (e) => {
    e?.preventDefault?.();
    const cleaned = sanitizeCouponInput(codeInput);
    if (cleaned.length < 3) {
      setErrorMsg("Ingresa un código válido de al menos 3 caracteres.");
      return;
    }

    setValidating(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/cupones/validar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: cleaned,
          subtotal,
          contexto,
          ...(pricingPayload || {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid || !(data.descuento > 0)) {
        throw new Error(data.message || "El cupón no aplica descuento para esta cotización.");
      }

      onApplyCoupon?.(data);
      setCodeInput("");
      toast.success(data.message || `Cupón ${data.cupon?.codigo} aplicado.`);
    } catch (error) {
      setErrorMsg(error.message || "No se pudo validar el cupón.");
    } finally {
      setValidating(false);
    }
  };

  const cuponInfo = appliedCoupon?.cupon;
  const computed = cuponInfo
    ? computeLocalCouponDiscount(cuponInfo, subtotal)
    : null;

  return (
    <div className="p-5 sm:p-6 bg-white border border-slate-100 rounded-[2rem] shadow-lg shadow-slate-200/40 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-900">
          <TagIcon className="w-4 h-4 text-[#168387]" />
          Cupón o Código de Descuento
        </span>
        {cuponInfo && (
          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Aplicado
          </span>
        )}
      </div>

      {cuponInfo ? (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <CheckBadgeIcon className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-black text-sm tracking-wider text-slate-900 uppercase">
                  {cuponInfo.codigo}
                </span>
                <span className="text-xs font-extrabold text-emerald-700">
                  (
                  {cuponInfo.tipo === "PORCENTAJE"
                    ? `${cuponInfo.valor}% OFF`
                    : `-$${toMoney(cuponInfo.valor)} MXN`}
                  )
                </span>
              </div>
              <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                Ahorro en esta cotización:{" "}
                <strong>-${toMoney(computed?.descuento || 0)} MXN</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              onRemoveCoupon?.();
              toast("Cupón removido.");
            }}
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors shrink-0 cursor-pointer"
          >
            <XMarkIcon className="w-3.5 h-3.5" />
            <span>Quitar</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(sanitizeCouponInput(e.target.value));
                if (errorMsg) setErrorMsg("");
              }}
              maxLength={32}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleApply();
                }
              }}
              placeholder="Ingresa tu código (ej. DARMAX10)"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-bold uppercase tracking-wider text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#168387]/25 focus:border-[#168387] transition-all"
            />
            <button
              type="button"
              onClick={handleApply}
              disabled={validating}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-[#168387] text-white text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {validating ? "Validando..." : "Aplicar"}
            </button>
          </div>
          {errorMsg && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
