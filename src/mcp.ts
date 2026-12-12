import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ensureWorkspaceAccessLoaded } from "./context.js";
import { tools } from "./tools.js";

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export function buildMcpServer(): McpServer {
  const server = new McpServer({ name: "traciono-mcp", version: "1.1.0" });
  for (const tool of tools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: READ_ONLY,
      },
      async (args) => {
        const started = Date.now();
        try {
          await ensureWorkspaceAccessLoaded();
          const result = await tool.handler((args ?? {}) as Record<string, unknown>);
          console.log(JSON.stringify({ tool: tool.name, ms: Date.now() - started, ok: true }));
          return { content: [{ type: "text" as const, text: JSON.stringify(result) }] };
        } catch (err) {
          console.log(JSON.stringify({ tool: tool.name, ms: Date.now() - started, ok: false }));
          const message = err instanceof Error ? err.message : "erro";
          return {
            isError: true,
            content: [{ type: "text" as const, text: `Erro: ${message}` }],
          };
        }
      },
    );
  }
  return server;
}
