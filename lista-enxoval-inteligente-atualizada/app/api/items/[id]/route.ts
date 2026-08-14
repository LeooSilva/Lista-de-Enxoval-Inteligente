import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { cleanText, isGiftStatus, isRoom } from "@/lib/validation";
import { isAdminRequest } from "@/lib/server-auth";
import { mapRowToGiftItem, type ItemRow } from "@/lib/serialize";
import { deleteItemImage } from "@/lib/image-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));

    // Busca o item atual no Supabase
    const { data: current, error: fetchError } = await supabase
      .from("items")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !current) {
      return NextResponse.json({ message: "Item não encontrado." }, { status: 404 });
    }

    const updateData: Record<string, any> = {};

    if ("name" in body) {
      const name = cleanText(body.name, 80);
      if (!name) {
        return NextResponse.json({ message: "Nome inválido." }, { status: 400 });
      }
      updateData.name = name;
    }

    if ("room" in body) {
      if (!isRoom(body.room)) {
        return NextResponse.json({ message: "Cômodo inválido." }, { status: 400 });
      }
      updateData.room = body.room;
    }

    if ("status" in body) {
      if (!isGiftStatus(body.status)) {
        return NextResponse.json({ message: "Status inválido." }, { status: 400 });
      }
      updateData.status = body.status;

      if (body.status === "available") {
        updateData.reserved_by = null;
        updateData.message = null;
      }
    }

    if ("reservedBy" in body) {
      const reservedBy = cleanText(body.reservedBy, 80);
      updateData.reserved_by = reservedBy || null;
    }

    if ("message" in body) {
      const message = cleanText(body.message, 300);
      updateData.message = message || null;
    }

    // Salva as alterações no Supabase
    const { data, error } = await supabase
      .from("items")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(mapRowToGiftItem(data as ItemRow));
  } catch (err) {
    return NextResponse.json({ message: "Erro interno no servidor." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    // Busca a imagem antes de excluir o item, pra poder limpar o Storage depois.
    const { data: current } = await supabase
      .from("items")
      .select("image_path")
      .eq("id", id)
      .single();

    const { error } = await supabase
      .from("items")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    // Item já foi excluído; se a limpeza da imagem falhar, apenas registramos o
    // erro e seguimos — nunca cancelamos a exclusão do produto por causa disso.
    const imagePath = (current as { image_path?: string | null } | null)?.image_path;
    if (imagePath) {
      try {
        await deleteItemImage(imagePath);
      } catch (storageError) {
        console.error(`[items/${id}] falha ao excluir imagem órfã "${imagePath}":`, storageError);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ message: "Erro interno no servidor." }, { status: 500 });
  }
}