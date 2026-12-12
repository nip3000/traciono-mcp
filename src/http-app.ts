import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { looksLikeJwt, type VerifiedUser } from "./access-token.js";
import { bearerTokenMatches } from "./bearer.js";
import { declaredContentLength, HttpError, parseJsonBody, readLimitedBytes } from "./body.js";
import { clientIp } from "./client-ip.js";
import type { Config } from "./config.js";
import { runWithContext, type RequestContext } from "./context.js";
import type { Database } from "./database.types.js";
import { buildMcpServer } from "./mcp.js";
import {
  createAuthorizationServerMetadata,
  metadataRoute,
  protectedResourceMetadata,
  wwwAuthenticate,
  type AuthorizationServerKind,
} from "./oauth.js";
import { createRateLimiter } from "./rate-limit.js";
import { loadAllowedWorkspaceIds } from "./supabase.js";

const SERVER_NAME = "traciono-mcp";
const SERVER_VERSION = "1.1.0";

const CORS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, HEAD, DELETE, OPTIONS",
  "access-control-allow-headers":
    "Authorization, Content-Type, Accept, MCP-Protocol-Version, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "access-control-expose-headers": "WWW-Authenticate, MCP-Protocol-Version, Mcp-Session-Id",
  "access-control-max-age": "600",
};

export type AppDeps = {
  config: Config;
  verifyAccessToken: (token: string) => Promise<VerifiedUser | null>;
  createUserClient: (accessToken: string) => SupabaseClient<Database>;
  createServiceClient: () => Promise<SupabaseClient<Database>>;
  fetchMetadata?: typeof fetch;
};

type AuthLabel = "none" | "rejected" | "bearer" | "jwt" | "public";

type AuthDecision =
  | { kind: "bearer" }
  | { kind: "jwt"; token: string }
  | { kind: "missing" }
  | { kind: "rejected" };

function classifyAuthorization(header: string | undefined, expected: string): AuthDecision {
  if (!header) return { kind: "missing" };
  if (bearerTokenMatches(header, expected)) return { kind: "bearer" };
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header.trim());
  if (match?.[1] && looksLikeJwt(match[1])) return { kind: "jwt", token: match[1] };
  return { kind: "rejected" };
}

function acceptsOnlyEventStream(accept: string | string[] | undefined): boolean {
  const raw = Array.isArray(accept) ? accept.join(",") : (accept ?? "");
  if (!raw.trim()) return false;
  const types = raw
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase() ?? "")
    .filter((type) => type.length > 0);
  return types.length > 0 && types.every((type) => type === "text/event-stream");
}

function forwardedFor(req: IncomingMessage): string | undefined {
  const value = req.headers["x-forwarded-for"];
  if (Array.isArray(value)) return value.join(",");
  return value;
}

export function createApp(deps: AppDeps) {
  const { config } = deps;
  const challenge = wwwAuthenticate(config.publicUrl);
  const limited = createRateLimiter(config.rateLimitPerMinute);
  const loadMetadata = createAuthorizationServerMetadata(config.authIssuer, deps.fetchMetadata ?? fetch);

  return createServer((req, res) => {
    void handle(req, res).catch((err: unknown) => {
      if (res.headersSent) return;
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) {
        console.log(JSON.stringify({ msg: "http_erro", name: err instanceof Error ? err.name : "Error" }));
      }
      const message = status === 500 ? "erro interno" : err instanceof Error ? err.message : "erro";
      writeJson(res, status, { error: message });
    });
  });

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const started = Date.now();
    const path = new URL(req.url ?? "/", "http://localhost").pathname;
    const ip = clientIp(req.socket.remoteAddress, forwardedFor(req), config);
    let auth: AuthLabel = "public";
    let logged = false;
    const log = (status: number) => {
      if (logged) return;
      logged = true;
      console.log(JSON.stringify({
        msg: "http",
        method: req.method,
        path,
        status,
        auth,
        ip,
        ms: Date.now() - started,
      }));
    };
    res.on("finish", () => log(res.statusCode));

    if (path === "/health") {
      writeJson(res, 200, { status: "ok", service: SERVER_NAME }, { "cache-control": "no-store" });
      return;
    }

    const metadata = metadataRoute(path);
    if (metadata) {
      await serveMetadata(req, res, metadata);
      return;
    }

    if (path !== "/mcp") {
      writeJson(res, 404, { error: "not found" }, { "cache-control": "no-store" });
      return;
    }

    if (req.method === "OPTIONS") {
      writeHead(res, 204, { "cache-control": "no-store" });
      res.end();
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") {
      if (acceptsOnlyEventStream(req.headers.accept)) {
        writeJson(res, 405, { error: "method_not_allowed" }, { allow: "POST", "cache-control": "no-store" });
        return;
      }
      if (req.method === "HEAD") {
        writeHead(res, 200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
        res.end();
        return;
      }
      writeJson(res, 200, {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        transport: "streamable-http",
        endpoint: `${config.publicUrl}/mcp`,
      }, { "cache-control": "no-store" });
      return;
    }

    if (req.method === "DELETE") {
      writeJson(res, 200, { ok: true }, { "cache-control": "no-store" });
      return;
    }

    if (req.method !== "POST") {
      writeJson(res, 405, { error: "method_not_allowed" }, { allow: "POST", "cache-control": "no-store" });
      return;
    }

    const decision = classifyAuthorization(req.headers.authorization, config.mcpBearerToken);
    if (limited(ip)) {
      auth = decision.kind === "bearer" || decision.kind === "jwt" ? decision.kind : decision.kind === "rejected" ? "rejected" : "none";
      writeJson(res, 429, { error: "rate limited" }, { "cache-control": "no-store" });
      return;
    }

    auth = decision.kind === "bearer" || decision.kind === "jwt"
      ? decision.kind
      : decision.kind === "rejected" ? "rejected" : "none";

    if (decision.kind === "missing" || decision.kind === "rejected") {
      unauthorized(res);
      return;
    }

    let ctx: RequestContext;
    if (decision.kind === "bearer") {
      ctx = serviceContext(config, deps.createServiceClient);
    } else {
      const user = await deps.verifyAccessToken(decision.token);
      if (!user) {
        auth = "rejected";
        unauthorized(res);
        return;
      }
      let userClient: SupabaseClient<Database> | undefined;
      const getUserClient = () => {
        userClient ??= deps.createUserClient(decision.token);
        return userClient;
      };
      ctx = {
        mode: "user",
        userId: user.id,
        email: user.email,
        serviceDefault: config.defaultWorkspaceId,
        allowed: null,
        getClient: async () => getUserClient(),
        loadAllowedWorkspaceIds: () => loadAllowedWorkspaceIds(getUserClient()),
      };
    }

    const sseOnly = acceptsOnlyEventStream(req.headers.accept);
    let body: unknown;
    try {
      const bytes = await readLimitedBytes(req, config.maxBodyBytes, declaredContentLength(req));
      body = parseJsonBody(bytes);
    } catch (err) {
      if (err instanceof HttpError) {
        writeJson(res, err.status, { error: err.message }, { "cache-control": "no-store" });
        req.destroy();
        return;
      }
      throw err;
    }

    // O SDK recusa o POST se o Accept não listar JSON e SSE juntos.
    // JSON é o padrão; SSE só quando o cliente pede exclusivamente event-stream.
    req.headers.accept = "application/json, text/event-stream";
    if (!req.headers["content-type"]) req.headers["content-type"] = "application/json";

    await runWithContext(ctx, async () => {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: !sseOnly,
        maxRequestBodySize: config.maxBodyBytes,
      });
      const server = buildMcpServer();
      res.on("close", () => {
        transport.close().catch(() => {});
        server.close().catch(() => {});
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
    });
  }

  async function serveMetadata(
    req: IncomingMessage,
    res: ServerResponse,
    kind: "protected" | AuthorizationServerKind,
  ): Promise<void> {
    if (req.method === "OPTIONS") {
      writeHead(res, 204, { "cache-control": "public, max-age=300" });
      res.end();
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      writeJson(res, 405, { error: "method_not_allowed" }, { allow: "GET, HEAD", "cache-control": "no-store" });
      return;
    }
    const document = kind === "protected"
      ? protectedResourceMetadata(config.publicUrl, config.authIssuer)
      : await loadMetadata(kind);
    if (req.method === "HEAD") {
      writeHead(res, 200, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=300",
      });
      res.end();
      return;
    }
    writeJson(res, 200, document, { "cache-control": "public, max-age=300" });
  }

  function unauthorized(res: ServerResponse): void {
    writeJson(res, 401, { error: "unauthorized" }, {
      "www-authenticate": challenge,
      "cache-control": "no-store",
    });
  }
}

function serviceContext(config: Config, createServiceClient: AppDeps["createServiceClient"]): RequestContext {
  return {
    mode: "service",
    userId: null,
    email: null,
    serviceDefault: config.defaultWorkspaceId,
    allowed: null,
    getClient: () => createServiceClient(),
    loadAllowedWorkspaceIds: async () => loadAllowedWorkspaceIds(await createServiceClient()),
  };
}

function writeJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extra?: Record<string, string>,
): void {
  writeHead(res, status, { "content-type": "application/json; charset=utf-8", ...extra });
  res.end(JSON.stringify(body));
}

function writeHead(res: ServerResponse, status: number, extra?: Record<string, string>): void {
  res.writeHead(status, { ...CORS, ...extra });
}
