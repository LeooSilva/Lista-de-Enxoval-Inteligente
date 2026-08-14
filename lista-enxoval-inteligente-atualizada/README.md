# Leonardo & Jennifer - Lista da Casa

Site premium, minimalista e responsivo em Next.js + TailwindCSS para lista de presentes da casa nova de Leonardo e Jennifer.

## Como rodar

```bash
npm install
npm run dev
```

Acesse:

- Site publico: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`

Credenciais de admin: configure `ADMIN_USER` e `ADMIN_PASSWORD` no seu `.env.local` (veja a seção de variáveis abaixo). Sem essas variáveis configuradas, o app recusa iniciar em produção — em desenvolvimento (`npm run dev`) ele aceita um usuário/senha temporários só para não travar o `next dev`, mas eles são propositalmente óbvios e **não devem ser usados fora da sua máquina**. Troque a senha imediatamente se em algum momento usou as credenciais antigas que estavam escritas neste README.

## Variaveis de ambiente

Crie um arquivo `.env.local` (veja `.env.example` para o modelo completo, incluindo as variáveis novas de Storage e Financeiro):

```bash
# Já existentes
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
ADMIN_USER=
ADMIN_PASSWORD=
APP_SECRET=

# Novas — fotos dos produtos (Supabase Storage)
SUPABASE_SERVICE_ROLE_KEY=

# Novas — Financeiro (Google Sheets)
GOOGLE_SHEET_ID=
FINANCE_DASHBOARD_ENABLED=true
```

Nunca coloque valores reais neste README nem em nenhum arquivo versionado — só em `.env.local` (que já está no `.gitignore`) e nas variáveis de ambiente da Vercel.

## Funcionalidades

- Lista pública organizada por cômodo, com reserva de presentes.
- Painel administrativo: cadastro, edição, exclusão e status dos itens.
- Foto de referência por item (opcional), com miniatura, visualizador
  ampliado e upload direto do painel — ver `docs/GUIA-TECNICO.md`, seção 2.
- Busca (ignora acento/caixa) e filtros por status/cômodo, combináveis.
- Financeiro (`/admin/financeiro`): acompanhamento de entrada, evolução de
  obra e financiamento, lendo uma planilha do Google Sheets — ver
  `docs/GUIA-TECNICO.md`, seção 3, **incluindo uma observação importante
  sobre as regras de cálculo assumidas**.

## Documentação

- `docs/GUIA-TECNICO.md` — configuração de Storage e Google Sheets, deploy,
  rollback, resumo de segurança desta entrega.
- `docs/modelo-financeiro-apartamento.xlsx` — modelo de planilha para o
  Financeiro.
- `CHECKLIST-IMPLANTACAO.md` — checklist de publicação, em ordem.
- `CHANGELOG.md` — o que mudou, especificamente (inclui bugs corrigidos que
  não estavam no pedido original).

## Persistência

Os itens da lista ficam na tabela `items` do Supabase (Postgres) — é lido e escrito via `@supabase/supabase-js` em todas as rotas de API, não há armazenamento em arquivo local. As fotos dos produtos ficam no Supabase Storage, num bucket separado (veja `docs/GUIA-TECNICO.md`).

## Estrutura

```txt
app/
  api/              Rotas de API para itens, imagens, admin e financeiro
  admin/            Area administrativa (itens + financeiro)
  page.tsx          Pagina publica
components/
  admin/            Componentes do painel admin
  ui/               Componentes reutilizaveis (modal, thumbnail, lightbox)
lib/                Auth, Supabase, Storage, Google Sheets, textos e helpers
types/              Tipos compartilhados
supabase/migrations/ SQL das migrações (rode manualmente no seu projeto)
docs/               Guia técnico, checklist de implantação
public/             Logo do casal
```
