import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EnvelopeIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";
import AuthSecondaryLayout from "./AuthSecondaryLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      return toast.error("Por favor, ingresa tu correo electrónico.");
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Enviando enlace...");

    try {
      const res = await fetch("/api/users/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "No se pudo enviar el enlace.");
      }

      toast.success(
        data.message || "Te enviamos un correo con el enlace de recuperación.",
        { id: toastId, duration: 6000 }
      );
      setEmail("");
    } catch (error) {
      toast.error(error.message || "Error al enviar la solicitud.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSecondaryLayout
      title="Recuperar Contraseña | Darmax Agua"
      description="Recupera el acceso a tu cuenta de Darmax Agua."
      canonicalUrl="https://darmaxagua.com.mx/forgot-password"
      badge={
        <>
          <KeyIcon className="w-3.5 h-3.5" />
          Recuperación de acceso
        </>
      }
      heading="Recuperar contraseña"
      subtitle="Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Correo electrónico
          </label>
          <div className="relative">
            <EnvelopeIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isSubmitting ? "Enviando..." : "Enviar enlace"}</span>
          {!isSubmitting && <ArrowRightIcon className="w-4 h-4" />}
        </button>
      </form>

      <div className="pt-2 border-t border-slate-100 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#168387] hover:text-[#288EB9] transition-colors"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Volver a iniciar sesión</span>
        </Link>
      </div>
    </AuthSecondaryLayout>
  );
}
