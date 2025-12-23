import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { storage } from "../../lib/storage";

type Role = "JobSeeker" | "Company";
type Me = { id: number; email: string; role: Role };

type AuthState = {
  me: Me | null;
  loading: boolean;
  login: (email: string, password: string, role: Role) => Promise<void>;
  register: (payload: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = async () => {
    try {
      const res = await api.get<Me>("/auth/me");
      setMe(res.data);
    } catch {
      setMe(null);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);

      const token = storage.getToken?.();
      if (!token) {
        setMe(null);
        setLoading(false);
        return;
      }

      await refreshMe();
      setLoading(false);
    })();
  }, []);

  const login = async (email: string, password: string, role: Role) => {
    const res = await api.post("/auth/login", { email, password, role });
    storage.setToken(res.data.token);
    await refreshMe();
  };

  const register = async (payload: any) => {
    const res = await api.post("/auth/register", payload);

    if (res.data?.token) {
      storage.setToken(res.data.token);
      await refreshMe();
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      storage.clearToken();
      setMe(null);
    }
  };

  const value = useMemo(
    () => ({ me, loading, login, register, logout, refreshMe }),
    [me, loading]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
