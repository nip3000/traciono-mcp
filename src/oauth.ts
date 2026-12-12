export const OAUTH_SCOPES = ["openid", "profile", "email", "phone", "offline_access"] as const;

export type AuthorizationServerKind = "oauth-authorization-server" | "openid-configuration";

export function protectedResourceMetadata(publicUrl: string, issuer: string) {
  const origin = publicUrl.replace(/\/+$/, "");
  return {
    resource: `${origin}/mcp`,
    authorization_servers: [issuer.replace(/\/+$/, "")],
    scopes_supported: [...OAUTH_SCOPES],
    bearer_methods_supported: ["header"],
  };
}

export function wwwAuthenticate(publicUrl: string): string {
  const metadata = `${publicUrl.replace(/\/+$/, "")}/.well-known/oauth-protected-resource/mcp`;
  return `Bearer realm="traciono", error="invalid_token", resource_metadata="${metadata}"`;
}

export function metadataRoute(pathname: string): "protected" | AuthorizationServerKind | null {
  if (
    pathname === "/.well-known/oauth-protected-resource" ||
    pathname === "/.well-known/oauth-protected-resource/mcp"
  ) {
    return "protected";
  }
  if (
    pathname === "/.well-known/oauth-authorization-server" ||
    pathname === "/.well-known/oauth-authorization-server/auth/v1"
  ) {
    return "oauth-authorization-server";
  }
  if (
    pathname === "/.well-known/openid-configuration" ||
    pathname === "/.well-known/openid-configuration/auth/v1"
  ) {
    return "openid-configuration";
  }
  return null;
}

export function fallbackAuthorizationServerMetadata(issuer: string) {
  const base = issuer.replace(/\/+$/, "");
  return {
    issuer: base,
    authorization_endpoint: `${base}/oauth/authorize`,
    token_endpoint: `${base}/oauth/token`,
    jwks_uri: `${base}/.well-known/jwks.json`,
    registration_endpoint: `${base}/oauth/clients/register`,
    userinfo_endpoint: `${base}/oauth/userinfo`,
    scopes_supported: [...OAUTH_SCOPES],
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_basic", "client_secret_post"],
    subject_types_supported: ["public"],
  };
}

function issuerOrigin(issuer: string): string {
  return issuer.replace(/\/auth\/v1\/?$/, "");
}

export function upstreamMetadataUrl(kind: AuthorizationServerKind, issuer: string): string {
  const base = issuer.replace(/\/+$/, "");
  if (kind === "openid-configuration") return `${base}/.well-known/openid-configuration`;
  return `${issuerOrigin(base)}/.well-known/oauth-authorization-server/auth/v1`;
}

type CacheEntry = { at: number; body: Record<string, unknown> };

/**
 * Metadados do servidor de autorização. Se o Supabase falhar, devolver JSON
 * inválido ou um issuer diferente, responde o documento local. Nunca lança:
 * clientes MCP tratam 500 na descoberta como falha definitiva.
 */
export function createAuthorizationServerMetadata(issuer: string, fetchImpl: typeof fetch = fetch) {
  const cache = new Map<AuthorizationServerKind, CacheEntry>();
  const normalized = issuer.replace(/\/+$/, "");
  return async function load(kind: AuthorizationServerKind, now = Date.now()): Promise<Record<string, unknown>> {
    const hit = cache.get(kind);
    if (hit && now - hit.at < 300_000) return hit.body;
    const body = await readUpstream(kind, normalized, fetchImpl);
    cache.set(kind, { at: now, body });
    return body;
  };
}

async function readUpstream(
  kind: AuthorizationServerKind,
  issuer: string,
  fetchImpl: typeof fetch,
): Promise<Record<string, unknown>> {
  const fallback = fallbackAuthorizationServerMetadata(issuer);
  try {
    const response = await fetchImpl(upstreamMetadataUrl(kind, issuer), {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return fallback;
    const json: unknown = await response.json();
    if (!json || typeof json !== "object" || Array.isArray(json)) return fallback;
    const record = json as Record<string, unknown>;
    const received = typeof record["issuer"] === "string" ? record["issuer"].replace(/\/+$/, "") : "";
    if (received !== issuer) return fallback;
    return record;
  } catch {
    return fallback;
  }
}
