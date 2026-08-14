import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "lj_admin_session";

// Estes valores só existem para não travar `next dev` antes de você configurar
// as variáveis de ambiente locais. Em produção (NODE_ENV=production) eles nunca
// são usados: se ADMIN_USER / ADMIN_PASSWORD / APP_SECRET não estiverem
// configuradas na Vercel, a aplicação recusa iniciar em vez de aceitar um login
// previsível. Configure as três também no seu .env.local para dev.
const DEV_ONLY_FALLBACK_ADMIN_USER = "admin-dev";
const DEV_ONLY_FALLBACK_ADMIN_PASSWORD = "troque-esta-senha-local";
const DEV_ONLY_FALLBACK_SECRET = "troque-este-segredo-local";

function requiredEnv(value: string | undefined, name: string, devFallback: string) {
  if (value && value.length > 0) return value;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      `[server-auth] Variável de ambiente ${name} não configurada. Configure-a nas variáveis de ambiente da Vercel (Production) antes de publicar — nunca use um valor padrão em produção.`
    );
  }

  return devFallback;
}

function adminUser() {
  return requiredEnv(process.env.ADMIN_USER, "ADMIN_USER", DEV_ONLY_FALLBACK_ADMIN_USER);
}

function adminPassword() {
  return requiredEnv(process.env.ADMIN_PASSWORD, "ADMIN_PASSWORD", DEV_ONLY_FALLBACK_ADMIN_PASSWORD);
}

function appSecret() {
  return requiredEnv(process.env.APP_SECRET, "APP_SECRET", DEV_ONLY_FALLBACK_SECRET);
}

export function createAdminToken() {
  return createHash("sha256")
    .update(`${adminUser()}:${adminPassword()}:${appSecret()}`)
    .digest("hex");
}

function safeEqual(a: string, b: string) {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  if (aBuffer.length !== bBuffer.length) return false;
  return timingSafeEqual(aBuffer, bBuffer);
}

export function isCredentialValid(username: string, password: string) {
  return safeEqual(username, adminUser()) && safeEqual(password, adminPassword());
}

export function isAdminRequest(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE)?.value ?? "";
  return token.length > 0 && safeEqual(token, createAdminToken());
}
