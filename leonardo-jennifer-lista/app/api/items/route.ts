import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readItems, writeItems } from "@/lib/items-store";
import { toPublicItems } from "@/lib/serialize";
import { isAdminRequest } from "@/lib/server-auth";
import { cleanText, isRoom } from "@/lib/validation";
import type { GiftItem } from "@/types/gift";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const items = await readItems();
  const payload = isAdminRequest(request) ? items : toPublicItems(items);
  return NextResponse.json({ items: payload });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Acesso não autorizado." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const name = cleanText(body.name, 80);
  const room = body.room;

  if (!name || !isRoom(room)) {
    return NextResponse.json({ message: "Informe nome e cômodo válidos." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const newItem: GiftItem = {
    id: randomUUID(),
    name,
    room,
    status: "available",
    createdAt: now,
    updatedAt: now,
  };

  const items = await readItems();
  await writeItems([newItem, ...items]);

  return NextResponse.json({ item: newItem }, { status: 201 });
}
