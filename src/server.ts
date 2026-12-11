import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { config } from "./config.js";
import { tools } from "./tools.js";

// Servidor MCP (Streamable HTTP, stateless) somente leitura do Traciono.
// Auth: Bearer token próprio (MCP_BEARER_TOKEN). /health é público mínimo.

function buildServer(): McpServer {
  const server = new McpServer({ name: "traciono-mcp", version: "1.0.0" });
  for (const tool of tools) {
    server.registerTool(
      tool.name,
      { description: tool.description, inputSchema: tool.inputSchema },
      async (args: Record<string, unknown>) => {
        const started = Date.now();
        try {
          const result = await tool.handler(args ?? {});
          console.log(JSON.stringify({ tool: tool.name, ms: Date.now() - started, ok: true }));
          return { content: [{ type: "text" as const, text: JSON.stringify(result) }] };
        } catch (err) {
          console.log(JSON.stringify({ tool: tool.name, ms: Date.now() - started, ok: false }));
          return {
            isError: true,
            content: [{ type: "text" as const, text: `Erro: ${(err as Error).message}` }],
          };
        }
      },
    );
  }
  return server;
}

// Rate limit simples por IP: 120 req/min.
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 120;
}

function authorized(req: IncomingMessage): boolean {
  const header = req.headers.authorization ?? "";
  return header === `Bearer ${config.mcpBearerToken}`;
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : undefined;
}

const httpServer = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok", service: "traciono-mcp" }));
    return;
  }
  if (url.pathname !== "/mcp") {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not found" }));
    return;
  }
  if (!authorized(req)) {
    res.writeHead(401, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "unauthorized" }));
    return;
  }
  if (rateLimited(req.socket.remoteAddress ?? "unknown")) {
    res.writeHead(429, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "rate limited" }));
    return;
  }
  try {
    const body = req.method === "POST" ? await readBody(req) : undefined;
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    const server = buildServer();
    res.on("close", () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, body);
  } catch (err) {
    if (!res.headersSent) {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: (err as Error).message }));
    }
  }
});

httpServer.listen(config.port, () => {
  console.log(`traciono-mcp ouvindo em :${config.port} (POST /mcp, GET /health)`);
});
