"use client";

import Link from "next/link";
import { useAdminAuth } from "@/lib/use-admin-auth";
import LogoMark from "@/components/ui/LogoMark";
import AdminNav from "@/components/admin/AdminNav";
import FinanceView from "@/components/admin/finance/FinanceView";

export default function FinanceExperience() {
  const {
    checkingSession,
    authenticated,
    loginError,
    username,
    password,
    setUsername,
    setPassword,
    handleLogin,
    handleLogout,
  } = useAdminAuth();

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 text-ink">
        <div className="animate-softPulse rounded-full border border-white/70 bg-white/70 px-6 py-4 text-sm text-stone shadow-soft">
          Carregando painel...
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-16 text-ink">
        <div className="w-full max-w-md animate-fadeIn">
          <LogoMark compact />
          <form onSubmit={handleLogin} className="glass-panel mt-8 rounded-[2rem] p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-ash">Painel admin</p>
            <h1 className="mt-3 font-display text-5xl font-medium tracking-[-0.04em]">Entrar</h1>
            <p className="mt-3 text-sm leading-6 text-stone">
              Acesso restrito para gerenciar o financeiro de Leonardo e Jennifer.
            </p>

            <div className="mt-8 space-y-4">
              <label className="block space-y-2 text-sm font-medium text-stone">
                <span>Usuário</span>
                <input
                  className="input-shell"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                />
              </label>
              <label className="block space-y-2 text-sm font-medium text-stone">
                <span>Senha</span>
                <input
                  className="input-shell"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
              </label>
            </div>

            {loginError ? (
              <div className="mt-5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm text-stone">
                {loginError}
              </div>
            ) : null}

            <button
              type="submit"
              className="focus-ring mt-6 w-full rounded-2xl bg-ink px-5 py-4 text-sm font-medium text-paper shadow-lift transition duration-300 hover:-translate-y-0.5 hover:bg-stone"
            >
              Acessar painel
            </button>

            <Link
              href="/"
              className="focus-ring mt-4 block rounded-2xl px-5 py-3 text-center text-sm font-medium text-stone transition hover:text-ink"
            >
              Voltar ao site
            </Link>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-8 text-ink sm:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="glass-panel flex flex-col gap-6 rounded-[2rem] p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <LogoMark compact />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-ash">Admin</p>
              <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                Financeiro
              </h1>
              <p className="mt-2 text-sm text-stone">Acompanhe entrada, evolução de obra e financiamento.</p>
            </div>
          </div>

          <AdminNav active="financeiro" onLogout={() => void handleLogout()} />
        </header>

        <section className="mt-6">
          <FinanceView />
        </section>
      </div>
    </main>
  );
}
