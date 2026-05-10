import { NextRequest, NextResponse } from "next/server";
import { readItems, writeItems } from "@/lib/items-store";
import { toPublicItem } from "@/lib/serialize";
import { cleanText } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const name = cleanText(body.name, 80);
  const message = cleanText(body.message, 300);

  if (!name) {
    return NextResponse.json({ message: "Informe seu nome para reservar." }, { status: 400 });
  }

  const items = await readItems();
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) {
    return NextResponse.json({ message: "Item não encontrado." }, { status: 404 });
  }

  const current = items[index];

  if (current.status !== "available") {
    return NextResponse.json({ message: "Este item não está mais disponível." }, { status: 409 });
  }

  const next = {
    ...current,
    status: "reserved" as const,
    reservedBy: name,
    message: message || undefined,
    updatedAt: new Date().toISOString(),
  };

  items[index] = next;
  await writeItems(items);

  return NextResponse.json({ item: toPublicItem(next) });
}
