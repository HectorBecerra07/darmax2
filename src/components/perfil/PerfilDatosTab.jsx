import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircleIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

/**
 * Pestaña para editar datos personales y dirección predeterminada de envío del cliente.
 */
export default function PerfilDatosTab({ user, token, onUserUpdated }) {
  const [form, setForm] = useState({
    name: "",
    telefono: "",
    calle: "",
    codigoPostal: "",
    colonia: "",
    ciudad: "",
    estadoEnvio: "",
    pais: "México",
  });

  const [coloniasOptions, setColoniasOptions] = useState([]);
  const [cpLoading, setCpLoading] = useState(false);
  const [cpError, setCpError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      telefono: user.telefono || "",
      calle: user.calle || "",
      codigoPostal: user.codigoPostal || "",
      colonia: user.colonia || "",
      ciudad: user.ciudad || "",
      estadoEnvio: user.estadoEnvio || "",
      pais: user.pais || "México",
    });
  }, [user]);

  const buscarPorCP = async (cp) => {
    setCpError("");
    setColoniasOptions([]);
    if (!/^\d{5}$/.test(cp)) return;

    setCpLoading(true);
    try {
      const res = await fetch(`/api/postalcode/${cp}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error || !data.codigo_postal) {
        throw new Error(data.error || data.message || "No se encontró ese código postal.");
      }

      const { codigo_postal } = data;
      let listaColonias = [];
      if (Array.isArray(codigo_postal.colonias) && codigo_postal.colonias.length > 0) {
        if (typeof codigo_postal.colonias[0] === "string") {
          listaColonias = [...new Set(codigo_postal.colonias)];
        } else {
          listaColonias = [
            ...new Set(codigo_postal.colonias.map((c) => c.colonia).filter(Boolean)),
          ];
        }
      }

      setColoniasOptions(listaColonias);
      setForm((prev) => ({
        ...prev,
        estadoEnvio: codigo_postal.estado || prev.estadoEnvio,
        ciudad: codigo_postal.municipio || prev.ciudad,
        colonia: listaColonias.includes(prev.colonia)
          ? prev.colonia
          : listaColonias[0] || prev.colonia,
      }));
    } catch (err) {
      setCpError(err.message || "No pudimos validar el código postal.");
    } finally {
      setCpLoading(false);
    }
  };

  const handleChange = (field, value) => {
    const cleanValue =
      field === "codigoPostal" ? value.replace(/\D/g, "").slice(0, 5) : value;

    setForm((prev) => ({ ...prev, [field]: cleanValue }));

    if (field === "codigoPostal") {
      if (cleanValue.length === 5) {
        buscarPorCP(cleanValue);
      } else {
        setColoniasOptions([]);
        setCpError("");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Tu nombre completo es obligatorio.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading("Guardando tus datos...");

    try {
      const res = await fetch("/api/users/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          telefono: form.telefono.trim(),
          calle: form.calle.trim(),
          codigoPostal: form.codigoPostal.trim(),
          colonia: form.colonia.trim(),
          ciudad: form.ciudad.trim(),
          estadoEnvio: form.estadoEnvio.trim(),
          pais: form.pais.trim() || "México",
        }),
      });

      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(updated.message || "No se pudieron guardar tus cambios.");
      }

      onUserUpdated?.(updated);
      toast.success("Datos y dirección actualizados correctamente.", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Error al guardar tus datos.", { id: toastId });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Datos Personales */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#168387] block mb-1">
              Cuenta Personal
            </span>
            <h3 className="text-xl font-bold text-[#031638]">Tus Datos</h3>
            <p className="text-xs text-slate-500 mt-1">
              Esta información se usa para tus pedidos, facturas y cotizaciones.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Nombre completo *
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Tu nombre completo"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <EnvelopeIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full pl-10 pr-24 py-3 rounded-2xl bg-slate-100/80 border border-slate-200 text-sm font-medium text-slate-500 cursor-not-allowed"
                />
                {user?.emailVerified && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                    <CheckCircleIcon className="w-3 h-3" />
                    Verificado
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Teléfono de contacto
              </label>
              <div className="relative">
                <PhoneIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => handleChange("telefono", e.target.value)}
                  placeholder="10 dígitos (ej. 5512345678)"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dirección de Envío */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#168387] block mb-1">
                Entregas y Paquetería
              </span>
              <h3 className="text-xl font-bold text-[#031638]">
                Dirección de Envío Predeterminada
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Se precargará automáticamente al cotizar envío en tu carrito de compras.
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] flex items-center justify-center text-[#168387] shrink-0">
              <MapPinIcon className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Código Postal (5 dígitos)
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={form.codigoPostal}
                  onChange={(e) => handleChange("codigoPostal", e.target.value)}
                  placeholder="Ej. 06700"
                  className="w-full px-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
                {cpLoading && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#168387]">
                    Buscando...
                  </span>
                )}
              </div>
              {cpError && (
                <p className="text-[11px] font-medium text-amber-700 mt-1">{cpError}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Colonia
              </label>
              {coloniasOptions.length > 0 ? (
                <select
                  value={form.colonia}
                  onChange={(e) => handleChange("colonia", e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                >
                  {coloniasOptions.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.colonia}
                  onChange={(e) => handleChange("colonia", e.target.value)}
                  placeholder="Colonia o fraccionamiento"
                  className="w-full px-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Calle, número exterior e interior
              </label>
              <input
                type="text"
                value={form.calle}
                onChange={(e) => handleChange("calle", e.target.value)}
                placeholder="Ej. Av. Insurgentes Sur #123, Int. 4"
                className="w-full px-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Ciudad / Alcaldía / Municipio
              </label>
              <input
                type="text"
                value={form.ciudad}
                onChange={(e) => handleChange("ciudad", e.target.value)}
                placeholder="Ciudad o municipio"
                className="w-full px-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Estado
              </label>
              <input
                type="text"
                value={form.estadoEnvio}
                onChange={(e) => handleChange("estadoEnvio", e.target.value)}
                placeholder="Estado"
                className="w-full px-4 py-3 rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1] text-sm font-medium text-[#031638] outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-md hover:shadow-lg hover:brightness-105 transition-all disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
