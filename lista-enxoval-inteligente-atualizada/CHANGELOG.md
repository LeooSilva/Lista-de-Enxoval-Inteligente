# Changelog

## Não lançado — evolução do projeto (fotos, status, busca/filtros, Financeiro)

### Corrigido (bugs encontrados durante a análise, não pedidos originalmente)

- **`GET /api/items` sempre devolvia lista vazia.** A rota retornava um
  array puro, mas `HomeExperience.tsx` e `AdminExperience.tsx` liam a
  resposta como `{ items: [...] }`. Corrigido nos três arquivos.
- **Reservar um presente sempre parecia falhar**, mesmo quando o Supabase
  salvava com sucesso. `POST /api/items/[id]/reserve` devolvia o item direto,
  mas `ReserveModal` esperava `{ item: ... }`. Corrigido.
- **Rotas que alteram item não exigiam login.** `POST /api/items`,
  `PATCH /api/items/[id]` e `DELETE /api/items/[id]` agora chamam
  `isAdminRequest()` e devolvem 401 sem sessão válida.
- **Credenciais de admin com fallback fixo em produção.** `lib/server-auth.ts`
  agora recusa iniciar em produção se `ADMIN_USER`/`ADMIN_PASSWORD`/`APP_SECRET`
  não estiverem configuradas; o fallback antigo (que também estava escrito
  em texto puro no README) só existe mais em desenvolvimento, com valores
  óbvios de placeholder.
- **`reservedBy`/`message` vazavam para visitantes.** `toPublicItem(s)`
  existia em `lib/serialize.ts` mas nunca era chamado. Agora `GET /api/items`
  aplica esse filtro quando quem pede não é admin.
- **Mistura `snake_case`/`camelCase`** entre banco e tipos TS. Novo
  `mapRowToGiftItem` em `lib/serialize.ts`, usado em toda resposta de API.
- **Dois lockfiles simultâneos** (`package-lock.json` e `pnpm-lock.yaml` +
  `pnpm-workspace.yaml`). Mantido npm (documentado no README, lockfile em
  sync); os arquivos do pnpm foram removidos.
- **Código morto removido**: `lib/items-store.ts`, `lib/initial-items.ts` e
  `data/items.json` (armazenamento em JSON local de antes da migração para
  Supabase — nada importava esses arquivos; confirmado por busca no projeto
  inteiro antes de remover).
- **Rotas `/admin` e `/admin/financeiro` sem `noindex`** — adicionado.

### Adicionado — fotos dos produtos

- Coluna `image_path` em `items` (migration `001`, aditiva).
- Bucket `product-images` no Supabase Storage, público só para leitura
  (migration `002`).
- Compressão automática com `sharp`: conversão para WEBP, redimensiona para
  no máximo 1600px no maior lado, tenta chegar a ~1MB reduzindo qualidade
  em passos.
- Nome de arquivo sempre um UUID novo — nunca o nome original.
- `POST`/`DELETE /api/admin/items/[id]/image`: upload, substituição e
  remoção, sempre exigindo login; substituição só apaga a imagem antiga
  depois de confirmar a nova no banco.
- Exclusão de item agora também exclui a imagem associada (se houver);
  falha na limpeza da imagem é registrada em log, mas não impede a exclusão
  do item.
- Miniatura no card (site público e admin), à esquerda do conteúdo,
  placeholder quando não há foto.
- Visualizador ampliado (`ImageLightbox`), reaproveitando o `Modal.tsx`
  existente.
- `Modal.tsx` ganhou prender-foco (Tab cicla dentro do modal) e devolução de
  foco ao elemento que abriu, ao fechar.
- Upload opcional já na criação do item, e trocar/remover foto direto no
  card existente do admin — nenhuma tela nova.

### Adicionado — status, busca e filtros

- Rótulo do status `purchased` mudou de "Comprado" para "Adquirido" (só o
  texto — o valor salvo no banco continua `"purchased"`).
- Botão "Marcar comprado" no admin renomeado para "Marcar adquirido".
- Busca por nome, ignorando acento e caixa (`lib/text.ts`), no site público
  e no admin.
- Filtros por status ("Ainda precisamos comprar" / "Reservados" / "Itens
  que já temos"), combináveis com o filtro de cômodo já existente e com a
  busca — sem duplicar nenhum dado, só filtro sobre os itens já carregados.
- Estados vazios diferenciados: "nenhum item neste cômodo" vs. "nenhum
  resultado para esses filtros" (com botão para limpar filtros).

### Adicionado — Financeiro

- Nova área `/admin/financeiro`, com item "Financeiro" no menu do admin
  (`AdminNav`, compartilhado entre as duas páginas do admin).
- Leitura de planilha do Google Sheets publicada (export CSV via `gviz`) —
  sem precisar de OAuth/service account.
- 4 seções: Visão Geral, Evolução de Obra, Entrada, Financiamento.
- Parser de moeda brasileira e datas (`lib/finance/parse.ts`), parser de CSV
  próprio (sem dependência nova).
- Cálculo de totais pagos/pendentes por categoria e saldo devedor
  (`lib/finance/calculations.ts`) — **ver `docs/GUIA-TECNICO.md`, seção 3.1,
  para as regras assumidas** (a Parte 3 da especificação, que definiria
  essas regras, não foi enviada).
- Gráfico (Recharts) comparando pago x pendente por categoria.
- Cache em memória de 5 minutos + botão "Atualizar dados" que força uma
  busca nova; timestamp de última atualização exibido.
- Erros isolados por aba: se uma aba da planilha estiver com problema, as
  outras continuam funcionando.
- `FINANCE_DASHBOARD_ENABLED`: desliga o painel (403 na API, sem afetar o
  resto do site) sem precisar reverter deploy.
- Modelo `docs/modelo-financeiro-apartamento.xlsx` com instruções, exemplo
  de preenchimento e a estrutura exata que o parser espera.

### Dependências novas

- `sharp` — compressão de imagem no servidor.
- `recharts` — gráfico do Financeiro.

### Refatorado

- Lógica de sessão do admin (`checkSession`/login/logout) extraída para
  `lib/use-admin-auth.ts`, usada pelas duas páginas do admin em vez de
  duplicada.

### Documentação

- README atualizado (variáveis de ambiente novas, persistência real,
  remoção das credenciais em texto puro).
- `docs/GUIA-TECNICO.md` (Storage, Google Sheets, deploy, rollback,
  resumo de segurança).
- `CHECKLIST-IMPLANTACAO.md`.
- `.env.example` completo.

### Limitações conhecidas / não implementado

- Rate limiting nas rotas públicas — não implementado (ver
  `docs/GUIA-TECNICO.md`, seção 6, para o motivo).
- Testes automatizados — o projeto não tinha nenhum antes; não foi criada
  uma suíte nesta entrega (ver `docs/GUIA-TECNICO.md`, seção 6).
- Cache do Financeiro é em memória (reinicia em cold start) — funcional,
  mas não é um cache distribuído.
- As fórmulas de cálculo do Financeiro são minha melhor interpretação sem a
  Parte 3 da especificação — precisam ser conferidas com os números reais.
