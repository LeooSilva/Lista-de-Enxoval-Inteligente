import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente com a service role key — só deve ser usado em código que roda no
// servidor (rotas de API), nunca em componentes client. "server-only" garante
// que o bundler recuse importar este arquivo de dentro de um componente
// client, mesmo por engano.
//
// Por quê um cliente separado do lib/supabase.ts: a autenticação deste app
// é um cookie próprio (lib/server-auth.ts), não o Supabase Auth — então não
// dá para expressar "só admin escreve" com uma policy de RLS baseada em
// usuário autenticado do Supabase. A escrita no Storage fica então
// condicionada a duas camadas: (1) a rota de API confere isAdminRequest()
// antes de chamar qualquer coisa aqui, e (2) mesmo que essa checagem falhe
// por algum bug futuro, a ANON key exposta ao cliente não tem permissão de
// escrita no bucket (ver migration de policies) — só esta service role tem.
let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "[supabase-admin] NEXT_PUBLIC_SUPABASE_URL e/ou SUPABASE_SERVICE_ROLE_KEY não configuradas. " +
        "A service role key só existe no painel do Supabase em Project Settings → API — nunca é a mesma coisa que a anon key.",
    );
  }

  cachedClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return cachedClient;
}
