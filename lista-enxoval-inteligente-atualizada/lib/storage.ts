// Constantes e helpers de Storage compartilhados entre cliente e servidor.
// Nada sensível aqui — a URL pública é montada com o mesmo padrão previsível
// que o Supabase usa para qualquer bucket público, sem precisar da service role.

export const PRODUCT_IMAGES_BUCKET = "product-images";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const MAX_IMAGE_INPUT_BYTES = 15 * 1024 * 1024; // limite do arquivo recebido, antes de comprimir
export const TARGET_IMAGE_BYTES = 1 * 1024 * 1024; // meta pós-compressão (~1MB, conforme especificação)
export const MAX_IMAGE_DIMENSION = 1600; // maior lado, em pixels

export function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL não configurada.");
  }
  return url;
}

/**
 * URL pública de um objeto no bucket de imagens de produto.
 * Funciona porque o bucket é público apenas para LEITURA (ver policies em
 * supabase/migrations/002_storage_bucket_and_policies.sql) — não precisa de
 * nenhuma chave para montar ou acessar essa URL.
 */
export function getPublicImageUrl(imagePath: string): string {
  const base = getSupabaseUrl().replace(/\/+$/, "");
  return `${base}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${imagePath}`;
}
