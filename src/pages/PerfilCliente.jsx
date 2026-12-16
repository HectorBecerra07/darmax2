import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  ArrowPathIcon,
  ArrowRightOnRectangleIcon,
  DocumentTextIcon,
  MapPinIcon,
  ShoppingBagIcon,
  TagIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { useUser } from "../context/UserContext";
import { FEATURE_FLAGS } from "../config/featureFlags";
import SEO from "../components/SEO";
import PerfilDatosTab from "../components/perfil/PerfilDatosTab";
import PerfilPedidosTab from "../components/perfil/PerfilPedidosTab";
import PerfilCotizacionesTab from "../components/perfil/PerfilCotizacionesTab";
import PerfilCuponesTab from "../components/perfil/PerfilCuponesTab";

const SHOW_ORDERS_TAB = FEATURE_FLAGS.STORE_ENABLED || FEATURE_FLAGS.CART_ENABLED;
const VALID_TABS = new Set(
  SHOW_ORDERS_TAB
    ? ["datos", "pedidos", "cotizaciones", "cupones"]
    : ["datos", "cotizaciones", "cupones"]
);
const ease = [0.22, 1, 0.36, 1];

export default function PerfilCliente() {
  const { user, logout, token, updateUserProfile, isLoading: authLoading } = useUser();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get("tab");
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : "datos";

  // Estados de Cotizaciones
  const [cotizaciones, setCotizaciones] = useState([]);
  const [loadingCotizaciones, setLoadingCotizaciones] = useState(false);
  const [cuotaCotizaciones, setCuotaCotizaciones] = useState({
    limiteMensual: 3,
    usadasEsteMes: 0,
    restantesEsteMes: 3,
  });

  // Estados de Pedidos de Productos
  const [pedidos, setPedidos] = useState([]);
  const [loadingPedidos, setLoadingPedidos] = useState(false);

  // Estados de Cupones disponibles
  const [cupones, setCupones] = useState([]);
  const [loadingCupones, setLoadingCupones] = useState(false);

  const setActiveTab = (tabKey) => {
    setSearchParams(tabKey === "datos" ? {} : { tab: tabKey }, { replace: true });
  };

  const fetchCotizaciones = useCallback(async () => {
    if (!token) return;
    setLoadingCotizaciones(true);
    try {
      const res = await fetch("/api/cotizaciones/mis-cotizaciones", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCotizaciones(data.cotizaciones || []);
        setCuotaCotizaciones({
          limiteMensual: data.limiteMensual || 3,
          usadasEsteMes: data.usadasEsteMes || 0,
          restantesEsteMes: data.restantesEsteMes ?? 3,
        });
      }
    } catch (err) {
      console.error("Error al cargar cotizaciones:", err);
    } finally {
      setLoadingCotizaciones(false);
    }
  }, [token]);

  const fetchPedidos = useCallback(async () => {
    if (!token) return;
    setLoadingPedidos(true);
    try {
      const res = await fetch("/api/orders/mis-pedidos", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setPedidos(Array.isArray(data.pedidos) ? data.pedidos : []);
      } else {
        console.error("Error al cargar pedidos:", res.status, data);
        toast.error(
          data?.error || data?.message || "No se pudieron cargar tus pedidos."
        );
      }
    } catch (err) {
      console.error("Error al cargar pedidos:", err);
      toast.error("Error de conexión al consultar tus pedidos.");
    } finally {
      setLoadingPedidos(false);
    }
  }, [token]);

  const fetchCupones = useCallback(async () => {
    setLoadingCupones(true);
    try {
      const res = await fetch("/api/cupones/disponibles");
      const data = await res.json();
      if (res.ok && data?.success) {
        setCupones(Array.isArray(data.cupones) ? data.cupones : []);
      }
    } catch {
      // Silently ignored; user can manually refresh
    } finally {
      setLoadingCupones(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchCotizaciones();
      if (SHOW_ORDERS_TAB) {
        fetchPedidos();
      }
    }
    fetchCupones();
  }, [token, fetchCotizaciones, fetchPedidos, fetchCupones]);

  const handleRefreshAll = async () => {
    const tasks = [fetchCotizaciones(), fetchCupones()];
    if (SHOW_ORDERS_TAB) tasks.push(fetchPedidos());
    await Promise.all(tasks);
    toast.success("Información actualizada.");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbfbfd]">
        <div className="w-12 h-12 border-4 border-[#cde5f1] border-t-[#1DB3BA] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fbfbfd] pt-28 pb-20 px-6 flex items-center justify-center font-montserrat not-italic">
        <div className="max-w-md w-full bg-white border border-[#cde5f1] rounded-[2rem] p-8 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] flex items-center justify-center mx-auto">
            <UserCircleIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-[#031638]">Inicia sesión para continuar</h2>
          <p className="text-sm text-slate-500">
            Accede a tu portal para editar tu dirección, consultar el estatus de tus pedidos y revisar tus cotizaciones.
          </p>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.15em] shadow-md hover:brightness-105 transition-all cursor-pointer"
          >
            Ir a iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  const hasAddress = Boolean(user.calle && user.codigoPostal && user.ciudad);

  const tabs = [
    {
      key: "datos",
      label: "Mis Datos y Dirección",
      icon: UserCircleIcon,
    },
    ...(SHOW_ORDERS_TAB
      ? [
          {
            key: "pedidos",
            label: "Mis Pedidos",
            icon: ShoppingBagIcon,
            count: pedidos.length,
          },
        ]
      : []),
    {
      key: "cotizaciones",
      label: "Mis Cotizaciones",
      icon: DocumentTextIcon,
      count: cotizaciones.length,
    },
    {
      key: "cupones",
      label: "Cupones",
      icon: TagIcon,
      count: cupones.length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#031638] font-montserrat not-italic">
      <SEO
        title="Mi Perfil | Darmax Agua"
        description="Actualiza tus datos y dirección de envío, revisa el estatus de tus pedidos de productos y consulta tus cotizaciones en Darmax."
        canonicalUrl="https://darmaxagua.com.mx/perfil"
      />

      {/* Cabecera luminosa */}
      <section className="relative pt-24 pb-8 sm:pt-28 sm:pb-10 overflow-hidden bg-white">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="/img/fondo-nosotros-hero.webp"
            alt="Portal de Clientes Darmax"
            className="w-full h-full object-cover object-center opacity-95"
          />
          <div
            className="absolute -bottom-px inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#fbfbfd]/80 to-[#fbfbfd]"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 space-y-6">
          {/* Tarjeta principal de perfil */}
          <div className="bg-white/95 backdrop-blur-md border border-[#cde5f1] rounded-[2rem] p-6 sm:p-8 shadow-[0_14px_40px_rgba(40,142,185,0.08)] flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-1.5 min-w-0">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[#168387]">
                Portal Clientes Darmax
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#031638] tracking-tight truncate">
                ¡Hola, {user.name || "Cliente"}!
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500 font-medium">
                <span>{user.email}</span>
                {user.telefono && <span>• {user.telefono}</span>}
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    hasAddress
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  <MapPinIcon className="w-3.5 h-3.5" />
                  {hasAddress ? `CP ${user.codigoPostal}` : "Dirección pendiente"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full lg:w-auto">
              <button
                type="button"
                onClick={handleRefreshAll}
                className="flex-1 lg:flex-none px-4 py-2.5 rounded-full border border-[#cde5f1] bg-[#F0FCFF]/60 hover:bg-[#F0FCFF] text-xs font-bold text-[#031638] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowPathIcon className="w-4 h-4 text-[#168387]" />
                <span>Actualizar</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 lg:flex-none px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>

          {/* Navegación por pestañas */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl sm:rounded-full bg-white/90 border border-[#cde5f1] shadow-sm w-full sm:w-fit">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 rounded-xl sm:rounded-full text-xs font-bold transition-all inline-flex items-center justify-center gap-2 cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#031638] hover:bg-[#F0FCFF]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contenido de la pestaña activa */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-20 pt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease }}
          >
            {activeTab === "datos" && (
              <PerfilDatosTab
                user={user}
                token={token}
                onUserUpdated={updateUserProfile}
              />
            )}

            {activeTab === "pedidos" && (
              <PerfilPedidosTab pedidos={pedidos} loading={loadingPedidos} />
            )}

            {activeTab === "cotizaciones" && (
              <PerfilCotizacionesTab
                cotizaciones={cotizaciones}
                loading={loadingCotizaciones}
                cuotaCotizaciones={cuotaCotizaciones}
              />
            )}

            {activeTab === "cupones" && (
              <PerfilCuponesTab cupones={cupones} loading={loadingCupones} />
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
