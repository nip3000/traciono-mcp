// Configuração via variáveis de ambiente. Nenhum segredo no código.

const CANONICAL_ISSUER = /^https:\/\/[a-z0-9]+\.supabase\.co\/auth\/v1$/;

export type Config = {
  port: number;
  mcpBearerToken: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  serviceEmail: string;
  servicePassword: string;
  /** Workspace padrão da conta de serviço. Usuários OAuth não herdam este valor. */
  defaultWorkspaceId: string;
  /** Origem pública HTTPS do MCP, sem path. Entra no resource_metadata. */
  publicUrl: string;
  /** Issuer canônico do Supabase Auth: https://<ref>.supabase.co/auth/v1 */
  authIssuer: string;
  maxBodyBytes: number;
  rateLimitPerMinute: number;
  /**
   * Quando true, peers em rede privada (o gateway do Docker na VPS) podem
   * definir X-Forwarded-For. O compose só publica 127.0.0.1.
   */
  trustProxyPrivate: boolean;
  /** IPs ou CIDRs adicionais que podem definir X-Forwarded-For. */
  trustedProxies: readonly string[];
};

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value?.trim()) throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  return value.trim();
}

function parsePort(raw: string | undefined): number {
  const port = Number(raw ?? 8787);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT inválida");
  }
  return port;
}

function parseBoundedInt(raw: string | undefined, fallback: number, min: number, max: number, name: string): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} deve ser um inteiro entre ${min} e ${max}`);
  }
  return value;
}

/** Issuer do Auth. URL de proxy não serve: o JWT traz o host canônico. */
export function resolveAuthIssuer(supabaseUrl: string, explicit: string | undefined): string {
  const configured = explicit?.trim().replace(/\/+$/, "") ?? "";
  if (configured) {
    if (!CANONICAL_ISSUER.test(configured)) {
      throw new Error("SUPABASE_AUTH_ISSUER deve ser https://<ref>.supabase.co/auth/v1");
    }
    return configured;
  }
  const derived = `${supabaseUrl.replace(/\/+$/, "")}/auth/v1`;
  if (!CANONICAL_ISSUER.test(derived)) {
    throw new Error(
      "SUPABASE_URL não é o host canônico *.supabase.co; defina SUPABASE_AUTH_ISSUER com https://<ref>.supabase.co/auth/v1",
    );
  }
  return derived;
}

export function resolvePublicUrl(raw: string | undefined): string {
  const value = (raw?.trim() || "https://mcp-traciono.parziasoft.com.br").replace(/\/+$/, "");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("MCP_PUBLIC_URL inválida");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("MCP_PUBLIC_URL deve ser http ou https");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("MCP_PUBLIC_URL não deve ter usuário, senha ou query");
  }
  if (url.pathname !== "" && url.pathname !== "/") {
    throw new Error("MCP_PUBLIC_URL não deve ter path");
  }
  return `${url.protocol}//${url.host}`;
}

function parseTrustedProxies(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw.split(",").map((part) => part.trim()).filter((part) => part.length > 0);
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const supabaseUrl = required(env, "SUPABASE_URL").replace(/\/+$/, "");
  return {
    port: parsePort(env.PORT),
    mcpBearerToken: required(env, "MCP_BEARER_TOKEN"),
    supabaseUrl,
    supabaseAnonKey: required(env, "SUPABASE_ANON_KEY"),
    serviceEmail: required(env, "TRACIONO_SERVICE_EMAIL"),
    servicePassword: required(env, "TRACIONO_SERVICE_PASSWORD"),
    defaultWorkspaceId: env.TRACIONO_WORKSPACE_ID?.trim() ?? "",
    publicUrl: resolvePublicUrl(env.MCP_PUBLIC_URL),
    authIssuer: resolveAuthIssuer(supabaseUrl, env.SUPABASE_AUTH_ISSUER),
    maxBodyBytes: parseBoundedInt(env.MCP_MAX_BODY_BYTES, 1_048_576, 1024, 4_194_304, "MCP_MAX_BODY_BYTES"),
    rateLimitPerMinute: parseBoundedInt(env.MCP_RATE_LIMIT_PER_MINUTE, 120, 1, 10_000, "MCP_RATE_LIMIT_PER_MINUTE"),
    trustProxyPrivate: env.TRUST_PROXY_PRIVATE?.trim() !== "false" && env.TRUST_PROXY_PRIVATE?.trim() !== "0",
    trustedProxies: parseTrustedProxies(env.TRUSTED_PROXIES),
  };
}
