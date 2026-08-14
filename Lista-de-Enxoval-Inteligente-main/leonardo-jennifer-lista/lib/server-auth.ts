import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "lj_admin_session";

const FALLBACK_ADMIN_USER = "Tamanduatei";
const FALLBACK_ADMIN_PASSWORD = "1811b";
const FALLBACK_SECRET = "leonardo-jennifer-dev-secret";

function adminUser() {
  return process.env.ADMIN_USER ?? FALLBACK_ADMIN_USER;
}

function adminPassword() {
  return process.env.ADMIN_PASSWORD ?? FALLBACK_ADMIN_PASSWORD;
}

function appSecret() {
  return process.env.APP_SECRET ?? FALLBACK_SECRET;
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
