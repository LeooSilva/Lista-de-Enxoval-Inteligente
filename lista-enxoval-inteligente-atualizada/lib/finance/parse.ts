/**
 * Aceita "R$ 1.234,56", "1.234,56", "1234,56", "1234.56" ou número. Devolve
 * null quando não dá pra interpretar — quem chama decide se isso vira um
 * aviso ("linha inválida") ou um valor tratado como zero.
 */
export function parseBRLCurrency(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;

  let value = raw.trim();
  if (!value) return null;

  value = value.replace(/r\$\s*/i, "").replace(/\s/g, "");
  if (!value) return null;

  const hasComma = value.includes(",");
  const hasDot = value.includes(".");

  if (hasComma && hasDot) {
    // Formato brasileiro: ponto separa milhar, vírgula separa decimal.
    value = value.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    value = value.replace(",", ".");
  } else if (hasDot) {
    const parts = value.split(".");
    const lastPart = parts[parts.length - 1];
    if (parts.length > 1 && lastPart.length === 3) {
      // "1.234" sem decimal — provavelmente separador de milhar, não centavos.
      value = parts.join("");
    }
    // Caso contrário mantém como decimal (ex.: "1234.56").
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Aceita "dd/mm/aaaa", "dd-mm-aaaa" ou "aaaa-mm-dd". Devolve sempre no
 * formato ISO (aaaa-mm-dd) ou null se não reconhecer o formato — nunca
 * tenta adivinhar além disso.
 */
export function parseBRDate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value) return null;

  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return value;

  const brMatch = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (brMatch) {
    const [, day, month, year] = brMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return null;
}

/**
 * Parser de CSV simples (sem dependência externa) — trata campos entre
 * aspas, vírgulas dentro de aspas e aspas escapadas (""), que é o que o
 * export do Google Sheets (gviz) produz.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char === "\r") {
      // Ignorado de propósito — o \n logo depois fecha a linha (CRLF).
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}
