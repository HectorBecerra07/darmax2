export const ADMIN_API_URL = import.meta.env.DEV ? "" : "";

const ADMIN_TOKEN_KEY = "adminToken";
const ADMIN_NAME_KEY = "adminNombre";

export const getAdminToken = () => {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

export const setAdminSession = ({ token, name }) => {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    if (name) localStorage.setItem(ADMIN_NAME_KEY, name);
  } catch {
    // Ignorar errores de almacenamiento
  }
};

export const clearAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_NAME_KEY);
  } catch {
    // Ignorar errores de almacenamiento
  }
};

export const getAdminAuthHeaders = (extraHeaders = {}) => {
  const token = getAdminToken();
  return {
    ...extraHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

/**
 * Wrapper de fetch para rutas administrativas: adjunta el JWT del administrador
 * y limpia la sesión si el servidor responde 401/403.
 */
export const adminFetch = async (url, options = {}) => {
  const headers = getAdminAuthHeaders(options.headers || {});
  const res = await fetch(url, { ...options, headers });

  if ((res.status === 401 || res.status === 403) && typeof window !== "undefined") {
    clearAdminSession();
    if (!window.location.pathname.startsWith("/admin/login")) {
      window.location.assign("/admin/login");
    }
  }

  return res;
};
