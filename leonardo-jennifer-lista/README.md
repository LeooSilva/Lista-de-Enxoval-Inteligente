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

Credenciais de desenvolvimento:

- Usuario: `Tamanduatei`
- Senha: `1811b`

## Variaveis de ambiente recomendadas

Crie um arquivo `.env.local` em producao/desenvolvimento:

```bash
ADMIN_USER=Tamanduatei
ADMIN_PASSWORD=1811b
APP_SECRET=troque-por-uma-chave-longa-e-secreta
```

## Persistencia

Este projeto usa `data/items.json` como armazenamento simples no servidor, ideal para preview, VPS, Railway, Render ou qualquer ambiente Node com disco persistente.

Para hospedar em plataformas serverless com sistema de arquivos efemero, como Vercel, conecte a camada `lib/items-store.ts` a um banco persistente (Supabase, Neon/Postgres, Firebase ou Vercel KV).

## Estrutura

```txt
app/
  api/              Rotas de API para itens e admin
  admin/            Area administrativa
  page.tsx          Pagina publica
components/
  admin/            Componentes do painel admin
  ui/               Componentes reutilizaveis
lib/                Auth, store, textos e helpers
types/              Tipos compartilhados
public/             Logo do casal
data/               Itens iniciais/persistidos
```
