// src/components/ScrollToTop.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Si hay un hash (ej: #catalogo, #calculadora-negocio), esperamos a que exista en el DOM y se estabilice la carga lazy
    if (hash) {
      const targetId = hash.replace("#", "");
      let userInteracted = false;
      let lastTargetTop = null;

      const stopTracking = () => {
        userInteracted = true;
      };

      const scrollToTarget = (el, behavior = "smooth") => {
        if (userInteracted || !el) return;
        requestAnimationFrame(() => {
          if (userInteracted) return;
          const yOffset = -80; // Ajuste para el Navbar
          const y = Math.max(0, el.getBoundingClientRect().top + window.pageYOffset + yOffset);
          lastTargetTop = y;
          window.scrollTo({ top: y, behavior });
        });
      };

      window.addEventListener("wheel", stopTracking, { passive: true, once: true });
      window.addEventListener("touchmove", stopTracking, { passive: true, once: true });

      const existing = document.getElementById(targetId);
      if (existing) {
        scrollToTarget(existing, "smooth");
      }

      let observer = null;
      const timeoutId = setTimeout(() => {
        observer?.disconnect();
      }, 2500);

      observer = new MutationObserver(() => {
        if (userInteracted) {
          observer?.disconnect();
          return;
        }
        const el = document.getElementById(targetId);
        if (el) {
          const nextY = Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - 80);
          if (lastTargetTop === null || Math.abs(nextY - lastTargetTop) > 40) {
            scrollToTarget(el, lastTargetTop === null ? "smooth" : "auto");
          }
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      return () => {
        clearTimeout(timeoutId);
        observer?.disconnect();
        window.removeEventListener("wheel", stopTracking);
        window.removeEventListener("touchmove", stopTracking);
      };
    }

    // Si no hay hash, scroll al inicio
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
