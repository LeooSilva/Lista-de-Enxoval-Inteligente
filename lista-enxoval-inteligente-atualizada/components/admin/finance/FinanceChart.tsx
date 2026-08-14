"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FINANCE_CATEGORY_LABELS, type CategoryTotals } from "@/lib/finance/types";
import { formatBRL } from "@/lib/finance/format";

// Única cor fora da paleta neutra do projeto — usada só para "pago", em
// todo o resto do módulo. Ver docs/GUIA-TECNICO.md sobre essa decisão.
const PAID_COLOR = "#B08D57";
const PENDING_COLOR = "#BFBFBF"; // mist, já existente na paleta

export default function FinanceChart({ totals }: { totals: CategoryTotals[] }) {
  const data = totals.map((entry) => ({
    name: FINANCE_CATEGORY_LABELS[entry.category],
    Pago: entry.paidTotal,
    Pendente: entry.pendingTotal,
  }));

  const hasAnyValue = totals.some((entry) => entry.plannedTotal > 0);

  if (!hasAnyValue) {
    return (
      <div className="flex h-64 items-center justify-center rounded-[1.75rem] border border-dashed border-ink/15 bg-white/40 text-center text-sm text-stone">
        Ainda não há pagamentos registrados para exibir este gráfico.
      </div>
    );
  }

  return (
    <div className="h-72 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#26262614" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#8C8C8C", fontSize: 12 }}
            axisLine={{ stroke: "#26262614" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#8C8C8C", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={64}
            tickFormatter={(value: number) =>
              value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
            }
          />
          <Tooltip
            formatter={(value: number) => formatBRL(value)}
            contentStyle={{
              borderRadius: 16,
              border: "1px solid rgba(38,38,38,0.08)",
              fontSize: 13,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: "#595959" }} />
          <Bar dataKey="Pago" fill={PAID_COLOR} radius={[6, 6, 0, 0]} />
          <Bar dataKey="Pendente" fill={PENDING_COLOR} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
