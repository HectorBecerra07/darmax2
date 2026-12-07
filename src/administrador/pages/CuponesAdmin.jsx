import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircleIcon,
  PencilSquareIcon,
  PlusIcon,
  SparklesIcon,
  TagIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { adminFetch } from "../utils/adminAuth";

const INITIAL_FORM = {
  codigo: "",
  descripcion: "",
  tipo: "PORCENTAJE",
  valor: "",
  montoMinimo: "0",
  descuentoMaximo: "",
  aplicaEn: "TODOS",
  usosMaximos: "",
  fechaInicio: "",
  fechaExpiracion: "",
  activo: true,
};

const SCOPE_LABELS = {
  TODOS: "Todo Darmax (Tienda y Cotizador)",
  TIENDA: "Solo Tienda de Productos",
  CONFIGURADOR: "Configurador Individual",
  PAQUETES: "Paquetes / Combos",
};

const toMoney = (val) =>
  Number(val || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const toDateInput = (isoValue) => {
  if (!isoValue) return "";
  try {
    return new Date(isoValue).toISOString().slice(0, 10);
  } catch {
    return "";
  }
};

const formatDateShort = (isoValue) => {
  if (!isoValue) return null;
  try {
    return new Date(isoValue).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return null;
  }
};

export default function CuponesAdmin() {
  const [cupones, setCupones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | ACTIVE | INACTIVE

  const fetchCupones = useCallback(async () => {
    try {
      const res = await adminFetch("/api/cupones");
      if (!res.ok) throw new Error("No se pudieron cargar los cupones.");
      const data = await res.json();
      setCupones(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message || "Error al consultar cupones.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCupones();
  }, [fetchCupones]);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]:
        field === "codigo" ? value.toUpperCase().replace(/\s+/g, "") : value,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (cupon) => {
    setEditingId(cupon.id);
    setForm({
      codigo: cupon.codigo || "",
      descripcion: cupon.descripcion || "",
      tipo: cupon.tipo || "PORCENTAJE",
      valor: cupon.valor != null ? String(cupon.valor) : "",
      montoMinimo: cupon.montoMinimo != null ? String(cupon.montoMinimo) : "0",
      descuentoMaximo:
        cupon.descuentoMaximo != null ? String(cupon.descuentoMaximo) : "",
      aplicaEn: cupon.aplicaEn || "TODOS",
      usosMaximos: cupon.usosMaximos != null ? String(cupon.usosMaximos) : "",
      fechaInicio: toDateInput(cupon.fechaInicio),
      fechaExpiracion: toDateInput(cupon.fechaExpiracion),
      activo: Boolean(cupon.activo),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.codigo.trim() || form.codigo.trim().length < 3) {
      toast.error("El código debe tener al menos 3 caracteres.");
      return;
    }

    const valorNum = Number(form.valor);
    if (!Number.isFinite(valorNum) || valorNum <= 0) {
      toast.error("Ingresa un valor de descuento mayor a 0.");
      return;
    }
    if ((form.tipo === "PORCENTAJE" || form.tipo === "ENVIO") && valorNum > 100) {
      toast.error("Un descuento porcentual no puede superar 100%.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading(
      editingId ? "Actualizando cupón..." : "Creando cupón..."
    );

    const url = editingId ? `/api/cupones/${editingId}` : "/api/cupones";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo: form.codigo.trim().toUpperCase(),
          descripcion: form.descripcion.trim(),
          tipo: form.tipo,
          valor: valorNum,
          montoMinimo: Number(form.montoMinimo) || 0,
          descuentoMaximo:
            (form.tipo === "PORCENTAJE" || form.tipo === "ENVIO") &&
            form.descuentoMaximo !== ""
              ? Number(form.descuentoMaximo)
              : null,
          aplicaEn: form.tipo === "ENVIO" ? "TIENDA" : form.aplicaEn,
          usosMaximos:
            form.usosMaximos !== "" ? parseInt(form.usosMaximos, 10) : null,
          fechaInicio: form.fechaInicio || null,
          fechaExpiracion: form.fechaExpiracion || null,
          activo: form.activo,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Error al guardar el cupón.");
      }

      toast.success(
        editingId ? "Cupón actualizado correctamente." : "Cupón creado con éxito.",
        { id: toastId }
      );
      resetForm();
      fetchCupones();
    } catch (error) {
      toast.error(error.message || "No se pudo guardar el cupón.", {
        id: toastId,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cupon) => {
    try {
      const res = await adminFetch(`/api/cupones/${cupon.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo: !cupon.activo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Error al cambiar estado");
      setCupones((prev) =>
        prev.map((item) => (item.id === cupon.id ? data : item))
      );
      toast.success(
        data.activo ? `Cupón ${cupon.codigo} activado` : `Cupón ${cupon.codigo} pausado`
      );
    } catch (error) {
      toast.error(error.message || "No se pudo actualizar el estado.");
    }
  };

  const handleDelete = async (cupon) => {
    if (!window.confirm(`¿Eliminar el cupón "${cupon.codigo}"?`)) return;
    const toastId = toast.loading("Eliminando cupón...");
    try {
      const res = await adminFetch(`/api/cupones/${cupon.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "No se pudo eliminar.");
      }
      toast.success("Cupón eliminado.", { id: toastId });
      if (editingId === cupon.id) resetForm();
      fetchCupones();
    } catch (error) {
      toast.error(error.message || "Error eliminando cupón.", { id: toastId });
    }
  };

  const filteredCupones = useMemo(() => {
    const q = search.trim().toUpperCase();
    return cupones.filter((c) => {
      if (statusFilter === "ACTIVE" && !c.activo) return false;
      if (statusFilter === "INACTIVE" && c.activo) return false;
      if (!q) return true;
      return (
        c.codigo?.toUpperCase().includes(q) ||
        c.descripcion?.toUpperCase().includes(q)
      );
    });
  }, [cupones, search, statusFilter]);

  const stats = useMemo(() => {
    const activeCount = cupones.filter((c) => c.activo).length;
    const totalUses = cupones.reduce((acc, c) => acc + (c.usosActuales || 0), 0);
    return { total: cupones.length, activeCount, totalUses };
  }, [cupones]);

  return (
    <div className="space-y-6 font-montserrat not-italic text-left pb-14">
      {/* Cabecera */}
      <div className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              <TagIcon className="w-4 h-4" />
              Promociones y Ventas
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white mt-1">
              Cupones y Descuentos
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Configura códigos por porcentaje (%) o descuento fijo ($ MXN) con monto mínimo y vigencia para tus configuradores.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-center">
              <span className="block text-[10px] uppercase font-bold text-slate-400">
                Total
              </span>
              <span className="text-xl font-black text-slate-800 dark:text-white">
                {stats.total}
              </span>
            </div>
            <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-center">
              <span className="block text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">
                Activos
              </span>
              <span className="text-xl font-black text-emerald-700 dark:text-emerald-300">
                {stats.activeCount}
              </span>
            </div>
            <div className="px-4 py-3 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800/50 text-center">
              <span className="block text-[10px] uppercase font-bold text-cyan-700 dark:text-cyan-400">
                Usos
              </span>
              <span className="text-xl font-black text-cyan-800 dark:text-cyan-300">
                {stats.totalUses}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Formulario Crear / Editar */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-700">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              {editingId ? (
                <>
                  <PencilSquareIcon className="w-5 h-5 text-cyan-500" />
                  Editar Cupón
                </>
              ) : (
                <>
                  <PlusIcon className="w-5 h-5 text-cyan-500" />
                  Nuevo Cupón
                </>
              )}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white underline"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Código del cupón *
              </label>
              <input
                type="text"
                required
                value={form.codigo}
                onChange={(e) => handleChange("codigo", e.target.value)}
                placeholder="Ej. DARMAX10 o BUENFIN2500"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold uppercase tracking-wider text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Tipo *
                </label>
                <select
                  value={form.tipo}
                  onChange={(e) => {
                    const nextTipo = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      tipo: nextTipo,
                      aplicaEn: nextTipo === "ENVIO" ? "TIENDA" : prev.aplicaEn,
                      valor: nextTipo === "ENVIO" && !prev.valor ? "100" : prev.valor,
                    }));
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="PORCENTAJE">Porcentaje (%)</option>
                  <option value="MONTO_FIJO">Monto Fijo ($)</option>
                  <option value="ENVIO">Descuento en Envío (%)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  {form.tipo === "PORCENTAJE"
                    ? "Porcentaje (%)"
                    : form.tipo === "ENVIO"
                    ? "% Descuento Envío"
                    : "Cantidad (MXN)"}{" "}
                  *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  max={form.tipo === "PORCENTAJE" || form.tipo === "ENVIO" ? "100" : undefined}
                  required
                  value={form.valor}
                  onChange={(e) => handleChange("valor", e.target.value)}
                  placeholder={form.tipo === "PORCENTAJE" ? "10" : form.tipo === "ENVIO" ? "100" : "2500"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  {form.tipo === "ENVIO" ? "Compra mínima en tienda ($)" : "Inversión / compra mínima ($)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form.montoMinimo}
                  onChange={(e) => handleChange("montoMinimo", e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {form.tipo === "PORCENTAJE" || form.tipo === "ENVIO" ? (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    {form.tipo === "ENVIO" ? "Tope subsidio envío ($)" : "Tope máximo ($)"}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.descuentoMaximo}
                    onChange={(e) => handleChange("descuentoMaximo", e.target.value)}
                    placeholder={form.tipo === "ENVIO" ? "Ej. 250 (zona extendida)" : "Sin tope"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Límite de usos
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.usosMaximos}
                    onChange={(e) => handleChange("usosMaximos", e.target.value)}
                    placeholder="Ilimitado"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              )}
            </div>

            {(form.tipo === "PORCENTAJE" || form.tipo === "ENVIO") && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Límite de usos (opcional)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.usosMaximos}
                  onChange={(e) => handleChange("usosMaximos", e.target.value)}
                  placeholder="Ilimitado"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Aplica en
              </label>
              <select
                value={form.tipo === "ENVIO" ? "TIENDA" : form.aplicaEn}
                disabled={form.tipo === "ENVIO"}
                onChange={(e) => handleChange("aplicaEn", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:opacity-60"
              >
                <option value="TODOS">Todo Darmax (Tienda, Configurador y Paquetes)</option>
                <option value="TIENDA">Solo Tienda de Productos</option>
                <option value="CONFIGURADOR">Solo Configurador Individual</option>
                <option value="PAQUETES">Solo Paquetes / Combos</option>
              </select>
              {form.tipo === "ENVIO" && (
                <p className="text-[11px] text-cyan-600 dark:text-cyan-400 mt-1">
                  Los cupones de envío aplican exclusivamente en el checkout de Tienda.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Fecha inicio
                </label>
                <input
                  type="date"
                  value={form.fechaInicio}
                  onChange={(e) => handleChange("fechaInicio", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Expira el
                </label>
                <input
                  type="date"
                  value={form.fechaExpiracion}
                  onChange={(e) => handleChange("fechaExpiracion", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Descripción (opcional)
              </label>
              <input
                type="text"
                value={form.descripcion}
                onChange={(e) => handleChange("descripcion", e.target.value)}
                placeholder="Ej. Descuento de lanzamiento tienda online"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 cursor-pointer">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Cupón activo
              </span>
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(e) => handleChange("activo", e.target.checked)}
                className="w-4 h-4 accent-cyan-600 rounded"
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm uppercase tracking-wider shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CheckCircleIcon className="w-5 h-5" />
              <span>
                {saving
                  ? "Guardando..."
                  : editingId
                  ? "Actualizar Cupón"
                  : "Crear Cupón"}
              </span>
            </button>
          </form>
        </div>

        {/* Lista de Cupones */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por código o descripción..."
              className="w-full sm:w-72 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <div className="flex items-center gap-1.5">
              {[
                { key: "ALL", label: "Todos" },
                { key: "ACTIVE", label: "Activos" },
                { key: "INACTIVE", label: "Pausados" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    statusFilter === tab.key
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredCupones.length === 0 ? (
            <div className="py-14 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
              <SparklesIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                No hay cupones registrados con ese filtro.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Crea tu primer código promocional desde el formulario.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCupones.map((cupon) => {
                const startLabel = formatDateShort(cupon.fechaInicio);
                const endLabel = formatDateShort(cupon.fechaExpiracion);
                const isExpired =
                  cupon.fechaExpiracion &&
                  new Date(cupon.fechaExpiracion) < new Date();

                return (
                  <div
                    key={cupon.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      cupon.activo
                        ? "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40"
                        : "border-slate-200/70 dark:border-slate-700/50 bg-slate-100/50 dark:bg-slate-900/20 opacity-75"
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-slate-900 dark:bg-slate-950 text-cyan-300 font-black tracking-widest text-xs uppercase">
                          {cupon.codigo}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                          {cupon.tipo === "PORCENTAJE"
                            ? `${cupon.valor}% OFF`
                            : cupon.tipo === "ENVIO"
                            ? Number(cupon.valor) >= 100
                              ? "Envío Gratis"
                              : `${cupon.valor}% en Envío`
                            : `-$${toMoney(cupon.valor)} MXN`}
                        </span>
                        {cupon.descuentoMaximo != null &&
                          (cupon.tipo === "PORCENTAJE" || cupon.tipo === "ENVIO") && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                            Tope ${toMoney(cupon.descuentoMaximo)}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-100/80 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-300">
                          {SCOPE_LABELS[cupon.aplicaEn] || cupon.aplicaEn}
                        </span>
                        {isExpired && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
                            Expirado
                          </span>
                        )}
                      </div>

                      {cupon.descripcion && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {cupon.descripcion}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          Mínimo:{" "}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {cupon.montoMinimo > 0
                              ? `$${toMoney(cupon.montoMinimo)} MXN`
                              : "Sin mínimo"}
                          </strong>
                        </span>
                        <span>
                          Usos:{" "}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {cupon.usosActuales || 0}
                            {cupon.usosMaximos != null ? ` / ${cupon.usosMaximos}` : " / ∞"}
                          </strong>
                        </span>
                        {(startLabel || endLabel) && (
                          <span>
                            Vigencia: {startLabel || "Ahora"} → {endLabel || "Sin fin"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(cupon)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          cupon.activo
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {cupon.activo ? "Activo" : "Pausado"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(cupon)}
                        title="Editar cupón"
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cupon)}
                        title="Eliminar cupón"
                        className="p-2 rounded-lg border border-red-200 dark:border-red-900/40 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
