import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";
import { isAdminRequest } from "@/lib/server-auth";
import { mapRowToGiftItem, mapRowsToGiftItems, toPublicItems, type ItemRow } from "@/lib/serialize";
import { isRoom, cleanText } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = mapRowsToGiftItems((data ?? []) as ItemRow[]);

  // Visitantes nunca recebem quem reservou o quê nem a mensagem do presente —
  // só o admin autenticado vê isso. Antes esse filtro existia em lib/serialize.ts
  // mas não era chamado em lugar nenhum; agora está de fato ligado aqui.
  const payload = isAdminRequest(request) ? items : toPublicItems(items);

  return NextResponse.json(payload);
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = await request.json();
  const name = cleanText(body?.name, 120);
  const room = body?.room;

  if (!name) {
    return NextResponse.json({ error: "Informe o nome do item." }, { status: 400 });
  }

  if (!isRoom(room)) {
    return NextResponse.json({ error: "Cômodo inválido." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("items")
    .insert([
      {
        name,
        room,
        status: "available",
      },
    ])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(mapRowToGiftItem(data as ItemRow));
}
