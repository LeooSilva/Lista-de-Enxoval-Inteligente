import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { isAdminRequest } from "@/lib/server-auth";
import { mapRowToGiftItem, type ItemRow } from "@/lib/serialize";
import { InvalidImageError, deleteItemImage, uploadItemImage } from "@/lib/image-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;

  const { data: existing, error: fetchError } = await supabase
    .from("items")
    .select("image_path")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ message: "Item não encontrado." }, { status: 404 });
  }

  const previousImagePath = (existing as { image_path: string | null }).image_path;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ message: "Nenhum arquivo enviado." }, { status: 400 });
  }

  let uploadResult: Awaited<ReturnType<typeof uploadItemImage>>;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    uploadResult = await uploadItemImage(id, {
      buffer,
      mimeType: file.type,
      sizeBytes: file.size,
    });
  } catch (err) {
    if (err instanceof InvalidImageError) {
      return NextResponse.json({ message: err.message }, { status: 400 });
    }
    console.error(`[items/${id}/image] falha no upload:`, err);
    return NextResponse.json(
      { message: "Não foi possível enviar a imagem. Tente novamente." },
      { status: 500 },
    );
  }

  // Confirma o upload atualizando o banco. Se isso falhar, desfazemos o
  // upload (apaga o objeto órfão) em vez de deixar um arquivo sem dono.
  const { data, error } = await supabase
    .from("items")
    .update({ image_path: uploadResult.imagePath })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    try {
      await deleteItemImage(uploadResult.imagePath);
    } catch (cleanupError) {
      console.error(`[items/${id}/image] falha ao limpar upload órfão:`, cleanupError);
    }
    return NextResponse.json(
      { message: "Não foi possível salvar a imagem no item. Tente novamente." },
      { status: 500 },
    );
  }

  // Só agora, com o novo vínculo já confirmado no banco, excluímos a imagem
  // antiga. Se isso falhar, registramos o erro mas não desfazemos nada —
  // o item já está correto com a imagem nova.
  if (previousImagePath && previousImagePath !== uploadResult.imagePath) {
    try {
      await deleteItemImage(previousImagePath);
    } catch (cleanupError) {
      console.error(`[items/${id}/image] falha ao excluir imagem antiga "${previousImagePath}":`, cleanupError);
    }
  }

  return NextResponse.json({
    item: mapRowToGiftItem(data as ItemRow),
    oversizeWarning: uploadResult.oversizeWarning,
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;

  const { data: existing, error: fetchError } = await supabase
    .from("items")
    .select("image_path")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ message: "Item não encontrado." }, { status: 404 });
  }

  const currentImagePath = (existing as { image_path: string | null }).image_path;

  if (!currentImagePath) {
    return NextResponse.json({ message: "Este item não tem foto." }, { status: 400 });
  }

  try {
    await deleteItemImage(currentImagePath);
  } catch (err) {
    console.error(`[items/${id}/image] falha ao excluir imagem:`, err);
    return NextResponse.json(
      { message: "Não foi possível remover a imagem agora. Tente novamente." },
      { status: 500 },
    );
  }

  const { data, error } = await supabase
    .from("items")
    .update({ image_path: null })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: "A imagem foi removida do Storage, mas houve um erro ao atualizar o item." },
      { status: 500 },
    );
  }

  return NextResponse.json({ item: mapRowToGiftItem(data as ItemRow) });
}
