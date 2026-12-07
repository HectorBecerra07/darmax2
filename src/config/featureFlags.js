/**
 * Banderas temporales para ocultar módulos de Tienda, Carrito y Cuentas de Cliente
 * en producción mientras se concluye la carga de catálogo e integración comercial.
 *
 * Para reactivarlos sin tocar componentes:
 * 1) Define `VITE_ENABLE_STORE=true`, `VITE_ENABLE_CART=true`, `VITE_ENABLE_CUSTOMER_AUTH=true` en `.env`, o
 * 2) Cambia los valores por defecto a `true` en este archivo.
 */
export const FEATURE_FLAGS = {
  STORE_ENABLED: import.meta.env.VITE_ENABLE_STORE === "true",
  CART_ENABLED: import.meta.env.VITE_ENABLE_CART === "true",
  CUSTOMER_AUTH_ENABLED: import.meta.env.VITE_ENABLE_CUSTOMER_AUTH === "true",
};
