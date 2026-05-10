import { NextRequest, NextResponse } from "next/server";
import { readItems, writeItems } from "@/lib/items-store";
import { isAdminRequest } from "@/lib/server-auth";
import { cleanText, isGiftStatus, isRoom } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Acesso não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const items = await readItems();
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) {
    return NextResponse.json({ message: "Item não encontrado." }, { status: 404 });
  }

  const current = items[index];
  const next = { ...current };

  if ("name" in body) {
    const name = cleanText(body.name, 80);
    if (!name) {
      return NextResponse.json({ message: "Nome inválido." }, { status: 400 });
    }
    next.name = name;
  }

  if ("room" in body) {
    if (!isRoom(body.room)) {
      return NextResponse.json({ message: "Cômodo inválido." }, { status: 400 });
    }
    next.room = body.room;
  }

  if ("status" in body) {
    if (!isGiftStatus(body.status)) {
      return NextResponse.json({ message: "Status inválido." }, { status: 400 });
    }
    next.status = body.status;

    if (body.status === "available") {
      delete next.reservedBy;
      delete next.message;
    }
  }

  if ("reservedBy" in body) {
    const reservedBy = cleanText(body.reservedBy, 80);
    if (reservedBy) next.reservedBy = reservedBy;
    else delete next.reservedBy;
  }

  if ("message" in body) {
    const message = cleanText(body.message, 300);
    if (message) next.message = message;
    else delete next.message;
  }

  if (next.status === "available") {
    delete next.reservedBy;
    delete next.message;
  }

  next.updatedAt = new Date().toISOString();
  items[index] = next;
  await writeItems(items);

  return NextResponse.json({ item: next });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Acesso não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const items = await readItems();
  const nextItems = items.filter((item) => item.id !== id);

  if (nextItems.length === items.length) {
    return NextResponse.json({ message: "Item não encontrado." }, { status: 404 });
  }

  await writeItems(nextItems);
  return NextResponse.json({ ok: true });
}
