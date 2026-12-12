import { createClient } from "@supabase/supabase-js";
import type { Config } from "./config.js";

export type VerifiedUser = { id: string; email: string | null };

const CLOCK_SKEW_SECONDS = 60;
const MAX_TOKEN_CHARS = 12_000;

export function looksLikeJwt(token: string): boolean {
  if (token.length === 0 || token.length > MAX_TOKEN_CHARS) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  return parts.every((part) => part.length > 0 && /^[A-Za-z0-9_-]+={0,2}$/.test(part));
}

function decodePart(part: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Campos do JWT que podem ir para o log. Sem sub, e-mail, sessão ou trechos do token. */
export function describeJwt(token: string, nowMs = Date.now()): {
  iss: unknown;
  role: unknown;
  alg: unknown;
  exp_restante_s: number | null;
} {
  const [headerPart, payloadPart] = token.split(".");
  const header = headerPart ? decodePart(headerPart) : null;
  const payload = payloadPart ? decodePart(payloadPart) : null;
  const exp = payload?.["exp"];
  return {
    iss: payload?.["iss"] ?? null,
    role: payload?.["role"] ?? null,
    alg: header?.["alg"] ?? null,
    exp_restante_s: typeof exp === "number" ? Math.round(exp - nowMs / 1000) : null,
  };
}

export type AccessTokenDeps = {
  issuer: string;
  now?: () => number;
  getUser: (token: string) => Promise<VerifiedUser | null>;
};

/**
 * Aceita só JWT de usuário do issuer configurado (`role=authenticated`).
 * Rejeita `service_role` e `anon` antes de falar com o Auth: service role
 * ignoraria a RLS. A assinatura é conferida por `getUser`.
 */
export async function verifyAccessToken(token: string, deps: AccessTokenDeps): Promise<VerifiedUser | null> {
  if (!looksLikeJwt(token)) return null;
  const nowMs = deps.now?.() ?? Date.now();
  const [headerPart, payloadPart] = token.split(".");
  const header = headerPart ? decodePart(headerPart) : null;
  const payload = payloadPart ? decodePart(payloadPart) : null;
  const alg = header?.["alg"];
  if (typeof alg !== "string" || alg === "none" || alg === "") return null;
  const iss = typeof payload?.["iss"] === "string" ? payload["iss"].replace(/\/+$/, "") : "";
  if (iss !== deps.issuer.replace(/\/+$/, "")) return null;
  if (payload?.["role"] !== "authenticated") return null;
  const exp = payload?.["exp"];
  if (typeof exp !== "number" || exp + CLOCK_SKEW_SECONDS < nowMs / 1000) return null;
  try {
    const user = await deps.getUser(token);
    if (!user?.id) return null;
    return { id: user.id, email: user.email ?? null };
  } catch {
    return null;
  }
}

async function userFromSupabase(config: Pick<Config, "supabaseUrl" | "supabaseAnonKey">, jwt: string): Promise<VerifiedUser | null> {
  const client = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await client.auth.getUser(jwt);
  if (error || !data.user?.id) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

/** Validador de produção: `getUser` no Auth deste projeto. Não guarda o token. */
export function supabaseAccessTokenVerifier(config: Config): (token: string) => Promise<VerifiedUser | null> {
  return async (token) => {
    const user = await verifyAccessToken(token, {
      issuer: config.authIssuer,
      getUser: (jwt) => userFromSupabase(config, jwt),
    });
    if (!user) {
      console.log(JSON.stringify({ msg: "jwt_recusado", ...describeJwt(token) }));
    }
    return user;
  };
}
