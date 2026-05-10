import type { GiftItem } from "@/types/gift";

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
