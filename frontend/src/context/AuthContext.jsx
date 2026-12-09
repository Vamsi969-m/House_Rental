import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );

  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem("token", nextToken);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener("rentnest:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("rentnest:unauthorized", handleUnauthorized);
    };
  }, [clearSession]);

  // Verify saved token and hydrate user profile + favorites.
  useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      const savedToken = localStorage.getItem("token");
      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/profile");
        const currentUser = response.data.user || response.data;

        if (active) {
          setUser(currentUser);
          localStorage.setItem("user", JSON.stringify(currentUser));
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const data = response.data;
      persistSession(data.token, data.user);
      return data.user;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || err.message || "Login failed"
      );
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post("/auth/register", userData);
      const data = response.data;
      persistSession(data.token, data.user);
      return data.user;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || err.message || "Registration failed"
      );
    }
  };

  const googleLogin = async (credential, role = "user") => {
    try {
      const response = await api.post("/auth/google", { credential, role });
      const data = response.data;
      persistSession(data.token, data.user);
      return data;
    } catch (err) {
      throw new Error(
        err.response?.data?.message || err.message || "Google sign-in failed"
      );
    }
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    localStorage.setItem("user", JSON.stringify(nextUser));
  }, []);

  const isFavoriteProperty = useCallback(
    (propertyId) => {
      if (!propertyId || !user?.favorites) return false;
      return user.favorites.includes(propertyId);
    },
    [user]
  );

  const toggleFavorite = useCallback(
    async (propertyId) => {
      const currentlyFavorite = isFavoriteProperty(propertyId);
      if (currentlyFavorite) {
        await api.delete(`/users/favorites/${propertyId}`);
      } else {
        await api.post(`/users/favorites/${propertyId}`);
      }

      setUser((previous) => {
        if (!previous) return previous;
        const currentFavorites = Array.isArray(previous.favorites)
          ? previous.favorites
          : [];
        const nextFavorites = currentlyFavorite
          ? currentFavorites.filter((id) => id !== propertyId)
          : [...new Set([...currentFavorites, propertyId])];

        const updated = { ...previous, favorites: nextFavorites };
        localStorage.setItem("user", JSON.stringify(updated));
        return updated;
      });

      return !currentlyFavorite;
    },
    [isFavoriteProperty]
  );

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    googleLogin,
    logout,
    updateUser,
    isFavoriteProperty,
    toggleFavorite,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
