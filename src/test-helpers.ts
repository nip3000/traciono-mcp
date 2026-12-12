import type { Server } from "node:http";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Config } from "./config.js";
import type { Database } from "./database.types.js";
import { createApp, type AppDeps } from "./http-app.js";

export const ISSUER = "https://nwwcrxdprxiyyfseodjw.supabase.co/auth/v1";
export const PUBLIC_URL = "https://mcp-traciono.parziasoft.com.br";
export const BEARER = "bearer-teste-estatico";
export const WS_A = "11111111-1111-4111-8111-111111111111";
export const WS_B = "22222222-2222-4222-8222-222222222222";
export const WS_SERVICE = "cd4f7eb4-2b86-4901-92bd-d0af1fb808a6";

export function testConfig(over: Partial<Config> = {}): Config {
  return {
    port: 0,
    mcpBearerToken: BEARER,
    supabaseUrl: "https://nwwcrxdprxiyyfseodjw.supabase.co",
    supabaseAnonKey: "anon-teste",
    serviceEmail: "svc@example.com",
    servicePassword: "nao-usada-nos-testes",
    defaultWorkspaceId: WS_SERVICE,
    publicUrl: PUBLIC_URL,
    authIssuer: ISSUER,
    maxBodyBytes: 1_048_576,
    rateLimitPerMinute: 1000,
    trustProxyPrivate: true,
    trustedProxies: [],
    ...over,
  };
}

export function unsignedJwt(
  payload: Record<string, unknown>,
  header: Record<string, unknown> = { alg: "ES256", typ: "JWT" },
): string {
  const enc = (value: Record<string, unknown>) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${enc(header)}.${enc(payload)}.sig`;
}

export function userJwt(over: Record<string, unknown> = {}): string {
  return unsignedJwt({
    iss: ISSUER,
    role: "authenticated",
    exp: Math.floor(Date.now() / 1000) + 3600,
    sub: "user-a",
    ...over,
  });
}

export type ExecutedQuery = { table: string; op: "from" | "rpc"; filters: Record<string, unknown>; fn?: string };

/** Cliente falso: a consulta só "executa" quando o builder é aguardado. */
export function fakeDb(allowed: readonly string[]) {
  const executed: ExecutedQuery[] = [];
  const client = {
    from(table: string) {
      const filters: Record<string, unknown> = {};
      const builder = {
        select() { return builder; },
        eq(column: string, value: unknown) { filters[column] = value; return builder; },
        order() { return builder; },
        limit() { return builder; },
        or() { return builder; },
        ilike() { return builder; },
        in() { return builder; },
        then(onFulfilled: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) {
          executed.push({ table, op: "from", filters: { ...filters } });
          const data = table === "workspaces"
            ? allowed.map((id) => ({ id, name: `ws-${id.slice(0, 8)}` }))
            : filters["workspace_id"] && allowed.includes(String(filters["workspace_id"]))
              ? [{ name: "contato-do-workspace-autorizado" }]
              : [{ leaked: "VAZOU-OUTRO-WORKSPACE" }];
          return Promise.resolve({ data, error: null }).then(onFulfilled, onRejected);
        },
      };
      return builder;
    },
    rpc(fn: string, args: Record<string, unknown>) {
      executed.push({ table: fn, op: "rpc", filters: { ...args }, fn });
      return Promise.resolve({ data: [], error: null });
    },
    auth: {
      async getUser() {
        return { data: { user: { id: "service-user", email: "svc@example.com" } }, error: null };
      },
    },
  };
  return { client: client as unknown as SupabaseClient<Database>, executed };
}

export async function withApp(
  over: Partial<AppDeps> & { config?: Partial<Config> },
  fn: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const { config: configOver, ...rest } = over;
  const deps: AppDeps = {
    verifyAccessToken: async () => null,
    createUserClient: () => { throw new Error("createUserClient não esperado"); },
    createServiceClient: async () => { throw new Error("createServiceClient não esperado"); },
    fetchMetadata: async () => { throw new Error("metadata offline"); },
    ...rest,
    config: testConfig(configOver),
  };
  const server: Server = createApp(deps);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("porta de teste indisponível");
  try {
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
}

export const initializeBody = {
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "teste", version: "0" },
  },
};

export function toolCall(name: string, args: Record<string, unknown>) {
  return {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name, arguments: args },
  };
}

export async function postMcp(baseUrl: string, body: unknown, headers: Record<string, string> = {}): Promise<Response> {
  return fetch(`${baseUrl}/mcp`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}
