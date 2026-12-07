import React, { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import AuthSecondaryLayout from "./AuthSecondaryLayout";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = searchParams.get("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      return toast.error("Ambos campos de contraseña son obligatorios.");
    }
    if (password !== confirmPassword) {
      return toast.error("Las contraseñas no coinciden.");
    }
    if (!token) {
      return toast.error("Token de recuperación no encontrado. Solicita un nuevo enlace.");
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Restableciendo contraseña...");

    try {
      const res = await fetch("/api/users/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "No se pudo restablecer la contraseña.");
      }

      toast.success(data.message || "Contraseña actualizada correctamente.", {
        id: toastId,
      });
      navigate("/login");
    } catch (error) {
      toast.error(error.message || "Error al restablecer la contraseña.", {
        id: toastId,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSecondaryLayout
      title="Restablecer Contraseña | Darmax Agua"
      description="Define una nueva contraseña para tu cuenta Darmax."
      canonicalUrl="https://darmaxagua.com.mx/reset-password"
      badge={
        <>
          <ShieldCheckIcon className="w-3.5 h-3.5" />
          Seguridad Darmax
        </>
      }
      heading="Nueva contraseña"
      subtitle="Ingresa y confirma tu nueva contraseña para volver a acceder."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Nueva contraseña
          </label>
          <div className="relative">
            <LockClosedIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Nueva contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isSubmitting}
              className="w-full pl-10 pr-11 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-[#168387] transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeSlashIcon className="w-4 h-4" />
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Confirmar contraseña
          </label>
          <div className="relative">
            <LockClosedIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Repite la nueva contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
          <span>{isSubmitting ? "Guardando..." : "Restablecer contraseña"}</span>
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
