// src/components/ScrollToTop.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Si hay un hash (ej: #catalogo), esperamos a que exista en el DOM (incluyendo carga lazy)
    if (hash) {
      const targetId = hash.replace("#", "");
      const scrollToTarget = (el) => {
        requestAnimationFrame(() => {
          const yOffset = -80; // Ajuste para el Navbar
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        });
      };

      const existing = document.getElementById(targetId);
      if (existing) {
        scrollToTarget(existing);
        return;
      }

      let observer = null;
      const timeoutId = setTimeout(() => {
        observer?.disconnect();
      }, 3000);

      observer = new MutationObserver(() => {
        const el = document.getElementById(targetId);
        if (el) {
          observer.disconnect();
          clearTimeout(timeoutId);
          scrollToTarget(el);
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      return () => {
        observer?.disconnect();
        clearTimeout(timeoutId);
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
