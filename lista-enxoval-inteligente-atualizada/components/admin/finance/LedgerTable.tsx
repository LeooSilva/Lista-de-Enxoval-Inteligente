import { FINANCE_CATEGORY_LABELS, type LedgerSnapshot } from "@/lib/finance/types";
import { formatBRL, formatIsoDate } from "@/lib/finance/format";
import { calculateCategoryTotals } from "@/lib/finance/calculations";
import FinanceCard from "@/components/admin/finance/FinanceCard";

export default function LedgerTable({ ledger }: { ledger: LedgerSnapshot }) {
  const totals = calculateCategoryTotals(ledger.category, ledger.entries);

  if (ledger.error) {
    return (
      <div className="rounded-[1.75rem] border border-dashed border-ink/15 bg-white/40 p-8 text-center text-sm text-stone">
        {ledger.error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <FinanceCard label="Total da categoria" value={formatBRL(totals.plannedTotal)} />
        <FinanceCard
          label="Pago"
          value={formatBRL(totals.paidTotal)}
          context={`${totals.paidCount} lançamento${totals.paidCount === 1 ? "" : "s"}`}
        />
        <FinanceCard
          label="Pendente"
          value={formatBRL(totals.pendingTotal)}
          context={`${totals.pendingCount} lançamento${totals.pendingCount === 1 ? "" : "s"}`}
        />
      </div>

      {ledger.warnings.length > 0 ? (
        <div className="rounded-2xl border border-ink/10 bg-white/50 p-4 text-xs text-stone">
          <p className="font-medium text-ink">Algumas linhas foram ignoradas:</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            {ledger.warnings.map((warning) => (
              <li key={warning.row}>
                Linha {warning.row}: {warning.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {ledger.entries.length === 0 ? (
        <div className="rounded-[1.75rem] border border-dashed border-ink/15 bg-white/40 p-8 text-center text-sm text-stone">
          Nenhum lançamento de {FINANCE_CATEGORY_LABELS[ledger.category].toLowerCase()} registrado ainda.
        </div>
      ) : (
        <div className="space-y-2">
          {ledger.entries.map((entry) => {
            const paid = Boolean(entry.paidDate);
            return (
              <div
                key={entry.row}
                className="flex flex-col gap-2 rounded-2xl border border-white/70 bg-white/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{entry.description}</p>
                  <p className="mt-1 text-xs text-stone">
                    {entry.dueDate ? `Previsto para ${formatIsoDate(entry.dueDate)}` : "Sem data prevista"}
                    {paid ? ` · Pago em ${formatIsoDate(entry.paidDate)}` : " · Pendente"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={
                      paid
                        ? "rounded-full bg-ink/90 px-3 py-1 text-xs font-medium text-paper"
                        : "rounded-full bg-mist/25 px-3 py-1 text-xs font-medium text-stone"
                    }
                  >
                    {paid ? "Pago" : "Pendente"}
                  </span>
                  <span className="font-display text-lg text-ink">{formatBRL(entry.amount)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
