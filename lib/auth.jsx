"use client";

import { createContext, useContext, useEffect, useState } from "react";

/**
 * Lightweight demo auth context backed by localStorage.
 *
 * This stands in for NextAuth so the app is fully runnable with no OAuth
 * credentials. To wire real auth, replace this provider with NextAuth's
 * SessionProvider and swap `login`/`logout` for signIn/signOut.
 */
const AuthContext = createContext(null);

const STORAGE_KEY = "medibot_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch (e) {
      /* ignore */
    }
    setReady(true);
  }, []);

  const login = (name, email) => {
    const u = {
      name: name || "Guest",
      email: email || "guest@medibot.app",
      initials: (name || "Guest")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };
    setUser(u);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    } catch (e) {
      /* ignore */
    }
    return u;
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
