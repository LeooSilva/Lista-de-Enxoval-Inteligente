-- 001_add_image_path.sql
--
-- OBJETIVO
--   Adicionar a coluna que guarda o caminho (não a URL) da foto de
--   referência de cada item no bucket do Supabase Storage.
--
-- PRÉ-REQUISITOS
--   Nenhum. Roda contra a tabela `items` já existente, sem depender de
--   nenhuma outra migração deste lote.
--
-- EFEITO
--   Adiciona uma coluna nova, sempre opcional (NULL = sem foto). Não altera,
--   não remove e não lê nenhuma coluna existente. Todos os produtos atuais
--   continuam exatamente como estão, só passam a ter essa coluna com NULL.
--
-- RISCOS
--   Nenhum conhecido — é uma alteração puramente aditiva. IF NOT EXISTS
--   torna seguro rodar mais de uma vez.
--
-- ROLLBACK
--   A forma mais segura é simplesmente não usar a coluna (deixe-a existir).
--   Se precisar mesmo removê-la:
--     ALTER TABLE public.items DROP COLUMN IF EXISTS image_path;
--   Isso é seguro para o código ANTERIOR a esta mudança (ele nunca lê essa
--   coluna). NÃO é seguro rodar depois de já ter feito deploy do código que
--   passou a usá-la — nesse caso, desative a feature no código antes.

alter table public.items
  add column if not exists image_path text;

comment on column public.items.image_path is
  'Caminho do objeto no bucket "product-images" do Supabase Storage. NULL = item ainda sem foto. Não é a URL pública — a URL é montada em lib/storage.ts.';
