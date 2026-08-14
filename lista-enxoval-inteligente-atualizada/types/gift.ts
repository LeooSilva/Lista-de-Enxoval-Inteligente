export const ROOMS = [
  "Sala",
  "Cozinha",
  "Quarto",
  "Banheiro",
  "Varanda",
  "Escritório",
] as const;

export type Room = (typeof ROOMS)[number];
export type GiftStatus = "available" | "reserved" | "purchased";

export type GiftItem = {
  id: string;
  name: string;
  room: Room;
  status: GiftStatus;
  reservedBy?: string;
  message?: string;
  /** Caminho do objeto no bucket do Supabase Storage (não a URL pública). */
  imagePath?: string;
  createdAt: string;
  updatedAt: string;
};

// O valor salvo no banco continua "purchased" — só o rótulo mudou de
// "Comprado" para "Adquirido". Isso evita qualquer migração de dado.
export const STATUS_LABELS: Record<GiftStatus, string> = {
  available: "Disponível",
  reserved: "Reservado",
  purchased: "Adquirido",
};

// Agrupamento usado nos filtros da lista pública e do admin. Segue a
// interpretação sugerida na especificação: disponível = ainda precisamos
// comprar, reservado = alguém pretende presentear, adquirido = já temos.
export type ItemView = "all" | "available" | "reserved" | "purchased";

export const VIEW_LABELS: Record<ItemView, string> = {
  all: "Todos",
  available: "Ainda precisamos comprar",
  reserved: "Reservados",
  purchased: "Itens que já temos",
};
