import "server-only";

import { parseBRDate, parseBRLCurrency, parseCsv } from "@/lib/finance/parse";
import { normalizeSearchText } from "@/lib/text";
import {
  FINANCE_SHEET_NAMES,
  type FinanceCategory,
  type FinanceConfig,
  type LedgerEntry,
  type LedgerSnapshot,
} from "@/lib/finance/types";

const CONFIG_SHEET_NAME = "Config";

function sheetCsvUrl(sheetId: string, tabName: string): string {
  const params = new URLSearchParams({ tqx: "out:csv", sheet: tabName });
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?${params.toString()}`;
}

/**
 * Busca o CSV publicado de uma aba específica. Lança um erro com mensagem
 * amigável (nunca o erro cru do fetch) — quem chama decide como isolar essa
 * falha (uma aba com problema não deve derrubar as outras).
 */
async function fetchTabCsv(sheetId: string, tabName: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(sheetCsvUrl(sheetId, tabName), { cache: "no-store" });
  } catch {
    throw new Error("Não foi possível conectar ao Google Sheets. Verifique sua conexão e tente novamente.");
  }

  if (!response.ok) {
    throw new Error(
      `Não foi possível ler a aba "${tabName}". Confirme que a planilha está compartilhada como "Qualquer pessoa com o link pode ver" e que o nome da aba está exatamente igual.`,
    );
  }

  const text = await response.text();

  // O Google devolve uma página HTML de erro (não CSV) quando a aba não
  // existe ou a planilha não está acessível — detectamos isso aqui em vez
  // de tentar interpretar HTML como se fosse dado.
  if (text.trim().startsWith("<")) {
    throw new Error(
      `A aba "${tabName}" não foi encontrada nessa planilha, ou a planilha não está pública para leitura.`,
    );
  }

  return text;
}

const LEDGER_COLUMNS = ["Data Prevista", "Descrição", "Valor", "Data de Pagamento"] as const;

/**
 * Lê e valida uma aba de lançamentos (Entrada, Evolução de Obra ou
 * Financiamento). Colunas esperadas, nesta ordem exata:
 * Data Prevista | Descrição | Valor | Data de Pagamento
 * (a primeira linha é o cabeçalho e é ignorada).
 */
export async function fetchLedgerTab(sheetId: string, category: FinanceCategory): Promise<LedgerSnapshot> {
  const tabName = FINANCE_SHEET_NAMES[category];

  try {
    const csv = await fetchTabCsv(sheetId, tabName);
    const rows = parseCsv(csv).filter((row) => row.some((cell) => cell.trim().length > 0));

    const dataRows = rows.slice(1); // primeira linha = cabeçalho
    const entries: LedgerEntry[] = [];
    const warnings: LedgerSnapshot["warnings"] = [];

    dataRows.forEach((row, index) => {
      const rowNumber = index + 2; // +2 porque a linha 1 é o cabeçalho e a planilha é 1-indexada
      const [dueDateRaw, description, amountRaw, paidDateRaw] = row;

      const amount = parseBRLCurrency(amountRaw);
      if (amount === null) {
        warnings.push({ row: rowNumber, message: `Valor inválido ou vazio: "${amountRaw ?? ""}".` });
        return;
      }

      entries.push({
        row: rowNumber,
        description: (description ?? "").trim() || "(sem descrição)",
        dueDate: parseBRDate(dueDateRaw),
        amount,
        paidDate: parseBRDate(paidDateRaw),
      });
    });

    return { category, entries, warnings, error: null };
  } catch (err) {
    return {
      category,
      entries: [],
      warnings: [],
      error: err instanceof Error ? err.message : "Erro desconhecido ao ler esta aba.",
    };
  }
}

const CONFIG_FIELD_MATCHERS: Record<keyof Omit<FinanceConfig, "error">, string> = {
  propertyValue: "valor do imovel",
  expectedDeliveryDate: "data de entrega prevista",
  projectName: "nome do empreendimento",
};

/**
 * Lê a aba "Config" (par Campo | Valor). Os rótulos são comparados sem
 * acento/caixa, então "Valor do Imóvel" e "valor do imovel" são a mesma coisa.
 */
export async function fetchFinanceConfig(sheetId: string): Promise<FinanceConfig> {
  try {
    const csv = await fetchTabCsv(sheetId, CONFIG_SHEET_NAME);
    const rows = parseCsv(csv).filter((row) => row.some((cell) => cell.trim().length > 0));

    const lookup = new Map<string, string>();
    for (const [fieldRaw, valueRaw] of rows) {
      if (!fieldRaw) continue;
      lookup.set(normalizeSearchText(fieldRaw), (valueRaw ?? "").trim());
    }

    const propertyValueRaw = lookup.get(CONFIG_FIELD_MATCHERS.propertyValue);
    const deliveryRaw = lookup.get(CONFIG_FIELD_MATCHERS.expectedDeliveryDate);
    const projectNameRaw = lookup.get(CONFIG_FIELD_MATCHERS.projectName);

    return {
      propertyValue: propertyValueRaw ? parseBRLCurrency(propertyValueRaw) : null,
      expectedDeliveryDate: deliveryRaw ? parseBRDate(deliveryRaw) : null,
      projectName: projectNameRaw || null,
      error: null,
    };
  } catch (err) {
    return {
      propertyValue: null,
      expectedDeliveryDate: null,
      projectName: null,
      error: err instanceof Error ? err.message : "Erro desconhecido ao ler a configuração.",
    };
  }
}

export { LEDGER_COLUMNS };
