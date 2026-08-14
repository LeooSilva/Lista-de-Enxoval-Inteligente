import { ROOMS, type GiftStatus, type Room } from "@/types/gift";

export const STATUSES: GiftStatus[] = ["available", "reserved", "purchased"];

export function isRoom(value: unknown): value is Room {
  return typeof value === "string" && ROOMS.includes(value as Room);
}

export function isGiftStatus(value: unknown): value is GiftStatus {
  return typeof value === "string" && STATUSES.includes(value as GiftStatus);
}

export function cleanText(value: unknown, maxLength = 120) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}
