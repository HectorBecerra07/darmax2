import React, { useState } from "react";
import { useLocation, matchPath } from "react-router-dom";
import Navbar from "../components/Navbar"; // Uncommented original Navbar
// import NewNavbar from "../components/NewNavbar"; // Commented out new Navbar
import Footer from "../components/Footer";
import AnnouncementRibbon from "../components/AnnouncementRibbon";

const RIBBON_DISMISSED_KEY = "darmax_hide_promo_ribbon";

const Layout = ({ children }) => {
  const location = useLocation();
  const [showRibbon, setShowRibbon] = useState(() => {
    try {
      return sessionStorage.getItem(RIBBON_DISMISSED_KEY) !== "1";
    } catch {
      return true;
    }
  });

  // Rutas donde NO debe mostrarse el footer
  const rutasExactas = ["/videos", "/inicia-tu-negocio"];
  const rutasDinamicas = [
    "/videos/:id",
    "/configurar/:id",
    "/configurar-maquina/:id",
    "/configurar-paquete/:id",
  ];

  const hideFooter =
    rutasExactas.includes(location.pathname) ||
    location.pathname.startsWith("/configurar") ||
    rutasDinamicas.some((ruta) =>
      matchPath({ path: ruta, end: false }, location.pathname)
    );

  const isRibbonVisible = showRibbon && !location.pathname.startsWith("/configurar");

  const handleCloseRibbon = () => {
    setShowRibbon(false);
    try {
      sessionStorage.setItem(RIBBON_DISMISSED_KEY, "1");
    } catch {
      // Ignorar errores de almacenamiento en navegación privada
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-white text-gray-800">
      <AnnouncementRibbon isVisible={isRibbonVisible} onClose={handleCloseRibbon} />
      <Navbar topOffsetClass={isRibbonVisible ? "top-9" : "top-0"} /> {/* Render original Navbar */}
      {/* <NewNavbar /> */} {/* Commented out new Navbar */}
      {/* Compensamos únicamente la cinta superior cuando está visible */}
      <main className={`relative flex-1 transition-[padding] duration-500 ${isRibbonVisible ? "pt-9" : ""}`}>
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
};

export default Layout;

