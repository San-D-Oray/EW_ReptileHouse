"use client";

import { useEffect, useState } from "react";
import type { AuthSession, User } from "@/types/auth";

const STORAGE_KEY = "reptile-auth";

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null || !("user" in value) || !("token" in value)) {
    return false;
  }
  const { user, token } = value;
  return (
    typeof token === "string" &&
    typeof user === "object" &&
    user !== null &&
    "id" in user &&
    "name" in user &&
    "email" in user &&
    "role" in user &&
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    (user.role === "CUSTOMER" || user.role === "ADMIN")
  );
}

export function useAuthStore() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function syncSession() {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        const parsed: unknown = saved ? JSON.parse(saved) : null;
        if (parsed === null) {
          setSession(null);
          return;
        }
        if (!isAuthSession(parsed)) {
          window.localStorage.removeItem(STORAGE_KEY);
          setSession(null);
          return;
        }
        setSession(parsed);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
        setSession(null);
      }
    }

    try {
      syncSession();
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }

    window.addEventListener("reptile-auth-change", syncSession);
    window.addEventListener("storage", syncSession);
    return () => {
      window.removeEventListener("reptile-auth-change", syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  function signIn(nextSession: AuthSession) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    window.dispatchEvent(new Event("reptile-auth-change"));
  }

  function signOut() {
    window.localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    window.dispatchEvent(new Event("reptile-auth-change"));
  }

  const user: User | null = session?.user ?? null;
  return { session, user, ready, signIn, signOut };
}
