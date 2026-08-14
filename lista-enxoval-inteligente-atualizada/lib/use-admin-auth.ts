"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Lógica de sessão do admin (checar sessão, login, logout). Não inclui JSX —
 * cada página decide como desenhar o formulário de login, mas todas usam a
 * mesma checagem e as mesmas chamadas de API, em vez de duplicar isso.
 */
export function useAdminAuth() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const response = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await response.json()) as { authenticated: boolean };
        if (!cancelled) setAuthenticated(Boolean(data.authenticated));
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }

    void checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setLoginError(null);

      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { message?: string };
        setLoginError(data.message ?? "Login inválido.");
        return;
      }

      setAuthenticated(true);
      setPassword("");
    },
    [username, password],
  );

  const handleLogout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }, []);

  return {
    checkingSession,
    authenticated,
    loginError,
    username,
    password,
    setUsername,
    setPassword,
    handleLogin,
    handleLogout,
  };
}
