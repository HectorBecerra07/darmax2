import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useUser } from "./UserContext";

export const FavoritesContext = createContext();

export const useFavorites = () => useContext(FavoritesContext);

const getFavoritesStorageKey = (userId) => `darmax_favorites_${userId}`;

export const FavoritesProvider = ({ children }) => {
  const { user, isAuthenticated } = useUser();
  const navigate = useNavigate();

  const canUseFavorites = Boolean(isAuthenticated && user?.id);
  const storageKey = canUseFavorites ? getFavoritesStorageKey(user.id) : null;

  const [favorites, setFavorites] = useState([]);

  // Cargar favoritos del usuario autenticado; sin sesión se mantienen vacíos
  useEffect(() => {
    if (!storageKey) {
      setFavorites([]);
      return;
    }

    try {
      const saved = localStorage.getItem(storageKey);
      setFavorites(saved ? JSON.parse(saved) : []);
    } catch (error) {
      console.error("Error reading favorites from localStorage", error);
      setFavorites([]);
    }
  }, [storageKey]);

  // Guardar favoritos únicamente cuando existe una sesión activa
  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (error) {
      console.error("Error saving favorites to localStorage", error);
    }
  }, [favorites, storageKey]);

  const toggleFavorite = useCallback(
    (productId) => {
      if (!canUseFavorites) {
        toast(
          (t) => (
            <div className="flex items-center gap-3 text-xs sm:text-sm font-montserrat not-italic text-[#031638]">
              <span>Inicia sesión para añadir productos a tus favoritos.</span>
              <button
                type="button"
                onClick={() => {
                  toast.dismiss(t.id);
                  navigate("/login");
                }}
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold text-[11px] uppercase tracking-wider shrink-0 cursor-pointer hover:brightness-105"
              >
                Iniciar sesión
              </button>
            </div>
          ),
          {
            id: "favorites-auth-required",
            duration: 4000,
          }
        );
        return false;
      }

      setFavorites((prevFavorites) => {
        if (prevFavorites.includes(productId)) {
          return prevFavorites.filter((id) => id !== productId);
        }
        return [...prevFavorites, productId];
      });
      return true;
    },
    [canUseFavorites, navigate]
  );

  const isFavorite = useCallback(
    (productId) => canUseFavorites && favorites.includes(productId),
    [canUseFavorites, favorites]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favorites: canUseFavorites ? favorites : [],
        toggleFavorite,
        isFavorite,
        canUseFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};
