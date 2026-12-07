import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import AuthSecondaryLayout from "./AuthSecondaryLayout";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [verificationStatus, setVerificationStatus] = useState("verifying"); // "verifying" | "success" | "error"
  const [message, setMessage] = useState("Verificando tu correo electrónico...");

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setVerificationStatus("error");
      setMessage("Token de verificación no encontrado.");
      return;
    }

    const verifyToken = async () => {
      try {
        const res = await fetch(`/api/users/verify-email?token=${encodeURIComponent(token)}`);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.message || "No se pudo verificar el correo.");
        }

        setVerificationStatus("success");
        setMessage(data.message || "Tu correo ha sido verificado correctamente.");
        toast.success("¡Tu cuenta ha sido verificada!");
      } catch (error) {
        setVerificationStatus("error");
        setMessage(error.message || "No se pudo verificar el enlace.");
        toast.error("Error al verificar la cuenta.");
      }
    };

    verifyToken();
  }, [searchParams]);

  const heading =
    verificationStatus === "verifying"
      ? "Verificando cuenta..."
      : verificationStatus === "success"
      ? "¡Correo verificado!"
      : "Error de verificación";

  return (
    <AuthSecondaryLayout
      title="Verificación de Correo | Darmax Agua"
      description="Confirma tu correo electrónico para activar tu cuenta en Darmax."
      canonicalUrl="https://darmaxagua.com.mx/verify-email"
      badge={
        <>
          <EnvelopeIcon className="w-3.5 h-3.5" />
          Activación de cuenta
        </>
      }
      heading={heading}
      subtitle={message}
    >
      <div className="py-4 flex flex-col items-center justify-center gap-5 text-center">
        {verificationStatus === "verifying" && (
          <div className="w-12 h-12 border-4 border-[#cde5f1] border-t-[#1DB3BA] rounded-full animate-spin" />
        )}

        {verificationStatus === "success" && (
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <CheckCircleIcon className="w-9 h-9" />
          </div>
        )}

        {verificationStatus === "error" && (
          <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
            <ExclamationTriangleIcon className="w-9 h-9" />
          </div>
        )}

        {(verificationStatus === "success" || verificationStatus === "error") && (
          <Link
            to="/login"
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-md hover:shadow-lg hover:brightness-105 transition-all flex items-center justify-center gap-2"
          >
            <span>Ir a iniciar sesión</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        )}
      </div>
    </AuthSecondaryLayout>
  );
}
