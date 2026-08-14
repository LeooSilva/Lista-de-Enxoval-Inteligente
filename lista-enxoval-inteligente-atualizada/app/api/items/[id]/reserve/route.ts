import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { cleanText } from "@/lib/validation";
import { mapRowToGiftItem, type ItemRow } from "@/lib/serialize";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const body = await request.json().catch(() => ({}));
  const name = cleanText(body?.name, 80);
  const message = cleanText(body?.message, 300);

  if (!name) {
    return NextResponse.json({ message: "Informe seu nome." }, { status: 400 });
  }

  const { data: current } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .single();

  if (!current) {
    return NextResponse.json(
      { message: "Item não encontrado." },
      { status: 404 },
    );
  }

  if (current.status !== "available") {
    return NextResponse.json(
      { message: "Item já reservado." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("items")
    .update({
      status: "reserved",
      reserved_by: name,
      message: message || null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(mapRowToGiftItem(data as ItemRow));
}
