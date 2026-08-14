import "server-only";

import { fetchFinanceConfig, fetchLedgerTab } from "@/lib/finance/sheets";
import { calculateCategoryTotals, calculateOverview } from "@/lib/finance/calculations";
import type { CategoryTotals, FinanceCategory, FinanceSnapshot } from "@/lib/finance/types";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

let cachedSnapshot: FinanceSnapshot | null = null;
let cacheExpiresAt = 0;

export function isFinanceConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SHEET_ID);
}

function notConfiguredSnapshot(): FinanceSnapshot {
  const message =
    "GOOGLE_SHEET_ID não configurada. Configure essa variável de ambiente com o ID da planilha para ativar o Financeiro.";
  const emptyLedger = (category: FinanceCategory) => ({
    category,
    entries: [],
    warnings: [],
    error: message,
  });
  const emptyTotals = (category: FinanceCategory): CategoryTotals => ({
    category,
    plannedTotal: 0,
    paidTotal: 0,
    pendingTotal: 0,
    paidCount: 0,
    pendingCount: 0,
  });

  return {
    config: { propertyValue: null, expectedDeliveryDate: null, projectName: null, error: message },
    ledgers: {
      entrada: emptyLedger("entrada"),
      evolucaoObra: emptyLedger("evolucaoObra"),
      financiamento: emptyLedger("financiamento"),
    },
    totals: {
      entrada: emptyTotals("entrada"),
      evolucaoObra: emptyTotals("evolucaoObra"),
      financiamento: emptyTotals("financiamento"),
    },
    overview: { totalPaid: 0, outstandingBalance: null },
    fetchedAt: new Date().toISOString(),
    fromCache: false,
  };
}

export async function getFinanceSnapshot(options: { forceRefresh?: boolean } = {}): Promise<FinanceSnapshot> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheetId) return notConfiguredSnapshot();

  if (!options.forceRefresh && cachedSnapshot && cacheExpiresAt > Date.now()) {
    return { ...cachedSnapshot, fromCache: true };
  }

  const [config, entrada, evolucaoObra, financiamento] = await Promise.all([
    fetchFinanceConfig(sheetId),
    fetchLedgerTab(sheetId, "entrada"),
    fetchLedgerTab(sheetId, "evolucaoObra"),
    fetchLedgerTab(sheetId, "financiamento"),
  ]);

  const totals: Record<FinanceCategory, CategoryTotals> = {
    entrada: calculateCategoryTotals("entrada", entrada.entries),
    evolucaoObra: calculateCategoryTotals("evolucaoObra", evolucaoObra.entries),
    financiamento: calculateCategoryTotals("financiamento", financiamento.entries),
  };

  const snapshot: FinanceSnapshot = {
    config,
    ledgers: { entrada, evolucaoObra, financiamento },
    totals,
    overview: calculateOverview(totals, config),
    fetchedAt: new Date().toISOString(),
    fromCache: false,
  };

  cachedSnapshot = snapshot;
  cacheExpiresAt = Date.now() + CACHE_TTL_MS;

  return snapshot;
}
