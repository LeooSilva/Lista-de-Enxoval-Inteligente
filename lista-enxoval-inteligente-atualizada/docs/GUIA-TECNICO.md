# Guia técnico

Este documento cobre tudo que depende da SUA conta (Supabase, Vercel, Google) —
nada aqui foi executado por mim, porque eu não tenho acesso a essas contas.
São os passos exatos pra você rodar.

---

## 1. Supabase — banco de dados

### 1.1 Rodar as migrations

No painel do Supabase → SQL Editor, rode nesta ordem (cada arquivo já tem
comentário explicando objetivo, risco e rollback):

1. `supabase/migrations/001_add_image_path.sql`
2. `supabase/migrations/002_storage_bucket_and_policies.sql`

Nenhuma delas apaga ou modifica dado existente — só adicionam uma coluna
nova (sempre opcional) e criam o bucket de imagens.

### 1.2 Conferir depois de rodar

```sql
-- confirma a coluna nova
select column_name from information_schema.columns
where table_name = 'items' and column_name = 'image_path';

-- confirma o bucket
select id, public from storage.buckets where id = 'product-images';

-- confirma a policy de leitura
select policyname from pg_policies
where tablename = 'objects' and policyname = 'product-images: leitura pública';
```

### 1.3 Backup antes de rodar em produção

```sql
-- exporte o resultado destas duas consultas (CSV, pelo botão do SQL Editor)
select * from items;
-- contagem por status, pra conferir depois que nada mudou
select status, count(*) from items group by status;
```

Guarde os dois CSVs localmente antes de aplicar qualquer migration.

---

## 2. Supabase Storage — fotos dos produtos

A migration `002` já cria o bucket `product-images` (público só para
leitura) e a policy de leitura. Confira manualmente:

1. Supabase → Storage → confirme que o bucket `product-images` existe e
   está marcado como público.
2. Storage → Policies → confirme que só existe a policy de `SELECT`
   (leitura). Não deve haver nenhuma policy de `INSERT`/`UPDATE`/`DELETE`
   para `anon` ou `authenticated` — a escrita só acontece via service role,
   nas rotas `/api/admin/items/[id]/image`, que exigem login.
3. Configure `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API → **service
   role**, não a anon key) — só no servidor, nunca com prefixo
   `NEXT_PUBLIC_`.

### Teste manual

1. No painel admin, adicione uma foto a um item de teste.
2. Confirme que ela aparece na miniatura e no visualizador ampliado.
3. Troque a foto — confirme que a antiga some do bucket (Storage → Browser).
4. Remova a foto — confirme que o item volta a mostrar o placeholder.
5. Exclua o item de teste — confirme que a imagem some do bucket também.

---

## 3. Financeiro — Google Sheets

### 3.1 Sobre este módulo (leia antes de configurar)

A especificação original previa uma "Parte 3" que definiria as regras de
cálculo do Financeiro (evolução de obra, entrada, financiamento, como
evitar dupla contagem). Essa parte não chegou a ser enviada. O que foi
implementado é a minha melhor interpretação, baseada na estrutura comum de
financiamento de imóvel na planta no Brasil:

- **Total pago** de cada categoria = soma das parcelas com "Data de
  Pagamento" preenchida naquela aba.
- **Total geral pago** = soma dos três totais pagos (Entrada + Evolução de
  Obra + Financiamento) — cada lançamento é somado uma única vez, na sua
  própria aba, então não há dupla contagem por construção.
- **Saldo devedor** = valor do imóvel (aba Config) − total geral pago. Isso
  **não** considera juros, correção monetária futura ou taxas do
  financiamento — é uma aproximação simples, não o saldo bancário exato.

Se sua estrutura financeira real for diferente disso (por exemplo, se o
financiamento tiver uma tabela de amortização com juros), esses números vão
divergir do que o banco informa. Me avise como funciona de verdade e eu
ajusto o cálculo.

### 3.2 Preparar a planilha

1. Abra `docs/modelo-financeiro-apartamento.xlsx` e importe no Google
   Sheets (Arquivo → Importar → Fazer upload, ou simplesmente abra com o
   Google Sheets).
2. Preencha a aba `Config` com o valor real do imóvel e a data de entrega.
3. Em `Entrada`, `Evolução de Obra` e `Financiamento`, apague as linhas de
   exemplo (amarelas) e registre as parcelas reais.
4. **Não renomeie as abas nem reordene as colunas** — a leitura é por
   posição, não por nome de coluna.
5. Arquivo → Compartilhar → Compartilhar com outras pessoas → mude para
   "Qualquer pessoa com o link" → papel **Leitor**.
6. Copie o ID da planilha da URL: `.../spreadsheets/d/`**`ESTE_TRECHO`**`/edit`.

### 3.3 Configurar o app

```bash
GOOGLE_SHEET_ID=o-id-que-voce-copiou
FINANCE_DASHBOARD_ENABLED=true
```

### 3.4 Teste manual

1. Acesse `/admin/financeiro` logado.
2. Confirme que "Visão Geral" mostra o valor do imóvel e o saldo devedor.
3. Confirme que cada aba (Entrada / Evolução de Obra / Financiamento)
   mostra os lançamentos certos.
4. Apague uma linha da planilha, clique em "Atualizar dados" e confirme que
   o painel reflete a mudança.
5. Teste com uma aba vazia (só cabeçalho) — o painel deve mostrar um estado
   vazio, não erro.
6. Teste com o nome de uma aba errado de propósito — só aquela aba deve
   mostrar erro, as outras continuam funcionando.

### 3.5 Limitação de cache

O cache é em memória, dentro do processo do servidor — funciona bem para
reduzir chamadas repetidas ao Google Sheets, mas **reinicia a cada cold
start da função serverless** (comum na Vercel). Isso é intencional: manter
algo mais robusto (Redis, Vercel KV) não pareceu justificado pro tamanho
deste projeto, mas se isso incomodar na prática, é uma troca simples de
fazer depois.

---

## 4. Deploy

1. Rode as migrations (seção 1) contra o banco de produção.
2. Configure todas as variáveis de `.env.example` na Vercel (Production,
   Preview e Development).
3. Se o projeto estiver conectado ao GitHub, abra este código numa branch
   separada e deixe a Vercel gerar um Preview Deployment antes de ir para
   produção.
4. No preview: teste login, lista pública, reserva, upload de imagem e
   Financeiro (roteiro completo na seção 3.4 e no `CHECKLIST-IMPLANTACAO.md`).
5. Promova para produção só depois do preview validado.

### Smoke test pós-deploy

Repita rapidamente: abrir a lista pública, pesquisar, filtrar, login admin,
abrir Financeiro, abrir o console do navegador (sem erros vermelhos),
conferir que nenhuma rota devolve 500.

---

## 5. Rollback

### Código

Reverta pelo painel da Vercel (Deployments → escolha a versão anterior →
Promote to Production). As migrations deste lote são todas aditivas
(coluna nova, bucket novo) — o código anterior simplesmente ignora a coluna
`image_path` e nunca toca no bucket, então não é necessário desfazer o
banco pra reverter o código.

### Financeiro especificamente

Defina `FINANCE_DASHBOARD_ENABLED=false` e republique — o link some do menu
e a rota devolve 403, sem afetar a lista pública nem as reservas.

### Fotos especificamente

Se o upload apresentar problema, os itens sem foto continuam funcionando
normalmente (mostram o placeholder). Não é necessário remover a coluna nem
o bucket para reverter — só reverter o código que os usa.

### Banco (última opção)

```sql
-- Só reverta a coluna depois de já ter revertido o código que a usa.
alter table public.items drop column if exists image_path;
```

---

## 6. Resumo de segurança desta entrega

- Rotas que alteram item (`POST`/`PATCH`/`DELETE` em `/api/items*`) agora
  exigem sessão de admin no servidor — antes não exigiam.
- Rotas de imagem (`/api/admin/items/[id]/image`) exigem sessão de admin.
- A resposta pública de `/api/items` não inclui mais `reservedBy`/`message`.
- Escrita no bucket de imagens só é possível via service role (servidor),
  nunca pela anon key exposta ao cliente.
- Credenciais de admin não têm mais fallback fixo em produção.
- `GOOGLE_SHEET_ID` só é lido no servidor — nunca aparece no HTML/JS
  enviado ao navegador.
- Rotas `/admin` e `/admin/financeiro` estão marcadas `noindex`.

O que **não** foi implementado nesta entrega, e por quê:

- **Rate limiting** nas rotas públicas (reserva, leitura de itens): exigiria
  um armazenamento externo (Redis/Upstash) pra funcionar de forma confiável
  em serverless — infraestrutura nova que não pareceu justificada pro
  tamanho do projeto. Se quiser, é um próximo passo razoável.
- **Testes automatizados**: o projeto não tinha nenhum antes desta entrega,
  e criar uma suíte completa é um esforço à parte de "corrigir bugs e
  adicionar as funcionalidades pedidas". Ver `CHANGELOG.md` para o que foi
  verificado manualmente/por leitura de código em vez disso.
