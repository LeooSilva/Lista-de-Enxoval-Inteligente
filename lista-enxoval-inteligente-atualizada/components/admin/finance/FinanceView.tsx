"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { FinanceCategory, FinanceSnapshot } from "@/lib/finance/types";
import { FINANCE_CATEGORY_LABELS } from "@/lib/finance/types";
import { formatBRL } from "@/lib/finance/format";
import FinanceCard from "@/components/admin/finance/FinanceCard";
import FinanceChart from "@/components/admin/finance/FinanceChart";
import LedgerTable from "@/components/admin/finance/LedgerTable";

type Tab = "visaoGeral" | FinanceCategory;

const TABS: { key: Tab; label: string }[] = [
  { key: "visaoGeral", label: "Visão Geral" },
  { key: "evolucaoObra", label: FINANCE_CATEGORY_LABELS.evolucaoObra },
  { key: "entrada", label: FINANCE_CATEGORY_LABELS.entrada },
  { key: "financiamento", label: FINANCE_CATEGORY_LABELS.financiamento },
];

export default function FinanceView() {
  const [snapshot, setSnapshot] = useState<FinanceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("visaoGeral");

  const load = useCallback(async (forceRefresh: boolean) => {
    forceRefresh ? setRefreshing(true) : setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(`/api/admin/finance${forceRefresh ? "?refresh=true" : ""}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setLoadError((data as { message?: string }).message ?? "Não foi possível carregar o Financeiro.");
        return;
      }

      setSnapshot(data as FinanceSnapshot);
    } catch {
      setLoadError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  if (loading) {
    return (
      <div className="glass-panel rounded-[2rem] p-10 text-center text-sm text-stone">
        Carregando dados financeiros...
      </div>
    );
  }

  if (loadError && !snapshot) {
    return (
      <div className="glass-panel rounded-[2rem] p-10 text-center text-sm text-stone">
        <p>{loadError}</p>
        <button
          type="button"
          onClick={() => void load(false)}
          className="focus-ring mt-4 rounded-full border border-ink/10 bg-white/60 px-5 py-2 text-xs font-medium text-stone transition hover:text-ink"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!snapshot) return null;

  const configUnavailable = Boolean(snapshot.config.error);

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-col gap-4 rounded-[2rem] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ash">Financeiro</p>
          <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
            {snapshot.config.projectName || "Acompanhamento do apartamento"}
          </h2>
          <p className="mt-2 text-xs text-stone">
            Última atualização:{" "}
            {new Date(snapshot.fetchedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
            {snapshot.fromCache ? " (em cache)" : ""}
          </p>
        </div>
        <button
          type="button"
          disabled={refreshing}
          onClick={() => void load(true)}
          className="focus-ring shrink-0 rounded-full border border-ink/10 bg-white/60 px-5 py-3 text-sm font-medium text-stone transition hover:text-ink disabled:cursor-wait"
        >
          {refreshing ? "Atualizando..." : "Atualizar dados"}
        </button>
      </div>

      {configUnavailable ? (
        <div className="glass-panel rounded-[2rem] p-6 text-sm text-stone">{snapshot.config.error}</div>
      ) : null}

      <div className="flex flex-wrap gap-2 overflow-x-auto rounded-[1.75rem] border border-ink/5 bg-white/50 p-2 shadow-hairline">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "focus-ring shrink-0 rounded-2xl px-4 py-3 text-sm font-medium transition duration-300",
              tab === key ? "bg-ink text-paper shadow-lift" : "text-stone hover:bg-white hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "visaoGeral" ? (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FinanceCard label="Valor do imóvel" value={formatBRL(snapshot.config.propertyValue)} />
            <FinanceCard label="Total geral pago" value={formatBRL(snapshot.overview.totalPaid)} />
            <FinanceCard
              label="Saldo devedor"
              value={
                snapshot.overview.outstandingBalance !== null
                  ? formatBRL(snapshot.overview.outstandingBalance)
                  : "Não informado"
              }
            />
            <FinanceCard
              label="Entrega prevista"
              value={
                snapshot.config.expectedDeliveryDate
                  ? new Date(`${snapshot.config.expectedDeliveryDate}T00:00:00`).toLocaleDateString("pt-BR")
                  : "Não informado"
              }
            />
          </div>

          <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ash">Pago x Pendente por categoria</p>
            <div className="mt-4">
              <FinanceChart totals={Object.values(snapshot.totals)} />
            </div>
          </div>
        </div>
      ) : (
        <LedgerTable ledger={snapshot.ledgers[tab]} />
      )}
    </div>
  );
}
