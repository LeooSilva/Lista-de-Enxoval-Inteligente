import "server-only";

import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_INPUT_BYTES,
  MAX_IMAGE_DIMENSION,
  PRODUCT_IMAGES_BUCKET,
  TARGET_IMAGE_BYTES,
} from "@/lib/storage";

export class InvalidImageError extends Error {}

type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

function isAllowedType(mimeType: string): mimeType is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(mimeType);
}

/**
 * Recebe os bytes originais do upload e devolve um WEBP redimensionado e
 * comprimido. Nunca lança por "não coube na meta de tamanho" — nesse caso
 * apenas devolve o menor resultado que conseguiu, e quem chama decide se
 * avisa o administrador (a regra de "avisar" é uma decisão de produto, não
 * de compressão).
 */
async function compressToWebp(input: Buffer): Promise<{ buffer: Buffer; underTarget: boolean }> {
  const base = sharp(input, { failOn: "truncated" }).rotate(); // rotate() aplica a orientação EXIF e a remove
  const resized = base.resize({
    width: MAX_IMAGE_DIMENSION,
    height: MAX_IMAGE_DIMENSION,
    fit: "inside",
    withoutEnlargement: true,
  });

  let quality = 82;
  let buffer = await resized.clone().webp({ quality }).toBuffer();

  // Reduz qualidade em passos até caber na meta ou até um piso razoável —
  // nunca deixamos a qualidade cair a ponto de a imagem virar ruído.
  while (buffer.byteLength > TARGET_IMAGE_BYTES && quality > 40) {
    quality -= 12;
    buffer = await resized.clone().webp({ quality }).toBuffer();
  }

  return { buffer, underTarget: buffer.byteLength <= TARGET_IMAGE_BYTES };
}

/**
 * Faz upload da imagem de um item. Sempre gera um nome novo e imprevisível
 * (UUID) — nunca usa o nome original do arquivo. Devolve o caminho salvo no
 * bucket (não a URL pública) e um aviso opcional caso a imagem não tenha
 * cabido na meta de ~1MB mesmo após comprimir.
 */
export async function uploadItemImage(
  itemId: string,
  file: { buffer: Buffer; mimeType: string; sizeBytes: number },
): Promise<{ imagePath: string; sizeAfterCompression: number; oversizeWarning: boolean }> {
  if (!isAllowedType(file.mimeType)) {
    throw new InvalidImageError("O arquivo selecionado não é uma imagem válida (use JPEG, PNG ou WEBP).");
  }

  if (file.sizeBytes > MAX_IMAGE_INPUT_BYTES) {
    throw new InvalidImageError("A imagem é muito grande. Escolha um arquivo de até 15MB.");
  }

  let compressed: { buffer: Buffer; underTarget: boolean };
  try {
    compressed = await compressToWebp(file.buffer);
  } catch {
    throw new InvalidImageError("Não foi possível processar essa imagem. O arquivo pode estar corrompido.");
  }

  const imagePath = `${itemId}/${randomUUID()}.webp`;

  const supabaseAdmin = getSupabaseAdmin();
  const { error } = await supabaseAdmin.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(imagePath, compressed.buffer, {
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    throw new Error(`Falha ao enviar imagem para o Storage: ${error.message}`);
  }

  return {
    imagePath,
    sizeAfterCompression: compressed.buffer.byteLength,
    oversizeWarning: !compressed.underTarget,
  };
}

/**
 * Remove uma imagem do Storage. Chamado tanto na troca de foto quanto na
 * exclusão de um produto. Propositalmente não silencia erros — quem chama
 * decide se registra e segue (troca/exclusão de produto) ou propaga.
 */
export async function deleteItemImage(imagePath: string): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();
  const { error } = await supabaseAdmin.storage.from(PRODUCT_IMAGES_BUCKET).remove([imagePath]);

  if (error) {
    throw new Error(`Falha ao excluir imagem do Storage: ${error.message}`);
  }
}
