/**
 * Banderas para controlar módulos de Tienda, Carrito, Cuentas de Cliente y Efectos de Temporada.
 *
 * - Tienda y Carrito permanecen ocultos por defecto hasta definir `VITE_ENABLE_STORE=true` / `VITE_ENABLE_CART=true`.
 * - Acceso de usuarios (Login, Registro, Perfil e icono en Navbar) está activo por defecto;
 *   para apagarlo define `VITE_ENABLE_CUSTOMER_AUTH=false` en `.env`.
 */
const rawNewYearEnabled = import.meta.env.VITE_ENABLE_NEW_YEAR === "true";
const rawChristmasEnabled = import.meta.env.VITE_ENABLE_CHRISTMAS_SNOW !== "false";

export const FEATURE_FLAGS = {
  STORE_ENABLED: import.meta.env.VITE_ENABLE_STORE === "true",
  CART_ENABLED: import.meta.env.VITE_ENABLE_CART === "true",
  CUSTOMER_AUTH_ENABLED: import.meta.env.VITE_ENABLE_CUSTOMER_AUTH !== "false",
  // Modo Año Nuevo (luces doradas en Navbar, destellos/fuegos artificiales sutiles, cinta comercial y saludo en vending).
  // Para activarlo define VITE_ENABLE_NEW_YEAR=true en .env; al activarse toma prioridad automática sobre Navidad.
  NEW_YEAR_ENABLED: rawNewYearEnabled,
  // Efecto navideño global (nieve cayendo, acumulación sobre títulos y logos de temporada).
  // Para apagarlo tras la temporada: define VITE_ENABLE_CHRISTMAS_SNOW=false en .env o cámbialo a false aquí.
  CHRISTMAS_SNOW_ENABLED: !rawNewYearEnabled && rawChristmasEnabled,
};

export const BRAND_LOGOS = FEATURE_FLAGS.CHRISTMAS_SNOW_ENABLED
  ? {
      white: "/img/logos/darmax_navidad_blanco.webp",
      black: "/img/logos/darmax_navidad_negro.webp",
      clean: "/img/logos/LogoClean_navidad.webp",
    }
  : {
      white: "/img/logos/logoblanco.webp",
      black: "/img/logos/logonegro.webp",
      clean: "/img/logos/LogoClean.webp",
    };
