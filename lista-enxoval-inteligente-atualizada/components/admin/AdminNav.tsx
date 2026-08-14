"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";

export default function AdminNav({
  active,
  onLogout,
}: {
  active: "itens" | "financeiro";
  onLogout: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Link
        href="/"
        className="focus-ring rounded-full border border-ink/10 bg-white/60 px-5 py-3 text-center text-sm font-medium text-stone transition hover:text-ink"
      >
        Ver site
      </Link>

      <Link
        href="/admin"
        aria-current={active === "itens" ? "page" : undefined}
        className={cn(
          "focus-ring rounded-full px-5 py-3 text-center text-sm font-medium transition",
          active === "itens"
            ? "bg-ink text-paper shadow-lift"
            : "border border-ink/10 bg-white/60 text-stone hover:text-ink",
        )}
      >
        Itens
      </Link>

      <Link
        href="/admin/financeiro"
        aria-current={active === "financeiro" ? "page" : undefined}
        className={cn(
          "focus-ring rounded-full px-5 py-3 text-center text-sm font-medium transition",
          active === "financeiro"
            ? "bg-ink text-paper shadow-lift"
            : "border border-ink/10 bg-white/60 text-stone hover:text-ink",
        )}
      >
        Financeiro
      </Link>

      <button
        type="button"
        onClick={onLogout}
        className="focus-ring rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper shadow-lift transition hover:bg-stone"
      >
        Sair
      </button>
    </div>
  );
}
