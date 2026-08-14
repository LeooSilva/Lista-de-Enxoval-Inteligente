// Tipos do módulo Financeiro. Ver docs/GUIA-TECNICO.md para a explicação
// completa de onde cada número vem e quais contas foram assumidas — a
// Parte 3 da especificação (que definiria essas regras) não chegou a ser
// enviada, então as fórmulas aqui são a melhor interpretação a partir do
// que as Partes 4 e 6 pediam, e devem ser conferidas com os números reais.

export type FinanceCategory = "entrada" | "evolucaoObra" | "financiamento";

export const FINANCE_CATEGORY_LABELS: Record<FinanceCategory, string> = {
  entrada: "Entrada",
  evolucaoObra: "Evolução de Obra",
  financiamento: "Financiamento",
};

// Nome exato da aba na planilha do Google Sheets para cada categoria.
export const FINANCE_SHEET_NAMES: Record<FinanceCategory, string> = {
  entrada: "Entrada",
  evolucaoObra: "Evolução de Obra",
  financiamento: "Financiamento",
};

export type LedgerEntry = {
  /** Linha da planilha, 1-indexada, útil pra apontar erro de volta pra origem. */
  row: number;
  description: string;
  /** Data prevista da parcela (ISO yyyy-mm-dd), quando a planilha tem uma data válida. */
  dueDate: string | null;
  amount: number;
  /** Preenchida = paga. Data do pagamento (ISO), ou null se ainda pendente. */
  paidDate: string | null;
};

export type LedgerParseWarning = {
  row: number;
  message: string;
};

export type LedgerSnapshot = {
  category: FinanceCategory;
  entries: LedgerEntry[];
  warnings: LedgerParseWarning[];
  /** Erro que impediu a leitura desta aba específica — as outras abas continuam funcionando. */
  error: string | null;
};

export type FinanceConfig = {
  propertyValue: number | null;
  expectedDeliveryDate: string | null;
  projectName: string | null;
  error: string | null;
};

export type CategoryTotals = {
  category: FinanceCategory;
  /** Soma de todas as parcelas da categoria (pagas + pendentes). */
  plannedTotal: number;
  /** Soma só das parcelas com data de pagamento preenchida. */
  paidTotal: number;
  pendingTotal: number;
  paidCount: number;
  pendingCount: number;
};

export type FinanceSnapshot = {
  config: FinanceConfig;
  ledgers: Record<FinanceCategory, LedgerSnapshot>;
  totals: Record<FinanceCategory, CategoryTotals>;
  overview: {
    totalPaid: number;
    /** null quando o valor do imóvel não está configurado — nesse caso não dá pra calcular saldo devedor. */
    outstandingBalance: number | null;
  };
  fetchedAt: string;
  /** true quando este snapshot veio do cache em memória, não de uma busca nova. */
  fromCache: boolean;
};
