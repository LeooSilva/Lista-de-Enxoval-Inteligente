-- 002_storage_bucket_and_policies.sql
--
-- OBJETIVO
--   Criar o bucket "product-images" e garantir que ele é público só para
--   LEITURA. Escrita (upload/substituição/exclusão) nunca fica liberada
--   para o público — só a service role key (usada nas rotas
--   /api/admin/items/[id]/image, que exigem login) consegue escrever,
--   porque a service role ignora RLS por definição.
--
-- PRÉ-REQUISITOS
--   Nenhum. Não depende da migração 001.
--
-- EFEITO
--   - Cria o bucket "product-images" caso ainda não exista (idempotente).
--   - Garante RLS ativo em storage.objects (já vem ativo por padrão no
--     Supabase; o ALTER abaixo é só uma garantia, não deveria mudar nada).
--   - Cria uma única policy: leitura pública das fotos deste bucket.
--   - Propositalmente NÃO cria nenhuma policy de insert/update/delete para
--     "anon" ou "authenticated" — a ausência de policy, com RLS ativo,
--     já bloqueia escrita pública por padrão no Postgres.
--
-- RISCOS
--   Se este projeto já usa o bucket "product-images" para outra coisa, o
--   "on conflict do nothing" evita erro, mas confira antes de rodar.
--   Se você já tinha alguma policy de escrita pública nesse bucket (não
--   deveria, mas confira no painel do Supabase → Storage → Policies),
--   este script não a remove sozinho.
--
-- ROLLBACK
--   Reverter a policy de leitura:
--     DROP POLICY IF EXISTS "product-images: leitura pública" ON storage.objects;
--   Isso torna o bucket privado (nem leitura pública funciona mais) — as
--   miniaturas e o modal de imagem param de carregar, mas nada mais quebra.
--   O bucket em si só deve ser removido manualmente pelo painel, depois de
--   confirmar que não há mais nenhuma foto nele sendo referenciada.

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

alter table storage.objects enable row level security;

drop policy if exists "product-images: leitura pública" on storage.objects;

create policy "product-images: leitura pública"
on storage.objects
for select
using (bucket_id = 'product-images');
