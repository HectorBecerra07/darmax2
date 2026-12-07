// src/pages/Carrito.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Link } from "react-router-dom";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import {
  ArrowRightIcon,
  HeartIcon,
  MapPinIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TagIcon,
  TrashIcon,
  TruckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useCarrito } from "../context/CarritoContext";
import { useUser } from "../context/UserContext";
import { useFavorites } from "../context/FavoritesContext";
import { getProductos, getCachedProductos } from "../services/productosService";
import CheckoutForm from "../components/CheckoutForm";

const API_URL = "";
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const formatCurrency = (value) =>
  new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-[#fbfbfd] px-3.5 py-2.5 text-sm text-[#031638] placeholder:text-slate-400 focus:outline-none focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all disabled:bg-slate-100 disabled:text-slate-500";

const Wishlist = ({
  items,
  loading,
  canUseFavorites,
  onAddToCart,
  onRemoveFromWishlist,
}) => {
  if (!canUseFavorites) {
    return (
      <div className="mt-14 rounded-[2rem] bg-white border border-[#cde5f1]/80 shadow-xs p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] mx-auto flex items-center justify-center text-[#288EB9]">
          <HeartIcon className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[#031638]">
            Guarda tus productos favoritos
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Inicia sesión con tu cuenta para añadir artículos a favoritos y consultarlos cuando regreses.
          </p>
        </div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-[0.14em] shadow-sm hover:brightness-105 transition-all"
        >
          <span>Iniciar sesión</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mt-14 space-y-4">
        <div className="flex items-center gap-2">
          <HeartIcon className="w-5 h-5 text-[#168387]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#031638]">
            Mis Favoritos
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="rounded-[1.75rem] bg-white border border-slate-200/80 p-5 h-72 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-14 rounded-[2rem] bg-white border border-[#cde5f1]/80 shadow-xs p-8 text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] mx-auto flex items-center justify-center text-[#288EB9]">
          <HeartIcon className="w-6 h-6" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#031638]">
          Tu lista de favoritos está vacía
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          Toca el corazón en los artículos de la tienda para guardarlos aquí e incorporarlos después a tu compra.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-14 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#F0FCFF] border border-[#cde5f1] flex items-center justify-center text-[#168387]">
            <HeartIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#031638]">
              Mis Favoritos
            </h2>
            <p className="text-xs text-slate-500">
              {items.length} {items.length === 1 ? "producto guardado" : "productos guardados"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((p) => (
          <div
            key={p.id}
            className="rounded-[1.75rem] bg-white border border-slate-200/80 hover:border-[#cde5f1] shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
          >
            <Link
              to={`/producto/${p.id}`}
              className="block rounded-2xl bg-[#F0FCFF]/60 border border-[#cde5f1]/60 p-4 h-44 flex items-center justify-center overflow-hidden"
            >
              <img
                src={p.imagen || "https://via.placeholder.com/150"}
                alt={p.nombre}
                className="max-h-full w-full object-contain transition-transform duration-300 hover:scale-105"
              />
            </Link>

            <div className="space-y-1 flex-1">
              <Link
                to={`/producto/${p.id}`}
                className="font-bold text-sm sm:text-base text-[#031638] hover:text-[#168387] transition-colors line-clamp-2 leading-snug"
              >
                {p.nombre}
              </Link>
              <p className="text-lg font-black bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
                ${formatCurrency(p.precio)}{" "}
                <span className="text-[11px] font-bold text-slate-400">MXN</span>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(p, 1);
                  onRemoveFromWishlist(p.id);
                }}
                className="flex-1 py-2.5 px-4 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-sm hover:brightness-105 transition-all cursor-pointer"
              >
                Mover al carrito
              </button>
              <button
                type="button"
                onClick={() => onRemoveFromWishlist(p.id)}
                className="py-2.5 px-3.5 rounded-full border border-rose-200 bg-rose-50/70 text-rose-600 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
              >
                Quitar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Carrito = () => {
  const {
    carrito,
    incrementarCantidad,
    disminuirCantidad,
    eliminarProducto,
    vaciarCarrito,
    agregarProducto,
  } = useCarrito();

  const { user } = useUser();
  const { favorites, toggleFavorite, canUseFavorites } = useFavorites();
  const [wishlistItems, setWishlistItems] = useState(() => {
    const cached = getCachedProductos();
    if (cached && favorites.length > 0) {
      return cached.filter((p) => favorites.includes(p.id));
    }
    return [];
  });
  const [loadingWishlist, setLoadingWishlist] = useState(() => {
    return favorites.length > 0 && !getCachedProductos();
  });

  useEffect(() => {
    let isMounted = true;
    const fetchWishlistProducts = async () => {
      if (favorites.length === 0) {
        setWishlistItems([]);
        setLoadingWishlist(false);
        return;
      }
      try {
        const allProducts = await getProductos();
        if (isMounted) {
          const favoriteProducts = allProducts.filter((p) =>
            favorites.includes(p.id)
          );
          setWishlistItems(favoriteProducts);
        }
      } catch (error) {
        console.error("Error fetching wishlist products:", error);
      } finally {
        if (isMounted) {
          setLoadingWishlist(false);
        }
      }
    };

    fetchWishlistProducts();
    return () => {
      isMounted = false;
    };
  }, [favorites]);

  const totalProductos = useMemo(
    () =>
      carrito.reduce(
        (acc, p) => acc + Number(p.precio || 0) * (p.cantidad || 0),
        0
      ),
    [carrito]
  );

  const totalUnidades = useMemo(
    () => carrito.reduce((acc, p) => acc + Number(p.cantidad || 0), 0),
    [carrito]
  );

  const [addressTo, setAddressTo] = useState({
    nombre: "",
    email: "",
    calle: "",
    codigoPostal: "",
    colonia: "",
    ciudad: "",
    estado: "",
    telefono: "",
  });

  const [cpLoading, setCpLoading] = useState(false);
  const [cpError, setCpError] = useState("");
  const [coloniasOptions, setColoniasOptions] = useState([]);

  const buscarPorCP = async (cp) => {
    setCpError("");
    setColoniasOptions([]);
    if (cp.length !== 5) return;

    setCpLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/postalcode/${cp}`);
      const data = await res.json();

      if (!res.ok || data.error || !data.codigo_postal) {
        throw new Error(
          data.error ||
            data.message ||
            "No se encontraron datos para este código postal."
        );
      }

      const { codigo_postal } = data;
      let coloniasList = [];
      if (
        Array.isArray(codigo_postal.colonias) &&
        codigo_postal.colonias.length > 0
      ) {
        if (typeof codigo_postal.colonias[0] === "string") {
          coloniasList = [...new Set(codigo_postal.colonias)];
        } else if (
          typeof codigo_postal.colonias[0] === "object" &&
          codigo_postal.colonias[0] !== null
        ) {
          coloniasList = [
            ...new Set(
              codigo_postal.colonias.map((c) => c.colonia).filter(Boolean)
            ),
          ];
        }
      }

      setColoniasOptions(coloniasList);
      setAddressTo((prev) => ({
        ...prev,
        estado: codigo_postal.estado || prev.estado,
        ciudad: codigo_postal.municipio || prev.ciudad,
        colonia:
          prev.colonia && coloniasList.includes(prev.colonia)
            ? prev.colonia
            : coloniasList.length > 0
            ? coloniasList[0]
            : prev.colonia,
      }));
    } catch (err) {
      setCpError(err.message);
    } finally {
      setCpLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setAddressTo((prev) => ({
        ...prev,
        nombre: user.name || "",
        email: user.email || "",
        calle: user.calle || "",
        codigoPostal: user.codigoPostal || "",
        colonia: user.colonia || "",
        ciudad: user.ciudad || "",
        estado: user.estadoEnvio || "",
        telefono: user.telefono || "",
      }));

      if (user.codigoPostal && user.codigoPostal.length === 5) {
        buscarPorCP(user.codigoPostal);
      }
    }
  }, [user]);

  const [shippingRates, setShippingRates] = useState([]);
  const [quotationId, setQuotationId] = useState(null);
  const [selectedRateIndex, setSelectedRateIndex] = useState(null);
  const [shippingTotal, setShippingTotal] = useState(0);
  const [parcelMeta, setParcelMeta] = useState(null);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [errorShipping, setErrorShipping] = useState(null);

  const selectedRate = useMemo(() => {
    if (selectedRateIndex == null) return null;
    return shippingRates[selectedRateIndex] || null;
  }, [shippingRates, selectedRateIndex]);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  const descuentoProducto = Number(appliedCoupon?.descuento || 0);
  const descuentoEnvio = Number(appliedCoupon?.descuentoEnvio || 0);

  const totalConEnvio = useMemo(
    () =>
      Math.max(0, totalProductos - descuentoProducto) +
      Math.max(0, (shippingTotal || 0) - descuentoEnvio),
    [totalProductos, descuentoProducto, shippingTotal, descuentoEnvio]
  );

  const amountInCents = useMemo(
    () => Math.round(totalConEnvio * 100),
    [totalConEnvio]
  );

  const [clientSecret, setClientSecret] = useState(null);
  const [paymentIntentId, setPaymentIntentId] = useState(null);
  const [loadingPI, setLoadingPI] = useState(false);
  const [errorPI, setErrorPI] = useState(null);

  const cartSignatureKey = useMemo(
    () =>
      [...carrito]
        .map((i) => `${i.id}:${Number(i.cantidad || 1)}`)
        .sort()
        .join(","),
    [carrito]
  );

  const validarCuponTienda = async (codigoRaw, silent = false) => {
    const codigo = String(codigoRaw || "").trim().toUpperCase();
    if (!codigo || carrito.length === 0) return;

    if (!silent) {
      setCouponLoading(true);
      setCouponError("");
    }

    try {
      const res = await fetch(`${API_URL}/api/cupones/validar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo,
          contexto: "TIENDA",
          cartItems: carrito.map((item) => ({
            id: item.id,
            cantidad: item.cantidad || 1,
          })),
          shippingTotal: shippingTotal || 0,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponError(data.message || data.error || "No se pudo aplicar el cupón.");
        return;
      }

      setAppliedCoupon({
        codigo: data.cupon?.codigo || codigo,
        tipo: data.cupon?.tipo || "PORCENTAJE",
        valor: Number(data.cupon?.valor || 0),
        descuento: Number(data.descuento || 0),
        descuentoEnvio: Number(data.descuentoEnvio || 0),
        pendingShipping: Boolean(data.pendingShipping),
        message: data.message || "Cupón aplicado.",
      });
      setCouponError("");
      if (!silent) {
        setCouponInput(data.cupon?.codigo || codigo);
      }
    } catch {
      if (!silent) {
        setCouponError("Error de conexión validando el cupón.");
      }
    } finally {
      if (!silent) {
        setCouponLoading(false);
      }
    }
  };

  useEffect(() => {
    if (carrito.length === 0) {
      setAppliedCoupon(null);
      setCouponError("");
      return;
    }
    if (appliedCoupon?.codigo) {
      validarCuponTienda(appliedCoupon.codigo, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartSignatureKey, shippingTotal]);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressTo((prev) => ({ ...prev, [name]: value }));

    if (name === "codigoPostal") {
      // Si cambia el código postal, invalidar la cotización previa de envío y PaymentIntent
      setQuotationId(null);
      setShippingRates([]);
      setSelectedRateIndex(null);
      setShippingTotal(0);
      setParcelMeta(null);
      setClientSecret(null);
      setPaymentIntentId(null);

      if (value.length === 5) {
        buscarPorCP(value);
      } else {
        setColoniasOptions([]);
        setCpError("");
      }
    }
  };

  // Si cambia la composición del carrito, invalidar cotización y PaymentIntent previos
  useEffect(() => {
    setQuotationId(null);
    setShippingRates([]);
    setSelectedRateIndex(null);
    setShippingTotal(0);
    setParcelMeta(null);
    setClientSecret(null);
    setPaymentIntentId(null);
  }, [cartSignatureKey]);

  const handleRateClick = (idx) => {
    setSelectedRateIndex(idx);
    const rate = shippingRates[idx];
    setShippingTotal(rate ? rate.total : 0);
    setClientSecret(null);
    setPaymentIntentId(null);
  };

  const calcularEnvio = async () => {
    try {
      setLoadingShipping(true);
      setErrorShipping(null);

      if (!addressTo.codigoPostal || addressTo.codigoPostal.length !== 5) {
        setErrorShipping("Ingresa un código postal válido de 5 dígitos.");
        setLoadingShipping(false);
        return;
      }

      if (!addressTo.estado || !addressTo.ciudad || !addressTo.colonia) {
        setErrorShipping(
          "Completa estado, ciudad y colonia para cotizar el envío."
        );
        setLoadingShipping(false);
        return;
      }

      const address_to = {
        country_code: "MX",
        postal_code: addressTo.codigoPostal,
        area_level1: addressTo.estado,
        area_level2: addressTo.ciudad,
        area_level3: addressTo.colonia,
      };

      const cartItems = carrito.map((item) => ({
        id: item.id,
        cantidad: item.cantidad || 1,
      }));

      const res = await fetch(`${API_URL}/api/shipping/cotizar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address_to, cartItems }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al cotizar el envío.");

      setQuotationId(data.quotationId || null);
      setShippingRates(data.rates || []);
      setParcelMeta(data.parcelMeta || null);

      if (data.rates?.length > 0) {
        setSelectedRateIndex(0);
        setShippingTotal(data.rates[0].total || 0);
      } else {
        setSelectedRateIndex(null);
        setShippingTotal(0);
        setErrorShipping("No hay opciones de paquetería disponibles para esa dirección.");
      }

      setClientSecret(null);
      setPaymentIntentId(null);
    } catch (err) {
      setErrorShipping(err.message);
      setQuotationId(null);
      setShippingRates([]);
      setShippingTotal(0);
    } finally {
      setLoadingShipping(false);
    }
  };

  useEffect(() => {
    if (
      carrito.length === 0 ||
      !quotationId ||
      !selectedRate?.rateToken
    ) {
      setClientSecret(null);
      setPaymentIntentId(null);
      return;
    }

    let cancelled = false;
    const crearPaymentIntent = async () => {
      try {
        setLoadingPI(true);
        setErrorPI(null);

        const res = await fetch(
          `${API_URL}/api/payments/create-payment-intent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cartItems: carrito.map((item) => ({
                id: item.id,
                cantidad: item.cantidad || 1,
              })),
              rateToken: selectedRate.rateToken,
              postalCode: addressTo.codigoPostal,
              email: user?.email || addressTo.email,
              cuponCodigo: appliedCoupon?.codigo || null,
            }),
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Error iniciando el pago.");

        if (!cancelled) {
          setClientSecret(data.clientSecret);
          setPaymentIntentId(data.paymentIntentId);
        }
      } catch (err) {
        if (!cancelled) setErrorPI(err.message);
      } finally {
        if (!cancelled) setLoadingPI(false);
      }
    };

    crearPaymentIntent();
    return () => {
      cancelled = true;
    };
  }, [
    cartSignatureKey,
    quotationId,
    selectedRate?.rateToken,
    addressTo.codigoPostal,
    user?.email,
    appliedCoupon?.codigo,
  ]);

  const pasoActual = useMemo(() => {
    if (carrito.length === 0) return 0;
    if (clientSecret && paymentIntentId) return 3;
    if (quotationId) return 2;
    return 1;
  }, [carrito.length, clientSecret, paymentIntentId, quotationId]);

  const stripeOptions = useMemo(
    () =>
      clientSecret
        ? {
            clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#288EB9",
                colorText: "#031638",
                colorDanger: "#e11d48",
                borderRadius: "12px",
                fontFamily: "Montserrat, sans-serif",
              },
            },
          }
        : null,
    [clientSecret]
  );

  return (
    <section className="min-h-screen bg-[#fbfbfd] text-[#031638] font-montserrat not-italic relative overflow-hidden pt-28 pb-20 px-4 sm:px-8">
      <Helmet>
        <title>Carrito de Compra | Tienda Darmax</title>
        <meta
          name="description"
          content="Revisa tu carrito de compra, calcula tu envío nacional asegurado y completa tu pedido de forma segura."
        />
      </Helmet>

      {/* Resplandor superior suave */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-[#F0FCFF] via-[#F0FCFF]/50 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* HEADER */}
        <header className="text-center max-w-2xl mx-auto mb-9 space-y-2.5">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] text-[#168387] block">
            Checkout Seguro Darmax
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#031638] tracking-tight">
            Carrito de{" "}
            <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
              Compra
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Revisa tus productos, cotiza tu envío e ingresa tu pago de forma segura.
          </p>

          {carrito.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-3">
              {[
                { num: 1, label: "Resumen" },
                { num: 2, label: "Dirección y Envío" },
                { num: 3, label: "Pago" },
              ].map((step) => {
                const done = pasoActual > step.num;
                const active = pasoActual >= step.num;
                return (
                  <div
                    key={step.num}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      active
                        ? "bg-[#F0FCFF] border-[#288EB9]/40 text-[#031638]"
                        : "bg-white border-slate-200 text-slate-400"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black ${
                        active
                          ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {done ? "✓" : step.num}
                    </span>
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </header>

        {/* Carrito vacío */}
        {carrito.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-[2rem] bg-white border border-[#cde5f1] p-8 sm:p-12 text-center shadow-sm space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] mx-auto flex items-center justify-center text-[#288EB9]">
              <ShoppingBagIcon className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-[#031638]">
                Tu carrito está vacío
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Explora nuestra tienda para agregar filtros, membranas, tapas e insumos listos para enviarse.
              </p>
            </div>
            <Link
              to="/productos"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md shadow-[#288EB9]/20 hover:brightness-105 transition-all"
            >
              <span>Ir a la tienda</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-7">
            {/* --- PASO 1: RESUMEN DEL PEDIDO --- */}
            <div className="rounded-[2rem] bg-white border border-[#cde5f1]/80 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex items-center justify-center w-10 h-10 rounded-2xl text-base font-black ${
                      pasoActual >= 1
                        ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {pasoActual > 1 ? (
                      <CheckCircleIcon className="w-6 h-6" />
                    ) : (
                      "1"
                    )}
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-2xl font-bold text-[#031638]">
                      Resumen de tu pedido
                    </h2>
                    <p className="text-xs text-slate-500">
                      {totalUnidades}{" "}
                      {totalUnidades === 1 ? "producto seleccionado" : "productos seleccionados"}
                    </p>
                  </div>
                </div>

                <Link
                  to="/productos"
                  className="text-xs font-bold text-[#168387] hover:text-[#288EB9] transition-colors"
                >
                  + Agregar más de tienda
                </Link>
              </div>

              <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar-thin">
                {carrito.map((p) => {
                  const qty = Number(p.cantidad || 0);
                  const stock = Number(p.stock ?? 0);
                  return (
                    <div
                      key={p.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <Link
                          to={`/producto/${p.id}`}
                          className="w-20 h-20 rounded-2xl bg-[#F0FCFF]/70 border border-[#cde5f1]/70 p-2 shrink-0 flex items-center justify-center overflow-hidden"
                        >
                          <img
                            src={p.imagen || "https://via.placeholder.com/80"}
                            alt={p.nombre}
                            className="w-full h-full object-contain"
                          />
                        </Link>
                        <div className="min-w-0 space-y-1">
                          <Link
                            to={`/producto/${p.id}`}
                            className="font-bold text-sm sm:text-base text-[#031638] hover:text-[#168387] transition-colors line-clamp-2"
                          >
                            {p.nombre}
                          </Link>
                          <p className="text-xs sm:text-sm text-slate-500">
                            ${formatCurrency(p.precio)} MXN × {qty}
                          </p>
                          {stock > 0 && qty >= stock && (
                            <span className="inline-block text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              Máximo disponible ({stock})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                        <p className="font-black text-base sm:text-lg text-[#031638]">
                          ${formatCurrency(p.precio * qty)}{" "}
                          <span className="text-[11px] font-bold text-slate-400">
                            MXN
                          </span>
                        </p>

                        <div className="flex items-center gap-2.5">
                          <div className="inline-flex items-center rounded-full border border-[#cde5f1] bg-[#fbfbfd] p-0.5">
                            <button
                              type="button"
                              onClick={() => disminuirCantidad(p.id)}
                              aria-label={`Disminuir cantidad de ${p.nombre}`}
                              className="w-7 h-7 rounded-full flex items-center justify-center text-[#031638] hover:bg-[#F0FCFF] hover:text-[#168387] transition-colors cursor-pointer"
                            >
                              <MinusIcon className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs font-bold text-[#031638]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => incrementarCantidad(p.id)}
                              disabled={stock > 0 ? qty >= stock : false}
                              aria-label={`Aumentar cantidad de ${p.nombre}`}
                              className="w-7 h-7 rounded-full flex items-center justify-center text-[#031638] hover:bg-[#F0FCFF] hover:text-[#168387] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              <PlusIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => eliminarProducto(p.id)}
                            title="Eliminar producto"
                            className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bloque de Cupón de Descuento */}
              <div className="pt-4 border-t border-dashed border-[#cde5f1] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#031638]">
                    <TagIcon className="w-4 h-4 text-[#168387]" />
                    <span>Cupón de descuento</span>
                  </div>

                  {appliedCoupon ? (
                    <div className="flex flex-wrap items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full pl-3 pr-2 py-1">
                      <span className="text-xs font-extrabold tracking-wider text-emerald-700">
                        {appliedCoupon.codigo}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {appliedCoupon.tipo === "ENVIO"
                          ? appliedCoupon.pendingShipping
                            ? "(se aplicará al cotizar envío)"
                            : `(-$${formatCurrency(descuentoEnvio)} envío)`
                          : `(-$${formatCurrency(descuentoProducto)} MXN)`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput("");
                          setCouponError("");
                        }}
                        className="p-0.5 rounded-full text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                        title="Quitar cupón"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          if (couponError) setCouponError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            validarCuponTienda(couponInput);
                          }
                        }}
                        placeholder="Código de cupón"
                        className="flex-1 sm:w-48 px-3.5 py-2 rounded-full border border-[#cde5f1] bg-[#fbfbfd] text-xs font-bold uppercase tracking-wider text-[#031638] focus:outline-none focus:ring-2 focus:ring-[#288EB9]/30"
                      />
                      <button
                        type="button"
                        disabled={couponLoading || !couponInput.trim()}
                        onClick={() => validarCuponTienda(couponInput)}
                        className="px-4 py-2 rounded-full bg-[#031638] hover:bg-[#168387] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {couponLoading ? "Validando..." : "Aplicar"}
                      </button>
                    </div>
                  )}
                </div>

                {couponError && (
                  <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
                    {couponError}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-dashed border-[#cde5f1] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={vaciarCarrito}
                  className="text-xs font-bold px-4 py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  Vaciar carrito
                </button>

                <div className="ml-auto text-right space-y-1">
                  {descuentoProducto > 0 && (
                    <div className="flex items-center justify-end gap-2 text-xs font-semibold text-emerald-600">
                      <span>Cupón ({appliedCoupon?.codigo}):</span>
                      <span>-${formatCurrency(descuentoProducto)} MXN</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-end gap-3">
                    <span className="text-sm font-semibold text-slate-500">
                      {descuentoProducto > 0 ? "Subtotal con descuento:" : "Subtotal productos:"}
                    </span>
                    <span className="text-2xl font-black bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent">
                      ${formatCurrency(Math.max(0, totalProductos - descuentoProducto))} MXN
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* --- PASO 2: DIRECCIÓN Y ENVÍO --- */}
            <div
              className={`rounded-[2rem] bg-white border border-[#cde5f1]/80 shadow-sm p-6 sm:p-8 space-y-6 transition-opacity duration-500 ${
                pasoActual >= 1
                  ? "opacity-100"
                  : "opacity-50 pointer-events-none"
              }`}
            >
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
                <span
                  className={`flex items-center justify-center w-10 h-10 rounded-2xl text-base font-black ${
                    pasoActual >= 2
                      ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {pasoActual > 2 ? (
                    <CheckCircleIcon className="w-6 h-6" />
                  ) : (
                    "2"
                  )}
                </span>
                <div>
                  <h2 className="text-lg sm:text-2xl font-bold text-[#031638]">
                    Datos de Envío
                  </h2>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPinIcon className="w-3.5 h-3.5 text-[#168387]" />
                    <span>Ingresa la dirección donde recibirás tu paquete</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Nombre de quien recibe *
                  </label>
                  <input
                    name="nombre"
                    placeholder="Nombre completo"
                    value={addressTo.nombre}
                    onChange={handleAddressChange}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Correo electrónico *
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="correo@ejemplo.com"
                    value={addressTo.email}
                    onChange={handleAddressChange}
                    className={inputClass}
                    disabled={!!user}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Calle y Número *
                  </label>
                  <input
                    name="calle"
                    placeholder="Ej. Av. Reforma #120, Int. 4"
                    value={addressTo.calle}
                    onChange={handleAddressChange}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Código Postal *
                  </label>
                  <input
                    name="codigoPostal"
                    placeholder="5 dígitos"
                    value={addressTo.codigoPostal}
                    onChange={handleAddressChange}
                    maxLength={5}
                    className={inputClass}
                  />
                  {cpLoading && (
                    <p className="text-xs text-[#168387] font-medium mt-1">
                      Buscando código postal...
                    </p>
                  )}
                  {cpError && (
                    <p className="text-xs text-rose-600 font-medium mt-1">
                      {cpError}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Colonia *
                  </label>
                  {coloniasOptions.length > 1 ? (
                    <select
                      name="colonia"
                      value={addressTo.colonia}
                      onChange={handleAddressChange}
                      className={inputClass}
                    >
                      {coloniasOptions.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name="colonia"
                      placeholder="Colonia"
                      value={addressTo.colonia}
                      onChange={handleAddressChange}
                      className={inputClass}
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Ciudad / Municipio *
                  </label>
                  <input
                    name="ciudad"
                    placeholder="Ciudad o alcaldía"
                    value={addressTo.ciudad}
                    onChange={handleAddressChange}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Estado *
                  </label>
                  <input
                    name="estado"
                    placeholder="Estado"
                    value={addressTo.estado}
                    onChange={handleAddressChange}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Teléfono de contacto *
                  </label>
                  <input
                    name="telefono"
                    placeholder="10 dígitos"
                    value={addressTo.telefono}
                    onChange={handleAddressChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={calcularEnvio}
                  disabled={loadingShipping}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md shadow-[#288EB9]/25 hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                >
                  <TruckIcon className="w-4 h-4" />
                  <span>
                    {loadingShipping
                      ? "Calculando envío..."
                      : "Calcular opciones de envío"}
                  </span>
                </button>
              </div>

              {errorShipping && (
                <p className="text-xs sm:text-sm font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                  {errorShipping}
                </p>
              )}

              {shippingRates.length > 0 && (
                <div className="pt-2 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[#031638]">
                      Selecciona tu servicio de envío nacional asegurado:
                    </h3>
                    {parcelMeta && (
                      <span className="text-[11px] font-bold text-[#168387] bg-[#F0FCFF] border border-[#cde5f1] px-3 py-1 rounded-full">
                        {parcelMeta.totalPackages} paquete(s) · {parcelMeta.totalWeightKg} kg
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {shippingRates.map((r, i) => {
                      const isSelected = selectedRateIndex === i;
                      return (
                        <button
                          key={r.id || i}
                          type="button"
                          onClick={() => handleRateClick(i)}
                          className={`w-full text-left rounded-2xl p-4 flex items-center justify-between gap-3 border transition-all cursor-pointer ${
                            isSelected
                              ? "border-[#288EB9] bg-[#F0FCFF] ring-2 ring-[#288EB9]/25 shadow-sm"
                              : "border-slate-200 bg-white hover:border-[#cde5f1]"
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-[#031638] truncate">
                              {r.provider || "Envío nacional"}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {r.service || "Servicio estándar"}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1">
                              Entrega estimada:{" "}
                              <span className="font-semibold text-[#168387]">
                                {r.days != null ? `${r.days} día(s)` : "N/D"}
                              </span>
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-base font-black text-[#031638]">
                              ${formatCurrency(r.total)}
                            </p>
                            <p className="text-[10px] font-bold text-slate-400">
                              MXN
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* --- PASO 3: PAGO --- */}
            <div
              className={`rounded-[2rem] bg-white border border-[#cde5f1]/80 shadow-sm p-6 sm:p-8 space-y-5 transition-opacity duration-500 ${
                pasoActual >= 2
                  ? "opacity-100"
                  : "opacity-60 pointer-events-none"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex items-center justify-center w-10 h-10 rounded-2xl text-base font-black ${
                      pasoActual >= 3
                        ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    3
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-2xl font-bold text-[#031638]">
                      Método de Pago
                    </h2>
                    <p className="text-xs text-slate-500">
                      Completa tu compra con tarjeta o métodos autorizados
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <ShieldCheckIcon className="w-4 h-4" />
                  <span>Pago Protegido</span>
                </span>
              </div>

              {loadingPI && (
                <div className="p-5 rounded-2xl bg-[#F0FCFF]/70 border border-[#cde5f1] text-sm font-medium text-[#168387]">
                  Preparando formulario seguro de pago...
                </div>
              )}

              {errorPI && (
                <p className="text-xs sm:text-sm font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                  {errorPI}
                </p>
              )}

              {stripeOptions && paymentIntentId ? (
                <Elements stripe={stripePromise} options={stripeOptions}>
                  <CheckoutForm
                    shippingAddress={addressTo}
                    amount={amountInCents}
                    cartItems={carrito}
                    paymentIntentId={paymentIntentId}
                    quotationId={quotationId}
                    rateId={selectedRate?.id}
                    rateToken={selectedRate?.rateToken}
                    shippingTotal={shippingTotal}
                    descuento={descuentoProducto}
                    descuentoEnvio={descuentoEnvio}
                    cuponCodigo={appliedCoupon?.codigo || null}
                    totalConEnvio={totalConEnvio}
                    rateInfo={
                      selectedRate
                        ? {
                            provider: selectedRate.provider,
                            service: selectedRate.service,
                            days: selectedRate.days,
                          }
                        : null
                    }
                    userId={user?.id || null}
                  />
                </Elements>
              ) : (
                <div className="rounded-2xl bg-[#fbfbfd] border border-slate-200/80 p-5 text-xs sm:text-sm text-slate-500">
                  Calcula y selecciona tu opción de envío en el Paso 2 para habilitar el formulario de pago.
                </div>
              )}
            </div>
          </div>
        )}

        <Wishlist
          items={wishlistItems}
          loading={loadingWishlist}
          canUseFavorites={canUseFavorites}
          onAddToCart={agregarProducto}
          onRemoveFromWishlist={toggleFavorite}
        />
      </div>
    </section>
  );
};

export default Carrito;
