import { useEffect, useState } from "react";

import { AuthContext } from "./AuthContext";
import api from "../api/axios";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await api.get("/auth/me");

        if (active) {
          setUser(response.data.user);
        }
      } catch (err) {
        if (active) {
          setUser(null);

          if (err.response?.status !== 401) {
            setSessionError("Unable to retrieve your session.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const response = await api.post("/auth/login", credentials);

    setUser(response.data.user);
    setSessionError("");

    return response.data.user;
  }

  async function logout() {
    await api.post("/auth/logout");

    setUser(null);
    setSessionError("");
  }

  function updateUser(details) {
    setUser((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        ...details,
      };
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
