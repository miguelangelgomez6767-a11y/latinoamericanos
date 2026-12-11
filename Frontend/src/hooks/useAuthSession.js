import { useCallback, useEffect, useState } from "react";
import { apiRequest, getToken } from "../services/api";

function readStoredUser() {
  const saved = localStorage.getItem("usuario") || sessionStorage.getItem("usuario");
  if (!saved) return null;
  try {
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    clearStoredSession();
    return null;
  }
}

function clearStoredSession() {
  localStorage.removeItem("token");
  sessionStorage.removeItem("token");
  localStorage.removeItem("usuario");
  sessionStorage.removeItem("usuario");
}

export default function useAuthSession() {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    const token = getToken();
    if (!token) return undefined;

    let active = true;
    apiRequest("/auth/me", { token })
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) {
          clearStoredSession();
          setUser(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const acceptLogin = useCallback((authenticatedUser) => {
    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  return { user, acceptLogin, logout };
}
