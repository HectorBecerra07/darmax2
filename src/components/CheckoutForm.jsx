// src/components/CheckoutForm.jsx
import React, { useState } from "react";
import { useCarrito } from "../context/CarritoContext";
import { useUser } from "../context/UserContext";
import { useNavigate, Link } from "react-router-dom";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import {
  LockClosedIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const API_URL = "";

// Recibe centavos y devuelve string formateado con miles y 2 decimales
const currencyFixed = (cents) =>
  new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(cents || 0) / 100);

const formatMXN = (val) =>
  Number(val || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const CheckoutForm = ({
  shippingAddress,
  amount,
  cartItems = [],
  paymentIntentId,
  quotationId,
  rateId,
  rateToken,
  shippingTotal = 0,
  descuento = 0,
  descuentoEnvio = 0,
  cuponCodigo = null,
  totalConEnvio = 0,
  rateInfo,
  userId,
}) => {
  const { vaciarCarrito } = useCarrito();
  const { user } = useUser();
  const navigate = useNavigate();

  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const guardarPedidoLocal = (paymentId, realOrden = null) => {
    const numeroOrden = Number(localStorage.getItem("numeroOrden")) || 1;
    const emailDestino = user?.email || shippingAddress.email;

    const nuevoPedido = {
      id: Date.now(),
      orden: realOrden || numeroOrden,
      paymentId,
      cliente: shippingAddress.nombre || user?.name || "",
      correo: emailDestino,
      telefono: shippingAddress.telefono,
      direccion: shippingAddress.calle,
      colonia: shippingAddress.colonia,
      ciudad: shippingAddress.ciudad,
      estadoDireccion: shippingAddress.estado,
      codigoPostal: shippingAddress.codigoPostal,
      productos: cartItems.map((p) => p.nombre),
      descuento: Number(descuento || 0),
      descuentoEnvio: Number(descuentoEnvio || 0),
      cuponCodigo: cuponCodigo || null,
      envio: shippingTotal,
      total: totalConEnvio,
      estadoPedido: "Pagado",
      creadoEn: new Date().toISOString(),
      quotationId: quotationId || null,
      rateId: rateId || null,
    };

    try {
      const pedidosAdmin = JSON.parse(localStorage.getItem("pedidos")) || [];
      localStorage.setItem(
        "pedidos",
        JSON.stringify([nuevoPedido, ...pedidosAdmin])
      );

      if (emailDestino) {
        const keyUsuario = `pedidos-${emailDestino}`;
        const pedidosUsuario = JSON.parse(localStorage.getItem(keyUsuario)) || [];
        localStorage.setItem(
          keyUsuario,
          JSON.stringify([nuevoPedido, ...pedidosUsuario])
        );
      }

      if (!realOrden) {
        localStorage.setItem("numeroOrden", String(numeroOrden + 1));
      }
      localStorage.setItem("ultimoPedido", JSON.stringify(nuevoPedido));
    } catch {
      // Ignorar errores de almacenamiento local lleno
    }

    return nuevoPedido;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!stripe || !elements) {
      toast.error("El formulario de pago aún se está cargando. Intenta en unos segundos.");
      return;
    }

    if (
      !shippingAddress.nombre?.trim() ||
      !shippingAddress.email?.trim() ||
      !shippingAddress.calle?.trim() ||
      !shippingAddress.codigoPostal?.trim()
    ) {
      const msg =
        "Completa todos tus datos y dirección en el Paso 2 antes de pagar.";
      setSubmitError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);

    try {
      const emailToUse = user?.email || shippingAddress.email;

      // 1) Actualizar PaymentIntent con email si es invitado
      if (paymentIntentId && !user && emailToUse) {
        try {
          await fetch(`${API_URL}/api/payments/update-payment-intent-email`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentIntentId,
              email: emailToUse,
            }),
          });
        } catch (err) {
          console.error("Error actualizando email del PaymentIntent:", err);
        }
      }

      // 2) Confirmar pago con Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (error) {
        const msg = error.message || "Error al procesar el pago.";
        setSubmitError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        // 3) Registrar pedido en el backend (Prisma: Pedido + Stock + Envío)
        let pedidoBackend = null;
        try {
          const res = await fetch(`${API_URL}/api/orders/confirm`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentIntentId: paymentIntent.id,
              shippingAddress,
              cartItems: cartItems.map((item) => ({
                id: item.id,
                cantidad: item.cantidad || 1,
              })),
              rateToken: rateToken || null,
              userId: userId || null,
            }),
          });

          const data = await res.json();
          if (!res.ok || !data.ok) {
            const msg =
              data?.error ||
              `Tu pago (${paymentIntent.id}) fue procesado, pero no se pudo registrar el pedido. Contáctanos con esa referencia.`;
            setSubmitError(msg);
            toast.error(msg);
            return;
          }
          pedidoBackend = data.pedido;
        } catch (err) {
          console.error("Error llamando a /api/orders/confirm:", err);
          const msg = `Error de conexión registrando el pedido. Conserva tu referencia de pago: ${paymentIntent.id}`;
          setSubmitError(msg);
          toast.error(msg);
          return;
        }

        const nuevoPedido = guardarPedidoLocal(
          paymentIntent.id,
          pedidoBackend?.orden || null
        );

        vaciarCarrito();
        toast.success("¡Pago confirmado con éxito!");
        navigate("/gracias-compra", { state: { order: nuevoPedido } });
      } else {
        const msg = "No se pudo completar el pago. Verifica tu método e intenta de nuevo.";
        setSubmitError(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const subtotalCents = cartItems.reduce(
    (acc, i) =>
      acc + Math.round(Number(i.precio || 0) * 100) * Number(i.cantidad || 1),
    0
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full flex flex-col gap-5 font-montserrat not-italic"
    >
      {/* Resumen compacto de compra */}
      <div className="rounded-2xl bg-[#fbfbfd] border border-[#cde5f1]/80 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#031638]">
            Desglose final del pedido
          </h3>
          <span className="text-[11px] font-bold text-[#168387] bg-[#F0FCFF] border border-[#cde5f1] px-2.5 py-0.5 rounded-full">
            {cartItems.reduce((acc, i) => acc + Number(i.cantidad || 0), 0)}{" "}
            artículo(s)
          </span>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs sm:text-sm custom-scrollbar-thin">
          {cartItems.length === 0 ? (
            <p className="text-slate-500 text-center py-4">
              No tienes productos en tu carrito.
            </p>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-start gap-3 py-1"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#031638] truncate">
                    {item.nombre}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Cantidad: {item.cantidad}
                  </p>
                </div>
                <p className="font-bold text-[#031638] whitespace-nowrap">
                  ${currencyFixed(Number(item.precio || 0) * 100 * (item.cantidad || 1))}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-[#cde5f1]/70 space-y-1.5 text-xs sm:text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal de productos</span>
            <span className="font-semibold text-[#031638]">
              ${currencyFixed(subtotalCents)} MXN
            </span>
          </div>
          {Number(descuento || 0) > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Cupón ({cuponCodigo || "Descuento"})</span>
              <span>-${formatMXN(descuento)} MXN</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Envío nacional asegurado</span>
            <span className="font-semibold text-[#031638]">
              ${formatMXN(shippingTotal)} MXN
            </span>
          </div>
          {Number(descuentoEnvio || 0) > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Descuento en envío ({cuponCodigo || "Envío"})</span>
              <span>-${formatMXN(descuentoEnvio)} MXN</span>
            </div>
          )}
          <div className="flex justify-between items-center text-base font-black text-[#031638] pt-2 border-t border-dashed border-[#cde5f1]">
            <span>Total a pagar</span>
            <span className="text-lg bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
              ${formatMXN(totalConEnvio)} MXN
            </span>
          </div>
        </div>
      </div>

      {/* Elemento de pago de Stripe */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-[#031638]">
            <LockClosedIcon className="w-4 h-4 text-[#168387]" />
            <span>Datos de pago seguro</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            <ShieldCheckIcon className="w-3.5 h-3.5" />
            <span>Stripe SSL</span>
          </span>
        </div>

        <PaymentElement />

        {submitError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium">
            <ExclamationTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !stripe || !elements}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white py-3.5 px-6 font-bold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-lg shadow-[#288EB9]/25 hover:brightness-105 transition-all disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        >
          <LockClosedIcon className="w-4 h-4" />
          <span>
            {loading
              ? "Procesando pago..."
              : `Pagar $${formatMXN(totalConEnvio)} MXN`}
          </span>
        </button>

        <div className="space-y-1 text-center pt-1">
          <p className="text-[11px] text-slate-500">
            Al completar tu compra, aceptas nuestros{" "}
            <Link
              to="/terminos-y-condiciones"
              target="_blank"
              className="font-semibold text-[#168387] hover:text-[#288EB9] underline-offset-2 hover:underline"
            >
              Términos y Condiciones
            </Link>{" "}
            y{" "}
            <Link
              to="/politica-de-privacidad"
              target="_blank"
              className="font-semibold text-[#168387] hover:text-[#288EB9] underline-offset-2 hover:underline"
            >
              Política de Privacidad
            </Link>
            .
          </p>
          <p className="text-[11px] text-slate-400">
            Tu transacción está protegida y procesada de forma cifrada con Stripe.
          </p>
        </div>
      </div>
    </form>
  );
};

export default CheckoutForm;
