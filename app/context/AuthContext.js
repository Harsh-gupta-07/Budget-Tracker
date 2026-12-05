"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler } from "@/lib/api";
import { useBackend } from "./BackendContext";

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { user } = await api.get("/auth/me");
      setUser(user ?? null);
      return user ?? null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Check the session only once the server is awake; until then `loading`
  // stays true, so a sleeping server never looks like "signed out".
  const { ready } = useBackend();
  useEffect(() => {
    if (ready) refresh();
  }, [ready, refresh]);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const { user } = await api.post("/auth/login", { email, password });
    setUser(user);
    return user;
  }, []);

  const signup = useCallback(async (email, password) => {
    const { user } = await api.post("/auth/signup", { email, password });
    setUser(user);
    return user;
  }, []);

  const startDemo = useCallback(async () => {
    const { user } = await api.post("/auth/demo");
    setUser(user);
    return user;
  }, []);

  // A full page load (rather than clearing state and routing) means no page
  // guard can redirect first, and nothing from the old session stays in memory.
  const logout = useCallback(async (redirectTo = "/login") => {
    try {
      await api.post("/auth/logout");
    } finally {
      window.location.assign(redirectTo);
    }
  }, []);

  const markOnboarded = useCallback(() => setUser((u) => (u ? { ...u, onboarded: true } : u)), []);

  const changePassword = useCallback(
    (currentPassword, newPassword) => api.patch("/auth/password", { currentPassword, newPassword }),
    [],
  );

  const deleteAccount = useCallback(async () => {
    await api.del("/auth/account");
    window.location.assign("/");
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, login, signup, startDemo, logout, markOnboarded, changePassword, deleteAccount }),
    [user, loading, refresh, login, signup, startDemo, logout, markOnboarded, changePassword, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
