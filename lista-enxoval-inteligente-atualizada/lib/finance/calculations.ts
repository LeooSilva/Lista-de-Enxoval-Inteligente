import type { CategoryTotals, FinanceCategory, FinanceConfig, LedgerEntry } from "@/lib/finance/types";

/**
 * Soma uma categoria (Entrada, Evolução de Obra ou Financiamento). Cada
 * lançamento é somado uma única vez, dentro da sua própria categoria — é
 * assim que a soma geral (abaixo) evita dupla contagem: nunca somamos a
 * mesma linha em duas categorias diferentes.
 */
export function calculateCategoryTotals(category: FinanceCategory, entries: LedgerEntry[]): CategoryTotals {
  let plannedTotal = 0;
  let paidTotal = 0;
  let paidCount = 0;
  let pendingCount = 0;

  for (const entry of entries) {
    plannedTotal += entry.amount;
    if (entry.paidDate) {
      paidTotal += entry.amount;
      paidCount += 1;
    } else {
      pendingCount += 1;
    }
  }

  return {
    category,
    plannedTotal,
    paidTotal,
    pendingTotal: plannedTotal - paidTotal,
    paidCount,
    pendingCount,
  };
}

/**
 * Total geral pago = soma do total pago de cada categoria, uma vez cada.
 * Saldo devedor = valor do imóvel (da aba Config) menos o total geral pago;
 * fica null quando o valor do imóvel não está configurado, porque não dá
 * pra calcular um saldo sem saber o total.
 *
 * ASSUNÇÃO (não confirmada pela Parte 3, que não foi enviada): saldo devedor
 * é simplesmente valor do imóvel menos tudo que já foi pago, sem considerar
 * juros, correção futura ou taxas do financiamento. Se o financiamento real
 * tiver uma tabela de amortização com juros, esse número é uma aproximação,
 * não o saldo bancário exato.
 */
export function calculateOverview(
  totals: Record<FinanceCategory, CategoryTotals>,
  config: FinanceConfig,
): { totalPaid: number; outstandingBalance: number | null } {
  const totalPaid = totals.entrada.paidTotal + totals.evolucaoObra.paidTotal + totals.financiamento.paidTotal;
  const outstandingBalance = config.propertyValue !== null ? config.propertyValue - totalPaid : null;
  return { totalPaid, outstandingBalance };
}
