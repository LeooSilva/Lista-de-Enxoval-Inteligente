import type { GiftItem } from "@/types/gift";

// Formato como as linhas voltam do Supabase (colunas em snake_case).
// Mantido em sync manualmente com as colunas reais da tabela `items`.
export type ItemRow = {
  id: string;
  name: string;
  room: GiftItem["room"];
  status: GiftItem["status"];
  reserved_by: string | null;
  message: string | null;
  image_path: string | null;
  created_at: string;
  updated_at: string | null;
};

/**
 * Converte uma linha crua do Supabase (snake_case) para o formato usado
 * no restante do app (camelCase, GiftItem). Toda rota de API deve passar
 * por aqui antes de devolver dados ao cliente — é o único lugar que sabe
 * o nome real das colunas no banco.
 */
export function mapRowToGiftItem(row: ItemRow): GiftItem {
  return {
    id: row.id,
    name: row.name,
    room: row.room,
    status: row.status,
    reservedBy: row.reserved_by ?? undefined,
    message: row.message ?? undefined,
    imagePath: row.image_path ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
  };
}

export function mapRowsToGiftItems(rows: ItemRow[]): GiftItem[] {
  return rows.map(mapRowToGiftItem);
}

export type PublicGiftItem = Omit<GiftItem, "reservedBy" | "message">;

export function toPublicItem(item: GiftItem): PublicGiftItem {
  const publicItem = { ...item };
  delete publicItem.reservedBy;
  delete publicItem.message;
  return publicItem;
}

export function toPublicItems(items: GiftItem[]) {
  return items.map(toPublicItem);
}
