# Checklist de implantação

Siga nesta ordem. Cada item tem onde encontrar mais detalhe.

## Antes de tocar em produção

- [ ] Backup do banco realizado (`docs/GUIA-TECNICO.md`, seção 1.3)
- [ ] Confirmado qual gerenciador de pacotes usar (`npm` — lockfile já em
      sync no projeto)
- [ ] `npm install` rodado localmente sem erro
- [ ] `npm run build` rodado localmente sem erro
- [ ] `npm run lint` rodado localmente sem erro

## Banco e Storage

- [ ] Migration `001_add_image_path.sql` revisada e aplicada
- [ ] Migration `002_storage_bucket_and_policies.sql` revisada e aplicada
- [ ] Bucket `product-images` confirmado como público (leitura) no painel
- [ ] Confirmado que **não** existe policy pública de escrita no bucket

## Variáveis de ambiente (Vercel — Production, Preview e Development)

- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `ADMIN_USER`
- [ ] `ADMIN_PASSWORD` (nova senha — não reaproveitar a antiga, que esteve
      em texto puro no README)
- [ ] `APP_SECRET` (novo valor)
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `GOOGLE_SHEET_ID`
- [ ] `FINANCE_DASHBOARD_ENABLED` (opcional — `true` por padrão)

## Google Sheets

- [ ] Planilha criada a partir de `docs/modelo-financeiro-apartamento.xlsx`
- [ ] Aba `Config` preenchida (valor do imóvel, data de entrega)
- [ ] Linhas de exemplo (amarelas) apagadas das abas de lançamento
- [ ] Planilha compartilhada como "Qualquer pessoa com o link" — Leitor
- [ ] ID da planilha copiado para `GOOGLE_SHEET_ID`

## Preview deploy

- [ ] Preview publicado (branch separada, se o projeto usa GitHub)
- [ ] Login admin testado no preview
- [ ] Lista pública testada (itens aparecem — confirma a correção do bug
      da lista vazia)
- [ ] Reserva de um item de teste testada (confirma a correção do bug do
      "erro" que sempre aparecia)
- [ ] Upload de foto testado (adicionar, trocar, remover)
- [ ] Busca e filtros testados
- [ ] Financeiro testado (as 4 seções, botão "Atualizar dados")
- [ ] Testado no celular (Android e/ou iPhone) e no desktop
- [ ] Console do navegador sem erros

## Produção

- [ ] Preview promovido para produção
- [ ] Smoke test pós-deploy (`docs/GUIA-TECNICO.md`, seção 4)
- [ ] Item de teste (produto e/ou lançamento financeiro) removido, se
      algum foi criado durante os testes acima

## Pós-deploy

- [ ] Confirmar que a contagem de produtos/reservas bate com o backup da
      seção 1.3 do guia técnico (nada deve ter sido perdido)
- [ ] Senha de admin antiga considerada comprometida e trocada (estava em
      texto puro no README antes desta entrega)
