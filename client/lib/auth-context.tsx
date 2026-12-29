"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, refreshAccessToken, setAccessToken, setSessionEndHandler } from "./api";

export type User = {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "moderator" | "admin";
  isEmailVerified: boolean;
  createdAt: string;
};

type AuthContextValue = {
  user: User | null;
  // true until we know whether a saved session (refresh cookie) exists
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSessionEndHandler(() => setUser(null));
    return () => setSessionEndHandler(() => {});
  }, []);

  // On page load: the access token was lost with the old page, so use the
  // refresh cookie to get a new one, then load the user.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (await refreshAccessToken()) {
          const { data } = await api<{ user: User }>("/auth/me");
          if (active) setUser(data.user);
        }
      } catch {
        // no valid session: stay logged out
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api<{ user: User; accessToken: string }>("/auth/login", {
      method: "POST",
      json: { email, password },
    });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
