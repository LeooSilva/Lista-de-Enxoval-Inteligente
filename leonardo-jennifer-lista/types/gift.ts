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
  createdAt: string;
  updatedAt: string;
};

export const STATUS_LABELS: Record<GiftStatus, string> = {
  available: "Disponível",
  reserved: "Reservado",
  purchased: "Comprado",
};
